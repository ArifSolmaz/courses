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
    if (kind === "decompose") return key.runnable_code || key.solution || null;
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
      useSolution: hasKey && hasUse && ["code", "bug", "bot", "parsons", "decompose", "golf", "professor", "bugbot", "escape"].includes(kind),
      runSolution: hasRun && ["code", "bug", "bot", "parsons", "decompose", "golf", "professor", "bugbot"].includes(kind),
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
        onRunDemo: caps.runSolution ? async (code, key) => {
          if (busy || typeof config.onRunSolution !== "function") return;
          busy = true;
          syncButtons();
          try {
            setStatus("Running teacher demo (not graded)…", "info");
            await config.onRunSolution(code, key);
            setStatus("Demo run complete — no XP or progress recorded", "ok");
          } catch (e) {
            setStatus(e && e.message ? e.message : "Could not run demo solution.", "error");
          } finally {
            busy = false;
            syncButtons();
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
          code = getRunnablePayload(kind, key);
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
          const usePayload = key ? getSolutionPayload(kind, key) : (typeof config.getEditorCode === "function" ? config.getEditorCode() : "");
          const runPayload = key ? getRunnablePayload(kind, key) : usePayload;
          if (key && !runPayload) throw new Error("No runnable demo solution is stored for this item.");
          if (typeof config.onUseSolution === "function" && usePayload) {
            await config.onUseSolution(usePayload, key);
            lastLoadedSolution = usePayload;
          }
          setStatus("Running teacher demo (not graded)…", "info");
          await config.onRunSolution(runPayload, key);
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
  // 7. Teacher-Only Class Access Management Panel (Part V)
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

  // ------------------------------------------------------------------
  // 7b. Class list (student number + PIN sign-in) for one class
  // ------------------------------------------------------------------

  // Accepts pasted CSV/TSV/semicolon lines: "number, full name" or
  // "number; first name; last name". A first row without digits is a header.
  function parseRosterText(text) {
    const rows = [];
    const lines = String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    lines.forEach((line, i) => {
      const cells = line.split(/\t|;|,/).map((c) => c.trim().replace(/^"|"$/g, "")).filter((c) => c !== "");
      if (cells.length < 2) return;
      if (i === 0 && !/\d/.test(cells[0])) return; // header row
      rows.push({ student_no: cells[0].replace(/\s+/g, ""), full_name: cells.slice(1).join(" ").replace(/\s+/g, " ") });
    });
    return rows;
  }

  function csvCell(v) {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function downloadCsv(filename, header, rows) {
    const body = [header].concat(rows).map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob(["﻿" + body], { type: "text/csv;charset=utf-8" });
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
    const url = location.origin + location.pathname;
    const slips = pins.map((p) =>
      '<div class="slip"><div class="cls">' + escHtml(cls.display_name || cls.course_key || "") + '</div>' +
      '<div class="name">' + escHtml(p.full_name) + '</div>' +
      '<table><tr><td>Address</td><td>' + escHtml(url) + '</td></tr>' +
      (activeCode ? '<tr><td>Class code</td><td><b>' + escHtml(activeCode) + '</b></td></tr>' : '') +
      '<tr><td>Student number</td><td><b>' + escHtml(p.student_no) + '</b></td></tr>' +
      '<tr><td>PIN</td><td><b class="pin">' + escHtml(p.pin) + '</b></td></tr></table>' +
      '<div class="note">Keep your PIN private. Ask your teacher for a new one if you lose it.</div></div>'
    ).join("");
    w.document.write(
      '<!doctype html><html><head><meta charset="utf-8"><title>PIN slips · ' + escHtml(cls.course_key || "") + '</title><style>' +
      'body{font-family:system-ui,sans-serif;margin:12mm;color:#111}' +
      '.grid{display:grid;grid-template-columns:1fr 1fr;gap:0}' +
      '.slip{border:1px dashed #999;padding:5mm;break-inside:avoid;font-size:11pt}' +
      '.cls{font-size:9pt;color:#555}.name{font-weight:700;font-size:12pt;margin:2mm 0}' +
      'td{padding:1mm 3mm 1mm 0;vertical-align:top}td:first-child{color:#555;white-space:nowrap}' +
      '.pin{font-family:monospace;font-size:14pt;letter-spacing:.12em}.note{font-size:8pt;color:#555;margin-top:2mm}' +
      '@media print{.noprint{display:none}body{margin:8mm}}' +
      '</style></head><body><p class="noprint"><button onclick="print()">Print</button> Cut along the dashed lines.</p>' +
      '<div class="grid">' + slips + '</div></body></html>'
    );
    w.document.close();
    return true;
  }

  function renderRosterSection(cls, activeCode, setMsg, reloadOverview) {
    const classId = cls.class_id || cls.id;
    const required = !!cls.roster_required;
    const count = Number(cls.roster_count) || 0;
    const wrap = el("div", { class: "stack", style: { gap: "8px", padding: "10px 12px", background: "var(--sunk)", borderRadius: "6px" } });
    const pinHost = el("div", { class: "stack", style: { gap: "6px" } });
    const tableHost = el("div", { class: "stack", style: { gap: "6px" } });
    let lastRoster = null;

    function showPins(pins, title) {
      if (!pins || !pins.length) { pinHost.replaceChildren(); return; }
      const printBtn = el("button", { type: "button", class: "btn blue sm", onclick: () => {
        if (!printPinSlips(cls, activeCode, pins)) setMsg("Allow pop-ups for this page to print the slips.", "error");
      } }, "Print PIN slips");
      const csvBtn = el("button", { type: "button", class: "btn plain sm", onclick: () => {
        downloadCsv((cls.course_key || "class") + "-pins.csv", ["student_no", "full_name", "pin"], pins.map((p) => [p.student_no, p.full_name, p.pin]));
      } }, "Download PINs (CSV)");
      pinHost.replaceChildren(
        el("div", { class: "note warn small" },
          el("b", null, title + ": "),
          pins.length + " PIN" + (pins.length === 1 ? "" : "s") + ". They are shown only now; the server keeps only a hash. Print or download them before leaving this page."),
        el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap" } }, printBtn, csvBtn)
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
        const fmt = (t) => t ? new Date(t).toLocaleString() : "—";
        const rows = students.map((s) => {
          const resetBtn = el("button", { type: "button", class: "btn plain sm", disabled: !s.active, onclick: async () => {
            if (!window.confirm("Give " + s.full_name + " a new PIN? Their old PIN stops working and they are signed out everywhere.")) return;
            resetBtn.disabled = true;
            try {
              const r = await PQCloud.teacherResetRosterPins(classId, [s.student_no]);
              if (!r || !r.ok) throw new Error((r && r.error) || "Could not reset the PIN.");
              showPins(r.new_pins || [], "New PIN for " + s.full_name);
              setMsg("New PIN created for " + s.full_name + ".", "ok");
              loadRoster();
            } catch (e) {
              setMsg((e && e.message) || "Could not reset the PIN.", "error");
              resetBtn.disabled = false;
            }
          } }, "New PIN");
          const status = !s.active ? "Removed" : s.locked ? "Locked (wrong PINs)" : s.last_login_at ? "Active" : "Not signed in yet";
          return el("tr", { style: s.active ? null : { opacity: "0.55" } },
            el("td", { class: "mono" }, s.student_no),
            el("td", null, s.full_name),
            el("td", { class: "small" }, status),
            el("td", { class: "small" }, fmt(s.last_login_at)),
            el("td", { class: "mono" }, String(s.graded_solved || 0)),
            el("td", { class: "mono" }, String(s.xp || 0)),
            el("td", null, resetBtn)
          );
        });
        tableHost.replaceChildren(
          el("div", { style: { overflowX: "auto" } },
            el("table", { class: "small", style: { width: "100%", borderCollapse: "collapse" } },
              el("thead", null, el("tr", null,
                ["No", "Name", "Status", "Last sign-in", "Solved", "XP", ""].map((h) => el("th", { style: { textAlign: "left", padding: "4px 6px" } }, h))
              )),
              el("tbody", null, rows)
            )
          )
        );
      } catch (e) {
        tableHost.replaceChildren(el("div", { class: "note bad small" }, (e && e.message) || "Could not load the class list."));
      }
    }

    const listInput = el("textarea", {
      class: "input mono",
      rows: "5",
      spellcheck: "false",
      placeholder: "Paste from the class list (Excel or CSV), one student per line:\n2025001, Ada Yılmaz\n2025002; Can; Demir",
      "aria-label": "Class list to upload",
      style: { width: "100%", minHeight: "90px" }
    });
    const replaceBox = el("input", { type: "checkbox", id: "pq-roster-replace-" + classId });
    const uploadBtn = el("button", { type: "button", class: "btn blue sm", onclick: async () => {
      const rows = parseRosterText(listInput.value);
      if (!rows.length) { setMsg("No students found. Use one line per student: number, full name.", "error"); return; }
      uploadBtn.disabled = true;
      setMsg("Uploading " + rows.length + " students…", "info");
      try {
        const res = await PQCloud.teacherImportRoster(classId, rows, replaceBox.checked);
        if (!res || !res.ok) throw new Error((res && res.error) || "Could not upload the class list.");
        const rejected = Array.isArray(res.rejected) ? res.rejected : [];
        setMsg(
          "Class list saved: " + res.inserted + " new, " + res.updated + " updated" +
          (res.deactivated ? ", " + res.deactivated + " removed" : "") +
          (rejected.length ? ". Skipped " + rejected.length + " line(s) with an invalid number or name: " + rejected.map((r) => r.student_no || "?").join(", ") : "") + ".",
          rejected.length ? "error" : "ok"
        );
        listInput.value = "";
        showPins(res.new_pins || [], "New students");
        await loadRoster();
        // Update counts in place: a full refresh would hide the PINs shown above.
        const active = ((lastRoster && lastRoster.students) || []).filter((x) => x.active).length;
        countText.textContent = active + " student" + (active === 1 ? "" : "s") + " on the list";
        requireBtn.disabled = !required && active === 0;
        deleteBtn.disabled = showBtn.disabled = (lastRoster && lastRoster.students && lastRoster.students.length) ? false : true;
      } catch (e) {
        setMsg((e && e.message) || "Could not upload the class list.", "error");
      } finally {
        uploadBtn.disabled = false;
      }
    } }, "Upload class list");

    const requireBtn = el("button", { type: "button", class: required ? "btn plain sm" : "btn blue sm", disabled: !required && count === 0, onclick: async () => {
      const msg = required
        ? "Turn off student number + PIN sign-in? Students could then enter with the class code alone as guests."
        : "Require student number + PIN for this class? Anonymous guest passes for this class stop working; students on the class list sign in with their PIN.";
      if (!window.confirm(msg)) return;
      requireBtn.disabled = true;
      try {
        const res = await PQCloud.teacherSetRosterRequired(classId, !required);
        if (!res || !res.ok) throw new Error((res && res.error) || "Could not change the sign-in setting.");
        setMsg(!required ? "Student number + PIN sign-in is now required." : "Class-code-only entry is allowed again.", "ok");
        reloadOverview();
      } catch (e) {
        setMsg((e && e.message) || "Could not change the sign-in setting.", "error");
        requireBtn.disabled = false;
      }
    } }, required ? "Allow class code only" : "Require student number + PIN");

    const countText = el("div", { class: "small dim" }, count + " student" + (count === 1 ? "" : "s") + " on the list");
    const showBtn = el("button", { type: "button", class: "btn plain sm", disabled: count === 0, onclick: () => loadRoster() }, "Show class list");

    const exportBtn = el("button", { type: "button", class: "btn plain sm", onclick: async () => {
      if (!lastRoster) await loadRoster();
      const students = (lastRoster && lastRoster.students) || [];
      downloadCsv((cls.course_key || "class") + "-results.csv",
        ["student_no", "full_name", "active", "last_sign_in", "graded_solved", "graded_attempts", "items_done", "xp"],
        students.map((s) => [s.student_no, s.full_name, s.active ? "yes" : "no", s.last_login_at || "", s.graded_solved || 0, s.graded_attempts || 0, s.solved || 0, s.xp || 0]));
    } }, "Download results (CSV)");

    const deleteBtn = el("button", { type: "button", class: "btn plain sm", disabled: count === 0, onclick: async () => {
      const typed = window.prompt("End of term: this deletes the class list, PIN hashes, saved progress and graded attempts of every student in this class. Type DELETE to confirm.");
      if (typed === null) return;
      deleteBtn.disabled = true;
      try {
        const res = await PQCloud.teacherDeleteRoster(classId, typed.trim());
        if (!res || !res.ok) throw new Error((res && res.error) || "Could not delete the class list.");
        setMsg("Deleted " + res.deleted + " students and their data. Class-code entry is allowed again.", "ok");
        pinHost.replaceChildren();
        tableHost.replaceChildren();
        reloadOverview();
      } catch (e) {
        setMsg((e && e.message) || "Could not delete the class list.", "error");
        deleteBtn.disabled = false;
      }
    } }, "Delete class list…");

    wrap.append(
      el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
        el("div", { class: "grow" },
          el("div", { class: "eyebrow" }, "Class list · student number + PIN"),
          countText
        ),
        el("span", { class: required ? "pill ok" : "pill warn" }, required ? "PIN sign-in required" : "Class code only"),
        requireBtn
      ),
      listInput,
      el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
        uploadBtn,
        el("label", { class: "small dim", for: "pq-roster-replace-" + classId }, replaceBox, " Remove students who are not in this list")
      ),
      el("div", { class: "small dim" }, "New students get a 6-digit PIN. Existing students keep theirs; use New PIN if one is lost."),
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
    const root = el("section", {
      class: "card stack",
      "aria-label": "Class access management"
    });
    const statusBox = el("div", { class: "small", role: "status", "aria-live": "polite" });
    const listHost = el("div", { class: "stack" });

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
      const activeCode = cls.active_code && String(cls.active_code).trim() ? String(cls.active_code).trim() : null;
      const expired = !!cls.code_expired;
      const enrolledCount = Number(cls.enrolled_count) || 0;
      const activeGuestGrants = Number(cls.active_guest_grants) || 0;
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
              "Revoke all active guest passes for this class? Guest browsers will be asked to re-enter the current class code, while signed-in enrolled students stay enrolled."
            );
            if (!ok) return;
          }
          revokeGuestsBtn.disabled = true;
          setMsg("Revoking active guest passes…", "info");
          try {
            const res = await PQCloud.teacherRevokeGuestGrants(classId);
            if (!res || !res.ok) throw new Error((res && res.error) || "Could not revoke active guest passes.");
            const count = Number(res.revoked_count) || 0;
            setMsg(
              count > 0
                ? "Revoked " + count + " active guest pass" + (count === 1 ? "" : "es") + ". Signed-in students remain enrolled."
                : "No active guest passes needed revocation. Signed-in students remain enrolled.",
              "ok"
            );
            await loadOverview();
          } catch (e) {
            setMsg((e && e.message) || "Failed to revoke guest passes.", "error");
            revokeGuestsBtn.disabled = false;
          }
        }
      }, "Revoke active guest passes");

      const deactivateBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        disabled: !activeCode,
        onclick: async () => {
          if (typeof window !== "undefined" && typeof window.confirm === "function") {
            const ok = window.confirm("Deactivate the current access code? Existing signed-in students stay enrolled, and new guest passes or enrollments with the old code will stop until you set a new code.");
            if (!ok) return;
          }
          deactivateBtn.disabled = true;
          setMsg("Deactivating current access code…", "info");
          try {
            const res = await PQCloud.teacherDeactivateClassCodes(classId);
            if (!res || !res.ok) throw new Error((res && res.error) || "Could not deactivate access code.");
            setMsg("Access code deactivated. Existing signed-in student memberships were preserved.", "ok");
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
            setMsg("Access code rotated! Old code stops new guest passes and new enrollments while existing signed-in students remain enrolled.", "ok");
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
        el("div", { class: "small dim" }, "Rotating the code stops new guest passes and new enrollments with the old code while keeping existing signed-in students enrolled.")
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
        el("div", { class: "statbox" }, el("b", null, String(activeGuestGrants)), el("span", null, "Active guest passes")),
        el("div", { class: "statbox" }, el("b", null, String(Number(cls.roster_count) || 0)), el("span", null, "On class list")),
        ps ? el("div", { class: "statbox" }, el("b", null, String(ps.recent_active_7d || 0)), el("span", null, "Active (7 days)")) : null,
        ps ? el("div", { class: "statbox" }, el("b", null, String(Math.round(Number(ps.avg_solved) || 0))), el("span", null, "Avg items solved")) : null
      );

      return el("div", { class: "card stack", style: { gap: "12px" } },
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          el("div", { class: "grow" },
            el("div", { class: "eyebrow" }, (cls.course_key || "CP1") + (cls.academic_year ? " · " + cls.academic_year : "")),
            el("h3", null, cls.display_name || "CP1 — Computer Programming I")
          ),
          el("span", { class: open ? "pill ok" : "pill warn" }, open ? "Enrollment Open" : "Enrollment Closed"),
          toggleBtn
        ),
        stats,
        codeBanner,
        rotateForm,
        (globalThis.PQCloud && typeof PQCloud.teacherGetRoster === "function")
          ? renderRosterSection(cls, activeCode, setMsg, loadOverview)
          : null
      );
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
      listHost.replaceChildren(el("div", { class: "small dim" }, "Loading class overview…"));
      try {
        const res = await PQCloud.teacherGetClassOverview();
        if (destroyed) return;
        if (!res || !res.ok) throw new Error((res && res.error) || "Could not load class overview.");
        const classes = Array.isArray(res.classes) ? res.classes : [];
        if (!classes.length) {
          listHost.replaceChildren(el("div", { class: "note warn" }, "No active classes configured yet. Run the private Supabase migration to seed the CP1 class."));
          return;
        }
        listHost.replaceChildren(...classes.map(renderClassCard));
      } catch (e) {
        if (destroyed) return;
        listHost.replaceChildren(el("div", { class: "note bad" }, "Class overview error: " + ((e && e.message) || e)));
      }
    }

    const header = el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
      el("div", { class: "grow" },
        el("div", { class: "eyebrow" }, "Teacher Class Access Management"),
        el("h2", null, "Class Enrollment & Access Codes")
      ),
      el("button", { type: "button", class: "btn plain sm", onclick: () => loadOverview() }, "Refresh")
    );

    root.append(header, statusBox, listHost);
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
  // 8. Teacher-Only 14-Week Curriculum & Readiness Dashboard (Parts BK–BL)
  // ------------------------------------------------------------------
  function getAllBossDefs() {
    const out = [];
    const seen = new Set();
    const add = (b) => {
      if (!b || !b.id || seen.has(b.id)) return;
      seen.add(b.id);
      out.push(b);
    };
    if (globalThis.PQC && Array.isArray(PQC.bosses)) PQC.bosses.forEach(add);
    if (globalThis.PQC_BANKS && typeof PQC_BANKS === "object") {
      for (const chunk of Object.values(PQC_BANKS)) {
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
      const denied = el("div", { class: "note bad" }, "Teacher access required to view the CP1 curriculum & readiness matrix.");
      container.replaceChildren(denied);
      return Object.freeze({
        el: denied,
        update: () => {},
        destroy() { if (denied.parentNode) denied.remove(); }
      });
    }

    let destroyed = false;
    const root = el("section", {
      class: "card stack",
      "aria-label": "CP1 14-week curriculum and class readiness dashboard"
    });

    function paint(nextItems, nextProgress) {
      if (destroyed) return;
      const M = globalThis.PQMastery;
      const items = Array.isArray(nextItems) && nextItems.length
        ? nextItems
        : (M && typeof M.collectAllItems === "function" ? M.collectAllItems() : []);
      const studentRows = Array.isArray(nextProgress) ? nextProgress : [];
      const weeks = (globalThis.PQC_MATRIX && Array.isArray(PQC_MATRIX.WEEKS) && PQC_MATRIX.WEEKS.length)
        ? PQC_MATRIX.WEEKS
        : (M && typeof M.getWeeks === "function" ? M.getWeeks() : []);
      const bosses = getAllBossDefs();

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

          const fmt = M ? M.resolveItemFormat(it) : (it.kind || "code");
          if (fmt === "predict" || fmt === "concept") typeSplit.quiz++;
          else if (fmt === "bug") typeSplit.bug++;
          else if (fmt === "code") typeSplit.code++;
          else if (fmt === "decompose") typeSplit.decompose++;
          else typeSplit.other++;

          if (it.examTag || wk.finalExam) examTagged++;
        }

        const weekBosses = bosses.filter((b) => bossMatchesWeek(b, wk.week));
        const hasCoreFormats = typeSplit.quiz > 0 && typeSplit.bug > 0 && typeSplit.code > 0 && typeSplit.decompose > 0;
        const gapStatus = wkItems.length >= 10 && hasCoreFormats
          ? "Healthy"
          : (wkItems.length >= 4 && (typeSplit.code > 0 || typeSplit.bug > 0))
            ? "Partial"
            : "Gap";

        // Aggregate class mastery per CP1 week (Instructional indicator only!)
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
        el("div", { class: "statbox" }, el("b", null, String(totalCount)), el("span", null, "Total CP1 activities")),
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

      const tableWrap = el("div", { class: "scroll-x" },
        el("table", { class: "tbl" },
          el("thead", null,
            el("tr", null,
              el("th", null, "CP1 Week"),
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
      );

      const lowestClassWeeks = studentRows.length
        ? rowsData.slice().sort((a, b) => a.avgReadiness - b.avgReadiness).slice(0, 3)
        : [];

      const insightBox = gapWeeks.length
        ? el("div", { class: "note warn small" },
            el("strong", null, "Curriculum coverage gaps detected: "),
            gapWeeks.map((g) => "Week " + g.wk.week + " (" + g.wk.shortTitle + ")").join(", ") + "."
          )
        : lowestClassWeeks.length
          ? el("div", { class: "note small" },
              el("strong", null, "Suggested classroom review focus (lowest aggregate class readiness): "),
              lowestClassWeeks.map((w) => "Week " + w.wk.week + " " + w.wk.shortTitle + " (" + w.avgReadiness + "%)").join(" · ")
            )
          : el("div", { class: "note ok small" }, "All 14 official CP1 syllabus weeks have balanced multi-format curriculum coverage.");

      root.replaceChildren(
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
          el("div", { class: "grow" },
            el("div", { class: "eyebrow" }, "CP1 14-Week Curriculum & Readiness Matrix"),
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
  // 9. Frozen Public Export: window.PQTeacher
  // ------------------------------------------------------------------
  const PQTeacher = Object.freeze({
    isTeacher: isVerifiedTeacher,
    isDemoMode,
    canMutate,
    guardMutation,
    renderBanner,
    mountBar,
    renderClassManager,
    renderCurriculumDashboard,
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
