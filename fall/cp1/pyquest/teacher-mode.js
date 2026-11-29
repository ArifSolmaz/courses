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

  function renderAdaptivePanel({ kind, key, showSolution, showExplain, onTraceDemo }) {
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
  function resolveCapabilities(config) {
    const kind = String(config.kind || "code");
    const hasKey = !!config.itemId;
    const hasUse = typeof config.onUseSolution === "function";
    const hasRun = typeof config.onRunSolution === "function";
    const hasStep = typeof config.onStepThrough === "function";
    const hasReset = typeof config.onResetDemo === "function";

    const defaults = {
      showSolution: hasKey && kind !== "sandbox" && kind !== "class-battle",
      explain: hasKey && kind !== "sandbox" && kind !== "class-battle",
      useSolution: hasKey && hasUse && ["code", "bug", "bot", "parsons", "golf", "professor", "bugbot", "escape"].includes(kind),
      runSolution: hasRun && ["code", "bug", "bot", "parsons", "golf", "professor", "bugbot"].includes(kind),
      stepThrough: hasStep,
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
      const cls = tone === "error" ? "note bad" : tone === "ok" ? "note ok" : "note";
      statusChip.className = cls + " small pq-teacher-status";
      statusChip.textContent = text;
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
      if (stepBtn) stepBtn.disabled = busy;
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
      if (busy || typeof config.onStepThrough !== "function") return;
      busy = true;
      syncButtons();
      try {
        let key = explicitKey || loadedKey;
        let code = explicitCode;
        if (!code && config.itemId) {
          key = await loadKey();
          code = getSolutionPayload(kind, key);
        }
        if (!code && typeof config.getEditorCode === "function") {
          code = config.getEditorCode();
        }
        setStatus("Preparing step-through demo (not graded)…", "info");
        await config.onStepThrough(code, key);
        setStatus("Step-through demo ready — no XP or progress recorded", "ok");
      } catch (e) {
        setStatus(e && e.message ? e.message : "Could not step through demo.", "error");
      } finally {
        busy = false;
        syncButtons();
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
          const payload = key ? getSolutionPayload(kind, key) : (typeof config.getEditorCode === "function" ? config.getEditorCode() : "");
          if (key && !payload) throw new Error("No runnable demo solution is stored for this item.");
          if (typeof config.onUseSolution === "function" && payload) {
            await config.onUseSolution(payload, key);
            lastLoadedSolution = payload;
          }
          setStatus("Running teacher demo (not graded)…", "info");
          await config.onRunSolution(payload, key);
          setStatus("Demo run complete — no XP or progress recorded", "ok");
        } catch (e) {
          setStatus(e && e.message ? e.message : "Could not run demo solution.", "error");
        } finally {
          busy = false;
          syncButtons();
        }
      });
    }

    if (stepBtn) {
      stepBtn.addEventListener("click", () => {
        if (destroyed) return;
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
  // 7. Frozen Public Export: window.PQTeacher
  // ------------------------------------------------------------------
  const PQTeacher = Object.freeze({
    isTeacher: isVerifiedTeacher,
    isDemoMode,
    canMutate,
    guardMutation,
    renderBanner,
    mountBar,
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
