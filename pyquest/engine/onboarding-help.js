(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // PyQuest Arena — Onboarding, How-to-Play & Contextual Help Module
  // Loaded dynamically ONLY after server-verified class access.
  // ---------------------------------------------------------------------------

  const TOP3_COOLDOWN_MS = 3 * 60 * 60 * 1000; // 3 hours
  const TOP3_PROJECTOR_REFRESH_MS = 60 * 1000; // 60 seconds live projector refresh
  const TOP3_AUTO_CHECK_MS = 5 * 60 * 1000; // 5-minute passive eligibility check
  const SAFE_SPOTLIGHT_HASHES = Object.freeze(new Set(["", "#", "#home", "#league", "#profile", "#campaign"]));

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
        if (id) return String(id).trim().toLowerCase();
      }
    } catch {}
    try {
      const cloud = globalThis.PQCloud;
      if (cloud && typeof cloud.getActiveCourseId === "function") {
        const id = cloud.getActiveCourseId();
        if (id) return String(id).trim().toLowerCase();
      }
    } catch {}
    const pack = getActivePack();
    if (pack && pack.course_id) return String(pack.course_id).trim().toLowerCase();
    return "default";
  }

  function getStorageKey() {
    try {
      const plat = globalThis.PQPlatform;
      if (plat && typeof plat.storageKey === "function") {
        return plat.storageKey("onboarding");
      }
    } catch {}
    return "pyquest-platform-onboarding-v1:" + getActiveCourseId();
  }

  function getTop3StorageKey() {
    try {
      const plat = globalThis.PQPlatform;
      if (plat && typeof plat.storageKey === "function") {
        return plat.storageKey("top3");
      }
    } catch {}
    return "pyquest-platform-top3-v1:" + getActiveCourseId();
  }

  function getCourseShortTitle() {
    const pack = getActivePack();
    if (pack && pack.shortTitle) return String(pack.shortTitle);
    if (pack && pack.course_key) return String(pack.course_key);
    const m = globalThis.PQC_MATRIX;
    if (m && m.COURSE) return String(m.COURSE);
    const cid = getActiveCourseId();
    return cid && cid !== "default" ? cid.toUpperCase() : "Course";
  }

  function getCourseTitle() {
    const pack = getActivePack();
    if (pack && pack.title) return String(pack.title);
    const m = globalThis.PQC_MATRIX;
    if (m && m.COURSE_TITLE) return String(m.COURSE_TITLE);
    return getCourseShortTitle();
  }

  function getCourseTagline() {
    const pack = getActivePack();
    if (pack && pack.tagline) return String(pack.tagline);
    return "";
  }

  function getCourseWeeks() {
    const pack = getActivePack();
    if (pack && Array.isArray(pack.weeks) && pack.weeks.length) return pack.weeks;
    const m = globalThis.PQC_MATRIX;
    if (m && Array.isArray(m.WEEKS) && m.WEEKS.length) return m.WEEKS;
    if (globalThis.PQMastery && typeof PQMastery.getWeeks === "function") {
      const w = PQMastery.getWeeks();
      if (Array.isArray(w) && w.length) return w;
    }
    return [];
  }

  function getCourseWeekCount() {
    return getCourseWeeks().length;
  }

  function getCourseNavEntries() {
    const pack = getActivePack();
    if (pack && Array.isArray(pack.navigation) && pack.navigation.length) {
      return pack.navigation.filter((n) => n && typeof n === "object" && !n.teacherOnly);
    }
    return [
      { route: "home", icon: "campaign", label: "Campaign" },
      { route: "arena", icon: "arena", label: "Arena" },
      { route: "sandbox", icon: "sandbox", label: "Sandbox" },
      { route: "final-prep", icon: "star", label: "Exam Prep" }
    ];
  }

  function getModeTip(modeKey) {
    const k = String(modeKey || "").trim();
    const shortTitle = getCourseShortTitle();
    const tips = {
      bughunt: "Click the line where the bug actually occurs.",
      sandbox: "Write Python, press RUN, and inspect the output.",
      arena: "Solve randomized challenges and build your score.",
      "final-prep": "Practice across the full " + shortTitle + " curriculum and identify topics that need more work.",
      decompose: "Put the steps in order, then see how they turn into Python.",
      "structure-lab": "Implement each data structure cleanly from scratch and test edge cases.",
      "trace-it": "Follow pointer, index, and structure changes one step at a time.",
      "complexity-lab": "Compare operation counts as input size grows to identify Big-O behavior.",
      "algo-arena": "Practice visual data-structure and algorithm drills step by step.",
      "graph-quest": "Trace frontier expansion, visited sets, and shortest paths carefully.",
      projects: "Build and test each pipeline stage one step at a time."
    };
    return tips[k] || null;
  }

  const MODE_TIPS = Object.freeze({
    bughunt: "Click the line where the bug actually occurs.",
    sandbox: "Write Python, press RUN, and inspect the output.",
    arena: "Solve randomized challenges and build your score.",
    "final-prep": "Practice across the full course curriculum and identify topics that need more work.",
    decompose: "Put the steps in order, then see how they turn into Python.",
    "structure-lab": "Implement each data structure cleanly from scratch and test edge cases.",
    "trace-it": "Follow pointer, index, and structure changes one step at a time.",
    "complexity-lab": "Compare operation counts as input size grows to identify Big-O behavior.",
    "algo-arena": "Practice visual data-structure and algorithm drills step by step.",
    "graph-quest": "Trace frontier expansion, visited sets, and shortest paths carefully.",
    projects: "Build and test each pipeline stage one step at a time."
  });

  const CONTROL_TIPS = Object.freeze({
    run: "Execute your Python code.",
    step: "Follow your program one step at a time.",
    teach: "Review the concept without immediately revealing the answer.",
    similar: "Test whether you really understood the idea.",
    harder: "Try a more difficult version of this skill."
  });

  function describeNavMode(nav, shortTitle, weekCount) {
    const route = String(nav.route || "").toLowerCase();
    const label = String(nav.label || route || "Practice");
    const sub = nav.tileSub ? String(nav.tileSub) : "";

    const byRoute = {
      home: {
        icon: "🎯",
        desc: weekCount > 1
          ? ("Follow " + shortTitle + " in order from Week 1 to Week " + weekCount + ".")
          : ("Follow " + shortTitle + " in order.")
      },
      "final-prep": {
        icon: "🎓",
        desc: "Review weak areas and practice across " + shortTitle + "."
      },
      decompose: {
        icon: "📐",
        desc: /pipeline/i.test(label)
          ? "Plan multi-stage program pipelines before writing code."
          : "Plan algorithms step by step before writing code."
      },
      "sensor-project": {
        icon: "🌡️",
        desc: "Build the guided data pipeline project stage by stage."
      },
      projects: {
        icon: "🏗️",
        desc: "Build multi-step " + shortTitle + " programming projects."
      },
      arena: {
        icon: "⚔️",
        desc: "Practice randomized challenges."
      },
      lab: {
        icon: "🧩",
        desc: "Solve programming and logic puzzles."
      },
      bugs: {
        icon: "🐞",
        desc: "Find and fix broken Python code."
      },
      bots: {
        icon: "🤖",
        desc: "Guide robots through grid challenges with Python."
      },
      boss: {
        icon: "🏆",
        desc: "Test your skills on multi-topic boss challenges."
      },
      sandbox: {
        icon: "🧪",
        desc: "Experiment with Python freely."
      },
      "structure-lab": {
        icon: "🧱",
        desc: "Build core data structures from scratch."
      },
      "trace-it": {
        icon: "🔎",
        desc: "Step through pointers, states, and algorithm invariants."
      },
      "complexity-lab": {
        icon: "📈",
        desc: "Measure operation counts and Big-O growth."
      },
      "algo-arena": {
        icon: "⚡",
        desc: "Practice visual data-structure and algorithm drills."
      },
      "graph-quest": {
        icon: "🗺️",
        desc: "Solve BFS, DFS, and grid traversal problems."
      }
    };

    const hit = byRoute[route];
    return Object.freeze({
      route,
      icon: (nav.emoji || (hit && hit.icon) || "🐍"),
      title: label,
      desc: nav.desc || (hit && hit.desc) || (sub ? (sub + ".") : ("Practice " + label + " activities."))
    });
  }

  function getPracticeModes({ includeSandbox = false, maxCount = 6 } = {}) {
    const shortTitle = getCourseShortTitle();
    const weekCount = getCourseWeekCount();
    const nav = getCourseNavEntries();
    const skip = new Set(["profile", "league", "teacher", "courses"]);
    if (!includeSandbox) skip.add("sandbox");

    const modes = [];
    for (const item of nav) {
      const route = String(item.route || "").toLowerCase();
      if (!route || skip.has(route)) continue;
      modes.push(describeNavMode(item, shortTitle, weekCount));
    }

    if (maxCount && modes.length > maxCount) {
      // Keep Campaign first and Exam Prep last when trimming to a compact onboarding list
      const homeItem = modes.find((m) => m.route === "home");
      const prepItem = modes.find((m) => m.route === "final-prep");
      const middle = modes.filter((m) => m !== homeItem && m !== prepItem);
      const compact = [];
      if (homeItem) compact.push(homeItem);
      const midSlots = Math.max(0, maxCount - (homeItem ? 1 : 0) - (prepItem ? 1 : 0));
      compact.push(...middle.slice(0, midSlots));
      if (prepItem) compact.push(prepItem);
      return Object.freeze(compact);
    }
    return Object.freeze(modes);
  }

  const COACH_TOOLS = Object.freeze([
    Object.freeze({ name: "Hint", desc: "Get a small next step." }),
    Object.freeze({ name: "Teach Me", desc: "Review the concept without seeing the answer first." }),
    Object.freeze({ name: "Refresh Topic", desc: "Read a short example and common mistake." }),
    Object.freeze({ name: "Why?", desc: "Learn what went wrong after a mistake." })
  ]);

  function getHowToSections() {
    const shortTitle = getCourseShortTitle();
    const allModes = getPracticeModes({ includeSandbox: true, maxCount: 0 });
    const modesSummary = allModes.length
      ? allModes.map((m) => m.title + " (" + m.desc.replace(/\.$/, "").toLowerCase() + ")").join(", ") + "."
      : "Choose a practice mode from the sidebar to start learning.";

    return Object.freeze([
      Object.freeze({
        num: 1,
        title: "Enter the class",
        text: "Use the class code provided by your instructor."
      }),
      Object.freeze({
        num: 2,
        title: "Choose a mode",
        text: modesSummary
      }),
      Object.freeze({
        num: 3,
        title: "Solve problems",
        text: "Write Python, predict output, trace execution, analyze behavior, or plan solutions step by step."
      }),
      Object.freeze({
        num: 4,
        title: "Run your code",
        parts: Object.freeze([
          "Press ",
          Object.freeze({ strong: "RUN" }),
          " to test Python. Use ",
          Object.freeze({ strong: "STEP THROUGH" }),
          " to follow your program one step at a time."
        ])
      }),
      Object.freeze({
        num: 5,
        title: "Ask for help",
        parts: Object.freeze([
          "Use ",
          Object.freeze({ strong: "Hint" }),
          ", ",
          Object.freeze({ strong: "Teach Me" }),
          ", ",
          Object.freeze({ strong: "Refresh Topic" }),
          ", and ",
          Object.freeze({ strong: "Why?" }),
          " to learn the concept without jumping straight to the answer."
        ])
      }),
      Object.freeze({
        num: 6,
        title: "Earn progress",
        parts: Object.freeze([
          Object.freeze({ strong: "XP" }),
          " tracks your personal progress and milestones, while ",
          Object.freeze({ strong: "League Fair Play" }),
          " (",
          Object.freeze({ strong: "League Score & Explorer Ranks" }),
          ") rewards broad exploration and mastery across " + shortTitle + " weeks, topics, and modes rather than repeating already-solved activities. Learning is always more important than XP."
        ])
      }),
      Object.freeze({
        num: 7,
        title: "Save progress",
        text: "Practice freely right away on this device. Sign in with your class PIN or Google account to save progress across devices and join the Class League.",
        showGoogleCta: true
      }),
      Object.freeze({
        num: 8,
        title: "Prepare for exams",
        text: "Use Skill Map, Topic Review, Weakness Training, Mixed Practice, and Mock Final to solve unfamiliar " + shortTitle + " problems on your own."
      })
    ]);
  }

  // Session-only memory fallbacks scoped per course storage key
  const memRecordByKey = new Map();
  const demoModesByKey = new Map();
  const demoTipsByKey = new Map();
  const top3MemByKey = new Map();

  function getMemRecord() {
    const k = getStorageKey();
    if (!memRecordByKey.has(k)) {
      memRecordByKey.set(k, {
        onboarded: false,
        skipped: false,
        completedAt: 0,
        modes: {},
        tips: {}
      });
    }
    return memRecordByKey.get(k);
  }

  function setMemRecord(rec) {
    memRecordByKey.set(getStorageKey(), cloneRecord(rec));
  }

  function getDemoModesSet() {
    const k = getStorageKey();
    if (!demoModesByKey.has(k)) demoModesByKey.set(k, new Set());
    return demoModesByKey.get(k);
  }

  function getDemoTipsSet() {
    const k = getStorageKey();
    if (!demoTipsByKey.has(k)) demoTipsByKey.set(k, new Set());
    return demoTipsByKey.get(k);
  }

  // Active modal & single-tooltip state
  let activeModal = null;
  let activeTooltip = null;
  let readyBannerEl = null;
  let readyBannerTimer = null;
  let tipUidCounter = 0;
  let baseStylesInjected = false;
  let top3InFlight = false;
  let top3AutoTimer = null;

  // ---------------------------------------------------------------------------
  // 1. Safe Environment, Role & State Helpers
  // ---------------------------------------------------------------------------

  function isDemoMode() {
    try {
      if (globalThis.PQTeacher && typeof PQTeacher.isDemoMode === "function" && PQTeacher.isDemoMode() === true) {
        return true;
      }
      if (globalThis.PQCloud && typeof PQCloud.isTeacher === "function" && PQCloud.isTeacher() === true) {
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  function isGuestSession() {
    if (isDemoMode()) return false;
    try {
      if (globalThis.PQCloud) {
        if (typeof PQCloud.isGuest === "function") return PQCloud.isGuest() === true;
        if (typeof PQCloud.isSignedIn === "function") return !PQCloud.isSignedIn();
      }
    } catch {
      return true;
    }
    return true;
  }

  function getAppState(explicitState) {
    if (explicitState && typeof explicitState === "object") return explicitState;
    try {
      if (globalThis.PQ && PQ.State) {
        if (typeof PQ.State.get === "function") {
          const got = PQ.State.get();
          if (got && typeof got === "object") return got;
        }
        if (PQ.State.s && typeof PQ.State.s === "object") return PQ.State.s;
      }
    } catch {}
    return null;
  }

  function normalizeKeyMap(raw) {
    const out = {};
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw)) {
        if (v) out[String(k)] = true;
      }
    }
    return out;
  }

  function readStoredRecord() {
    const key = getStorageKey();
    try {
      if (!globalThis.localStorage) return cloneRecord(getMemRecord());
      const raw = globalThis.localStorage.getItem(key);
      if (!raw) return cloneRecord(getMemRecord());
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return cloneRecord(getMemRecord());
      const rec = {
        onboarded: Boolean(parsed.onboarded),
        skipped: Boolean(parsed.skipped),
        completedAt: Number(parsed.completedAt) || 0,
        modes: normalizeKeyMap(parsed.modes),
        tips: normalizeKeyMap(parsed.tips)
      };
      setMemRecord(rec);
      return rec;
    } catch {
      return cloneRecord(getMemRecord());
    }
  }

  function writeStoredRecord(rec) {
    const key = getStorageKey();
    const clean = {
      onboarded: Boolean(rec.onboarded),
      skipped: Boolean(rec.skipped),
      completedAt: Number(rec.completedAt) || 0,
      modes: normalizeKeyMap(rec.modes),
      tips: normalizeKeyMap(rec.tips)
    };
    setMemRecord(clean);
    try {
      if (globalThis.localStorage) {
        globalThis.localStorage.setItem(key, JSON.stringify(clean));
      }
    } catch {
      // Storage unavailable or full — keep in-memory fallback without breaking gameplay
    }
    return clean;
  }

  function cloneRecord(rec) {
    return {
      onboarded: Boolean(rec && rec.onboarded),
      skipped: Boolean(rec && rec.skipped),
      completedAt: Number(rec && rec.completedAt) || 0,
      modes: normalizeKeyMap(rec && rec.modes),
      tips: normalizeKeyMap(rec && rec.tips)
    };
  }

  function mergeWithStateSettings(rec, explicitState) {
    const merged = cloneRecord(rec);
    const st = getAppState(explicitState);
    const settings = st && st.settings && typeof st.settings === "object" ? st.settings : null;
    if (!settings) return merged;

    if (settings.onboarded) merged.onboarded = true;
    if (settings.onboardingSkipped) merged.skipped = true;
    if (Number(settings.onboardedAt) > 0 && !merged.completedAt) {
      merged.completedAt = Number(settings.onboardedAt);
    }
    const helpSeen = settings.helpSeen && typeof settings.helpSeen === "object" ? settings.helpSeen : null;
    if (helpSeen) {
      merged.modes = { ...merged.modes, ...normalizeKeyMap(helpSeen.modes) };
      merged.tips = { ...merged.tips, ...normalizeKeyMap(helpSeen.tips) };
    }
    return merged;
  }

  function syncRecordToState(rec) {
    if (isDemoMode()) return;
    try {
      const st = getAppState();
      if (!st || typeof st !== "object") return;
      if (!st.settings || typeof st.settings !== "object") st.settings = {};
      if (rec.onboarded) st.settings.onboarded = true;
      const existingHelp = st.settings.helpSeen && typeof st.settings.helpSeen === "object"
        ? st.settings.helpSeen
        : {};
      st.settings.helpSeen = {
        modes: { ...normalizeKeyMap(existingHelp.modes), ...normalizeKeyMap(rec.modes) },
        tips: { ...normalizeKeyMap(existingHelp.tips), ...normalizeKeyMap(rec.tips) }
      };
      if (globalThis.PQ && PQ.State) {
        if (typeof PQ.State.save === "function") PQ.State.save();
        if (typeof PQ.State.persistNow === "function") PQ.State.persistNow();
      }
    } catch {}
  }

  function hasMeaningfulProgress(st) {
    if (!st || typeof st !== "object") return false;
    if ((Number(st.xp) || 0) > 0) return true;
    if (st.done && typeof st.done === "object" && Object.keys(st.done).length > 0) return true;
    if (st.evidence && typeof st.evidence === "object" && Object.keys(st.evidence).length > 0) return true;
    if (st.badges && typeof st.badges === "object" && Object.keys(st.badges).length > 0) return true;
    if (st.meaningfulBadges && typeof st.meaningfulBadges === "object" && Object.keys(st.meaningfulBadges).length > 0) return true;
    if (st.arena && ((Number(st.arena.wins) || 0) + (Number(st.arena.losses) || 0)) > 0) return true;
    if (st.bots && typeof st.bots === "object" && Object.keys(st.bots).length > 0) return true;
    if (st.rooms && typeof st.rooms === "object" && Object.keys(st.rooms).length > 0) return true;
    if (st.daily && typeof st.daily === "object" && Object.keys(st.daily).length > 0) return true;
    if (st.bosses && typeof st.bosses === "object" && Object.keys(st.bosses).length > 0) return true;
    if (Array.isArray(st.mockFinals) && st.mockFinals.length > 0) return true;
    return false;
  }

  // ---------------------------------------------------------------------------
  // 2. Public State Persistence API
  // ---------------------------------------------------------------------------

  function getRecord(explicitState) {
    const base = readStoredRecord();
    return mergeWithStateSettings(base, explicitState);
  }

  function hasCompletedOnboarding(explicitState) {
    const rec = getRecord(explicitState);
    return Boolean(rec.onboarded || rec.skipped);
  }

  function shouldAutoShowOnboarding(explicitState) {
    if (isDemoMode()) return false;
    try {
      if (globalThis.PQCloud && typeof PQCloud.hasAppAccess === "function" && PQCloud.hasAppAccess() === false) {
        return false;
      }
    } catch {}
    const st = getAppState(explicitState);
    if (hasCompletedOnboarding(st)) return false;
    if (hasMeaningfulProgress(st)) return false;
    return true;
  }

  function markOnboardingDone(opts = {}) {
    const skipped = Boolean(opts && opts.skipped);
    const now = Date.now();
    if (isDemoMode()) {
      return {
        onboarded: true,
        skipped,
        completedAt: now,
        modes: {},
        tips: {},
        demo: true
      };
    }
    const cur = getRecord();
    const alreadyDone = Boolean(cur.onboarded && !cur.skipped);
    const next = {
      ...cur,
      onboarded: true,
      skipped: alreadyDone ? false : skipped,
      completedAt: cur.completedAt || now
    };
    const saved = writeStoredRecord(next);
    syncRecordToState(saved);
    return saved;
  }

  function hasSeenModeHelp(modeKey, explicitState) {
    const k = String(modeKey || "").trim();
    if (!k) return true;
    if (isDemoMode() && getDemoModesSet().has(k)) return true;
    const rec = getRecord(explicitState);
    return Boolean(rec.modes && rec.modes[k]);
  }

  function markModeHelpSeen(modeKey) {
    const k = String(modeKey || "").trim();
    if (!k) return false;
    if (isDemoMode()) {
      getDemoModesSet().add(k);
      return true;
    }
    const cur = getRecord();
    if (cur.modes[k]) {
      syncRecordToState(cur);
      return true;
    }
    cur.modes[k] = true;
    const saved = writeStoredRecord(cur);
    syncRecordToState(saved);
    return true;
  }

  function hasSeenTip(tipKey, explicitState) {
    const k = String(tipKey || "").trim();
    if (!k) return true;
    if (isDemoMode() && getDemoTipsSet().has(k)) return true;
    const rec = getRecord(explicitState);
    return Boolean(rec.tips && rec.tips[k]);
  }

  function markTipSeen(tipKey) {
    const k = String(tipKey || "").trim();
    if (!k) return false;
    if (isDemoMode()) {
      getDemoTipsSet().add(k);
      return true;
    }
    const cur = getRecord();
    if (cur.tips[k]) {
      syncRecordToState(cur);
      return true;
    }
    cur.tips[k] = true;
    const saved = writeStoredRecord(cur);
    syncRecordToState(saved);
    return true;
  }

  // ---------------------------------------------------------------------------
  // 3. Safe DOM Helpers & Minimal Fallback Styles (cascades BEFORE pyquest-ui.css)
  // ---------------------------------------------------------------------------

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
    const add = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(add);
      else node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(add);
    return node;
  }

  function ensureBaseStyles() {
    if (baseStylesInjected || typeof document === "undefined" || !document.head) return;
    if (document.getElementById("pq-help-base-style")) {
      baseStylesInjected = true;
      return;
    }
    baseStylesInjected = true;
    const style = document.createElement("style");
    style.id = "pq-help-base-style";
    style.textContent = [
      "body.pq-help-modal-open{overflow:hidden}",
      ".pq-help-backdrop{position:fixed;inset:0;z-index:26000;background:rgba(12,18,38,.66);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}",
      ".pq-help-modal{display:flex;flex-direction:column;width:min(640px,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:var(--card,#fff);color:var(--ink,#17203b);border:2px solid var(--edge,#17203b);border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.35);overflow:hidden;min-width:0;box-sizing:border-box}",
      ".pq-help-header{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:2px solid var(--line,#cbd3e9);background:var(--card,#fff)}",
      ".pq-help-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:16px;display:flex;flex-direction:column;gap:14px}",
      ".pq-help-footer{flex:0 0 auto;display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding:12px 16px;border-top:2px solid var(--line,#cbd3e9);background:var(--card,#fff)}",
      ".pq-help-close{appearance:none;border:2px solid var(--line,#cbd3e9);background:var(--card,#fff);color:var(--ink,#17203b);border-radius:6px;min-width:40px;min-height:40px;font-size:20px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none}",
      ".pq-onboard-progress{display:flex;align-items:center;gap:10px;min-width:0}",
      ".pq-step-label{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-2,#55608a)}",
      ".pq-step-dots{display:inline-flex;align-items:center;gap:6px}",
      ".pq-step-dot{width:8px;height:8px;border-radius:999px;background:var(--line,#cbd3e9)}",
      ".pq-step-dot.active{width:20px;background:var(--blue,#2c5fd3)}",
      ".pq-step-dot.done{background:var(--ok,#157a54)}",
      ".pq-mode-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}",
      ".pq-mode-tile{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:2px solid var(--line,#cbd3e9);border-radius:6px;background:var(--sunk,#e2e7f4);min-width:0}",
      ".pq-mode-icon{font-size:20px;line-height:1.2;flex:none}",
      ".pq-coach-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}",
      ".pq-coach-item{padding:10px 12px;border:2px solid var(--line,#cbd3e9);border-radius:6px;background:var(--sunk,#e2e7f4)}",
      ".pq-howto-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}",
      ".pq-howto-section{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:2px solid var(--line,#cbd3e9);border-radius:6px;background:var(--sunk,#e2e7f4);min-width:0}",
      ".pq-howto-num{flex:none;width:26px;height:26px;border-radius:999px;background:var(--blue,#2c5fd3);color:var(--blue-ink,#fff);font-size:13px;font-weight:700;display:grid;place-items:center}",
      ".pq-ctx-tip{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 12px;border:2px solid var(--blue,#2c5fd3);border-radius:6px;background:var(--blue-soft,#dfe8fc);color:var(--ink,#17203b);font-size:14px;min-width:0}",
      ".pq-ctx-tip-copy{flex:1 1 180px;min-width:0;overflow-wrap:anywhere}",
      ".pq-tip-pop{position:fixed;z-index:26500;max-width:min(260px,calc(100vw - 16px));padding:8px 10px;border-radius:6px;border:2px solid var(--edge,#17203b);background:var(--ink,#17203b);color:var(--card,#fff);font-size:13px;line-height:1.35;box-shadow:0 8px 20px rgba(0,0,0,.28);display:flex;align-items:center;gap:8px;box-sizing:border-box}",
      ".pq-tip-pop-ok{appearance:none;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.14);color:inherit;border-radius:4px;padding:3px 8px;font-size:12px;font-weight:700;cursor:pointer;flex:none}",
      ".pq-ready-banner{position:fixed;right:16px;bottom:16px;z-index:25500;max-width:min(380px,calc(100vw - 32px));background:var(--card,#fff);color:var(--ink,#17203b);border:2px solid var(--edge,#17203b);border-radius:8px;padding:12px 14px;box-shadow:0 10px 26px rgba(0,0,0,.22);display:flex;flex-direction:column;gap:8px;box-sizing:border-box}",
      ".pq-rec-card{display:flex;flex-direction:column;gap:10px}",
      "@media(max-width:480px){.pq-help-footer{flex-direction:column-reverse;align-items:stretch}.pq-help-footer .btn{width:100%;min-height:44px}}",
      "@media(prefers-reduced-motion:reduce){.pq-help-backdrop,.pq-help-modal,.pq-tip-pop,.pq-ready-banner{animation:none!important;transition:none!important}}"
    ].join("\n");
    const firstSheet = document.head.querySelector("link[rel='stylesheet'], style");
    if (firstSheet) document.head.insertBefore(style, firstSheet);
    else document.head.appendChild(style);
  }

  function getFocusableElements(container) {
    if (!container) return [];
    const nodes = container.querySelectorAll(
      "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
    );
    return Array.from(nodes).filter((node) => {
      if (!(node instanceof HTMLElement)) return false;
      if (node.offsetParent === null && getComputedStyle(node).position !== "fixed") return false;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 || rect.height > 0;
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Smart Dashboard Recommendation (buildRecommendation & renderRecommendedCard)
  // ---------------------------------------------------------------------------

  function findNextCampaignStep(st) {
    try {
      if (globalThis.PQ && PQ.State && typeof PQ.State.nextMission === "function") {
        const nx = PQ.State.nextMission();
        if (nx && nx.world) {
          const meta = typeof PQ.State.missionMeta === "function" && nx.mission
            ? PQ.State.missionMeta(nx.mission)
            : null;
          return {
            world: nx.world,
            mission: nx.mission || null,
            missionTitle: (meta && meta.title) || (nx.mission && nx.mission.title) || ""
          };
        }
      }
      const worlds = globalThis.PQC && Array.isArray(PQC.worlds) ? PQC.worlds : [];
      const done = (st && st.done) || {};
      const ev = (st && st.evidence) || {};
      for (const w of worlds) {
        const m = (w.missions || []).find((x) => {
          const k = x.type === "bot" ? x.level : x.type === "bug" ? x.bug : x.type === "decompose" ? (x.decompose || x.id) : x.id;
          return !done[k] && !(ev[k] && ev[k].solvedAt);
        });
        if (m) return { world: w, mission: m, missionTitle: m.title || "" };
      }
    } catch {}
    return null;
  }

  function getWeekTopicLabel(weekNum, fallback) {
    try {
      if (globalThis.PQMastery && typeof PQMastery.getWeekMeta === "function") {
        const meta = PQMastery.getWeekMeta(weekNum);
        if (meta) return meta.shortTitle || meta.title || fallback;
      }
    } catch {}
    return fallback || ("Week " + weekNum);
  }

  function buildRecommendation(explicitState, allItems) {
    const st = getAppState(explicitState) || {};
    const pack = getActivePack();
    const shortTitle = getCourseShortTitle();
    const courseTitle = getCourseTitle();
    const tagline = getCourseTagline();
    const weeks = getCourseWeeks();
    const weekCount = weeks.length;
    const nav = getCourseNavEntries();
    const campaignNav = nav.find((n) => n.route === "home");
    const campaignLabel = (campaignNav && campaignNav.label) || "Campaign";
    const prepNav = nav.find((n) => n.route === "final-prep");
    const prepLabel = (prepNav && prepNav.label) || "Exam Prep";

    const catalog = Array.isArray(allItems) && allItems.length
      ? allItems
      : (globalThis.PQMastery && typeof PQMastery.collectAllItems === "function" ? PQMastery.collectAllItems() : []);
    const worlds = globalThis.PQC && Array.isArray(PQC.worlds) ? PQC.worlds : [];
    const hasAnyMission = worlds.some((w) => Array.isArray(w.missions) && w.missions.length > 0);
    const isComingSoon = (pack && pack.status === "coming_soon" && !catalog.length && !hasAnyMission);

    if (isComingSoon) {
      return {
        kind: "coming-soon",
        eyebrow: "COURSE PREVIEW",
        title: shortTitle + " — " + courseTitle,
        reason: (tagline ? tagline + ". " : "") + "Interactive missions are coming soon — preview the syllabus or test ideas in Sandbox.",
        actionLabel: "OPEN SANDBOX",
        route: "#sandbox",
        secondaryLabel: prepLabel,
        secondaryRoute: "#final-prep"
      };
    }

    const doneKeys = Object.keys(st.done || {}).filter((k) => !k.includes(":"));
    const evSolved = Object.values(st.evidence || {}).filter((e) => e && (e.solvedAt || (Number(e.correctCount) || 0) > 0));
    const solvedCount = Math.max(doneKeys.length, evSolved.length);
    const hasProgress = hasMeaningfulProgress(st) || solvedCount > 0;

    // 1) Brand-new student (0 solved, 0 XP)
    if (!hasProgress) {
      const firstWeek = weeks[0] || null;
      const firstWorldId = (firstWeek && firstWeek.worldId) || (worlds[0] && worlds[0].id) || "w1";
      const firstWeekNum = (firstWeek && firstWeek.week) || 1;
      const firstWeekLabel = (firstWeek && (firstWeek.shortTitle || firstWeek.title)) || getWeekTopicLabel(firstWeekNum, "First Topic");
      return {
        kind: "start",
        eyebrow: "RECOMMENDED FOR YOU",
        title: "Start Week " + firstWeekNum + " — " + firstWeekLabel,
        reason: "Begin " + shortTitle + " with your first short Python missions.",
        actionLabel: "START " + campaignLabel.toUpperCase(),
        route: "#world-" + firstWorldId
      };
    }

    // Compute readiness from PQMastery when available
    let readiness = null;
    try {
      if (globalThis.PQMastery && typeof PQMastery.computeReadiness === "function") {
        readiness = PQMastery.computeReadiness(st, catalog);
      }
    } catch {
      readiness = null;
    }

    // 2) Returning student with an urgent weak topic they already attempted
    if (readiness && Array.isArray(readiness.byWeek)) {
      const attemptedByTopic = new Map();
      for (const w of readiness.byWeek) {
        if (w && w.topicId) attemptedByTopic.set(w.topicId, w);
      }
      const weakRecs = Array.isArray(readiness.weakRecommendations) ? readiness.weakRecommendations : [];
      const urgentWeak = weakRecs.find((r) => {
        const wm = attemptedByTopic.get(r.topicId);
        if (!wm || (Number(wm.attempts) || 0) === 0) return false;
        const hasErrors = Array.isArray(wm.errorTypes) && wm.errorTypes.length > 0 && (Number(wm.accuracy) || 0) < 75;
        const struggling = wm.state === "Learning" || wm.state === "Practicing";
        return hasErrors || (struggling && (Number(wm.readinessScore) || 0) < 55);
      });

      if (urgentWeak) {
        const label = urgentWeak.shortTitle || urgentWeak.title || ("Week " + urgentWeak.week);
        return {
          kind: "weakness",
          eyebrow: "RECOMMENDED FOR YOU",
          title: "Practice " + label + " — needs review",
          reason: "A short 5-question review will fix mistakes in Week " + urgentWeak.week + ".",
          actionLabel: "PRACTICE TOPIC",
          route: "#final-prep",
          launchFinalPrep: {
            tab: "topic-review",
            topicId: urgentWeak.topicId,
            week: urgentWeak.week,
            length: 5,
            autoStart: true
          },
          secondaryLabel: "Try a 10-question Mixed Review",
          secondaryRoute: "#final-prep",
          secondaryFinalPrep: {
            tab: "mixed",
            length: 10
          }
        };
      }
    }

    // 3) Advanced student near or at campaign completion
    const nextStep = findNextCampaignStep(st);
    const strongWeeks = readiness ? (Number(readiness.completedWeeksCount) || 0) : 0;
    const nearCompleteThreshold = weekCount > 0 ? Math.max(1, Math.round(weekCount * 0.78)) : 11;
    if (!nextStep || (weekCount > 0 && strongWeeks >= nearCompleteThreshold)) {
      return {
        kind: "final-mix",
        eyebrow: "RECOMMENDED FOR YOU",
        title: "Try a 10-question Mixed Review",
        reason: "Practice randomized questions across " + (weekCount > 0 ? ("all " + weekCount + " " + shortTitle + " weeks") : shortTitle) + ".",
        actionLabel: "START MIXED REVIEW",
        route: "#final-prep",
        launchFinalPrep: {
          tab: "mixed",
          length: 10
        },
        secondaryLabel: "Open " + prepLabel,
        secondaryRoute: "#final-prep"
      };
    }

    // 4) Active returning student progressing through Campaign
    const w = nextStep.world;
    const wkNum = Number(w.n || w.week) || 1;
    const topicLabel = getWeekTopicLabel(wkNum, w.topic || w.shortTitle || w.name);
    const targetRoute = nextStep.mission && nextStep.mission.id
      ? "#mission-" + nextStep.mission.id
      : "#world-" + (w.id || ("w" + wkNum));

    return {
      kind: "continue",
      eyebrow: "RECOMMENDED FOR YOU",
      title: "Continue Week " + wkNum + " — " + topicLabel,
      reason: nextStep.missionTitle
        ? "Next mission: " + nextStep.missionTitle + "."
        : "Pick up right where you left off in " + campaignLabel + ".",
      actionLabel: "CONTINUE " + campaignLabel.toUpperCase(),
      route: targetRoute,
      worldRoute: "#world-" + (w.id || ("w" + wkNum)),
      secondaryLabel: prepLabel,
      secondaryRoute: "#final-prep"
    };
  }

  function navigateRecommendation(rec, useSecondary = false) {
    if (!rec) return;
    const finalCfg = useSecondary ? rec.secondaryFinalPrep : rec.launchFinalPrep;
    const rawRoute = useSecondary ? (rec.secondaryRoute || "#final-prep") : (rec.route || "#world-w1");

    try {
      if (finalCfg && globalThis.PQ) {
        if (finalCfg.autoStart && typeof PQ.launchPracticeRoute === "function") {
          PQ.launchPracticeRoute(finalCfg);
          return;
        }
        PQ._pendingFinalPrep = { ...finalCfg };
        if (typeof PQ.go === "function") {
          PQ.go("final-prep");
          return;
        }
      }
      const clean = String(rawRoute || "home").replace(/^#/, "");
      if (globalThis.PQ && typeof PQ.go === "function") {
        PQ.go(clean);
      } else if (typeof location !== "undefined") {
        location.hash = "#" + clean;
      }
    } catch {}
  }

  function renderRecommendedCard(explicitState, allItems) {
    ensureBaseStyles();
    const rec = buildRecommendation(explicitState, allItems);

    const actions = el("div", { class: "row pq-rec-actions" },
      el("button", {
        type: "button",
        class: "btn",
        "data-pq-rec-action": rec.kind || "primary",
        onclick: () => navigateRecommendation(rec, false)
      }, rec.actionLabel)
    );

    if (rec.secondaryLabel) {
      actions.append(
        el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => navigateRecommendation(rec, true)
        }, rec.secondaryLabel)
      );
    }

    return el("section", {
      class: "card stack pq-rec-card",
      "aria-label": "Recommended for you",
      "data-pq-rec-kind": rec.kind || "default"
    },
      el("div", { class: "eyebrow" }, rec.eyebrow || "RECOMMENDED FOR YOU"),
      el("h3", { class: "pq-rec-title" }, rec.title),
      el("p", { class: "small dim pq-rec-reason" }, rec.reason),
      actions
    );
  }

  // ---------------------------------------------------------------------------
  // 5. Post-Onboarding Non-Blocking Ready Banner
  // ---------------------------------------------------------------------------

  function dismissReadyBanner() {
    if (readyBannerTimer) {
      clearTimeout(readyBannerTimer);
      readyBannerTimer = null;
    }
    if (readyBannerEl && readyBannerEl.parentNode) {
      readyBannerEl.remove();
    }
    readyBannerEl = null;
  }

  function showReadyBanner(explicitState, opts = {}) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureBaseStyles();
    dismissReadyBanner();

    const st = getAppState(explicitState);
    const rec = buildRecommendation(st);
    const returning = hasMeaningfulProgress(st);
    const ctaLabel = returning ? "CONTINUE CAMPAIGN" : "START CAMPAIGN";
    const targetRoute = returning ? (rec.worldRoute || rec.route || "#world-w1") : "#world-w1";

    const banner = el("div", {
      class: "pq-ready-banner",
      role: "status",
      "aria-live": "polite",
      "data-pq-ready-banner": "true"
    },
      el("div", { class: "row", style: { justifyContent: "space-between", alignItems: "flex-start", gap: "8px" } },
        el("div", { class: "grow" },
          el("strong", null, "You're ready. Pick your first mission!")
        ),
        el("button", {
          type: "button",
          class: "pq-help-close",
          style: { minWidth: "32px", minHeight: "32px", fontSize: "16px" },
          "aria-label": "Dismiss ready message",
          onclick: () => dismissReadyBanner()
        }, "×")
      ),
      el("div", { class: "row" },
        el("button", {
          type: "button",
          class: "btn sm",
          onclick: () => {
            dismissReadyBanner();
            if (typeof opts.onAction === "function") {
              try { opts.onAction(rec); } catch {}
              return;
            }
            navigateRecommendation({ ...rec, route: targetRoute, launchFinalPrep: null }, false);
          }
        }, ctaLabel)
      )
    );

    const scheduleAutoHide = () => {
      if (readyBannerTimer) clearTimeout(readyBannerTimer);
      readyBannerTimer = setTimeout(() => dismissReadyBanner(), 10000);
    };
    banner.addEventListener("mouseenter", () => {
      if (readyBannerTimer) { clearTimeout(readyBannerTimer); readyBannerTimer = null; }
    });
    banner.addEventListener("mouseleave", scheduleAutoHide);
    banner.addEventListener("focusin", () => {
      if (readyBannerTimer) { clearTimeout(readyBannerTimer); readyBannerTimer = null; }
    });
    banner.addEventListener("focusout", scheduleAutoHide);

    document.body.appendChild(banner);
    readyBannerEl = banner;
    scheduleAutoHide();
    return banner;
  }

  // ---------------------------------------------------------------------------
  // 6. Accessible Modal Host (Focus Trap, Escape, Trigger Restoration)
  // ---------------------------------------------------------------------------

  function closeModal(opts = {}) {
    if (!activeModal) return false;
    const current = activeModal;
    activeModal = null;

    if (typeof current.onCleanup === "function") {
      try { current.onCleanup(); } catch {}
    }
    if (current.onKeydown) {
      document.removeEventListener("keydown", current.onKeydown, true);
    }
    if (current.backdrop && current.backdrop.parentNode) {
      current.backdrop.remove();
    }
    if (document.body) {
      document.body.classList.remove("pq-help-modal-open");
    }

    if (opts.restoreFocus !== false && current.triggerEl && current.triggerEl.isConnected) {
      try {
        current.triggerEl.focus();
      } catch {}
    }
    return true;
  }

  function isModalOpen() {
    return activeModal !== null;
  }

  function mountModal({ kind, modalClass, labelledBy, triggerEl, onEscapeClose, onCleanup }) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureBaseStyles();
    dismissActiveTooltip();

    const prevTrigger = triggerEl instanceof HTMLElement
      ? triggerEl
      : (activeModal && activeModal.triggerEl instanceof HTMLElement)
        ? activeModal.triggerEl
        : (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    // Close any prior help modal without stealing focus before the new one opens
    closeModal({ restoreFocus: false });

    const modal = el("div", {
      class: "pq-help-modal " + modalClass,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": labelledBy,
      tabindex: "-1"
    });

    const backdrop = el("div", {
      class: "pq-help-backdrop",
      "data-pq-modal": kind
    }, modal);

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        if (typeof onEscapeClose === "function") onEscapeClose();
        else closeModal();
      }
    });

    const onKeydown = (e) => {
      if (!activeModal || activeModal.backdrop !== backdrop) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (typeof onEscapeClose === "function") onEscapeClose();
        else closeModal();
        return;
      }
      if (e.key === "Tab") {
        const focusables = getFocusableElements(modal);
        if (!focusables.length) {
          e.preventDefault();
          modal.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || !modal.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (active === last || !modal.contains(active)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", onKeydown, true);
    document.body.classList.add("pq-help-modal-open");
    document.body.appendChild(backdrop);

    activeModal = { kind, backdrop, modal, triggerEl: prevTrigger, onKeydown, onCleanup: typeof onCleanup === "function" ? onCleanup : null };
    return activeModal;
  }

  // ---------------------------------------------------------------------------
  // 7. 4-Step Short Onboarding Modal: PQHelp.openOnboarding(opts?)
  // ---------------------------------------------------------------------------

  function openOnboarding(opts = {}) {
    const replay = Boolean(opts && opts.replay);
    const onFinish = typeof opts.onFinish === "function" ? opts.onFinish : null;
    const titleId = "pq-onboard-title";
    let step = 1;

    const finishOnboarding = ({ skipped = false, startGoogle = false } = {}) => {
      const rec = markOnboardingDone({ skipped });
      closeModal({ restoreFocus: !startGoogle });

      if (startGoogle) {
        if (onFinish) {
          try { onFinish({ ...rec, skipped: false, replay, googleSignIn: true }); } catch {}
        }
        if (globalThis.PQCloud && typeof PQCloud.signIn === "function") {
          PQCloud.signIn();
        }
        return;
      }

      const recommendation = buildRecommendation();
      if (!skipped) {
        showReadyBanner(null);
      }
      if (onFinish) {
        try { onFinish({ ...rec, skipped, replay, recommendation }); } catch {}
      }
    };

    const session = mountModal({
      kind: "onboarding",
      modalClass: "pq-onboard-modal",
      labelledBy: titleId,
      triggerEl: opts && opts.triggerEl,
      onEscapeClose: () => finishOnboarding({ skipped: true })
    });
    if (!session) return null;

    const header = el("div", { class: "pq-help-header" });
    const body = el("div", { class: "pq-help-body" });
    const footer = el("div", { class: "pq-help-footer" });
    session.modal.append(header, body, footer);

    function renderStep() {
      const dots = el("div", { class: "pq-step-dots", "aria-hidden": "true" },
        [1, 2, 3, 4].map((n) => el("span", {
          class: "pq-step-dot" + (n === step ? " active" : n < step ? " done" : "")
        }))
      );

      const closeBtn = el("button", {
        type: "button",
        class: "pq-help-close",
        "aria-label": "Close introduction",
        onclick: () => finishOnboarding({ skipped: true })
      }, "×");

      header.replaceChildren(
        el("div", { class: "pq-onboard-progress" },
          el("span", { class: "pq-step-label", "aria-live": "polite" }, "Step " + step + " of 4"),
          dots
        ),
        closeBtn
      );

      let primaryBtn = null;

      if (step === 1) {
        const shortTitle = getCourseShortTitle();
        const courseTitle = getCourseTitle();
        const tagline = getCourseTagline();
        const pack = getActivePack();
        const summary = pack && pack.summary ? String(pack.summary) : "";
        const leadCopy = tagline
          ? (tagline + (summary ? " — " + summary : " through interactive missions, challenges, and exam practice."))
          : ("Learn " + courseTitle + " through interactive missions, hands-on practice, and cumulative exam prep.");
        body.replaceChildren(
          el("div", { class: "eyebrow" }, shortTitle + (courseTitle && courseTitle !== shortTitle ? (" · " + courseTitle) : "")),
          el("h2", { id: titleId, class: "pq-help-title" }, "Welcome to PyQuest Arena 🐍🎮"),
          el("p", { class: "pq-help-lead" }, leadCopy)
        );
        const skipBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-skip",
          onclick: () => finishOnboarding({ skipped: true })
        }, "SKIP");
        primaryBtn = el("button", {
          type: "button",
          class: "btn pq-onboard-next",
          onclick: () => { step = 2; renderStep(); }
        }, "LET'S GO");
        footer.replaceChildren(skipBtn, primaryBtn);
      } else if (step === 2) {
        const modes = getPracticeModes({ includeSandbox: false, maxCount: 6 });
        const tiles = el("div", { class: "pq-mode-grid" },
          modes.map((m) => el("div", { class: "pq-mode-tile", "data-pq-mode-route": m.route },
            el("span", { class: "pq-mode-icon", "aria-hidden": "true" }, m.icon),
            el("div", { class: "grow" },
              el("strong", null, m.title),
              el("div", { class: "small dim" }, m.desc)
            )
          ))
        );
        body.replaceChildren(
          el("h2", { id: titleId, class: "pq-help-title" }, "Choose how to practice"),
          tiles
        );
        const backBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-back",
          onclick: () => { step = 1; renderStep(); }
        }, "Back");
        const skipBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-skip",
          onclick: () => finishOnboarding({ skipped: true })
        }, "Skip");
        primaryBtn = el("button", {
          type: "button",
          class: "btn pq-onboard-next",
          onclick: () => { step = 3; renderStep(); }
        }, "NEXT");
        footer.replaceChildren(backBtn, skipBtn, primaryBtn);
      } else if (step === 3) {
        const list = el("ul", { class: "pq-coach-list" },
          COACH_TOOLS.map((t) => el("li", { class: "pq-coach-item" },
            el("strong", null, t.name),
            " — ",
            t.desc
          ))
        );
        body.replaceChildren(
          el("h2", { id: titleId, class: "pq-help-title" }, "Stuck?"),
          list,
          el("div", { class: "note pq-help-callout" },
            "Mistakes are part of programming. Try first, then ask for help when you need it."
          )
        );
        const backBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-back",
          onclick: () => { step = 2; renderStep(); }
        }, "Back");
        const skipBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-skip",
          onclick: () => finishOnboarding({ skipped: true })
        }, "Skip");
        primaryBtn = el("button", {
          type: "button",
          class: "btn pq-onboard-next",
          onclick: () => { step = 4; renderStep(); }
        }, "NEXT");
        footer.replaceChildren(backBtn, skipBtn, primaryBtn);
      } else {
        const guest = isGuestSession();
        const backBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-back",
          onclick: () => { step = 3; renderStep(); }
        }, "Back");

        if (guest) {
          const shortTitle = getCourseShortTitle();
          body.replaceChildren(
            el("h2", { id: titleId, class: "pq-help-title" }, "Want to keep your progress?"),
            el("p", { class: "pq-help-lead" },
              "You can practice freely right now on this device. Sign in with Google anytime to save your XP, League Score, Explorer Rank, achievements, mastery, weak topics, campaign progress, and exam readiness across devices and join the Class League."
            ),
            el("div", { class: "note pq-help-callout small" },
              el("strong", null, "XP"),
              " tracks personal progress, while ",
              el("strong", null, "League Fair Play"),
              " (League Score & Explorer Ranks) rewards exploring new " + shortTitle + " weeks, topics, and modes — not repeating already-solved activities."
            )
          );
          const googleBtn = el("button", {
            type: "button",
            class: "btn blue pq-onboard-google",
            onclick: () => finishOnboarding({ skipped: false, startGoogle: true })
          }, "SAVE WITH GOOGLE");
          primaryBtn = el("button", {
            type: "button",
            class: "btn pq-onboard-finish",
            onclick: () => finishOnboarding({ skipped: false })
          }, "CONTINUE AS GUEST");
          footer.replaceChildren(backBtn, googleBtn, primaryBtn);
        } else {
          const demo = isDemoMode();
          body.replaceChildren(
            el("h2", { id: titleId, class: "pq-help-title" }, "You're ready to go"),
            el("p", { class: "pq-help-lead" },
              demo
                ? "Teacher Mode is active — live classroom demos never alter XP, League Score, or student progress."
                : "Your XP, League Score, Explorer Rank, and mastery save automatically to your Google account across devices."
            )
          );
          primaryBtn = el("button", {
            type: "button",
            class: "btn pq-onboard-finish",
            onclick: () => finishOnboarding({ skipped: false })
          }, "START LEARNING");
          footer.replaceChildren(backBtn, primaryBtn);
        }
      }

      session.modal.dataset.step = String(step);
      body.scrollTop = 0;
      if (primaryBtn && typeof primaryBtn.focus === "function") {
        primaryBtn.focus();
      }
    }

    renderStep();

    return Object.freeze({
      close: () => finishOnboarding({ skipped: true }),
      getStep: () => step,
      el: session.modal
    });
  }

  // ---------------------------------------------------------------------------
  // 8. Permanent 8-Section HOW TO PLAY Modal: PQHelp.openHowToPlay(opts?)
  // ---------------------------------------------------------------------------

  function renderSectionCopy(sec) {
    if (Array.isArray(sec.parts)) {
      return sec.parts.map((p) => (typeof p === "string" ? p : el("strong", null, p.strong)));
    }
    return sec.text || "";
  }

  function openHowToPlay(opts = {}) {
    const titleId = "pq-howto-title";
    const origTrigger = opts && opts.triggerEl instanceof HTMLElement
      ? opts.triggerEl
      : (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    const session = mountModal({
      kind: "howto",
      modalClass: "pq-howto-modal",
      labelledBy: titleId,
      triggerEl: origTrigger,
      onEscapeClose: () => closeModal()
    });
    if (!session) return null;

    const closeTopBtn = el("button", {
      type: "button",
      class: "pq-help-close",
      "aria-label": "Close How to Play",
      onclick: () => closeModal()
    }, "×");

    const header = el("div", { class: "pq-help-header" },
      el("h2", { id: titleId, class: "pq-help-title" }, "HOW TO PLAY"),
      closeTopBtn
    );

    const guest = isGuestSession();
    const howToSections = getHowToSections();
    const list = el("ol", { class: "pq-howto-list" },
      howToSections.map((sec) => {
        const content = el("div", { class: "grow stack", style: { gap: "6px" } },
          el("div", null,
            el("strong", null, sec.title),
            " — ",
            renderSectionCopy(sec)
          )
        );
        if (sec.showGoogleCta && guest) {
          content.append(
            el("div", { class: "row" },
              el("button", {
                type: "button",
                class: "btn blue sm pq-howto-google",
                onclick: () => {
                  if (hasCompletedOnboarding()) {
                    syncRecordToState(getRecord());
                  }
                  closeModal({ restoreFocus: false });
                  if (globalThis.PQCloud && typeof PQCloud.signIn === "function") {
                    PQCloud.signIn();
                  }
                }
              }, "SAVE PROGRESS WITH GOOGLE")
            )
          );
        }
        return el("li", { class: "pq-howto-section", "data-pq-howto-step": String(sec.num) },
          el("span", { class: "pq-howto-num", "aria-hidden": "true" }, String(sec.num)),
          content
        );
      })
    );

    const body = el("div", { class: "pq-help-body" }, list);

    const replayBtn = el("button", {
      type: "button",
      class: "btn plain pq-howto-replay",
      onclick: () => {
        openOnboarding({ replay: true, triggerEl: session.triggerEl });
      }
    }, "SHOW INTRO AGAIN");

    const closeFootBtn = el("button", {
      type: "button",
      class: "btn pq-howto-close",
      onclick: () => closeModal()
    }, "CLOSE");

    const footer = el("div", { class: "pq-help-footer" }, replayBtn, closeFootBtn);

    session.modal.append(header, body, footer);
    closeFootBtn.focus();

    return Object.freeze({
      close: () => closeModal(),
      el: session.modal
    });
  }

  // ---------------------------------------------------------------------------
  // 9. Contextual First-Use Guidance: PQHelp.mountContextTip(modeKey, opts?)
  // ---------------------------------------------------------------------------

  function mountContextTip(modeKey, opts = {}) {
    const key = String(modeKey || "").trim();
    const copy = (opts && typeof opts.text === "string" && opts.text.trim())
      ? opts.text.trim()
      : (getModeTip(key) || MODE_TIPS[key]);
    if (!key || !copy) return null;
    if (!(opts && opts.force) && hasSeenModeHelp(key)) return null;
    if (typeof document === "undefined") return null;

    ensureBaseStyles();

    let tipEl = null;
    const dismiss = () => {
      markModeHelpSeen(key);
      if (tipEl && tipEl.parentNode) {
        tipEl.remove();
      }
      if (opts && typeof opts.onDismiss === "function") {
        try { opts.onDismiss(key); } catch {}
      }
    };

    const dismissBtn = el("button", {
      type: "button",
      class: "btn plain sm pq-ctx-tip-dismiss",
      "aria-label": "Dismiss tip",
      onclick: dismiss,
      onkeydown: (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          dismiss();
        }
      }
    }, "Got it");

    tipEl = el("div", {
      class: "pq-ctx-tip",
      role: "note",
      "data-pq-mode-tip": key
    },
      el("span", { class: "pq-ctx-tip-badge", "aria-hidden": "true" }, "💡"),
      el("div", { class: "pq-ctx-tip-copy" },
        el("strong", null, "Tip: "),
        copy
      ),
      dismissBtn
    );

    if (opts && opts.container instanceof Node) {
      if (opts.append) opts.container.appendChild(tipEl);
      else opts.container.prepend(tipEl);
    }

    return tipEl;
  }

  // ---------------------------------------------------------------------------
  // 10. Sparing One-Time Control Tooltips: PQHelp.attachOneTimeTip(buttonEl, tipKey)
  // ---------------------------------------------------------------------------

  function rectsOverlap(a, b) {
    return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
  }

  function getCodeBlockRects() {
    if (typeof document === "undefined") return [];
    const blocks = document.querySelectorAll(".cv, .ed, pre.console");
    const rects = [];
    for (const node of blocks) {
      if (!(node instanceof HTMLElement)) continue;
      const r = node.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) rects.push(r);
    }
    return rects;
  }

  function positionTooltipSafely(pop, anchor) {
    const ar = anchor.getBoundingClientRect();
    const pr = pop.getBoundingClientRect();
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    const pad = 8;
    const gap = 8;

    const left = Math.max(pad, Math.min(vw - pr.width - pad, ar.left + (ar.width - pr.width) / 2));
    const aboveTop = ar.top - pr.height - gap;
    const belowTop = ar.bottom + gap;

    const codeRects = getCodeBlockRects();
    const makeCandidate = (top, place) => {
      const box = { left, top, right: left + pr.width, bottom: top + pr.height };
      const inView = top >= pad && box.bottom <= vh - pad;
      const hitsCode = codeRects.some((cr) => rectsOverlap(box, cr));
      return { top, place, inView, hitsCode };
    };

    const above = makeCandidate(aboveTop, "top");
    const below = makeCandidate(belowTop, "bottom");

    let chosen = above;
    if (above.inView && !above.hitsCode) chosen = above;
    else if (below.inView && !below.hitsCode) chosen = below;
    else if (above.inView) chosen = above;
    else if (below.inView) chosen = below;
    else {
      chosen = {
        top: Math.max(pad, Math.min(vh - pr.height - pad, aboveTop >= pad ? aboveTop : belowTop)),
        place: aboveTop >= pad ? "top" : "bottom"
      };
    }

    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(chosen.top) + "px";
    pop.dataset.place = chosen.place;
  }

  function dismissActiveTooltip({ markSeen = false } = {}) {
    if (!activeTooltip) return;
    const cur = activeTooltip;
    activeTooltip = null;

    if (cur.hideTimer) clearTimeout(cur.hideTimer);
    if (cur.onKey) document.removeEventListener("keydown", cur.onKey, true);
    if (cur.onViewport) {
      window.removeEventListener("scroll", cur.onViewport, true);
      window.removeEventListener("resize", cur.onViewport);
      window.removeEventListener("hashchange", cur.onViewport);
    }
    if (cur.anchor && cur.anchor.getAttribute("aria-describedby") === cur.popId) {
      cur.anchor.removeAttribute("aria-describedby");
    }
    if (cur.pop && cur.pop.parentNode) {
      cur.pop.remove();
    }
    if (markSeen && cur.key) {
      markTipSeen(cur.key);
    }
  }

  function attachOneTimeTip(buttonEl, tipKey) {
    const key = String(tipKey || "").trim();
    const text = CONTROL_TIPS[key];
    if (!buttonEl || !(buttonEl instanceof HTMLElement) || !text) {
      return () => {};
    }

    // Always set accessible native title fallback & data attribute
    if (!buttonEl.getAttribute("title")) {
      buttonEl.setAttribute("title", text);
    }
    buttonEl.dataset.pqTipKey = key;

    if (hasSeenTip(key)) {
      return () => {};
    }

    ensureBaseStyles();

    const show = () => {
      if (hasSeenTip(key) || !buttonEl.isConnected || isModalOpen()) return;
      if (activeTooltip && activeTooltip.anchor === buttonEl) {
        if (activeTooltip.hideTimer) {
          clearTimeout(activeTooltip.hideTimer);
          activeTooltip.hideTimer = null;
        }
        return;
      }

      // Enforce strictly at most ONE tooltip visible on screen at any time
      dismissActiveTooltip({ markSeen: false });

      const popId = "pq-tip-pop-" + (++tipUidCounter);
      const okBtn = el("button", {
        type: "button",
        class: "pq-tip-pop-ok",
        "aria-label": "Dismiss tooltip",
        onclick: (e) => {
          e.stopPropagation();
          dismissActiveTooltip({ markSeen: true });
          if (buttonEl.isConnected) {
            try { buttonEl.focus(); } catch {}
          }
        }
      }, "Got it");

      const pop = el("div", {
        id: popId,
        class: "pq-tip-pop",
        role: "tooltip",
        "data-pq-tip-pop": key
      },
        el("span", { class: "pq-tip-pop-text" }, text),
        okBtn
      );

      document.body.appendChild(pop);
      positionTooltipSafely(pop, buttonEl);
      buttonEl.setAttribute("aria-describedby", popId);

      const onKey = (e) => {
        if (e.key === "Escape") {
          dismissActiveTooltip({ markSeen: true });
        }
      };
      const onViewport = () => dismissActiveTooltip({ markSeen: false });

      document.addEventListener("keydown", onKey, true);
      window.addEventListener("scroll", onViewport, true);
      window.addEventListener("resize", onViewport);
      window.addEventListener("hashchange", onViewport);

      pop.addEventListener("mouseenter", () => {
        if (activeTooltip && activeTooltip.pop === pop && activeTooltip.hideTimer) {
          clearTimeout(activeTooltip.hideTimer);
          activeTooltip.hideTimer = null;
        }
      });
      pop.addEventListener("mouseleave", scheduleHide);

      activeTooltip = { key, anchor: buttonEl, pop, popId, onKey, onViewport, hideTimer: null };
    };

    const scheduleHide = () => {
      if (!activeTooltip || activeTooltip.anchor !== buttonEl) return;
      if (activeTooltip.hideTimer) clearTimeout(activeTooltip.hideTimer);
      activeTooltip.hideTimer = setTimeout(() => {
        if (!activeTooltip || activeTooltip.anchor !== buttonEl) return;
        const active = document.activeElement;
        if (active === buttonEl || (activeTooltip.pop && activeTooltip.pop.contains(active))) return;
        dismissActiveTooltip({ markSeen: false });
      }, 180);
    };

    const onClick = () => {
      markTipSeen(key);
      if (activeTooltip && activeTooltip.anchor === buttonEl) {
        dismissActiveTooltip({ markSeen: true });
      }
    };

    buttonEl.addEventListener("mouseenter", show);
    buttonEl.addEventListener("focus", show);
    buttonEl.addEventListener("mouseleave", scheduleHide);
    buttonEl.addEventListener("blur", scheduleHide);
    buttonEl.addEventListener("click", onClick);

    return function detachOneTimeTip() {
      buttonEl.removeEventListener("mouseenter", show);
      buttonEl.removeEventListener("focus", show);
      buttonEl.removeEventListener("mouseleave", scheduleHide);
      buttonEl.removeEventListener("blur", scheduleHide);
      buttonEl.removeEventListener("click", onClick);
      if (activeTooltip && activeTooltip.anchor === buttonEl) {
        dismissActiveTooltip({ markSeen: false });
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 11. Live Top 3 Explorer League Spotlight (Student 3h Pop-up & Teacher Podium)
  // ---------------------------------------------------------------------------

  function safeDisplayName(raw) {
    const fallbackName = getCourseShortTitle() + " Explorer";
    const s = String(raw == null ? "" : raw).trim();
    if (!s) return fallbackName;
    // Never render raw email addresses if a user typed an email into display name
    const at = s.indexOf("@");
    const clean = at > 0 ? s.slice(0, at).trim() : s;
    return clean || fallbackName;
  }

  function getSignedInStudentUid() {
    if (isDemoMode()) return null;
    try {
      if (!globalThis.PQCloud) return null;
      if (typeof PQCloud.isSignedIn !== "function" || PQCloud.isSignedIn() !== true) return null;
      if (typeof PQCloud.isTeacher === "function" && PQCloud.isTeacher() === true) return null;
      const sess = typeof PQCloud.getSession === "function" ? PQCloud.getSession() : null;
      const uid = sess && sess.user && sess.user.id ? String(sess.user.id).trim() : "";
      return uid || "signed-in-student";
    } catch {
      return null;
    }
  }

  function readTop3Store() {
    const key = getTop3StorageKey();
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object" && parsed.byUser && typeof parsed.byUser === "object") {
            top3MemByKey.set(key, { ...parsed.byUser });
            return { ...parsed.byUser };
          }
        }
      }
    } catch {}
    return { ...(top3MemByKey.get(key) || {}) };
  }

  function writeTop3Timestamp(uid, ts) {
    if (!uid) return;
    const key = getTop3StorageKey();
    const map = readTop3Store();
    map[uid] = Number(ts) || Date.now();
    // Keep store compact (at most 20 distinct user timestamps on shared lab browsers)
    const keys = Object.keys(map);
    if (keys.length > 20) {
      keys.sort((a, b) => (Number(map[a]) || 0) - (Number(map[b]) || 0));
      for (let i = 0; i < keys.length - 20; i++) delete map[keys[i]];
    }
    top3MemByKey.set(key, { ...map });
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, JSON.stringify({ v: 1, byUser: map }));
      }
    } catch {}
  }

  function getTop3CooldownState(explicitUid, nowMs) {
    const uid = explicitUid || getSignedInStudentUid();
    const now = typeof nowMs === "number" && Number.isFinite(nowMs) ? nowMs : Date.now();
    if (!uid) {
      return { userId: null, lastShownAt: 0, nextEligibleAt: 0, remainingMs: 0, due: false };
    }
    const map = readTop3Store();
    const lastShownAt = Number(map[uid]) || 0;
    const nextEligibleAt = lastShownAt > 0 ? lastShownAt + TOP3_COOLDOWN_MS : 0;
    const remainingMs = lastShownAt > 0 ? Math.max(0, nextEligibleAt - now) : 0;
    return {
      userId: uid,
      lastShownAt,
      nextEligibleAt,
      remainingMs,
      due: lastShownAt === 0 || remainingMs === 0
    };
  }

  function isSafeSpotlightRoute() {
    try {
      if (typeof document !== "undefined" && document.body) {
        if (document.body.classList.contains("pq-projector")) return false;
      }
      if (typeof location === "undefined") return true;
      const raw = String(location.hash || "").trim().toLowerCase();
      const base = raw.split("?")[0];
      return SAFE_SPOTLIGHT_HASHES.has(base);
    } catch {
      return false;
    }
  }

  function canAutoShowTop3Spotlight(opts = {}) {
    if (typeof document === "undefined" || !document.body) return false;
    const uid = getSignedInStudentUid();
    if (!uid) return false;
    try {
      if (globalThis.PQCloud && typeof PQCloud.isClassReady === "function" && PQCloud.isClassReady()) {
        if (typeof PQCloud.isEnrolled === "function" && !PQCloud.isEnrolled()) return false;
      }
    } catch {
      return false;
    }
    if (isModalOpen()) return false;
    if (shouldAutoShowOnboarding()) return false;
    if (!opts.ignoreRoute && !isSafeSpotlightRoute()) return false;
    if (opts.force === true) return true;
    const state = getTop3CooldownState(uid, opts.nowMs);
    return state.due === true;
  }

  function formatClockTime(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date();
    try {
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch {
      return d.toISOString().slice(11, 19);
    }
  }

  function normalizeSpotlightEntry(raw, idx) {
    const totalWeeks = getCourseWeekCount() || 14;
    const rank = Math.max(1, Number(raw && raw.rank) || (idx + 1));
    const score = Math.max(0, Math.round(Number(raw && raw.league_score) || 0));
    const weeks = Math.max(0, Math.min(totalWeeks, Number(raw && raw.weeks_covered) || 0));
    const strong = Math.max(0, Number(raw && raw.strong_topics) || 0);
    const mastered = Math.max(0, Number(raw && raw.mastered_topics) || 0);
    const bosses = Math.max(0, Number(raw && raw.bosses_defeated) || 0);
    const explorerRank = String((raw && raw.explorer_rank) || "Rookie").trim() || "Rookie";
    return {
      rank,
      name: safeDisplayName(raw && raw.name),
      leagueScore: score,
      explorerRank,
      weeksCovered: weeks,
      strongTopics: strong,
      masteredTopics: mastered,
      bossesDefeated: bosses,
      isMe: Boolean(raw && raw.is_me)
    };
  }

  function renderPodiumCards(entries, { projector = false } = {}) {
    const shortTitle = getCourseShortTitle();
    const totalWeeks = getCourseWeekCount() || 14;
    const normalized = (Array.isArray(entries) ? entries : []).map(normalizeSpotlightEntry);
    const top3 = normalized.slice(0, 3);
    if (!top3.length) {
      return el("div", { class: "pq-top3-empty" },
        "No authenticated class League standings yet. Sign in and explore " + shortTitle + " missions to appear here!"
      );
    }

    const medals = [
      { icon: "🥇", place: "#1", cls: "pq-top3-gold", label: "1st Place" },
      { icon: "🥈", place: "#2", cls: "pq-top3-silver", label: "2nd Place" },
      { icon: "🥉", place: "#3", cls: "pq-top3-bronze", label: "3rd Place" }
    ];

    const cards = top3.map((entry, idx) => {
      const m = medals[idx] || { icon: "🏅", place: "#" + entry.rank, cls: "", label: "Rank " + entry.rank };
      const statsText = [
        entry.weeksCovered + "/" + totalWeeks + " weeks",
        entry.strongTopics + " strong " + (entry.strongTopics === 1 ? "skill" : "skills"),
        entry.bossesDefeated > 0 ? (entry.bossesDefeated + " " + (entry.bossesDefeated === 1 ? "boss" : "bosses")) : null
      ].filter(Boolean).join(" · ");

      return el("article", {
        class: "pq-top3-card " + m.cls + (entry.isMe && !projector ? " pq-top3-is-me" : ""),
        "data-top3-rank": String(idx + 1),
        "aria-label": m.label + ": " + entry.name + ", " + entry.leagueScore + " League Score"
      },
        el("div", { class: "pq-top3-card-top" },
          el("span", { class: "pq-top3-medal", "aria-hidden": "true" }, m.icon),
          el("span", { class: "pq-top3-place" }, m.place),
          el("span", { class: "pq-top3-rank-pill" }, entry.explorerRank),
          entry.isMe && !projector ? el("span", { class: "pq-top3-you-pill" }, "You") : null
        ),
        el("div", { class: "pq-top3-name" }, entry.name),
        el("div", { class: "pq-top3-score-row" },
          el("span", { class: "pq-top3-score-val" }, entry.leagueScore.toLocaleString()),
          el("span", { class: "pq-top3-score-unit" }, "League Score")
        ),
        el("div", { class: "pq-top3-stats" }, statsText)
      );
    });

    return el("div", { class: "pq-top3-podium" + (projector ? " pq-top3-podium-projector" : "") }, ...cards);
  }

  function openTop3Spotlight(opts = {}) {
    if (typeof document === "undefined" || !document.body) return null;
    const projector = opts.mode === "projector" || opts.projector === true;
    const classId = opts.classId || null;
    const titleId = "pq-top3-title";

    let refreshTimer = null;
    let hashCloseHandler = null;
    let liveClosed = false;
    let refreshing = false;

    const cleanup = () => {
      liveClosed = true;
      if (refreshTimer) {
        clearInterval(refreshTimer);
        refreshTimer = null;
      }
      if (hashCloseHandler && typeof window !== "undefined") {
        window.removeEventListener("hashchange", hashCloseHandler);
        hashCloseHandler = null;
      }
    };

    const mounted = mountModal({
      kind: projector ? "top3-projector" : "top3-spotlight",
      modalClass: "pq-top3-modal" + (projector ? " pq-top3-projector" : ""),
      labelledBy: titleId,
      triggerEl: opts.triggerEl,
      onEscapeClose: () => closeModal(),
      onCleanup: cleanup
    });
    if (!mounted) return null;

    if (!projector && typeof window !== "undefined") {
      hashCloseHandler = () => {
        if (!liveClosed && !isSafeSpotlightRoute()) {
          closeModal({ restoreFocus: false });
        }
      };
      window.addEventListener("hashchange", hashCloseHandler);
    }

    const shortTitle = getCourseShortTitle();
    const courseTitle = getCourseTitle();
    const totalWeeks = getCourseWeekCount() || 14;
    const defaultCourseLabel = shortTitle + (courseTitle && courseTitle !== shortTitle ? (" — " + courseTitle) : "");

    const subtitleEl = el("div", { class: "pq-top3-subtitle" },
      projector
        ? ("Live " + shortTitle + " Classroom Podium · Auto-refreshes every 60s")
        : "Live Explorer League standings · Updates every 3 hours"
    );
    const updatedEl = el("span", { class: "pq-top3-updated", role: "status", "aria-live": "polite" },
      "Updated " + formatClockTime(new Date())
    );
    const bodyHost = el("div", { class: "pq-top3-body-content" });
    const meBarHost = el("div", { class: "pq-top3-me-host" });
    let refreshBtn = null;

    function paintData(entries, meta) {
      if (liveClosed) return;
      const list = Array.isArray(entries) ? entries : [];
      const courseName = (meta && meta.display_name) || opts.courseLabel || defaultCourseLabel;
      const totalCount = list.length;

      subtitleEl.textContent = projector
        ? (courseName + " · " + totalCount + " enrolled " + (totalCount === 1 ? "student" : "students") + " · Auto-refreshes every 60s")
        : (courseName + " · Live Explorer League · Next pop-up in 3 hours");
      updatedEl.textContent = "Updated " + formatClockTime(new Date());

      bodyHost.replaceChildren(renderPodiumCards(list, { projector }));

      if (!projector) {
        const normalized = list.map(normalizeSpotlightEntry);
        const me = normalized.find((e) => e.isMe);
        if (me && me.rank > 3) {
          meBarHost.replaceChildren(
            el("div", { class: "pq-top3-me-bar" },
              el("strong", null, "Your standing: #" + me.rank),
              el("span", null,
                " · " + me.leagueScore.toLocaleString() + " League Score · " +
                me.explorerRank + " · " + me.weeksCovered + "/" + totalWeeks + " weeks — explore a new week or skill to climb!"
              )
            )
          );
        } else if (me && me.rank <= 3) {
          meBarHost.replaceChildren(
            el("div", { class: "pq-top3-me-bar pq-top3-me-top" },
              el("strong", null, "You are in the Top 3! "),
              el("span", null, "Keep exploring new " + shortTitle + " weeks and modes to hold your Explorer League spot.")
            )
          );
        } else {
          meBarHost.replaceChildren();
        }
      } else {
        meBarHost.replaceChildren();
      }
    }

    async function fetchLiveStandings() {
      if (liveClosed || refreshing) return;
      refreshing = true;
      if (refreshBtn) {
        refreshBtn.disabled = true;
        refreshBtn.textContent = "REFRESHING…";
      }
      try {
        let res = null;
        if (projector && globalThis.PQCloud && typeof PQCloud.teacherGetLeagueAnalytics === "function") {
          res = classId
            ? await PQCloud.teacherGetLeagueAnalytics(classId)
            : await PQCloud.teacherGetLeagueAnalytics();
        } else if (globalThis.PQCloud && typeof PQCloud.getClassLeaderboard === "function") {
          res = classId
            ? await PQCloud.getClassLeaderboard(classId)
            : await PQCloud.getClassLeaderboard();
        }
        if (liveClosed) return;
        if (res && res.ok !== false && Array.isArray(res.entries)) {
          paintData(res.entries, res);
        } else if (!bodyHost.childNodes.length) {
          bodyHost.replaceChildren(
            el("div", { class: "pq-top3-empty" },
              (res && (res.error || res.message)) || "Could not load live League standings right now."
            )
          );
        }
      } catch (err) {
        if (!liveClosed && !bodyHost.childNodes.length) {
          bodyHost.replaceChildren(
            el("div", { class: "pq-top3-empty" }, "Live standings unavailable right now. Try refreshing.")
          );
        }
      } finally {
        refreshing = false;
        if (refreshBtn && !liveClosed) {
          refreshBtn.disabled = false;
          refreshBtn.textContent = "REFRESH NOW";
        }
      }
    }

    const closeIconBtn = el("button", {
      type: "button",
      class: "pq-help-close",
      "aria-label": "Close Top 3 spotlight",
      onclick: () => closeModal()
    }, "×");

    const header = el("div", { class: "pq-help-header pq-top3-head" },
      el("div", { class: "pq-help-head-copy" },
        el("div", { class: "pq-help-eyebrow pq-top3-eyebrow" },
          projector ? el("span", { class: "pq-top3-live-dot", "aria-hidden": "true" }) : null,
          projector ? "LIVE CLASSROOM PODIUM · TOP 3" : ("LIVE " + shortTitle.toUpperCase() + " EXPLORER LEAGUE · TOP 3")
        ),
        el("h2", { id: titleId, class: "pq-help-title" },
          projector ? (shortTitle + " Top 3 Explorers") : "Class Top 3 Explorers"
        ),
        subtitleEl
      ),
      closeIconBtn
    );

    const fairPlayNote = el("p", { class: "pq-top3-note" },
      "Ranked by " + shortTitle + " curriculum breadth & mastery across Weeks 1–" + totalWeeks + " — not repeating already-solved tasks."
    );

    const body = el("div", { class: "pq-help-body pq-top3-body" },
      bodyHost,
      meBarHost,
      fairPlayNote
    );

    const footerRight = [];
    if (projector) {
      refreshBtn = el("button", {
        type: "button",
        class: "btn plain sm pq-top3-refresh-btn",
        onclick: () => fetchLiveStandings()
      }, "REFRESH NOW");
      footerRight.push(refreshBtn);
    } else {
      footerRight.push(
        el("button", {
          type: "button",
          class: "btn blue sm pq-top3-league-btn",
          onclick: () => {
            closeModal({ restoreFocus: false });
            try { location.hash = "#league"; } catch {}
          }
        }, "VIEW FULL LEAGUE")
      );
    }
    const closeFooterBtn = el("button", {
      type: "button",
      class: projector ? "btn blue sm" : "btn plain sm",
      onclick: () => closeModal()
    }, "CLOSE");
    footerRight.push(closeFooterBtn);

    const footer = el("div", { class: "pq-help-footer pq-top3-foot" },
      updatedEl,
      el("div", { class: "pq-help-actions pq-top3-actions" }, ...footerRight)
    );

    mounted.modal.replaceChildren(header, body, footer);

    if (Array.isArray(opts.entries) && opts.entries.length) {
      paintData(opts.entries, opts.meta || {});
    } else if (Array.isArray(opts.initialEntries) && opts.initialEntries.length) {
      paintData(opts.initialEntries, opts.meta || {});
      fetchLiveStandings();
    } else {
      bodyHost.replaceChildren(el("div", { class: "pq-top3-empty" }, "Loading live Top 3 standings…"));
      fetchLiveStandings();
    }

    if (projector) {
      refreshTimer = setInterval(() => {
        if (!liveClosed && typeof document !== "undefined" && document.visibilityState !== "hidden") {
          fetchLiveStandings();
        }
      }, TOP3_PROJECTOR_REFRESH_MS);
    }

    setTimeout(() => {
      if (activeModal && activeModal.modal === mounted.modal) {
        try { closeFooterBtn.focus(); } catch {}
      }
    }, 0);

    return mounted;
  }

  async function maybeShowTop3Spotlight(opts = {}) {
    if (top3InFlight) return { shown: false, reason: "in_flight" };
    if (!canAutoShowTop3Spotlight(opts)) return { shown: false, reason: "ineligible" };
    if (!globalThis.PQCloud || typeof PQCloud.getClassLeaderboard !== "function") {
      return { shown: false, reason: "no_cloud" };
    }
    const uid = getSignedInStudentUid();
    if (!uid) return { shown: false, reason: "not_student" };

    top3InFlight = true;
    try {
      const res = await PQCloud.getClassLeaderboard();
      if (!res || res.ok === false || !Array.isArray(res.entries) || !res.entries.length) {
        return { shown: false, reason: "empty" };
      }
      // Re-verify student didn't navigate into a coding exercise or open another modal while fetching
      if (!canAutoShowTop3Spotlight(opts)) {
        return { shown: false, reason: "state_changed" };
      }
      writeTop3Timestamp(uid, typeof opts.nowMs === "number" ? opts.nowMs : Date.now());
      openTop3Spotlight({
        mode: "student",
        entries: res.entries,
        meta: res
      });
      return { shown: true, count: Math.min(3, res.entries.length) };
    } catch {
      return { shown: false, reason: "fetch_error" };
    } finally {
      top3InFlight = false;
    }
  }

  function startTop3AutoCheck() {
    if (top3AutoTimer) return;
    top3AutoTimer = setInterval(() => {
      try {
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
        maybeShowTop3Spotlight();
      } catch {}
    }, TOP3_AUTO_CHECK_MS);
  }

  function stopTop3AutoCheck() {
    if (top3AutoTimer) {
      clearInterval(top3AutoTimer);
      top3AutoTimer = null;
    }
  }

  // ---------------------------------------------------------------------------
  // 12. Export Frozen, Non-Writable window.PQHelp
  // ---------------------------------------------------------------------------

  const api = {
    get STORAGE_KEY() {
      return getStorageKey();
    },
    get TOP3_STORAGE_KEY() {
      return getTop3StorageKey();
    },
    getStorageKey,
    getTop3StorageKey,
    getPracticeModes,
    getHowToSections,
    getModeTip,
    TOP3_COOLDOWN_MS,
    MODE_TIPS,
    CONTROL_TIPS,
    getRecord,
    hasCompletedOnboarding,
    shouldAutoShowOnboarding,
    markOnboardingDone,
    hasSeenModeHelp,
    markModeHelpSeen,
    hasSeenTip,
    markTipSeen,
    openOnboarding,
    openHowToPlay,
    openTop3Spotlight,
    maybeShowTop3Spotlight,
    canAutoShowTop3Spotlight,
    getTop3CooldownState,
    startTop3AutoCheck,
    stopTop3AutoCheck,
    closeModal,
    isModalOpen,
    mountContextTip,
    attachOneTimeTip,
    dismissActiveTooltip,
    buildRecommendation,
    renderRecommendedCard,
    navigateRecommendation,
    showReadyBanner,
    dismissReadyBanner
  };

  Object.defineProperty(globalThis, "PQHelp", {
    value: Object.freeze(api),
    writable: false,
    configurable: false,
    enumerable: true
  });
})();
