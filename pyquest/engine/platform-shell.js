(() => {
  "use strict";

  // -------------------------------------------------------------------------
  // PyQuest Arena — Multi-Course Platform Shell, Gate UI, Lazy Loader & Course Home
  // Security invariant: ZERO app engine or course pack scripts load before
  // server-verified class or account access is granted.
  // -------------------------------------------------------------------------

  const bootCfg =
    globalThis.__PQ_BOOT__ && typeof globalThis.__PQ_BOOT__ === "object"
      ? globalThis.__PQ_BOOT__
      : {};
  const PLATFORM_ROOT = new URL(bootCfg.basePath || "./", document.baseURI);
  const ENTRY_COURSE = normalizeCourseId(bootCfg.entryCourse);

  const ENGINE_SCRIPTS = Object.freeze([
    "packs/registry.js",
    "engine/pyquest-core.js",
    "engine/learning-coach.js",
    "engine/teacher-mode.js",
    "engine/deck-mastery.js",
    "engine/review-bridge.js",
    "engine/pacing-engine.js",
    "engine/final-exam.js",
    "engine/onboarding-help.js",
    "engine/dsa-labs.js",
    "engine/project-lab.js"
  ]);

  const IN_CLASS_SCHEDULES = Object.freeze({
    cp2: Object.freeze({
      hoursLabel: "5 h / week",
      text: "About 2 h lecture · 1.5 h PyQuest · 1.5 h project with random demos. Midterm week & Week 14: presentations for everyone."
    }),
    dsa: Object.freeze({
      hoursLabel: "3 h / week",
      text: "1 h lecture · 1 h PyQuest · 1 h project with random demos. Midterm week & Week 14: about 2 h of presentations for everyone."
    })
  });

  const LOGO_SRC =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%2317203b'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-size='18' font-family='monospace' font-weight='700' fill='%23f6c63c'%3EPy%3C/text%3E%3C/svg%3E";

  const FALLBACK_META = Object.freeze({
    cp1: Object.freeze({
      course_id: "cp1",
      course_key: "CP1",
      title: "Computer Programming I",
      shortTitle: "CP1",
      tagline: "Learn to program",
      accentHex: "#2c5fd3",
      status: "ready",
      review_eligible: true,
      weeksCount: 14
    }),
    cp2: Object.freeze({
      course_id: "cp2",
      course_key: "CP2",
      title: "Computer Programming II",
      shortTitle: "CP2",
      tagline: "Build larger programs",
      accentHex: "#0f766e",
      status: "ready",
      review_eligible: true,
      weeksCount: 14
    }),
    dsa: Object.freeze({
      course_id: "dsa",
      course_key: "DSA",
      title: "Data Structures and Algorithms",
      shortTitle: "DSA",
      tagline: "Think algorithmically",
      accentHex: "#6d28d9",
      status: "ready",
      review_eligible: false,
      weeksCount: 14
    })
  });

  const DEFAULT_DIFFICULTY_LEVELS = Object.freeze({
    basic: Object.freeze({ key: "basic", diff: 1, label: "Basic", targetPct: 30 }),
    intermediate: Object.freeze({ key: "intermediate", diff: 2, label: "Intermediate", targetPct: 45 }),
    challenging: Object.freeze({ key: "challenging", diff: 3, label: "Challenging", targetPct: 20 }),
    stretch: Object.freeze({ key: "stretch", diff: 4, label: "Stretch", targetPct: 5 })
  });

  const DEFAULT_COGNITIVE_LEVELS = Object.freeze([
    "recall",
    "comprehension",
    "prediction",
    "trace",
    "diagnosis",
    "modification",
    "construction",
    "decomposition",
    "transfer",
    "integration"
  ]);

  function deepFreeze(obj) {
    if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const k of Object.keys(obj)) deepFreeze(obj[k]);
    }
    return obj;
  }

  function normalizeCourseId(raw) {
    if (!raw) return null;
    const clean = String(raw).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    return clean || null;
  }

  function resolvePlatformUrl(relPath) {
    return new URL(String(relPath || ""), PLATFORM_ROOT).href;
  }

  function getPlatformRoot() {
    return PLATFORM_ROOT.href;
  }

  function getCourseUrl(courseIdOrKey) {
    const cid = normalizeCourseId(courseIdOrKey);
    if (!cid) return PLATFORM_ROOT.href;
    return new URL(cid + "/", PLATFORM_ROOT).href;
  }

  function getPlatformName() {
    const cfg = globalThis.PQ_PLATFORM_CONFIG;
    return (cfg && typeof cfg.platformName === "string" && cfg.platformName.trim()) || "PyQuest Arena";
  }

  // -------------------------------------------------------------------------
  // Frozen Active-Pack PQC_MATRIX Getter & Pack Registry Store
  // -------------------------------------------------------------------------

  const EMPTY_MATRIX = deepFreeze({
    VERSION: "empty",
    COURSE: "",
    COURSE_TITLE: "",
    COURSE_OUTCOMES: [],
    WEEKS: [],
    BY_WEEK: {},
    BY_TOPIC: {},
    BY_WORLD: {},
    SENSOR_PROJECT_STAGES: [],
    EXISTING_WORLD_TO_WEEK: {},
    EXISTING_WORLD_WEEKS: {},
    LEGACY_ITEM_WEEK_OVERRIDES: {},
    DIFFICULTY_LEVELS: DEFAULT_DIFFICULTY_LEVELS,
    COGNITIVE_LEVELS: DEFAULT_COGNITIVE_LEVELS,
    SKILLS: [],
    getWeek: () => null,
    getTopic: () => null,
    resolveItemWeek: () => 1,
    resolveTopicId: () => ""
  });

  const registeredPacks = Object.create(null);
  const packMatrices = new Map();
  let activeCourseId = null;
  let activePack = null;
  let activeMatrix = EMPTY_MATRIX;

  // Expose live pack store (`window.PQCoursePacks`) and shared pack data namespace
  if (!globalThis.__PQ_PACK_DATA__ || typeof globalThis.__PQ_PACK_DATA__ !== "object") {
    globalThis.__PQ_PACK_DATA__ = {};
  }
  try {
    Object.defineProperty(globalThis, "PQCoursePacks", {
      value: registeredPacks,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis.PQCoursePacks = registeredPacks;
  }

  // Non-configurable getter returning the active pack's frozen matrix
  try {
    Object.defineProperty(globalThis, "PQC_MATRIX", {
      get: () => activeMatrix,
      enumerable: true,
      configurable: false
    });
  } catch {
    // Only fails if already defined in an unusual test harness
  }

  function buildNormalizedMatrix(pack) {
    const raw = pack && pack.matrix && typeof pack.matrix === "object" ? pack.matrix : null;
    const rawWeeks =
      (raw && Array.isArray(raw.WEEKS) && raw.WEEKS) ||
      (Array.isArray(pack && pack.weeks) && pack.weeks) ||
      [];
    const weeks = rawWeeks.map((w, idx) => {
      const wkNum = Number(w && w.week) || (idx + 1);
      const topicId = (w && (w.topicId || w.topic)) || ("w" + String(wkNum).padStart(2, "0"));
      const worldId = (w && w.worldId) || ("w" + wkNum);
      return Object.assign({}, w, {
        week: wkNum,
        topicId,
        worldId,
        title: (w && w.title) || ("Week " + wkNum),
        shortTitle: (w && (w.shortTitle || w.title)) || ("Week " + wkNum),
        worldName: (w && (w.worldName || w.name || w.shortTitle || w.title)) || ("Week " + wkNum),
        prereqs: Array.isArray(w && w.prereqs) ? w.prereqs.slice() : [],
        skills: Array.isArray(w && w.skills) ? w.skills.slice() : [],
        outcomes: Array.isArray(w && w.outcomes) ? w.outcomes.slice() : []
      });
    });

    const BY_WEEK = {};
    const BY_TOPIC = {};
    const BY_WORLD = {};
    for (const entry of weeks) {
      BY_WEEK[entry.week] = entry;
      BY_TOPIC[entry.topicId] = entry;
      BY_WORLD[entry.worldId] = entry;
    }

    const SKILLS =
      (raw && Array.isArray(raw.SKILLS) && raw.SKILLS) ||
      (Array.isArray(pack && pack.skills) && pack.skills) ||
      [];
    const EXISTING_WORLD_TO_WEEK = (raw && raw.EXISTING_WORLD_TO_WEEK) || {};
    const EXISTING_WORLD_WEEKS = (raw && raw.EXISTING_WORLD_WEEKS) || {};
    const LEGACY_ITEM_WEEK_OVERRIDES =
      (raw && raw.LEGACY_ITEM_WEEK_OVERRIDES) ||
      (pack && pack.modes && pack.modes.legacyWeekOverrides) ||
      {};
    const SENSOR_PROJECT_STAGES =
      (raw && Array.isArray(raw.SENSOR_PROJECT_STAGES) && raw.SENSOR_PROJECT_STAGES) ||
      (pack && pack.modes && pack.modes.capstone && Array.isArray(pack.modes.capstone.stages)
        ? pack.modes.capstone.stages
        : []);
    const COURSE_OUTCOMES =
      (raw && Array.isArray(raw.COURSE_OUTCOMES) && raw.COURSE_OUTCOMES) ||
      (pack && pack.identity && Array.isArray(pack.identity.outcomes) ? pack.identity.outcomes : []);

    const getWeek = (raw && typeof raw.getWeek === "function")
      ? raw.getWeek
      : (n) => BY_WEEK[Number(n)] || null;
    const getTopic = (raw && typeof raw.getTopic === "function")
      ? raw.getTopic
      : (topicId) => BY_TOPIC[topicId] || null;

    const firstTopicId = (weeks[0] && weeks[0].topicId) || "";
    const resolveItemWeek = (raw && typeof raw.resolveItemWeek === "function")
      ? raw.resolveItemWeek
      : (item) => {
          if (!item || typeof item !== "object") return 1;
          if (typeof item.week === "number" && BY_WEEK[item.week]) return item.week;
          const tid = item.topicId || item.topic;
          if (tid && BY_TOPIC[tid]) return BY_TOPIC[tid].week;
          if (item.id && LEGACY_ITEM_WEEK_OVERRIDES[item.id]) return LEGACY_ITEM_WEEK_OVERRIDES[item.id];
          if (item.worldId && EXISTING_WORLD_TO_WEEK[item.worldId]) return EXISTING_WORLD_TO_WEEK[item.worldId];
          if (typeof item.w === "number" && (BY_WEEK[item.w] || EXISTING_WORLD_TO_WEEK[item.w])) {
            return EXISTING_WORLD_TO_WEEK[item.w] || item.w;
          }
          const skills = Array.isArray(item.skills) ? item.skills : [];
          for (const sk of skills) {
            const found = SKILLS.find((s) => s && s.id === sk);
            if (found && found.week) return found.week;
          }
          return 1;
        };

    const resolveTopicId = (raw && typeof raw.resolveTopicId === "function")
      ? raw.resolveTopicId
      : (item) => {
          const tid = item && (item.topicId || item.topic);
          if (tid && BY_TOPIC[tid]) return tid;
          const wk = resolveItemWeek(item);
          return (BY_WEEK[wk] && BY_WEEK[wk].topicId) || firstTopicId;
        };

    return deepFreeze({
      VERSION: (raw && raw.VERSION) || (pack && pack.version) || "1.0",
      COURSE: (raw && raw.COURSE) || (pack && pack.course_key) || "",
      COURSE_TITLE: (raw && raw.COURSE_TITLE) || (pack && pack.title) || "",
      COURSE_OUTCOMES,
      WEEKS: weeks,
      BY_WEEK,
      BY_TOPIC,
      BY_WORLD,
      SENSOR_PROJECT_STAGES,
      EXISTING_WORLD_TO_WEEK,
      EXISTING_WORLD_WEEKS,
      LEGACY_ITEM_WEEK_OVERRIDES,
      DIFFICULTY_LEVELS: (raw && raw.DIFFICULTY_LEVELS) || DEFAULT_DIFFICULTY_LEVELS,
      COGNITIVE_LEVELS: (raw && raw.COGNITIVE_LEVELS) || DEFAULT_COGNITIVE_LEVELS,
      SKILLS,
      getWeek,
      getTopic,
      resolveItemWeek,
      resolveTopicId
    });
  }

  function registerPack(manifest) {
    if (!manifest || typeof manifest !== "object") {
      throw new Error("PQPlatform.registerPack requires a manifest object.");
    }
    const cid = normalizeCourseId(manifest.course_id || manifest.courseId || manifest.course_key);
    if (!cid) {
      throw new Error("PQPlatform.registerPack requires a valid course_id.");
    }
    if (!manifest.course_id) manifest.course_id = cid;
    if (!manifest.course_key) manifest.course_key = cid.toUpperCase();
    const matrix = buildNormalizedMatrix(manifest);
    packMatrices.set(cid, matrix);
    registeredPacks[cid] = manifest;
    if (activeCourseId === cid) {
      activePack = manifest;
      activeMatrix = matrix;
    }
    return manifest;
  }

  function getPack(courseId) {
    const cid = normalizeCourseId(courseId);
    return cid && registeredPacks[cid] ? registeredPacks[cid] : null;
  }

  function getActivePack() {
    return activePack;
  }

  function getActiveCourseId() {
    return activeCourseId;
  }

  function getActiveCourseKey() {
    if (activePack && activePack.course_key) return activePack.course_key;
    if (!activeCourseId) return null;
    const meta = getCourseMeta(activeCourseId);
    return (meta && meta.course_key) || activeCourseId.toUpperCase();
  }

  function storageKey(kind, courseIdOverride) {
    const cid = normalizeCourseId(courseIdOverride || activeCourseId || ENTRY_COURSE) || "cp1";
    const rawKind = String(kind || "state").trim().toLowerCase();
    const map = {
      state: "pyquest-platform-state-v1:",
      guest: "pyquest-platform-guest-v1:",
      "guest-state": "pyquest-platform-guest-v1:",
      "guest-claims": "pyquest-platform-guest-claims-v1:",
      "pending-claims": "pyquest-platform-pending-claims-v1:",
      recent: "pyquest-platform-recent-v1:",
      onboarding: "pyquest-platform-onboarding-v1:",
      top3: "pyquest-platform-top3-v1:",
      "top3-spotlight": "pyquest-platform-top3-v1:"
    };
    const prefix = map[rawKind] || ("pyquest-platform-" + (rawKind.replace(/[^a-z0-9_-]/g, "") || "state") + "-v1:");
    return prefix + cid;
  }

  function getCourseMeta(courseId) {
    const cid = normalizeCourseId(courseId);
    if (!cid) return null;
    if (registeredPacks[cid]) {
      const p = registeredPacks[cid];
      return {
        course_id: cid,
        course_key: p.course_key || cid.toUpperCase(),
        title: p.title || cid.toUpperCase(),
        shortTitle: p.shortTitle || p.course_key || cid.toUpperCase(),
        tagline: p.tagline || "",
        summary: p.summary || p.tagline || "",
        accentHex: (p.identity && p.identity.accentHex) || (FALLBACK_META[cid] && FALLBACK_META[cid].accentHex) || "#2c5fd3",
        status: p.status || "ready",
        review_eligible: !!p.review_eligible,
        weeksCount: Array.isArray(p.weeks) ? p.weeks.length : 14
      };
    }
    if (globalThis.PQCourseRegistry && typeof PQCourseRegistry.get === "function") {
      const reg = PQCourseRegistry.get(cid);
      if (reg) return reg;
    }
    if (FALLBACK_META[cid]) return FALLBACK_META[cid];
    return {
      course_id: cid,
      course_key: cid.toUpperCase(),
      title: cid.toUpperCase(),
      shortTitle: cid.toUpperCase(),
      tagline: "",
      summary: "",
      accentHex: "#2c5fd3",
      status: "coming_soon",
      review_eligible: false,
      weeksCount: 14
    };
  }

  function getAvailableCourses() {
    if (globalThis.PQCourseRegistry && typeof PQCourseRegistry.list === "function") {
      return PQCourseRegistry.list().map((entry) => getCourseMeta(entry.course_id));
    }
    return Object.keys(FALLBACK_META).map((id) => getCourseMeta(id));
  }

  function readLocalJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getCourseProgressSummary(courseId) {
    const cid = normalizeCourseId(courseId);
    if (!cid) return { courseId: null, missionsCompleted: 0, xp: 0, weeksCovered: 0 };
    const st = readLocalJson(storageKey("state", cid)) || readLocalJson(storageKey("guest", cid));
    if (!st || typeof st !== "object") {
      return { courseId: cid, missionsCompleted: 0, xp: 0, weeksCovered: 0 };
    }
    const doneKeys = Object.keys(st.done || {}).filter((k) => k && !k.endsWith(":why"));
    const weekSet = new Set();
    for (const ev of Object.values(st.evidence || {})) {
      if (ev && ev.solvedAt && Number(ev.week) > 0) weekSet.add(Number(ev.week));
    }
    return {
      courseId: cid,
      missionsCompleted: doneKeys.length,
      xp: Math.max(0, Math.round(Number(st.xp) || 0)),
      weeksCovered: weekSet.size
    };
  }

  function getOverallProfileSummary() {
    const cloud = globalThis.PQCloud;
    const enrolled = cloud && typeof cloud.getEnrolledCourses === "function" ? cloud.getEnrolledCourses() : [];
    const review = cloud && typeof cloud.getReviewCourses === "function" ? cloud.getReviewCourses() : [];
    const seen = new Set();
    const allIds = [];
    for (const item of [...enrolled, ...review]) {
      const cid = normalizeCourseId(item && (item.course_id || item.course_key));
      if (!cid || seen.has(cid)) continue;
      seen.add(cid);
      allIds.push(cid);
    }
    let totalMissions = 0;
    for (const cid of allIds) {
      totalMissions += getCourseProgressSummary(cid).missionsCompleted;
    }
    const n = allIds.length;
    const cLabel = n === 1 ? "1 course" : (n + " courses");
    const mLabel = totalMissions === 1 ? "1 mission completed" : (totalMissions + " missions completed");
    return {
      courseCount: n,
      missionsCompleted: totalMissions,
      label: cLabel + " · " + mLabel
    };
  }

  function canShowCourseHome() {
    const cloud = globalThis.PQCloud;
    if (!cloud || typeof cloud.hasAppAccess !== "function" || !cloud.hasAppAccess()) return false;
    if (typeof cloud.isTeacher === "function" && cloud.isTeacher()) return true;
    const enrolled = typeof cloud.getEnrolledCourses === "function" ? cloud.getEnrolledCourses() : [];
    const review = typeof cloud.getReviewCourses === "function" ? cloud.getReviewCourses() : [];
    return (enrolled.length + review.length) > 1;
  }

  // -------------------------------------------------------------------------
  // Lazy Script Loader (Zero Loads Before Access!)
  // -------------------------------------------------------------------------

  const loadedScripts = new Map();
  let engineLoaded = false;
  let enginePromise = null;
  const packLoadPromises = new Map();

  function loadScriptOnce(relPath) {
    const absUrl = resolvePlatformUrl(relPath);
    if (loadedScripts.has(absUrl)) return loadedScripts.get(absUrl);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = absUrl;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => {
        loadedScripts.delete(absUrl);
        reject(new Error("Could not load " + relPath));
      };
      document.body.appendChild(s);
    });
    loadedScripts.set(absUrl, p);
    return p;
  }

  function loadEngineModules() {
    if (engineLoaded) return Promise.resolve();
    if (!enginePromise) {
      enginePromise = (async () => {
        for (const rel of ENGINE_SCRIPTS) {
          await loadScriptOnce(rel);
        }
        engineLoaded = true;
      })().catch((err) => {
        enginePromise = null;
        throw err;
      });
    }
    return enginePromise;
  }

  function loadPackScripts(courseId) {
    const cid = normalizeCourseId(courseId);
    if (!cid) return Promise.reject(new Error("Invalid course ID."));
    if (registeredPacks[cid]) return Promise.resolve(registeredPacks[cid]);
    if (packLoadPromises.has(cid)) return packLoadPromises.get(cid);

    const p = (async () => {
      await loadEngineModules();
      const reg = globalThis.PQCourseRegistry && PQCourseRegistry.get(cid);
      const scripts = reg && Array.isArray(reg.scripts) && reg.scripts.length
        ? reg.scripts
        : ["packs/" + cid + "/manifest.js"];
      for (const rel of scripts) {
        await loadScriptOnce(rel);
      }
      const pack = getPack(cid);
      if (!pack) {
        throw new Error("Course pack did not register: " + cid);
      }
      return pack;
    })().catch((err) => {
      packLoadPromises.delete(cid);
      throw err;
    });

    packLoadPromises.set(cid, p);
    return p;
  }

  async function ensurePackLoaded(courseId) {
    const cid = normalizeCourseId(courseId);
    if (!cid) return null;
    if (registeredPacks[cid]) return registeredPacks[cid];
    const cloud = globalThis.PQCloud;
    if (!cloud || typeof cloud.hasAppAccess !== "function" || !cloud.hasAppAccess()) {
      return null;
    }
    if (typeof cloud.hasCourseAccess === "function" && !cloud.hasCourseAccess(cid)) {
      return null;
    }
    try {
      const pack = await loadPackScripts(cid);
      if (pack && globalThis.PQ && typeof PQ.emit === "function") {
        try { PQ.emit("pack-loaded", { courseId: cid, pack }); } catch {}
      }
      return pack;
    } catch {
      return null;
    }
  }

  // -------------------------------------------------------------------------
  // DOM Helpers & Shell Containers
  // -------------------------------------------------------------------------

  const gateRoot = document.getElementById("pq-gate-root");
  let courseHomeRoot = document.getElementById("pq-course-home-root");
  const appRoot = document.getElementById("pq-app-root");
  const appFooter = document.getElementById("pq-app-footer");

  if (!courseHomeRoot && appRoot && appRoot.parentNode) {
    courseHomeRoot = document.createElement("div");
    courseHomeRoot.id = "pq-course-home-root";
    courseHomeRoot.className = "pq-courses-shell hide";
    courseHomeRoot.setAttribute("aria-live", "polite");
    appRoot.parentNode.insertBefore(courseHomeRoot, appRoot);
  }

  let appMounted = false;
  let inCourseHome = false;
  let enteringPlatform = false;
  let submittingGateCode = false;
  let pendingWelcome = null;
  let lastPayload = null;
  let currentGateView = "";
  let activationGen = 0;
  let gateLockoutTimer = null;

  function clearGateLockout() {
    if (gateLockoutTimer) {
      clearInterval(gateLockoutTimer);
      gateLockoutTimer = null;
    }
  }

  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    if (attrs && typeof attrs === "object") {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "style" && typeof v === "string") node.setAttribute("style", v);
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

  function userDisplayName(user) {
    const m = (user && user.user_metadata) || {};
    return (user && user.name) || m.full_name || m.name || (user && user.email) || "your Google account";
  }

  function formatWait(secs) {
    const n = Math.max(0, Math.round(Number(secs) || 0));
    if (!n) return "";
    if (n > 60) return " Please wait about " + Math.ceil(n / 60) + " minute(s).";
    return " Please wait " + n + " seconds.";
  }

  function formatCountdown(secs) {
    const n = Math.max(0, Math.ceil(Number(secs) || 0));
    const mins = Math.floor(n / 60);
    const rem = n % 60;
    if (mins > 0) return mins + "m " + String(rem).padStart(2, "0") + "s";
    return rem + "s";
  }

  function showOnlySurface(which) {
    if (which !== "gate") clearGateLockout();
    if (gateRoot) gateRoot.classList.toggle("hide", which !== "gate");
    if (courseHomeRoot) courseHomeRoot.classList.toggle("hide", which !== "courses");
    if (appRoot) appRoot.classList.toggle("hide", which !== "app");
    if (appFooter) appFooter.classList.toggle("hide", which !== "app");
  }

  // -------------------------------------------------------------------------
  // Gate Views (Loading, Entrance Code + PR #42 2-Step Roster, Welcome)
  // -------------------------------------------------------------------------

  function renderLoading(message) {
    showOnlySurface("gate");
    currentGateView = "loading:" + (message || "");
    if (!gateRoot) return;
    gateRoot.replaceChildren(
      el("main", { class: "pq-gate-card pq-gate-loading", "aria-label": "Loading " + getPlatformName() },
        el("div", { class: "pq-gate-spinner", "aria-hidden": "true" }),
        el("p", { class: "small dim" }, message || "Checking class access…")
      )
    );
  }

  function renderBrandHeader(subtitleOverride) {
    const entryMeta = ENTRY_COURSE ? getCourseMeta(ENTRY_COURSE) : null;
    const defaultSub = entryMeta
      ? (entryMeta.shortTitle + " · Enter your class code to continue")
      : "Enter your class code to continue";
    return el("header", { class: "pq-gate-brand" },
      el("img", { class: "pq-gate-logo", src: LOGO_SRC, alt: "", "aria-hidden": "true", width: "48", height: "48" }),
      el("div", { class: "pq-gate-title-wrap" },
        el("h1", { class: "pq-gate-title" }, "PYQUEST ", el("span", null, "ARENA")),
        el("p", { class: "pq-gate-subtitle" }, subtitleOverride || defaultSub)
      )
    );
  }

  function renderEntranceGate(state, payload) {
    showOnlySurface("gate");
    clearGateLockout();
    const entryMeta = ENTRY_COURSE ? getCourseMeta(ENTRY_COURSE) : null;
    document.title = entryMeta ? (entryMeta.shortTitle + " · " + getPlatformName()) : getPlatformName();

    const uName = state === "signed_in_no_class" ? userDisplayName(payload && payload.user) : "";
    const pendingLink = state === "signed_in_no_class" && payload && payload.pendingGoogleLink
      ? payload.pendingGoogleLink
      : null;
    const viewKey = "gate:" + state + ":" + uName + ":" + (pendingLink ? ("link:" + (pendingLink.studentNo || "")) : "") + ":" + (ENTRY_COURSE || "");
    if (currentGateView === viewKey && gateRoot && gateRoot.querySelector("#pq-gate-code, #pq-gate-link-student-no")) return;
    currentGateView = viewKey;
    if (!gateRoot) return;

    const privacyHref = resolvePlatformUrl("privacy.html");

    // Dedicated completion card when a PIN student just returned from Google OAuth to link accounts
    if (pendingLink && state === "signed_in_no_class") {
      const linkStudentIn = el("input", {
        id: "pq-gate-link-student-no",
        class: "input mono pq-gate-input",
        type: "text",
        autocomplete: "username",
        autocapitalize: "characters",
        spellcheck: "false",
        maxlength: "24",
        value: pendingLink.studentNo || "",
        placeholder: "Student number"
      });
      const linkPinIn = el("input", {
        id: "pq-gate-link-pin",
        class: "input mono pq-gate-input pq-gate-pin-input",
        type: "password",
        inputmode: "numeric",
        autocomplete: "current-password",
        maxlength: "6",
        placeholder: "6-digit PIN"
      });
      const linkSubmit = el("button", { type: "submit", class: "btn pq-gate-submit" }, "LINK ACCOUNT");
      const linkLockoutEl = el("div", { class: "pq-gate-lockout hide", role: "status", "aria-live": "polite" });
      const linkStatusEl = el("div", { class: "pq-gate-status", role: "status", "aria-live": "polite" });

      const setLinkStatus = (text, tone) => {
        if (!text) {
          linkStatusEl.textContent = "";
          linkStatusEl.className = "pq-gate-status";
          return;
        }
        linkStatusEl.className = "pq-gate-status pq-gate-notice " + (tone || "bad");
        linkStatusEl.textContent = text;
      };

      const startLinkLockout = (secs, baseMsg) => {
        clearGateLockout();
        let remaining = Math.max(0, Math.ceil(Number(secs) || 0));
        if (!remaining) {
          linkLockoutEl.classList.add("hide");
          linkLockoutEl.textContent = "";
          return;
        }
        const prefix = baseMsg || "Too many wrong PIN attempts.";
        const tick = () => {
          if (remaining <= 0) {
            clearGateLockout();
            linkLockoutEl.classList.add("hide");
            linkLockoutEl.textContent = "";
            return;
          }
          linkLockoutEl.classList.remove("hide");
          linkLockoutEl.textContent = prefix + " Try again in " + formatCountdown(remaining) + ".";
          remaining--;
        };
        tick();
        gateLockoutTimer = setInterval(tick, 1000);
      };

      const linkForm = el("form", {
        class: "pq-gate-form",
        novalidate: true,
        onsubmit: async (ev) => {
          ev.preventDefault();
          const sno = linkStudentIn.value.trim();
          const pin = linkPinIn.value.trim();
          if (!sno || !pin) {
            setLinkStatus("Enter your student number and 6-digit PIN.", "warn");
            (!sno ? linkStudentIn : linkPinIn).focus();
            return;
          }
          clearGateLockout();
          linkLockoutEl.classList.add("hide");
          linkStudentIn.disabled = true;
          linkPinIn.disabled = true;
          linkSubmit.disabled = true;
          linkSubmit.textContent = "Linking…";
          setLinkStatus("", "");
          try {
            const res = await PQCloud.linkGoogleWithPin(sno, pin);
            if (res && res.ok) {
              return;
            }
            if (res && (res.locked || res.rate_limited) && Number(res.retry_after_seconds) > 0) {
              startLinkLockout(res.retry_after_seconds, res.error || "Too many wrong PIN attempts.");
            } else {
              setLinkStatus((res && res.error) || "Student number or PIN did not match.", "bad");
            }
          } catch (err) {
            setLinkStatus((err && err.message) || "Could not link accounts right now. Please try again.", "bad");
          }
          linkStudentIn.disabled = false;
          linkPinIn.disabled = false;
          linkSubmit.disabled = false;
          linkSubmit.textContent = "LINK ACCOUNT";
          linkPinIn.value = "";
          linkPinIn.focus();
        }
      },
        el("div", { class: "pq-gate-field" },
          el("label", { class: "pq-gate-label", for: "pq-gate-link-student-no" }, "Student number"),
          linkStudentIn
        ),
        el("div", { class: "pq-gate-field" },
          el("label", { class: "pq-gate-label", for: "pq-gate-link-pin" }, "6-digit PIN"),
          linkPinIn
        ),
        linkSubmit,
        linkLockoutEl,
        linkStatusEl
      );

      gateRoot.replaceChildren(
        el("main", { class: "pq-gate-card", "aria-label": "Link Google account with student number and PIN" },
          renderBrandHeader("Confirm your PIN to finish linking Google"),
          el("div", { class: "pq-gate-notice ok", role: "status" },
            "Signed in with Google as ", el("strong", null, uName), ". Enter your 6-digit PIN once to link your Google account to your student record."
          ),
          linkForm,
          el("footer", { class: "pq-gate-footer" },
            el("div", { class: "pq-gate-footer-links" },
              el("button", {
                type: "button",
                class: "linkish",
                onclick: () => { if (globalThis.PQCloud && PQCloud.clearPendingGoogleLink) PQCloud.clearPendingGoogleLink(); }
              }, "Enter a class code instead"),
              el("button", {
                type: "button",
                class: "linkish",
                onclick: () => { if (globalThis.PQCloud && PQCloud.signOut) PQCloud.signOut(); }
              }, "Sign out"),
              el("a", { class: "pq-gate-privacy-link", href: privacyHref }, "Privacy Policy")
            )
          )
        )
      );
      linkPinIn.focus();
      return;
    }

    const notice = state === "expired"
      ? el("div", { class: "pq-gate-notice", role: "status" },
          "Your class pass has expired. Re-enter your class code to continue."
        )
      : state === "signed_in_no_class"
        ? el("div", { class: "pq-gate-notice warn", role: "status" },
            el("div", null, "Signed in as ", el("strong", null, uName), ". Enter a class code to join your class."),
            el("div", null, el("button", {
              type: "button",
              class: "btn plain sm",
              onclick: () => { if (globalThis.PQCloud && PQCloud.signOut) PQCloud.signOut(); }
            }, "Sign out"))
          )
        : null;

    let step2 = null; // { code, method: 'pin' | 'google' | 'both', displayName, courseKey }

    const codeInput = el("input", {
      id: "pq-gate-code",
      class: "input mono pq-gate-input",
      type: "text",
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      maxlength: "64",
      placeholder: "Enter class code"
    });

    const studentNoInput = el("input", {
      id: "pq-gate-student-no",
      class: "input mono pq-gate-input",
      type: "text",
      autocomplete: "username",
      autocapitalize: "characters",
      spellcheck: "false",
      maxlength: "24",
      placeholder: "Student number"
    });

    const pinInput = el("input", {
      id: "pq-gate-pin",
      class: "input mono pq-gate-input pq-gate-pin-input",
      type: "password",
      inputmode: "numeric",
      autocomplete: "current-password",
      maxlength: "6",
      placeholder: "6-digit PIN"
    });

    const step2HeadLabel = el("strong", null, "");
    const pinFieldsWrap = el("div", { class: "stack", style: "gap:12px" },
      el("div", { class: "pq-gate-field" },
        el("label", { class: "pq-gate-label", for: "pq-gate-student-no" }, "Student number"),
        studentNoInput
      ),
      el("div", { class: "pq-gate-field" },
        el("label", { class: "pq-gate-label", for: "pq-gate-pin" }, "6-digit PIN"),
        pinInput
      ),
      el("p", { class: "small dim" }, "Your PIN is on the slip your teacher gave you.")
    );

    const orDivider = el("div", { class: "pq-gate-or hide", "aria-hidden": "true" }, "or");
    const googleStep2Note = el("p", { class: "small dim" }, "");
    const googleStep2Btn = el("button", {
      type: "button",
      class: "btn blue pq-gate-google-btn",
      onclick: () => {
        if (!globalThis.PQCloud || typeof PQCloud.signIn !== "function") return;
        const code = step2 ? step2.code : codeInput.value.trim();
        googleStep2Btn.disabled = true;
        googleStep2Btn.textContent = "Opening Google sign-in…";
        PQCloud.signIn({ pendingClassCode: code || null });
      }
    }, "Continue with Google");
    const googleStep2Wrap = el("div", { class: "pq-gate-google-box hide" },
      googleStep2Note,
      googleStep2Btn
    );

    const submitBtn = el("button", { type: "submit", class: "btn pq-gate-submit" }, "ENTER ARENA");
    const lockoutEl = el("div", { id: "pq-gate-lockout", class: "pq-gate-lockout hide", role: "status", "aria-live": "polite" });
    const statusEl = el("div", { id: "pq-gate-status", class: "pq-gate-status", role: "status", "aria-live": "polite" });

    const setStatus = (text, tone) => {
      if (!text) {
        statusEl.textContent = "";
        statusEl.className = "pq-gate-status";
        return;
      }
      statusEl.className = "pq-gate-status pq-gate-notice " + (tone || "bad");
      statusEl.textContent = text;
    };

    const startLockout = (secs, baseMessage) => {
      clearGateLockout();
      let remaining = Math.max(0, Math.ceil(Number(secs) || 0));
      if (!remaining) {
        lockoutEl.classList.add("hide");
        lockoutEl.textContent = "";
        return;
      }
      const prefix = baseMessage || "Too many wrong attempts.";
      const tick = () => {
        if (remaining <= 0) {
          clearGateLockout();
          lockoutEl.classList.add("hide");
          lockoutEl.textContent = "";
          return;
        }
        lockoutEl.classList.remove("hide");
        lockoutEl.textContent = prefix + " Try again in " + formatCountdown(remaining) + ".";
        remaining--;
      };
      tick();
      gateLockoutTimer = setInterval(tick, 1000);
    };

    const googleFooterPrompt = state !== "signed_in_no_class"
      ? el("div", { class: "pq-gate-google-note" }, "Already enrolled with Google or an instructor?")
      : null;
    const googleFooterBtn = state !== "signed_in_no_class"
      ? el("button", {
          type: "button",
          class: "linkish pq-gate-google-link",
          onclick: () => { if (globalThis.PQCloud && PQCloud.signIn) PQCloud.signIn(); }
        }, "Sign in with Google")
      : null;

    const resetToStep1 = () => {
      clearGateLockout();
      lockoutEl.classList.add("hide");
      lockoutEl.textContent = "";
      step2 = null;
      codeInput.readOnly = false;
      codeInput.disabled = false;
      pinInput.value = "";
      step2Container.classList.add("hide");
      pinFieldsWrap.classList.remove("hide");
      orDivider.classList.add("hide");
      googleStep2Wrap.classList.add("hide");
      submitBtn.classList.remove("hide");
      submitBtn.disabled = false;
      submitBtn.textContent = "ENTER ARENA";
      if (googleFooterPrompt) googleFooterPrompt.classList.remove("hide");
      if (googleFooterBtn) googleFooterBtn.classList.remove("hide");
      setStatus("", "");
      codeInput.focus();
    };

    const enterStep2 = (info) => {
      clearGateLockout();
      lockoutEl.classList.add("hide");
      lockoutEl.textContent = "";
      step2 = info;
      codeInput.disabled = false;
      codeInput.readOnly = true;
      step2HeadLabel.textContent = info.displayName;
      step2Container.classList.remove("hide");

      // Hide bottom Google link during Step 2 (Google is either forbidden for 'pin' or shown prominently in Step 2 for 'google'/'both')
      if (googleFooterPrompt) googleFooterPrompt.classList.add("hide");
      if (googleFooterBtn) googleFooterBtn.classList.add("hide");

      if (info.method === "pin") {
        pinFieldsWrap.classList.remove("hide");
        orDivider.classList.add("hide");
        googleStep2Wrap.classList.add("hide");
        submitBtn.classList.remove("hide");
        submitBtn.disabled = false;
        submitBtn.textContent = "SIGN IN";
        setStatus("Class found: " + info.displayName + ". Enter your student number and PIN.", "ok");
        studentNoInput.focus();
      } else if (info.method === "google") {
        pinFieldsWrap.classList.add("hide");
        orDivider.classList.add("hide");
        googleStep2Wrap.classList.remove("hide");
        googleStep2Note.textContent = "This class uses Google sign-in. Sign in with Google to join " + info.displayName + ".";
        googleStep2Btn.className = "btn blue pq-gate-google-btn";
        googleStep2Btn.disabled = false;
        googleStep2Btn.textContent = "Continue with Google";
        submitBtn.classList.add("hide");
        setStatus("", "");
        googleStep2Btn.focus();
      } else {
        // 'both': offers Student Number + PIN AND Continue with Google
        pinFieldsWrap.classList.remove("hide");
        orDivider.classList.remove("hide");
        googleStep2Wrap.classList.remove("hide");
        googleStep2Note.textContent = "Have a Google account? Sign in with Google instead.";
        googleStep2Btn.className = "btn plain pq-gate-google-btn";
        googleStep2Btn.disabled = false;
        googleStep2Btn.textContent = "Continue with Google";
        submitBtn.classList.remove("hide");
        submitBtn.disabled = false;
        submitBtn.textContent = "SIGN IN WITH PIN";
        setStatus("Class found: " + info.displayName + ". Sign in with your student number and PIN, or continue with Google.", "ok");
        studentNoInput.focus();
      }
    };

    const step2Container = el("div", { class: "pq-gate-roster pq-gate-step2 hide" },
      el("div", { class: "pq-gate-roster-head" },
        el("span", null, "Class: ", step2HeadLabel),
        el("button", {
          type: "button",
          class: "linkish small",
          onclick: resetToStep1
        }, "Change code")
      ),
      pinFieldsWrap
    );

    const form = el("form", {
      class: "pq-gate-form",
      novalidate: true,
      onsubmit: async (ev) => {
        ev.preventDefault();
        if (!globalThis.PQCloud || typeof PQCloud.enterClassWithCode !== "function") {
          setStatus("Access service is still starting. Please try again in a moment.", "warn");
          return;
        }

        if (step2) {
          if (step2.method === "google") {
            if (typeof PQCloud.signIn === "function") {
              PQCloud.signIn({ pendingClassCode: step2.code });
            }
            return;
          }
          const sno = studentNoInput.value.trim();
          const pin = pinInput.value.trim();
          if (!sno || !pin) {
            setStatus("Enter your student number and 6-digit PIN.", "warn");
            (!sno ? studentNoInput : pinInput).focus();
            return;
          }
          clearGateLockout();
          lockoutEl.classList.add("hide");
          submittingGateCode = true;
          studentNoInput.disabled = true;
          pinInput.disabled = true;
          submitBtn.disabled = true;
          submitBtn.textContent = "Signing in…";
          setStatus("", "");
          try {
            const res = await PQCloud.enterClassWithRoster(step2.code, sno, pin);
            submittingGateCode = false;
            if (res && res.ok) {
              pendingWelcome = null;
              await enterPlatformAfterAccess(lastPayload || payload);
              return;
            }
            if (res && (res.locked || res.rate_limited)) {
              const waitSec = Number(res.retry_after_seconds) || 0;
              if (waitSec > 0) {
                startLockout(waitSec, res.error || "Too many wrong PIN attempts.");
              } else {
                setStatus((res.error || "Too many wrong PIN attempts.") + formatWait(waitSec), "warn");
              }
            } else {
              setStatus((res && res.error) || "Student number or PIN did not match.", "bad");
            }
          } catch (err) {
            submittingGateCode = false;
            setStatus((err && err.message) || "Could not sign in right now. Please try again.", "bad");
          }
          studentNoInput.disabled = false;
          pinInput.disabled = false;
          submitBtn.disabled = false;
          submitBtn.textContent = step2.method === "both" ? "SIGN IN WITH PIN" : "SIGN IN";
          pinInput.value = "";
          pinInput.focus();
          return;
        }

        const raw = codeInput.value.trim();
        if (!raw) {
          setStatus("Please enter the class code your instructor gave you.", "warn");
          codeInput.focus();
          return;
        }
        clearGateLockout();
        lockoutEl.classList.add("hide");
        submittingGateCode = true;
        codeInput.disabled = true;
        submitBtn.disabled = true;
        submitBtn.textContent = "Checking code…";
        setStatus("", "");
        try {
          const res = await PQCloud.enterClassWithCode(raw);
          submittingGateCode = false;
          if (res && res.ok) {
            if (res.mode === "guest" && !res.roster) {
              const cid = normalizeCourseId(res.course_id || res.course_key);
              const meta = cid ? getCourseMeta(cid) : null;
              pendingWelcome = {
                displayName: res.display_name || (meta ? (meta.shortTitle + " — " + meta.title) : getPlatformName()),
                courseId: cid,
                courseKey: res.course_key || (meta && meta.course_key) || ""
              };
              renderWelcome(pendingWelcome);
              loadEngineModules().catch(() => {});
              return;
            }
            pendingWelcome = null;
            await enterPlatformAfterAccess(lastPayload || payload);
            return;
          }

          const rawMethod = res && typeof res.sign_in_method === "string"
            ? res.sign_in_method.trim().toLowerCase()
            : "";
          const nextMethod = (rawMethod === "pin" || rawMethod === "google" || rawMethod === "both")
            ? rawMethod
            : (res && res.needs_roster)
              ? "pin"
              : (res && res.requires_google)
                ? "google"
                : null;

          if (nextMethod) {
            enterStep2({
              code: raw,
              method: nextMethod,
              displayName: (res && (res.display_name || res.course_key)) || "Your class",
              courseKey: (res && res.course_key) || ""
            });
            return;
          }

          if (res && res.rate_limited) {
            const waitSec = Number(res.retry_after_seconds) || 0;
            if (waitSec > 0) {
              startLockout(waitSec, res.error || "Too many incorrect class code attempts.");
            } else {
              setStatus((res.error || "Too many incorrect class code attempts.") + formatWait(waitSec), "warn");
            }
          } else {
            setStatus((res && res.error) || "That class code is not valid. Check the code your teacher gave you and try again.", "bad");
          }
        } catch (err) {
          submittingGateCode = false;
          const offline = err && (err.code === "NETWORK_OFFLINE" || err.offline);
          setStatus(
            (err && err.message) || (offline ? "You appear to be offline. Reconnect and try your class code again." : "Could not verify class code right now. Please try again."),
            offline ? "warn" : "bad"
          );
        }
        codeInput.disabled = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "ENTER ARENA";
        codeInput.focus();
      }
    },
      el("div", { class: "pq-gate-field" },
        el("label", { class: "pq-gate-label", for: "pq-gate-code" }, "Class code"),
        codeInput
      ),
      step2Container,
      submitBtn,
      orDivider,
      googleStep2Wrap,
      lockoutEl,
      statusEl
    );

    const footerLinks = el("div", { class: "pq-gate-footer-links" },
      googleFooterBtn,
      el("a", { class: "pq-gate-privacy-link", href: privacyHref }, "Privacy Policy")
    );
    const footerChildren = [googleFooterPrompt, footerLinks].filter(Boolean);

    gateRoot.replaceChildren(
      el("main", { class: "pq-gate-card", "aria-label": getPlatformName() + " entrance gate" },
        renderBrandHeader(),
        notice,
        form,
        el("p", { class: "pq-gate-course-note" }, "Enter the class code provided by your instructor. This platform is available to students enrolled in the course."),
        el("footer", { class: "pq-gate-footer" }, footerChildren)
      )
    );
  }

  function renderWelcome(info) {
    showOnlySurface("gate");
    document.title = "Access Granted · " + getPlatformName();
    const displayName = (info && info.displayName) || getPlatformName();
    const viewKey = "welcome:" + displayName;
    if (currentGateView === viewKey && gateRoot && gateRoot.querySelector(".pq-gate-start")) return;
    currentGateView = viewKey;
    if (!gateRoot) return;

    const privacyHref = resolvePlatformUrl("privacy.html");
    const startBtn = el("button", {
      type: "button",
      class: "btn big pq-gate-start",
      onclick: async () => {
        startBtn.disabled = true;
        startBtn.textContent = "Opening…";
        pendingWelcome = null;
        await enterPlatformAfterAccess(lastPayload);
      }
    }, "START PLAYING");

    gateRoot.replaceChildren(
      el("main", { class: "pq-gate-card pq-gate-welcome", "aria-label": "Access granted welcome" },
        el("span", { class: "pq-gate-badge", role: "status" }, "ACCESS GRANTED"),
        el("h1", { class: "pq-gate-welcome-title" }, "Welcome to " + getPlatformName()),
        el("p", { class: "pq-gate-class-name" }, displayName),
        startBtn,
        el("div", { class: "pq-gate-optional-card" },
          el("button", {
            type: "button",
            class: "btn plain pq-gate-google-opt",
            onclick: () => { if (globalThis.PQCloud && PQCloud.signIn) PQCloud.signIn(); }
          }, "Continue with Google"),
          el("p", { class: "small dim" }, "Optional: Save your XP, mastery map, and progress across devices.")
        ),
        el("footer", { class: "pq-gate-footer" },
          el("div", { class: "pq-gate-footer-links" },
            el("a", { class: "pq-gate-privacy-link", href: privacyHref }, "Privacy Policy")
          )
        )
      )
    );
  }

  // -------------------------------------------------------------------------
  // Course Home ("Your courses" & "Review")
  // -------------------------------------------------------------------------

  function getCourseBuiltWeeksCount(cid, meta) {
    const pack = registeredPacks[cid];
    if (pack) {
      if (globalThis.PQReviewBridge && typeof PQReviewBridge.getBuiltWeeksSummary === "function") {
        return PQReviewBridge.getBuiltWeeksSummary(pack);
      }
      const weeks = Array.isArray(pack.weeks) ? pack.weeks : [];
      const itemWeeks = new Set();
      for (const it of (Array.isArray(pack.items) ? pack.items : [])) {
        const wk = Number(it && (it.week || it.w));
        if (wk >= 1) itemWeeks.add(wk);
      }
      for (const w of weeks) {
        const wk = Number(w && (w.week || w.n));
        if (wk >= 1 && Array.isArray(w.missions) && w.missions.length > 0) itemWeeks.add(wk);
      }
      return { builtCount: itemWeeks.size, totalCount: weeks.length || (meta && meta.weeksCount) || 14 };
    }
    const total = (meta && meta.weeksCount) || 14;
    const ready = Boolean(meta && meta.status === "ready");
    return { builtCount: ready ? total : 0, totalCount: total };
  }

  function getInClassSchedule(courseId) {
    const cid = normalizeCourseId(courseId);
    if (!cid) return null;
    const base = IN_CLASS_SCHEDULES[cid] || null;
    const pack = registeredPacks[cid];
    const packSched = pack && pack.inClassSchedule;
    if (typeof packSched === "string" && packSched.trim()) {
      return {
        hoursLabel: base ? base.hoursLabel : "In class",
        text: base ? base.text : packSched.trim(),
        packText: packSched.trim()
      };
    }
    if (packSched && typeof packSched === "object" && packSched.text) {
      return {
        hoursLabel: String(packSched.hoursLabel || (base ? base.hoursLabel : "In class")),
        text: String(packSched.text),
        packText: String(packSched.text)
      };
    }
    return base ? { hoursLabel: base.hoursLabel, text: base.text, packText: base.hoursLabel + ": " + base.text } : null;
  }

  function renderCourseCard(courseEntry, { isReview = false, isTeacher = false } = {}) {
    const cid = normalizeCourseId(courseEntry && (courseEntry.course_id || courseEntry.course_key));
    const meta = getCourseMeta(cid);
    const isComingSoon = meta.status === "coming_soon";
    const progress = getCourseProgressSummary(cid);
    const builtInfo = getCourseBuiltWeeksCount(cid, meta);
    const schedule = !isReview ? getInClassSchedule(cid) : null;

    const statusPill = isReview
      ? el("span", { class: "pill pq-course-pill-review" }, "Open for review")
      : isComingSoon
        ? el("span", { class: "pill pq-course-pill-coming" }, "Coming soon")
        : el("span", { class: "pill blue" }, courseEntry.academic_year || (meta.weeksCount + " weeks"));

    const subtitleText = isReview
      ? "Practice only · All built weeks unlocked"
      : (meta.tagline || meta.summary || "Interactive Python practice");
    let metaLine = "";
    if (isTeacher) {
      metaLine = isComingSoon
        ? "Teacher preview · stub pack"
        : ("Teacher mode · " + meta.weeksCount + " weeks");
    } else if (isReview) {
      const weeksTxt = builtInfo.builtCount > 0
        ? (builtInfo.builtCount === builtInfo.totalCount
            ? (builtInfo.builtCount + " built weeks")
            : (builtInfo.builtCount + " of " + builtInfo.totalCount + " weeks built"))
        : "0 built weeks yet";
      const progTxt = progress.missionsCompleted > 0
        ? (" · " + progress.missionsCompleted + (progress.missionsCompleted === 1 ? " item done" : " items done"))
        : "";
      metaLine = weeksTxt + progTxt;
    } else if (progress.missionsCompleted > 0) {
      metaLine = progress.missionsCompleted === 1
        ? "1 mission completed"
        : (progress.missionsCompleted + " missions completed");
    } else if (isComingSoon) {
      metaLine = "Opening soon for this term";
    } else {
      metaLine = "Ready to start";
    }

    const btnLabel = isReview
      ? ("Review " + meta.shortTitle)
      : isComingSoon
        ? ("Preview " + meta.shortTitle)
        : ("Open " + meta.shortTitle);

    const openBtn = el("button", {
      type: "button",
      class: isReview ? "btn plain" : "btn",
      onclick: async () => {
        openBtn.disabled = true;
        openBtn.textContent = "Opening " + meta.shortTitle + "…";
        try {
          await activateCourse(cid);
        } catch (err) {
          console.error("Course activation failed:", err);
          openBtn.disabled = false;
          openBtn.textContent = btnLabel;
          showCourseHome({ notice: "Could not open " + meta.shortTitle + ". Check your connection and try again.", tone: "bad" });
        }
      }
    }, btnLabel);

    return el("article", {
      class:
        "pq-course-card" +
        (isReview ? " pq-course-card-review" : "") +
        (isComingSoon ? " pq-course-card-coming" : ""),
      style: "--card-accent:" + (meta.accentHex || "#2c5fd3"),
      "data-course-id": cid
    },
      el("div", { class: "pq-course-card-head" },
        el("span", { class: "pq-course-code-badge" }, meta.shortTitle),
        statusPill
      ),
      el("h3", { class: "pq-course-card-title" }, meta.title),
      el("p", { class: "pq-course-card-tagline" }, subtitleText),
      schedule
        ? el("p", { class: "pq-course-card-schedule", "data-pq-schedule": cid },
            el("strong", null, "In class (" + schedule.hoursLabel + "): "),
            schedule.text
          )
        : null,
      el("div", { class: "pq-course-card-meta" }, el("span", null, metaLine)),
      el("div", { class: "pq-course-card-actions" }, openBtn)
    );
  }

  function showCourseHome(opts = {}) {
    const cloud = globalThis.PQCloud;
    if (!cloud || !cloud.hasAppAccess()) {
      renderEntranceGate((cloud && cloud.getAccessState()) || "no_access", lastPayload);
      return;
    }

    // Persist current course state cleanly without tearing down the warm Pyodide worker
    try {
      if (appMounted && activeCourseId && globalThis.PQ && PQ.State && typeof PQ.State.persistNow === "function") {
        PQ.State.persistNow();
      }
      if (globalThis.PQHelp) {
        if (typeof PQHelp.closeModal === "function") PQHelp.closeModal({ restoreFocus: false });
        if (typeof PQHelp.dismissActiveTooltip === "function") PQHelp.dismissActiveTooltip();
      }
    } catch {}

    inCourseHome = true;
    currentGateView = "";
    showOnlySurface("courses");
    document.documentElement.style.removeProperty("--pq-course-accent");
    document.title = "Courses · " + getPlatformName();

    if (!courseHomeRoot) return;

    const teacher = typeof cloud.isTeacher === "function" && cloud.isTeacher();
    const roster = typeof cloud.isRosterStudent === "function" && cloud.isRosterStudent();
    const guest = typeof cloud.isGuest === "function" && cloud.isGuest();
    const enrolled = typeof cloud.getEnrolledCourses === "function" ? cloud.getEnrolledCourses() : [];
    const review = typeof cloud.getReviewCourses === "function" ? cloud.getReviewCourses() : [];
    const summary = getOverallProfileSummary();
    const privacyHref = resolvePlatformUrl("privacy.html");

    const accountChildren = [];
    if (teacher) {
      const u = lastPayload && lastPayload.user;
      accountChildren.push(
        el("div", { class: "pq-courses-who" },
          el("strong", null, (u && u.name) || "Teacher"),
          el("span", null, "Teacher mode · demo-safe")
        ),
        el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => cloud.signOut()
        }, "Sign out")
      );
    } else if (roster) {
      const id = cloud.getRosterIdentity && cloud.getRosterIdentity();
      const fName = (id && id.fullName) || "";
      const sNo = (id && id.studentNo) || "";
      const label = fName && sNo ? (fName + " · " + sNo) : (fName || sNo || "Student");
      const signOutBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: async () => {
          signOutBtn.disabled = true;
          signOutBtn.textContent = "Signing out…";
          try {
            await cloud.signOut();
          } catch {
            signOutBtn.disabled = false;
            signOutBtn.textContent = "Sign out";
          }
        }
      }, "Sign out");
      accountChildren.push(
        el("div", { class: "pq-courses-who" },
          el("strong", null, label),
          el("span", null, id && id.hasGoogle ? "Student number & Google linked" : "Saved to your student account")
        ),
        signOutBtn
      );
    } else if (guest) {
      accountChildren.push(
        el("div", { class: "pq-courses-who" },
          el("strong", null, "Playing as Guest"),
          el("span", null, "Saved on this device")
        ),
        el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => cloud.signIn()
        }, "Save with Google")
      );
    } else {
      const u = lastPayload && lastPayload.user;
      accountChildren.push(
        el("div", { class: "pq-courses-who" },
          el("strong", null, (u && u.name) || "Student"),
          el("span", null, "Synced with Google")
        ),
        el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => cloud.signOut()
        }, "Sign out")
      );
    }

    const noticeEl = opts && opts.notice
      ? el("div", { class: "pq-gate-notice " + (opts.tone || "warn"), role: "status" }, opts.notice)
      : null;

    const yourCoursesSection = el("section", { class: "pq-courses-section", "aria-labelledby": "pq-your-courses-heading" },
      el("div", { class: "pq-courses-section-head" },
        el("h2", { id: "pq-your-courses-heading", class: "pq-courses-section-title" }, "Your courses"),
        teacher ? el("span", { class: "pq-courses-section-sub" }, "Switch into any course to preview or teach") : null
      ),
      enrolled.length
        ? el("div", { class: "pq-courses-grid" },
            enrolled.map((c) => renderCourseCard(c, { isReview: false, isTeacher: teacher }))
          )
        : el("div", { class: "card" },
            el("p", { class: "dim" }, "No active courses found yet. Enter a class code or ask your instructor.")
          )
    );

    const reviewSection = review.length > 0
      ? el("section", { class: "pq-courses-section", "aria-labelledby": "pq-review-courses-heading" },
          el("div", { class: "pq-courses-section-head" },
            el("h2", { id: "pq-review-courses-heading", class: "pq-courses-section-title" }, "Review"),
            el("span", { class: "pq-courses-section-sub" }, "Practice only · All built weeks unlocked")
          ),
          el("div", { class: "pq-courses-grid" },
            review.map((c) => renderCourseCard(c, { isReview: true, isTeacher: teacher }))
          )
        )
      : null;

    courseHomeRoot.replaceChildren(
      el("main", { class: "pq-courses-container", "aria-label": "Your courses" },
        el("header", { class: "pq-courses-header" },
          el("div", { class: "pq-courses-brand-col" },
            el("div", { class: "pq-gate-brand" },
              el("img", { class: "pq-gate-logo", src: LOGO_SRC, alt: "", "aria-hidden": "true", width: "44", height: "44" }),
              el("div", { class: "pq-gate-title-wrap" },
                el("h1", { class: "pq-gate-title" }, "PYQUEST ", el("span", null, "ARENA")),
                el("p", { class: "pq-gate-subtitle" }, "Choose a course to open.")
              )
            ),
            !teacher && summary.courseCount > 0
              ? el("div", { class: "pq-courses-summary", "aria-label": "Overall progress summary" }, summary.label)
              : null
          ),
          el("div", { class: "pq-courses-account" }, accountChildren)
        ),
        noticeEl,
        yourCoursesSection,
        reviewSection,
        el("footer", { class: "pq-courses-footer" },
          el("a", { href: privacyHref }, "Privacy Policy")
        )
      )
    );
  }

  // -------------------------------------------------------------------------
  // Course Activation & Lifecycle
  // -------------------------------------------------------------------------

  async function activateCourse(courseId, opts = {}) {
    const cid = normalizeCourseId(courseId);
    if (!cid) throw new Error("Missing course ID.");

    const cloud = globalThis.PQCloud;
    if (!cloud || !cloud.hasAppAccess()) {
      const st = cloud ? cloud.getAccessState() : "no_access";
      renderEntranceGate(st === "expired" || st === "signed_in_no_class" ? st : "no_access", lastPayload);
      return null;
    }

    if (typeof cloud.hasCourseAccess === "function" && !cloud.hasCourseAccess(cid)) {
      const meta = getCourseMeta(cid);
      showCourseHome({ notice: "You are not enrolled in " + meta.shortTitle + ".", tone: "warn" });
      return null;
    }

    const gen = ++activationGen;
    const isSwitching = appMounted && activeCourseId && activeCourseId !== cid;
    if (!appMounted && !inCourseHome) {
      const meta = getCourseMeta(cid);
      renderLoading("Opening " + meta.shortTitle + "…");
    }

    await loadEngineModules();
    const pack = await loadPackScripts(cid);
    if (gen !== activationGen) return null;

    const prevPack = activePack;
    if (prevPack && prevPack !== pack) {
      try {
        if (globalThis.PQ && PQ.State && typeof PQ.State.persistNow === "function") {
          PQ.State.persistNow();
        }
        if (globalThis.PQHelp) {
          if (typeof PQHelp.closeModal === "function") PQHelp.closeModal({ restoreFocus: false });
          if (typeof PQHelp.dismissActiveTooltip === "function") PQHelp.dismissActiveTooltip();
        }
        if (prevPack.hooks && typeof prevPack.hooks.onDeactivate === "function") {
          prevPack.hooks.onDeactivate(globalThis.PQ, prevPack);
        }
      } catch (err) {
        console.warn("Previous pack deactivate warning:", err);
      }
    }

    activeCourseId = cid;
    activePack = pack;
    activeMatrix = packMatrices.get(cid) || buildNormalizedMatrix(pack);

    if (typeof cloud.setActiveCourseId === "function") {
      cloud.setActiveCourseId(cid);
    }

    const meta = getCourseMeta(cid);
    const accent = (pack.identity && pack.identity.accentHex) || (meta && meta.accentHex) || "";
    if (accent) document.documentElement.style.setProperty("--pq-course-accent", accent);
    else document.documentElement.style.removeProperty("--pq-course-accent");

    if (typeof cloud.loadCourseProgress === "function") {
      await cloud.loadCourseProgress(cid).catch(() => {});
      if (gen !== activationGen) return null;
    }

    if (typeof cloud.getMyCoursePacing === "function") {
      await Promise.race([
        cloud.getMyCoursePacing(cid, { force: true }).catch(() => null),
        new Promise((resolve) => setTimeout(resolve, 1500))
      ]);
      if (gen !== activationGen) return null;
    }

    if (globalThis.PQCoach && typeof PQCoach.loadPack === "function") {
      try {
        PQCoach.loadPack((pack.modes && pack.modes.coach) || pack.coach || null);
      } catch (err) {
        console.warn("PQCoach.loadPack warning:", err);
      }
    }

    // Clear stale return context whenever opening a non-matching course
    try {
      if (globalThis.PQReviewBridge && typeof PQReviewBridge.getReturnContext === "function") {
        const retCtx = PQReviewBridge.getReturnContext();
        if (retCtx && retCtx.reviewCourseId !== cid) {
          PQReviewBridge.clearReturnContext();
        }
      }
    } catch {}

    let targetHash = opts.returnHash || opts.hash || null;
    if (!targetHash) {
      if (opts.preserveHash && location.hash && location.hash !== "#courses") {
        targetHash = location.hash;
      } else if (isSwitching || location.hash === "#courses") {
        targetHash = "#home";
      }
    }

    inCourseHome = false;
    currentGateView = "";
    showOnlySurface("app");

    if (typeof globalThis.PQBootCourse === "function") {
      globalThis.PQBootCourse({
        mountEl: appRoot,
        pack,
        reloadState: true,
        returnHash: targetHash
      });
    } else {
      if (globalThis.PQ && typeof PQ.hydrateFromPack === "function") {
        PQ.hydrateFromPack(pack);
      }
      if (typeof globalThis.PQBootApp === "function") {
        globalThis.PQBootApp({
          mountEl: appRoot,
          pack,
          reloadState: true,
          returnHash: targetHash
        });
      }
    }

    if (pack.hooks && typeof pack.hooks.onActivate === "function") {
      try {
        pack.hooks.onActivate(globalThis.PQ, pack);
      } catch (err) {
        console.warn("Pack onActivate warning:", err);
      }
    }

    document.title = (pack.shortTitle || cid.toUpperCase()) + " · " + getPlatformName();
    appMounted = true;

    if (globalThis.PQ && typeof PQ.emit === "function") {
      try {
        PQ.emit("course-change", { courseId: cid, courseKey: pack.course_key || cid.toUpperCase(), pack });
      } catch {}
    }

    return pack;
  }

  async function enterPlatformAfterAccess(payload) {
    if (enteringPlatform) return;
    enteringPlatform = true;
    try {
      const cloud = globalThis.PQCloud;
      if (!cloud || !cloud.hasAppAccess()) {
        const st = cloud ? cloud.getAccessState() : "no_access";
        renderEntranceGate(st === "expired" || st === "signed_in_no_class" ? st : "no_access", lastPayload);
        return;
      }

      if (!engineLoaded) {
        renderLoading("Opening " + getPlatformName() + "…");
      }
      await loadEngineModules();

      if (!cloud.hasAppAccess()) {
        const st = cloud.getAccessState();
        renderEntranceGate(st === "expired" || st === "signed_in_no_class" ? st : "no_access", lastPayload);
        return;
      }

      const retHash =
        (typeof cloud.consumeReturnHash === "function" && cloud.consumeReturnHash()) ||
        (payload && payload.returnHash) ||
        null;

      const enrolled = typeof cloud.getEnrolledCourses === "function" ? cloud.getEnrolledCourses() : [];
      const review = typeof cloud.getReviewCourses === "function" ? cloud.getReviewCourses() : [];
      const teacher = typeof cloud.isTeacher === "function" && cloud.isTeacher();

      // Direct-link course entry (/pyquest/cp1/, /pyquest/cp2/, /pyquest/dsa/)
      if (ENTRY_COURSE) {
        if (typeof cloud.hasCourseAccess === "function" && cloud.hasCourseAccess(ENTRY_COURSE)) {
          await activateCourse(ENTRY_COURSE, { returnHash: retHash });
          return;
        }
        const meta = getCourseMeta(ENTRY_COURSE);
        showCourseHome({
          notice: "You are not enrolled in " + meta.shortTitle + ".",
          tone: "warn"
        });
        return;
      }

      // Root entry (/pyquest/): auto-enter when student has exactly 1 active course and 0 review courses
      if (!teacher && enrolled.length === 1 && review.length === 0) {
        await activateCourse(enrolled[0].course_id, { returnHash: retHash });
        return;
      }

      showCourseHome();
    } catch (err) {
      console.error("PyQuest platform load failed:", err);
      showOnlySurface("gate");
      currentGateView = "error";
      if (gateRoot) {
        gateRoot.replaceChildren(
          el("main", { class: "pq-gate-card", "aria-label": "Loading error" },
            renderBrandHeader(),
            el("div", { class: "pq-gate-notice bad", role: "alert" },
              "PyQuest could not finish loading its learning modules. Check your connection and try again."
            ),
            el("button", {
              type: "button",
              class: "btn pq-gate-submit",
              onclick: () => { enteringPlatform = false; enterPlatformAfterAccess(lastPayload); }
            }, "Try again")
          )
        );
      }
    } finally {
      enteringPlatform = false;
    }
  }

  function unmountApp(clearInMemory) {
    activationGen++;
    const hadMountedCourse = appMounted && !!activeCourseId;
    if (!clearInMemory && hadMountedCourse && globalThis.PQ && PQ.State && typeof PQ.State.persistNow === "function") {
      try { PQ.State.persistNow(); } catch {}
    }

    inCourseHome = false;
    activeCourseId = null;
    activePack = null;
    activeMatrix = EMPTY_MATRIX;
    document.documentElement.style.removeProperty("--pq-course-accent");

    if (!appMounted) {
      if (courseHomeRoot) courseHomeRoot.replaceChildren();
      showOnlySurface("gate");
      return;
    }

    try {
      if (globalThis.PQHelp) {
        if (typeof PQHelp.stopTop3AutoCheck === "function") PQHelp.stopTop3AutoCheck();
        if (typeof PQHelp.closeModal === "function") PQHelp.closeModal({ restoreFocus: false });
        if (typeof PQHelp.dismissActiveTooltip === "function") PQHelp.dismissActiveTooltip();
        if (typeof PQHelp.dismissReadyBanner === "function") PQHelp.dismissReadyBanner();
      } else {
        document.querySelectorAll(".pq-help-backdrop, .pq-tip-pop, .pq-ready-banner").forEach((n) => n.remove());
      }
    } catch {}

    if (clearInMemory) {
      try {
        if (globalThis.PQReviewBridge && typeof PQReviewBridge.clearReturnContext === "function") {
          PQReviewBridge.clearReturnContext();
        }
      } catch {}
      if (globalThis.PQ && PQ.State && typeof PQ.State.resetInMemory === "function") {
        PQ.State.resetInMemory();
      }
      if (globalThis.PQTeacher && typeof PQTeacher.clearCache === "function") {
        PQTeacher.clearCache();
      }
      if (location.hash === "#teacher" || location.hash === "#class-battle") {
        try { history.replaceState(null, "", location.pathname + location.search); } catch {}
      }
    }

    if (appRoot) appRoot.textContent = "";
    if (courseHomeRoot) courseHomeRoot.textContent = "";
    showOnlySurface("gate");
    appMounted = false;
    enteringPlatform = false;
  }

  // -------------------------------------------------------------------------
  // Public Frozen API (`window.PQPlatform`) & Gate Compatibility Hook
  // -------------------------------------------------------------------------

  function openCourse(courseId, opts = {}) {
    const cleanOpts = opts && typeof opts === "object"
      ? { ...opts, returnHash: opts.returnHash || opts.hash || null }
      : {};
    return activateCourse(courseId, cleanOpts);
  }

  const platformApi = Object.freeze({
    registerPack,
    getPack,
    ensurePackLoaded,
    getActivePack,
    getActiveCourseId,
    getActiveCourseKey,
    activateCourse,
    openCourse,
    showCourseHome,
    canShowCourseHome,
    getCourseUrl,
    storageKey,
    getPlatformRoot,
    getCourseMeta,
    getInClassSchedule,
    getAvailableCourses,
    getCourseProgressSummary,
    getOverallProfileSummary,
    resolvePlatformUrl,
    entryCourse: ENTRY_COURSE
  });

  try {
    Object.defineProperty(globalThis, "PQPlatform", {
      value: platformApi,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis.PQPlatform = platformApi;
  }

  globalThis.PQShowGate = (reason) => {
    pendingWelcome = null;
    unmountApp(false);
    renderEntranceGate(reason || "expired", lastPayload);
  };

  window.addEventListener("hashchange", () => {
    if (location.hash === "#courses" && canShowCourseHome()) {
      showCourseHome();
    } else if (inCourseHome && appMounted && activeCourseId && location.hash !== "#courses") {
      inCourseHome = false;
      showOnlySurface("app");
      const meta = getCourseMeta(activeCourseId);
      if (meta && meta.accentHex) {
        document.documentElement.style.setProperty("--pq-course-accent", meta.accentHex);
      }
      document.title = ((activePack && activePack.shortTitle) || activeCourseId.toUpperCase()) + " · " + getPlatformName();
    }
  });

  // -------------------------------------------------------------------------
  // Auth Access State Subscription
  // -------------------------------------------------------------------------

  function handleAccessChange(payload) {
    lastPayload = payload || { state: "no_access", hasAccess: false };
    const state = lastPayload.state || "loading";

    if (state === "loading") {
      if (!appMounted && !inCourseHome) renderLoading("Checking class access…");
      return;
    }

    if (state === "no_access" || state === "expired" || state === "signed_in_no_class") {
      pendingWelcome = null;
      unmountApp(state === "no_access");
      renderEntranceGate(state, lastPayload);
      return;
    }

    if (state === "guest" && !lastPayload.isRoster && (submittingGateCode || pendingWelcome)) {
      if (!pendingWelcome) {
        const ci = lastPayload.classInfo || lastPayload.guestGrant || {};
        const cid = normalizeCourseId(ci.course_id || ci.course_key || ci.courseKey);
        const meta = cid ? getCourseMeta(cid) : null;
        pendingWelcome = {
          displayName: ci.display_name || ci.displayName || (meta ? (meta.shortTitle + " — " + meta.title) : getPlatformName()),
          courseId: cid,
          courseKey: ci.course_key || ci.courseKey || (meta && meta.course_key) || ""
        };
      }
      renderWelcome(pendingWelcome);
      loadEngineModules().catch(() => {});
      return;
    }

    if (state === "guest" || state === "student" || state === "teacher") {
      if (appMounted && !inCourseHome) {
        showOnlySurface("app");
        if (globalThis.PQCloud && typeof PQCloud.mountUi === "function") PQCloud.mountUi();
        return;
      }
      if (inCourseHome) {
        showCourseHome();
        return;
      }
      enterPlatformAfterAccess(lastPayload);
    }
  }

  if (globalThis.PQCloud && typeof PQCloud.onAccessChange === "function") {
    PQCloud.onAccessChange(handleAccessChange);
  } else {
    renderEntranceGate("no_access", null);
  }
})();
