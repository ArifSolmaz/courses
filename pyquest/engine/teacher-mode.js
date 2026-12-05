(() => {
  "use strict";

  // ------------------------------------------------------------------
  // 1. Strict Server-Backed Teacher Verification & Private Key Cache
  // ------------------------------------------------------------------
  const keyCache = new Map();
  const inFlight = new Map();
  let roleHookAttached = false;

  function isVerifiedTeacher() {
    try {
      const cloud = globalThis.PQCloud;
      const ok = !!(cloud && typeof cloud.isTeacher === "function" && cloud.isTeacher() === true);
      if (!ok && keyCache.size > 0) {
        keyCache.clear();
        inFlight.clear();
      }
      return ok;
    } catch {
      keyCache.clear();
      inFlight.clear();
      return false;
    }
  }

  function ensureRoleHook() {
    if (roleHookAttached) return;
    if (globalThis.PQ && typeof PQ.on === "function") {
      roleHookAttached = true;
      PQ.on("auth-role", (ev) => {
        if (!ev || ev.role !== "teacher" || !ev.ready) {
          keyCache.clear();
          inFlight.clear();
          if (Projector.isActive()) Projector.exit();
        }
      });
    }
  }

  function clearPrivateCache() {
    keyCache.clear();
    inFlight.clear();
  }

  function cloneKey(row) {
    if (!row || typeof row !== "object") return null;
    try {
      return JSON.parse(JSON.stringify(row));
    } catch {
      return { ...row };
    }
  }

  async function fetchAnswerKey(itemId) {
    ensureRoleHook();
    if (!isVerifiedTeacher()) {
      clearPrivateCache();
      throw new Error("Teacher access required.");
    }
    if (!itemId || typeof itemId !== "string") {
      throw new Error("No answer key identifier is attached to this activity.");
    }
    if (keyCache.has(itemId)) {
      return cloneKey(keyCache.get(itemId));
    }
    if (inFlight.has(itemId)) {
      return cloneKey(await inFlight.get(itemId));
    }

    const cloud = globalThis.PQCloud;
    const fetcher = cloud && (typeof cloud.getTeacherAnswerKey === "function"
      ? cloud.getTeacherAnswerKey
      : typeof cloud.getAnswerKey === "function"
        ? cloud.getAnswerKey
        : null);
    if (!fetcher) {
      throw new Error("Protected answer vault client is not available.");
    }

    const promise = (async () => {
      const row = await fetcher(itemId);
      if (!isVerifiedTeacher()) {
        clearPrivateCache();
        throw new Error("Teacher session ended.");
      }
      if (!row) {
        throw new Error("No private answer key is stored for \"" + itemId + "\" yet. Run the Supabase migration/seed SQL in your project.");
      }
      keyCache.set(itemId, cloneKey(row));
      return row;
    })();

    inFlight.set(itemId, promise);
    try {
      return cloneKey(await promise);
    } finally {
      inFlight.delete(itemId);
    }
  }

  // ------------------------------------------------------------------
  // 2. Non-Grading Execution Context
  // ------------------------------------------------------------------
  function isDemoMode() {
    ensureRoleHook();
    return isVerifiedTeacher();
  }

  function canMutate() {
    return !isDemoMode();
  }

  // Usage:
  //   if (PQTeacher.guardMutation("addXp")) return 0;   // returns true when BLOCKED (teacher demo mode)
  //   PQTeacher.guardMutation("addXp", () => { ... });  // executes callback ONLY when NOT in demo mode
  function guardMutation(action, fn) {
    const blocked = isDemoMode();
    if (typeof action === "function") {
      return blocked ? undefined : action();
    }
    if (typeof fn === "function") {
      return blocked ? undefined : fn();
    }
    return blocked;
  }

  // ------------------------------------------------------------------
  // 3. Safe DOM & Syntax Highlight Helpers
  // ------------------------------------------------------------------
  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]
    ));
  }

  function highlightPy(code) {
    const src = String(code == null ? "" : code);
    if (globalThis.PQ && typeof PQ.hl === "function") return PQ.hl(src);
    if (globalThis.PQ && typeof PQ.highlight === "function") return PQ.highlight(src);
    return escHtml(src);
  }

  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    if (attrs && typeof attrs === "object") {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
        else if (v === true) node.setAttribute(k, "");
        else node.setAttribute(k, String(v));
      }
    }
    const appendKid = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(appendKid);
      else node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(appendKid);
    return node;
  }

  function renderCodeListing(code, highlightLines) {
    const src = String(code == null ? "" : code).replace(/\n$/, "");
    const lines = src.split("\n");
    const hitSet = new Set(Array.isArray(highlightLines) ? highlightLines : []);
    const wrap = el("div", { class: "cv", role: "region", "aria-label": "Reference Python code" });
    lines.forEach((line, idx) => {
      const ln = idx + 1;
      const body = el("span", { class: "cv-code" });
      body.innerHTML = highlightPy(line) || " ";
      const row = el("div", { class: "cv-l" + (hitSet.has(ln) ? " good" : "") },
        el("i", { class: "cv-n" }, ln),
        body
      );
      wrap.append(row);
    });
    return wrap;
  }

  function normalizeCode(s) {
    return String(s == null ? "" : s).replace(/\r\n/g, "\n").trim();
  }

  function conceptLabel(conceptId) {
    if (!conceptId) return null;
    if (globalThis.PQCoach && typeof PQCoach.getTopic === "function") {
      const t = PQCoach.getTopic(conceptId);
      if (t) return t.title + (t.week ? " (" + t.week + ")" : "");
    }
    return String(conceptId);
  }

  const switcherInstances = new Set();
  const cachedClassIdByCourse = new Map();
  let courseSwitchInFlight = false;

  function normalizeCourseSlug(raw) {
    if (!raw) return "";
    if (globalThis.PQCourseRegistry && typeof PQCourseRegistry.resolveId === "function") {
      const resolved = PQCourseRegistry.resolveId(raw);
      if (resolved) return resolved;
    }
    return String(raw).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  }

  function getActivePack() {
    try {
      const plat = globalThis.PQPlatform;
      if (plat && typeof plat.getActivePack === "function") {
        return plat.getActivePack() || null;
      }
    } catch {}
    return null;
  }

  function getActiveCourseId() {
    try {
      const plat = globalThis.PQPlatform;
      if (plat && typeof plat.getActiveCourseId === "function") {
        const id = plat.getActiveCourseId();
        if (id) return normalizeCourseSlug(id);
      }
    } catch {}
    try {
      const cloud = globalThis.PQCloud;
      if (cloud && typeof cloud.getActiveCourseId === "function") {
        const id = cloud.getActiveCourseId();
        if (id) return normalizeCourseSlug(id);
      }
    } catch {}
    const pack = getActivePack();
    if (pack && pack.course_id) return normalizeCourseSlug(pack.course_id);
    return "cp1";
  }

  function getCourseShortTitle(courseIdOverride) {
    const cid = courseIdOverride ? normalizeCourseSlug(courseIdOverride) : getActiveCourseId();
    if (globalThis.PQCourseRegistry && typeof PQCourseRegistry.get === "function") {
      const entry = PQCourseRegistry.get(cid);
      if (entry && entry.shortTitle) return String(entry.shortTitle);
    }
    const pack = getActivePack();
    if (pack && (!courseIdOverride || normalizeCourseSlug(pack.course_id) === cid)) {
      if (pack.shortTitle) return String(pack.shortTitle);
      if (pack.course_key) return String(pack.course_key);
    }
    const m = globalThis.PQC_MATRIX;
    if (!courseIdOverride && m && m.COURSE) return String(m.COURSE);
    return cid ? cid.toUpperCase() : "Course";
  }

  function getCourseTitle(courseIdOverride) {
    const cid = courseIdOverride ? normalizeCourseSlug(courseIdOverride) : getActiveCourseId();
    if (globalThis.PQCourseRegistry && typeof PQCourseRegistry.get === "function") {
      const entry = PQCourseRegistry.get(cid);
      if (entry && entry.title) return String(entry.title);
    }
    const pack = getActivePack();
    if (pack && (!courseIdOverride || normalizeCourseSlug(pack.course_id) === cid) && pack.title) {
      return String(pack.title);
    }
    const m = globalThis.PQC_MATRIX;
    if (!courseIdOverride && m && m.COURSE_TITLE) return String(m.COURSE_TITLE);
    return getCourseShortTitle(cid);
  }

  function getCourseWeekCount() {
    const m = globalThis.PQC_MATRIX;
    if (m && Array.isArray(m.WEEKS) && m.WEEKS.length) return m.WEEKS.length;
    const pack = getActivePack();
    if (pack && Array.isArray(pack.weeks) && pack.weeks.length) return pack.weeks.length;
    if (globalThis.PQMastery && typeof PQMastery.getWeeks === "function") {
      const w = PQMastery.getWeeks();
      if (Array.isArray(w) && w.length) return w.length;
    }
    return 0;
  }

  function getCourseLaunchUrl(courseIdOrKey) {
    const slug = normalizeCourseSlug(courseIdOrKey || getActiveCourseId()) || "cp1";
    try {
      const plat = globalThis.PQPlatform;
      if (plat && typeof plat.getCourseUrl === "function") {
        const u = plat.getCourseUrl(slug);
        if (u) return String(u);
      }
    } catch {}
    try {
      if (typeof document !== "undefined" && document.baseURI) {
        return new URL("/courses/pyquest/" + slug + "/", document.baseURI).href;
      }
    } catch {}
    return "https://arifsolmaz.github.io/courses/pyquest/" + slug + "/";
  }

  function getRegisteredCourses() {
    const reg = globalThis.PQCourseRegistry;
    if (reg && typeof reg.list === "function") {
      const items = reg.list();
      if (Array.isArray(items) && items.length) return items;
    }
    if (reg && typeof reg === "object") {
      const items = Object.values(reg).filter((x) => x && typeof x === "object" && x.course_id);
      if (items.length) return items;
    }
    const packs = globalThis.PQCoursePacks;
    if (packs && typeof packs === "object") {
      const items = Object.values(packs).filter((x) => x && typeof x === "object" && x.course_id);
      if (items.length) return items;
    }
    const active = getActivePack();
    if (active && active.course_id) return [active];
    const fallbackStatus = (cid) => {
      if (reg && typeof reg.get === "function") {
        const entry = reg.get(cid);
        if (entry && entry.status) return String(entry.status);
      }
      return "ready";
    };
    return [
      { course_id: "cp1", course_key: "CP1", shortTitle: "CP1", title: "Computer Programming I", status: fallbackStatus("cp1") },
      { course_id: "cp2", course_key: "CP2", shortTitle: "CP2", title: "Computer Programming II", status: fallbackStatus("cp2") },
      { course_id: "dsa", course_key: "DSA", shortTitle: "DSA", title: "Data Structures and Algorithms", status: fallbackStatus("dsa") }
    ];
  }

  function syncAllCourseSwitchers() {
    for (const inst of switcherInstances) {
      try { inst.sync(); } catch {}
    }
  }

  async function setActiveCourse(courseId, opts = {}) {
    ensureRoleHook();
    if (!isVerifiedTeacher()) return null;
    const cid = normalizeCourseSlug(courseId);
    if (!cid) return null;
    if (courseSwitchInFlight) return null;

    const currentId = getActiveCourseId();
    const force = !!(opts && opts.force);
    if (cid === currentId && !force) {
      syncAllCourseSwitchers();
      return getActivePack();
    }

    const hash = typeof location !== "undefined" && location.hash ? String(location.hash) : "";
    const onTeacherRoute = /^#teacher(?:\b|\/|$)/i.test(hash);
    const returnHash = (opts && opts.returnHash) || (onTeacherRoute ? hash : "#home");

    courseSwitchInFlight = true;
    syncAllCourseSwitchers();
    try {
      let pack = null;
      if (globalThis.PQPlatform && typeof PQPlatform.activateCourse === "function") {
        pack = await PQPlatform.activateCourse(cid, {
          preserveHash: onTeacherRoute,
          returnHash
        });
      } else if (globalThis.PQCloud && typeof PQCloud.setActiveCourseId === "function") {
        PQCloud.setActiveCourseId(cid);
      }
      if (globalThis.PQ && typeof PQ.emit === "function") {
        try { PQ.emit("teacher-course", { courseId: cid, pack }); } catch {}
      }
      if (opts && typeof opts.onSwitch === "function") {
        try { opts.onSwitch(cid, pack); } catch {}
      }
      return pack;
    } finally {
      courseSwitchInFlight = false;
      syncAllCourseSwitchers();
    }
  }

  function renderCourseSwitcher(container, opts = {}) {
    ensureRoleHook();
    if (!container || !(container instanceof Node)) {
      return Object.freeze({ el: null, refresh: () => {}, destroy: () => {} });
    }
    if (!isVerifiedTeacher()) {
      container.textContent = "";
      return Object.freeze({ el: null, refresh: () => {}, destroy: () => {} });
    }

    let destroyed = false;
    const isRail = opts.variant === "rail" ||
      (container.classList && container.classList.contains("pq-course-switcher-rail"));

    const root = el("div", {
      class: "pq-course-switcher " + (isRail ? "pq-course-switcher-rail" : "pq-course-switcher-hub"),
      role: "region",
      "aria-label": "Teacher course switcher"
    });
    const labelEl = el("div", { class: "pq-course-switcher-label" }, isRail ? "Teacher · Course" : "Active Course");
    const metaEl = isRail ? null : el("div", { class: "pq-course-switcher-meta" });
    const groupEl = el("div", {
      class: "pq-course-switcher-group",
      role: "group",
      "aria-label": "Switch active course"
    });

    function sync() {
      if (destroyed) return;
      if (!isVerifiedTeacher()) {
        root.remove();
        return;
      }
      const courses = getRegisteredCourses();
      const activeId = getActiveCourseId();
      const activeCourse = courses.find((c) => normalizeCourseSlug(c.course_id || c.course_key) === activeId) || courses[0];

      if (metaEl && activeCourse) {
        const stTag = activeCourse.status === "coming_soon" ? " · Coming soon" : "";
        metaEl.textContent = (activeCourse.title || activeCourse.shortTitle || activeId.toUpperCase()) + stTag;
      }

      groupEl.replaceChildren(
        ...courses.map((c) => {
          const cid = normalizeCourseSlug(c.course_id || c.course_key);
          const label = String(c.shortTitle || c.course_key || cid.toUpperCase());
          const isOn = cid === activeId;
          const fullDesc = (c.title || label) + (c.status === "coming_soon" ? " (coming soon)" : "");
          return el("button", {
            type: "button",
            class: "pq-course-switcher-btn" + (isOn ? " on" : ""),
            "aria-pressed": String(isOn),
            "data-course-id": cid,
            title: "Switch to " + fullDesc,
            disabled: courseSwitchInFlight,
            onclick: () => {
              if (destroyed || courseSwitchInFlight) return;
              setActiveCourse(cid, {
                onSwitch: opts.onSwitch,
                returnHash: opts.returnHash
              });
            }
          }, label);
        })
      );
    }

    if (isRail) {
      root.append(labelEl, groupEl);
    } else {
      root.append(
        el("div", { class: "stack", style: { gap: "2px", minWidth: "0" } }, labelEl, metaEl),
        groupEl
      );
    }

    const handle = { sync };
    switcherInstances.add(handle);
    sync();
    container.replaceChildren(root);

    return Object.freeze({
      el: root,
      refresh: sync,
      destroy() {
        destroyed = true;
        switcherInstances.delete(handle);
        if (root.parentNode) root.remove();
      }
    });
  }

  function renderBanner(opts = {}) {
    if (!isDemoMode()) return null;
    const items = [
      el("span", { class: "pill blue" }, "Teacher Mode"),
      el("span", { class: "grow" }, "Live Demo · No XP or student progress recorded")
    ];
    if (opts && opts.projectRoot) {
      const projBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => {
          const rootEl = typeof opts.projectRoot === "function" ? opts.projectRoot() : opts.projectRoot;
          Projector.toggle(rootEl, { title: opts.title || document.title });
        }
      }, Projector.isActive() ? "Exit projector" : "Project view");
      items.push(projBtn);
    }
    return el("div", { class: "pq-demo-badge row", role: "status" }, items);
  }

  // ------------------------------------------------------------------
  // 4. Platform-Wide Classroom / Projector Mode (PQTeacher.Projector)
  // ------------------------------------------------------------------
  const PROJ_MIN = 1.0;
  const PROJ_MAX = 1.6;
  const PROJ_DEFAULT = 1.25;

  let projActive = false;
  let projScale = PROJ_DEFAULT;
  let projToolbar = null;
  let projRoot = null;
  let projPrevFocus = null;
  let projOnExit = null;
  let projTitleEl = null;
  let projScaleEl = null;
  let projFsBtn = null;
  const projListeners = new Set();

  function notifyProjector() {
    for (const fn of projListeners) {
      try { fn(projActive, projScale); } catch {}
    }
  }

  function applyScale(next) {
    const clamped = Math.round(Math.max(PROJ_MIN, Math.min(PROJ_MAX, Number(next) || PROJ_DEFAULT)) * 100) / 100;
    projScale = clamped;
    if (document.documentElement) {
      document.documentElement.style.setProperty("--pq-proj-scale", String(clamped));
    }
    if (projScaleEl) {
      projScaleEl.textContent = Math.round(clamped * 100) + "%";
    }
    notifyProjector();
    return projScale;
  }

  function updateFsButton() {
    if (!projFsBtn) return;
    const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    projFsBtn.textContent = isFs ? "Exit fullscreen" : "Fullscreen";
    projFsBtn.setAttribute("aria-pressed", String(isFs));
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        const target = document.documentElement;
        if (target.requestFullscreen) await target.requestFullscreen();
        else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
      }
    } catch {
      // Fullscreen may be blocked by headless/sandboxed environments; projector mode still works.
    }
    updateFsButton();
  }

  function onProjectorKeydown(e) {
    if (!projActive) return;
    if (e.key === "Escape") {
      // If teacher is typing inside an input/textarea, let Escape blur that field first
      const active = document.activeElement;
      if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return;
      e.preventDefault();
      Projector.exit();
    }
  }

  function onProjectorHashChange() {
    if (!projActive || !projTitleEl) return;
    setTimeout(() => {
      if (projActive && projTitleEl) {
        projTitleEl.textContent = document.title.replace(/\s*·\s*PyQuest Arena$/, "") || "Classroom Projector";
      }
    }, 30);
  }

  const Projector = Object.freeze({
    enter(rootEl, opts = {}) {
      ensureRoleHook();
      if (projActive) {
        if (opts && opts.title && projTitleEl) projTitleEl.textContent = opts.title;
        if (opts && typeof opts.scale === "number") applyScale(opts.scale);
        return true;
      }

      projActive = true;
      projPrevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      projRoot = rootEl instanceof HTMLElement ? rootEl : document.getElementById("main");
      projOnExit = typeof opts.onExit === "function" ? opts.onExit : null;

      if (projRoot) projRoot.setAttribute("data-pq-projector-root", "true");
      document.body.classList.add("pq-projector");

      const titleText = (opts && opts.title) || document.title.replace(/\s*·\s*PyQuest Arena$/, "") || "Classroom View";
      projTitleEl = el("strong", { class: "pq-projector-title" }, titleText);
      projScaleEl = el("span", { class: "pill pq-projector-scale", "aria-live": "polite" });

      const decBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        "aria-label": "Decrease classroom text size",
        onclick: () => Projector.setScale(-0.1)
      }, "A−");

      const incBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        "aria-label": "Increase classroom text size",
        onclick: () => Projector.setScale(0.1)
      }, "A+");

      projFsBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        "aria-pressed": "false",
        onclick: toggleFullscreen
      }, "Fullscreen");

      const exitBtn = el("button", {
        type: "button",
        class: "btn sm",
        onclick: () => Projector.exit()
      }, "Exit Projector (Esc)");

      projToolbar = el("div", {
        class: "pq-proj-toolbar",
        role: "toolbar",
        "aria-label": "Classroom projector controls"
      },
        el("div", { class: "pq-proj-title" },
          el("span", { class: "pill blue" }, "Classroom View"),
          isDemoMode() ? el("span", { class: "pill ok" }, "Demo · No XP") : null,
          projTitleEl
        ),
        el("div", { class: "pq-proj-controls" },
          decBtn,
          projScaleEl,
          incBtn,
          projFsBtn,
          exitBtn
        )
      );

      document.body.prepend(projToolbar);
      applyScale(opts && typeof opts.scale === "number" ? opts.scale : projScale);
      updateFsButton();

      document.addEventListener("keydown", onProjectorKeydown);
      document.addEventListener("fullscreenchange", updateFsButton);
      window.addEventListener("hashchange", onProjectorHashChange);
      exitBtn.focus();
      notifyProjector();
      return true;
    },

    exit() {
      if (!projActive) return false;
      projActive = false;
      document.body.classList.remove("pq-projector");
      if (projRoot) {
        projRoot.removeAttribute("data-pq-projector-root");
        projRoot = null;
      }
      if (document.documentElement) {
        document.documentElement.style.removeProperty("--pq-proj-scale");
      }
      if (projToolbar && projToolbar.parentNode) {
        projToolbar.remove();
      }
      projToolbar = null;
      projTitleEl = null;
      projScaleEl = null;
      projFsBtn = null;

      document.removeEventListener("keydown", onProjectorKeydown);
      document.removeEventListener("fullscreenchange", updateFsButton);
      window.removeEventListener("hashchange", onProjectorHashChange);

      if (document.fullscreenElement || document.webkitFullscreenElement) {
        try {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        } catch {}
      }

      const prev = projPrevFocus;
      const cb = projOnExit;
      projPrevFocus = null;
      projOnExit = null;

      if (prev && prev.isConnected && typeof prev.focus === "function") {
        try { prev.focus(); } catch {}
      }
      if (cb) {
        try { cb(); } catch {}
      }
      notifyProjector();
      return true;
    },

    toggle(rootEl, opts = {}) {
      if (projActive) return Projector.exit();
      return Projector.enter(rootEl, opts);
    },

    setScale(delta, opts = {}) {
      if (opts && opts.absolute) return applyScale(delta);
      return applyScale(projScale + Number(delta || 0));
    },

    getScale() {
      return projScale;
    },

    isActive() {
      return projActive;
    }
  });

  // ------------------------------------------------------------------
  // 5. Adaptive Teacher Solution Panel Rendering
  // ------------------------------------------------------------------
  function getSolutionPayload(kind, key) {
    if (!key) return null;
    const meta = (key.step_meta && typeof key.step_meta === "object") ? key.step_meta : {};
    if (kind === "decompose") {
      if (Array.isArray(meta.correct_order) && meta.correct_order.length) return meta.correct_order.slice();
      return key.runnable_code || key.solution || null;
    }
    if (kind === "bugbot") {
      return meta.counterexample || key.correct_option || key.answer || key.runnable_code || key.solution || null;
    }
    if (kind === "escape") {
      return key.correct_option || key.answer || key.solution || null;
    }
    if (kind === "quiz" || kind === "explain") {
      return key.correct_option || key.answer || key.runnable_code || null;
    }
    return key.runnable_code || key.solution || null;
  }

  function getRunnablePayload(kind, key) {
    if (!key) return null;
    const meta = (key.step_meta && typeof key.step_meta === "object") ? key.step_meta : {};
    if (kind === "quiz" || kind === "explain" || kind === "escape") {
      return key.runnable_code || null;
    }
    if (kind === "decompose") {
      return key.runnable_code || (Array.isArray(meta.correct_order) ? key.solution : null) || null;
    }
    return getSolutionPayload(kind, key);
  }

  function renderTalkingPoints(key) {
    const meta = (key && key.step_meta && typeof key.step_meta === "object") ? key.step_meta : {};
    const notes = key && key.teacher_notes;
    const points = Array.isArray(meta.talking_points) ? meta.talking_points : null;
    if (!notes && (!points || !points.length)) return null;
    const box = el("div", { class: "stack", style: { gap: "4px" } },
      el("div", { class: "eyebrow" }, "Classroom talking points")
    );
    if (notes) box.append(el("p", { class: "small" }, notes));
    if (points && points.length) {
      box.append(el("ul", { class: "pq-teacher-list small" }, points.map((p) => el("li", null, p))));
    }
    return box;
  }

  function renderDistractors(stepMeta) {
    if (!stepMeta || !stepMeta.distractors) return null;
    const d = stepMeta.distractors;
    const entries = Array.isArray(d)
      ? d.map((item) => ({
          option: item.option || item.label || "",
          reason: item.reason || item.explanation || item.fix || "",
          mis: item.misconception || item.mis || ""
        }))
      : typeof d === "object"
        ? Object.entries(d).map(([opt, val]) => {
            if (typeof val === "string") return { option: opt, reason: val, mis: "" };
            return {
              option: opt,
              reason: (val && (val.reason || val.fix || val.explanation)) || "",
              mis: (val && (val.misconception || val.mis || val.name)) || ""
            };
          })
        : [];
    const valid = entries.filter((e) => e.option && (e.reason || e.mis));
    if (!valid.length) return null;
    return el("div", { class: "stack", style: { gap: "6px" } },
      el("div", { class: "eyebrow" }, "Why the other choices are wrong"),
      el("ul", { class: "pq-teacher-list small" }, valid.map((e) =>
        el("li", null,
          el("code", null, e.option),
          e.mis ? [" ", el("span", { class: "pill warn" }, e.mis)] : null,
          e.reason ? " — " + e.reason : ""
        )
      ))
    );
  }

  function renderAdaptivePanel({ kind, key, showSolution, showExplain, onRunDemo, onTraceDemo }) {
    if (!key || (!showSolution && !showExplain)) return null;
    const meta = (key.step_meta && typeof key.step_meta === "object") ? key.step_meta : {};
    const panel = el("div", { class: "pq-teacher-panel" });

    // Header row with badges
    const badges = [el("span", { class: "eyebrow grow" }, showSolution ? "Official Teacher Solution" : "Classroom Explanation")];
    const cLabel = conceptLabel(key.concept);
    if (cLabel) badges.push(el("span", { class: "pill blue" }, cLabel));
    if (kind === "bug" && meta.errorType) badges.push(el("span", { class: "pill bad" }, meta.errorType));
    panel.append(el("div", { class: "row" }, badges));

    // If ONLY Explain is toggled (solution hidden)
    if (!showSolution && showExplain) {
      if (key.explanation) {
        panel.append(el("div", { class: "note" }, el("strong", null, "Explanation: "), key.explanation));
      } else {
        panel.append(el("p", { class: "small dim" }, "No separate classroom explanation is stored for this item yet."));
      }
      const tp = renderTalkingPoints(key);
      if (tp) panel.append(tp);
      return panel;
    }

    // Full adaptive solution views by kind
    if (kind === "quiz" || kind === "explain") {
      const ans = key.correct_option || key.answer || "";
      if (ans) {
        panel.append(el("div", { class: "note ok" }, el("strong", null, "Correct answer: "), el("code", null, ans)));
      }
      if (key.explanation) {
        panel.append(el("p", { class: "small" }, el("strong", null, "Why it is correct: "), key.explanation));
      }
      const dist = renderDistractors(meta);
      if (dist) panel.append(dist);
      if (key.runnable_code && typeof onTraceDemo === "function") {
        panel.append(el("div", { class: "row" },
          el("button", {
            type: "button",
            class: "btn plain sm",
            onclick: () => onTraceDemo(key.runnable_code, key)
          }, "Step through demo trace")
        ));
      }
    } else if (kind === "bug") {
      const bugLines = Array.isArray(key.bug_lines) ? key.bug_lines : [];
      if (bugLines.length) {
        panel.append(el("div", { class: "row" },
          el("span", { class: "pill bad" }, (bugLines.length > 1 ? "Buggy lines: " : "Buggy line: ") + bugLines.join(", ")),
          meta.errorType ? el("span", { class: "pill warn" }, "Error: " + meta.errorType) : null
        ));
      }
      if (key.explanation) {
        panel.append(el("div", { class: "note" }, el("strong", null, "Why it fails: "), key.explanation));
      }
      const fixCode = key.solution || key.runnable_code;
      if (fixCode) {
        panel.append(
          el("div", { class: "eyebrow" }, "Corrected code"),
          renderCodeListing(fixCode, bugLines)
        );
      }
      if (key.alt_solution) {
        panel.append(
          el("div", { class: "eyebrow" }, "Alternative fix"),
          renderCodeListing(key.alt_solution)
        );
      }
      if (key.expected_output) {
        panel.append(el("div", { class: "ex" }, el("b", null, "Expected output"), key.expected_output));
      }
    } else if (kind === "parsons") {
      const ordered = String(key.solution || key.runnable_code || "").replace(/\n$/, "");
      if (ordered) {
        const lines = ordered.split("\n");
        panel.append(
          el("div", { class: "eyebrow" }, "Canonical ordered blocks"),
          renderCodeListing(lines.join("\n"))
        );
      }
      if (key.explanation) {
        panel.append(el("div", { class: "note" }, el("strong", null, "Why this order works: "), key.explanation));
      }
    } else if (kind === "bugbot") {
      if (meta.counterexample) {
        panel.append(el("div", { class: "note ok" },
          el("strong", null, "Demo counterexample input: "),
          el("code", null, meta.counterexample)
        ));
      }
      if (key.explanation) {
        panel.append(el("p", { class: "small" }, el("strong", null, "Why BugBot fails: "), key.explanation));
      }
      if (key.solution) {
        panel.append(
          el("div", { class: "eyebrow" }, "Official reference function"),
          renderCodeListing(key.solution)
        );
      }
    } else if (kind === "decompose") {
      const orderSteps = Array.isArray(meta.correct_order)
        ? meta.correct_order
        : (key.solution ? String(key.solution).split("\n").map((s) => s.trim()).filter(Boolean) : []);
      if (orderSteps.length) {
        panel.append(
          el("div", { class: "eyebrow" }, "Canonical algorithm order"),
          el("ol", { class: "pq-teacher-list" }, orderSteps.map((st) => el("li", null, st)))
        );
      }
      if (key.explanation) {
        panel.append(el("div", { class: "note" }, el("strong", null, "Why this sequence works: "), key.explanation));
      }
      const decoyNotes = Array.isArray(meta.decoy_notes)
        ? meta.decoy_notes
        : Array.isArray(meta.decoys)
          ? meta.decoys
          : null;
      if (decoyNotes && decoyNotes.length) {
        panel.append(
          el("div", { class: "stack", style: { gap: "4px" } },
            el("div", { class: "eyebrow" }, "Decoy steps (why excluded)"),
            el("ul", { class: "pq-teacher-list small" }, decoyNotes.map((d) => {
              if (typeof d === "string") return el("li", null, d);
              const label = (d && (d.step || d.text || d.option)) || "";
              const why = (d && (d.reason || d.note || d.explanation)) || "";
              return el("li", null, el("strong", null, label), why ? " — " + why : "");
            }))
          )
        );
      } else {
        const dist = renderDistractors(meta);
        if (dist) panel.append(dist);
      }
      const pyCode = key.runnable_code || (Array.isArray(meta.correct_order) ? key.solution : null);
      if (pyCode) {
        panel.append(
          el("div", { class: "eyebrow" }, "Connected Python implementation"),
          renderCodeListing(pyCode)
        );
        const pyActions = el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } });
        if (typeof onRunDemo === "function") {
          pyActions.append(el("button", {
            type: "button",
            class: "btn blue sm",
            onclick: () => onRunDemo(pyCode, key)
          }, "Run solution"));
        }
        if (typeof onTraceDemo === "function") {
          pyActions.append(el("button", {
            type: "button",
            class: "btn plain sm",
            onclick: () => onTraceDemo(pyCode, key)
          }, "Step through"));
        }
        if (pyActions.childNodes.length) panel.append(pyActions);
      }
    } else if (kind === "escape") {
      const ans = key.correct_option || key.answer || "";
      if (ans) {
        panel.append(el("div", { class: "note ok" }, el("strong", null, "Step answer: "), el("code", null, ans)));
      }
      if (meta.clue) {
        panel.append(el("div", { class: "note" }, el("strong", null, "Door clue: "), el("code", null, meta.clue)));
      }
      if (key.explanation) {
        panel.append(el("p", { class: "small" }, key.explanation));
      }
    } else {
      // code, golf, professor, bot (including NumPy / matplotlib scientific missions)
      const refCode = key.solution || key.runnable_code;
      if (refCode) {
        panel.append(
          el("div", { class: "eyebrow" }, kind === "professor" ? "Optimal reference solution" : "Reference solution"),
          renderCodeListing(refCode)
        );
      }
      if (key.alt_solution) {
        panel.append(
          el("div", { class: "eyebrow" }, "Alternative solution"),
          renderCodeListing(key.alt_solution)
        );
      }
      if (key.expected_output) {
        const isDataPlot = key.concept === "numpy" || key.concept === "plot" || key.concept === "sensors" || meta.scientific;
        panel.append(el("div", { class: "ex" },
          el("b", null, isDataPlot ? "Expected numerical / plot result" : "Expected output"),
          key.expected_output
        ));
      }
      if (showExplain && key.explanation) {
        panel.append(el("div", { class: "note" }, el("strong", null, "Explanation: "), key.explanation));
      } else if (key.explanation) {
        panel.append(el("p", { class: "small" }, el("strong", null, "Explanation: "), key.explanation));
      }
    }

    const tp = renderTalkingPoints(key);
    if (tp) panel.append(tp);

    return panel;
  }

  // ------------------------------------------------------------------
  // 6. Reusable Teacher Control Bar: PQTeacher.mountBar(container, config)
  // ------------------------------------------------------------------
  function configHasDirectRunnableCode(config) {
    if (!config || typeof config !== "object") return false;
    return !!(
      normalizeCode(config.runnableCode) ||
      normalizeCode(config.code) ||
      normalizeCode(config.starterCode)
    );
  }

  function resolveCapabilities(config) {
    const kind = String(config.kind || "code");
    const hasKey = !!config.itemId;
    const hasUse = typeof config.onUseSolution === "function";
    const hasRun = typeof config.onRunSolution === "function";
    const hasStep = typeof config.onStepThrough === "function";
    const hasReset = typeof config.onResetDemo === "function";
    const hasEditor = typeof config.getEditorCode === "function";
    const hasDirectCode = configHasDirectRunnableCode(config);
    const explicitlyNoCode = config.hasRunnableCode === false || (
      "code" in config && !normalizeCode(config.code) && !hasDirectCode && !hasEditor
    );
    const canResolveStepCode = !explicitlyNoCode && (
      hasDirectCode ||
      hasEditor ||
      hasKey ||
      (hasStep && config.onStepThrough.length === 0)
    );

    const defaults = {
      showSolution: hasKey && kind !== "sandbox" && kind !== "class-battle",
      explain: hasKey && kind !== "sandbox" && kind !== "class-battle",
      useSolution: hasKey && hasUse && ["code", "bug", "bot", "parsons", "decompose", "golf", "professor", "bugbot", "escape", "duel"].includes(kind),
      runSolution: hasRun && ["code", "bug", "bot", "parsons", "decompose", "golf", "professor", "bugbot", "duel"].includes(kind),
      stepThrough: hasStep && canResolveStepCode,
      resetDemo: hasReset,
      projectView: true
    };

    return { ...defaults, ...(config.capabilities || {}) };
  }

  function mountBar(container, config = {}) {
    ensureRoleHook();
    if (!container || !(container instanceof Node) || !isVerifiedTeacher()) {
      return Object.freeze({
        refresh: () => {},
        reset: () => {},
        destroy: () => {},
        isMounted: () => false
      });
    }

    const kind = String(config.kind || "code");
    const caps = resolveCapabilities(config);

    let loadedKey = null;
    let showSolution = false;
    let showExplain = false;
    let lastLoadedSolution = null;
    let busy = false;
    let destroyed = false;

    const root = el("section", {
      class: "pq-teacher-bar",
      "aria-label": "Teacher Mode controls"
    });

    const headerRow = el("div", { class: "pq-teacher-bar-head" },
      el("span", { class: "pill warn" }, "Teacher Mode"),
      el("span", { class: "small dim grow" }, "Live Demo · No XP or student progress recorded")
    );

    const btnRow = el("div", { class: "pq-teacher-actions" });
    const statusChip = el("div", { class: "small pq-teacher-status hide", role: "status", "aria-live": "polite" });
    const panelHost = el("div", { class: "pq-teacher-panel-host" });

    root.append(headerRow, btnRow, statusChip, panelHost);
    container.replaceChildren(root);

    function setStatus(text, tone = "info") {
      if (!text) {
        statusChip.className = "small pq-teacher-status hide";
        statusChip.textContent = "";
        return;
      }
      const cls = tone === "error"
        ? "note bad"
        : tone === "ok"
          ? "note ok"
          : tone === "warn"
            ? "note warn"
            : "note";
      statusChip.className = cls + " small pq-teacher-status";
      statusChip.textContent = text;
    }

    function isBusySkipResult(res) {
      if (res === false) return true;
      if (res && typeof res === "object" && (res.skipped === true || res.busy === true)) {
        return !res.reason || res.reason === "busy";
      }
      return false;
    }

    function hasStepCapabilityAvailable(key) {
      if (config.hasRunnableCode === false) return false;
      const hasEditor = typeof config.getEditorCode === "function";
      const hasDirect = configHasDirectRunnableCode(config);
      if ("code" in config && !normalizeCode(config.code) && !hasDirect && !hasEditor) {
        return false;
      }
      if (hasDirect || hasEditor) return true;
      if (key) {
        if (normalizeCode(getRunnablePayload(kind, key)).length > 0) return true;
        if ((kind === "escape" || kind === "quiz") && typeof config.onStepThrough === "function" && config.onStepThrough.length === 0) {
          return true;
        }
        return false;
      }
      if (config.itemId) return true;
      return typeof config.onStepThrough === "function" && config.onStepThrough.length === 0;
    }

    async function ensurePythonReady() {
      const py = globalThis.PQ && globalThis.PQ.Py;
      if (!py) return true;
      if (py.status === "ready") return true;
      if (typeof py.ensure === "function") {
        setStatus("Loading Python runtime...", "info");
        await py.ensure();
        if (destroyed) return false;
        if (py.status !== "ready") {
          throw new Error("Python runtime is not ready yet. Please try again.");
        }
        return true;
      }
      throw new Error("Python runtime is still loading. Please try again in a moment.");
    }

    function resolveProjectRoot() {
      if (typeof config.projectRoot === "function") return config.projectRoot();
      return config.projectRoot || document.getElementById("main");
    }

    async function loadKey() {
      if (loadedKey) return loadedKey;
      setStatus("Loading private answer key…", "info");
      loadedKey = await fetchAnswerKey(config.itemId);
      setStatus("");
      return loadedKey;
    }

    function repaintPanel() {
      if (destroyed) return;
      const rendered = renderAdaptivePanel({
        kind,
        key: loadedKey,
        showSolution,
        showExplain,
        onRunDemo: caps.runSolution ? async (code, key) => {
          if (busy || destroyed || typeof config.onRunSolution !== "function") return;
          busy = true;
          syncButtons();
          try {
            const pyReady = await ensurePythonReady();
            if (!pyReady || destroyed) return;
            setStatus("Running teacher demo (not graded)…", "info");
            const runRes = await config.onRunSolution(code, key);
            if (destroyed) return;
            if (isBusySkipResult(runRes)) {
              setStatus("Busy — wait for current run to finish", "warn");
            } else if (runRes && typeof runRes === "object" && runRes.skipped === true) {
              setStatus(runRes.message || "Demo run skipped — " + (runRes.reason || "unavailable"), "warn");
            } else {
              setStatus("Demo run complete — no XP or progress recorded", "ok");
            }
          } catch (e) {
            if (!destroyed) {
              setStatus(e && e.message ? e.message : "Could not run demo solution.", "error");
            }
          } finally {
            busy = false;
            if (!destroyed) syncButtons();
          }
        } : null,
        onTraceDemo: caps.stepThrough ? (code, key) => runStep(code, key) : null
      });
      if (rendered) panelHost.replaceChildren(rendered);
      else panelHost.textContent = "";
      syncButtons();
    }

    // Create buttons conditionally per capability
    const showBtn = caps.showSolution
      ? el("button", { type: "button", class: "btn plain sm", "aria-expanded": "false" }, "Show solution")
      : null;
    const explainBtn = caps.explain
      ? el("button", { type: "button", class: "btn plain sm", "aria-pressed": "false" }, "Explain")
      : null;
    const useBtn = caps.useSolution
      ? el("button", { type: "button", class: "btn plain sm" }, "Use solution")
      : null;
    const runBtn = caps.runSolution
      ? el("button", { type: "button", class: "btn blue sm" }, "Run solution")
      : null;
    const stepBtn = caps.stepThrough
      ? el("button", { type: "button", class: "btn plain sm" }, "Step through")
      : null;
    const resetBtn = caps.resetDemo
      ? el("button", { type: "button", class: "btn plain sm" }, "Reset demo")
      : null;
    const projectBtn = caps.projectView
      ? el("button", { type: "button", class: "btn plain sm", "aria-pressed": String(Projector.isActive()) },
          Projector.isActive() ? "Exit projector" : "Project view")
      : null;

    [showBtn, explainBtn, useBtn, runBtn, stepBtn, resetBtn, projectBtn]
      .filter(Boolean)
      .forEach((b) => btnRow.append(b));

    function syncButtons() {
      if (showBtn) {
        showBtn.textContent = showSolution ? "Hide solution" : "Show solution";
        showBtn.setAttribute("aria-expanded", String(showSolution));
        showBtn.disabled = busy;
      }
      if (explainBtn) {
        explainBtn.setAttribute("aria-pressed", String(showExplain));
        explainBtn.disabled = busy;
      }
      if (useBtn) useBtn.disabled = busy;
      if (runBtn) runBtn.disabled = busy;
      if (stepBtn) {
        const canStep = hasStepCapabilityAvailable(loadedKey);
        stepBtn.classList.toggle("hide", !canStep);
        stepBtn.hidden = !canStep;
        stepBtn.disabled = busy || !canStep;
      }
      if (resetBtn) resetBtn.disabled = busy;
      if (projectBtn) {
        const active = Projector.isActive();
        projectBtn.textContent = active ? "Exit projector" : "Project view";
        projectBtn.setAttribute("aria-pressed", String(active));
      }
    }

    async function doUseSolution({ silentConfirm = false } = {}) {
      const key = await loadKey();
      const payload = getSolutionPayload(kind, key);
      if (!payload) throw new Error("No usable demo solution is stored for this item.");

      if (!silentConfirm && typeof config.getEditorCode === "function") {
        const current = normalizeCode(config.getEditorCode());
        const starter = normalizeCode(config.starterCode);
        const last = normalizeCode(lastLoadedSolution);
        const modified = current.length > 0 && current !== starter && current !== last && current !== normalizeCode(payload);
        if (modified && typeof window !== "undefined" && typeof window.confirm === "function") {
          const ok = window.confirm("Replace your current editor code with the official demo solution?");
          if (!ok) return { cancelled: true, payload, key };
        }
      }

      if (typeof config.onUseSolution === "function") {
        await config.onUseSolution(payload, key);
      }
      lastLoadedSolution = payload;
      setStatus("Demo solution loaded — not submitted or graded", "ok");
      return { cancelled: false, payload, key };
    }

    async function runStep(explicitCode, explicitKey) {
      if (busy || destroyed || typeof config.onStepThrough !== "function") return;
      busy = true;
      syncButtons();
      try {
        let key = explicitKey || loadedKey;
        let code = explicitCode;
        if (!code) {
          code = config.runnableCode || config.code || "";
        }
        if (!code && config.itemId) {
          key = await loadKey();
          if (destroyed) return;
          code = getRunnablePayload(kind, key);
        }
        if (!code && typeof config.getEditorCode === "function") {
          code = config.getEditorCode();
        }
        if (!code && config.starterCode) {
          code = config.starterCode;
        }
        const hasCodeStr = normalizeCode(code).length > 0;
        const allowsClosureTrace = (kind === "escape" || kind === "quiz") && config.onStepThrough.length === 0 && config.hasRunnableCode !== false;
        if (!hasCodeStr && !allowsClosureTrace) {
          setStatus("No runnable Python code is attached to this item.", "warn");
          return;
        }
        const pyReady = await ensurePythonReady();
        if (!pyReady || destroyed) return;
        setStatus("Preparing step-through demo (not graded)…", "info");
        const stepRes = await config.onStepThrough(code, key);
        if (destroyed) return;
        if (isBusySkipResult(stepRes)) {
          setStatus("Busy — wait for current run to finish", "warn");
        } else if (stepRes && typeof stepRes === "object" && stepRes.skipped === true) {
          setStatus(stepRes.message || "Step-through skipped — " + (stepRes.reason || "unavailable"), "warn");
        } else {
          setStatus("Step-through demo ready — no XP or progress recorded", "ok");
        }
      } catch (e) {
        if (!destroyed) {
          setStatus(e && e.message ? e.message : "Could not step through demo.", "error");
        }
      } finally {
        busy = false;
        if (!destroyed) syncButtons();
      }
    }

    if (showBtn) {
      showBtn.addEventListener("click", async () => {
        if (busy || destroyed) return;
        if (showSolution) {
          showSolution = false;
          if (typeof config.onRevealHighlight === "function") {
            try { config.onRevealHighlight(loadedKey, false); } catch {}
          }
          repaintPanel();
          return;
        }
        busy = true;
        syncButtons();
        try {
          const key = await loadKey();
          showSolution = true;
          if (typeof config.onRevealHighlight === "function") {
            try { config.onRevealHighlight(key, true); } catch {}
          }
          repaintPanel();
        } catch (e) {
          setStatus(e && e.message ? e.message : "Could not load private answer key.", "error");
        } finally {
          busy = false;
          syncButtons();
        }
      });
    }

    if (explainBtn) {
      explainBtn.addEventListener("click", async () => {
        if (busy || destroyed) return;
        if (showExplain) {
          showExplain = false;
          repaintPanel();
          return;
        }
        busy = true;
        syncButtons();
        try {
          await loadKey();
          showExplain = true;
          repaintPanel();
        } catch (e) {
          setStatus(e && e.message ? e.message : "Could not load explanation.", "error");
        } finally {
          busy = false;
          syncButtons();
        }
      });
    }

    if (useBtn) {
      useBtn.addEventListener("click", async () => {
        if (busy || destroyed) return;
        busy = true;
        syncButtons();
        try {
          await doUseSolution({ silentConfirm: false });
        } catch (e) {
          setStatus(e && e.message ? e.message : "Could not load demo solution.", "error");
        } finally {
          busy = false;
          syncButtons();
        }
      });
    }

    if (runBtn) {
      runBtn.addEventListener("click", async () => {
        if (busy || destroyed) return;
        busy = true;
        syncButtons();
        try {
          const key = config.itemId ? await loadKey() : null;
          if (destroyed) return;
          const usePayload = key ? getSolutionPayload(kind, key) : (typeof config.getEditorCode === "function" ? config.getEditorCode() : "");
          const runPayload = key ? getRunnablePayload(kind, key) : usePayload;
          if (key && !runPayload) throw new Error("No runnable demo solution is stored for this item.");
          if (!key && typeof config.getEditorCode === "function" && !normalizeCode(runPayload)) {
            setStatus("No runnable Python code is attached to run.", "warn");
            return;
          }
          if (typeof config.onUseSolution === "function" && usePayload) {
            await config.onUseSolution(usePayload, key);
            lastLoadedSolution = usePayload;
          }
          if (destroyed) return;
          const pyReady = await ensurePythonReady();
          if (!pyReady || destroyed) return;
          setStatus("Running teacher demo (not graded)…", "info");
          const runRes = await config.onRunSolution(runPayload, key);
          if (destroyed) return;
          if (isBusySkipResult(runRes)) {
            setStatus("Busy — wait for current run to finish", "warn");
          } else if (runRes && typeof runRes === "object" && runRes.skipped === true) {
            setStatus(runRes.message || "Demo run skipped — " + (runRes.reason || "unavailable"), "warn");
          } else {
            setStatus("Demo run complete — no XP or progress recorded", "ok");
          }
        } catch (e) {
          if (!destroyed) {
            setStatus(e && e.message ? e.message : "Could not run demo solution.", "error");
          }
        } finally {
          busy = false;
          if (!destroyed) syncButtons();
        }
      });
    }

    if (stepBtn) {
      stepBtn.addEventListener("click", () => {
        if (destroyed || !hasStepCapabilityAvailable(loadedKey)) return;
        runStep();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (busy || destroyed) return;
        showSolution = false;
        showExplain = false;
        lastLoadedSolution = null;
        if (typeof config.onRevealHighlight === "function") {
          try { config.onRevealHighlight(loadedKey, false); } catch {}
        }
        panelHost.textContent = "";
        setStatus("");
        if (typeof config.onResetDemo === "function") {
          try { config.onResetDemo(); } catch {}
        }
        syncButtons();
      });
    }

    if (projectBtn) {
      projectBtn.addEventListener("click", () => {
        if (destroyed) return;
        Projector.toggle(resolveProjectRoot(), { title: config.title || document.title });
        syncButtons();
      });
    }

    const onProjChange = () => syncButtons();
    projListeners.add(onProjChange);
    syncButtons();

    return Object.freeze({
      refresh() {
        if (destroyed) return;
        if (!isVerifiedTeacher()) {
          if (root.parentNode) root.remove();
          return;
        }
        syncButtons();
      },
      reset() {
        if (destroyed) return;
        showSolution = false;
        showExplain = false;
        lastLoadedSolution = null;
        panelHost.textContent = "";
        setStatus("");
        syncButtons();
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        projListeners.delete(onProjChange);
        if (root.parentNode) root.remove();
      },
      isMounted: () => !destroyed
    });
  }

  // ------------------------------------------------------------------
  // 7. Teacher-Only Class Access, Sign-In Method & Class List Management
  // ------------------------------------------------------------------
  function generateReadableCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(6);
    if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === "function") {
      globalThis.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    let body = "";
    for (let i = 0; i < bytes.length; i++) {
      body += alphabet[bytes[i] % alphabet.length];
    }
    return "PYQ-" + body.slice(0, 3) + "-" + body.slice(3, 6);
  }

  // Accepts pasted or uploaded CSV/TSV/semicolon lines: "number, full name"
  // or "number; first name; last name". A first row without digits is treated as a header.
  function parseRosterText(text) {
    const rows = [];
    const lines = String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    lines.forEach((line, i) => {
      const cells = line.split(/\t|;|,/).map((c) => c.trim().replace(/^"|"$/g, "")).filter((c) => c !== "");
      if (cells.length < 2) return;
      if (i === 0 && !/\d/.test(cells[0])) return; // header row
      rows.push({
        student_no: cells[0].replace(/\s+/g, ""),
        full_name: cells.slice(1).join(" ").replace(/\s+/g, " ")
      });
    });
    return rows;
  }

  // Formula-injection-safe CSV cell encoder (prefixes leading = + - @ \t \r with ')
  function csvCell(v) {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[",;\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function downloadCsv(filename, header, rows) {
    const body = [header].concat(rows).map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + body], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function printPinSlips(cls, activeCode, pins) {
    const w = window.open("", "_blank");
    if (!w) return false;
    const courseSlug = normalizeCourseSlug(cls.course_id || cls.course_key || getActiveCourseId()) || getActiveCourseId();
    const courseShort = cls.course_key || getCourseShortTitle(courseSlug);
    const url = getCourseLaunchUrl(courseSlug);
    const slips = pins.map((p) =>
      '<div class="slip">' +
        '<div class="cls">' + escHtml(cls.display_name || courseShort || "") + '</div>' +
        '<div class="name">' + escHtml(p.full_name || p.student_no || "") + '</div>' +
        '<table>' +
          '<tr><td>Address</td><td class="url">' + escHtml(url) + '</td></tr>' +
          (activeCode ? '<tr><td>Class code</td><td><b>' + escHtml(activeCode) + '</b></td></tr>' : '') +
          '<tr><td>Student number</td><td><b>' + escHtml(p.student_no || "") + '</b></td></tr>' +
          '<tr><td>PIN</td><td><b class="pin">' + escHtml(p.pin || "") + '</b></td></tr>' +
        '</table>' +
        '<div class="note">Keep your PIN private. Ask your instructor for a new PIN if you lose it.</div>' +
      '</div>'
    ).join("");
    w.document.write(
      '<!doctype html><html><head><meta charset="utf-8"><title>PIN slips · ' + escHtml(courseShort || "") + '</title><style>' +
      'body{font-family:system-ui,-apple-system,sans-serif;margin:12mm;color:#111}' +
      '.noprint{margin:0 0 10px;display:flex;align-items:center;gap:10px;font-size:13px;color:#444}' +
      '.noprint button{padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer}' +
      '.grid{display:grid;grid-template-columns:1fr 1fr;gap:0}' +
      '.slip{border:1px dashed #888;padding:5mm;break-inside:avoid;page-break-inside:avoid;font-size:10.5pt}' +
      '.cls{font-size:8.5pt;color:#555;font-weight:600}.name{font-weight:700;font-size:11.5pt;margin:1.5mm 0 2mm}' +
      'table{width:100%;border-collapse:collapse}' +
      'td{padding:0.8mm 3mm 0.8mm 0;vertical-align:top;overflow-wrap:anywhere}' +
      'td:first-child{color:#555;white-space:nowrap;width:1%}' +
      '.url{font-family:monospace;font-size:9pt}' +
      '.pin{font-family:monospace;font-size:14pt;letter-spacing:.14em}' +
      '.note{font-size:8pt;color:#555;margin-top:2.5mm}' +
      '@media print{.noprint{display:none}body{margin:8mm}}' +
      '</style></head><body>' +
      '<p class="noprint"><button type="button" onclick="window.print()">Print PIN slips</button> Cut along the dashed lines and hand one slip to each student.</p>' +
      '<div class="grid">' + slips + '</div></body></html>'
    );
    w.document.close();
    return true;
  }

  function resolveClassSignInMethod(cls) {
    const raw = cls && typeof cls.sign_in_method === "string" ? cls.sign_in_method.trim().toLowerCase() : "";
    if (raw === "pin" || raw === "google" || raw === "both") return raw;
    return cls && cls.roster_required ? "pin" : "google";
  }

  function signInMethodLabel(method) {
    if (method === "pin") return "Student number + PIN";
    if (method === "both") return "Both (PIN or Google)";
    return "Google + class code";
  }

  function renderSignInMethodControl(cls, setMsg, reloadOverview) {
    const classId = cls.class_id || cls.id;
    const current = resolveClassSignInMethod(cls);
    const options = [
      { id: "pin", label: "PIN" },
      { id: "google", label: "Google" },
      { id: "both", label: "Both" }
    ];

    const descMap = {
      pin: "Students enter the class code, then sign in with their student number and 6-digit PIN (Google hidden).",
      google: "Students enter the class code, then sign in with Google.",
      both: "Students enter the class code, then choose either student number + PIN or Google."
    };

    const buttons = [];
    const seg = el("div", {
      class: "pq-signin-seg",
      role: "group",
      "aria-label": "Class sign-in method"
    });

    for (const opt of options) {
      const isOn = current === opt.id;
      const btn = el("button", {
        type: "button",
        class: isOn ? "on" : "",
        "aria-pressed": String(isOn),
        "data-signin-method": opt.id,
        onclick: async () => {
          if (opt.id === current) return;
          if (!globalThis.PQCloud || typeof PQCloud.teacherSetClassSignInMethod !== "function") {
            setMsg("Sign-in method RPC is not available yet.", "error");
            return;
          }
          if (opt.id === "pin" && Number(cls.active_guest_grants || 0) > 0 && typeof window !== "undefined" && typeof window.confirm === "function") {
            const ok = window.confirm(
              "Switch this class to Student number + PIN? Existing anonymous guest passes for this class will be revoked."
            );
            if (!ok) return;
          }
          buttons.forEach((b) => { b.disabled = true; });
          setMsg("Updating sign-in method to " + signInMethodLabel(opt.id) + "…", "info");
          try {
            const res = await PQCloud.teacherSetClassSignInMethod(classId, opt.id);
            if (!res || !res.ok) throw new Error((res && res.error) || "Could not update sign-in method.");
            setMsg("Sign-in method updated to " + signInMethodLabel(opt.id) + ".", "ok");
            await reloadOverview();
          } catch (e) {
            setMsg((e && e.message) || "Failed to update sign-in method.", "error");
            buttons.forEach((b) => { b.disabled = false; });
          }
        }
      }, opt.label);
      buttons.push(btn);
      seg.append(btn);
    }

    return el("div", { class: "pq-signin-method-row" },
      el("div", { class: "stack grow", style: { gap: "2px", minWidth: "200px" } },
        el("div", { class: "eyebrow" }, "Sign-in Method · " + signInMethodLabel(current)),
        el("div", { class: "small dim" }, descMap[current])
      ),
      seg
    );
  }

  function renderRosterSection(cls, activeCode, setMsg, reloadOverview) {
    const classId = cls.class_id || cls.id;
    const method = resolveClassSignInMethod(cls);
    const courseSlug = normalizeCourseSlug(cls.course_id || cls.course_key || getActiveCourseId()) || getActiveCourseId();
    const count = Number(cls.roster_count) || 0;
    const wrap = el("div", { class: "pq-roster-panel" });
    const pinHost = el("div", { class: "stack", style: { gap: "6px" } });
    const tableHost = el("div", { class: "stack", style: { gap: "6px" } });
    let lastRoster = null;

    function showPins(pins, title) {
      if (!pins || !pins.length) {
        pinHost.replaceChildren();
        return;
      }
      const printBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        onclick: () => {
          if (!printPinSlips(cls, activeCode, pins)) {
            setMsg("Allow pop-ups for this page to print PIN slips.", "error");
          }
        }
      }, "Print PIN slips");
      const csvBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => {
          downloadCsv(
            courseSlug + "-pins.csv",
            ["student_no", "full_name", "pin"],
            pins.map((p) => [p.student_no, p.full_name, p.pin])
          );
        }
      }, "Download PINs (CSV)");
      pinHost.replaceChildren(
        el("div", { class: "pq-roster-pins-banner" },
          el("div", { class: "small" },
            el("strong", null, title + ": "),
            pins.length + " PIN" + (pins.length === 1 ? "" : "s") +
              " generated. PINs are shown only once (the server stores only a bcrypt hash). Print or download them before leaving this page."
          ),
          el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap" } }, printBtn, csvBtn)
        )
      );
    }

    async function loadRoster() {
      tableHost.replaceChildren(el("div", { class: "small dim" }, "Loading class list…"));
      try {
        const res = await PQCloud.teacherGetRoster(classId);
        if (!res || !res.ok) throw new Error((res && res.error) || "Could not load the class list.");
        lastRoster = res;
        const students = Array.isArray(res.students) ? res.students : [];
        if (!students.length) {
          tableHost.replaceChildren(el("div", { class: "small dim" }, "No students on the class list yet."));
          return;
        }
        const fmt = (t) => {
          if (!t) return "—";
          try { return new Date(t).toLocaleString(); } catch { return String(t); }
        };
        const rows = students.map((s) => {
          const resetBtn = el("button", {
            type: "button",
            class: "btn plain sm",
            disabled: !s.active,
            onclick: async () => {
              if (typeof window !== "undefined" && typeof window.confirm === "function") {
                const ok = window.confirm(
                  "Create a new PIN for " + (s.full_name || s.student_no) + "? Their old PIN stops working immediately, any lockout is cleared, and open sessions are signed out."
                );
                if (!ok) return;
              }
              resetBtn.disabled = true;
              try {
                const r = await PQCloud.teacherResetRosterPins(classId, [s.student_no]);
                if (!r || !r.ok) throw new Error((r && r.error) || "Could not reset the PIN.");
                showPins(r.new_pins || [], "New PIN for " + (s.full_name || s.student_no));
                setMsg("New PIN created for " + (s.full_name || s.student_no) + ".", "ok");
                await loadRoster();
              } catch (e) {
                setMsg((e && e.message) || "Could not reset the PIN.", "error");
                resetBtn.disabled = false;
              }
            }
          }, "New PIN");

          const statusPill = !s.active
            ? el("span", { class: "pill" }, "Removed")
            : s.locked
              ? el("span", { class: "pill bad" }, "Locked (wrong PINs)")
              : s.last_login_at
                ? el("span", { class: "pill ok" }, "Active")
                : el("span", { class: "pill warn" }, "Not signed in yet");

          const statusExtra = [];
          if (s.has_google) {
            statusExtra.push(el("span", { class: "pill blue", style: { marginLeft: "4px" } }, "Google linked"));
          }
          if (Number(s.other_active_classes) > 0) {
            statusExtra.push(el("span", { class: "pill", style: { marginLeft: "4px" }, title: "Enrolled in another active class" }, "+" + s.other_active_classes + " class"));
          }

          return el("tr", { class: s.active ? "" : "pq-roster-inactive" },
            el("td", { class: "mono" }, s.student_no || ""),
            el("td", null, s.full_name || ""),
            el("td", { class: "small" }, statusPill, ...statusExtra),
            el("td", { class: "small" }, fmt(s.last_login_at)),
            el("td", { class: "mono num" }, String(s.graded_solved ?? s.solved ?? 0)),
            el("td", { class: "mono num" }, String(s.xp || 0)),
            el("td", null, resetBtn)
          );
        });

        tableHost.replaceChildren(
          el("div", { class: "scroll-x" },
            el("table", { class: "pq-roster-table" },
              el("thead", null,
                el("tr", null,
                  el("th", null, "Student No"),
                  el("th", null, "Name"),
                  el("th", null, "Status"),
                  el("th", null, "Last sign-in"),
                  el("th", { class: "num" }, "Solved"),
                  el("th", { class: "num" }, "XP"),
                  el("th", null, "PIN")
                )
              ),
              el("tbody", null, ...rows)
            )
          )
        );
      } catch (e) {
        tableHost.replaceChildren(el("div", { class: "note bad small" }, (e && e.message) || "Could not load the class list."));
      }
    }

    const listInput = el("textarea", {
      class: "input mono",
      rows: "4",
      spellcheck: "false",
      placeholder: "Paste from Excel, CSV, or TSV — one student per line:\n2025001, Ada Yilmaz\n2025002; Can; Demir",
      "aria-label": "Class list to upload",
      style: { width: "100%", minHeight: "88px" }
    });

    const fileMetaEl = el("span", { class: "small dim" }, "");
    const fileInput = el("input", {
      type: "file",
      accept: ".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain",
      "aria-label": "Upload CSV or TSV class list file",
      onchange: async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          listInput.value = text;
          const parsed = parseRosterText(text);
          fileMetaEl.textContent = file.name + " (" + parsed.length + " student" + (parsed.length === 1 ? "" : "s") + " detected)";
        } catch {
          setMsg("Could not read the selected file.", "error");
        }
        fileInput.value = "";
      }
    });

    const replaceBox = el("input", { type: "checkbox", id: "pq-roster-replace-" + classId });
    const countText = el("div", { class: "small dim" }, count + " student" + (count === 1 ? "" : "s") + " on the list");
    const showBtn = el("button", { type: "button", class: "btn plain sm", disabled: count === 0, onclick: () => loadRoster() }, "Show class list");

    const exportBtn = el("button", {
      type: "button",
      class: "btn plain sm",
      onclick: async () => {
        if (!lastRoster) await loadRoster();
        const students = (lastRoster && lastRoster.students) || [];
        downloadCsv(
          courseSlug + "-results.csv",
          ["student_no", "full_name", "active", "last_sign_in", "graded_solved", "graded_attempts", "items_done", "xp"],
          students.map((s) => [
            s.student_no,
            s.full_name,
            s.active ? "yes" : "no",
            s.last_login_at || "",
            s.graded_solved || 0,
            s.graded_attempts || 0,
            s.solved || 0,
            s.xp || 0
          ])
        );
      }
    }, "Download results (CSV)");

    const deleteBtn = el("button", {
      type: "button",
      class: "btn plain sm",
      disabled: count === 0,
      onclick: async () => {
        if (typeof window === "undefined" || typeof window.prompt !== "function") return;
        const typed = window.prompt(
          "End of term cleanup: this deletes this class's roster memberships, passes, progress, and graded attempts.\n" +
          "Students who are still enrolled in another active class keep their PIN and their data in other classes.\n\n" +
          "Type DELETE to confirm."
        );
        if (typed === null) return;
        deleteBtn.disabled = true;
        try {
          const res = await PQCloud.teacherDeleteRoster(classId, typed.trim());
          if (!res || !res.ok) throw new Error((res && res.error) || "Could not delete the class list.");
          const deletedN = Number(res.deleted) || 0;
          const keptN = Number(res.kept_other_classes ?? res.preserved_students) || 0;
          setMsg(
            "Removed " + deletedN + " student" + (deletedN === 1 ? "" : "s") + " from this class" +
              (keptN > 0 ? " (" + keptN + " kept their PIN and data for other active classes)." : "."),
            "ok"
          );
          pinHost.replaceChildren();
          tableHost.replaceChildren();
          await reloadOverview();
        } catch (e) {
          setMsg((e && e.message) || "Could not delete the class list.", "error");
          deleteBtn.disabled = false;
        }
      }
    }, "Delete class list…");

    const uploadBtn = el("button", {
      type: "button",
      class: "btn blue sm",
      onclick: async () => {
        const rows = parseRosterText(listInput.value);
        if (!rows.length) {
          setMsg("No students found. Enter one line per student: student_no, full_name.", "error");
          return;
        }
        uploadBtn.disabled = true;
        setMsg("Uploading " + rows.length + " student" + (rows.length === 1 ? "" : "s") + "…", "info");
        try {
          const res = await PQCloud.teacherImportRoster(classId, rows, replaceBox.checked);
          if (!res || !res.ok) throw new Error((res && res.error) || "Could not upload the class list.");
          const rejected = Array.isArray(res.rejected) ? res.rejected : [];
          const reused = Number(res.reused_existing_pin) || 0;
          setMsg(
            "Class list saved: " + (res.inserted || 0) + " new, " + (res.updated || 0) + " updated" +
            (res.deactivated ? ", " + res.deactivated + " removed" : "") +
            (reused > 0 ? " (" + reused + " kept existing PIN from another course)" : "") +
            (rejected.length ? ". Skipped " + rejected.length + " invalid line(s): " + rejected.map((r) => r.student_no || "?").join(", ") : "") + ".",
            rejected.length ? "error" : "ok"
          );
          listInput.value = "";
          fileMetaEl.textContent = "";
          showPins(res.new_pins || [], "New student PINs");
          await loadRoster();
          const activeCount = ((lastRoster && lastRoster.students) || []).filter((x) => x.active).length;
          countText.textContent = activeCount + " student" + (activeCount === 1 ? "" : "s") + " on the list";
          const hasAny = !!(lastRoster && lastRoster.students && lastRoster.students.length);
          showBtn.disabled = !hasAny;
          deleteBtn.disabled = !hasAny;
        } catch (e) {
          setMsg((e && e.message) || "Could not upload the class list.", "error");
        } finally {
          uploadBtn.disabled = false;
        }
      }
    }, "Upload class list");

    wrap.append(
      el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
        el("div", { class: "grow" },
          el("div", { class: "eyebrow" }, "Class List · Student Number + PIN"),
          countText
        ),
        el("span", { class: method === "pin" || method === "both" ? "pill ok" : "pill" },
          method === "pin" ? "PIN required" : method === "both" ? "PIN or Google" : "Google only"
        )
      ),
      el("div", { class: "pq-roster-upload-row" },
        el("label", { class: "pq-roster-file-label" }, fileInput, "Upload CSV / TSV file"),
        fileMetaEl
      ),
      listInput,
      el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px 12px", alignItems: "center" } },
        uploadBtn,
        el("label", { class: "small dim", for: "pq-roster-replace-" + classId }, replaceBox, " Remove students who are not in this list")
      ),
      el("div", { class: "small dim" }, "Brand-new students get a 6-digit PIN shown once. Students already in another active course keep their existing PIN; use New PIN if one is lost."),
      pinHost,
      el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
        showBtn,
        exportBtn,
        deleteBtn
      ),
      tableHost
    );
    return wrap;
  }

  function renderCreateClassForm(setMsg, reloadOverview) {
    const activeSlug = getActiveCourseId();
    const activeShort = getCourseShortTitle(activeSlug);
    const activeFull = getCourseTitle(activeSlug);

    const nameInput = el("input", {
      type: "text",
      class: "input",
      maxlength: "120",
      placeholder: activeShort + " — " + activeFull,
      "aria-label": "Class display name"
    });
    const yearInput = el("input", {
      type: "text",
      class: "input",
      maxlength: "40",
      placeholder: "e.g. 2025-26 Spring",
      "aria-label": "Academic year or term"
    });
    const methodSel = el("select", {
      class: "input",
      "aria-label": "Initial sign-in method"
    },
      el("option", { value: "pin", selected: true }, "Student number + PIN (spring default)"),
      el("option", { value: "google" }, "Google + class code"),
      el("option", { value: "both" }, "Both (PIN or Google)")
    );
    const codeInput = el("input", {
      type: "text",
      class: "input mono grow",
      maxlength: "40",
      autocomplete: "off",
      placeholder: "Optional initial class code",
      "aria-label": "Optional initial class code"
    });
    const genBtn = el("button", {
      type: "button",
      class: "btn plain sm",
      onclick: () => { codeInput.value = generateReadableCode(); }
    }, "Generate");
    const createBtn = el("button", { type: "submit", class: "btn blue sm" }, "Create " + activeShort + " class");

    return el("form", {
      class: "pq-create-class-card",
      onsubmit: async (ev) => {
        ev.preventDefault();
        if (!globalThis.PQCloud || typeof PQCloud.teacherCreateClass !== "function") {
          setMsg("Create class RPC is not available yet.", "error");
          return;
        }
        const displayName = nameInput.value.trim() || (activeShort + " — " + activeFull);
        const academicYear = yearInput.value.trim() || "2025-26 Spring";
        const signInMethod = methodSel.value || "pin";
        const initialCode = codeInput.value.trim();
        if (initialCode && (initialCode.length < 4 || initialCode.length > 40 || /\s/.test(initialCode))) {
          setMsg("Initial class code must be 4–40 characters with no spaces.", "error");
          return;
        }
        createBtn.disabled = true;
        createBtn.textContent = "Creating…";
        setMsg("Creating " + activeShort + " class…", "info");
        try {
          const res = await PQCloud.teacherCreateClass({
            courseId: activeSlug,
            displayName,
            academicYear,
            signInMethod,
            initialCode: initialCode || null
          });
          if (!res || !res.ok) throw new Error((res && res.error) || "Could not create class.");
          nameInput.value = "";
          yearInput.value = "";
          codeInput.value = "";
          setMsg("Created class \"" + displayName + "\" (" + signInMethodLabel(signInMethod) + ").", "ok");
          await reloadOverview();
        } catch (e) {
          setMsg((e && e.message) || "Failed to create class.", "error");
        } finally {
          createBtn.disabled = false;
          createBtn.textContent = "Create " + activeShort + " class";
        }
      }
    },
      el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
        el("div", { class: "grow" },
          el("div", { class: "eyebrow" }, "Create Class · " + activeShort),
          el("div", { class: "small dim" }, "Creates a new class section under " + activeShort + " (" + activeFull + "). Switch courses above to create a class for another course.")
        )
      ),
      el("div", { class: "pq-create-class-grid" },
        el("label", { class: "field" }, "Display name", nameInput),
        el("label", { class: "field" }, "Academic year / term", yearInput),
        el("label", { class: "field" }, "Sign-in method", methodSel),
        el("div", { class: "field" },
          el("span", null, "Initial class code (optional)"),
          el("div", { class: "row", style: { gap: "6px" } }, codeInput, genBtn)
        )
      ),
      el("div", { class: "row", style: { justifyContent: "flex-end" } }, createBtn)
    );
  }

  function renderClassManager(container) {
    ensureRoleHook();
    if (!container || !(container instanceof Node)) {
      return Object.freeze({ el: null, refresh: () => Promise.resolve(), destroy: () => {} });
    }
    if (!isVerifiedTeacher()) {
      const denied = el("div", { class: "note bad" }, "Teacher access required to manage class enrollment and access codes.");
      container.replaceChildren(denied);
      return Object.freeze({
        el: denied,
        refresh: () => Promise.resolve(),
        destroy() { if (denied.parentNode) denied.remove(); }
      });
    }

    let destroyed = false;
    let showAllCourses = false;
    let lastClasses = [];
    let renderedCreateCourseId = null;
    const root = el("section", {
      class: "card stack",
      "aria-label": "Class access management"
    });
    const statusBox = el("div", { class: "small hide", role: "status", "aria-live": "polite" });
    const scopeToggleHost = el("div", { class: "seg" });
    const createHost = el("div", { class: "stack" });
    const listHost = el("div", { class: "stack" });

    function ensureCreateForm() {
      const activeId = getActiveCourseId();
      if (renderedCreateCourseId === activeId && createHost.childNodes.length) return;
      renderedCreateCourseId = activeId;
      createHost.replaceChildren(renderCreateClassForm(setMsg, loadOverview));
    }

    function setMsg(text, tone = "info") {
      if (!text) {
        statusBox.className = "small hide";
        statusBox.textContent = "";
        return;
      }
      statusBox.className = (tone === "error" ? "note bad" : tone === "ok" ? "note ok" : "note") + " small";
      statusBox.textContent = text;
    }

    function renderClassCard(cls) {
      const classId = cls.class_id || cls.id;
      const open = !!cls.enrollment_open;
      const method = resolveClassSignInMethod(cls);
      const activeCode = cls.active_code && String(cls.active_code).trim() ? String(cls.active_code).trim() : null;
      const expired = !!cls.code_expired;
      const enrolledCount = Number(cls.enrolled_count) || 0;
      const activeGuestGrants = Number(cls.active_guest_grants) || 0;
      const rosterCount = Number(cls.roster_count) || 0;
      const ps = (cls.progress_summary && typeof cls.progress_summary === "object") ? cls.progress_summary : null;

      const copyBtn = activeCode
        ? el("button", {
            type: "button",
            class: "btn plain sm",
            onclick: async () => {
              try {
                await navigator.clipboard.writeText(activeCode);
                copyBtn.textContent = "Copied!";
              } catch {
                copyBtn.textContent = "Select & copy";
              }
              setTimeout(() => { copyBtn.textContent = "Copy code"; }, 1800);
            }
          }, "Copy code")
        : null;

      const toggleBtn = el("button", {
        type: "button",
        class: open ? "btn plain sm" : "btn blue sm",
        onclick: async () => {
          toggleBtn.disabled = true;
          setMsg((open ? "Closing" : "Opening") + " class entry…", "info");
          try {
            const res = await PQCloud.teacherSetEnrollmentOpen(classId, !open);
            if (!res || !res.ok) throw new Error((res && res.error) || "Could not update enrollment setting.");
            setMsg(open
              ? "Class entry closed. Existing signed-in students keep full access."
              : "Class entry reopened for students with the active code.", "ok");
            await loadOverview();
          } catch (e) {
            setMsg((e && e.message) || "Failed to update enrollment status.", "error");
            toggleBtn.disabled = false;
          }
        }
      }, open ? "Close enrollment" : "Open enrollment");

      const revokeGuestsBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        disabled: !(globalThis.PQCloud && typeof PQCloud.teacherRevokeGuestGrants === "function"),
        onclick: async () => {
          if (typeof window !== "undefined" && typeof window.confirm === "function") {
            const ok = window.confirm(
              "Revoke all active session passes for this class? Students using passes will be asked to sign in again, while Google-enrolled students remain enrolled."
            );
            if (!ok) return;
          }
          revokeGuestsBtn.disabled = true;
          setMsg("Revoking active passes…", "info");
          try {
            const res = await PQCloud.teacherRevokeGuestGrants(classId);
            if (!res || !res.ok) throw new Error((res && res.error) || "Could not revoke active passes.");
            const count = Number(res.revoked_count) || 0;
            setMsg(
              count > 0
                ? "Revoked " + count + " active pass" + (count === 1 ? "" : "es") + "."
                : "No active passes needed revocation.",
              "ok"
            );
            await loadOverview();
          } catch (e) {
            setMsg((e && e.message) || "Failed to revoke passes.", "error");
            revokeGuestsBtn.disabled = false;
          }
        }
      }, "Revoke active passes");

      const deactivateBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        disabled: !activeCode,
        onclick: async () => {
          if (typeof window !== "undefined" && typeof window.confirm === "function") {
            const ok = window.confirm("Deactivate the current access code? Existing enrolled students stay enrolled, and new sign-ins with the old code stop until you set a new code.");
            if (!ok) return;
          }
          deactivateBtn.disabled = true;
          setMsg("Deactivating current access code…", "info");
          try {
            const res = await PQCloud.teacherDeactivateClassCodes(classId);
            if (!res || !res.ok) throw new Error((res && res.error) || "Could not deactivate access code.");
            setMsg("Access code deactivated. Existing student memberships were preserved.", "ok");
            await loadOverview();
          } catch (e) {
            setMsg((e && e.message) || "Failed to deactivate code.", "error");
            deactivateBtn.disabled = false;
          }
        }
      }, "Deactivate current code");

      const codeInput = el("input", {
        type: "text",
        class: "input mono grow",
        minlength: "4",
        maxlength: "40",
        autocomplete: "off",
        placeholder: "New code (4–40 chars, no spaces)",
        "aria-label": "New class access code"
      });
      const expiryInput = el("input", {
        type: "date",
        class: "input",
        "aria-label": "Optional expiration date"
      });
      const genBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => { codeInput.value = generateReadableCode(); }
      }, "Generate");
      const rotateSubmit = el("button", {
        type: "submit",
        class: "btn blue sm"
      }, "Rotate / Replace code");

      const rotateForm = el("form", {
        class: "stack",
        style: { gap: "8px", padding: "10px 12px", background: "var(--sunk)", borderRadius: "6px" },
        onsubmit: async (ev) => {
          ev.preventDefault();
          const newCode = codeInput.value.trim();
          if (newCode.length < 4 || newCode.length > 40 || /\s/.test(newCode)) {
            setMsg("Enter a code between 4 and 40 characters with no spaces.", "error");
            return;
          }
          const expRaw = expiryInput.value ? expiryInput.value.trim() : "";
          const expiresAt = expRaw ? new Date(expRaw + "T23:59:59Z").toISOString() : null;
          rotateSubmit.disabled = true;
          setMsg("Rotating class access code…", "info");
          try {
            const res = await PQCloud.teacherRotateClassCode(classId, newCode, expiresAt);
            if (!res || !res.ok) throw new Error((res && res.error) || "Could not rotate class code.");
            codeInput.value = "";
            expiryInput.value = "";
            setMsg("Access code rotated! Old code stops working for new sign-ins while existing enrolled students stay enrolled.", "ok");
            await loadOverview();
          } catch (e) {
            setMsg((e && e.message) || "Failed to rotate access code.", "error");
            rotateSubmit.disabled = false;
          }
        }
      },
        el("div", { class: "eyebrow" }, "Rotate / Replace Access Code"),
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } }, codeInput, genBtn),
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          el("label", { class: "small dim" }, "Optional expiration: ", expiryInput),
          rotateSubmit
        ),
        el("div", { class: "small dim" }, "Rotating the code stops new sign-ins with the old code while keeping existing enrolled students in the class.")
      );

      const codeBanner = el("div", { class: "note row", style: { flexWrap: "wrap", gap: "10px", alignItems: "center" } },
        el("div", { class: "grow" },
          el("div", { class: "eyebrow" }, "Active Access Code"),
          activeCode
            ? el("div", { class: "row", style: { gap: "8px", alignItems: "center", marginTop: "4px" } },
                el("code", { style: { fontSize: "18px", fontWeight: "700", letterSpacing: "0.04em" } }, activeCode),
                expired ? el("span", { class: "pill bad" }, "Expired") : el("span", { class: "pill ok" }, "Active")
              )
            : el("div", { class: "small dim", style: { marginTop: "4px" } }, "No active access code — rotate to set a new code."),
          cls.code_expires_at
            ? el("div", { class: "small dim", style: { marginTop: "2px" } }, "Expires: " + new Date(cls.code_expires_at).toLocaleDateString())
            : null
        ),
        copyBtn,
        deactivateBtn,
        revokeGuestsBtn
      );

      const stats = el("div", { class: "statgrid" },
        el("div", { class: "statbox" }, el("b", null, String(enrolledCount)), el("span", null, "Enrolled students")),
        el("div", { class: "statbox" }, el("b", null, String(rosterCount)), el("span", null, "On class list")),
        el("div", { class: "statbox" }, el("b", null, String(activeGuestGrants)), el("span", null, "Active passes")),
        ps ? el("div", { class: "statbox" }, el("b", null, String(ps.recent_active_7d || 0)), el("span", null, "Active (7 days)")) : null,
        ps ? el("div", { class: "statbox" }, el("b", null, String(Math.round(Number(ps.avg_solved) || 0))), el("span", null, "Avg items solved")) : null
      );

      const clsCourseSlug = normalizeCourseSlug(cls.course_id || cls.course_key || getActiveCourseId()) || getActiveCourseId();
      const clsShortTitle = cls.course_key || getCourseShortTitle(clsCourseSlug);
      const clsDefaultDisplay = clsShortTitle + " — " + getCourseTitle(clsCourseSlug);
      const launchUrl = getCourseLaunchUrl(clsCourseSlug);
      const liveCodeForShare = activeCode && !expired ? activeCode : "[your active class code]";
      const courseLabel = cls.display_name || clsDefaultDisplay;
      const step3Text = method === "pin"
        ? "3. Enter your student number and the 6-digit PIN from your slip."
        : method === "google"
          ? "3. Sign in with your Google account to join the class and save progress."
          : "3. Sign in with your student number and 6-digit PIN, or continue with Google.";
      const announcementText = [
        "PyQuest Arena is open for " + courseLabel + "!",
        "",
        "1. Open: " + launchUrl,
        "2. Enter the class code: " + liveCodeForShare,
        step3Text
      ].join("\n");

      const copyAnnouncementBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        onclick: async () => {
          try {
            await navigator.clipboard.writeText(announcementText);
            copyAnnouncementBtn.textContent = "Copied announcement!";
          } catch {
            copyAnnouncementBtn.textContent = "Select & copy";
          }
          setTimeout(() => { copyAnnouncementBtn.textContent = "COPY ANNOUNCEMENT"; }, 1800);
        }
      }, "COPY ANNOUNCEMENT");

      const copyLinkBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: async () => {
          try {
            await navigator.clipboard.writeText(launchUrl);
            copyLinkBtn.textContent = "Copied link!";
          } catch {
            copyLinkBtn.textContent = "Select & copy";
          }
          setTimeout(() => { copyLinkBtn.textContent = "COPY LINK"; }, 1800);
        }
      }, "COPY LINK");

      const announceCard = el("section", {
        class: "pq-announce-card stack",
        "aria-label": "Student Launch Announcement and Share Link"
      },
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          el("div", { class: "grow" },
            el("div", { class: "eyebrow" }, "Student Launch Announcement & Share Link"),
            el("div", { class: "small dim" }, "Ready to post in your LMS, email, or classroom slide.")
          ),
          activeCode && !expired
            ? el("span", { class: "pill ok" }, "Live code inserted")
            : el("span", { class: "pill warn" }, "No active code")
        ),
        el("pre", {
          class: "pq-announce-pre",
          style: {
            margin: "0",
            padding: "10px 12px",
            borderRadius: "6px",
            background: "var(--sunk)",
            border: "1px solid var(--line)",
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            fontFamily: "var(--f-body)",
            fontSize: "14px",
            lineHeight: "1.45"
          }
        }, announcementText),
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
          copyAnnouncementBtn,
          copyLinkBtn
        ),
        el("div", {
          class: "pq-qr-slot",
          "data-qr-url": launchUrl,
          role: "region",
          "aria-label": "QR-ready share link slot",
          style: {
            padding: "10px 12px",
            borderRadius: "6px",
            border: "1px dashed var(--line)",
            background: "var(--card)"
          }
        },
          el("div", { class: "eyebrow" }, "QR-Ready Share Link"),
          el("div", { class: "mono small", style: { overflowWrap: "anywhere", marginTop: "2px" } }, launchUrl),
          el("div", { class: "small dim", style: { marginTop: "4px" } }, "Ready for classroom slide / QR handout — no third-party tracking")
        )
      );

      return el("div", { class: "card stack", style: { gap: "12px" } },
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          el("div", { class: "grow" },
            el("div", { class: "eyebrow" }, clsShortTitle + (cls.academic_year ? " · " + cls.academic_year : "")),
            el("h3", null, cls.display_name || clsDefaultDisplay)
          ),
          el("span", { class: open ? "pill ok" : "pill warn" }, open ? "Enrollment Open" : "Enrollment Closed"),
          toggleBtn
        ),
        stats,
        renderSignInMethodControl(cls, setMsg, loadOverview),
        codeBanner,
        rotateForm,
        renderRosterSection(cls, activeCode && !expired ? activeCode : null, setMsg, loadOverview),
        announceCard
      );
    }

    function renderScopeToggle() {
      const activeShort = getCourseShortTitle();
      scopeToggleHost.replaceChildren(
        el("button", {
          type: "button",
          class: !showAllCourses ? "on" : "",
          onclick: () => {
            showAllCourses = false;
            renderScopeToggle();
            paintClassList();
          }
        }, activeShort + " only"),
        el("button", {
          type: "button",
          class: showAllCourses ? "on" : "",
          onclick: () => {
            showAllCourses = true;
            renderScopeToggle();
            paintClassList();
          }
        }, "All courses")
      );
    }

    function paintClassList() {
      const activeId = getActiveCourseId();
      const activeShort = getCourseShortTitle();
      ensureCreateForm();

      if (!lastClasses.length) {
        listHost.replaceChildren(el("div", { class: "note warn" }, "No active classes configured yet. Use Create Class above to open your first class."));
        return;
      }
      const visible = showAllCourses
        ? lastClasses
        : lastClasses.filter((c) => normalizeCourseSlug(c.course_id || c.course_key) === activeId);

      if (!visible.length) {
        listHost.replaceChildren(
          el("div", { class: "note row", style: { flexWrap: "wrap", gap: "10px", alignItems: "center" } },
            el("span", { class: "grow small" }, "No active class is configured for " + activeShort + " yet. Create one above or view all courses."),
            el("button", {
              type: "button",
              class: "btn plain sm",
              onclick: () => {
                showAllCourses = true;
                renderScopeToggle();
                paintClassList();
              }
            }, "Show all courses (" + lastClasses.length + ")")
          )
        );
        return;
      }
      listHost.replaceChildren(...visible.map(renderClassCard));
    }

    async function loadOverview() {
      if (destroyed) return;
      if (!isVerifiedTeacher()) {
        listHost.replaceChildren(el("div", { class: "note bad" }, "Teacher session ended."));
        return;
      }
      if (!globalThis.PQCloud || typeof PQCloud.teacherGetClassOverview !== "function") {
        listHost.replaceChildren(el("div", { class: "note warn" }, "Class management RPC client is not available yet."));
        return;
      }
      renderScopeToggle();
      ensureCreateForm();
      listHost.replaceChildren(el("div", { class: "small dim" }, "Loading class overview…"));
      try {
        const res = await PQCloud.teacherGetClassOverview();
        if (destroyed) return;
        if (!res || !res.ok) throw new Error((res && res.error) || "Could not load class overview.");
        lastClasses = Array.isArray(res.classes) ? res.classes : [];
        for (const c of lastClasses) {
          const slug = normalizeCourseSlug(c.course_id || c.course_key);
          const cid = c.class_id || c.id;
          if (slug && cid) cachedClassIdByCourse.set(slug, cid);
        }
        paintClassList();
      } catch (e) {
        if (destroyed) return;
        listHost.replaceChildren(el("div", { class: "note bad" }, "Class overview error: " + ((e && e.message) || e)));
      }
    }

    const header = el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
      el("div", { class: "grow" },
        el("div", { class: "eyebrow" }, "Teacher Class Access Management"),
        el("h2", null, "Class Enrollment, Access Codes & Class Lists")
      ),
      scopeToggleHost,
      el("button", { type: "button", class: "btn plain sm", onclick: () => loadOverview() }, "Refresh")
    );

    root.append(header, statusBox, createHost, listHost);
    container.replaceChildren(root);
    loadOverview();

    return Object.freeze({
      el: root,
      refresh: loadOverview,
      destroy() {
        destroyed = true;
        if (root.parentNode) root.remove();
      }
    });
  }

  // ------------------------------------------------------------------
  // 8. Teacher-Only Course Curriculum & Readiness Dashboard (Parts BK–BL)
  // ------------------------------------------------------------------
  function getAllBossDefs() {
    const out = [];
    const seen = new Set();
    const pack = getActivePack();
    const activeId = getActiveCourseId();
    const add = (b) => {
      if (!b || !b.id || seen.has(b.id)) return;
      seen.add(b.id);
      out.push(b);
    };
    if (pack && pack.modes && Array.isArray(pack.modes.bosses)) pack.modes.bosses.forEach(add);
    if (globalThis.PQC && Array.isArray(PQC.bosses)) PQC.bosses.forEach(add);
    const banks = (pack && pack.modes && pack.modes.banks) || (activeId === "cp1" ? globalThis.PQC_BANKS : null);
    if (banks && typeof banks === "object") {
      for (const chunk of Object.values(banks)) {
        if (chunk && Array.isArray(chunk.bosses)) chunk.bosses.forEach(add);
      }
    }
    return out;
  }

  function bossMatchesWeek(boss, weekNum) {
    if (!boss) return false;
    if (Array.isArray(boss.weeks) && boss.weeks.includes(weekNum)) return true;
    if (typeof boss.week === "number" && boss.week === weekNum) return true;
    if (typeof boss.w === "number" && boss.w === weekNum) return true;
    const id = String(boss.id || "").toLowerCase();
    if (id === "boss-midterm" && weekNum >= 1 && weekNum <= 7) return true;
    if (id === "boss-loops" && weekNum >= 4 && weekNum <= 6) return true;
    if (id === "boss-data" && (weekNum >= 6 && weekNum <= 8 || weekNum === 13)) return true;
    if (id === "boss-funcs" && (weekNum === 9 || weekNum === 10)) return true;
    if (id === "boss-errors" && (weekNum === 11 || weekNum === 12)) return true;
    if (id === "boss-sensor" && weekNum === 14) return true;
    return false;
  }

  function renderCurriculumDashboard(container, allItems, classProgress) {
    ensureRoleHook();
    if (!container || !(container instanceof Node)) {
      return Object.freeze({ el: null, update: () => {}, destroy: () => {} });
    }
    if (!isVerifiedTeacher()) {
      const denied = el("div", { class: "note bad" }, "Teacher access required to view the curriculum & readiness matrix.");
      container.replaceChildren(denied);
      return Object.freeze({
        el: denied,
        update: () => {},
        destroy() { if (denied.parentNode) denied.remove(); }
      });
    }

    let destroyed = false;
    const shortTitle = getCourseShortTitle();
    const root = el("section", {
      class: "card stack",
      "aria-label": shortTitle + " curriculum and class readiness dashboard"
    });

    function paint(nextItems, nextProgress) {
      if (destroyed) return;
      const M = globalThis.PQMastery;
      const activeShort = getCourseShortTitle();
      const items = Array.isArray(nextItems) && nextItems.length
        ? nextItems
        : (M && typeof M.collectAllItems === "function" ? M.collectAllItems() : []);
      const studentRows = Array.isArray(nextProgress) ? nextProgress : [];
      const weeks = (globalThis.PQC_MATRIX && Array.isArray(PQC_MATRIX.WEEKS) && PQC_MATRIX.WEEKS.length)
        ? PQC_MATRIX.WEEKS
        : (M && typeof M.getWeeks === "function" ? M.getWeeks() : []);
      const bosses = getAllBossDefs();
      const weekCount = weeks.length;
      const weekLabel = weekCount > 0 ? (weekCount + "-Week ") : "";

      const totalDiff = { 1: 0, 2: 0, 3: 0, 4: 0 };
      const rowsData = weeks.map((wk) => {
        const wkItems = items.filter((it) => {
          const w = M ? M.resolveItemWeek(it) : (it.week || 0);
          return w === wk.week;
        });

        const diffSplit = { 1: 0, 2: 0, 3: 0, 4: 0 };
        const typeSplit = { quiz: 0, bug: 0, code: 0, decompose: 0, other: 0 };
        let examTagged = 0;

        for (const it of wkItems) {
          const d = M ? M.resolveItemDiff(it) : (it.diff || 1);
          diffSplit[d] = (diffSplit[d] || 0) + 1;
          totalDiff[d] = (totalDiff[d] || 0) + 1;

          const fmt = M ? M.resolveItemFormat(it) : (it.kind || it.activity_type || "code");
          if (fmt === "predict" || fmt === "concept" || fmt === "trace") typeSplit.quiz++;
          else if (fmt === "bug") typeSplit.bug++;
          else if (fmt === "code" || fmt === "measure") typeSplit.code++;
          else if (fmt === "decompose") typeSplit.decompose++;
          else typeSplit.other++;

          if (it.examTag || wk.finalExam) examTagged++;
        }

        const weekBosses = bosses.filter((b) => bossMatchesWeek(b, wk.week));
        const activeFormatsCount = [typeSplit.quiz, typeSplit.bug, typeSplit.code, typeSplit.decompose, typeSplit.other].filter((n) => n > 0).length;
        const gapStatus = wkItems.length >= 10 && activeFormatsCount >= 3 && typeSplit.code > 0
          ? "Healthy"
          : (wkItems.length >= 4 && (typeSplit.code > 0 || typeSplit.bug > 0 || typeSplit.quiz > 0))
            ? "Partial"
            : "Gap";

        // Aggregate class mastery per course week (Instructional indicator only!)
        let avgReadiness = 0;
        let strongCount = 0;
        if (studentRows.length && M && typeof M.computeTopicMastery === "function") {
          let sum = 0;
          for (const row of studentRows) {
            const st = row && row.state ? row.state : row;
            const m = M.computeTopicMastery(wk.topicId, st, items);
            sum += m.readinessScore;
            if (m.state === "Strong" || m.state === "Mastered") strongCount++;
          }
          avgReadiness = Math.round(sum / studentRows.length);
        }

        return {
          wk,
          total: wkItems.length,
          diffSplit,
          typeSplit,
          bossCount: weekBosses.length,
          examLabel: wk.midterm ? "Midterm + Final" : "Final",
          examTagged,
          gapStatus,
          avgReadiness,
          strongCount
        };
      });

      const totalCount = rowsData.reduce((s, r) => s + r.total, 0);
      const healthyWeeks = rowsData.filter((r) => r.gapStatus === "Healthy").length;
      const gapWeeks = rowsData.filter((r) => r.gapStatus === "Gap");
      const pctOf = (n) => (totalCount ? Math.round((n / totalCount) * 100) : 0);

      const summaryGrid = el("div", { class: "statgrid" },
        el("div", { class: "statbox" }, el("b", null, String(totalCount)), el("span", null, "Total " + activeShort + " activities")),
        el("div", { class: "statbox" }, el("b", null, healthyWeeks + " / " + rowsData.length), el("span", null, "Healthy syllabus weeks")),
        el("div", { class: "statbox" }, el("b", null, String(bosses.length)), el("span", null, "Boss challenges")),
        el("div", { class: "statbox" }, el("b", null, String(studentRows.length)), el("span", null, "Students in class summary"))
      );

      const diffSummary = el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
        el("span", { class: "pill ok" }, "Basic: " + pctOf(totalDiff[1]) + "% (" + totalDiff[1] + ")"),
        el("span", { class: "pill blue" }, "Intermediate: " + pctOf(totalDiff[2]) + "% (" + totalDiff[2] + ")"),
        el("span", { class: "pill warn" }, "Challenging: " + pctOf(totalDiff[3]) + "% (" + totalDiff[3] + ")"),
        el("span", { class: "pill" }, "Stretch: " + pctOf(totalDiff[4]) + "% (" + totalDiff[4] + ")")
      );

      const tableRows = rowsData.map((r) => {
        const gapCls = r.gapStatus === "Healthy" ? "pill ok" : r.gapStatus === "Partial" ? "pill warn" : "pill bad";
        const masteryCell = studentRows.length
          ? el("div", { class: "stack", style: { gap: "3px", minWidth: "130px" } },
              el("div", { class: "row", style: { justifyContent: "space-between", fontSize: "12.5px" } },
                el("strong", null, r.avgReadiness + "%"),
                el("span", { class: "dim" }, r.strongCount + "/" + studentRows.length + " strong")
              ),
              globalThis.PQ && PQ.bar ? PQ.bar(r.avgReadiness / 100, "blue", "Week " + r.wk.week + " class mastery") : null
            )
          : el("span", { class: "small dim" }, "No student data");

        return el("tr", null,
          el("td", null,
            el("strong", null, "W" + String(r.wk.week).padStart(2, "0") + " · " + (r.wk.shortTitle || r.wk.title)),
            el("div", { class: "small dim" }, "Weight " + (r.wk.examWeight || 0) + "%")
          ),
          el("td", { class: "r num" }, String(r.total)),
          el("td", { class: "small mono" }, r.diffSplit[1] + "/" + r.diffSplit[2] + "/" + r.diffSplit[3] + "/" + r.diffSplit[4]),
          el("td", { class: "small mono" }, "Q:" + r.typeSplit.quiz + " B:" + r.typeSplit.bug + " C:" + r.typeSplit.code + " D:" + r.typeSplit.decompose + (r.typeSplit.other ? " +" + r.typeSplit.other : "")),
          el("td", { class: "small" },
            el("div", null, r.examLabel),
            r.bossCount ? el("span", { class: "pill blue", style: { marginTop: "2px" } }, r.bossCount + " boss") : null
          ),
          el("td", null, el("span", { class: gapCls }, r.gapStatus)),
          el("td", null, masteryCell)
        );
      });

      const tableWrap = rowsData.length
        ? el("div", { class: "scroll-x" },
            el("table", { class: "tbl" },
              el("thead", null,
                el("tr", null,
                  el("th", null, activeShort + " Week"),
                  el("th", { class: "r" }, "Items"),
                  el("th", null, "Diff (B/I/C/S)"),
                  el("th", null, "Types (Q/B/C/D)"),
                  el("th", null, "Exam / Boss"),
                  el("th", null, "Coverage"),
                  el("th", null, "Class Mastery (Instructional)")
                )
              ),
              el("tbody", null, ...tableRows)
            )
          )
        : el("div", { class: "note small" }, "No syllabus weeks are loaded for " + activeShort + " yet.");

      const lowestClassWeeks = studentRows.length
        ? rowsData.slice().sort((a, b) => a.avgReadiness - b.avgReadiness).slice(0, 3)
        : [];

      const insightBox = totalCount === 0
        ? el("div", { class: "note small" }, activeShort + " is currently in syllabus preview mode — activities will appear here as weeks are populated.")
        : gapWeeks.length
          ? el("div", { class: "note warn small" },
              el("strong", null, "Curriculum coverage gaps detected: "),
              gapWeeks.map((g) => "Week " + g.wk.week + " (" + (g.wk.shortTitle || g.wk.title) + ")").join(", ") + "."
            )
          : lowestClassWeeks.length
            ? el("div", { class: "note small" },
                el("strong", null, "Suggested classroom review focus (lowest aggregate class readiness): "),
                lowestClassWeeks.map((w) => "Week " + w.wk.week + " " + (w.wk.shortTitle || w.wk.title) + " (" + w.avgReadiness + "%)").join(" · ")
              )
            : el("div", { class: "note ok small" }, "All " + weekCount + " " + activeShort + " syllabus weeks have balanced multi-format curriculum coverage.");

      root.replaceChildren(
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          el("div", { class: "grow" },
            el("div", { class: "eyebrow" }, activeShort + " " + weekLabel + "Curriculum & Readiness Matrix"),
            el("h2", null, "Curriculum Coverage & Class Readiness")
          ),
          el("span", { class: "pill warn" }, "Instructional indicator — not a formal grade")
        ),
        summaryGrid,
        diffSummary,
        insightBox,
        tableWrap
      );
    }

    container.replaceChildren(root);
    paint(allItems, classProgress);

    return Object.freeze({
      el: root,
      update(nextItems, nextProgress) {
        paint(nextItems, nextProgress);
      },
      destroy() {
        destroyed = true;
        if (root.parentNode) root.remove();
      }
    });
  }

  // ------------------------------------------------------------------
  // 9. Teacher-Only League & Breadth Analytics View (Section 50)
  // ------------------------------------------------------------------
  const EXPLORER_RANK_DEFS = Object.freeze([
    Object.freeze({ tier: 1, name: "Rookie", pillClass: "pill" }),
    Object.freeze({ tier: 2, name: "Wanderer", pillClass: "pill" }),
    Object.freeze({ tier: 3, name: "Explorer", pillClass: "pill blue" }),
    Object.freeze({ tier: 4, name: "Investigator", pillClass: "pill blue" }),
    Object.freeze({ tier: 5, name: "Pathfinder", pillClass: "pill ok" }),
    Object.freeze({ tier: 6, name: "Code Adventurer", pillClass: "pill ok" }),
    Object.freeze({ tier: 7, name: "Master Explorer", pillClass: "pill warn" })
  ]);

  const LEAGUE_PILLAR_DEFS = Object.freeze([
    Object.freeze({ key: "breadth", label: "Breadth", max: 350, tone: "blue", aliases: ["p1", "p1_breadth", "p1_curriculum_breadth", "breadth", "curriculum_breadth", "curriculumBreadth"] }),
    Object.freeze({ key: "mastery", label: "Mastery", max: 300, tone: "ok", aliases: ["p2", "p2_mastery", "p2_topic_mastery", "mastery", "topic_mastery", "topicMastery"] }),
    Object.freeze({ key: "diversity", label: "Diversity", max: 200, tone: "blue", aliases: ["p3", "p3_diversity", "p3_activity_diversity", "diversity", "activity_diversity", "activityDiversity"] }),
    Object.freeze({ key: "consistency", label: "Consistency", max: 100, tone: "ok", aliases: ["p4", "p4_consistency", "p4_consistency_days", "consistency", "active_consistency"] }),
    Object.freeze({ key: "volume", label: "Volume", max: 50, tone: "warn", aliases: ["p5", "p5_volume", "p5_limited_volume", "volume", "activity_volume", "activityVolume", "limited_volume", "limitedVolume"] })
  ]);

  const ANOMALY_FLAG_META = Object.freeze({
    narrow_weeks: Object.freeze({
      label: "Narrow weeks",
      pillClass: "pill warn",
      title: "Progress is concentrated in a narrow set of course weeks — encourage exploring broader syllabus weeks."
    }),
    single_mode: Object.freeze({
      label: "Single mode",
      pillClass: "pill warn",
      title: "Activity is limited to a single practice mode — suggest mixing coding, tracing, quiz, or planning activities."
    }),
    xp_inflation_flag: Object.freeze({
      label: "XP audit note",
      pillClass: "pill warn",
      title: "Total XP is unusually high relative to distinct verified claims — inspect technical audit and historical XP correction details in 5 pillars."
    })
  });

  function fmtAnalyticsNum(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return "0";
    if (globalThis.PQ && typeof PQ.fmtNum === "function") return PQ.fmtNum(n);
    return Math.round(n).toLocaleString();
  }

  function fmtAnalyticsDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    try {
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    } catch {
      return d.toISOString().slice(0, 10);
    }
  }

  function resolveExplorerRankDef(rankName, tierNum) {
    const raw = String(rankName || "").trim().toLowerCase();
    const byName = EXPLORER_RANK_DEFS.find((r) => r.name.toLowerCase() === raw);
    if (byName) return byName;
    const t = Number(tierNum);
    const byTier = EXPLORER_RANK_DEFS.find((r) => r.tier === t);
    return byTier || EXPLORER_RANK_DEFS[0];
  }

  function readNumericCandidate(obj, keys) {
    if (!obj || typeof obj !== "object") return null;
    for (const k of keys) {
      if (!(k in obj) || obj[k] === null || obj[k] === undefined) continue;
      const v = obj[k];
      if (typeof v === "number" && Number.isFinite(v)) return v;
      if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
      if (v && typeof v === "object") {
        for (const sub of ["score", "points", "pts", "value", "total"]) {
          if (v[sub] !== null && v[sub] !== undefined && Number.isFinite(Number(v[sub]))) {
            return Number(v[sub]);
          }
        }
      }
    }
    return null;
  }

  function normalizeLeagueBreakdown(rawBreakdown) {
    const src = (rawBreakdown && typeof rawBreakdown === "object") ? rawBreakdown : {};
    const pillarsObj = (src.pillars && typeof src.pillars === "object") ? src.pillars : null;
    return LEAGUE_PILLAR_DEFS.map((def) => {
      let score = readNumericCandidate(pillarsObj, def.aliases);
      if (score === null) score = readNumericCandidate(src, def.aliases);
      const clamped = Math.max(0, Math.min(def.max, Math.round(Number(score) || 0)));
      return {
        key: def.key,
        label: def.label,
        score: clamped,
        max: def.max,
        tone: def.tone
      };
    });
  }

  function normalizeAnomalyFlags(rawFlags) {
    const found = [];
    const seen = new Set();
    const addKey = (rawKey) => {
      const norm = String(rawKey || "").trim().toLowerCase();
      if (!norm) return;
      const canonical = (norm === "xp_inflation" || norm === "xp_inflation_review" || norm === "xp_inflation_flag")
        ? "xp_inflation_flag"
        : norm;
      if (seen.has(canonical)) return;
      seen.add(canonical);
      if (ANOMALY_FLAG_META[canonical]) {
        found.push({ key: canonical, ...ANOMALY_FLAG_META[canonical] });
      } else {
        const pretty = canonical.replace(/_/g, " ");
        found.push({
          key: canonical,
          label: pretty.charAt(0).toUpperCase() + pretty.slice(1),
          pillClass: "pill warn",
          title: "Server coaching flag: " + pretty
        });
      }
    };

    if (Array.isArray(rawFlags)) {
      rawFlags.forEach((f) => {
        if (typeof f === "string") addKey(f);
        else if (f && typeof f === "object" && (f.key || f.code || f.type)) addKey(f.key || f.code || f.type);
      });
    } else if (rawFlags && typeof rawFlags === "object") {
      for (const [k, v] of Object.entries(rawFlags)) {
        if (v === true || v === 1 || v === "true") addKey(k);
      }
    }
    return found;
  }

  const DEFAULT_MIGRATION_REASON =
    "One-time automated correction for an earlier duplicate-reward software bug where repeating solved items re-awarded XP. Levels were recalculated consistently from corrected XP; this is a system data adjustment only.";

  function formatAuditBadgeLabel(badgeId) {
    const id = String(badgeId || "").trim();
    if (!id) return "";
    try {
      const list = globalThis.PQC && Array.isArray(PQC.badges) ? PQC.badges : [];
      const found = list.find((b) => b && b.id === id);
      if (found && found.name) return found.name + " (" + id + ")";
    } catch {}
    return id;
  }

  function normalizeXpMigration(entry) {
    if (!entry || typeof entry !== "object") return null;
    const raw = (entry.xp_migration && typeof entry.xp_migration === "object" && !Array.isArray(entry.xp_migration))
      ? entry.xp_migration
      : null;
    const src = raw || entry;
    const hasMigrationData = raw
      ? (
          raw.old_xp != null ||
          raw.corrected_xp != null ||
          raw.duplicate_xp_removed != null ||
          raw.migrated_at != null ||
          (Array.isArray(raw.badges_removed) && raw.badges_removed.length > 0)
        )
      : (
          entry.old_xp != null ||
          entry.corrected_xp != null ||
          entry.duplicate_xp_removed != null ||
          entry.migrated_at != null
        );
    if (!hasMigrationData) return null;

    const currentXp = Math.max(0, Math.round(Number(entry.xp) || 0));
    const currentLevel = Math.max(1, Math.round(Number(entry.level) || 1));
    const correctedXp = src.corrected_xp != null && Number.isFinite(Number(src.corrected_xp))
      ? Math.max(0, Math.round(Number(src.corrected_xp)))
      : currentXp;
    const oldXp = src.old_xp != null && Number.isFinite(Number(src.old_xp))
      ? Math.max(0, Math.round(Number(src.old_xp)))
      : correctedXp;
    const dupRemoved = src.duplicate_xp_removed != null && Number.isFinite(Number(src.duplicate_xp_removed))
      ? Math.max(0, Math.round(Number(src.duplicate_xp_removed)))
      : Math.max(0, oldXp - correctedXp);
    const oldLevel = src.old_level != null && Number.isFinite(Number(src.old_level))
      ? Math.max(1, Math.round(Number(src.old_level)))
      : currentLevel;
    const correctedLevel = src.corrected_level != null && Number.isFinite(Number(src.corrected_level))
      ? Math.max(1, Math.round(Number(src.corrected_level)))
      : currentLevel;
    const badgesRemoved = Array.isArray(src.badges_removed)
      ? src.badges_removed.map((b) => String(b || "").trim()).filter(Boolean)
      : [];
    const confidence = String(src.reconstruction_confidence || "").trim();
    const rawReason = String(src.reason || src.note || src.migration_note || "").trim();
    const migratedAt = src.migrated_at || null;

    return {
      old_xp: oldXp,
      corrected_xp: correctedXp,
      duplicate_xp_removed: dupRemoved,
      old_level: oldLevel,
      corrected_level: correctedLevel,
      badges_removed: badgesRemoved,
      reconstruction_confidence: confidence,
      reason: rawReason || DEFAULT_MIGRATION_REASON,
      migrated_at: migratedAt,
      has_adjustment: dupRemoved > 0 || badgesRemoved.length > 0 || oldLevel !== correctedLevel
    };
  }

  function normalizeXpMigrationSummary(summary, migrations) {
    const list = Array.isArray(migrations) ? migrations.filter(Boolean) : [];
    const derivedStudents = list.reduce((acc, m) => acc + (m.duplicate_xp_removed > 0 ? 1 : 0), 0);
    const derivedDuplicateXp = list.reduce((acc, m) => acc + Math.max(0, m.duplicate_xp_removed || 0), 0);

    const rawStudents = summary && summary.xp_adjusted_students != null && Number.isFinite(Number(summary.xp_adjusted_students))
      ? Math.max(0, Math.round(Number(summary.xp_adjusted_students)))
      : null;
    const rawDuplicateXp = summary && summary.total_duplicate_xp_removed != null && Number.isFinite(Number(summary.total_duplicate_xp_removed))
      ? Math.max(0, Math.round(Number(summary.total_duplicate_xp_removed)))
      : null;

    return {
      xp_adjusted_students: rawStudents !== null ? Math.max(rawStudents, derivedStudents) : derivedStudents,
      total_duplicate_xp_removed: rawDuplicateXp !== null ? Math.max(rawDuplicateXp, derivedDuplicateXp) : derivedDuplicateXp
    };
  }

  function normalizeRankDistribution(rawDist, entries) {
    const counts = {};
    for (const def of EXPLORER_RANK_DEFS) counts[def.name] = 0;

    let populatedFromServer = false;
    if (Array.isArray(rawDist)) {
      for (const item of rawDist) {
        if (!item || typeof item !== "object") continue;
        const def = resolveExplorerRankDef(item.explorer_rank || item.rank || item.name, item.explorer_tier || item.tier);
        counts[def.name] = (counts[def.name] || 0) + (Number(item.count) || 0);
        populatedFromServer = true;
      }
    } else if (rawDist && typeof rawDist === "object") {
      for (const [k, v] of Object.entries(rawDist)) {
        const def = resolveExplorerRankDef(k, null);
        if (def.name.toLowerCase() === String(k).trim().toLowerCase()) {
          counts[def.name] = Math.max(0, Number(v) || 0);
          populatedFromServer = true;
        }
      }
    }

    if (!populatedFromServer && Array.isArray(entries)) {
      for (const e of entries) {
        const def = resolveExplorerRankDef(e && e.explorer_rank, e && e.explorer_tier);
        counts[def.name] = (counts[def.name] || 0) + 1;
      }
    }
    return counts;
  }

  let leagueStylesInjected = false;
  function ensureLeagueAnalyticsStyles() {
    if (leagueStylesInjected || typeof document === "undefined" || !document.head) return;
    if (document.getElementById("pq-teacher-league-style")) {
      leagueStylesInjected = true;
      return;
    }
    leagueStylesInjected = true;
    const style = document.createElement("style");
    style.id = "pq-teacher-league-style";
    style.textContent = [
      ".pq-teacher-league-tbl{width:100%;font-size:12.5px;border-collapse:collapse}",
      ".pq-teacher-league-tbl th,.pq-teacher-league-tbl td{padding:6px 5px;white-space:normal;vertical-align:middle}",
      ".pq-teacher-league-tbl th{font-size:11px;letter-spacing:.03em;line-height:1.2}",
      ".pq-teacher-league-tbl td.num,.pq-teacher-league-tbl td.pq-league-nowrap{white-space:nowrap}",
      ".pq-teacher-league-tbl td.pq-league-student-col{min-width:96px;max-width:148px;overflow-wrap:anywhere}",
      ".pq-teacher-league-tbl td.pq-league-xp-col{text-align:right;white-space:normal}",
      ".pq-league-xp-sub{font-size:10.5px;line-height:1.2;white-space:normal}",
      ".pq-teacher-league-tbl td.pq-league-flags-col{min-width:108px}",
      ".pq-teacher-league-tbl .pill{font-size:11px;padding:2px 6px;white-space:nowrap}",
      ".pq-league-score-stack{display:inline-flex;flex-direction:column;align-items:flex-end;gap:3px}",
      ".pq-league-pillar-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(138px,100%),1fr));gap:8px;min-width:0}",
      ".pq-league-pillar-card{min-width:0;padding:8px 10px;border-radius:6px;background:var(--card);border:1px solid var(--line)}",
      ".pq-league-detail-row td{padding:10px;white-space:normal;background:var(--sunk)}",
      ".pq-league-detail-inner{position:sticky;left:0;max-width:min(100%,calc(100vw - 312px));min-width:0;box-sizing:border-box;overflow-wrap:anywhere}",
      ".pq-league-migration-audit{min-width:0;max-width:100%}",
      ".pq-league-migration-audit .pill{white-space:normal;overflow-wrap:anywhere;max-width:100%;line-height:1.3}",
      ".pq-league-migration-note{min-width:0;overflow-wrap:anywhere;line-height:1.4}",
      "@media (max-width:820px){.pq-league-detail-inner{max-width:min(100%,calc(100vw - 64px))}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function renderLeagueAnalytics(container, opts = {}) {
    ensureRoleHook();
    ensureLeagueAnalyticsStyles();
    if (!container || !(container instanceof Node)) {
      return Object.freeze({ el: null, refresh: () => Promise.resolve(), destroy: () => {} });
    }
    if (!isVerifiedTeacher()) {
      const denied = el("div", { class: "note bad" }, "Teacher access required to view class League analytics.");
      container.replaceChildren(denied);
      return Object.freeze({
        el: denied,
        refresh: () => Promise.resolve(),
        destroy() { if (denied.parentNode) denied.remove(); }
      });
    }

    let destroyed = false;
    let loadSeq = 0;
    const classId = typeof opts === "string"
      ? opts
      : (opts && typeof opts === "object" && opts.classId ? opts.classId : null);

    const root = el("section", {
      class: "card stack pq-teacher-league",
      "aria-label": "Teacher class League and breadth analytics"
    });
    const metaSubtitle = el("div", { class: "small dim" }, "Read-only · Ranked by 5-pillar League Score (not XP)");
    let resolvedClassId = classId;
    let lastLoadedEntries = null;
    let lastLoadedMeta = null;

    const projectTop3Btn = el("button", {
      type: "button",
      class: "btn blue sm pq-league-project-top3-btn",
      onclick: () => {
        if (globalThis.PQHelp && typeof PQHelp.openTop3Spotlight === "function") {
          const safeTop3Entries = Array.isArray(lastLoadedEntries)
            ? lastLoadedEntries.map((e) => ({
                rank: e && e.rank,
                name: e && e.name,
                league_score: e && e.league_score,
                explorer_rank: e && e.explorer_rank,
                explorer_tier: e && e.explorer_tier,
                weeks_covered: e && e.weeks_covered,
                strong_topics: e && e.strong_topics,
                mastered_topics: e && e.mastered_topics,
                bosses_defeated: e && e.bosses_defeated,
                is_me: Boolean(e && e.is_me)
              }))
            : undefined;
          const safeTop3Meta = lastLoadedMeta
            ? {
                class_id: lastLoadedMeta.class_id,
                course_key: lastLoadedMeta.course_key,
                display_name: lastLoadedMeta.display_name,
                academic_year: lastLoadedMeta.academic_year
              }
            : undefined;
          PQHelp.openTop3Spotlight({
            mode: "projector",
            classId: classId || resolvedClassId || null,
            initialEntries: safeTop3Entries,
            meta: safeTop3Meta,
            triggerEl: projectTop3Btn
          });
        } else {
          setActionStatus("Top 3 classroom projector module is still loading.", "warn");
        }
      }
    }, "PROJECT TOP 3");
    const recomputeBtn = el("button", {
      type: "button",
      class: "btn plain sm pq-league-recompute-btn",
      onclick: () => recomputeLeague()
    }, "RECOMPUTE LEAGUE");
    const refreshBtn = el("button", {
      type: "button",
      class: "btn plain sm pq-league-refresh-btn",
      onclick: () => loadAnalytics()
    }, "REFRESH");
    const actionStatus = el("div", { class: "small hide", role: "status", "aria-live": "polite" });
    const bodyHost = el("div", { class: "stack", style: { gap: "12px" } });

    function setActionStatus(text, tone = "info") {
      if (!text) {
        actionStatus.className = "small hide";
        actionStatus.textContent = "";
        return;
      }
      const cls = tone === "error" ? "note bad" : tone === "ok" ? "note ok" : tone === "warn" ? "note warn" : "note";
      actionStatus.className = cls + " small";
      actionStatus.textContent = text;
    }

    const header = el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
      el("div", { class: "grow" },
        el("div", { class: "eyebrow" }, "Teacher League & Breadth Analytics"),
        el("h2", null, "Class League Analytics"),
        metaSubtitle
      ),
      el("span", { class: "pill blue" }, "Read-only · No XP changes"),
      projectTop3Btn,
      recomputeBtn,
      refreshBtn
    );

    root.append(header, actionStatus, bodyHost);
    container.replaceChildren(root);

    function renderErrorState(message) {
      const retryBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => loadAnalytics()
      }, "Retry");
      bodyHost.replaceChildren(
        el("div", { class: "note bad row", role: "alert", style: { flexWrap: "wrap", gap: "10px", alignItems: "center" } },
          el("span", { class: "grow" }, message),
          retryBtn
        )
      );
    }

    function renderBreakdownDetailRow(entry, pillars, flags, colSpan, xpMigration) {
      const migration = xpMigration !== undefined ? xpMigration : normalizeXpMigration(entry);
      const pillarCards = pillars.map((p) => {
        const frac = p.max > 0 ? Math.min(1, p.score / p.max) : 0;
        const barNode = (globalThis.PQ && typeof PQ.bar === "function")
          ? PQ.bar(frac, p.tone, p.label + " " + p.score + " of " + p.max)
          : el("div", {
              style: {
                height: "8px",
                borderRadius: "999px",
                background: "var(--line)",
                overflow: "hidden"
              }
            },
              el("div", {
                style: {
                  width: Math.round(frac * 100) + "%",
                  height: "100%",
                  background: p.tone === "ok" ? "var(--ok)" : p.tone === "warn" ? "var(--warn)" : "var(--blue)"
                }
              })
            );
        return el("div", {
          class: "stack pq-league-pillar-card",
          style: {
            gap: "4px",
            minWidth: "0"
          }
        },
          el("div", { class: "row", style: { justifyContent: "space-between", gap: "6px", fontSize: "12px", minWidth: "0" } },
            el("strong", null, p.label),
            el("span", { class: "mono" }, p.score + "/" + p.max)
          ),
          barNode
        );
      });

      const legacyOffset = Math.max(0, Number(entry.legacy_xp_offset) || 0);
      const metaChips = [
        el("span", { class: "pill" }, "Modes/Families: " + (Number(entry.activity_families) || 0) + "/8"),
        el("span", { class: "pill" }, "Active UTC days: " + (Number(entry.active_days) || 0)),
        el("span", { class: "pill" }, "Mastered skills: " + (Number(entry.mastered_topics) || 0)),
        el("span", { class: "pill" }, "Solved: " + fmtAnalyticsNum(entry.solved_count || 0)),
        el("span", { class: "pill" }, "Streak: " + (Number(entry.streak) || 0) + "d"),
        entry.last_activity_at ? el("span", { class: "pill" }, "Last active: " + fmtAnalyticsDate(entry.last_activity_at)) : null,
        legacyOffset > 0
          ? (migration && migration.duplicate_xp_removed > 0
              ? el("span", { class: "pill" }, "Reconstructed base XP: +" + fmtAnalyticsNum(legacyOffset))
              : el("span", { class: "pill warn" }, "Legacy XP offset: +" + fmtAnalyticsNum(legacyOffset)))
          : null
      ].filter(Boolean);

      const flagNotes = flags.length
        ? el("div", { class: "small dim" },
            el("strong", null, "Coaching notes: "),
            flags.map((f) => f.label + " — " + f.title).join(" · ")
          )
        : null;

      const migrationSection = migration
        ? (() => {
            const migPills = [
              el("span", { class: "pill" }, "Pre-correction XP: " + fmtAnalyticsNum(migration.old_xp)),
              el("span", { class: "pill blue" }, "Corrected XP: " + fmtAnalyticsNum(migration.corrected_xp)),
              el("span", { class: migration.duplicate_xp_removed > 0 ? "pill warn" : "pill" }, "Duplicate XP removed: " + fmtAnalyticsNum(migration.duplicate_xp_removed)),
              el("span", { class: "pill" }, "Level: Lvl " + migration.old_level + " \u2192 Lvl " + migration.corrected_level),
              migration.badges_removed.length > 0
                ? el("span", { class: "pill" }, "Adjusted badges: " + migration.badges_removed.map(formatAuditBadgeLabel).join(", "))
                : null,
              migration.migrated_at
                ? el("span", { class: "pill" }, "Audited: " + fmtAnalyticsDate(migration.migrated_at))
                : null
            ].filter(Boolean);

            return el("div", {
              class: "stack pq-league-migration-audit",
              style: {
                gap: "5px",
                paddingTop: "6px",
                borderTop: "1px solid var(--line)",
                minWidth: "0"
              }
            },
              el("div", { class: "eyebrow" }, "Historical XP Correction Audit (Earlier Software Bug)"),
              el("div", { class: "row", style: { flexWrap: "wrap", gap: "6px", minWidth: "0" } }, ...migPills),
              el("div", { class: "small dim pq-league-migration-note" }, migration.reason)
            );
          })()
        : null;

      const reviewRecommended = String(entry.review_status || "").trim().toLowerCase() === "review_recommended";
      const dupRej = Math.max(0, Number(entry.duplicate_rejections) || 0);
      const rlHits = Math.max(0, Number(entry.rate_limit_hits) || 0);
      const attRej = Math.max(0, Number(entry.attempt_rejections) || 0);
      const peakPerMin = Math.max(0, Number(entry.peak_claims_per_min) || 0);
      const fastClaims = Math.max(0, Number(entry.near_zero_duration_count) || 0);

      const auditChips = [
        reviewRecommended
          ? el("span", { class: "pill warn", "data-review-status": "review_recommended" }, "Review recommended")
          : el("span", { class: "pill ok", "data-review-status": "normal" }, "Status: Normal"),
        el("span", { class: dupRej >= 25 ? "pill warn" : "pill" }, "Duplicate claims blocked: " + fmtAnalyticsNum(dupRej)),
        el("span", { class: rlHits >= 3 ? "pill warn" : "pill" }, "Rate-limit hits: " + fmtAnalyticsNum(rlHits)),
        el("span", { class: attRej > 0 ? "pill warn" : "pill" }, "Attempt rejections: " + fmtAnalyticsNum(attRej)),
        el("span", { class: peakPerMin >= 15 ? "pill warn" : "pill" }, "Peak claims/min: " + fmtAnalyticsNum(peakPerMin)),
        el("span", { class: fastClaims >= 10 ? "pill warn" : "pill" }, "Fast (<1.5s) claims: " + fmtAnalyticsNum(fastClaims))
      ];

      const auditSection = el("div", {
        class: "stack pq-league-audit-drawer",
        style: {
          gap: "5px",
          paddingTop: "6px",
          borderTop: "1px solid var(--line)",
          minWidth: "0"
        }
      },
        el("div", { class: "eyebrow" }, "Technical Audit Summary (Server ledger counts — neutral review indicator)"),
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "6px", minWidth: "0" } }, ...auditChips)
      );

      return el("tr", { class: "pq-league-detail-row hide" },
        el("td", { colspan: String(colSpan), style: { background: "var(--sunk)", padding: "10px", whiteSpace: "normal" } },
          el("div", { class: "stack pq-league-detail-inner", style: { gap: "8px", minWidth: "0" } },
            el("div", { class: "eyebrow" }, "5-Pillar League Score Breakdown · " + (entry.name || "Student")),
            el("div", { class: "pq-league-pillar-grid" }, ...pillarCards),
            el("div", { class: "row", style: { flexWrap: "wrap", gap: "6px", minWidth: "0" } }, ...metaChips),
            migrationSection,
            auditSection,
            flagNotes
          )
        )
      );
    }

    function paintAnalytics(data) {
      if (destroyed) return;
      if (data && data.class_id && !classId) resolvedClassId = data.class_id;
      const entries = Array.isArray(data.entries) ? data.entries : [];
      const summary = (data.summary && typeof data.summary === "object") ? data.summary : {};

      const activeShort = getCourseShortTitle();
      const totalWeeks = getCourseWeekCount() || 14;
      const courseLabel = [data.display_name || data.course_key || activeShort, data.academic_year || ""].filter(Boolean).join(" · ");
      metaSubtitle.textContent = (courseLabel ? courseLabel + " · " : "") + "Read-only · Ranked by 5-pillar League Score (0–1000)";

      const enrolledCount = Number.isFinite(Number(summary.enrolled_count))
        ? Number(summary.enrolled_count)
        : Number.isFinite(Number(summary.enrolled_students))
          ? Number(summary.enrolled_students)
          : entries.length;

      const avgLeagueScore = Number.isFinite(Number(summary.avg_league_score))
        ? Math.round(Number(summary.avg_league_score))
        : (entries.length
            ? Math.round(entries.reduce((acc, e) => acc + (Number(e.league_score) || 0), 0) / entries.length)
            : 0);

      const rawAvgWeeks = Number.isFinite(Number(summary.avg_weeks_covered))
        ? Number(summary.avg_weeks_covered)
        : Number.isFinite(Number(summary.avg_weeks_explored))
          ? Number(summary.avg_weeks_explored)
          : (entries.length
              ? entries.reduce((acc, e) => acc + (Number(e.weeks_covered) || 0), 0) / entries.length
              : 0);
      const avgWeeksStr = (Math.abs(rawAvgWeeks - Math.round(rawAvgWeeks)) < 0.05
        ? String(Math.round(rawAvgWeeks))
        : rawAvgWeeks.toFixed(1)) + "/" + totalWeeks;

      const flaggedStudents = entries.reduce((acc, e) => {
        const hasFlag = normalizeAnomalyFlags(e && e.flags).length > 0;
        const needsReview = String((e && e.review_status) || "").trim().toLowerCase() === "review_recommended";
        return acc + (hasFlag || needsReview ? 1 : 0);
      }, 0);

      const kpiGrid = el("div", { class: "statgrid pq-league-kpis" },
        el("div", { class: "statbox" }, el("b", null, fmtAnalyticsNum(enrolledCount)), el("span", null, "Enrolled students")),
        el("div", { class: "statbox" }, el("b", null, fmtAnalyticsNum(avgLeagueScore) + " / 1000"), el("span", null, "Avg League Score")),
        el("div", { class: "statbox" }, el("b", null, avgWeeksStr), el("span", null, "Avg Weeks Explored")),
        el("div", { class: "statbox" }, el("b", null, fmtAnalyticsNum(flaggedStudents)), el("span", null, "Students with coaching flags"))
      );

      const distCounts = normalizeRankDistribution(data.rank_distribution, entries);
      const rankChips = el("div", { class: "stack", style: { gap: "6px" } },
        el("div", { class: "eyebrow" }, "Explorer Rank Distribution"),
        el("div", { class: "row pq-league-rank-dist", style: { flexWrap: "wrap", gap: "6px" } },
          ...EXPLORER_RANK_DEFS.map((def) => {
            const count = distCounts[def.name] || 0;
            const cls = count > 0 ? def.pillClass : "pill";
            return el("span", {
              class: cls,
              style: count === 0 ? { opacity: "0.55" } : null,
              "data-explorer-rank": def.name
            }, def.name + ": " + count);
          })
        )
      );

      const entryMigrations = entries.map((e) => normalizeXpMigration(e));
      const migrationSummary = normalizeXpMigrationSummary(summary, entryMigrations);
      const migrationBanner = (migrationSummary.xp_adjusted_students > 0 || migrationSummary.total_duplicate_xp_removed > 0)
        ? el("div", {
            class: "note small pq-league-migration-banner",
            role: "note",
            "data-xp-adjusted-students": String(migrationSummary.xp_adjusted_students),
            "data-duplicate-xp-removed": String(migrationSummary.total_duplicate_xp_removed)
          },
            el("strong", null, "Historical XP Audit: "),
            (migrationSummary.xp_adjusted_students === 1
              ? "1 student account was"
              : fmtAnalyticsNum(migrationSummary.xp_adjusted_students) + " student accounts were") +
              " corrected for an earlier duplicate-reward software bug (\u2212" +
              fmtAnalyticsNum(migrationSummary.total_duplicate_xp_removed) +
              " duplicate XP removed). Levels were recalculated consistently, and League Score remains 100% independent of historical XP."
          )
        : null;

      if (!entries.length) {
        bodyHost.replaceChildren(
          kpiGrid,
          rankChips,
          ...(migrationBanner ? [migrationBanner] : []),
          el("div", { class: "note small" },
            "No enrolled students have recorded League activity in this " + activeShort + " class yet. Once students solve activities across " + activeShort + " weeks, their 5-pillar League Scores, Explorer Ranks, and coaching flags will appear here."
          )
        );
        return;
      }

      const colCount = 10;
      const tbodyRows = [];

      entries.forEach((entry, idx) => {
        const rankNum = Number(entry.rank) || (idx + 1);
        const rankDef = resolveExplorerRankDef(entry.explorer_rank, entry.explorer_tier);
        const leagueScore = Math.max(0, Math.round(Number(entry.league_score) || 0));
        const xpVal = Math.max(0, Math.round(Number(entry.xp) || 0));
        const legacyOffset = Math.max(0, Math.round(Number(entry.legacy_xp_offset) || 0));
        const xpMigration = entryMigrations[idx] || null;
        const weeksCovered = Math.max(0, Math.min(totalWeeks, Number(entry.weeks_covered) || 0));
        const strongSkills = Math.max(0, Number(entry.strong_topics) || 0);
        const masteredSkills = Math.max(0, Number(entry.mastered_topics) || 0);
        const distinctClaims = Math.max(0, Number(entry.distinct_claims) || 0);
        const bossesDefeated = Math.max(0, Number(entry.bosses_defeated) || 0);
        const pillars = normalizeLeagueBreakdown(entry.breakdown);
        const flags = normalizeAnomalyFlags(entry.flags);

        const tooltipSummary = pillars.map((p) => p.label + " " + p.score + "/" + p.max).join(" · ");
        const detailRow = renderBreakdownDetailRow(entry, pillars, flags, colCount, xpMigration);

        const toggleDetailBtn = el("button", {
          type: "button",
          class: "btn plain sm pq-league-pillar-toggle",
          "aria-expanded": "false",
          title: tooltipSummary,
          style: { padding: "1px 6px", fontSize: "10.5px", minHeight: "22px", lineHeight: "1.2" },
          onclick: () => {
            const opening = detailRow.classList.contains("hide");
            detailRow.classList.toggle("hide", !opening);
            toggleDetailBtn.setAttribute("aria-expanded", String(opening));
            toggleDetailBtn.textContent = opening ? "Hide pillars" : "5 pillars";
          }
        }, "5 pillars");

        const xpSubline = (xpMigration && xpMigration.duplicate_xp_removed > 0)
          ? el("div", {
              class: "small dim pq-league-xp-sub",
              title:
                "Pre-correction XP: " + fmtAnalyticsNum(xpMigration.old_xp) +
                " \u2192 Corrected XP: " + fmtAnalyticsNum(xpMigration.corrected_xp) +
                " (Lvl " + xpMigration.old_level + " \u2192 Lvl " + xpMigration.corrected_level + ")" +
                " \u00b7 Automated adjustment for an earlier duplicate-reward software bug."
            },
              "Was " + fmtAnalyticsNum(xpMigration.old_xp) + " (\u2212" + fmtAnalyticsNum(xpMigration.duplicate_xp_removed) + " adj.)"
            )
          : legacyOffset > 0
            ? el("div", {
                class: "small dim pq-league-xp-sub",
                title: "Includes +" + fmtAnalyticsNum(legacyOffset) + " preserved historical pre-hardening XP (not counted as League Score)."
              }, "+" + fmtAnalyticsNum(legacyOffset) + " legacy")
            : null;

        const xpCell = el("td", { class: "r pq-league-xp-col" },
          el("div", { class: "num pq-league-nowrap" }, el("strong", null, fmtAnalyticsNum(xpVal))),
          xpSubline
        );

        const strongCell = el("td", { class: "r num" },
          el("div", null, String(strongSkills)),
          masteredSkills > 0
            ? el("div", { class: "small dim", style: { fontSize: "10.5px", lineHeight: "1.2" } }, masteredSkills + " mastered")
            : null
        );

        const reviewRecommended = String(entry.review_status || "").trim().toLowerCase() === "review_recommended";
        const flagPills = [];
        if (reviewRecommended) {
          flagPills.push(el("span", {
            class: "pill warn",
            "data-review-status": "review_recommended",
            title: "Technical audit summary recommends instructor review — open 5 pillars to inspect concrete counts.",
            style: { fontSize: "10.5px", padding: "2px 6px" }
          }, "Review recommended"));
        }
        flags.forEach((f) => {
          flagPills.push(el("span", {
            class: f.pillClass,
            title: f.title,
            style: { fontSize: "10.5px", padding: "2px 6px" }
          }, f.label));
        });

        const flagsCell = el("td", { class: "pq-league-flags-col" },
          flagPills.length
            ? el("div", { class: "row", style: { flexWrap: "wrap", gap: "3px" } }, ...flagPills)
            : el("span", { class: "small dim", title: "No coaching or audit flags detected." }, "—")
        );

        const mainRow = el("tr", { "data-student-rank": String(rankNum) },
          el("td", { class: "num" }, "#" + rankNum),
          el("td", { class: "pq-league-student-col" },
            el("strong", null, entry.name || "Student"),
            el("div", { class: "small dim", style: { fontSize: "10.5px", lineHeight: "1.2" } },
              "Lvl " + (Number(entry.level) || 1) + (entry.last_activity_at ? " · " + fmtAnalyticsDate(entry.last_activity_at) : "")
            )
          ),
          el("td", { class: "pq-league-nowrap" }, el("span", { class: rankDef.pillClass }, rankDef.name)),
          el("td", { class: "r pq-league-nowrap", title: tooltipSummary },
            el("div", { class: "pq-league-score-stack" },
              el("strong", { class: "num", style: { fontSize: "14.5px", lineHeight: "1.1" } }, fmtAnalyticsNum(leagueScore)),
              toggleDetailBtn
            )
          ),
          xpCell,
          el("td", { class: "r num" }, weeksCovered + "/" + totalWeeks),
          strongCell,
          el("td", { class: "r num" }, fmtAnalyticsNum(distinctClaims)),
          el("td", { class: "r num" }, String(bossesDefeated)),
          flagsCell
        );

        tbodyRows.push(mainRow, detailRow);
      });

      const tableWrap = el("div", { class: "scroll-x" },
        el("table", { class: "tbl pq-teacher-league-tbl" },
          el("thead", null,
            el("tr", null,
              el("th", null, "Rank"),
              el("th", null, "Student"),
              el("th", null, "Explorer Rank"),
              el("th", { class: "r", title: "Breadth (350) + Mastery (300) + Diversity (200) + Consistency (100) + Volume (50)" }, "League Score"),
              el("th", { class: "r" }, "XP"),
              el("th", { class: "r" }, "Weeks"),
              el("th", { class: "r" }, "Strong Skills"),
              el("th", { class: "r", title: "Distinct verified reward claims" }, "Distinct"),
              el("th", { class: "r" }, "Bosses"),
              el("th", { title: "Coaching and anomaly flags" }, "Flags")
            )
          ),
          el("tbody", null, ...tbodyRows)
        )
      );

      const legendNote = el("div", { class: "note small" },
        el("strong", null, "5-Pillar League Score (0–1000): "),
        "Breadth (350) · Mastery (300) · Diversity & Challenges (200) · Consistency (100) · Limited Volume (50). Click ",
        el("strong", null, "5 pillars"),
        " on any student row to inspect their pillar breakdown, mode diversity, and coaching notes."
      );

      bodyHost.replaceChildren(
        kpiGrid,
        rankChips,
        ...(migrationBanner ? [migrationBanner] : []),
        legendNote,
        tableWrap
      );
    }

    async function loadAnalytics() {
      if (destroyed) return;
      if (!isVerifiedTeacher()) {
        bodyHost.replaceChildren(el("div", { class: "note bad" }, "Teacher session ended."));
        return;
      }
      if (!globalThis.PQCloud || typeof PQCloud.teacherGetLeagueAnalytics !== "function") {
        renderErrorState("Teacher League analytics RPC client is not available yet.");
        return;
      }

      const reqId = ++loadSeq;
      refreshBtn.disabled = true;
      recomputeBtn.disabled = true;
      refreshBtn.textContent = "Refreshing…";
      bodyHost.replaceChildren(el("div", { class: "small dim", role: "status", "aria-live": "polite" }, "Loading class League analytics…"));

      try {
        const activeCourseSlug = getActiveCourseId();
        let targetClassId = classId || cachedClassIdByCourse.get(activeCourseSlug) || null;
        if (!targetClassId && typeof PQCloud.teacherGetClassOverview === "function") {
          try {
            const ov = await PQCloud.teacherGetClassOverview();
            if (ov && ov.ok && Array.isArray(ov.classes)) {
              for (const c of ov.classes) {
                const slug = normalizeCourseSlug(c.course_id || c.course_key);
                const cid = c.class_id || c.id;
                if (slug && cid) cachedClassIdByCourse.set(slug, cid);
              }
              targetClassId = cachedClassIdByCourse.get(activeCourseSlug) || null;
              if (!targetClassId && ov.classes.length > 0) {
                // Active course has no configured class yet — show course-scoped empty state
                const shortT = getCourseShortTitle(activeCourseSlug);
                const fullT = getCourseTitle(activeCourseSlug);
                lastLoadedEntries = [];
                lastLoadedMeta = {
                  class_id: null,
                  course_key: shortT,
                  display_name: shortT + " — " + fullT,
                  entries: [],
                  summary: { enrolled_count: 0 }
                };
                paintAnalytics(lastLoadedMeta);
                return;
              }
            }
          } catch {}
        }
        if (targetClassId) resolvedClassId = targetClassId;
        const res = targetClassId
          ? await PQCloud.teacherGetLeagueAnalytics(targetClassId)
          : await PQCloud.teacherGetLeagueAnalytics();
        if (destroyed || reqId !== loadSeq) return;
        if (!isVerifiedTeacher()) {
          bodyHost.replaceChildren(el("div", { class: "note bad" }, "Teacher session ended."));
          return;
        }
        if (!res || res.ok === false) {
          throw new Error((res && (res.error || res.message)) || "Could not load class League analytics.");
        }
        lastLoadedEntries = Array.isArray(res.entries) ? res.entries : [];
        lastLoadedMeta = res;
        paintAnalytics(res);
      } catch (e) {
        if (destroyed || reqId !== loadSeq) return;
        renderErrorState("League analytics error: " + ((e && e.message) || e));
      } finally {
        if (!destroyed && reqId === loadSeq) {
          refreshBtn.disabled = false;
          recomputeBtn.disabled = false;
          refreshBtn.textContent = "REFRESH";
        }
      }
    }

    async function recomputeLeague() {
      if (destroyed) return;
      if (!isVerifiedTeacher()) {
        setActionStatus("Teacher session ended.", "error");
        return;
      }
      if (!globalThis.PQCloud || typeof PQCloud.teacherRecomputeClassLeague !== "function") {
        setActionStatus("League recompute RPC client is not available yet.", "error");
        return;
      }
      recomputeBtn.disabled = true;
      refreshBtn.disabled = true;
      recomputeBtn.textContent = "Recomputing…";
      setActionStatus("Recomputing class League scores from verified reward ledger…", "info");
      try {
        const targetClassId = classId || resolvedClassId || null;
        const res = targetClassId
          ? await PQCloud.teacherRecomputeClassLeague(targetClassId)
          : await PQCloud.teacherRecomputeClassLeague();
        if (destroyed) return;
        if (!isVerifiedTeacher()) {
          setActionStatus("Teacher session ended.", "error");
          return;
        }
        if (!res || res.ok === false) {
          throw new Error((res && (res.error || res.message)) || "Could not recompute class League.");
        }
        const count = Math.max(0, Number(res.recomputed_count ?? res.count) || 0);
        setActionStatus("League recomputed for " + count + " " + (count === 1 ? "student" : "students"), "ok");
        await loadAnalytics();
      } catch (e) {
        if (destroyed) return;
        setActionStatus("League recompute error: " + ((e && e.message) || e), "error");
      } finally {
        if (!destroyed) {
          recomputeBtn.disabled = false;
          refreshBtn.disabled = false;
          recomputeBtn.textContent = "RECOMPUTE LEAGUE";
        }
      }
    }

    loadAnalytics();

    return Object.freeze({
      el: root,
      refresh: loadAnalytics,
      destroy() {
        destroyed = true;
        if (root.parentNode) root.remove();
      }
    });
  }

  // ------------------------------------------------------------------
  // 10. Step 3 Teacher Mode: Calendar, Checkpoint Policy, Pacing & Grades
  // ------------------------------------------------------------------
  const selectedClassIdByCourse = new Map();
  let pacingStylesInjected = false;

  const ISO_WEEKDAYS = Object.freeze([
    Object.freeze({ iso: 1, label: "Mon" }),
    Object.freeze({ iso: 2, label: "Tue" }),
    Object.freeze({ iso: 3, label: "Wed" }),
    Object.freeze({ iso: 4, label: "Thu" }),
    Object.freeze({ iso: 5, label: "Fri" }),
    Object.freeze({ iso: 6, label: "Sat" }),
    Object.freeze({ iso: 7, label: "Sun" })
  ]);

  function ensurePacingStyles() {
    if (pacingStylesInjected || typeof document === "undefined" || !document.head) return;
    if (document.getElementById("pq-teacher-pacing-style")) {
      pacingStylesInjected = true;
      return;
    }
    pacingStylesInjected = true;
    const style = document.createElement("style");
    style.id = "pq-teacher-pacing-style";
    style.textContent = [
      ".pq-teacher-calpol,.pq-teacher-pacing,.pq-teacher-review{display:flex;flex-direction:column;gap:14px;min-width:0}",
      ".pq-class-picker-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 12px}",
      ".pq-class-picker-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px}",
      ".pq-cal-form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:12px 14px}",
      ".pq-cal-form-grid .field{min-width:0;display:flex;flex-direction:column;gap:4px}",
      ".pq-check-chips{display:flex;flex-wrap:wrap;gap:6px}",
      ".pq-check-chip{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:6px;border:1.5px solid var(--line);background:var(--card);font-size:13px;font-weight:600;cursor:pointer;user-select:none}",
      ".pq-check-chip:has(input:checked){border-color:var(--blue);background:var(--blue-soft)}",
      ".pq-check-chip input{margin:0;cursor:pointer}",
      ".pq-holiday-pills{display:flex;flex-wrap:wrap;gap:6px;min-height:24px;align-items:center}",
      ".pq-holiday-pill{display:inline-flex;align-items:center;gap:6px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);background:var(--sunk);font-size:12.5px;font-family:var(--f-mono)}",
      ".pq-holiday-pill button{appearance:none;border:0;background:transparent;color:var(--ink-2);cursor:pointer;font-weight:700;padding:0 2px;line-height:1}",
      ".pq-holiday-pill button:hover{color:var(--bad)}",
      ".pq-toggle-row{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-radius:6px;border:1.5px solid var(--line);background:var(--sunk);cursor:pointer}",
      ".pq-toggle-row input{margin-top:3px;cursor:pointer}",
      ".pq-cal-table{width:100%;border-collapse:collapse;font-size:13px;background:var(--card);border:1.5px solid var(--line);border-radius:6px;overflow:hidden}",
      ".pq-cal-table th,.pq-cal-table td{padding:7px 9px;text-align:left;border-bottom:1px solid var(--line);vertical-align:middle}",
      ".pq-cal-table th{font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-2);background:var(--sunk)}",
      ".pq-cal-table tr:last-child td{border-bottom:0}",
      ".pq-cal-table select.input{min-height:32px;padding:4px 8px;font-size:12.5px}",
      ".pq-pacing-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr));gap:10px}",
      ".pq-pacing-filter-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px}",
      ".pq-pacing-grid-wrap{overflow-x:auto;border:1.5px solid var(--line);border-radius:8px;background:var(--card)}",
      ".pq-pacing-grid{width:100%;border-collapse:separate;border-spacing:0;font-size:12px}",
      ".pq-pacing-grid th,.pq-pacing-grid td{padding:6px 7px;border-bottom:1px solid var(--line);border-right:1px solid var(--line);vertical-align:top;background:var(--card)}",
      ".pq-pacing-grid th{background:var(--sunk);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:var(--ink-2);text-align:left;white-space:nowrap}",
      ".pq-pacing-grid tr:last-child td{border-bottom:0}",
      ".pq-pacing-grid th:last-child,.pq-pacing-grid td:last-child{border-right:0}",
      ".pq-pacing-sticky-left{position:sticky;left:0;z-index:2;min-width:176px;max-width:210px;box-shadow:2px 0 0 var(--line)}",
      ".pq-pacing-grid thead .pq-pacing-sticky-left{z-index:3}",
      ".pq-pacing-sticky-right{position:sticky;right:0;z-index:2;min-width:116px;text-align:right;box-shadow:-2px 0 0 var(--line)}",
      ".pq-pacing-grid thead .pq-pacing-sticky-right{z-index:3;text-align:right}",
      ".pq-pacing-week-col{min-width:104px}",
      ".pq-pacing-cell{display:flex;flex-direction:column;gap:3px;min-width:92px}",
      ".pq-pacing-cell-core{font-family:var(--f-mono);font-size:11px;color:var(--ink-2);white-space:nowrap}",
      ".pq-pacing-cell-cp{font-weight:700;font-size:12.5px;font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".pq-pacing-cell-flags{display:flex;flex-wrap:wrap;gap:3px}",
      ".pq-pacing-cell-flags .pill{font-size:10px;padding:1px 5px}",
      ".pq-pacing-excuse-btn{align-self:flex-start;padding:2px 6px;font-size:10.5px;min-height:22px;line-height:1.2}",
      ".pq-pacing-panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:12px}",
      ".pq-pacing-panel-list{display:flex;flex-direction:column;gap:8px}",
      ".pq-pacing-panel-row{padding:8px 10px;border-radius:6px;border:1px solid var(--line);background:var(--sunk);display:flex;flex-direction:column;gap:4px}",
      ".pq-review-rules-list{display:grid;grid-template-columns:repeat(2,minmax(min(260px,100%),1fr));gap:6px 20px;margin:4px 0 0;padding-left:18px;font-size:13.5px}",
      ".pq-review-grants-list{display:flex;flex-direction:column;gap:10px}",
      ".pq-review-grant-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;padding:10px 12px;border-radius:8px;border:1.5px solid var(--line);background:var(--sunk)}",
      ".pq-review-grant-row.is-enabled{border-color:var(--blue);background:var(--blue-soft)}",
      ".pq-review-switch{display:inline-flex;align-items:center;gap:8px;padding:4px 10px 4px 6px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:13px;font-weight:700;cursor:pointer;min-height:32px}",
      ".pq-review-switch:hover:not(:disabled){border-color:var(--blue)}",
      ".pq-review-switch:disabled{opacity:.6;cursor:not-allowed}",
      ".pq-review-switch[aria-checked=\"true\"]{border-color:var(--blue);background:var(--blue);color:var(--blue-ink)}",
      ".pq-review-switch-track{position:relative;display:inline-block;width:30px;height:16px;border-radius:999px;background:var(--line);flex-shrink:0;transition:background .15s}",
      ".pq-review-switch[aria-checked=\"true\"] .pq-review-switch-track{background:rgba(255,255,255,.35)}",
      ".pq-review-switch-knob{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:var(--card);transition:transform .15s}",
      ".pq-review-switch[aria-checked=\"true\"] .pq-review-switch-knob{transform:translateX(14px);background:#fff}",
      ".pq-review-top-skills{display:flex;flex-wrap:wrap;gap:6px}",
      ".pq-review-skill-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:6px;border:1px solid var(--line);background:var(--sunk);font-size:12.5px}",
      ".pq-review-table-wrap{overflow-x:auto;border:1.5px solid var(--line);border-radius:8px;background:var(--card)}",
      ".pq-review-table{width:100%;border-collapse:collapse;font-size:13px}",
      ".pq-review-table th,.pq-review-table td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}",
      ".pq-review-table th{background:var(--sunk);font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-2);white-space:nowrap}",
      ".pq-review-table tr:last-child td{border-bottom:0}",
      ".pq-review-table .r{text-align:right;font-variant-numeric:tabular-nums}",
      "@media (max-width:640px){.pq-pacing-sticky-left,.pq-pacing-sticky-right{position:static;box-shadow:none}.pq-review-rules-list{grid-template-columns:1fr}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function humanizeKey(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    const cleaned = s.replace(/[_-]+/g, " ");
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  function getWeekMetaMap() {
    const map = new Map();
    const list = (globalThis.PQC_MATRIX && Array.isArray(PQC_MATRIX.WEEKS) && PQC_MATRIX.WEEKS.length)
      ? PQC_MATRIX.WEEKS
      : (getActivePack() && Array.isArray(getActivePack().weeks) && getActivePack().weeks.length)
        ? getActivePack().weeks
        : (globalThis.PQMastery && typeof PQMastery.getWeeks === "function" ? PQMastery.getWeeks() : []);
    if (Array.isArray(list)) {
      for (const w of list) {
        if (!w || !w.week) continue;
        map.set(Number(w.week), {
          title: w.title || ("Week " + w.week),
          shortTitle: w.shortTitle || w.title || ("Week " + w.week)
        });
      }
    }
    return map;
  }

  const KNOWN_SKILL_LABELS = Object.freeze({
    vars: "Variables",
    variables: "Variables",
    io: "Input / Output",
    cond: "Conditionals",
    conditionals: "Conditionals",
    for: "for Loops",
    for_loops: "for Loops",
    while: "while Loops",
    while_loops: "while Loops",
    loops: "Loops",
    func: "Functions",
    functions: "Functions",
    str: "Strings",
    strings: "Strings",
    list: "Lists",
    lists: "Lists",
    dict: "Dictionaries",
    dicts: "Dictionaries",
    dictionaries: "Dictionaries",
    file: "Files & errors",
    files: "Files & errors",
    refactor: "Refactoring",
    config: "CONFIG Pattern",
    adv_funcs: "Advanced Functions",
    docstrings: "Docstrings",
    decomposition: "Decomposition",
    contracts: "I/O Contracts",
    dict_pipeline: "Dict Pipelines",
    csv_json: "CSV & JSON",
    data_clean: "Data Cleaning",
    numpy_vec: "NumPy Vectorization",
    matplotlib: "Matplotlib Output",
    assert_test: "Assert Testing",
    profiling: "Timing & Profiling",
    modules: "Modules & Imports",
    sensor_pipeline: "Sensor Log Pipeline",
    big_o: "Big-O Growth",
    benchmark: "Benchmarking",
    classes_primer: "Python Classes",
    dynamic_array: "Growable Arrays",
    linked_list: "Linked Lists",
    stack_queue: "Stacks & Queues",
    ring_buffer: "Ring Buffers",
    recursion: "Recursion",
    binary_search: "Binary Search",
    sorting: "Sorting",
    hashing: "Hash Tables",
    heap_pq: "Heaps & PQ",
    trees: "Trees & Traversals",
    bst: "Binary Search Trees",
    graphs: "Graphs (BFS/DFS)",
    grid_bfs: "Grid BFS"
  });

  function resolveCrossCourseSkillLabel(rawSkillId, courseIdHint) {
    const raw = String(rawSkillId || "").trim();
    if (!raw) return "";
    let cid = courseIdHint ? normalizeCourseSlug(courseIdHint) : "";
    let bare = raw;
    const colonIdx = raw.indexOf(":");
    if (colonIdx > 0) {
      const maybeCourse = normalizeCourseSlug(raw.slice(0, colonIdx));
      if (maybeCourse) {
        cid = cid || maybeCourse;
        bare = raw.slice(colonIdx + 1).trim();
      }
    }
    const bareLower = bare.toLowerCase();

    try {
      const bridge = globalThis.PQReviewBridge;
      if (bridge && typeof bridge.getSkillLabel === "function") {
        const fromBridge = bridge.getSkillLabel(cid || null, bare);
        if (typeof fromBridge === "string" && fromBridge.trim() && fromBridge.trim().toLowerCase() !== bareLower) {
          return fromBridge.trim();
        }
      }
    } catch {}

    const packs = globalThis.PQCoursePacks;
    if (packs && typeof packs === "object") {
      const orderedPacks = [];
      if (cid && packs[cid]) orderedPacks.push(packs[cid]);
      for (const p of Object.values(packs)) {
        if (p && !orderedPacks.includes(p)) orderedPacks.push(p);
      }
      for (const p of orderedPacks) {
        if (!p || !Array.isArray(p.skills)) continue;
        const hit = p.skills.find((s) => s && String(s.id || "").toLowerCase() === bareLower);
        if (hit && hit.name) {
          return hit.group === "Loops" ? (hit.name + " Loops") : String(hit.name);
        }
      }
    }

    const activeSkills = getSkillMetaMap();
    const activeHit = activeSkills.get(bare) || activeSkills.get(bareLower);
    if (activeHit && activeHit.name) {
      return activeHit.group === "Loops" ? (activeHit.name + " Loops") : String(activeHit.name);
    }

    if (Object.prototype.hasOwnProperty.call(KNOWN_SKILL_LABELS, bareLower)) {
      return KNOWN_SKILL_LABELS[bareLower];
    }

    return humanizeKey(bare);
  }

  function isDefaultRecommendedReview(sourceCourseId, targetCourseId) {
    const src = normalizeCourseSlug(sourceCourseId);
    const tgt = normalizeCourseSlug(targetCourseId);
    if (!src || !tgt || src === tgt) return false;
    if (src === "dsa") return tgt === "cp1" || tgt === "cp2";
    if (src === "cp2") return tgt === "cp1";
    return false;
  }

  function formatReviewTimestamp(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    try {
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) +
        ", " +
        d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    } catch {
      return d.toISOString().slice(0, 16).replace("T", " ");
    }
  }

  function openTeacherHubTab(rootEl, opts, tabId, tabOpts) {
    if (opts && typeof opts === "object" && typeof opts.onOpenTab === "function") {
      try {
        opts.onOpenTab(tabId, tabOpts || {});
        return true;
      } catch {}
    }
    try {
      const scope = (rootEl && typeof rootEl.closest === "function" && rootEl.closest(".view, main, #main, #pq-app-root")) || document;
      const tablist = scope.querySelector('[role="tablist"]');
      if (tablist) {
        const buttons = [...tablist.querySelectorAll('button[role="tab"]')];
        const target = buttons.find((b) =>
          b.getAttribute("data-tab") === tabId ||
          (tabId === "review" && /review access/i.test(b.textContent || "")) ||
          (tabId === "access" && /class access/i.test(b.textContent || ""))
        );
        if (target) {
          target.click();
          return true;
        }
      }
    } catch {}
    return false;
  }

  function getSkillMetaMap() {
    const map = new Map();
    const pack = getActivePack();
    const lists = [];
    if (pack && Array.isArray(pack.skills)) lists.push(pack.skills);
    if (globalThis.PQC && Array.isArray(PQC.skills)) lists.push(PQC.skills);
    for (const list of lists) {
      for (const sk of list) {
        if (sk && sk.id && !map.has(sk.id)) {
          map.set(sk.id, { name: sk.name || humanizeKey(sk.id), group: sk.group || "" });
        }
      }
    }
    return map;
  }

  function getMisconceptionMetaMap() {
    const map = new Map();
    const pack = getActivePack();
    const sources = [];
    if (pack && pack.misconceptions && typeof pack.misconceptions === "object") sources.push(pack.misconceptions);
    if (globalThis.PQC && PQC.mis && typeof PQC.mis === "object") sources.push(PQC.mis);
    for (const src of sources) {
      for (const [id, entry] of Object.entries(src)) {
        if (!id || map.has(id)) continue;
        if (typeof entry === "string") {
          map.set(id, { name: entry, fix: "" });
        } else if (entry && typeof entry === "object") {
          map.set(id, {
            name: entry.name || entry.title || humanizeKey(id),
            fix: entry.fix || entry.explanation || ""
          });
        }
      }
    }
    return map;
  }

  function formatCleanNumber(val) {
    if (val === null || val === undefined || val === "") return "";
    const n = Number(val);
    if (!Number.isFinite(n)) return "";
    const rounded = Math.round(n * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
  }

  function formatScorePct(val) {
    const s = formatCleanNumber(val);
    return s === "" ? "—" : s + "%";
  }

  function parseIsoDateUtc(str) {
    if (!str || typeof str !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
    const parts = str.split("-").map(Number);
    const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    if (dt.getUTCFullYear() !== parts[0] || dt.getUTCMonth() !== parts[1] - 1 || dt.getUTCDate() !== parts[2]) {
      return null;
    }
    return dt;
  }

  function formatIsoDateUtc(dt) {
    if (!dt) return null;
    const y = String(dt.getUTCFullYear()).padStart(4, "0");
    const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function isoWeekdayUtc(dt) {
    const dow = dt.getUTCDay();
    return dow === 0 ? 7 : dow;
  }

  function addDaysUtc(dt, days) {
    return new Date(dt.getTime() + days * 86400000);
  }

  function nextIsoWeekMondayUtc(dt) {
    const iso = isoWeekdayUtc(dt); // 1=Mon..7=Sun
    return addDaysUtc(dt, (1 - iso) + 7);
  }

  function nextNonHolidayClassDay(startDt, classDaySet, holidaySet) {
    let cur = startDt;
    for (let i = 0; i < 400; i++) {
      const iso = formatIsoDateUtc(cur);
      if (classDaySet.has(isoWeekdayUtc(cur)) && !holidaySet.has(iso)) {
        return cur;
      }
      cur = addDaysUtc(cur, 1);
    }
    return startDt;
  }

  function normalizeCalendarDraft(rawCal, fallbackTotalWeeks) {
    const src = (rawCal && typeof rawCal === "object") ? rawCal : {};
    const totalWeeks = Math.max(1, Math.min(20, Number(src.total_weeks) || fallbackTotalWeeks || 14));
    const classDaysRaw = Array.isArray(src.class_days) ? src.class_days : [];
    const classDays = [...new Set(
      classDaysRaw.map((d) => Number(d)).filter((d) => Number.isInteger(d) && d >= 1 && d <= 7)
    )].sort((a, b) => a - b);
    const holidaysRaw = Array.isArray(src.holidays) ? src.holidays : [];
    const holidays = [...new Set(
      holidaysRaw.map((h) => String(h || "").trim()).filter((h) => /^\d{4}-\d{2}-\d{2}$/.test(h))
    )].sort();
    const examWeeksRaw = Array.isArray(src.exam_weeks) ? src.exam_weeks : [];
    const examWeeks = [...new Set(
      examWeeksRaw.map((w) => Number(w)).filter((w) => Number.isInteger(w) && w >= 1 && w <= totalWeeks)
    )].sort((a, b) => a - b);
    const overrides = {};
    if (src.week_overrides && typeof src.week_overrides === "object") {
      for (const [k, v] of Object.entries(src.week_overrides)) {
        const w = Number(k);
        const norm = String(v || "").trim().toLowerCase();
        if (Number.isInteger(w) && w >= 1 && w <= totalWeeks && (norm === "open" || norm === "locked")) {
          overrides[String(w)] = norm;
        }
      }
    }
    return {
      term_start: typeof src.term_start === "string" && /^\d{4}-\d{2}-\d{2}$/.test(src.term_start) ? src.term_start : "",
      class_days: classDays.length ? classDays : [1, 3],
      holidays,
      exam_weeks: examWeeks,
      week_overrides: overrides,
      open_all_weeks: !!src.open_all_weeks,
      total_weeks: totalWeeks,
      timezone: typeof src.timezone === "string" && src.timezone.trim() ? src.timezone.trim() : "Europe/Istanbul"
    };
  }

  function normalizePolicyDraft(rawPol) {
    const src = (rawPol && typeof rawPol === "object") ? rawPol : {};
    const clampNum = (v, min, max, fallback) => {
      const n = Number(v);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(min, Math.min(max, n));
    };
    return {
      grade_weight_pct: clampNum(src.grade_weight_pct, 0, 100, 20),
      late_penalty_pct: clampNum(src.late_penalty_pct, 0, 100, 0),
      drop_lowest: Math.round(clampNum(src.drop_lowest, 0, 5, 0)),
      max_attempts: Math.round(clampNum(src.max_attempts, 1, 10, 2)),
      retry_new_variant: src.retry_new_variant === undefined ? true : !!src.retry_new_variant
    };
  }

  // Client-side preview ONLY while teacher edits unsaved calendar controls.
  // Authoritative schedule always comes from server RPC on load and save.
  function computeCalendarPreviewSchedule(cal) {
    const totalWeeks = Math.max(1, Number(cal.total_weeks) || 14);
    const examSet = new Set(Array.isArray(cal.exam_weeks) ? cal.exam_weeks : []);
    const overrides = (cal.week_overrides && typeof cal.week_overrides === "object") ? cal.week_overrides : {};
    const openAll = !!cal.open_all_weeks;
    const termDt = parseIsoDateUtc(cal.term_start);
    const classDaySet = new Set(Array.isArray(cal.class_days) && cal.class_days.length ? cal.class_days : [1, 3]);
    const holidaySet = new Set(Array.isArray(cal.holidays) ? cal.holidays : []);
    const todayIso = formatIsoDateUtc(new Date());

    const rows = [];
    let prevOpen = null;
    for (let w = 1; w <= totalWeeks; w++) {
      let openDate = null;
      let dueDate = null;
      if (termDt) {
        const openDt = w === 1
          ? nextNonHolidayClassDay(termDt, classDaySet, holidaySet)
          : nextNonHolidayClassDay(nextIsoWeekMondayUtc(prevOpen), classDaySet, holidaySet);
        const dueDt = nextNonHolidayClassDay(addDaysUtc(openDt, 1), classDaySet, holidaySet);
        prevOpen = openDt;
        openDate = formatIsoDateUtc(openDt);
        dueDate = formatIsoDateUtc(dueDt);
      }
      const override = overrides[String(w)] || null;
      const isFuture = !!(openDate && todayIso && openDate > todayIso);
      const isPastOrToday = !openDate || (todayIso && openDate <= todayIso);
      let unlocked = true;
      if (override === "locked") unlocked = false;
      else if (override === "open" || openAll) unlocked = true;
      else if (!termDt) unlocked = true;
      else unlocked = isPastOrToday;

      rows.push({
        week: w,
        open_date: openDate,
        due_date: dueDate,
        is_exam_week: examSet.has(w),
        override,
        unlocked,
        is_current: false,
        is_past: !!(openDate && todayIso && openDate < todayIso),
        is_future: isFuture
      });
    }

    if (termDt) {
      let currentIdx = -1;
      for (let i = 0; i < rows.length; i++) {
        if (rows[i].open_date && todayIso && rows[i].open_date <= todayIso) currentIdx = i;
      }
      if (currentIdx >= 0) rows[currentIdx].is_current = true;
    }
    return rows;
  }

  async function resolveCourseClassesForTeacher(explicitClassId) {
    const courseId = getActiveCourseId();
    const courseShort = getCourseShortTitle(courseId);
    const courseTitle = getCourseTitle(courseId);
    if (!globalThis.PQCloud || typeof PQCloud.teacherGetClassOverview !== "function") {
      throw new Error("Class overview RPC is not available yet.");
    }
    const ov = await PQCloud.teacherGetClassOverview();
    if (!ov || ov.ok === false) {
      throw new Error((ov && ov.error) || "Could not load classes.");
    }
    const allClasses = Array.isArray(ov.classes) ? ov.classes : [];
    for (const c of allClasses) {
      const slug = normalizeCourseSlug(c.course_id || c.course_key);
      const cid = c.class_id || c.id;
      if (slug && cid) cachedClassIdByCourse.set(slug, cid);
    }
    const courseClasses = allClasses.filter((c) => {
      if (c.active === false) return false;
      return normalizeCourseSlug(c.course_id || c.course_key) === courseId;
    });
    const wantedId = explicitClassId || selectedClassIdByCourse.get(courseId) || null;
    let selectedClass = courseClasses.find((c) => (c.class_id || c.id) === wantedId) || courseClasses[0] || null;
    if (selectedClass) {
      const sid = selectedClass.class_id || selectedClass.id;
      selectedClassIdByCourse.set(courseId, sid);
      cachedClassIdByCourse.set(courseId, sid);
    }
    return {
      courseId,
      courseShort,
      courseTitle,
      classes: courseClasses,
      selectedClass
    };
  }

  function renderClassPickerHeader({ eyebrow, title, subtitle, classes, selectedClass, courseShort, onSelectClass, actions }) {
    const controls = [];
    if (classes.length > 1) {
      const sel = el("select", {
        class: "input",
        "aria-label": "Select class for " + courseShort,
        onchange: () => {
          if (typeof onSelectClass === "function") onSelectClass(sel.value);
        }
      }, ...classes.map((c) => {
        const cid = c.class_id || c.id;
        const label = (c.display_name || courseShort) + (c.academic_year ? " (" + c.academic_year + ")" : "");
        return el("option", { value: cid, selected: selectedClass && (selectedClass.class_id || selectedClass.id) === cid }, label);
      }));
      controls.push(sel);
    } else if (selectedClass) {
      const clsLabel = (selectedClass.display_name || courseShort) +
        (selectedClass.academic_year ? " · " + selectedClass.academic_year : "");
      controls.push(el("span", { class: "pill blue" }, clsLabel));
    }
    if (Array.isArray(actions)) {
      for (const act of actions) {
        if (act) controls.push(act);
      }
    }
    return el("div", { class: "card pq-class-picker-bar" },
      el("div", { class: "grow", style: { minWidth: "200px" } },
        el("div", { class: "eyebrow" }, eyebrow),
        el("h2", null, title),
        subtitle ? el("div", { class: "small dim" }, subtitle) : null
      ),
      el("div", { class: "pq-class-picker-controls" }, ...controls)
    );
  }

  function formatStatusPill(student) {
    const behind = Math.max(0, Number(student && student.behind_weeks) || 0);
    const raw = student && typeof student.status_label === "string" ? student.status_label.trim() : "";
    const label = raw || (behind >= 1 ? ("Behind by " + behind + (behind === 1 ? " week" : " weeks")) : "On track");
    const lower = label.toLowerCase();
    const cls = lower.includes("behind")
      ? "pill bad"
      : lower.includes("catch")
        ? "pill warn"
        : "pill ok";
    return el("span", { class: cls }, label);
  }

  function isCheckpointMissing(cp) {
    if (!cp || typeof cp !== "object") return false;
    if (cp.excused === true) return false;
    const status = String(cp.status || "").toLowerCase();
    const attempts = Number(cp.attempt_count) || 0;
    return (cp.is_missing === true || status === "missing") && attempts === 0;
  }

  function formatCsvCheckpointCell(cp) {
    if (!cp || typeof cp !== "object") return "";
    if (cp.excused === true) return "EXCUSED";
    if (isCheckpointMissing(cp)) return "MISSING";
    if (cp.effective_score !== null && cp.effective_score !== undefined && Number.isFinite(Number(cp.effective_score))) {
      const num = formatCleanNumber(cp.effective_score);
      return cp.is_late ? num + " (late)" : num;
    }
    if (cp.is_missing === true || String(cp.status || "").toLowerCase() === "missing") {
      return "MISSING";
    }
    return "";
  }

  function buildPacingGradesCsvPayload(gridData) {
    const totalWeeks = Math.max(
      1,
      Number(gridData && gridData.calendar && gridData.calendar.total_weeks) ||
        (Array.isArray(gridData && gridData.schedule) && gridData.schedule.length) ||
        getCourseWeekCount() ||
        14
    );
    const students = Array.isArray(gridData && gridData.students) ? gridData.students : [];
    const header = ["student_no", "full_name", "status"];
    for (let w = 1; w <= totalWeeks; w++) header.push("W" + w + "_core");
    for (let w = 1; w <= totalWeeks; w++) header.push("W" + w + "_checkpoint");
    header.push("checkpoint_grade_pct", "weighted_grade_pts");

    const rows = students.map((s) => {
      const behind = Math.max(0, Number(s && s.behind_weeks) || 0);
      const status = (s && typeof s.status_label === "string" && s.status_label.trim())
        ? s.status_label.trim()
        : (behind >= 1 ? ("Behind by " + behind + (behind === 1 ? " week" : " weeks")) : "On track");
      const coreMap = (s && s.progress_core_by_week && typeof s.progress_core_by_week === "object")
        ? s.progress_core_by_week
        : {};
      const cpMap = (s && s.checkpoints_by_week && typeof s.checkpoints_by_week === "object")
        ? s.checkpoints_by_week
        : {};
      const grade = (s && s.grade && typeof s.grade === "object") ? s.grade : {};

      const row = [s.student_no || "", s.full_name || "", status];
      for (let w = 1; w <= totalWeeks; w++) {
        const c = coreMap[String(w)] || coreMap[w] || null;
        const done = c && Number.isFinite(Number(c.done)) ? Number(c.done) : 0;
        const total = c && Number.isFinite(Number(c.total)) ? Number(c.total) : 0;
        row.push(done + "/" + total);
      }
      for (let w = 1; w <= totalWeeks; w++) {
        const cp = cpMap[String(w)] || cpMap[w] || null;
        row.push(formatCsvCheckpointCell(cp));
      }
      const gradePct = grade.checkpoint_avg != null ? formatCleanNumber(grade.checkpoint_avg) : "";
      const weightedRaw = grade.weighted_grade !== undefined && grade.weighted_grade !== null
        ? grade.weighted_grade
        : grade.weighted_score;
      const weightedPts = weightedRaw != null ? formatCleanNumber(weightedRaw) : "";
      row.push(gradePct, weightedPts);
      return row;
    });

    return { header, rows };
  }

  // ------------------------------------------------------------------
  // 10A. Teacher Mode: Course Calendar & Checkpoint Grading Policy
  // ------------------------------------------------------------------
  function renderCalendarPolicy(container, opts = {}) {
    ensureRoleHook();
    ensurePacingStyles();
    if (!container || !(container instanceof Node)) {
      return Object.freeze({ el: null, refresh: () => Promise.resolve(), destroy: () => {} });
    }
    if (!isVerifiedTeacher()) {
      const denied = el("div", { class: "note bad" }, "Teacher access required to manage course calendar and grading policy.");
      container.replaceChildren(denied);
      return Object.freeze({
        el: denied,
        refresh: () => Promise.resolve(),
        destroy() { if (denied.parentNode) denied.remove(); }
      });
    }

    let destroyed = false;
    let loadSeq = 0;
    let activeClasses = [];
    let selectedClass = null;
    let serverSchedule = [];
    let draftCalendar = normalizeCalendarDraft(null, getCourseWeekCount() || 14);
    let draftPolicy = normalizePolicyDraft(null);
    let calendarDirty = false;
    let savingCalendar = false;
    let savingPolicy = false;

    const initialClassId = typeof opts === "string"
      ? opts
      : (opts && typeof opts === "object" && opts.classId ? opts.classId : null);

    const root = el("section", {
      class: "pq-teacher-calpol",
      "aria-label": "Course calendar and checkpoint grading policy"
    });
    const headerHost = el("div");
    const statusBox = el("div", { class: "small hide", role: "status", "aria-live": "polite" });
    const bodyHost = el("div", { class: "stack", style: { gap: "14px" } });

    root.append(headerHost, statusBox, bodyHost);
    container.replaceChildren(root);

    function setMsg(text, tone = "info") {
      if (!text) {
        statusBox.className = "small hide";
        statusBox.textContent = "";
        return;
      }
      const cls = tone === "error" ? "note bad" : tone === "ok" ? "note ok" : tone === "warn" ? "note warn" : "note";
      statusBox.className = cls + " small";
      statusBox.textContent = text;
    }

    function paintHeader() {
      const courseShort = getCourseShortTitle();
      const refreshBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => loadAll(selectedClass ? (selectedClass.class_id || selectedClass.id) : initialClassId)
      }, "Refresh");
      headerHost.replaceChildren(
        renderClassPickerHeader({
          eyebrow: courseShort + " · Calendar & Policy",
          title: "Course Calendar & Checkpoint Policy",
          subtitle: "Set weekly open dates, holidays, exam weeks, and server grading rules per class.",
          classes: activeClasses,
          selectedClass,
          courseShort,
          onSelectClass: (nextId) => {
            const found = activeClasses.find((c) => (c.class_id || c.id) === nextId);
            if (!found) return;
            selectedClass = found;
            selectedClassIdByCourse.set(getActiveCourseId(), nextId);
            loadClassData(nextId);
          },
          actions: [refreshBtn]
        })
      );
    }

    function paintForms() {
      if (destroyed) return;
      if (!selectedClass) {
        const courseShort = getCourseShortTitle();
        bodyHost.replaceChildren(
          el("div", { class: "note warn" }, "No class is set up for " + courseShort + " yet. Create a class in the Class Access tab first.")
        );
        return;
      }

      const classId = selectedClass.class_id || selectedClass.id;
      const weekMeta = getWeekMetaMap();
      const totalWeeks = draftCalendar.total_weeks;
      const scheduleRows = calendarDirty
        ? computeCalendarPreviewSchedule(draftCalendar)
        : (Array.isArray(serverSchedule) && serverSchedule.length
            ? serverSchedule
            : computeCalendarPreviewSchedule(draftCalendar));

      // --- Card 1: Course Calendar ---
      const termInput = el("input", {
        type: "date",
        class: "input",
        value: draftCalendar.term_start || "",
        "aria-label": "Term start date",
        "data-cal-field": "term_start",
        onchange: () => {
          draftCalendar.term_start = termInput.value || "";
          calendarDirty = true;
          paintForms();
        }
      });
      const clearTermBtn = draftCalendar.term_start
        ? el("button", {
            type: "button",
            class: "btn plain sm",
            onclick: () => {
              draftCalendar.term_start = "";
              calendarDirty = true;
              paintForms();
            }
          }, "Clear")
        : null;

      const dayChecks = el("div", { class: "pq-check-chips", role: "group", "aria-label": "Class days" },
        ...ISO_WEEKDAYS.map((d) => {
          const checked = draftCalendar.class_days.includes(d.iso);
          const box = el("input", {
            type: "checkbox",
            checked,
            "data-iso-day": String(d.iso),
            onchange: () => {
              const set = new Set(draftCalendar.class_days);
              if (box.checked) set.add(d.iso);
              else set.delete(d.iso);
              if (set.size === 0) {
                box.checked = true;
                setMsg("Select at least one class day.", "warn");
                return;
              }
              draftCalendar.class_days = [...set].sort((a, b) => a - b);
              calendarDirty = true;
              paintForms();
            }
          });
          return el("label", { class: "pq-check-chip" }, box, d.label);
        })
      );

      const holidayInput = el("input", {
        type: "date",
        class: "input",
        "aria-label": "Holiday date",
        "data-cal-field": "holiday_input"
      });
      const addHolidayBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        "data-action": "add-holiday",
        onclick: () => {
          const val = (holidayInput.value || "").trim();
          if (!parseIsoDateUtc(val)) {
            setMsg("Pick a valid holiday date first.", "warn");
            return;
          }
          if (!draftCalendar.holidays.includes(val)) {
            draftCalendar.holidays = [...draftCalendar.holidays, val].sort();
            calendarDirty = true;
            setMsg("");
            paintForms();
          } else {
            setMsg("Holiday " + val + " is already in the list.", "info");
          }
        }
      }, "Add holiday");

      const holidayPills = el("div", { class: "pq-holiday-pills", "aria-label": "Configured holidays" },
        ...(draftCalendar.holidays.length
          ? draftCalendar.holidays.map((hDate) =>
              el("span", { class: "pq-holiday-pill", "data-holiday": hDate },
                hDate,
                el("button", {
                  type: "button",
                  "aria-label": "Remove holiday " + hDate,
                  title: "Remove " + hDate,
                  onclick: () => {
                    draftCalendar.holidays = draftCalendar.holidays.filter((x) => x !== hDate);
                    calendarDirty = true;
                    paintForms();
                  }
                }, "×")
              )
            )
          : [el("span", { class: "small dim" }, "No holidays added.")])
      );

      const examWeekChecks = el("div", { class: "pq-check-chips", role: "group", "aria-label": "Exam weeks" },
        ...Array.from({ length: totalWeeks }, (_, idx) => {
          const w = idx + 1;
          const checked = draftCalendar.exam_weeks.includes(w);
          const box = el("input", {
            type: "checkbox",
            checked,
            "data-exam-week": String(w),
            onchange: () => {
              const set = new Set(draftCalendar.exam_weeks);
              if (box.checked) set.add(w);
              else set.delete(w);
              draftCalendar.exam_weeks = [...set].sort((a, b) => a - b);
              calendarDirty = true;
              paintForms();
            }
          });
          return el("label", { class: "pq-check-chip" }, box, "W" + w);
        })
      );

      const openAllBox = el("input", {
        type: "checkbox",
        checked: !!draftCalendar.open_all_weeks,
        "data-cal-field": "open_all_weeks",
        onchange: () => {
          draftCalendar.open_all_weeks = openAllBox.checked;
          calendarDirty = true;
          paintForms();
        }
      });

      const scheduleTableRows = scheduleRows.map((row) => {
        const w = Number(row.week);
        const meta = weekMeta.get(w);
        const ovVal = draftCalendar.week_overrides[String(w)] || "";

        const statusBadges = [];
        if (row.is_exam_week) {
          statusBadges.push(el("span", { class: "pill warn" }, "Exam week"));
        }
        statusBadges.push(
          row.unlocked
            ? el("span", { class: "pill ok" }, "Unlocked")
            : el("span", { class: "pill" }, "Locked")
        );
        if (row.is_current) {
          statusBadges.push(el("span", { class: "pill blue" }, "Current"));
        }

        const ovSelect = el("select", {
          class: "input",
          "aria-label": "Week " + w + " override",
          "data-week-override": String(w),
          onchange: () => {
            const val = ovSelect.value;
            if (val === "open" || val === "locked") {
              draftCalendar.week_overrides[String(w)] = val;
            } else {
              delete draftCalendar.week_overrides[String(w)];
            }
            calendarDirty = true;
            paintForms();
          }
        },
          el("option", { value: "", selected: ovVal === "" }, "Default"),
          el("option", { value: "open", selected: ovVal === "open" }, "Open early"),
          el("option", { value: "locked", selected: ovVal === "locked" }, "Keep locked")
        );

        return el("tr", { "data-schedule-week": String(w) },
          el("td", null,
            el("strong", null, "W" + w),
            meta && meta.shortTitle ? el("div", { class: "small dim" }, meta.shortTitle) : null
          ),
          el("td", { class: "mono small" }, row.open_date || "—"),
          el("td", { class: "mono small" }, row.due_date || "—"),
          el("td", null, el("div", { class: "row", style: { flexWrap: "wrap", gap: "4px" } }, ...statusBadges)),
          el("td", null, ovSelect)
        );
      });

      const saveCalBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        disabled: savingCalendar,
        "data-action": "save-calendar",
        onclick: async () => {
          if (savingCalendar) return;
          if (!globalThis.PQCloud || typeof PQCloud.teacherSetClassCalendar !== "function") {
            setMsg("Save calendar RPC is not available yet.", "error");
            return;
          }
          if (!draftCalendar.class_days.length) {
            setMsg("Select at least one class day before saving.", "error");
            return;
          }
          savingCalendar = true;
          paintForms();
          setMsg("Saving course calendar…", "info");
          try {
            const cleanOverrides = {};
            for (const [k, v] of Object.entries(draftCalendar.week_overrides || {})) {
              if (v === "open" || v === "locked") cleanOverrides[String(k)] = v;
            }
            const payload = {
              term_start: draftCalendar.term_start || null,
              class_days: draftCalendar.class_days.slice().sort((a, b) => a - b),
              holidays: draftCalendar.holidays.slice().sort(),
              exam_weeks: draftCalendar.exam_weeks.slice().sort((a, b) => a - b),
              week_overrides: cleanOverrides,
              open_all_weeks: !!draftCalendar.open_all_weeks,
              total_weeks: totalWeeks,
              timezone: draftCalendar.timezone || "Europe/Istanbul"
            };
            const res = await PQCloud.teacherSetClassCalendar(classId, payload);
            if (destroyed) return;
            if (!res || res.ok === false) {
              throw new Error((res && res.error) || "Could not save course calendar.");
            }
            draftCalendar = normalizeCalendarDraft(res.calendar || payload, totalWeeks);
            serverSchedule = Array.isArray(res.schedule) ? res.schedule : [];
            calendarDirty = false;
            const n = Number(res.recomputed_students);
            setMsg(
              "Calendar saved." + (Number.isFinite(n) ? " Updated schedule for " + n + " student" + (n === 1 ? "" : "s") + "." : ""),
              "ok"
            );
          } catch (e) {
            if (!destroyed) setMsg((e && e.message) || "Failed to save calendar.", "error");
          } finally {
            savingCalendar = false;
            if (!destroyed) paintForms();
          }
        }
      }, savingCalendar ? "Saving…" : "Save Calendar");

      const calendarCard = el("section", { class: "card stack pq-teacher-calendar-card", style: { gap: "12px" } },
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          el("div", { class: "grow" },
            el("div", { class: "eyebrow" }, "Course Calendar"),
            el("h3", null, "Weekly Open Dates, Holidays & Overrides")
          ),
          calendarDirty ? el("span", { class: "pill warn" }, "Unsaved changes") : null,
          saveCalBtn
        ),
        el("div", { class: "pq-cal-form-grid" },
          el("div", { class: "field" },
            el("label", { class: "small", style: { fontWeight: "700" } }, "Term start date"),
            el("div", { class: "row", style: { gap: "6px" } }, termInput, clearTermBtn),
            el("div", { class: "small dim" }, "Week 1 opens on the first class day on or after this date.")
          ),
          el("div", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Class days"),
            dayChecks,
            el("div", { class: "small dim" }, "Checkpoint due date is set to the next class day.")
          )
        ),
        el("div", { class: "field", style: { display: "flex", flexDirection: "column", gap: "6px" } },
          el("span", { class: "small", style: { fontWeight: "700" } }, "Holidays"),
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
            holidayInput,
            addHolidayBtn
          ),
          holidayPills
        ),
        el("div", { class: "field", style: { display: "flex", flexDirection: "column", gap: "6px" } },
          el("span", { class: "small", style: { fontWeight: "700" } }, "Exam weeks"),
          examWeekChecks
        ),
        el("label", { class: "pq-toggle-row" },
          openAllBox,
          el("div", { class: "stack", style: { gap: "2px" } },
            el("strong", null, "Open all weeks"),
            el("span", { class: "small dim" }, "Unlock all weeks immediately (for example, before an exam).")
          )
        ),
        el("div", { class: "scroll-x" },
          el("table", { class: "pq-cal-table" },
            el("thead", null,
              el("tr", null,
                el("th", null, "Week"),
                el("th", null, "Open Date"),
                el("th", null, "Checkpoint Due"),
                el("th", null, "Status"),
                el("th", null, "Override")
              )
            ),
            el("tbody", null, ...scheduleTableRows)
          )
        )
      );

      // --- Card 2: Checkpoint Grading Policy ---
      const weightInput = el("input", {
        type: "number",
        class: "input",
        min: "0",
        max: "100",
        step: "1",
        value: String(draftPolicy.grade_weight_pct),
        "aria-label": "Checkpoint weight in course grade (%)",
        "data-policy-field": "grade_weight_pct",
        oninput: () => { draftPolicy.grade_weight_pct = Number(weightInput.value); }
      });
      const lateInput = el("input", {
        type: "number",
        class: "input",
        min: "0",
        max: "100",
        step: "1",
        value: String(draftPolicy.late_penalty_pct),
        "aria-label": "Late penalty (% off)",
        "data-policy-field": "late_penalty_pct",
        oninput: () => { draftPolicy.late_penalty_pct = Number(lateInput.value); }
      });
      const dropInput = el("input", {
        type: "number",
        class: "input",
        min: "0",
        max: "5",
        step: "1",
        value: String(draftPolicy.drop_lowest),
        "aria-label": "Drop lowest scores",
        "data-policy-field": "drop_lowest",
        oninput: () => { draftPolicy.drop_lowest = Number(dropInput.value); }
      });
      const attemptsInput = el("input", {
        type: "number",
        class: "input",
        min: "1",
        max: "10",
        step: "1",
        value: String(draftPolicy.max_attempts),
        "aria-label": "Attempts allowed",
        "data-policy-field": "max_attempts",
        oninput: () => { draftPolicy.max_attempts = Number(attemptsInput.value); }
      });
      const retryBox = el("input", {
        type: "checkbox",
        checked: !!draftPolicy.retry_new_variant,
        "data-policy-field": "retry_new_variant",
        onchange: () => { draftPolicy.retry_new_variant = retryBox.checked; }
      });

      const savePolicyBtn = el("button", {
        type: "submit",
        class: "btn blue sm",
        disabled: savingPolicy,
        "data-action": "save-policy"
      }, savingPolicy ? "Saving…" : "Save Policy");

      const policyCard = el("form", {
        class: "card stack pq-teacher-policy-card",
        style: { gap: "12px" },
        onsubmit: async (ev) => {
          ev.preventDefault();
          if (savingPolicy) return;
          if (!globalThis.PQCloud || typeof PQCloud.teacherSetCheckpointPolicy !== "function") {
            setMsg("Save policy RPC is not available yet.", "error");
            return;
          }
          const weight = Number(weightInput.value);
          const late = Number(lateInput.value);
          const drop = Number(dropInput.value);
          const attempts = Number(attemptsInput.value);
          if (!Number.isFinite(weight) || weight < 0 || weight > 100) {
            setMsg("Checkpoint weight must be between 0 and 100.", "error");
            return;
          }
          if (!Number.isFinite(late) || late < 0 || late > 100) {
            setMsg("Late penalty must be between 0 and 100.", "error");
            return;
          }
          if (!Number.isInteger(drop) || drop < 0 || drop > 5) {
            setMsg("Drop lowest scores must be a whole number from 0 to 5.", "error");
            return;
          }
          if (!Number.isInteger(attempts) || attempts < 1 || attempts > 10) {
            setMsg("Attempts allowed must be a whole number from 1 to 10.", "error");
            return;
          }
          savingPolicy = true;
          paintForms();
          setMsg("Saving checkpoint policy and recalculating grades on the server…", "info");
          try {
            const payload = {
              grade_weight_pct: weight,
              late_penalty_pct: late,
              drop_lowest: drop,
              max_attempts: attempts,
              retry_new_variant: !!retryBox.checked
            };
            const res = await PQCloud.teacherSetCheckpointPolicy(classId, payload);
            if (destroyed) return;
            if (!res || res.ok === false) {
              throw new Error((res && res.error) || "Could not save checkpoint policy.");
            }
            draftPolicy = normalizePolicyDraft(res.policy || payload);
            const n = Number(res.recomputed_students);
            setMsg(
              "Checkpoint policy saved." + (Number.isFinite(n) ? " Server recalculated grades for " + n + " student" + (n === 1 ? "" : "s") + "." : ""),
              "ok"
            );
          } catch (e) {
            if (!destroyed) setMsg((e && e.message) || "Failed to save checkpoint policy.", "error");
          } finally {
            savingPolicy = false;
            if (!destroyed) paintForms();
          }
        }
      },
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          el("div", { class: "grow" },
            el("div", { class: "eyebrow" }, "Checkpoint Grading Policy"),
            el("h3", null, "Weights, Late Penalty & Retries")
          ),
          savePolicyBtn
        ),
        el("div", { class: "pq-cal-form-grid" },
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Checkpoint weight in course grade (%)"),
            weightInput,
            el("span", { class: "small dim" }, "0 to 100")
          ),
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Late penalty (% off)"),
            lateInput,
            el("span", { class: "small dim" }, "0 means no penalty")
          ),
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Drop lowest scores"),
            dropInput,
            el("span", { class: "small dim" }, "0 to 5 lowest non-excused scores dropped")
          ),
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Attempts allowed"),
            attemptsInput,
            el("span", { class: "small dim" }, "Default is 2")
          )
        ),
        el("label", { class: "pq-toggle-row" },
          retryBox,
          el("div", { class: "stack", style: { gap: "2px" } },
            el("strong", null, "Give a new randomised variant on retry"),
            el("span", { class: "small dim" }, "Each retry selects a different question variant on the server.")
          )
        ),
        el("div", { class: "small dim" }, "All checkpoint grades are calculated on the server. Saving recalculates grades for this class.")
      );

      bodyHost.replaceChildren(calendarCard, policyCard);
    }

    async function loadClassData(classId) {
      if (destroyed) return;
      if (!globalThis.PQCloud || typeof PQCloud.teacherGetClassPacingGrid !== "function") {
        bodyHost.replaceChildren(el("div", { class: "note warn" }, "Calendar and policy RPC client is not available yet."));
        return;
      }
      const reqId = ++loadSeq;
      bodyHost.replaceChildren(el("div", { class: "small dim", role: "status" }, "Loading class calendar and policy…"));
      try {
        const res = await PQCloud.teacherGetClassPacingGrid(classId);
        if (destroyed || reqId !== loadSeq) return;
        if (!res || res.ok === false) {
          throw new Error((res && res.error) || "Could not load class calendar and policy.");
        }
        draftCalendar = normalizeCalendarDraft(res.calendar, getCourseWeekCount() || 14);
        serverSchedule = Array.isArray(res.schedule) ? res.schedule : [];
        draftPolicy = normalizePolicyDraft(res.policy);
        calendarDirty = false;
        paintHeader();
        paintForms();
      } catch (e) {
        if (destroyed || reqId !== loadSeq) return;
        bodyHost.replaceChildren(el("div", { class: "note bad" }, "Calendar error: " + ((e && e.message) || e)));
      }
    }

    async function loadAll(preferredClassId) {
      if (destroyed) return;
      if (!isVerifiedTeacher()) {
        bodyHost.replaceChildren(el("div", { class: "note bad" }, "Teacher session ended."));
        return;
      }
      const reqId = ++loadSeq;
      bodyHost.replaceChildren(el("div", { class: "small dim", role: "status" }, "Loading classes…"));
      try {
        const ctx = await resolveCourseClassesForTeacher(preferredClassId || initialClassId);
        if (destroyed || reqId !== loadSeq) return;
        activeClasses = ctx.classes;
        selectedClass = ctx.selectedClass;
        paintHeader();
        if (!selectedClass) {
          paintForms();
          return;
        }
        await loadClassData(selectedClass.class_id || selectedClass.id);
      } catch (e) {
        if (destroyed || reqId !== loadSeq) return;
        bodyHost.replaceChildren(el("div", { class: "note bad" }, "Could not load classes: " + ((e && e.message) || e)));
      }
    }

    loadAll(initialClassId);

    return Object.freeze({
      el: root,
      refresh: () => loadAll(selectedClass ? (selectedClass.class_id || selectedClass.id) : initialClassId),
      destroy() {
        destroyed = true;
        if (root.parentNode) root.remove();
      }
    });
  }

  // ------------------------------------------------------------------
  // 10B. Teacher Mode: Pacing & Grades Dashboard + CSV Export
  // ------------------------------------------------------------------
  function renderPacingGrades(container, opts = {}) {
    ensureRoleHook();
    ensurePacingStyles();
    if (!container || !(container instanceof Node)) {
      return Object.freeze({ el: null, refresh: () => Promise.resolve(), destroy: () => {} });
    }
    if (!isVerifiedTeacher()) {
      const denied = el("div", { class: "note bad" }, "Teacher access required to view pacing and checkpoint grades.");
      container.replaceChildren(denied);
      return Object.freeze({
        el: denied,
        refresh: () => Promise.resolve(),
        destroy() { if (denied.parentNode) denied.remove(); }
      });
    }

    let destroyed = false;
    let loadSeq = 0;
    let activeClasses = [];
    let selectedClass = null;
    let gridData = null;
    let filterText = "";
    let filterStatus = "all";
    const busyExcuseKeys = new Set();

    const initialClassId = typeof opts === "string"
      ? opts
      : (opts && typeof opts === "object" && opts.classId ? opts.classId : null);

    const root = el("section", {
      class: "pq-teacher-pacing",
      "aria-label": "Class pacing and checkpoint grades dashboard"
    });
    const headerHost = el("div");
    const statusBox = el("div", { class: "small hide", role: "status", "aria-live": "polite" });
    const bodyHost = el("div", { class: "stack", style: { gap: "14px" } });

    root.append(headerHost, statusBox, bodyHost);
    container.replaceChildren(root);

    function setMsg(text, tone = "info") {
      if (!text) {
        statusBox.className = "small hide";
        statusBox.textContent = "";
        return;
      }
      const cls = tone === "error" ? "note bad" : tone === "ok" ? "note ok" : tone === "warn" ? "note warn" : "note";
      statusBox.className = cls + " small";
      statusBox.textContent = text;
    }

    function exportPacingCsv() {
      if (!gridData) {
        setMsg("Load class pacing data before downloading CSV.", "warn");
        return;
      }
      const courseSlug = normalizeCourseSlug(
        (gridData && gridData.course_id) || (selectedClass && selectedClass.course_id) || getActiveCourseId()
      ) || getActiveCourseId();
      const { header, rows } = buildPacingGradesCsvPayload(gridData);
      downloadCsv(courseSlug + "-pacing-grades.csv", header, rows);
      setMsg("Downloaded " + courseSlug + "-pacing-grades.csv (" + rows.length + " student" + (rows.length === 1 ? "" : "s") + ").", "ok");
    }

    function paintHeader() {
      const courseShort = getCourseShortTitle();
      const csvBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        disabled: !gridData,
        "data-action": "download-pacing-csv",
        onclick: exportPacingCsv
      }, "Download Pacing & Grades CSV");
      const refreshBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => loadAll(selectedClass ? (selectedClass.class_id || selectedClass.id) : initialClassId)
      }, "Refresh");

      headerHost.replaceChildren(
        renderClassPickerHeader({
          eyebrow: courseShort + " · Pacing & Grades",
          title: "Pacing & Checkpoint Grades",
          subtitle: "Server-calculated checkpoint grades, weekly CORE progress, excuses, and diagnostics.",
          classes: activeClasses,
          selectedClass,
          courseShort,
          onSelectClass: (nextId) => {
            const found = activeClasses.find((c) => (c.class_id || c.id) === nextId);
            if (!found) return;
            selectedClass = found;
            selectedClassIdByCourse.set(getActiveCourseId(), nextId);
            loadGrid(nextId);
          },
          actions: [csvBtn, refreshBtn]
        })
      );
    }

    async function toggleExcuse(student, weekNum, nextExcused) {
      if (!selectedClass || !student) return;
      const classId = selectedClass.class_id || selectedClass.id;
      const key = student.student_id + ":" + weekNum;
      if (busyExcuseKeys.has(key)) return;
      if (!globalThis.PQCloud || typeof PQCloud.teacherSetCheckpointExcused !== "function") {
        setMsg("Excuse RPC is not available yet.", "error");
        return;
      }

      busyExcuseKeys.add(key);
      paintDashboard();
      setMsg((nextExcused ? "Excusing " : "Removing excuse for ") + (student.full_name || student.student_no) + " (W" + weekNum + ")…", "info");
      try {
        const res = await PQCloud.teacherSetCheckpointExcused(classId, student.student_id, weekNum, nextExcused, null);
        if (destroyed) return;
        if (!res || res.ok === false) {
          throw new Error((res && res.error) || "Could not update excuse.");
        }
        // Apply immediate server response, then reload full grid so server KPIs update too
        if (gridData && Array.isArray(gridData.students)) {
          const target = gridData.students.find((s) => s.student_id === student.student_id);
          if (target) {
            if (!target.checkpoints_by_week || typeof target.checkpoints_by_week !== "object") {
              target.checkpoints_by_week = {};
            }
            if (res.checkpoint) target.checkpoints_by_week[String(weekNum)] = res.checkpoint;
            if (res.grade) target.grade = res.grade;
          }
        }
        setMsg(
          (nextExcused ? "Excused " : "Unexcused ") + (student.full_name || student.student_no) + " for W" + weekNum + ". Grade recalculated on server.",
          "ok"
        );
        await loadGrid(classId, { keepStatus: true, silent: true });
      } catch (e) {
        if (!destroyed) setMsg((e && e.message) || "Could not update excuse.", "error");
      } finally {
        busyExcuseKeys.delete(key);
        if (!destroyed) paintDashboard();
      }
    }

    function matchesStudentFilter(student) {
      const behind = Math.max(0, Number(student && student.behind_weeks) || 0);
      const lbl = String((student && student.status_label) || "").toLowerCase();
      if (filterStatus === "behind" && !(behind >= 1 || lbl.includes("behind"))) return false;
      if (filterStatus === "catching_up" && !lbl.includes("catch")) return false;
      if (filterStatus === "on_track" && (behind >= 1 || lbl.includes("behind") || lbl.includes("catch"))) return false;
      if (filterText) {
        const q = filterText.toLowerCase();
        const hay = ((student.student_no || "") + " " + (student.full_name || "")).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }

    function paintDashboard() {
      if (destroyed) return;
      paintHeader();
      if (!selectedClass) {
        const courseShort = getCourseShortTitle();
        bodyHost.replaceChildren(
          el("div", { class: "note warn" }, "No class is set up for " + courseShort + " yet. Create a class in the Class Access tab first.")
        );
        return;
      }
      if (!gridData) return;

      const summary = (gridData.summary && typeof gridData.summary === "object") ? gridData.summary : {};
      const students = Array.isArray(gridData.students) ? gridData.students : [];
      const schedule = Array.isArray(gridData.schedule) ? gridData.schedule : [];
      const scheduleByWeek = new Map(schedule.map((r) => [Number(r.week), r]));
      const totalWeeks = Math.max(
        1,
        Number(gridData.calendar && gridData.calendar.total_weeks) || schedule.length || getCourseWeekCount() || 14
      );
      const currentWeek = gridData.current_week != null ? Number(gridData.current_week) : null;
      const openWeekText = currentWeek
        ? "W" + currentWeek
        : (gridData.calendar && gridData.calendar.open_all_weeks)
          ? "All open"
          : (gridData.has_calendar ? "Not started" : "Open");

      // 1. Summary KPIs (strictly server-supplied values)
      const kpiGrid = el("div", { class: "pq-pacing-kpis" },
        el("div", { class: "statbox" }, el("b", null, openWeekText), el("span", null, "Current open week")),
        el("div", { class: "statbox" }, el("b", null, String(Number(summary.on_track_count) || 0)), el("span", null, "On track")),
        el("div", { class: "statbox" }, el("b", null, String(Number(summary.catching_up_count) || 0)), el("span", null, "Catching up")),
        el("div", { class: "statbox" }, el("b", null, String(Number(summary.behind_count) || 0)), el("span", null, "Behind")),
        el("div", { class: "statbox" }, el("b", null, formatScorePct(summary.avg_checkpoint_grade)), el("span", null, "Avg checkpoint grade")),
        el("div", { class: "statbox" },
          el("b", null, String(Number(summary.missing_count) || 0) + " / " + String(Number(summary.excused_count) || 0)),
          el("span", null, "Missing / Excused")
        )
      );

      // 2. Student x Week Grid (tableHost updates independently so filter input keeps focus)
      const gridTableHost = el("div");
      const statusFilters = [
        ["all", "All (" + students.length + ")"],
        ["behind", "Behind"],
        ["catching_up", "Catching up"],
        ["on_track", "On track"]
      ];
      const filterButtons = [];

      const weekHeaders = [];
      for (let w = 1; w <= totalWeeks; w++) {
        const sc = scheduleByWeek.get(w);
        const sub = sc
          ? (sc.is_current ? "Now" : sc.is_exam_week ? "Exam" : (!sc.unlocked ? "Locked" : ""))
          : "";
        weekHeaders.push(
          el("th", { class: "pq-pacing-week-col", title: sc && sc.due_date ? ("Due " + sc.due_date) : ("Week " + w) },
            "W" + w,
            sub ? el("div", { class: "small dim", style: { fontSize: "10px", fontWeight: "600" } }, sub) : null
          )
        );
      }

      function renderGridTable() {
        const visibleStudents = students.filter(matchesStudentFilter);
        if (students.length === 0) {
          gridTableHost.replaceChildren(el("div", { class: "note small" }, "No students enrolled in this class yet."));
          return;
        }
        if (visibleStudents.length === 0) {
          gridTableHost.replaceChildren(el("div", { class: "note small" }, "No students match the current filter."));
          return;
        }

        const gridRows = visibleStudents.map((s) => {
          const coreMap = (s.progress_core_by_week && typeof s.progress_core_by_week === "object") ? s.progress_core_by_week : {};
          const cpMap = (s.checkpoints_by_week && typeof s.checkpoints_by_week === "object") ? s.checkpoints_by_week : {};
          const grade = (s.grade && typeof s.grade === "object") ? s.grade : {};
          const droppedWeeks = new Set(Array.isArray(grade.dropped_weeks) ? grade.dropped_weeks.map(Number) : []);

          const weekCells = [];
          for (let w = 1; w <= totalWeeks; w++) {
            const core = coreMap[String(w)] || coreMap[w] || null;
            const done = core && Number.isFinite(Number(core.done)) ? Number(core.done) : 0;
            const total = core && Number.isFinite(Number(core.total)) ? Number(core.total) : 0;
            const coreText = "CORE " + done + "/" + total;

            const cp = cpMap[String(w)] || cpMap[w] || null;
            const isExcused = !!(cp && cp.excused === true);
            const isLate = !!(cp && cp.is_late === true);
            const isMissing = isCheckpointMissing(cp) || !!(cp && !isExcused && (cp.is_missing === true || String(cp.status || "").toLowerCase() === "missing"));
            const isDropped = droppedWeeks.has(w);
            const scoreStr = (isExcused || isCheckpointMissing(cp))
              ? "—"
              : (cp && cp.effective_score != null ? formatScorePct(cp.effective_score) : "—");

            const flags = [];
            if (isExcused) flags.push(el("span", { class: "pill blue" }, "Excused"));
            if (isLate && !isExcused) flags.push(el("span", { class: "pill warn" }, "Late"));
            if (isMissing && !isExcused) flags.push(el("span", { class: "pill bad" }, "Missing"));
            if (isDropped && !isExcused) flags.push(el("span", { class: "pill" }, "Dropped"));

            const busyKey = s.student_id + ":" + w;
            const isBusy = busyExcuseKeys.has(busyKey);
            const excuseBtn = el("button", {
              type: "button",
              class: "btn plain sm pq-pacing-excuse-btn",
              disabled: isBusy,
              "data-excuse-student": String(s.student_id || ""),
              "data-excuse-week": String(w),
              "data-excused": String(isExcused),
              "aria-label": (isExcused ? "Unexcuse " : "Excuse ") + (s.full_name || s.student_no || "student") + " for Week " + w,
              onclick: () => toggleExcuse(s, w, !isExcused)
            }, isBusy ? "…" : (isExcused ? "Unexcuse" : "Excuse"));

            weekCells.push(
              el("td", { "data-student-id": String(s.student_id || ""), "data-week": String(w) },
                el("div", { class: "pq-pacing-cell" },
                  el("div", { class: "pq-pacing-cell-core" }, coreText),
                  el("div", { class: "pq-pacing-cell-cp" }, scoreStr),
                  flags.length ? el("div", { class: "pq-pacing-cell-flags" }, ...flags) : null,
                  excuseBtn
                )
              )
            );
          }

          const weightedRaw = grade.weighted_grade !== undefined && grade.weighted_grade !== null
            ? grade.weighted_grade
            : grade.weighted_score;
          const weightPct = grade.grade_weight_pct != null ? formatCleanNumber(grade.grade_weight_pct) : null;
          const ptsSub = weightedRaw != null
            ? formatCleanNumber(weightedRaw) + (weightPct ? " / " + weightPct : "") + " pts"
            : "";

          return el("tr", { "data-pacing-student": String(s.student_id || "") },
            el("td", { class: "pq-pacing-sticky-left" },
              el("div", { class: "mono small dim" }, s.student_no || "—"),
              el("strong", null, s.full_name || "Student"),
              el("div", { style: { marginTop: "3px" } }, formatStatusPill(s))
            ),
            ...weekCells,
            el("td", { class: "pq-pacing-sticky-right", "data-col": "checkpoint-grade" },
              el("strong", { class: "num", style: { fontSize: "14px" } }, formatScorePct(grade.checkpoint_avg)),
              ptsSub ? el("div", { class: "small dim mono", style: { fontSize: "11px" } }, ptsSub) : null
            )
          );
        });

        gridTableHost.replaceChildren(
          el("div", { class: "pq-pacing-grid-wrap" },
            el("table", { class: "pq-pacing-grid" },
              el("thead", null,
                el("tr", null,
                  el("th", { class: "pq-pacing-sticky-left" }, "Student"),
                  ...weekHeaders,
                  el("th", { class: "pq-pacing-sticky-right" }, "Checkpoint Grade (%)")
                )
              ),
              el("tbody", null, ...gridRows)
            )
          )
        );
      }

      const searchInput = el("input", {
        type: "search",
        class: "input",
        value: filterText,
        placeholder: "Filter students by name or number…",
        "aria-label": "Filter students",
        style: { maxWidth: "260px", minHeight: "34px" },
        oninput: () => {
          filterText = searchInput.value.trim();
          renderGridTable();
        }
      });

      const filterSeg = el("div", { class: "seg", role: "group", "aria-label": "Filter by pacing status" },
        ...statusFilters.map(([id, label]) => {
          const btn = el("button", {
            type: "button",
            class: filterStatus === id ? "on" : "",
            onclick: () => {
              filterStatus = id;
              filterButtons.forEach((b, idx) => {
                b.classList.toggle("on", statusFilters[idx][0] === filterStatus);
              });
              renderGridTable();
            }
          }, label);
          filterButtons.push(btn);
          return btn;
        })
      );

      renderGridTable();

      const gridCard = el("section", { class: "card stack pq-pacing-grid-card", style: { gap: "10px" } },
        el("div", { class: "pq-pacing-filter-bar" },
          el("div", null,
            el("div", { class: "eyebrow" }, "Student × Week Grid"),
            el("h3", null, "CORE Completion & Server Checkpoint Grades")
          ),
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
            searchInput,
            filterSeg
          )
        ),
        gridTableHost
      );

      // 3. Who Is Behind Panel
      const behindStudents = students
        .filter((s) => Math.max(0, Number(s && s.behind_weeks) || 0) >= 1)
        .sort((a, b) => (Number(b.behind_weeks) || 0) - (Number(a.behind_weeks) || 0));

      const behindPanel = el("section", { class: "card stack pq-pacing-behind-panel", style: { gap: "8px" } },
        el("div", { class: "row", style: { justifyContent: "space-between", alignItems: "center", gap: "8px" } },
          el("div", null,
            el("div", { class: "eyebrow" }, "Catch-Up Watch"),
            el("h3", null, "Who Is Behind")
          ),
          el("span", { class: behindStudents.length ? "pill bad" : "pill ok" }, String(behindStudents.length))
        ),
        behindStudents.length
          ? el("div", { class: "pq-pacing-panel-list" },
              ...behindStudents.map((s) => {
                const missed = Array.isArray(s.missed_core_weeks) ? s.missed_core_weeks : [];
                const coreMap = (s.progress_core_by_week && typeof s.progress_core_by_week === "object") ? s.progress_core_by_week : {};
                const missedText = missed.length
                  ? missed.map((w) => {
                      const c = coreMap[String(w)] || coreMap[w];
                      return c && c.total ? ("W" + w + " (" + (Number(c.done) || 0) + "/" + Number(c.total) + ")") : ("W" + w);
                    }).join(", ")
                  : "Earlier week CORE incomplete";
                return el("div", { class: "pq-pacing-panel-row" },
                  el("div", { class: "row", style: { justifyContent: "space-between", flexWrap: "wrap", gap: "6px" } },
                    el("span", null,
                      el("strong", null, s.full_name || "Student"),
                      s.student_no ? el("span", { class: "mono small dim", style: { marginLeft: "6px" } }, s.student_no) : null
                    ),
                    formatStatusPill(s)
                  ),
                  el("div", { class: "small dim" }, "Missed CORE: " + missedText)
                );
              })
            )
          : el("div", { class: "small dim" }, "No students are behind on earlier weeks' CORE.")
      );

      // 4. Most Common Mistakes This Week Panel
      const misMap = getMisconceptionMetaMap();
      const topMistakes = Array.isArray(gridData.top_misconceptions) ? gridData.top_misconceptions : [];
      const mistakesPanel = el("section", { class: "card stack pq-pacing-mistakes-panel", style: { gap: "8px" } },
        el("div", { class: "row", style: { justifyContent: "space-between", alignItems: "center", gap: "8px" } },
          el("div", null,
            el("div", { class: "eyebrow" }, currentWeek ? ("Week " + currentWeek + " Misconceptions") : "Current Week Misconceptions"),
            el("h3", null, "Most Common Mistakes This Week")
          ),
          el("span", { class: "pill" }, String(topMistakes.length))
        ),
        topMistakes.length
          ? el("div", { class: "pq-pacing-panel-list" },
              ...topMistakes.map((m, idx) => {
                const rawId = m.misconception || m.id || m.tag || "";
                const info = misMap.get(rawId) || { name: humanizeKey(rawId) || "Mistake", fix: "" };
                const hits = Number(m.count) || 0;
                const sc = Number(m.students_count) || 0;
                return el("div", { class: "pq-pacing-panel-row" },
                  el("div", { class: "row", style: { flexWrap: "wrap", gap: "6px", alignItems: "center" } },
                    el("span", { class: "pill warn" }, "#" + (idx + 1)),
                    el("strong", { class: "grow" }, info.name),
                    el("span", { class: "small mono dim" }, hits + "x" + (sc ? " · " + sc + " student" + (sc === 1 ? "" : "s") : ""))
                  ),
                  info.fix ? el("div", { class: "small dim" }, info.fix) : null
                );
              })
            )
          : el("div", { class: "small dim" }, "No common mistakes recorded for this week yet.")
      );

      // 5. Diagnostic Results per Skill Panel (ungraded placement only)
      const skillMap = getSkillMetaMap();
      const diagSummary = Array.isArray(gridData.diagnostic_skill_summary) ? gridData.diagnostic_skill_summary : [];
      const diagnosticPanel = el("section", { class: "card stack pq-pacing-diagnostic-panel", style: { gap: "8px" } },
        el("div", { class: "row", style: { justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" } },
          el("div", null,
            el("div", { class: "eyebrow" }, "Placement Diagnostic"),
            el("h3", null, "Diagnostic Results per Skill")
          ),
          el("span", { class: "pill" }, "Ungraded · Does not count in grade")
        ),
        diagSummary.length
          ? el("div", { class: "pq-pacing-panel-list" },
              ...diagSummary.map((d) => {
                const sk = skillMap.get(d.skill_id) || { name: humanizeKey(d.skill_id) || "Skill", group: "" };
                const avg = Number(d.avg_score);
                const frac = Number.isFinite(avg) ? Math.max(0, Math.min(1, avg / 100)) : 0;
                const weakN = Math.max(0, Number(d.weak_student_count) || 0);
                const testedN = Math.max(0, Number(d.students_tested) || 0);
                const barNode = (globalThis.PQ && typeof PQ.bar === "function")
                  ? PQ.bar(frac, weakN > 0 ? "warn" : "blue", sk.name + " average " + formatScorePct(avg))
                  : null;
                return el("div", { class: "pq-pacing-panel-row" },
                  el("div", { class: "row", style: { justifyContent: "space-between", flexWrap: "wrap", gap: "6px", alignItems: "center" } },
                    el("strong", null, sk.name),
                    el("div", { class: "row", style: { gap: "6px", alignItems: "center" } },
                      el("span", { class: "mono small" }, formatScorePct(avg)),
                      el("span", { class: weakN > 0 ? "pill warn" : "pill ok" }, weakN + " weak"),
                      el("span", { class: "small dim" }, testedN + " tested")
                    )
                  ),
                  barNode
                );
              })
            )
          : el("div", { class: "small dim" }, "No diagnostic results submitted for this class yet.")
      );

      // 6. Review Activity in Other Courses Panel
      const grantedReviewCourses = new Set();
      if (Array.isArray(gridData.review_courses)) {
        for (const c of gridData.review_courses) {
          if (c) grantedReviewCourses.add(String(c).toUpperCase());
        }
      }
      const reviewRows = students
        .map((s) => {
          const rev = (s.review_activity && typeof s.review_activity === "object") ? s.review_activity : {};
          const courses = Array.isArray(rev.courses) ? rev.courses.filter(Boolean) : [];
          for (const c of courses) grantedReviewCourses.add(String(c).toUpperCase());
          const rawSkills = Array.isArray(rev.skills_visited)
            ? rev.skills_visited
            : (Array.isArray(rev.skills) ? rev.skills : []);
          const skills = rawSkills.filter(Boolean);
          const completedCount = Math.max(0, Number(rev.completed_count ?? rev.count) || 0);
          const hasVisitedField = rev.items_visited !== undefined && rev.items_visited !== null;
          const itemsVisited = hasVisitedField
            ? Math.max(0, Number(rev.items_visited) || 0)
            : completedCount;
          const lastActivityAt = rev.last_activity_at || null;
          return { student: s, courses, skills, itemsVisited, completedCount, lastActivityAt };
        })
        .filter((r) => r.itemsVisited > 0 || r.completedCount > 0 || r.skills.length > 0);

      const reviewEmptyNote = grantedReviewCourses.size
        ? "No review activity in " + [...grantedReviewCourses].sort().join(", ") + " recorded yet."
        : "No cross-course review activity recorded yet.";

      const manageReviewBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        "data-action": "manage-review-access",
        onclick: () => {
          const cid = selectedClass ? (selectedClass.class_id || selectedClass.id) : null;
          if (cid) selectedClassIdByCourse.set(getActiveCourseId(), cid);
          openTeacherHubTab(root, opts, "review", { classId: cid });
        }
      }, "Manage review access");

      const reviewPanel = el("section", { class: "card stack pq-pacing-review-panel", style: { gap: "8px" } },
        el("div", { class: "row", style: { justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" } },
          el("div", null,
            el("div", { class: "eyebrow" }, "Cross-Course Practice"),
            el("h3", null, "Review Activity in Other Courses")
          ),
          el("div", { class: "row", style: { gap: "6px", alignItems: "center" } },
            el("span", { class: "pill" }, String(reviewRows.length)),
            manageReviewBtn
          )
        ),
        reviewRows.length
          ? el("div", { class: "pq-pacing-panel-list" },
              ...reviewRows.map((r) => {
                const courseHint = r.courses.length === 1 ? r.courses[0] : "";
                const metaParts = [];
                if (r.courses.length) {
                  metaParts.push("Courses: " + r.courses.map((c) => getCourseShortTitle(c)).join(", "));
                }
                if (r.lastActivityAt) {
                  metaParts.push("Last active: " + fmtAnalyticsDate(r.lastActivityAt));
                }
                return el("div", { class: "pq-pacing-panel-row" },
                  el("div", { class: "row", style: { justifyContent: "space-between", flexWrap: "wrap", gap: "6px", alignItems: "center" } },
                    el("span", null,
                      el("strong", null, r.student.full_name || "Student"),
                      r.student.student_no ? el("span", { class: "mono small dim", style: { marginLeft: "6px" } }, r.student.student_no) : null
                    ),
                    el("div", { class: "row", style: { flexWrap: "wrap", gap: "4px", alignItems: "center" } },
                      el("span", { class: "pill" }, r.itemsVisited + " visited"),
                      el("span", { class: "pill blue" }, r.completedCount + " review item" + (r.completedCount === 1 ? "" : "s") + " done")
                    )
                  ),
                  metaParts.length
                    ? el("div", { class: "small dim" }, metaParts.join(" · "))
                    : null,
                  r.skills.length
                    ? el("div", { class: "row", style: { flexWrap: "wrap", gap: "4px" } },
                        ...r.skills.map((skId) =>
                          el("span", { class: "pill" }, resolveCrossCourseSkillLabel(skId, courseHint))
                        )
                      )
                    : null
                );
              })
            )
          : el("div", { class: "small dim" }, reviewEmptyNote)
      );

      const panelsGrid = el("div", { class: "pq-pacing-panels" },
        behindPanel,
        mistakesPanel,
        diagnosticPanel,
        reviewPanel
      );

      bodyHost.replaceChildren(kpiGrid, gridCard, panelsGrid);
    }

    async function loadGrid(classId, optsLoad = {}) {
      if (destroyed) return;
      if (!globalThis.PQCloud || typeof PQCloud.teacherGetClassPacingGrid !== "function") {
        bodyHost.replaceChildren(el("div", { class: "note warn" }, "Pacing and grades RPC client is not available yet."));
        return;
      }
      const reqId = ++loadSeq;
      if (!optsLoad.keepStatus) setMsg("");
      if (!optsLoad.silent) {
        bodyHost.replaceChildren(el("div", { class: "small dim", role: "status" }, "Loading class pacing and grades…"));
      }
      try {
        const res = await PQCloud.teacherGetClassPacingGrid(classId);
        if (destroyed || reqId !== loadSeq) return;
        if (!res || res.ok === false) {
          throw new Error((res && res.error) || "Could not load class pacing grid.");
        }
        gridData = res;
        paintDashboard();
      } catch (e) {
        if (destroyed || reqId !== loadSeq) return;
        if (optsLoad.silent && gridData) {
          paintDashboard();
          return;
        }
        gridData = null;
        paintHeader();
        bodyHost.replaceChildren(el("div", { class: "note bad" }, "Pacing grid error: " + ((e && e.message) || e)));
      }
    }

    async function loadAll(preferredClassId) {
      if (destroyed) return;
      if (!isVerifiedTeacher()) {
        bodyHost.replaceChildren(el("div", { class: "note bad" }, "Teacher session ended."));
        return;
      }
      const reqId = ++loadSeq;
      gridData = null;
      bodyHost.replaceChildren(el("div", { class: "small dim", role: "status" }, "Loading classes…"));
      try {
        const ctx = await resolveCourseClassesForTeacher(preferredClassId || initialClassId);
        if (destroyed || reqId !== loadSeq) return;
        activeClasses = ctx.classes;
        selectedClass = ctx.selectedClass;
        paintHeader();
        if (!selectedClass) {
          paintDashboard();
          return;
        }
        await loadGrid(selectedClass.class_id || selectedClass.id);
      } catch (e) {
        if (destroyed || reqId !== loadSeq) return;
        bodyHost.replaceChildren(el("div", { class: "note bad" }, "Could not load classes: " + ((e && e.message) || e)));
      }
    }

    loadAll(initialClassId);

    return Object.freeze({
      el: root,
      refresh: () => loadAll(selectedClass ? (selectedClass.class_id || selectedClass.id) : initialClassId),
      destroy() {
        destroyed = true;
        if (root.parentNode) root.remove();
      }
    });
  }

  // ------------------------------------------------------------------
  // 10C. Teacher Mode: Cross-Course Review Access & Activity
  // ------------------------------------------------------------------
  function renderReviewAccess(container, opts = {}) {
    ensureRoleHook();
    ensurePacingStyles();
    if (!container || !(container instanceof Node)) {
      return Object.freeze({ el: null, refresh: () => Promise.resolve(), destroy: () => {} });
    }
    if (!isVerifiedTeacher()) {
      const denied = el("div", { class: "note bad" }, "Teacher access required to manage cross-course review access.");
      container.replaceChildren(denied);
      return Object.freeze({
        el: denied,
        refresh: () => Promise.resolve(),
        destroy() { if (denied.parentNode) denied.remove(); }
      });
    }

    let destroyed = false;
    let loadSeq = 0;
    let activeClasses = [];
    let selectedClass = null;
    let reviewData = null;
    let filterText = "";
    let filterScope = "all";
    let bulkSaving = false;
    const busyCourseIds = new Set();

    const initialClassId = typeof opts === "string"
      ? opts
      : (opts && typeof opts === "object" && opts.classId ? opts.classId : null);

    const root = el("section", {
      class: "pq-teacher-review",
      "aria-label": "Cross-course review access and activity"
    });
    const headerHost = el("div");
    const statusBox = el("div", { class: "small hide", role: "status", "aria-live": "polite" });
    const noticeHost = el("div");
    const topHost = el("div", { class: "stack", style: { gap: "14px" } });

    // Keep search input persistently mounted so focus is preserved across typing and server refreshes.
    const studentTableHost = el("div");
    const studentScopeHost = el("div");
    const searchInput = el("input", {
      type: "search",
      class: "input",
      placeholder: "Filter by name, number, or skill…",
      "aria-label": "Filter students by name, number, or skill",
      "data-review-filter": "search",
      style: { width: "260px", maxWidth: "100%", minHeight: "34px" },
      oninput: () => {
        filterText = searchInput.value.trim();
        renderStudentTable();
      }
    });
    const studentCard = el("section", { class: "card stack pq-review-students-card hide", style: { gap: "10px" } },
      el("div", { class: "pq-pacing-filter-bar" },
        el("div", null,
          el("div", { class: "eyebrow" }, "Student Activity"),
          el("h3", null, "Class Review Activity")
        ),
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          searchInput,
          studentScopeHost
        )
      ),
      studentTableHost
    );

    root.append(headerHost, statusBox, noticeHost, topHost, studentCard);
    container.replaceChildren(root);

    function setMsg(text, tone = "info") {
      if (!text) {
        statusBox.className = "small hide";
        statusBox.textContent = "";
        return;
      }
      const cls = tone === "error" ? "note bad" : tone === "ok" ? "note ok" : tone === "warn" ? "note warn" : "note";
      statusBox.className = cls + " small";
      statusBox.textContent = text;
    }

    function normalizeGrants(data) {
      const classCourseId = normalizeCourseSlug(
        (data && data.course_id) || (selectedClass && (selectedClass.course_id || selectedClass.course_key)) || getActiveCourseId()
      );
      const rawGrants = Array.isArray(data && data.grants) ? data.grants : [];
      if (rawGrants.length) {
        return rawGrants
          .map((g) => {
            const targetId = normalizeCourseSlug(g.target_course_id || g.course_id || g.course_key);
            if (!targetId || targetId === classCourseId) return null;
            const reg = globalThis.PQCourseRegistry && typeof PQCourseRegistry.get === "function"
              ? PQCourseRegistry.get(targetId)
              : null;
            return {
              target_course_id: targetId,
              course_key: String(g.course_key || (reg && reg.course_key) || targetId.toUpperCase()),
              title: String(g.title || (reg && reg.title) || getCourseTitle(targetId)),
              tagline: String(g.tagline || (reg && reg.tagline) || ""),
              enabled: !!g.enabled,
              recommended: g.recommended !== undefined
                ? !!g.recommended
                : isDefaultRecommendedReview(classCourseId, targetId)
            };
          })
          .filter(Boolean);
      }
      return getRegisteredCourses()
        .map((c) => {
          const targetId = normalizeCourseSlug(c.course_id || c.course_key);
          if (!targetId || targetId === classCourseId) return null;
          return {
            target_course_id: targetId,
            course_key: String(c.course_key || c.shortTitle || targetId.toUpperCase()),
            title: String(c.title || getCourseTitle(targetId)),
            tagline: String(c.tagline || ""),
            enabled: false,
            recommended: isDefaultRecommendedReview(classCourseId, targetId)
          };
        })
        .filter(Boolean);
    }

    function hasReviewActivity(student) {
      if (!student || typeof student !== "object") return false;
      const visited = Math.max(0, Number(student.items_visited) || 0);
      const completed = Math.max(0, Number(student.completed_count) || 0);
      const courses = Array.isArray(student.courses) ? student.courses.filter(Boolean) : [];
      const skills = Array.isArray(student.skills_visited) ? student.skills_visited.filter(Boolean) : [];
      return visited > 0 || completed > 0 || courses.length > 0 || skills.length > 0;
    }

    function paintHeader() {
      const courseShort = getCourseShortTitle();
      const refreshBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => loadAll(selectedClass ? (selectedClass.class_id || selectedClass.id) : initialClassId, { silent: true })
      }, "Refresh");

      headerHost.replaceChildren(
        renderClassPickerHeader({
          eyebrow: courseShort + " · Review Access",
          title: "Review Access",
          subtitle: "Allow this class to practice earlier courses without grades or rankings.",
          classes: activeClasses,
          selectedClass,
          courseShort,
          onSelectClass: (nextId) => {
            const found = activeClasses.find((c) => (c.class_id || c.id) === nextId);
            if (!found) return;
            selectedClass = found;
            selectedClassIdByCourse.set(getActiveCourseId(), nextId);
            loadReviewData(nextId);
          },
          actions: [refreshBtn]
        })
      );
    }

    async function toggleGrant(grant, nextEnabled) {
      if (!selectedClass || !grant) return;
      const classId = selectedClass.class_id || selectedClass.id;
      const targetId = grant.target_course_id;
      if (busyCourseIds.has(targetId) || bulkSaving) return;
      if (!globalThis.PQCloud || typeof PQCloud.teacherSetReviewGrant !== "function") {
        setMsg("Review access update RPC is not available yet.", "error");
        return;
      }

      const className = (reviewData && reviewData.display_name) || selectedClass.display_name || getCourseShortTitle();
      busyCourseIds.add(targetId);
      paintReviewView();
      setMsg((nextEnabled ? "Enabling " : "Turning off ") + grant.course_key + " review access…", "info");
      try {
        const res = await PQCloud.teacherSetReviewGrant(classId, targetId, !!nextEnabled);
        if (destroyed) return;
        if (!res || res.ok === false) {
          throw new Error((res && res.error) || "Could not update review access.");
        }
        const confirmed = res.enabled !== undefined ? !!res.enabled : !!nextEnabled;
        if (reviewData && Array.isArray(reviewData.grants)) {
          const hit = reviewData.grants.find((x) => normalizeCourseSlug(x.target_course_id) === targetId);
          if (hit) hit.enabled = confirmed;
        }
        setMsg(
          grant.course_key + " review access " + (confirmed ? "enabled" : "turned off") + " for " + className + ".",
          "ok"
        );
        await loadReviewData(classId, { keepStatus: true, silent: true });
      } catch (e) {
        if (!destroyed) setMsg((e && e.message) || "Could not update review access.", "error");
      } finally {
        busyCourseIds.delete(targetId);
        if (!destroyed) paintReviewView();
      }
    }

    async function enableRecommendedGrants(grants) {
      if (!selectedClass || bulkSaving || busyCourseIds.size > 0) return;
      const missing = grants.filter((g) => g.recommended && !g.enabled);
      if (!missing.length) return;
      if (!globalThis.PQCloud || typeof PQCloud.teacherSetReviewGrant !== "function") {
        setMsg("Review access update RPC is not available yet.", "error");
        return;
      }

      const classId = selectedClass.class_id || selectedClass.id;
      bulkSaving = true;
      paintReviewView();
      setMsg("Enabling recommended review courses…", "info");
      const enabledNames = [];
      try {
        for (const g of missing) {
          const res = await PQCloud.teacherSetReviewGrant(classId, g.target_course_id, true);
          if (destroyed) return;
          if (!res || res.ok === false) {
            throw new Error((res && res.error) || ("Could not enable " + g.course_key + " review access."));
          }
          enabledNames.push(g.course_key);
          if (reviewData && Array.isArray(reviewData.grants)) {
            const hit = reviewData.grants.find((x) => normalizeCourseSlug(x.target_course_id) === g.target_course_id);
            if (hit) hit.enabled = true;
          }
        }
        setMsg("Enabled recommended review access: " + enabledNames.join(", ") + ".", "ok");
        await loadReviewData(classId, { keepStatus: true, silent: true });
      } catch (e) {
        if (!destroyed) setMsg((e && e.message) || "Could not enable recommended review access.", "error");
      } finally {
        bulkSaving = false;
        if (!destroyed) paintReviewView();
      }
    }

    function renderStudentTable() {
      if (destroyed || !reviewData) return;
      const grants = normalizeGrants(reviewData);
      const enabledCount = grants.filter((g) => g.enabled).length;
      const allStudents = Array.isArray(reviewData.students) ? reviewData.students : [];
      const activeStudents = allStudents.filter(hasReviewActivity);

      // Update scope filter buttons (only shown when some students have review activity and some do not)
      if (activeStudents.length > 0 && allStudents.length > activeStudents.length) {
        const scopes = [
          ["all", "All (" + allStudents.length + ")"],
          ["active", "Used review (" + activeStudents.length + ")"]
        ];
        studentScopeHost.replaceChildren(
          el("div", { class: "seg", role: "group", "aria-label": "Filter review activity scope" },
            ...scopes.map(([id, label]) =>
              el("button", {
                type: "button",
                class: filterScope === id ? "on" : "",
                onclick: () => {
                  filterScope = id;
                  renderStudentTable();
                }
              }, label)
            )
          )
        );
      } else {
        studentScopeHost.replaceChildren();
      }

      if (allStudents.length === 0) {
        studentTableHost.replaceChildren(
          el("div", { class: "note small" }, "No students are enrolled in this class yet.")
        );
        return;
      }

      if (activeStudents.length === 0) {
        const emptyText = enabledCount > 0
          ? "No students have visited review courses yet."
          : "No students have visited review courses yet. Turn on a review course above to give this class practice access.";
        studentTableHost.replaceChildren(
          el("div", { class: "note small", "data-review-empty": "true" }, emptyText)
        );
        return;
      }

      const q = filterText.toLowerCase();
      const baseList = filterScope === "active" ? activeStudents : allStudents;
      const visible = baseList
        .filter((s) => {
          if (!q) return true;
          const courses = Array.isArray(s.courses) ? s.courses.filter(Boolean) : [];
          const courseHint = courses.length === 1 ? courses[0] : "";
          const skills = Array.isArray(s.skills_visited) ? s.skills_visited.filter(Boolean) : [];
          const skillLabels = skills.map((sk) => resolveCrossCourseSkillLabel(sk, courseHint));
          const hay = [
            s.student_no || "",
            s.full_name || "",
            courses.join(" "),
            skills.join(" "),
            skillLabels.join(" ")
          ].join(" ").toLowerCase();
          return hay.includes(q);
        })
        .slice()
        .sort((a, b) => {
          const actDiff = (hasReviewActivity(b) ? 1 : 0) - (hasReviewActivity(a) ? 1 : 0);
          if (actDiff !== 0) return actDiff;
          const compDiff = (Number(b.completed_count) || 0) - (Number(a.completed_count) || 0);
          if (compDiff !== 0) return compDiff;
          const visDiff = (Number(b.items_visited) || 0) - (Number(a.items_visited) || 0);
          if (visDiff !== 0) return visDiff;
          const tsA = a.last_activity_at ? Date.parse(a.last_activity_at) || 0 : 0;
          const tsB = b.last_activity_at ? Date.parse(b.last_activity_at) || 0 : 0;
          if (tsB !== tsA) return tsB - tsA;
          return String(a.full_name || "").localeCompare(String(b.full_name || ""));
        });

      if (visible.length === 0) {
        studentTableHost.replaceChildren(
          el("div", { class: "note small" }, "No students match the current filter.")
        );
        return;
      }

      const rows = visible.map((s) => {
        const courses = Array.isArray(s.courses) ? s.courses.filter(Boolean) : [];
        const courseHint = courses.length === 1 ? courses[0] : "";
        const skills = Array.isArray(s.skills_visited) ? s.skills_visited.filter(Boolean) : [];
        const visited = Math.max(0, Number(s.items_visited) || 0);
        const completed = Math.max(0, Number(s.completed_count) || 0);
        const lastIso = s.last_activity_at || null;
        const lastTitle = lastIso && !Number.isNaN(new Date(lastIso).getTime())
          ? new Date(lastIso).toLocaleString()
          : "";

        return el("tr", { "data-review-student": String(s.student_id || "") },
          el("td", { class: "mono small" }, s.student_no || "—"),
          el("td", null, el("strong", null, s.full_name || "Student")),
          el("td", null,
            courses.length
              ? el("div", { class: "row", style: { flexWrap: "wrap", gap: "4px" } },
                  ...courses.map((c) => el("span", { class: "pill blue" }, getCourseShortTitle(c)))
                )
              : el("span", { class: "small dim" }, "—")
          ),
          el("td", null,
            skills.length
              ? el("div", { class: "row", style: { flexWrap: "wrap", gap: "4px" } },
                  ...skills.map((skId) =>
                    el("span", { class: "pill" }, resolveCrossCourseSkillLabel(skId, courseHint))
                  )
                )
              : el("span", { class: "small dim" }, "—")
          ),
          el("td", { class: "r num" }, fmtAnalyticsNum(visited)),
          el("td", { class: "r num" }, fmtAnalyticsNum(completed)),
          el("td", { class: "small dim", title: lastTitle || null }, formatReviewTimestamp(lastIso))
        );
      });

      studentTableHost.replaceChildren(
        el("div", { class: "pq-review-table-wrap" },
          el("table", { class: "pq-review-table" },
            el("thead", null,
              el("tr", null,
                el("th", null, "Student No"),
                el("th", null, "Full Name"),
                el("th", null, "Review Courses Used"),
                el("th", null, "Prerequisite Skills Revisited"),
                el("th", { class: "r" }, "Items Visited"),
                el("th", { class: "r" }, "Items Completed"),
                el("th", null, "Last Review Activity")
              )
            ),
            el("tbody", null, ...rows)
          )
        )
      );
    }

    function paintReviewView() {
      if (destroyed) return;
      paintHeader();
      if (!selectedClass) {
        const courseShort = getCourseShortTitle();
        topHost.replaceChildren();
        studentCard.classList.add("hide");
        noticeHost.replaceChildren(
          el("div", { class: "note warn" }, "No class is set up for " + courseShort + " yet. Create a class in the Class Access tab first.")
        );
        return;
      }
      if (!reviewData) return;

      noticeHost.replaceChildren();
      studentCard.classList.remove("hide");

      const grants = normalizeGrants(reviewData);
      const summary = (reviewData.summary && typeof reviewData.summary === "object") ? reviewData.summary : {};
      const topSkills = Array.isArray(summary.top_skills) ? summary.top_skills : [];
      const enabledCount = grants.filter((g) => g.enabled).length;
      const hasPendingRecommended = grants.some((g) => g.recommended && !g.enabled);
      const classDisplayName = reviewData.display_name || selectedClass.display_name || getCourseShortTitle();

      // 1. Plain Summary Banner Explaining Review Access Rules
      const rulesBanner = el("section", { class: "note pq-review-rules-banner", role: "region", "aria-label": "Review access rules" },
        el("div", { class: "eyebrow" }, "How Review Access Works"),
        el("ul", { class: "pq-review-rules-list" },
          el("li", null, "All built weeks unlocked (no calendar locks)"),
          el("li", null, "Practice only (no checkpoints, no grades)"),
          el("li", null, "Excluded from the target course's league and class statistics"),
          el("li", null, "Separate saved progress per course")
        )
      );

      // 2. Per-Course Review Access Toggles
      const enableRecBtn = hasPendingRecommended
        ? el("button", {
            type: "button",
            class: "btn blue sm",
            disabled: bulkSaving || busyCourseIds.size > 0,
            "data-action": "enable-recommended",
            onclick: () => enableRecommendedGrants(grants)
          }, bulkSaving ? "Enabling…" : "Enable recommended")
        : null;

      const grantRows = grants.map((g) => {
        const isBusy = busyCourseIds.has(g.target_course_id);
        return el("div", {
          class: "pq-review-grant-row" + (g.enabled ? " is-enabled" : ""),
          "data-review-course": g.target_course_id
        },
          el("div", { class: "stack grow", style: { gap: "3px", minWidth: "200px" } },
            el("div", { class: "row", style: { flexWrap: "wrap", gap: "6px", alignItems: "center" } },
              el("span", { class: "pill blue" }, g.course_key),
              el("strong", null, g.title),
              g.recommended ? el("span", { class: "pill ok" }, "Recommended") : null,
              el("span", { class: g.enabled ? "pill ok" : "pill" }, g.enabled ? "Enabled" : "Off")
            ),
            g.tagline ? el("div", { class: "small dim" }, g.tagline) : null
          ),
          el("button", {
            type: "button",
            role: "switch",
            class: "pq-review-switch",
            "aria-checked": String(!!g.enabled),
            "aria-label": "Review access to " + g.course_key + " for " + classDisplayName,
            "data-review-toggle": g.target_course_id,
            "data-enabled": String(!!g.enabled),
            disabled: isBusy || bulkSaving,
            onclick: () => toggleGrant(g, !g.enabled)
          },
            el("span", { class: "pq-review-switch-track", "aria-hidden": "true" },
              el("span", { class: "pq-review-switch-knob" })
            ),
            el("span", null, isBusy ? "Saving…" : (g.enabled ? "On" : "Off"))
          )
        );
      });

      const grantsCard = el("section", { class: "card stack pq-review-grants-card", "data-section": "review-grants", style: { gap: "10px" } },
        el("div", { class: "row", style: { flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px" } },
          el("div", null,
            el("div", { class: "eyebrow" }, "Allowed Courses"),
            el("h3", null, "Review Courses for " + classDisplayName)
          ),
          enableRecBtn
        ),
        grantRows.length
          ? el("div", { class: "pq-review-grants-list" }, ...grantRows)
          : el("div", { class: "small dim" }, "No other courses are configured for review access.")
      );

      // 3. Class Review Activity KPIs
      const kpiGrid = el("div", { class: "pq-pacing-kpis pq-review-kpis" },
        el("div", { class: "statbox" },
          el("b", null, fmtAnalyticsNum(Number(summary.active_students_count) || 0)),
          el("span", null, "Students using review")
        ),
        el("div", { class: "statbox" },
          el("b", null, fmtAnalyticsNum(Number(summary.total_items_visited) || 0)),
          el("span", null, "Review items visited")
        ),
        el("div", { class: "statbox" },
          el("b", null, fmtAnalyticsNum(Number(summary.total_items_completed) || 0)),
          el("span", null, "Review items completed")
        ),
        el("div", { class: "statbox" },
          el("b", null, enabledCount + " / " + grants.length),
          el("span", null, "Review courses enabled")
        )
      );

      // 4. Top Revisited Prerequisite Skills
      const topSkillsCard = el("section", { class: "card stack pq-review-top-skills-card", style: { gap: "8px" } },
        el("div", { class: "row", style: { justifyContent: "space-between", alignItems: "center", gap: "8px" } },
          el("div", null,
            el("div", { class: "eyebrow" }, "Prerequisite Skills"),
            el("h3", null, "Top Revisited Prerequisite Skills")
          ),
          el("span", { class: "pill" }, String(topSkills.length))
        ),
        topSkills.length
          ? el("div", { class: "pq-review-top-skills" },
              ...topSkills.map((sk) => {
                const cid = sk.review_course_id ? normalizeCourseSlug(sk.review_course_id) : "";
                const label = resolveCrossCourseSkillLabel(sk.skill_id, cid);
                const stuCount = Math.max(0, Number(sk.students_count) || 0);
                const visCount = Math.max(0, Number(sk.items_visited) || 0);
                const compCount = Math.max(0, Number(sk.completed_count) || 0);
                const detailParts = [stuCount + " student" + (stuCount === 1 ? "" : "s")];
                if (visCount > 0 && visCount !== compCount) detailParts.push(visCount + " visited");
                if (compCount > 0) detailParts.push(compCount + " completed");
                return el("span", { class: "pq-review-skill-chip" },
                  cid ? el("span", { class: "pill blue", style: { fontSize: "10.5px", padding: "1px 6px" } }, getCourseShortTitle(cid)) : null,
                  el("strong", null, label),
                  el("span", { class: "small dim" }, detailParts.join(" · "))
                );
              })
            )
          : el("div", { class: "small dim" }, "No prerequisite skills revisited yet.")
      );

      topHost.replaceChildren(rulesBanner, grantsCard, kpiGrid, topSkillsCard);
      renderStudentTable();
    }

    async function loadReviewData(classId, optsLoad = {}) {
      if (destroyed) return;
      if (!globalThis.PQCloud || typeof PQCloud.teacherGetReviewGrants !== "function") {
        topHost.replaceChildren();
        studentCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "note warn" }, "Review access RPC client is not available yet."));
        return;
      }
      const reqId = ++loadSeq;
      if (!optsLoad.keepStatus) setMsg("");
      if (!optsLoad.silent) {
        topHost.replaceChildren();
        studentCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "small dim", role: "status" }, "Loading review access and activity…"));
      }
      try {
        const res = await PQCloud.teacherGetReviewGrants(classId);
        if (destroyed || reqId !== loadSeq) return;
        if (!res || res.ok === false) {
          throw new Error((res && res.error) || "Could not load review access.");
        }
        reviewData = res;
        paintReviewView();
      } catch (e) {
        if (destroyed || reqId !== loadSeq) return;
        if (optsLoad.silent && reviewData) {
          paintReviewView();
          return;
        }
        reviewData = null;
        paintHeader();
        topHost.replaceChildren();
        studentCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "note bad" }, "Review access error: " + ((e && e.message) || e)));
      }
    }

    async function loadAll(preferredClassId, optsAll = {}) {
      if (destroyed) return;
      if (!isVerifiedTeacher()) {
        topHost.replaceChildren();
        studentCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "note bad" }, "Teacher session ended."));
        return;
      }
      const silent = !!(optsAll && optsAll.silent && reviewData);
      const reqId = ++loadSeq;
      if (!silent) {
        reviewData = null;
        topHost.replaceChildren();
        studentCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "small dim", role: "status" }, "Loading classes…"));
      }
      try {
        const ctx = await resolveCourseClassesForTeacher(preferredClassId || initialClassId);
        if (destroyed || reqId !== loadSeq) return;
        activeClasses = ctx.classes;
        selectedClass = ctx.selectedClass;
        paintHeader();
        if (!selectedClass) {
          paintReviewView();
          return;
        }
        await loadReviewData(selectedClass.class_id || selectedClass.id, { silent });
      } catch (e) {
        if (destroyed || reqId !== loadSeq) return;
        if (silent && reviewData) return;
        noticeHost.replaceChildren(el("div", { class: "note bad" }, "Could not load classes: " + ((e && e.message) || e)));
      }
    }

    loadAll(initialClassId);

    return Object.freeze({
      el: root,
      refresh: () => loadAll(selectedClass ? (selectedClass.class_id || selectedClass.id) : initialClassId, { silent: true }),
      destroy() {
        destroyed = true;
        if (root.parentNode) root.remove();
      }
    });
  }

  // ------------------------------------------------------------------
  // 10D. Teacher Mode: Term Projects Manager (CP2 & DSA)
  // ------------------------------------------------------------------
  let projectStylesInjected = false;

  const DEMO_SCORE_RUBRIC = Object.freeze([
    Object.freeze({ score: 0, short: "0", label: "0 — Not ready / cannot explain", cls: "score-0" }),
    Object.freeze({ score: 1, short: "1", label: "1 — Works, weak explanation", cls: "score-1" }),
    Object.freeze({ score: 2, short: "2", label: "2 — Works & explains clearly", cls: "score-2" })
  ]);

  const LIVE_CHANGE_OPTIONS = Object.freeze([
    Object.freeze({ value: "yes", label: "Yes" }),
    Object.freeze({ value: "partly", label: "Partly" }),
    Object.freeze({ value: "no", label: "No" })
  ]);

  function ensureProjectStyles() {
    if (projectStylesInjected || typeof document === "undefined" || !document.head) return;
    if (document.getElementById("pq-teacher-projects-style")) {
      projectStylesInjected = true;
      return;
    }
    projectStylesInjected = true;
    const style = document.createElement("style");
    style.id = "pq-teacher-projects-style";
    style.textContent = [
      ".pq-teacher-projects{display:flex;flex-direction:column;gap:14px;min-width:0}",
      ".pq-proj-policy-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:12px 14px}",
      ".pq-proj-policy-grid .field{min-width:0;display:flex;flex-direction:column;gap:4px}",
      ".pq-proj-dist-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(220px,100%),1fr));gap:8px}",
      ".pq-proj-dist-chip{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:6px;border:1px solid var(--line);background:var(--sunk);font-size:12.5px;min-width:0}",
      ".pq-proj-dist-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1 1 auto}",
      ".pq-proj-reassign-bar{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px 10px;padding:10px 12px;border-radius:6px;border:1px solid var(--line);background:var(--sunk)}",
      ".pq-proj-reassign-bar .field{display:flex;flex-direction:column;gap:3px;min-width:160px;flex:1 1 180px}",
      ".pq-proj-demo-controls,.pq-proj-drop-controls{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px 10px}",
      ".pq-proj-demo-controls .field,.pq-proj-drop-controls .field{display:flex;flex-direction:column;gap:3px;min-width:130px}",
      ".pq-proj-demo-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(360px,100%),1fr));gap:10px}",
      ".pq-proj-demo-card{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:8px;border:1.5px solid var(--line);background:var(--sunk)}",
      ".pq-proj-score-group{display:flex;flex-direction:column;gap:5px}",
      ".pq-proj-score-btn{display:flex;align-items:center;gap:8px;text-align:left;padding:6px 10px;border-radius:6px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:12.5px;cursor:pointer;font-weight:600}",
      ".pq-proj-score-btn:hover:not(:disabled){border-color:var(--blue)}",
      ".pq-proj-score-btn:disabled{opacity:.6;cursor:not-allowed}",
      ".pq-proj-score-btn.on.score-0{border-color:var(--bad);background:var(--bad-soft);color:var(--bad)}",
      ".pq-proj-score-btn.on.score-1{border-color:var(--warn);background:var(--warn-soft);color:var(--warn)}",
      ".pq-proj-score-btn.on.score-2{border-color:var(--ok);background:var(--ok-soft);color:var(--ok)}",
      ".pq-proj-drop-list{display:flex;flex-direction:column;gap:10px}",
      ".pq-proj-drop-card{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:8px;border:1.5px solid var(--line);background:var(--sunk)}",
      ".pq-proj-drop-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:10px 12px;padding-top:8px;border-top:1px solid var(--line)}",
      ".pq-proj-drop-form .field{display:flex;flex-direction:column;gap:4px;min-width:0}",
      ".pq-proj-drop-form .seg{align-self:flex-start}",
      ".pq-proj-output-summary{font-family:var(--f-mono);font-size:11.5px;padding:6px 8px;border-radius:5px;border:1px solid var(--line);background:var(--card);word-break:break-word;line-height:1.4}",
      ".pq-proj-grid-proj-col{min-width:142px;max-width:190px}",
      ".pq-proj-grid-step-col{min-width:82px}",
      ".pq-proj-grid-meta-col{min-width:96px}",
      ".pq-proj-grid-grade-col{min-width:132px}",
      ".pq-proj-cell{display:flex;flex-direction:column;gap:3px}",
      ".pq-proj-cell .pill{align-self:flex-start;font-size:10.5px;padding:1px 6px}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function normalizeProjectPolicy(rawPol) {
    const src = (rawPol && typeof rawPol === "object") ? rawPol : {};
    const clamp = (v, min, max, fallback) => {
      const n = Number(v);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(min, Math.min(max, n));
    };
    return {
      steps_weight_pct: clamp(src.steps_weight_pct, 0, 100, 30),
      demos_weight_pct: clamp(src.demos_weight_pct, 0, 100, 30),
      final_weight_pct: clamp(src.final_weight_pct, 0, 100, 40),
      late_step_score_pct: clamp(src.late_step_score_pct, 0, 100, 0),
      require_final_pass: src.require_final_pass === undefined ? true : !!src.require_final_pass
    };
  }

  function formatProjectNumber(num) {
    const n = Number(num);
    if (!Number.isFinite(n) || n <= 0) return "";
    return "#" + String(Math.round(n)).padStart(2, "0");
  }

  function formatElapsedSeconds(sec) {
    if (sec === null || sec === undefined || sec === "") return "—";
    const n = Number(sec);
    if (!Number.isFinite(n) || n < 0) return "—";
    const total = Math.round(n);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) return hrs + "h " + mins + "m " + secs + "s";
    if (mins > 0) return mins + "m " + secs + "s";
    return secs + "s";
  }

  function formatOutputSummary(outputObj, opsCount) {
    const parts = [];
    if (outputObj && typeof outputObj === "object" && !Array.isArray(outputObj)) {
      for (const [k, v] of Object.entries(outputObj)) {
        const rendered = (v !== null && typeof v === "object") ? JSON.stringify(v) : String(v);
        parts.push(k + "=" + rendered);
      }
    } else if (outputObj !== null && outputObj !== undefined) {
      parts.push(String(outputObj));
    }
    if (opsCount !== null && opsCount !== undefined && Number.isFinite(Number(opsCount))) {
      parts.push("ops=" + fmtAnalyticsNum(Number(opsCount)));
    }
    if (!parts.length) return { short: "No output submitted yet", full: "" };
    const full = parts.join(" · ");
    const short = full.length > 180 ? (full.slice(0, 177) + "…") : full;
    return { short, full };
  }

  function getOrderedProjectSteps(gridData) {
    const raw = Array.isArray(gridData && gridData.steps) ? gridData.steps : [];
    if (raw.length) {
      return raw.slice().sort((a, b) => (Number(a.order_idx) || 0) - (Number(b.order_idx) || 0));
    }
    const projects = Array.isArray(gridData && gridData.projects) ? gridData.projects : [];
    if (projects.length && Array.isArray(projects[0].steps_meta)) {
      return projects[0].steps_meta.slice().sort((a, b) => (Number(a.order_idx) || 0) - (Number(b.order_idx) || 0));
    }
    const pack = getActivePack();
    if (pack && Array.isArray(pack.projects) && pack.projects.length && Array.isArray(pack.projects[0].steps)) {
      return pack.projects[0].steps.slice().sort((a, b) => (Number(a.order_idx) || 0) - (Number(b.order_idx) || 0));
    }
    return [];
  }

  function getOrderedProjectsList(gridData) {
    const raw = Array.isArray(gridData && gridData.projects) ? gridData.projects : [];
    if (raw.length) {
      return raw.slice().sort((a, b) => (Number(a.project_number) || 999) - (Number(b.project_number) || 999));
    }
    const pack = getActivePack();
    const fallback = (pack && Array.isArray(pack.projects) && pack.projects.length)
      ? pack.projects
      : (getActiveCourseId() === "cp2" && Array.isArray(globalThis.PQ_CP2_PROJECTS))
        ? globalThis.PQ_CP2_PROJECTS
        : (getActiveCourseId() === "dsa" && Array.isArray(globalThis.PQ_DSA_PROJECTS))
          ? globalThis.PQ_DSA_PROJECTS
          : [];
    return fallback.map((p) => ({
      project_slug: p.slug || p.project_slug || "",
      project_number: Number(p.number ?? p.project_number) || 0,
      title: p.title || p.slug || "",
      summary: p.summary || "",
      assigned_count: 0
    })).sort((a, b) => (Number(a.project_number) || 999) - (Number(b.project_number) || 999));
  }

  function resolveStepBadgeInfo(stepObj) {
    if (!stepObj || typeof stepObj !== "object") {
      return { status: "not_started", label: "—", pillClass: "", csvValue: "" };
    }
    let st = String(stepObj.status || "").trim().toLowerCase();
    if (!st) {
      if (stepObj.passed === true) st = stepObj.is_late ? "late" : "on_time";
      else if (Number(stepObj.attempt_count) > 0) st = "failed";
      else st = "not_started";
    }
    if (st === "on_time") return { status: "on_time", label: "On time", pillClass: "pill ok", csvValue: "on_time" };
    if (st === "late") return { status: "late", label: "Late", pillClass: "pill warn", csvValue: "late" };
    if (st === "failed") return { status: "failed", label: "Failed", pillClass: "pill bad", csvValue: "failed" };
    if (st === "missing") return { status: "missing", label: "Missing", pillClass: "pill bad", csvValue: "missing" };
    return { status: "not_started", label: "—", pillClass: "", csvValue: "" };
  }

  function resolveDropBadgeInfo(drop) {
    if (!drop || typeof drop !== "object") {
      return { label: "—", pillClass: "", csvValue: "" };
    }
    if (drop.presentation_passed === true) {
      return { label: "Pass", pillClass: "pill ok", csvValue: "pass" };
    }
    if (drop.presentation_passed === false) {
      return { label: "Fail", pillClass: "pill bad", csvValue: "fail" };
    }
    if (drop.submitted_at) {
      if (drop.output_passed === true) {
        return { label: "Submitted: Passed", pillClass: "pill blue", csvValue: "submitted_pass" };
      }
      return { label: "Submitted: Failed", pillClass: "pill warn", csvValue: "submitted_fail" };
    }
    return { label: "Waiting", pillClass: "pill warn", csvValue: "waiting" };
  }

  function formatLiveChangeLabel(status) {
    const s = String(status || "").trim().toLowerCase();
    if (s === "yes") return "Yes";
    if (s === "partly") return "Partly";
    if (s === "no") return "No";
    return "";
  }

  function resolveStudentDemoStats(student) {
    const grade = (student && student.grade && typeof student.grade === "object") ? student.grade : null;
    const count = student && student.demo_count !== undefined && student.demo_count !== null
      ? Math.max(0, Number(student.demo_count) || 0)
      : (grade && grade.demos_count !== undefined && grade.demos_count !== null
          ? Math.max(0, Number(grade.demos_count) || 0)
          : (Array.isArray(student && student.demos)
              ? student.demos.filter((d) => d && d.status === "scored").length
              : 0));
    const avgRaw = student && student.demo_avg !== undefined && student.demo_avg !== null
      ? student.demo_avg
      : (grade && grade.demos_avg_2 !== undefined && grade.demos_avg_2 !== null
          ? grade.demos_avg_2
          : null);
    const avgNum = avgRaw !== null && avgRaw !== undefined && Number.isFinite(Number(avgRaw))
      ? Number(avgRaw)
      : null;
    return { count, avgNum };
  }

  function collectRecentDrops(gridData) {
    if (Array.isArray(gridData && gridData.recent_drops) && gridData.recent_drops.length) {
      return gridData.recent_drops;
    }
    const students = Array.isArray(gridData && gridData.students) ? gridData.students : [];
    const seen = new Set();
    const out = [];
    for (const s of students) {
      if (!s || typeof s !== "object") continue;
      const list = [];
      if (Array.isArray(s.data_drops)) list.push(...s.data_drops);
      if (s.midterm_drop) list.push(s.midterm_drop);
      if (s.final_drop) list.push(s.final_drop);
      for (const d of list) {
        if (!d || typeof d !== "object") continue;
        const id = String(d.drop_id || d.id || "");
        if (!id || seen.has(id)) continue;
        seen.add(id);
        out.push({
          ...d,
          student_id: d.student_id || s.student_id,
          student_no: d.student_no || s.student_no,
          full_name: d.full_name || s.full_name,
          project_slug: d.project_slug || (s.assignment && s.assignment.project_slug) || "",
          project_number: d.project_number ?? (s.assignment && s.assignment.project_number) ?? null,
          project_title: d.project_title || (s.assignment && (s.assignment.project_title || s.assignment.title)) || ""
        });
      }
    }
    out.sort((a, b) => (Date.parse(b.released_at || "") || 0) - (Date.parse(a.released_at || "") || 0));
    return out;
  }

  function buildProjectGradesCsvPayload(gridData) {
    const steps = getOrderedProjectSteps(gridData);
    const students = Array.isArray(gridData && gridData.students) ? gridData.students : [];
    const projectBySlug = new Map(
      getOrderedProjectsList(gridData).map((p) => [String(p.project_slug || ""), p])
    );

    const header = [
      "student_no",
      "full_name",
      "project_slug",
      "project_title",
      "variant_index",
      ...steps.map((st) => String(st.step_id || "")),
      "demos_count",
      "demos_avg_2",
      "midterm_drop",
      "final_drop",
      "final_live_change",
      "final_passed",
      "project_grade_pct",
      "project_passed"
    ];

    const rows = students.map((s) => {
      const assign = (s && s.assignment && typeof s.assignment === "object") ? s.assignment : null;
      const slug = assign && assign.project_slug ? String(assign.project_slug) : "";
      const projMeta = slug ? projectBySlug.get(slug) : null;
      const title = (assign && (assign.project_title || assign.title)) || (projMeta && projMeta.title) || "";
      const variantIdx = assign && assign.variant_index !== null && assign.variant_index !== undefined
        ? String(assign.variant_index)
        : "";
      const stepsById = (s && s.steps_by_id && typeof s.steps_by_id === "object") ? s.steps_by_id : {};
      const grade = (s && s.grade && typeof s.grade === "object") ? s.grade : null;
      const demoStats = resolveStudentDemoStats(s);
      const midDrop = resolveDropBadgeInfo(s && s.midterm_drop);
      const finDrop = resolveDropBadgeInfo(s && s.final_drop);
      const liveChange = s && s.final_drop && s.final_drop.live_change_status
        ? String(s.final_drop.live_change_status).trim().toLowerCase()
        : "";
      const finalPassedVal = grade && typeof grade.final_passed === "boolean"
        ? String(grade.final_passed)
        : (s && s.final_drop && typeof s.final_drop.presentation_passed === "boolean"
            ? String(s.final_drop.presentation_passed)
            : "");
      const gradeRaw = grade
        ? (grade.raw_project_grade !== undefined && grade.raw_project_grade !== null ? grade.raw_project_grade : grade.score)
        : null;
      const gradePct = gradeRaw !== null && gradeRaw !== undefined ? formatCleanNumber(gradeRaw) : "";
      const projPassedVal = grade && typeof grade.project_passed === "boolean" ? String(grade.project_passed) : "";

      const row = [
        s && s.student_no ? String(s.student_no) : "",
        s && s.full_name ? String(s.full_name) : "",
        slug,
        title,
        variantIdx
      ];
      for (const st of steps) {
        row.push(resolveStepBadgeInfo(stepsById[st.step_id]).csvValue);
      }
      row.push(
        String(demoStats.count),
        demoStats.avgNum !== null ? formatCleanNumber(demoStats.avgNum) : "",
        midDrop.csvValue,
        finDrop.csvValue,
        liveChange,
        finalPassedVal,
        gradePct,
        projPassedVal
      );
      return row;
    });

    return { header, rows };
  }

  function renderProjectManager(container, opts = {}) {
    ensureRoleHook();
    ensurePacingStyles();
    ensureProjectStyles();
    if (!container || !(container instanceof Node)) {
      return Object.freeze({ el: null, refresh: () => Promise.resolve(), destroy: () => {} });
    }
    if (!isVerifiedTeacher()) {
      const denied = el("div", { class: "note bad" }, "Teacher access required to manage term projects.");
      container.replaceChildren(denied);
      return Object.freeze({
        el: denied,
        refresh: () => Promise.resolve(),
        destroy() { if (denied.parentNode) denied.remove(); }
      });
    }

    let destroyed = false;
    let loadSeq = 0;
    let activeClasses = [];
    let selectedClass = null;
    let gridData = null;

    // UI form state preserved across partial/silent refreshes
    let draftPolicy = normalizeProjectPolicy(null);
    let policyDirty = false;
    let savingPolicy = false;
    let assigningRandom = false;
    let reassignExisting = false;
    let assigningSingle = false;
    let reassignStudentId = "";
    let reassignProjectSlug = "";
    let reassignVariant = "";
    let demoCount = 3;
    let demoWeek = "";
    let demoSessionLabel = "";
    let drawingDemos = false;
    const busyDrawIds = new Set();
    const demoDrafts = new Map();
    let dropStudentId = "";
    let dropPhase = "midterm";
    let releasingDrop = false;
    const busyDropIds = new Set();
    const dropDrafts = new Map();
    let filterText = "";
    let filterScope = "all";

    const initialClassId = typeof opts === "string"
      ? opts
      : (opts && typeof opts === "object" && opts.classId ? opts.classId : null);

    const root = el("section", {
      class: "pq-teacher-projects",
      "aria-label": "Term projects manager"
    });
    const headerHost = el("div");
    const statusBox = el("div", { class: "small hide", role: "status", "aria-live": "polite" });
    const noticeHost = el("div");
    const topHost = el("div", { class: "stack", style: { gap: "14px" } });

    // Keep grid search input persistently mounted so focus is preserved across typing and server refreshes.
    const gridTableHost = el("div");
    const gridScopeHost = el("div");
    const gridSearchInput = el("input", {
      type: "search",
      class: "input",
      placeholder: "Filter by name, number, or project…",
      "aria-label": "Filter students by name, number, or project",
      "data-project-filter": "search",
      style: { width: "260px", maxWidth: "100%", minHeight: "34px" },
      oninput: () => {
        filterText = gridSearchInput.value.trim();
        renderStudentGridTable();
      }
    });
    const gridCard = el("section", { class: "card stack pq-proj-grid-card hide", "data-section": "project-grid", style: { gap: "10px" } },
      el("div", { class: "pq-pacing-filter-bar" },
        el("div", null,
          el("div", { class: "eyebrow" }, "Student × Project Steps Grid"),
          el("h3", null, "Milestone Steps, Demos, Presentations & Server Grades")
        ),
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          gridSearchInput,
          gridScopeHost
        )
      ),
      gridTableHost
    );

    root.append(headerHost, statusBox, noticeHost, topHost, gridCard);
    container.replaceChildren(root);

    function setMsg(text, tone = "info") {
      if (!text) {
        statusBox.className = "small hide";
        statusBox.textContent = "";
        return;
      }
      const cls = tone === "error" ? "note bad" : tone === "ok" ? "note ok" : tone === "warn" ? "note warn" : "note";
      statusBox.className = cls + " small";
      statusBox.textContent = text;
    }

    function exportProjectCsv() {
      if (!gridData) {
        setMsg("Load class project data before downloading CSV.", "warn");
        return;
      }
      const courseSlug = normalizeCourseSlug(
        (gridData && gridData.course_id) || (selectedClass && selectedClass.course_id) || getActiveCourseId()
      ) || getActiveCourseId();
      const { header, rows } = buildProjectGradesCsvPayload(gridData);
      downloadCsv(courseSlug + "-project-grades.csv", header, rows);
      setMsg("Downloaded " + courseSlug + "-project-grades.csv (" + rows.length + " student" + (rows.length === 1 ? "" : "s") + ").", "ok");
    }

    function renderCp1Notice() {
      headerHost.replaceChildren();
      setMsg("");
      topHost.replaceChildren();
      gridCard.classList.add("hide");
      noticeHost.replaceChildren(
        el("section", { class: "card stack", "data-project-notice": "cp1", style: { gap: "10px" } },
          el("div", null,
            el("div", { class: "eyebrow" }, "CP1 · Term Projects"),
            el("h2", null, "Term Projects Apply to CP2 and DSA")
          ),
          el("div", { class: "note" },
            "Term Projects (12 course projects, random project draw, weekly steps, random in-class demos, and live data drops) apply to CP2 and DSA. CP1 uses its built-in Sensor Project instead."
          ),
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
            el("button", {
              type: "button",
              class: "btn blue sm",
              "data-action": "switch-to-cp2",
              onclick: () => setActiveCourse("cp2")
            }, "Switch to CP2"),
            el("button", {
              type: "button",
              class: "btn plain sm",
              "data-action": "switch-to-dsa",
              onclick: () => setActiveCourse("dsa")
            }, "Switch to DSA")
          )
        )
      );
    }

    function paintHeader() {
      const courseShort = getCourseShortTitle();
      const csvBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        disabled: !gridData,
        "data-action": "download-project-csv",
        onclick: exportProjectCsv
      }, "Download Project Grades CSV");
      const refreshBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => loadAll(selectedClass ? (selectedClass.class_id || selectedClass.id) : initialClassId, { silent: true })
      }, "Refresh");

      headerHost.replaceChildren(
        renderClassPickerHeader({
          eyebrow: courseShort + " · Term Projects",
          title: "Term Projects",
          subtitle: "Assign projects by random draw, run fair in-class demos, release unseen datasets, and export server grades.",
          classes: activeClasses,
          selectedClass,
          courseShort,
          onSelectClass: (nextId) => {
            const found = activeClasses.find((c) => (c.class_id || c.id) === nextId);
            if (!found) return;
            selectedClass = found;
            selectedClassIdByCourse.set(getActiveCourseId(), nextId);
            policyDirty = false;
            demoDrafts.clear();
            dropDrafts.clear();
            reassignStudentId = "";
            dropStudentId = "";
            loadGrid(nextId);
          },
          actions: [csvBtn, refreshBtn]
        })
      );
    }

    function studentHasMissingSteps(student, orderedSteps) {
      const stepsById = (student && student.steps_by_id && typeof student.steps_by_id === "object")
        ? student.steps_by_id
        : {};
      for (const st of orderedSteps) {
        const info = resolveStepBadgeInfo(stepsById[st.step_id]);
        if (info.status === "missing" || info.status === "failed") return true;
      }
      return false;
    }

    function studentNeedsFinalPass(student) {
      const grade = (student && student.grade && typeof student.grade === "object") ? student.grade : null;
      if (grade && grade.final_passed === true) return false;
      if (student && student.final_drop && student.final_drop.presentation_passed === true) return false;
      return true;
    }

    function renderStudentGridTable() {
      if (destroyed || !gridData) return;
      const students = Array.isArray(gridData.students) ? gridData.students : [];
      const steps = getOrderedProjectSteps(gridData);
      const projectBySlug = new Map(
        getOrderedProjectsList(gridData).map((p) => [String(p.project_slug || ""), p])
      );
      const policy = normalizeProjectPolicy(gridData.policy);

      const missingCount = students.filter((s) => studentHasMissingSteps(s, steps)).length;
      const needsFinalCount = students.filter((s) => studentNeedsFinalPass(s)).length;

      const scopeDefs = [
        ["all", "All (" + students.length + ")"],
        ["missing_steps", "Missing steps (" + missingCount + ")"],
        ["needs_final_pass", "Needs final pass (" + needsFinalCount + ")"]
      ];
      gridScopeHost.replaceChildren(
        el("div", { class: "seg", role: "group", "aria-label": "Filter project grid" },
          ...scopeDefs.map(([id, label]) =>
            el("button", {
              type: "button",
              class: filterScope === id ? "on" : "",
              "aria-pressed": String(filterScope === id),
              "data-project-scope": id,
              onclick: () => {
                filterScope = id;
                renderStudentGridTable();
              }
            }, label)
          )
        )
      );

      if (students.length === 0) {
        gridTableHost.replaceChildren(
          el("div", { class: "note small" }, "No students are enrolled in this class yet.")
        );
        return;
      }

      const q = filterText.toLowerCase();
      const visible = students.filter((s) => {
        if (filterScope === "missing_steps" && !studentHasMissingSteps(s, steps)) return false;
        if (filterScope === "needs_final_pass" && !studentNeedsFinalPass(s)) return false;
        if (q) {
          const assign = (s && s.assignment && typeof s.assignment === "object") ? s.assignment : null;
          const slug = assign && assign.project_slug ? String(assign.project_slug) : "";
          const projMeta = slug ? projectBySlug.get(slug) : null;
          const hay = [
            s.student_no || "",
            s.full_name || "",
            slug,
            (assign && (assign.project_title || assign.title)) || "",
            (projMeta && projMeta.title) || "",
            assign && assign.project_number ? formatProjectNumber(assign.project_number) : ""
          ].join(" ").toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (visible.length === 0) {
        gridTableHost.replaceChildren(
          el("div", { class: "note small" }, "No students match the current filter.")
        );
        return;
      }

      const stepHeaders = steps.map((st) => {
        const shortLabel = st.label ? String(st.label) : String(st.step_id || "Step");
        const sub = st.due_date
          ? ("Due " + st.due_date)
          : (st.due_week ? ("Due W" + st.due_week) : (st.week ? ("W" + st.week) : ""));
        return el("th", {
          class: "pq-proj-grid-step-col",
          title: shortLabel + (sub ? " (" + sub + ")" : ""),
          style: { maxWidth: "145px", whiteSpace: "normal", lineHeight: "1.2" }
        },
          shortLabel,
          sub ? el("div", { class: "small dim", style: { fontSize: "10px", fontWeight: "600", marginTop: "2px" } }, sub) : null
        );
      });

      const bodyRows = visible.map((s) => {
        const assign = (s && s.assignment && typeof s.assignment === "object") ? s.assignment : null;
        const slug = assign && assign.project_slug ? String(assign.project_slug) : "";
        const projMeta = slug ? projectBySlug.get(slug) : null;
        const projNum = assign && assign.project_number != null
          ? assign.project_number
          : (projMeta ? projMeta.project_number : null);
        const projTitle = (assign && (assign.project_title || assign.title)) || (projMeta && projMeta.title) || slug;
        const stepsById = (s && s.steps_by_id && typeof s.steps_by_id === "object") ? s.steps_by_id : {};
        const demoStats = resolveStudentDemoStats(s);
        const midInfo = resolveDropBadgeInfo(s && s.midterm_drop);
        const finInfo = resolveDropBadgeInfo(s && s.final_drop);
        const finLiveChange = formatLiveChangeLabel(s && s.final_drop && s.final_drop.live_change_status);
        const grade = (s && s.grade && typeof s.grade === "object") ? s.grade : null;

        const projCell = assign
          ? el("td", { class: "pq-proj-grid-proj-col" },
              el("div", { class: "pq-proj-cell" },
                el("div", { class: "row", style: { flexWrap: "wrap", gap: "4px", alignItems: "center" } },
                  projNum ? el("span", { class: "pill blue" }, formatProjectNumber(projNum)) : null,
                  assign.variant_index !== null && assign.variant_index !== undefined
                    ? el("span", { class: "pill" }, "Var #" + assign.variant_index)
                    : null
                ),
                el("span", { class: "small", style: { fontWeight: "600", lineHeight: "1.25" } }, projTitle)
              )
            )
          : el("td", { class: "pq-proj-grid-proj-col" }, el("span", { class: "small dim" }, "Unassigned"));

        const stepCells = steps.map((st) => {
          const stRow = stepsById[st.step_id] || null;
          const badge = resolveStepBadgeInfo(stRow);
          const effScore = stRow && stRow.effective_score !== null && stRow.effective_score !== undefined
            ? formatCleanNumber(stRow.effective_score)
            : "";
          const scoreHint = (badge.status === "on_time" || badge.status === "late") && effScore !== ""
            ? (effScore + "%")
            : "";
          return el("td", { "data-student-id": String(s.student_id || ""), "data-step-id": String(st.step_id || "") },
            el("div", { class: "pq-proj-cell" },
              badge.pillClass
                ? el("span", { class: badge.pillClass }, badge.label)
                : el("span", { class: "small dim" }, badge.label),
              scoreHint ? el("span", { class: "small dim mono", style: { fontSize: "10.5px" } }, scoreHint) : null
            )
          );
        });

        const demosCell = el("td", { class: "pq-proj-grid-meta-col" },
          el("div", { class: "pq-proj-cell" },
            el("strong", { class: "num" }, demoStats.count + " demo" + (demoStats.count === 1 ? "" : "s")),
            el("span", { class: "small dim mono" },
              demoStats.avgNum !== null ? ("Avg " + formatCleanNumber(demoStats.avgNum) + "/2") : "Avg —"
            )
          )
        );

        const midCell = el("td", { class: "pq-proj-grid-meta-col" },
          el("div", { class: "pq-proj-cell" },
            midInfo.pillClass
              ? el("span", { class: midInfo.pillClass }, midInfo.label)
              : el("span", { class: "small dim" }, midInfo.label),
            s && s.midterm_drop && s.midterm_drop.presentation_score != null
              ? el("span", { class: "small dim mono" }, formatScorePct(s.midterm_drop.presentation_score))
              : null
          )
        );

        const finCell = el("td", { class: "pq-proj-grid-meta-col" },
          el("div", { class: "pq-proj-cell" },
            finInfo.pillClass
              ? el("span", { class: finInfo.pillClass }, finInfo.label)
              : el("span", { class: "small dim" }, finInfo.label),
            finLiveChange
              ? el("span", { class: "small dim" }, "Live change: " + finLiveChange)
              : null,
            s && s.final_drop && s.final_drop.presentation_score != null
              ? el("span", { class: "small dim mono" }, formatScorePct(s.final_drop.presentation_score))
              : null
          )
        );

        // Strictly server-supplied grade & pass gate (never computed client-side)
        const rawGradeVal = grade
          ? (grade.raw_project_grade !== undefined && grade.raw_project_grade !== null ? grade.raw_project_grade : grade.score)
          : null;
        const gradePctText = rawGradeVal !== null && rawGradeVal !== undefined ? formatScorePct(rawGradeVal) : "—";
        const policyReqFinal = grade && grade.policy && grade.policy.require_final_pass !== undefined
          ? !!grade.policy.require_final_pass
          : !!policy.require_final_pass;
        let passBadge = null;
        if (grade && grade.project_passed === true) {
          passBadge = el("span", { class: "pill ok", "data-project-passed": "true" }, "PASS");
        } else if (grade && grade.project_passed === false) {
          const reason = String(grade.fail_reason || "").toLowerCase();
          const finalReq = reason === "final_presentation_not_passed" || (policyReqFinal && grade.final_passed === false);
          passBadge = el(
            "span",
            { class: "pill bad", "data-project-passed": "false" },
            finalReq ? "FAIL (Final required)" : "FAIL"
          );
        }

        const gradeCell = el("td", { class: "pq-pacing-sticky-right pq-proj-grid-grade-col", "data-col": "project-grade" },
          el("div", { class: "stack", style: { gap: "3px", alignItems: "flex-end" } },
            el("strong", { class: "num", style: { fontSize: "14px" } }, gradePctText),
            passBadge
          )
        );

        return el("tr", { "data-project-student": String(s.student_id || "") },
          el("td", { class: "pq-pacing-sticky-left" },
            el("div", { class: "mono small dim" }, s.student_no || "—"),
            el("strong", null, s.full_name || "Student")
          ),
          projCell,
          ...stepCells,
          demosCell,
          midCell,
          finCell,
          gradeCell
        );
      });

      gridTableHost.replaceChildren(
        el("div", { class: "pq-pacing-grid-wrap" },
          el("table", { class: "pq-pacing-grid pq-project-grid" },
            el("thead", null,
              el("tr", null,
                el("th", { class: "pq-pacing-sticky-left" }, "Student"),
                el("th", { class: "pq-proj-grid-proj-col" }, "Assigned Project"),
                ...stepHeaders,
                el("th", { class: "pq-proj-grid-meta-col" }, "Demos"),
                el("th", { class: "pq-proj-grid-meta-col" }, "Midterm Drop"),
                el("th", { class: "pq-proj-grid-meta-col" }, "Final Drop"),
                el("th", { class: "pq-pacing-sticky-right pq-proj-grid-grade-col" }, "Server Grade")
              )
            ),
            el("tbody", null, ...bodyRows)
          )
        )
      );
    }

    function buildPolicyCard(classId) {
      const sumPill = el("span", { class: "pill" });
      function syncSumPill() {
        const total = Math.round((
          (Number(draftPolicy.steps_weight_pct) || 0) +
          (Number(draftPolicy.demos_weight_pct) || 0) +
          (Number(draftPolicy.final_weight_pct) || 0)
        ) * 100) / 100;
        const ok = total === 100;
        sumPill.className = ok ? "pill ok" : "pill bad";
        sumPill.textContent = ok ? "Total: 100%" : ("Total: " + total + "% (must equal 100%)");
      }

      const stepsInput = el("input", {
        type: "number",
        class: "input",
        min: "0",
        max: "100",
        step: "1",
        value: String(draftPolicy.steps_weight_pct),
        "aria-label": "Weekly steps weight (%)",
        "data-project-policy": "steps_weight_pct",
        oninput: () => {
          draftPolicy.steps_weight_pct = Number(stepsInput.value);
          policyDirty = true;
          syncSumPill();
        }
      });
      const demosInput = el("input", {
        type: "number",
        class: "input",
        min: "0",
        max: "100",
        step: "1",
        value: String(draftPolicy.demos_weight_pct),
        "aria-label": "Random demos weight (%)",
        "data-project-policy": "demos_weight_pct",
        oninput: () => {
          draftPolicy.demos_weight_pct = Number(demosInput.value);
          policyDirty = true;
          syncSumPill();
        }
      });
      const finalInput = el("input", {
        type: "number",
        class: "input",
        min: "0",
        max: "100",
        step: "1",
        value: String(draftPolicy.final_weight_pct),
        "aria-label": "Final live presentation weight (%)",
        "data-project-policy": "final_weight_pct",
        oninput: () => {
          draftPolicy.final_weight_pct = Number(finalInput.value);
          policyDirty = true;
          syncSumPill();
        }
      });
      const lateInput = el("input", {
        type: "number",
        class: "input",
        min: "0",
        max: "100",
        step: "1",
        value: String(draftPolicy.late_step_score_pct),
        "aria-label": "Late step score (%)",
        "data-project-policy": "late_step_score_pct",
        oninput: () => {
          draftPolicy.late_step_score_pct = Number(lateInput.value);
          policyDirty = true;
        }
      });
      const reqFinalBox = el("input", {
        type: "checkbox",
        checked: !!draftPolicy.require_final_pass,
        "data-project-policy": "require_final_pass",
        onchange: () => {
          draftPolicy.require_final_pass = reqFinalBox.checked;
          policyDirty = true;
        }
      });

      syncSumPill();

      const saveBtn = el("button", {
        type: "submit",
        class: "btn blue sm",
        disabled: savingPolicy,
        "data-action": "save-project-policy"
      }, savingPolicy ? "Saving…" : "Save Policy");

      return el("form", {
        class: "card stack pq-proj-policy-card",
        "data-section": "project-policy",
        style: { gap: "12px" },
        onsubmit: async (ev) => {
          ev.preventDefault();
          if (savingPolicy) return;
          if (!globalThis.PQCloud || typeof PQCloud.teacherSetProjectPolicy !== "function") {
            setMsg("Project policy RPC client is not available yet.", "error");
            return;
          }
          const wSteps = stepsInput.value.trim() === "" ? NaN : Number(stepsInput.value);
          const wDemos = demosInput.value.trim() === "" ? NaN : Number(demosInput.value);
          const wFinal = finalInput.value.trim() === "" ? NaN : Number(finalInput.value);
          const latePct = lateInput.value.trim() === "" ? NaN : Number(lateInput.value);
          if (!Number.isFinite(wSteps) || wSteps < 0 || wSteps > 100 ||
              !Number.isFinite(wDemos) || wDemos < 0 || wDemos > 100 ||
              !Number.isFinite(wFinal) || wFinal < 0 || wFinal > 100) {
            setMsg("Weights must be numbers between 0 and 100.", "error");
            return;
          }
          const weightSum = Math.round((wSteps + wDemos + wFinal) * 100) / 100;
          if (weightSum !== 100) {
            setMsg("Project weights must add up to 100% (currently " + weightSum + "%).", "error");
            return;
          }
          if (!Number.isFinite(latePct) || latePct < 0 || latePct > 100) {
            setMsg("Late step score must be between 0 and 100.", "error");
            return;
          }
          savingPolicy = true;
          paintView();
          setMsg("Saving project grading policy and recalculating grades on the server…", "info");
          try {
            const payload = {
              steps_weight_pct: wSteps,
              demos_weight_pct: wDemos,
              final_weight_pct: wFinal,
              late_step_score_pct: latePct,
              require_final_pass: !!reqFinalBox.checked
            };
            const res = await PQCloud.teacherSetProjectPolicy(classId, payload);
            if (destroyed) return;
            if (!res || res.ok === false) {
              throw new Error((res && res.error) || "Could not save project grading policy.");
            }
            draftPolicy = normalizeProjectPolicy(res.policy || payload);
            policyDirty = false;
            const n = Number(res.recomputed_students);
            setMsg(
              "Project grading policy saved." +
                (Number.isFinite(n) ? " Server recalculated grades for " + n + " student" + (n === 1 ? "" : "s") + "." : ""),
              "ok"
            );
            await loadGrid(classId, { keepStatus: true, silent: true });
          } catch (e) {
            if (!destroyed) setMsg((e && e.message) || "Could not save project grading policy.", "error");
          } finally {
            savingPolicy = false;
            if (!destroyed) paintView();
          }
        }
      },
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          el("div", { class: "grow" },
            el("div", { class: "eyebrow" }, "Project Grading Policy"),
            el("h3", null, "Weights, Late Steps & Final Presentation Gate")
          ),
          sumPill,
          saveBtn
        ),
        el("div", { class: "pq-proj-policy-grid" },
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Weekly steps (%)"),
            stepsInput
          ),
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Random demos (%)"),
            demosInput
          ),
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Final live presentation (%)"),
            finalInput
          ),
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Late step score (%)"),
            lateInput,
            el("span", { class: "small dim" }, "0 means late steps earn 0 points but are still recorded as done")
          )
        ),
        el("label", { class: "pq-toggle-row" },
          reqFinalBox,
          el("div", { class: "stack", style: { gap: "2px" } },
            el("strong", null, "Require passing the final live presentation to pass the project"),
            el("span", { class: "small dim" }, "If enabled, a student who does not pass the final live presentation does not pass the project.")
          )
        ),
        el("div", { class: "small dim" }, "All project grades are calculated on the server. Saving recalculates grades for this class.")
      );
    }

    function buildAssignmentCard(classId, projects, students) {
      const assignedCount = students.filter((s) => s && s.assignment && s.assignment.project_slug).length;
      const unassignedCount = Math.max(0, students.length - assignedCount);

      // Compute distribution display counts from server projects/students
      const countBySlug = new Map();
      for (const p of projects) {
        countBySlug.set(String(p.project_slug || ""), Number(p.assigned_count) || 0);
      }
      if (!projects.some((p) => Number(p.assigned_count) > 0) && assignedCount > 0) {
        for (const s of students) {
          const slug = s && s.assignment && s.assignment.project_slug ? String(s.assignment.project_slug) : "";
          if (slug) countBySlug.set(slug, (countBySlug.get(slug) || 0) + 1);
        }
      }

      const reassignBox = el("input", {
        type: "checkbox",
        checked: reassignExisting,
        "data-field": "reassign-existing",
        onchange: () => { reassignExisting = reassignBox.checked; }
      });

      const randomBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        disabled: assigningRandom || students.length === 0,
        "data-action": "assign-projects-random",
        onclick: async () => {
          if (assigningRandom) return;
          if (!globalThis.PQCloud || typeof PQCloud.teacherAssignProjectsRandom !== "function") {
            setMsg("Random project draw RPC client is not available yet.", "error");
            return;
          }
          if (reassignExisting && assignedCount > 0 && typeof window !== "undefined" && typeof window.confirm === "function") {
            const ok = window.confirm(
              "Reassign existing projects? All " + students.length + " enrolled students will receive new random projects and dataset variants."
            );
            if (!ok) return;
          }
          assigningRandom = true;
          paintView();
          setMsg("Running random project draw on the server…", "info");
          try {
            const res = await PQCloud.teacherAssignProjectsRandom(classId, null, !!reassignExisting);
            if (destroyed) return;
            if (!res || res.ok === false) {
              throw new Error((res && res.error) || "Could not assign projects.");
            }
            const assignedN = Number(res.assigned_count) || 0;
            const skippedN = Number(res.skipped_existing_count) || 0;
            const summaryMsg = assignedN > 0
              ? ("Assigned projects to " + assignedN + " student" + (assignedN === 1 ? "" : "s") +
                  (skippedN > 0 ? (" (" + skippedN + " already assigned kept).") : "."))
              : "All enrolled students already have assigned projects. Check \"Reassign existing\" to redraw everyone.";
            setMsg(summaryMsg, assignedN > 0 ? "ok" : "info");
            await loadGrid(classId, { keepStatus: true, silent: true });
          } catch (e) {
            if (!destroyed) setMsg((e && e.message) || "Could not assign projects.", "error");
          } finally {
            assigningRandom = false;
            if (!destroyed) paintView();
          }
        }
      }, assigningRandom ? "Assigning…" : "Assign Projects by Random Draw");

      const distChips = projects.map((p) => {
        const slug = String(p.project_slug || "");
        const cnt = countBySlug.get(slug) || 0;
        const numLabel = formatProjectNumber(p.project_number);
        return el("div", { class: "pq-proj-dist-chip", "data-project-slug": slug, title: (numLabel ? numLabel + " " : "") + (p.title || slug) },
          numLabel ? el("span", { class: "mono small dim" }, numLabel) : null,
          el("span", { class: "pq-proj-dist-title" }, p.title || slug),
          el("span", { class: cnt > 0 ? "pill blue" : "pill" }, String(cnt))
        );
      });

      // Quick single-student project reassignment bar
      if ((!reassignStudentId || !students.some((s) => String(s.student_id || "") === reassignStudentId)) && students.length) {
        reassignStudentId = String(students[0].student_id || "");
      }
      if ((!reassignProjectSlug || !projects.some((p) => String(p.project_slug || "") === reassignProjectSlug)) && projects.length) {
        reassignProjectSlug = String(projects[0].project_slug || "");
      }

      const stuSelect = el("select", {
        class: "input",
        "aria-label": "Select student to reassign project",
        "data-field": "reassign-student",
        onchange: () => { reassignStudentId = stuSelect.value; }
      }, ...students.map((s) => {
        const sid = String(s.student_id || "");
        const curAssign = s.assignment && s.assignment.project_slug
          ? (" (" + (formatProjectNumber(s.assignment.project_number) || s.assignment.project_slug) + ")")
          : " (Unassigned)";
        return el("option", { value: sid, selected: sid === reassignStudentId },
          (s.student_no ? s.student_no + " — " : "") + (s.full_name || "Student") + curAssign
        );
      }));

      const projSelect = el("select", {
        class: "input",
        "aria-label": "Select project for student",
        "data-field": "reassign-project",
        onchange: () => { reassignProjectSlug = projSelect.value; }
      }, ...projects.map((p) => {
        const slug = String(p.project_slug || "");
        const num = formatProjectNumber(p.project_number);
        return el("option", { value: slug, selected: slug === reassignProjectSlug },
          (num ? num + " — " : "") + (p.title || slug)
        );
      }));

      const varInput = el("input", {
        type: "number",
        class: "input",
        min: "0",
        max: "39",
        step: "1",
        value: reassignVariant,
        placeholder: "Auto",
        "aria-label": "Optional dataset variant index (0 to 39)",
        "data-field": "reassign-variant",
        style: { width: "120px" },
        oninput: () => { reassignVariant = varInput.value.trim(); }
      });

      const assignOneBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        disabled: assigningSingle || students.length === 0 || projects.length === 0,
        "data-action": "assign-single-project",
        onclick: async () => {
          if (assigningSingle) return;
          const sid = stuSelect.value;
          const slug = projSelect.value;
          if (!sid || !slug) {
            setMsg("Select both a student and a project.", "warn");
            return;
          }
          if (!globalThis.PQCloud || typeof PQCloud.teacherAssignStudentProject !== "function") {
            setMsg("Single-student project assignment RPC client is not available yet.", "error");
            return;
          }
          let varNum = null;
          if (reassignVariant !== "") {
            const parsed = Number(reassignVariant);
            if (!Number.isInteger(parsed) || parsed < 0 || parsed > 39) {
              setMsg("Variant index must be a whole number from 0 to 39 (or leave blank for auto).", "error");
              return;
            }
            varNum = parsed;
          }
          assigningSingle = true;
          paintView();
          setMsg("Updating student project assignment…", "info");
          try {
            const res = await PQCloud.teacherAssignStudentProject(classId, sid, slug, varNum);
            if (destroyed) return;
            if (!res || res.ok === false) {
              throw new Error((res && res.error) || "Could not update student project assignment.");
            }
            reassignVariant = "";
            const stuObj = students.find((x) => String(x.student_id) === sid);
            const projObj = projects.find((x) => String(x.project_slug) === slug);
            setMsg(
              "Assigned " + (stuObj ? stuObj.full_name : "student") + " to " + (projObj ? projObj.title : slug) + ".",
              "ok"
            );
            await loadGrid(classId, { keepStatus: true, silent: true });
          } catch (e) {
            if (!destroyed) setMsg((e && e.message) || "Could not update student project assignment.", "error");
          } finally {
            assigningSingle = false;
            if (!destroyed) paintView();
          }
        }
      }, assigningSingle ? "Saving…" : "Update Student Project");

      return el("section", { class: "card stack pq-proj-assign-card", "data-section": "project-assignments", style: { gap: "12px" } },
        el("div", { class: "row", style: { flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px" } },
          el("div", null,
            el("div", { class: "eyebrow" }, "Project Assignment"),
            el("h3", null, "Random Draw & 12-Project Balance")
          ),
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
            el("span", { class: unassignedCount > 0 ? "pill warn" : "pill ok" },
              assignedCount + " / " + students.length + " assigned"
            ),
            el("label", { class: "pq-check-chip" }, reassignBox, "Reassign existing"),
            randomBtn
          )
        ),
        projects.length
          ? el("div", { class: "pq-proj-dist-grid" }, ...distChips)
          : el("div", { class: "small dim" }, "No project definitions loaded for this course yet."),
        students.length > 0 && projects.length > 0
          ? el("div", { class: "pq-proj-reassign-bar" },
              el("label", { class: "field" },
                el("span", { class: "small", style: { fontWeight: "700" } }, "Single-student reassignment"),
                stuSelect
              ),
              el("label", { class: "field" },
                el("span", { class: "small", style: { fontWeight: "700" } }, "Project"),
                projSelect
              ),
              el("label", { class: "field", style: { flex: "0 0 auto", minWidth: "110px" } },
                el("span", { class: "small", style: { fontWeight: "700" } }, "Variant (0–39)"),
                varInput
              ),
              assignOneBtn
            )
          : null
      );
    }

    function buildDemoToolCard(classId, openDraws, students) {
      const studentById = new Map(students.map((s) => [String(s.student_id || ""), s]));
      const activeDraws = (Array.isArray(openDraws) ? openDraws : []).filter((d) => d && (!d.status || d.status === "drawn"));

      const countInput = el("input", {
        type: "number",
        class: "input",
        min: "1",
        max: "20",
        step: "1",
        value: String(demoCount),
        "aria-label": "Number of students to draw",
        "data-field": "demo-draw-count",
        style: { width: "92px" },
        oninput: () => { demoCount = Math.max(1, Math.min(20, Number(countInput.value) || 1)); }
      });

      const weekInput = el("input", {
        type: "number",
        class: "input",
        min: "1",
        max: "14",
        step: "1",
        value: demoWeek,
        placeholder: "Optional",
        "aria-label": "Week number (optional)",
        "data-field": "demo-draw-week",
        style: { width: "100px" },
        oninput: () => { demoWeek = weekInput.value.trim(); }
      });

      const sessionInput = el("input", {
        type: "text",
        class: "input",
        value: demoSessionLabel,
        placeholder: "e.g. Week 5 Lab",
        "aria-label": "Session label (optional)",
        "data-field": "demo-session-label",
        style: { minWidth: "180px" },
        oninput: () => { demoSessionLabel = sessionInput.value; }
      });

      const drawBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        disabled: drawingDemos || students.length === 0,
        "data-action": "draw-demo-students",
        onclick: async () => {
          if (drawingDemos) return;
          if (!globalThis.PQCloud || typeof PQCloud.teacherDrawDemoStudents !== "function") {
            setMsg("Demo draw RPC client is not available yet.", "error");
            return;
          }
          const n = Math.max(1, Math.min(20, Math.round(Number(countInput.value) || 3)));
          let wk = null;
          if (demoWeek !== "") {
            const parsedWk = Number(demoWeek);
            if (!Number.isInteger(parsedWk) || parsedWk < 1 || parsedWk > 14) {
              setMsg("Week must be a whole number from 1 to 14 (or leave blank).", "warn");
              return;
            }
            wk = parsedWk;
          }
          const lbl = demoSessionLabel.trim() || null;
          drawingDemos = true;
          paintView();
          setMsg("Drawing " + n + " student" + (n === 1 ? "" : "s") + " (fewest demos first)…", "info");
          try {
            const res = await PQCloud.teacherDrawDemoStudents(classId, n, wk, lbl);
            if (destroyed) return;
            if (!res || res.ok === false) {
              throw new Error((res && res.error) || "Could not draw demo students.");
            }
            const drawnN = Number(res.drawn_count ?? (Array.isArray(res.draws) ? res.draws.length : 0));
            setMsg(
              drawnN > 0
                ? ("Drew " + drawnN + " student" + (drawnN === 1 ? "" : "s") + " for in-class demo.")
                : "No more eligible students to draw right now.",
              drawnN > 0 ? "ok" : "warn"
            );
            await loadGrid(classId, { keepStatus: true, silent: true });
          } catch (e) {
            if (!destroyed) setMsg((e && e.message) || "Could not draw demo students.", "error");
          } finally {
            drawingDemos = false;
            if (!destroyed) paintView();
          }
        }
      }, drawingDemos ? "Drawing…" : "Draw Students");

      const drawCards = activeDraws.map((d) => {
        const drawId = String(d.draw_id || d.id || "");
        const stuObj = studentById.get(String(d.student_id || "")) || null;
        const prevCount = d.previous_demo_count !== undefined && d.previous_demo_count !== null
          ? Number(d.previous_demo_count)
          : (stuObj ? resolveStudentDemoStats(stuObj).count : 0);
        const projNum = formatProjectNumber(d.project_number ?? (stuObj && stuObj.assignment && stuObj.assignment.project_number));
        const projTitle = d.project_title || (stuObj && stuObj.assignment && (stuObj.assignment.project_title || stuObj.assignment.title)) || d.project_slug || "Unassigned";
        const varIdx = d.variant_index !== undefined && d.variant_index !== null
          ? d.variant_index
          : (stuObj && stuObj.assignment ? stuObj.assignment.variant_index : null);

        if (!demoDrafts.has(drawId)) {
          demoDrafts.set(drawId, {
            score: d.score !== null && d.score !== undefined ? Number(d.score) : null,
            note: d.note ? String(d.note) : ""
          });
        }
        const draft = demoDrafts.get(drawId);
        const isBusy = busyDrawIds.has(drawId);

        const scoreBtns = [];
        const scoreGroup = el("div", { class: "pq-proj-score-group", role: "radiogroup", "aria-label": "Demo score for " + (d.full_name || "student") },
          ...DEMO_SCORE_RUBRIC.map((opt) => {
            const isOn = draft.score === opt.score;
            const btn = el("button", {
              type: "button",
              class: "pq-proj-score-btn " + opt.cls + (isOn ? " on" : ""),
              role: "radio",
              "aria-checked": String(isOn),
              "data-demo-score": String(opt.score),
              disabled: isBusy,
              onclick: () => {
                draft.score = opt.score;
                scoreBtns.forEach((b, idx) => {
                  const selected = DEMO_SCORE_RUBRIC[idx].score === draft.score;
                  b.classList.toggle("on", selected);
                  b.setAttribute("aria-checked", String(selected));
                });
              }
            }, opt.label);
            scoreBtns.push(btn);
            return btn;
          })
        );

        const noteInput = el("input", {
          type: "text",
          class: "input",
          value: draft.note,
          placeholder: "One-line feedback note (optional)",
          "aria-label": "Demo note for " + (d.full_name || "student"),
          "data-field": "demo-note",
          disabled: isBusy,
          oninput: () => { draft.note = noteInput.value; }
        });

        const saveDemoBtn = el("button", {
          type: "button",
          class: "btn blue sm",
          disabled: isBusy,
          "data-action": "save-demo-score",
          onclick: async () => {
            if (busyDrawIds.has(drawId)) return;
            if (draft.score !== 0 && draft.score !== 1 && draft.score !== 2) {
              setMsg("Choose a score (0, 1, or 2) for " + (d.full_name || "this student") + " before saving.", "warn");
              return;
            }
            if (!globalThis.PQCloud || typeof PQCloud.teacherScoreDemo !== "function") {
              setMsg("Demo scoring RPC client is not available yet.", "error");
              return;
            }
            busyDrawIds.add(drawId);
            paintView();
            setMsg("Saving demo score for " + (d.full_name || d.student_no || "student") + "…", "info");
            try {
              const res = await PQCloud.teacherScoreDemo(drawId, draft.score, draft.note.trim() || null);
              if (destroyed) return;
              if (!res || res.ok === false) {
                throw new Error((res && res.error) || "Could not save demo score.");
              }
              demoDrafts.delete(drawId);
              setMsg("Saved demo score (" + draft.score + "/2) for " + (d.full_name || d.student_no || "student") + ". Server grade updated.", "ok");
              await loadGrid(classId, { keepStatus: true, silent: true });
            } catch (e) {
              if (!destroyed) setMsg((e && e.message) || "Could not save demo score.", "error");
            } finally {
              busyDrawIds.delete(drawId);
              if (!destroyed) paintView();
            }
          }
        }, isBusy ? "Saving…" : "Save Demo Score");

        const absentBtn = el("button", {
          type: "button",
          class: "btn plain sm",
          disabled: isBusy,
          "data-action": "mark-demo-absent",
          onclick: async () => {
            if (busyDrawIds.has(drawId)) return;
            if (!globalThis.PQCloud || typeof PQCloud.teacherMarkDemoAbsentAndRedraw !== "function") {
              setMsg("Absent & redraw RPC client is not available yet.", "error");
              return;
            }
            busyDrawIds.add(drawId);
            paintView();
            setMsg("Marking " + (d.full_name || "student") + " absent and drawing replacement…", "info");
            try {
              const res = await PQCloud.teacherMarkDemoAbsentAndRedraw(drawId);
              if (destroyed) return;
              if (!res || res.ok === false) {
                throw new Error((res && res.error) || "Could not mark student absent.");
              }
              demoDrafts.delete(drawId);
              const rep = res.replacement_draw || null;
              const repText = rep && (rep.full_name || rep.student_no)
                ? (" Replacement drawn: " + (rep.full_name || rep.student_no) + ".")
                : " No replacement student available in this session.";
              setMsg((d.full_name || "Student") + " marked absent (draw count unchanged)." + repText, "ok");
              await loadGrid(classId, { keepStatus: true, silent: true });
            } catch (e) {
              if (!destroyed) setMsg((e && e.message) || "Could not mark student absent.", "error");
            } finally {
              busyDrawIds.delete(drawId);
              if (!destroyed) paintView();
            }
          }
        }, "Mark Absent & Redraw");

        const metaTags = [
          el("span", { class: "pill" }, "Previous demos: " + Math.max(0, Number(prevCount) || 0))
        ];
        if (d.week) metaTags.push(el("span", { class: "pill" }, "W" + d.week));
        if (d.session_label) metaTags.push(el("span", { class: "pill" }, d.session_label));

        return el("div", { class: "pq-proj-demo-card", "data-demo-draw-id": drawId },
          el("div", { class: "stack", style: { gap: "4px" } },
            el("div", { class: "row", style: { justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "6px" } },
              el("div", null,
                el("strong", null, d.full_name || "Student"),
                d.student_no ? el("span", { class: "mono small dim", style: { marginLeft: "6px" } }, d.student_no) : null
              ),
              el("div", { class: "row", style: { flexWrap: "wrap", gap: "4px" } }, ...metaTags)
            ),
            el("div", { class: "small dim" },
              (projNum ? projNum + " · " : "") + projTitle + (varIdx !== null && varIdx !== undefined ? (" · Var #" + varIdx) : "")
            )
          ),
          scoreGroup,
          noteInput,
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", justifyContent: "space-between" } },
            saveDemoBtn,
            absentBtn
          )
        );
      });

      return el("section", { class: "card stack pq-proj-demo-section", "data-section": "project-demos", style: { gap: "12px" } },
        el("div", null,
          el("div", { class: "eyebrow" }, "Random In-Class Demos"),
          el("h3", null, "Fair Demo Drawer & Rubric Scoring"),
          el("div", { class: "small dim" }, "Server picks students with the fewest demos first. Marking a student absent does not increase their draw count.")
        ),
        el("div", { class: "pq-proj-demo-controls" },
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Draw N students"),
            countInput
          ),
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Week"),
            weekInput
          ),
          el("label", { class: "field", style: { flex: "1 1 200px" } },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Session label"),
            sessionInput
          ),
          drawBtn
        ),
        drawCards.length
          ? el("div", { class: "pq-proj-demo-cards" }, ...drawCards)
          : el("div", { class: "small dim", "data-demo-empty": "true" }, "No students currently drawn. Click Draw Students to select the next presenters fairly.")
      );
    }

    function buildDataDropCard(classId, recentDrops, students) {
      const assignedStudents = students.filter((s) => s && s.assignment && s.assignment.project_slug);
      const selectableStudents = assignedStudents.length ? assignedStudents : students;
      if (!dropStudentId && selectableStudents.length) {
        dropStudentId = String(selectableStudents[0].student_id || "");
      } else if (dropStudentId && !selectableStudents.some((s) => String(s.student_id) === dropStudentId)) {
        dropStudentId = selectableStudents.length ? String(selectableStudents[0].student_id || "") : "";
      }

      const stuSelect = el("select", {
        class: "input",
        "aria-label": "Select presenting student for live data drop",
        "data-field": "drop-student",
        onchange: () => { dropStudentId = stuSelect.value; }
      }, ...selectableStudents.map((s) => {
        const sid = String(s.student_id || "");
        const assign = s.assignment && s.assignment.project_slug
          ? (" · " + (formatProjectNumber(s.assignment.project_number) || s.assignment.project_slug))
          : " · Unassigned";
        return el("option", { value: sid, selected: sid === dropStudentId },
          (s.student_no ? s.student_no + " — " : "") + (s.full_name || "Student") + assign
        );
      }));

      const phaseSelect = el("select", {
        class: "input",
        "aria-label": "Presentation phase",
        "data-field": "drop-phase",
        onchange: () => { dropPhase = phaseSelect.value === "final" ? "final" : "midterm"; }
      },
        el("option", { value: "midterm", selected: dropPhase === "midterm" }, "Midterm Presentation"),
        el("option", { value: "final", selected: dropPhase === "final" }, "Final Presentation")
      );

      const releaseBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        disabled: releasingDrop || assignedStudents.length === 0,
        "data-action": "release-data-drop",
        onclick: async () => {
          if (releasingDrop) return;
          const sid = stuSelect.value;
          const phase = phaseSelect.value === "final" ? "final" : "midterm";
          if (!sid) {
            setMsg("Select an assigned student first.", "warn");
            return;
          }
          if (!globalThis.PQCloud || typeof PQCloud.teacherReleaseDataDrop !== "function") {
            setMsg("Live data drop RPC client is not available yet.", "error");
            return;
          }
          releasingDrop = true;
          paintView();
          setMsg("Releasing unseen dataset variant…", "info");
          try {
            const res = await PQCloud.teacherReleaseDataDrop(classId, sid, phase);
            if (destroyed) return;
            if (!res || res.ok === false) {
              throw new Error((res && res.error) || "Could not release unseen dataset.");
            }
            const dropObj = res.drop || {};
            const stuObj = students.find((x) => String(x.student_id) === sid);
            const phaseText = phase === "final" ? "Final Presentation" : "Midterm Presentation";
            setMsg(
              "Released unseen dataset" +
                (dropObj.variant_index !== undefined && dropObj.variant_index !== null ? (" (Variant #" + dropObj.variant_index + ")") : "") +
                " for " + (stuObj ? stuObj.full_name : "student") + " (" + phaseText + ").",
              "ok"
            );
            await loadGrid(classId, { keepStatus: true, silent: true });
          } catch (e) {
            if (!destroyed) setMsg((e && e.message) || "Could not release unseen dataset.", "error");
          } finally {
            releasingDrop = false;
            if (!destroyed) paintView();
          }
        }
      }, releasingDrop ? "Releasing…" : "Release Unseen Dataset");

      const dropsList = Array.isArray(recentDrops) ? recentDrops : [];
      const dropCards = dropsList.map((drop) => {
        const dropId = String(drop.drop_id || drop.id || "");
        const phase = String(drop.phase || "midterm").toLowerCase() === "final" ? "final" : "midterm";
        const phaseLabel = phase === "final" ? "Final Presentation" : "Midterm Presentation";
        const isBusy = busyDropIds.has(dropId);

        if (!dropDrafts.has(dropId) || !dropDrafts.get(dropId).dirty) {
          dropDrafts.set(dropId, {
            live_change_task: drop.live_change_task ? String(drop.live_change_task) : "",
            live_change_status: drop.live_change_status ? String(drop.live_change_status).toLowerCase() : "",
            presentation_score: drop.presentation_score !== null && drop.presentation_score !== undefined
              ? String(formatCleanNumber(drop.presentation_score))
              : "",
            presentation_passed: typeof drop.presentation_passed === "boolean" ? drop.presentation_passed : null,
            teacher_note: drop.teacher_note ? String(drop.teacher_note) : "",
            dirty: false
          });
        }
        const draft = dropDrafts.get(dropId);

        // Live status badge
        let liveBadge = el("span", { class: "pill warn" }, "Waiting for student run");
        if (drop.submitted_at) {
          liveBadge = drop.output_passed === true
            ? el("span", { class: "pill ok" }, "Submitted: Passed")
            : el("span", { class: "pill bad" }, "Submitted: Failed");
        }

        const outSummary = formatOutputSummary(drop.submitted_output, drop.ops_count);
        const projNum = formatProjectNumber(drop.project_number);

        const taskInput = el("input", {
          type: "text",
          class: "input",
          value: draft.live_change_task,
          placeholder: "Describe the live change task given to the student",
          "aria-label": "Live change task description",
          "data-field": "live-change-task",
          disabled: isBusy,
          oninput: () => {
            draft.live_change_task = taskInput.value;
            draft.dirty = true;
          }
        });

        const lcButtons = [];
        const lcSeg = el("div", { class: "seg", role: "group", "aria-label": "Live change completed" },
          ...LIVE_CHANGE_OPTIONS.map((opt) => {
            const btn = el("button", {
              type: "button",
              class: draft.live_change_status === opt.value ? "on" : "",
              "aria-pressed": String(draft.live_change_status === opt.value),
              "data-live-change": opt.value,
              disabled: isBusy,
              onclick: () => {
                draft.live_change_status = opt.value;
                draft.dirty = true;
                lcButtons.forEach((b, idx) => {
                  const sel = LIVE_CHANGE_OPTIONS[idx].value === draft.live_change_status;
                  b.classList.toggle("on", sel);
                  b.setAttribute("aria-pressed", String(sel));
                });
              }
            }, opt.label);
            lcButtons.push(btn);
            return btn;
          })
        );

        const scoreInput = el("input", {
          type: "number",
          class: "input",
          min: "0",
          max: "100",
          step: "1",
          value: draft.presentation_score,
          placeholder: "0–100",
          "aria-label": "Presentation score (0 to 100)",
          "data-field": "presentation-score",
          disabled: isBusy,
          oninput: () => {
            draft.presentation_score = scoreInput.value.trim();
            draft.dirty = true;
          }
        });

        const passOpts = [
          { value: true, label: "Pass", attr: "pass" },
          { value: false, label: "Fail", attr: "fail" }
        ];
        const passButtons = [];
        const passSeg = el("div", { class: "seg", role: "group", "aria-label": phase === "final" ? "Final live presentation passed" : "Midterm presentation passed" },
          ...passOpts.map((opt) => {
            const btn = el("button", {
              type: "button",
              class: draft.presentation_passed === opt.value ? "on" : "",
              "aria-pressed": String(draft.presentation_passed === opt.value),
              "data-presentation-passed": opt.attr,
              disabled: isBusy,
              onclick: () => {
                draft.presentation_passed = opt.value;
                draft.dirty = true;
                passButtons.forEach((b, idx) => {
                  const sel = passOpts[idx].value === draft.presentation_passed;
                  b.classList.toggle("on", sel);
                  b.setAttribute("aria-pressed", String(sel));
                });
              }
            }, opt.label);
            passButtons.push(btn);
            return btn;
          })
        );

        const noteInput = el("input", {
          type: "text",
          class: "input",
          value: draft.teacher_note,
          placeholder: "Optional teacher note",
          "aria-label": "Optional teacher note",
          "data-field": "teacher-note",
          disabled: isBusy,
          oninput: () => {
            draft.teacher_note = noteInput.value;
            draft.dirty = true;
          }
        });

        const saveResultBtn = el("button", {
          type: "button",
          class: "btn blue sm",
          disabled: isBusy,
          "data-action": "save-drop-result",
          onclick: async () => {
            if (busyDropIds.has(dropId)) return;
            if (!["yes", "partly", "no"].includes(draft.live_change_status)) {
              setMsg("Select whether the live change was completed (Yes, Partly, or No).", "warn");
              return;
            }
            const scoreNum = Number(draft.presentation_score);
            if (draft.presentation_score === "" || !Number.isFinite(scoreNum) || scoreNum < 0 || scoreNum > 100) {
              setMsg("Enter a presentation score between 0 and 100.", "warn");
              return;
            }
            if (typeof draft.presentation_passed !== "boolean") {
              setMsg("Select Pass or Fail for this presentation before saving.", "warn");
              return;
            }
            if (!globalThis.PQCloud || typeof PQCloud.teacherScoreDataDrop !== "function") {
              setMsg("Presentation scoring RPC client is not available yet.", "error");
              return;
            }
            busyDropIds.add(dropId);
            paintView();
            setMsg("Saving presentation result and updating server grade…", "info");
            try {
              const res = await PQCloud.teacherScoreDataDrop(
                dropId,
                draft.live_change_task.trim() || null,
                draft.live_change_status,
                scoreNum,
                draft.presentation_passed,
                draft.teacher_note.trim() || null
              );
              if (destroyed) return;
              if (!res || res.ok === false) {
                throw new Error((res && res.error) || "Could not save presentation result.");
              }
              draft.dirty = false;
              setMsg(
                "Saved " + phaseLabel + " result for " + (drop.full_name || drop.student_no || "student") +
                  " (" + (draft.presentation_passed ? "Pass" : "Fail") + ", " + formatCleanNumber(scoreNum) + "%). Server grade updated.",
                "ok"
              );
              await loadGrid(classId, { keepStatus: true, silent: true });
            } catch (e) {
              if (!destroyed) setMsg((e && e.message) || "Could not save presentation result.", "error");
            } finally {
              busyDropIds.delete(dropId);
              if (!destroyed) paintView();
            }
          }
        }, isBusy ? "Saving…" : "Save Presentation Result");

        return el("div", { class: "pq-proj-drop-card", "data-drop-id": dropId, "data-drop-phase": phase },
          el("div", { class: "row", style: { justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" } },
            el("div", { class: "row", style: { flexWrap: "wrap", gap: "6px", alignItems: "center" } },
              el("strong", null, drop.full_name || "Student"),
              drop.student_no ? el("span", { class: "mono small dim" }, drop.student_no) : null,
              projNum || drop.project_title
                ? el("span", { class: "small dim" }, (projNum ? projNum + " " : "") + (drop.project_title || drop.project_slug || ""))
                : null
            ),
            el("div", { class: "row", style: { flexWrap: "wrap", gap: "5px", alignItems: "center" } },
              el("span", { class: phase === "final" ? "pill blue" : "pill" }, phaseLabel),
              drop.variant_index !== null && drop.variant_index !== undefined
                ? el("span", { class: "pill yolk" }, "Unseen Var #" + drop.variant_index)
                : null,
              liveBadge,
              drop.scored_at ? el("span", { class: "pill ok" }, "Scored") : null
            )
          ),
          el("div", { class: "row small dim", style: { flexWrap: "wrap", gap: "12px" } },
            el("span", null, "Released: " + formatReviewTimestamp(drop.released_at)),
            el("span", null, "Elapsed: " + (drop.submitted_at ? formatElapsedSeconds(drop.elapsed_seconds) : "Waiting…")),
            drop.submitted_at ? el("span", null, "Submitted: " + formatReviewTimestamp(drop.submitted_at)) : null
          ),
          drop.submitted_at
            ? el("div", { class: "pq-proj-output-summary", title: outSummary.full || null }, outSummary.short)
            : null,
          el("div", { class: "pq-proj-drop-form" },
            el("label", { class: "field" },
              el("span", { class: "small", style: { fontWeight: "700" } }, "Live change task"),
              taskInput
            ),
            el("div", { class: "field" },
              el("span", { class: "small", style: { fontWeight: "700" } }, "Live change completed"),
              lcSeg
            ),
            el("label", { class: "field" },
              el("span", { class: "small", style: { fontWeight: "700" } }, "Presentation score (0–100)"),
              scoreInput
            ),
            el("div", { class: "field" },
              el("span", { class: "small", style: { fontWeight: "700" } },
                phase === "final" ? "Final live presentation passed" : "Midterm presentation passed"
              ),
              passSeg
            ),
            el("label", { class: "field" },
              el("span", { class: "small", style: { fontWeight: "700" } }, "Teacher note (optional)"),
              noteInput
            )
          ),
          el("div", { class: "row", style: { justifyContent: "flex-end", alignItems: "center", gap: "8px" } },
            saveResultBtn
          )
        );
      });

      return el("section", { class: "card stack pq-proj-drops-section", "data-section": "project-data-drops", style: { gap: "12px" } },
        el("div", null,
          el("div", { class: "eyebrow" }, "Midterm & Final Presentations"),
          el("h3", null, "Live Data Drop Control"),
          el("div", { class: "small dim" }, "Release a brand-new unseen dataset to the presenting student. Server records elapsed time from release to submission.")
        ),
        el("div", { class: "pq-proj-drop-controls" },
          el("label", { class: "field", style: { flex: "1 1 220px" } },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Presenting student"),
            stuSelect
          ),
          el("label", { class: "field" },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Phase"),
            phaseSelect
          ),
          releaseBtn
        ),
        assignedStudents.length === 0 && students.length > 0
          ? el("div", { class: "note warn small" }, "Assign projects to students before releasing unseen datasets.")
          : null,
        dropCards.length
          ? el("div", { class: "pq-proj-drop-list" }, ...dropCards)
          : el("div", { class: "small dim", "data-drops-empty": "true" }, "No unseen datasets released for this class yet.")
      );
    }

    function paintView() {
      if (destroyed) return;
      if (getActiveCourseId() === "cp1") {
        renderCp1Notice();
        return;
      }
      paintHeader();
      if (!selectedClass) {
        const courseShort = getCourseShortTitle();
        topHost.replaceChildren();
        gridCard.classList.add("hide");
        noticeHost.replaceChildren(
          el("div", { class: "note warn" }, "No class is set up for " + courseShort + " yet. Create a class in the Class Access tab first.")
        );
        return;
      }
      if (!gridData) return;

      noticeHost.replaceChildren();
      gridCard.classList.remove("hide");

      const classId = selectedClass.class_id || selectedClass.id;
      const students = Array.isArray(gridData.students) ? gridData.students : [];
      const projects = getOrderedProjectsList(gridData);
      const openDraws = Array.isArray(gridData.open_draws) ? gridData.open_draws : [];
      const recentDrops = collectRecentDrops(gridData);
      const assignedCount = students.filter((s) => s && s.assignment && s.assignment.project_slug).length;
      const passedCount = students.filter((s) => s && s.grade && s.grade.project_passed === true).length;

      const kpiGrid = el("div", { class: "pq-pacing-kpis pq-proj-kpis" },
        el("div", { class: "statbox" }, el("b", null, assignedCount + " / " + students.length), el("span", null, "Projects assigned")),
        el("div", { class: "statbox" }, el("b", null, String(openDraws.length)), el("span", null, "Open demo draws")),
        el("div", { class: "statbox" }, el("b", null, String(recentDrops.length)), el("span", null, "Data drops released")),
        el("div", { class: "statbox" }, el("b", null, passedCount + " / " + students.length), el("span", null, "Project passed"))
      );

      topHost.replaceChildren(
        kpiGrid,
        buildPolicyCard(classId),
        buildAssignmentCard(classId, projects, students),
        buildDemoToolCard(classId, openDraws, students),
        buildDataDropCard(classId, recentDrops, students)
      );
      renderStudentGridTable();
    }

    async function loadGrid(classId, optsLoad = {}) {
      if (destroyed) return;
      if (!globalThis.PQCloud || typeof PQCloud.teacherGetProjectGrid !== "function") {
        topHost.replaceChildren();
        gridCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "note warn" }, "Term Projects RPC client is not available yet."));
        return;
      }
      const reqId = ++loadSeq;
      if (!optsLoad.keepStatus) setMsg("");
      if (!optsLoad.silent) {
        topHost.replaceChildren();
        gridCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "small dim", role: "status" }, "Loading term projects data…"));
      }
      try {
        const res = await PQCloud.teacherGetProjectGrid(classId);
        if (destroyed || reqId !== loadSeq) return;
        if (!res || res.ok === false) {
          throw new Error((res && res.error) || "Could not load term projects grid.");
        }
        gridData = res;
        if (!policyDirty) {
          draftPolicy = normalizeProjectPolicy(res.policy);
        }
        paintView();
      } catch (e) {
        if (destroyed || reqId !== loadSeq) return;
        if (optsLoad.silent && gridData) {
          paintView();
          return;
        }
        gridData = null;
        paintHeader();
        topHost.replaceChildren();
        gridCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "note bad" }, "Term projects error: " + ((e && e.message) || e)));
      }
    }

    async function loadAll(preferredClassId, optsAll = {}) {
      if (destroyed) return;
      if (!isVerifiedTeacher()) {
        topHost.replaceChildren();
        gridCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "note bad" }, "Teacher session ended."));
        return;
      }
      if (getActiveCourseId() === "cp1") {
        renderCp1Notice();
        return;
      }
      const silent = !!(optsAll && optsAll.silent && gridData);
      const reqId = ++loadSeq;
      if (!silent) {
        gridData = null;
        topHost.replaceChildren();
        gridCard.classList.add("hide");
        noticeHost.replaceChildren(el("div", { class: "small dim", role: "status" }, "Loading classes…"));
      }
      try {
        const ctx = await resolveCourseClassesForTeacher(preferredClassId || initialClassId);
        if (destroyed || reqId !== loadSeq) return;
        activeClasses = ctx.classes;
        selectedClass = ctx.selectedClass;
        paintHeader();
        if (!selectedClass) {
          paintView();
          return;
        }
        await loadGrid(selectedClass.class_id || selectedClass.id, { silent });
      } catch (e) {
        if (destroyed || reqId !== loadSeq) return;
        if (silent && gridData) return;
        noticeHost.replaceChildren(el("div", { class: "note bad" }, "Could not load classes: " + ((e && e.message) || e)));
      }
    }

    loadAll(initialClassId);

    return Object.freeze({
      el: root,
      refresh: () => loadAll(selectedClass ? (selectedClass.class_id || selectedClass.id) : initialClassId, { silent: true }),
      destroy() {
        destroyed = true;
        if (root.parentNode) root.remove();
      }
    });
  }

  // ------------------------------------------------------------------
  // 11. Frozen Public Export: window.PQTeacher
  // ------------------------------------------------------------------
  const PQTeacher = Object.freeze({
    isTeacher: isVerifiedTeacher,
    isDemoMode,
    canMutate,
    guardMutation,
    renderBanner,
    renderCourseSwitcher,
    setActiveCourse,
    mountBar,
    renderClassManager,
    renderCurriculumDashboard,
    renderLeagueAnalytics,
    renderCalendarPolicy,
    renderPacingGrades,
    renderReviewAccess,
    renderProjectManager,
    fetchAnswerKey,
    clearCache: clearPrivateCache,
    Projector
  });

  Object.defineProperty(globalThis, "PQTeacher", {
    value: PQTeacher,
    writable: false,
    configurable: false,
    enumerable: true
  });
  ensureRoleHook();
})();
