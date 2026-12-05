(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. Course-Agnostic Active Pack & Matrix Helpers
  // ---------------------------------------------------------------------------
  const EMPTY_WEEKS = Object.freeze([]);
  const EMPTY_OBJ = Object.freeze({});

  const DIFF_NAME_TO_NUM = Object.freeze({
    basic: 1,
    intermediate: 2,
    challenging: 3,
    stretch: 4
  });

  const DIFF_NUM_TO_NAME = Object.freeze({
    1: "basic",
    2: "intermediate",
    3: "challenging",
    4: "stretch"
  });

  const STATES = Object.freeze([
    "Not started",
    "Learning",
    "Practicing",
    "Developing",
    "Strong",
    "Mastered"
  ]);

  const BANDS = Object.freeze([
    "Early Stage",
    "Building Foundations",
    "Developing Final Readiness",
    "Strong Final Readiness",
    "Exam Ready"
  ]);

  const SUBSTANTIVE_FORMATS = new Set(["code", "build_structure", "bug", "decompose", "measure", "algo_arena"]);
  const MAX_RECENT = 40;

  // Session-only fallback buffers keyed by course storage key (used in demo mode or when storage is unavailable)
  const memoryRecentByKey = new Map();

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
    const pack = getActivePack();
    if (pack && pack.course_id) return String(pack.course_id).trim().toLowerCase();
    return "default";
  }

  function getCourseShortTitle() {
    const pack = getActivePack();
    if (pack && pack.shortTitle) return String(pack.shortTitle);
    if (pack && pack.course_key) return String(pack.course_key);
    const m = globalThis.PQC_MATRIX;
    if (m && m.COURSE) return String(m.COURSE);
    return "Course";
  }

  function getRecentKey() {
    try {
      const plat = globalThis.PQPlatform;
      if (plat && typeof plat.storageKey === "function") {
        return plat.storageKey("recent");
      }
    } catch {}
    return "pyquest-platform-recent-v1:" + getActiveCourseId();
  }

  function getMemoryRecentMap() {
    const key = getRecentKey();
    if (!memoryRecentByKey.has(key)) {
      memoryRecentByKey.set(key, new Map());
    }
    return memoryRecentByKey.get(key);
  }

  // ---------------------------------------------------------------------------
  // 2. Demo Guard & Dynamic Matrix / Pack Lookups
  // ---------------------------------------------------------------------------
  function isDemoSession() {
    try {
      const tm = globalThis.PQTeacher;
      if (tm && typeof tm.isDemoMode === "function" && tm.isDemoMode() === true) return true;
      const cl = globalThis.PQCloud;
      if (cl && typeof cl.isTeacher === "function" && cl.isTeacher() === true) return true;
    } catch {
      return false;
    }
    return false;
  }

  function getWeeks() {
    const m = globalThis.PQC_MATRIX;
    if (m && Array.isArray(m.WEEKS) && m.WEEKS.length) return m.WEEKS;
    const pack = getActivePack();
    if (pack && Array.isArray(pack.weeks) && pack.weeks.length) return pack.weeks;
    if (pack && pack.matrix && Array.isArray(pack.matrix.WEEKS) && pack.matrix.WEEKS.length) {
      return pack.matrix.WEEKS;
    }
    return EMPTY_WEEKS;
  }

  function getMaxWeekNumber() {
    const wks = getWeeks();
    if (!wks.length) return 14;
    let maxW = wks.length;
    for (const w of wks) {
      const num = Number(w && w.week);
      if (Number.isFinite(num) && num > maxW) maxW = Math.round(num);
    }
    return Math.max(1, maxW);
  }

  function getLegacyWorldMap() {
    const m = globalThis.PQC_MATRIX;
    if (m && m.EXISTING_WORLD_TO_WEEK && typeof m.EXISTING_WORLD_TO_WEEK === "object") {
      return m.EXISTING_WORLD_TO_WEEK;
    }
    const pack = getActivePack();
    if (pack && pack.modes && pack.modes.legacyWorldToWeek && typeof pack.modes.legacyWorldToWeek === "object") {
      return pack.modes.legacyWorldToWeek;
    }
    if (pack && pack.matrix && pack.matrix.EXISTING_WORLD_TO_WEEK && typeof pack.matrix.EXISTING_WORLD_TO_WEEK === "object") {
      return pack.matrix.EXISTING_WORLD_TO_WEEK;
    }
    return EMPTY_OBJ;
  }

  function getLegacyItemWeekOverrides() {
    const m = globalThis.PQC_MATRIX;
    if (m && m.LEGACY_ITEM_WEEK_OVERRIDES && typeof m.LEGACY_ITEM_WEEK_OVERRIDES === "object") {
      return m.LEGACY_ITEM_WEEK_OVERRIDES;
    }
    const pack = getActivePack();
    if (pack && pack.modes && pack.modes.legacyWeekOverrides && typeof pack.modes.legacyWeekOverrides === "object") {
      return pack.modes.legacyWeekOverrides;
    }
    return EMPTY_OBJ;
  }

  function getSkillToWeekMap() {
    const map = {};
    const wks = getWeeks();
    for (const w of wks) {
      const wn = Number(w && w.week);
      if (!Number.isFinite(wn) || wn < 1) continue;
      const sks = Array.isArray(w.skills) ? w.skills : [];
      for (const sk of sks) {
        if (sk && map[sk] === undefined) map[sk] = Math.round(wn);
      }
    }
    const m = globalThis.PQC_MATRIX;
    const matrixSkills = m && Array.isArray(m.SKILLS) ? m.SKILLS : [];
    for (const s of matrixSkills) {
      if (s && s.id && Number.isFinite(Number(s.week))) {
        map[s.id] = Math.round(Number(s.week));
      }
    }
    const pack = getActivePack();
    const packSkills = pack && Array.isArray(pack.skills) ? pack.skills : [];
    for (const s of packSkills) {
      if (s && s.id && Number.isFinite(Number(s.week))) {
        map[s.id] = Math.round(Number(s.week));
      }
    }
    return map;
  }

  function getCapstoneConfig() {
    const pack = getActivePack();
    if (pack && pack.modes && Object.prototype.hasOwnProperty.call(pack.modes, "capstone")) {
      return pack.modes.capstone || null;
    }
    const m = globalThis.PQC_MATRIX;
    if (m && Array.isArray(m.SENSOR_PROJECT_STAGES) && m.SENSOR_PROJECT_STAGES.length) {
      const lastWeek = getWeeks().length || 14;
      return {
        route: "sensor-project",
        title: "Sensor Project",
        family: "sensor_project",
        week: Number(m.SENSOR_PROJECT_STAGES[0].week) || lastWeek,
        stages: m.SENSOR_PROJECT_STAGES,
        itemPrefix: "sp-"
      };
    }
    return null;
  }

  function courseHasBugMode() {
    const pack = getActivePack();
    if (!pack) return true;
    if (pack.modes && pack.modes.hasBugMode === false) return false;
    if (Array.isArray(pack.navigation) && pack.navigation.length) {
      const hasBugNav = pack.navigation.some(
        (n) => n && (n.route === "bugs" || n.route === "debug" || n.route === "debug-lab")
      );
      if (hasBugNav) return true;
      const pqc = globalThis.PQC;
      if (pqc && Array.isArray(pqc.bugs) && pqc.bugs.length > 0) return true;
      return false;
    }
    return true;
  }

  function getWeekMeta(weekOrTopicId) {
    const weeks = getWeeks();
    if (!weeks.length) return null;
    if (typeof weekOrTopicId === "number") {
      return weeks.find((w) => Number(w.week) === weekOrTopicId) || null;
    }
    if (typeof weekOrTopicId === "string") {
      const s = weekOrTopicId.trim();
      const byTopic = weeks.find((w) => w.topicId === s);
      if (byTopic) return byTopic;
      const m = /^w0?(\d+)$/i.exec(s);
      if (m) {
        const num = Number(m[1]);
        return weeks.find((w) => Number(w.week) === num) || null;
      }
      const numOnly = /^\d+$/.test(s) ? Number(s) : NaN;
      if (!Number.isNaN(numOnly)) {
        return weeks.find((w) => Number(w.week) === numOnly) || null;
      }
    }
    return null;
  }

  function resolveItemDiff(item) {
    if (!item || typeof item !== "object") return 1;
    if (typeof item.diff === "number" && item.diff >= 1 && item.diff <= 4) {
      return Math.round(item.diff);
    }
    if (typeof item.difficulty === "number" && item.difficulty >= 1 && item.difficulty <= 4) {
      return Math.round(item.difficulty);
    }
    if (typeof item.difficulty === "string") {
      const mapped = DIFF_NAME_TO_NUM[item.difficulty.toLowerCase()];
      if (mapped) return mapped;
    }
    if (typeof item.difficultyLabel === "string") {
      const mapped = DIFF_NAME_TO_NUM[item.difficultyLabel.toLowerCase()];
      if (mapped) return mapped;
    }
    return 1;
  }

  function resolveItemDifficulty(item) {
    if (item && typeof item.difficulty === "string") {
      const low = item.difficulty.toLowerCase();
      if (DIFF_NAME_TO_NUM[low]) return low;
    }
    if (item && typeof item.difficultyLabel === "string") {
      const low = item.difficultyLabel.toLowerCase();
      if (DIFF_NAME_TO_NUM[low]) return low;
    }
    return DIFF_NUM_TO_NAME[resolveItemDiff(item)] || "basic";
  }

  function resolveItemFormat(item) {
    if (!item || typeof item !== "object") return "code";
    const raw = String(item.format || item.activity_type || item.kind || item.type || "").toLowerCase();
    const fam = String(item.activity_family || "").toLowerCase();
    const id = String(item.id || "").toLowerCase();

    if (raw === "bugbot" || fam === "bugbot" || id.startsWith("bb-")) return "bugbot";
    if (raw === "parsons" || fam === "parsons" || id.startsWith("p-")) return "parsons";
    if (raw === "decompose" || raw === "decomposition" || fam === "decompose" || id.startsWith("dec-")) return "decompose";
    if (raw === "bot" || fam === "codebots" || Array.isArray(item.maps) || id.startsWith("bot-")) return "bot";
    if (raw === "golf" || fam === "golf" || id.startsWith("golf-")) return "golf";
    if (raw === "professor" || fam === "professor" || id.startsWith("prof-")) return "professor";
    if (raw === "bug" || fam === "bug" || id.startsWith("b-") || item.buggy !== undefined) return "bug";
    if (raw === "build_structure" || fam === "build_structure") return "build_structure";
    if (raw === "trace" || raw === "trace_structure" || fam === "trace_structure") return "trace";
    if (raw === "measure" || raw === "measure_ops" || fam === "measure_ops") return "measure";
    if (raw === "algo_arena" || fam === "algo_arena") return "algo_arena";
    if (raw === "predict" || raw === "exception") return "predict";
    if (raw === "concept" || raw === "detective" || raw === "pattern" || raw === "explain") return "concept";
    if (raw === "quiz") return (item.code || item.starter_code) ? "predict" : "concept";
    if (raw === "code") return "code";
    if (Array.isArray(item.options) && item.options.length) {
      return (item.code || item.starter_code) ? "predict" : "concept";
    }
    if (item.cognitive === "decomposition" && Array.isArray(item.pool)) return "decompose";
    return "code";
  }

  function matchCapstoneStage(itemOrId, capstoneCfg) {
    const cap = capstoneCfg !== undefined ? capstoneCfg : getCapstoneConfig();
    if (!cap) return null;
    const id = typeof itemOrId === "string"
      ? itemOrId.trim().toLowerCase()
      : String((itemOrId && (itemOrId.id || itemOrId.activity_id)) || "").trim().toLowerCase();
    const item = itemOrId && typeof itemOrId === "object" ? itemOrId : null;
    const stages = Array.isArray(cap.stages) ? cap.stages : [];

    if (item && typeof item.capstoneStage === "number" && item.capstoneStage >= 1) {
      return Math.round(item.capstoneStage);
    }
    if (item && typeof item.sensorStage === "number" && item.sensorStage >= 1) {
      return Math.round(item.sensorStage);
    }
    for (let i = 0; i < stages.length; i++) {
      const s = stages[i];
      if (!s) continue;
      const sid = String(s.id || "").toLowerCase();
      if (sid && (id === sid || id.startsWith(sid + "-"))) {
        return Number(s.stage) || (i + 1);
      }
    }
    const prefix = cap.itemPrefix ? String(cap.itemPrefix).toLowerCase() : (cap.route === "sensor-project" ? "sp-" : "");
    if (prefix && id.startsWith(prefix)) {
      const rest = id.slice(prefix.length);
      const m = /^0?(\d+)(?:-|$)/.exec(rest);
      if (m) return Number(m[1]);
      return id;
    }
    return null;
  }

  function resolveItemWeek(item) {
    const weeks = getWeeks();
    const defaultWeek = weeks.length ? (Number(weeks[0].week) || 1) : 1;
    if (!item || typeof item !== "object") return defaultWeek;

    const maxWeek = getMaxWeekNumber();
    const pack = getActivePack();

    if (pack && pack.hooks && typeof pack.hooks.resolveItemWeek === "function") {
      try {
        const hooked = Number(pack.hooks.resolveItemWeek(item));
        if (Number.isFinite(hooked) && hooked >= 1 && hooked <= maxWeek) {
          return Math.round(hooked);
        }
      } catch {}
    }

    if (typeof item.week === "number" && item.week >= 1 && item.week <= maxWeek) {
      return Math.round(item.week);
    }

    const topicRef = item.topicId || item.topic;
    if (typeof topicRef === "string") {
      const meta = getWeekMeta(topicRef);
      if (meta) return Number(meta.week) || defaultWeek;
    }

    const overrides = getLegacyItemWeekOverrides();
    if (overrides && item.id && typeof overrides[item.id] === "number") {
      return overrides[item.id];
    }

    const id = String(item.id || "").toLowerCase();
    const capstone = getCapstoneConfig();
    if (capstone && matchCapstoneStage(item, capstone) !== null) {
      return Number(capstone.week) || maxWeek;
    }

    const legacyMap = getLegacyWorldMap();
    const hasLegacyWorldRemap = Object.keys(legacyMap).length > 0;

    // Parse canonical week slug from item IDs (e.g. `cp2-w03-`, `dsa-w02-`, `dec-w08-`, `q-w05-`, `c-w12-`)
    const idWeekMatch = /(?:^|-)w0?(\d{1,2})(?:-|_)/.exec(id);
    if (idWeekMatch) {
      const parsed = Number(idWeekMatch[1]);
      const isCanonicalId = !hasLegacyWorldRemap ||
        id.startsWith("dec-w") || id.startsWith("p-w") || id.startsWith("q-w") ||
        id.startsWith("b-w") || id.startsWith("c-w") || id.startsWith("bot-w") ||
        id.startsWith("bb-w") || id.startsWith("golf-w") || id.startsWith("prof-w") ||
        id.startsWith("exp-w") || id.startsWith("cp1-w") || id.startsWith("cp2-w") ||
        id.startsWith("dsa-w") || /^w(?:0[1-9]|1[2-9])-/.test(id);
      if (isCanonicalId && parsed >= 1 && parsed <= maxWeek) {
        return parsed;
      }
    }

    if (typeof item.w === "number" && item.w >= 1) {
      if (hasLegacyWorldRemap) {
        const mapped = legacyMap["w" + item.w] || legacyMap[item.w];
        if (typeof mapped === "number" && mapped >= 1 && mapped <= maxWeek) return mapped;
      } else if (item.w <= maxWeek) {
        return Math.round(item.w);
      }
    }

    if (typeof item.worldId === "string") {
      const mapped = legacyMap[item.worldId];
      if (typeof mapped === "number" && mapped >= 1 && mapped <= maxWeek) return mapped;
      const byWorld = weeks.find((w) => w.worldId === item.worldId);
      if (byWorld) return Number(byWorld.week) || defaultWeek;
    }

    // Consult matrix resolver if provided by the active course pack
    const matrix = globalThis.PQC_MATRIX;
    if (matrix && typeof matrix.resolveItemWeek === "function") {
      try {
        const resolved = Number(matrix.resolveItemWeek(item));
        if (Number.isFinite(resolved) && resolved >= 1 && resolved <= maxWeek) {
          return Math.round(resolved);
        }
      } catch {}
    }

    // Dynamic skill-to-week lookup from active pack / matrix
    const skills = Array.isArray(item.skills) ? item.skills : [];
    if (skills.length) {
      const skillMap = getSkillToWeekMap();
      for (const sk of skills) {
        if (skillMap[sk]) return skillMap[sk];
      }
    }

    return defaultWeek;
  }

  function resolveItemTopicId(item) {
    const topicRef = item && (item.topicId || item.topic);
    if (typeof topicRef === "string") {
      const meta = getWeekMeta(topicRef);
      if (meta) return meta.topicId;
    }
    const wk = resolveItemWeek(item);
    const meta = getWeekMeta(wk);
    if (meta && meta.topicId) return meta.topicId;
    const first = getWeeks()[0];
    return (first && first.topicId) || ("w" + String(wk).padStart(2, "0"));
  }

  function isCoreSyllabusItem(item) {
    if (!item || typeof item !== "object") return true;
    if (item.coreSyllabus === false || item.bonus === true || item.optional === true) return false;
    const wk = resolveItemWeek(item);
    const meta = getWeekMeta(wk);
    return meta ? meta.coreSyllabus !== false : true;
  }

  // Unified catalog collector across active pack items, window.PQC, and active course banks
  function collectAllItems() {
    const pack = getActivePack();
    const activeCourse = pack && pack.course_id ? String(pack.course_id).toLowerCase() : null;
    const byId = new Map();

    const add = (raw, forcedKind, extra) => {
      if (!raw || typeof raw !== "object" || !raw.id) return;
      if (activeCourse && raw.course_id && String(raw.course_id).toLowerCase() !== activeCourse) {
        return;
      }
      const id = String(raw.id);
      const merged = extra ? { ...extra, ...raw } : { ...raw };
      if (merged.topic && !merged.topicId) merged.topicId = merged.topic;
      if (forcedKind && !merged.kind) merged.kind = forcedKind;
      if (!merged.format) merged.format = resolveItemFormat(merged);
      if (!merged.week) merged.week = resolveItemWeek(merged);
      if (!merged.topicId) merged.topicId = resolveItemTopicId(merged);
      if (!merged.diff) merged.diff = resolveItemDiff(merged);
      if (!merged.difficulty || typeof merged.difficulty === "number") {
        merged.difficulty = resolveItemDifficulty(merged);
      }
      if (merged.coreSyllabus === undefined) merged.coreSyllabus = isCoreSyllabusItem(merged);
      // Prefer richer expanded bank metadata if an ID already exists
      if (!byId.has(id) || (raw.week && !byId.get(id).week)) {
        byId.set(id, merged);
      }
    };

    if (pack && Array.isArray(pack.items)) {
      for (const it of pack.items) {
        add(it, it && (it.activity_type || it.kind || it.format));
      }
    }

    const pqc = globalThis.PQC;
    if (pqc) {
      for (const q of pqc.bank || []) add(q, q.kind || "predict");
      for (const b of pqc.bugs || []) add(b, "bug");
      for (const p of pqc.parsons || []) add(p, "parsons");
      for (const l of pqc.botLevels || []) add(l, "bot");
      for (const bb of pqc.bugbot || []) add(bb, "bugbot");
      for (const g of pqc.golf || []) add(g, "golf");
      for (const pr of pqc.professor || []) add(pr, "professor");
      for (const d of pqc.decompose || []) add(d, "decompose");
      for (const w of pqc.worlds || []) {
        for (const m of w.missions || []) {
          if (m.type === "code" || !m.type) {
            add(m, "code", { w: w.n, worldId: w.id });
          } else if (m.type === "parsons") {
            add(m, "parsons", { w: w.n, worldId: w.id });
          }
        }
      }
    }

    const packBanks = pack && pack.modes && pack.modes.banks ? pack.modes.banks : null;
    const banks = packBanks || ((!activeCourse || activeCourse === "cp1") ? globalThis.PQC_BANKS : null);
    if (banks && typeof banks === "object") {
      for (const chunk of Object.values(banks)) {
        if (!chunk || typeof chunk !== "object") continue;
        for (const q of chunk.bank || []) add(q, q.kind || "predict");
        for (const b of chunk.bugs || []) add(b, "bug");
        for (const c of chunk.code || []) add(c, "code");
        for (const d of chunk.decompose || []) add(d, "decompose");
        for (const p of chunk.parsons || []) add(p, "parsons");
        for (const l of chunk.botLevels || []) add(l, "bot");
        for (const bb of chunk.bugbot || []) add(bb, "bugbot");
        for (const g of chunk.golf || []) add(g, "golf");
        for (const pr of chunk.professor || []) add(pr, "professor");
        for (const ex of chunk.explain || []) add(ex, "explain");
      }
    }

    return Array.from(byId.values());
  }

  // ---------------------------------------------------------------------------
  // 3. Shuffled-Deck Randomization Engine (window.PQDeck)
  // ---------------------------------------------------------------------------
  function hashSeed(seed) {
    if (typeof seed === "number" && Number.isFinite(seed)) return seed >>> 0;
    const str = String(seed == null ? 0 : seed);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = hashSeed(seed);
    return function nextRandom() {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function resolveRng(rngOrSeed) {
    if (typeof rngOrSeed === "function") return rngOrSeed;
    if (rngOrSeed !== undefined && rngOrSeed !== null) return mulberry32(rngOrSeed);
    return Math.random;
  }

  function shuffle(arr, rng) {
    if (!Array.isArray(arr)) return [];
    const out = arr.slice();
    const rand = resolveRng(rng);
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function readRecentStore() {
    const memMap = getMemoryRecentMap();
    if (isDemoSession()) {
      const obj = {};
      for (const [k, v] of memMap.entries()) obj[k] = v.slice();
      return obj;
    }
    try {
      const key = getRecentKey();
      const raw = globalThis.localStorage ? globalThis.localStorage.getItem(key) : null;
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      const obj = {};
      for (const [k, v] of memMap.entries()) obj[k] = v.slice();
      return obj;
    }
  }

  function writeRecentStore(store) {
    const memMap = getMemoryRecentMap();
    if (isDemoSession()) {
      memMap.clear();
      for (const [k, v] of Object.entries(store || {})) {
        if (Array.isArray(v)) memMap.set(k, v.slice(-MAX_RECENT));
      }
      return false;
    }
    try {
      if (globalThis.localStorage) {
        globalThis.localStorage.setItem(getRecentKey(), JSON.stringify(store));
        return true;
      }
    } catch {
      // Fallback to in-memory ring buffer if storage quota exceeded or disabled
    }
    memMap.clear();
    for (const [k, v] of Object.entries(store || {})) {
      if (Array.isArray(v)) memMap.set(k, v.slice(-MAX_RECENT));
    }
    return false;
  }

  function getRecent(bucket = "default") {
    const b = String(bucket || "default");
    const store = readRecentStore();
    return Array.isArray(store[b]) ? store[b].slice() : [];
  }

  function recordSeen(bucket, itemId) {
    const b = String(bucket || "default");
    const ids = Array.isArray(itemId) ? itemId : [itemId];
    const cleanIds = ids.filter((id) => typeof id === "string" && id.trim().length > 0);
    if (!cleanIds.length) return getRecent(b);

    const store = readRecentStore();
    let list = Array.isArray(store[b]) ? store[b].slice() : [];
    for (const id of cleanIds) {
      list = list.filter((x) => x !== id);
      list.push(id);
    }
    if (list.length > MAX_RECENT) {
      list = list.slice(list.length - MAX_RECENT);
    }
    store[b] = list;
    writeRecentStore(store);
    return list.slice();
  }

  function resetDeck(bucket) {
    const memMap = getMemoryRecentMap();
    if (!bucket) {
      memMap.clear();
      if (!isDemoSession()) {
        try {
          if (globalThis.localStorage) globalThis.localStorage.removeItem(getRecentKey());
        } catch {}
      }
      return true;
    }
    const b = String(bucket);
    const store = readRecentStore();
    delete store[b];
    writeRecentStore(store);
    return true;
  }

  // Pure deduplicating recent-history merger for Guest -> Google account upgrades.
  // Keeps most-recent ordering per bucket bounded to MAX_RECENT without mutating inputs.
  function mergeRecentStores(storeA, storeB) {
    const a = storeA && typeof storeA === "object" && !Array.isArray(storeA) ? storeA : {};
    const b = storeB && typeof storeB === "object" && !Array.isArray(storeB) ? storeB : {};
    const out = {};
    const buckets = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const bucket of buckets) {
      const la = Array.isArray(a[bucket]) ? a[bucket] : [];
      const lb = Array.isArray(b[bucket]) ? b[bucket] : [];
      const joined = [...la, ...lb];
      const dedup = [];
      const seen = new Set();
      for (let i = joined.length - 1; i >= 0; i--) {
        const id = typeof joined[i] === "string" ? joined[i].trim() : "";
        if (!id || seen.has(id)) continue;
        seen.add(id);
        dedup.push(id);
      }
      dedup.reverse();
      out[bucket] = dedup.length > MAX_RECENT ? dedup.slice(dedup.length - MAX_RECENT) : dedup;
    }
    return out;
  }

  function mergeIntoLocalRecent(otherStore) {
    const current = readRecentStore();
    const merged = mergeRecentStores(current, otherStore);
    writeRecentStore(merged);
    return merged;
  }

  // Safe MCQ option shuffling strictly tied to option text (NEVER assumes options[0] is correct!)
  function shuffleOptions(options, seed) {
    const list = Array.isArray(options) ? options.slice() : [];
    const indices = list.map((_, idx) => idx);
    const map = shuffle(indices, seed !== undefined && seed !== null ? mulberry32(seed) : undefined);
    const ordered = map.map((origIdx) => list[origIdx]);
    return Object.freeze({
      ordered: Object.freeze(ordered),
      map: Object.freeze(map),
      originalIndexOf: (displayIdx) => (displayIdx >= 0 && displayIdx < map.length ? map[displayIdx] : -1),
      displayIndexOf: (origIdx) => map.indexOf(origIdx)
    });
  }

  function matchesFormats(item, formatSet) {
    if (!formatSet || !formatSet.size) return true;
    const norm = resolveItemFormat(item);
    const rawKind = String(item.kind || item.activity_type || "").toLowerCase();
    const rawType = String(item.type || "").toLowerCase();
    if (formatSet.has(norm) || formatSet.has(rawKind) || formatSet.has(rawType)) return true;
    if (formatSet.has("quiz") && (norm === "predict" || norm === "concept" || norm === "trace")) return true;
    return false;
  }

  function matchesDifficulties(item, diffSet) {
    if (!diffSet || !diffSet.size) return true;
    const num = resolveItemDiff(item);
    const name = resolveItemDifficulty(item);
    return diffSet.has(num) || diffSet.has(String(num)) || diffSet.has(name);
  }

  function filterByCurriculum(items, weeks, topicIds) {
    const weekSet = weeks && (Array.isArray(weeks) ? weeks.length : weeks.size)
      ? new Set(Array.from(weeks, (w) => Number(w)))
      : null;
    const topicSet = topicIds && (Array.isArray(topicIds) ? topicIds.length : topicIds.size)
      ? new Set(Array.from(topicIds, (t) => String(t)))
      : null;
    if (!weekSet && !topicSet) return items;
    return items.filter((item) => {
      const w = resolveItemWeek(item);
      const t = resolveItemTopicId(item);
      if (weekSet && weekSet.has(w)) return true;
      if (topicSet && topicSet.has(t)) return true;
      return false;
    });
  }

  function selectFreshFirst(candidates, need, recentList, rand) {
    if (need <= 0 || !candidates.length) return [];
    const recentRank = new Map();
    recentList.forEach((id, idx) => recentRank.set(id, idx));

    const fresh = [];
    const seen = [];
    for (const item of candidates) {
      if (recentRank.has(item.id)) seen.push(item);
      else fresh.push(item);
    }

    const picked = [];
    const shuffledFresh = shuffle(fresh, rand);
    for (const item of shuffledFresh) {
      if (picked.length >= need) break;
      picked.push(item);
    }

    // Graceful fallback when unseen pool is exhausted: draw oldest-seen items first
    if (picked.length < need && seen.length) {
      seen.sort((a, b) => (recentRank.get(a.id) || 0) - (recentRank.get(b.id) || 0));
      const split = Math.max(1, Math.ceil(seen.length / 2));
      const recycled = [
        ...shuffle(seen.slice(0, split), rand),
        ...shuffle(seen.slice(split), rand)
      ];
      for (const item of recycled) {
        if (picked.length >= need) break;
        picked.push(item);
      }
    }

    return picked;
  }

  function pickSpacedReview(pool, currentWeek, state, count = 2, opts = {}) {
    const items = Array.isArray(pool) ? pool : collectAllItems();
    const curW = Math.max(1, Math.round(Number(currentWeek) || 1));
    const n = Math.max(0, Math.round(Number(count) || 0));
    if (curW <= 1 || n === 0) return [];

    const excludeSet = new Set(opts.excludeIds || []);
    const formatSet = opts.formats ? new Set(Array.from(opts.formats, (f) => String(f).toLowerCase())) : null;
    const diffSet = opts.difficulties ? new Set(Array.from(opts.difficulties, (d) => typeof d === "string" ? d.toLowerCase() : Number(d))) : null;

    const earlier = items.filter((item) => {
      if (!item || !item.id || excludeSet.has(item.id)) return false;
      const w = resolveItemWeek(item);
      if (w < 1 || w >= curW) return false;
      if (!matchesFormats(item, formatSet)) return false;
      if (!matchesDifficulties(item, diffSet)) return false;
      return true;
    });
    if (!earlier.length) return [];

    const now = Date.now();
    const rand = resolveRng(opts.seed);
    const recentList = getRecent(opts.bucket || "spaced-review");
    const masteryByWeek = new Map();
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : {});

    for (let w = 1; w < curW; w++) {
      const meta = getWeekMeta(w);
      if (meta) {
        masteryByWeek.set(w, computeTopicMastery(meta.topicId, st, items));
      }
    }

    const evMap = (st && st.evidence) || {};
    const doneMap = (st && st.done) || {};

    const scored = earlier.map((item) => {
      const w = resolveItemWeek(item);
      const m = masteryByWeek.get(w);
      const ev = evMap[item.id];
      const solved = !!(doneMap[item.id] || (ev && ev.solvedAt));
      let priority = 0;

      if (m) {
        priority += (100 - m.readinessScore) * 0.6;
        if (m.state === "Learning" || m.state === "Practicing") priority += 22;
        else if (m.state === "Not started") priority += 18;
        else if (m.state === "Developing") priority += 12;
        if (m.lastSolvedAt) {
          const daysAgo = Math.min(30, (now - m.lastSolvedAt) / 86400000);
          priority += daysAgo * 1.4;
        } else {
          priority += 10;
        }
        if (m.errorTypes && m.errorTypes.length) priority += 15;
      }
      if (!solved) priority += 16;
      if (ev && ev.attempts > 0 && !ev.solvedAt) priority += 20;

      const tier = Math.floor(priority / 25);
      return { item, tier };
    });

    const tiers = new Map();
    for (const row of scored) {
      if (!tiers.has(row.tier)) tiers.set(row.tier, []);
      tiers.get(row.tier).push(row.item);
    }

    const sortedTierKeys = Array.from(tiers.keys()).sort((a, b) => b - a);
    const chosen = [];
    const chosenIds = new Set();
    const usedWeeks = new Set();

    for (const tk of sortedTierKeys) {
      if (chosen.length >= n) break;
      const batch = selectFreshFirst(tiers.get(tk), tiers.get(tk).length, recentList, rand);
      for (const item of batch) {
        if (chosen.length >= n) break;
        const w = resolveItemWeek(item);
        if (!chosenIds.has(item.id) && !usedWeeks.has(w)) {
          chosen.push(item);
          chosenIds.add(item.id);
          usedWeeks.add(w);
        }
      }
    }

    if (chosen.length < n) {
      for (const tk of sortedTierKeys) {
        if (chosen.length >= n) break;
        const batch = selectFreshFirst(tiers.get(tk), tiers.get(tk).length, recentList, rand);
        for (const item of batch) {
          if (chosen.length >= n) break;
          if (!chosenIds.has(item.id)) {
            chosen.push(item);
            chosenIds.add(item.id);
          }
        }
      }
    }

    return chosen;
  }

  function draw(pool, opts = {}) {
    const source = Array.isArray(pool) ? pool : collectAllItems();
    const count = Math.max(0, Math.round(opts.count == null ? 1 : Number(opts.count)));
    if (!source.length || count === 0) return [];

    const bucket = String(opts.bucket || "default");
    const rand = resolveRng(opts.seed);
    const excludeSet = new Set(opts.excludeIds || []);
    const formatSet = opts.formats ? new Set(Array.from(opts.formats, (f) => String(f).toLowerCase())) : null;
    const diffSet = opts.difficulties ? new Set(Array.from(opts.difficulties, (d) => typeof d === "string" ? d.toLowerCase() : Number(d))) : null;

    const dedup = new Map();
    for (const item of source) {
      if (!item || typeof item !== "object" || !item.id) continue;
      if (excludeSet.has(item.id)) continue;
      if (!dedup.has(item.id)) dedup.set(item.id, item);
    }
    const eligible = Array.from(dedup.values());
    if (!eligible.length) return [];

    const afterCurriculum = filterByCurriculum(eligible, opts.weeks, opts.topicIds);

    let filtered = afterCurriculum.filter((item) => matchesFormats(item, formatSet) && matchesDifficulties(item, diffSet));
    if (!filtered.length && diffSet && diffSet.size) {
      filtered = afterCurriculum.filter((item) => matchesFormats(item, formatSet));
    }
    if (!filtered.length) return [];

    const st = opts.state || (globalThis.PQ && PQ.State ? PQ.State.s : null);

    const reviewRatio = Number(opts.spacedReviewRatio) || 0;
    const inferredWeek = opts.currentWeek || (Array.isArray(opts.weeks) && opts.weeks.length === 1 ? Number(opts.weeks[0]) : null);
    let spacedItems = [];
    if (reviewRatio > 0 && inferredWeek && inferredWeek > 1 && count >= 2) {
      const reviewSlots = Math.max(1, Math.min(count - 1, Math.round(count * reviewRatio)));
      spacedItems = pickSpacedReview(eligible, inferredWeek, st, reviewSlots, {
        excludeIds: excludeSet,
        formats: opts.formats,
        difficulties: opts.difficulties,
        bucket: bucket + ":review",
        seed: opts.seed !== undefined && opts.seed !== null ? String(opts.seed) + ":rev" : undefined
      });
    }

    const usedIds = new Set(spacedItems.map((x) => x.id));
    const mainPool = filtered.filter((x) => !usedIds.has(x.id));
    const mainNeed = Math.max(0, count - spacedItems.length);
    const recentList = getRecent(bucket);

    let mainPicked = [];
    if (opts.prioritizeWeak && st) {
      const evMap = st.evidence || {};
      const doneMap = st.done || {};
      const topicScores = new Map();
      const tierGroups = new Map();

      for (const item of mainPool) {
        const tid = resolveItemTopicId(item);
        if (!topicScores.has(tid)) {
          topicScores.set(tid, computeTopicMastery(tid, st, source));
        }
        const m = topicScores.get(tid);
        const ev = evMap[item.id];
        const solved = !!(doneMap[item.id] || (ev && ev.solvedAt));
        let score = (100 - m.readinessScore) * 0.5;
        if (!solved) score += 30;
        if (ev && ev.attempts > 0 && !ev.solvedAt) score += 25;
        if (m.weakSignals && m.weakSignals.length) score += 10;
        const tier = Math.floor(score / 25);
        if (!tierGroups.has(tier)) tierGroups.set(tier, []);
        tierGroups.get(tier).push(item);
      }

      const sortedTiers = Array.from(tierGroups.keys()).sort((a, b) => b - a);
      for (const tk of sortedTiers) {
        if (mainPicked.length >= mainNeed) break;
        const take = selectFreshFirst(tierGroups.get(tk), mainNeed - mainPicked.length, recentList, rand);
        mainPicked.push(...take);
      }
    } else {
      mainPicked = selectFreshFirst(mainPool, mainNeed, recentList, rand);
    }

    const combined = spacedItems.length ? shuffle([...mainPicked, ...spacedItems], rand) : mainPicked;

    if (opts.record === true && combined.length) {
      recordSeen(bucket, combined.map((x) => x.id));
    }

    return combined;
  }

  // ---------------------------------------------------------------------------
  // 4. Transfer-Based Mastery & Non-Punitive Learning XP (window.PQMastery)
  // ---------------------------------------------------------------------------
  function getEvidence(state) {
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : null);
    if (!st || typeof st !== "object") return {};
    return st.evidence && typeof st.evidence === "object" ? st.evidence : {};
  }

  function recordEvidence(state, entry) {
    if (isDemoSession()) return null;
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : null);
    if (!st || typeof st !== "object" || !entry || !entry.itemId) return null;

    if (!st.evidence || typeof st.evidence !== "object") {
      st.evidence = {};
    }

    const id = String(entry.itemId);
    const prev = st.evidence[id] || {
      week: resolveItemWeek(entry),
      topicId: resolveItemTopicId(entry),
      kind: resolveItemFormat(entry),
      diff: resolveItemDiff(entry),
      solvedAt: null,
      independent: false,
      attempts: 0,
      correctCount: 0,
      hintsUsed: 0,
      errorTypes: [],
      cognitive: entry.cognitive || null,
      coreSyllabus: entry.coreSyllabus !== false
    };

    const solved = !!entry.solved;
    const hints = Math.max(0, Math.round(Number(entry.hintsUsed) || 0));
    const errs = Array.isArray(prev.errorTypes) ? prev.errorTypes.slice() : [];
    const incomingErrs = Array.isArray(entry.errorTypes)
      ? entry.errorTypes
      : entry.errorType
        ? [entry.errorType]
        : [];
    for (const e of incomingErrs) {
      if (typeof e === "string" && e.trim()) {
        const clean = e.trim().slice(0, 48);
        if (!errs.includes(clean)) errs.push(clean);
      }
    }
    while (errs.length > 10) errs.shift();

    const updated = {
      week: entry.week || prev.week || resolveItemWeek(entry),
      topicId: entry.topicId || entry.topic || prev.topicId || resolveItemTopicId(entry),
      kind: entry.kind ? resolveItemFormat({ kind: entry.kind, id }) : prev.kind,
      diff: entry.diff ? resolveItemDiff({ diff: entry.diff }) : prev.diff,
      solvedAt: solved ? (entry.solvedAt || Date.now()) : prev.solvedAt,
      independent: solved
        ? (prev.independent || (entry.independent !== undefined ? !!entry.independent : hints === 0))
        : prev.independent,
      attempts: (prev.attempts || 0) + Math.max(1, Math.round(Number(entry.attemptsDelta) || 1)),
      correctCount: (prev.correctCount || 0) + (solved ? 1 : 0),
      hintsUsed: (prev.hintsUsed || 0) + hints,
      errorTypes: errs,
      cognitive: entry.cognitive || prev.cognitive || null,
      coreSyllabus: entry.coreSyllabus !== undefined ? !!entry.coreSyllabus : prev.coreSyllabus
    };

    st.evidence[id] = updated;

    if (globalThis.PQ && PQ.State && st === PQ.State.s && typeof PQ.State.save === "function") {
      PQ.State.save();
    }

    return updated;
  }

  function computeTopicMastery(topicIdOrWeek, state, allItems) {
    const meta = getWeekMeta(topicIdOrWeek) || {
      week: typeof topicIdOrWeek === "number" ? topicIdOrWeek : 0,
      topicId: String(topicIdOrWeek || "unknown"),
      title: String(topicIdOrWeek || "Unknown Topic"),
      shortTitle: String(topicIdOrWeek || "Topic"),
      skills: [],
      coreSyllabus: false
    };

    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : {});
    const catalog = Array.isArray(allItems) && allItems.length ? allItems : collectAllItems();
    const itemById = new Map();
    for (const item of catalog) {
      if (item && item.id) itemById.set(item.id, item);
    }

    const evMap = (st && st.evidence && typeof st.evidence === "object") ? st.evidence : {};
    const doneMap = (st && st.done && typeof st.done === "object") ? st.done : {};

    const mergedByItem = new Map();

    for (const [id, ev] of Object.entries(evMap)) {
      if (!ev || typeof ev !== "object") continue;
      if (ev.coreSyllabus === false) continue;
      const catalogItem = itemById.get(id);
      if (catalogItem && !isCoreSyllabusItem(catalogItem)) continue;

      const evTopic = ev.topicId || (catalogItem ? resolveItemTopicId(catalogItem) : resolveItemTopicId({ id, week: ev.week }));
      if (evTopic !== meta.topicId) continue;

      const kind = resolveItemFormat({ kind: ev.kind, id, ...(catalogItem || {}) });
      const diff = ev.diff || (catalogItem ? resolveItemDiff(catalogItem) : 1);
      const cognitive = ev.cognitive || (catalogItem ? catalogItem.cognitive : null);
      const attempts = Math.max(1, Number(ev.attempts) || 0);
      const solved = !!(ev.solvedAt || (ev.correctCount && ev.correctCount > 0));
      const correctCount = ev.correctCount != null ? Number(ev.correctCount) : (solved ? 1 : 0);

      mergedByItem.set(id, {
        id,
        kind,
        diff,
        cognitive,
        solved,
        attempts,
        correctCount,
        hintsUsed: Number(ev.hintsUsed) || 0,
        independent: !!ev.independent,
        solvedAt: ev.solvedAt || null,
        errorTypes: Array.isArray(ev.errorTypes) ? ev.errorTypes : []
      });
    }

    for (const [id, d] of Object.entries(doneMap)) {
      if (!d || id.includes(":") || mergedByItem.has(id)) continue;
      const catalogItem = itemById.get(id);
      if (!catalogItem || !isCoreSyllabusItem(catalogItem)) continue;
      if (resolveItemTopicId(catalogItem) !== meta.topicId) continue;

      const tries = Math.max(1, Number(d.tries) || 1);
      mergedByItem.set(id, {
        id,
        kind: resolveItemFormat(catalogItem),
        diff: resolveItemDiff(catalogItem),
        cognitive: catalogItem.cognitive || null,
        solved: true,
        attempts: tries,
        correctCount: 1,
        hintsUsed: Number(d.hints) || 0,
        independent: (Number(d.hints) || 0) === 0,
        solvedAt: d.t || null,
        errorTypes: []
      });
    }

    let distinctSolved = 0;
    let substantiveSolved = 0;
    let challengingSolved = 0;
    let independentSolved = 0;
    let totalAttempts = 0;
    let totalHints = 0;
    let lastSolvedAt = null;
    let itemAccuracySum = 0;
    const formatsSet = new Set();
    const errorCounts = new Map();

    for (const rec of mergedByItem.values()) {
      totalAttempts += rec.attempts;
      totalHints += rec.hintsUsed;
      for (const et of rec.errorTypes) {
        errorCounts.set(et, (errorCounts.get(et) || 0) + 1);
      }
      const perItemAcc = rec.solved
        ? Math.min(1, Math.max(0.2, rec.correctCount / Math.max(1, rec.attempts)))
        : 0;
      itemAccuracySum += perItemAcc;

      if (rec.solved) {
        distinctSolved++;
        formatsSet.add(rec.kind);
        if (SUBSTANTIVE_FORMATS.has(rec.kind)) substantiveSolved++;
        if (rec.diff >= 3 || rec.cognitive === "transfer" || rec.cognitive === "integration") {
          challengingSolved++;
        }
        if (rec.independent) independentSolved++;
        if (rec.solvedAt && (!lastSolvedAt || rec.solvedAt > lastSolvedAt)) {
          lastSolvedAt = rec.solvedAt;
        }
      }
    }

    const attemptedDistinct = mergedByItem.size;
    const accuracy = attemptedDistinct > 0 ? Math.round((itemAccuracySum / attemptedDistinct) * 100) : 0;
    const formatsSolved = Array.from(formatsSet);

    let stateLabel = "Not started";
    let stars = 0;
    let readinessScore = 0;

    if (totalAttempts === 0 && distinctSolved === 0) {
      stateLabel = "Not started";
      stars = 0;
      readinessScore = 0;
    } else if (
      distinctSolved >= 5 &&
      formatsSolved.length >= 3 &&
      substantiveSolved >= 2 &&
      challengingSolved >= 1 &&
      accuracy >= 80
    ) {
      stateLabel = "Mastered";
      stars = 5;
      readinessScore = 100;
    } else if (
      distinctSolved >= 4 &&
      formatsSolved.length >= 2 &&
      substantiveSolved >= 1 &&
      accuracy >= 70
    ) {
      stateLabel = "Strong";
      stars = 4;
      readinessScore = Math.min(95, 80 + Math.min(15, (distinctSolved - 4) * 5 + (challengingSolved ? 6 : 0) + Math.round((accuracy - 70) / 5)));
    } else if (
      (distinctSolved >= 3 && formatsSolved.length >= 2) ||
      (distinctSolved >= 2 && substantiveSolved >= 1)
    ) {
      stateLabel = "Developing";
      stars = 3;
      readinessScore = Math.min(78, 56 + distinctSolved * 4 + substantiveSolved * 5 + (accuracy >= 70 ? 4 : 0));
    } else if (distinctSolved >= 2) {
      stateLabel = "Practicing";
      stars = 2;
      readinessScore = Math.min(54, 34 + Math.min(14, distinctSolved * 3) + Math.round(accuracy / 20));
    } else {
      stateLabel = "Learning";
      stars = 1;
      readinessScore = Math.min(30, 12 + (distinctSolved * 12) + Math.min(6, totalAttempts * 2));
    }

    const errorTypes = Array.from(errorCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([et]) => et);

    const weakSignals = [];
    if (stateLabel === "Not started") {
      weakSignals.push("Not explored yet — start with a quick mixed warm-up");
    } else {
      if (distinctSolved >= 2 && formatsSolved.length < 2) {
        weakSignals.push("Single format only — mix in debugging or coding to verify transfer");
      }
      if (distinctSolved >= 2 && substantiveSolved === 0) {
        weakSignals.push("Needs hands-on coding, debugging, or algorithm decomposition");
      }
      if (attemptedDistinct >= 2 && accuracy < 70) {
        weakSignals.push("Accuracy at " + accuracy + "% — revisit core concept and trace step by step");
      }
      if (errorTypes.length) {
        weakSignals.push("Recurring error signal: " + errorTypes[0]);
      }
      if (distinctSolved >= 2 && independentSolved === 0 && totalHints >= 3) {
        weakSignals.push("Try solving one fresh item independently to confirm retention");
      }
      if (stateLabel === "Strong" && challengingSolved === 0) {
        weakSignals.push("Solve a challenging or transfer problem to reach Mastered");
      }
    }

    return Object.freeze({
      topicId: meta.topicId,
      week: Number(meta.week) || 0,
      title: meta.title,
      shortTitle: meta.shortTitle || meta.title,
      state: stateLabel,
      stars,
      distinctSolved,
      formatsSolved: Object.freeze(formatsSolved),
      substantiveSolved,
      challengingSolved,
      independentSolved,
      accuracy,
      attempts: totalAttempts,
      hintsUsed: totalHints,
      errorTypes: Object.freeze(errorTypes),
      lastSolvedAt,
      weakSignals: Object.freeze(weakSignals),
      readinessScore,
      coreSyllabus: meta.coreSyllabus !== false
    });
  }

  function computeReadiness(state, allItems) {
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : {});
    const catalog = Array.isArray(allItems) && allItems.length ? allItems : collectAllItems();
    const coreWeeks = getWeeks().filter((w) => w.coreSyllabus !== false);
    const shortTitle = getCourseShortTitle();

    const byWeek = [];
    let weightedSum = 0;
    let totalWeight = 0;

    for (const wk of coreWeeks) {
      const m = computeTopicMastery(wk.topicId, st, catalog);
      const weight = Number(wk.examWeight) || 7;
      weightedSum += m.readinessScore * weight;
      totalWeight += weight;
      byWeek.push(m);
    }

    const overallPct = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
    const unstartedCount = byWeek.filter((w) => w.state === "Not started").length;

    let band = "Early Stage";
    if (byWeek.length > 0 && overallPct >= 88 && unstartedCount === 0) {
      band = "Exam Ready";
    } else if (overallPct >= 70) {
      band = "Strong Final Readiness";
    } else if (overallPct >= 45) {
      band = "Developing Final Readiness";
    } else if (overallPct >= 20) {
      band = "Building Foundations";
    }

    const strong = [];
    const practice = [];
    const priority = [];

    for (const w of byWeek) {
      if (w.state === "Mastered" || w.state === "Strong") {
        strong.push(w);
      } else if (w.state === "Developing" || w.state === "Practicing") {
        if (w.attempts >= 3 && w.accuracy < 60) priority.push(w);
        else practice.push(w);
      } else {
        priority.push(w);
      }
    }

    const masteryMap = new Map(byWeek.map((w) => [w.topicId, w]));
    const recCandidates = [];
    const maxWeekNum = coreWeeks.length ? Math.max(...coreWeeks.map((w) => Number(w.week) || 1)) : 14;

    for (const wk of coreWeeks) {
      const m = masteryMap.get(wk.topicId);
      if (!m || m.state === "Mastered") continue;

      let score = (100 - m.readinessScore) + (Number(wk.examWeight) || 6) * 2;
      let reason = "";
      let suggestedMode = "topic-review";
      let minutes = 8;

      const unlocksActive = coreWeeks.some((other) => {
        const om = masteryMap.get(other.topicId);
        return om && om.attempts > 0 && Array.isArray(other.prereqs) && other.prereqs.includes(wk.topicId);
      });

      if (m.errorTypes.length > 0 && m.accuracy < 75) {
        score += 35;
        reason = "Recent " + m.errorTypes[0] + " signals — a short debugging and tracing set will strengthen this topic.";
        suggestedMode = courseHasBugMode() ? "bug" : "topic-review";
        minutes = 6;
      } else if (m.attempts > 0 && m.substantiveSolved === 0) {
        score += 28;
        reason = "You have started this topic — try hands-on coding or decomposition to build transfer.";
        suggestedMode = "code";
        minutes = 10;
      } else if (unlocksActive && (m.state === "Not started" || m.state === "Learning" || m.state === "Practicing")) {
        score += 30;
        reason = "Foundational prerequisite for later weeks — refreshing this unlocks faster progress ahead.";
        suggestedMode = "topic-review";
        minutes = 8;
      } else if (m.state === "Not started") {
        score += Math.max(0, (maxWeekNum + 4) - (Number(wk.week) || 1));
        reason = "Official " + shortTitle + " syllabus week not yet explored — start with a 5-question guided review.";
        suggestedMode = "topic-review";
        minutes = 5;
      } else if (m.state === "Strong") {
        score -= 20;
        reason = "Nearly mastered — tackle a challenging transfer problem to reach 5 stars.";
        suggestedMode = "code";
        minutes = 8;
      } else {
        reason = "Build steady transfer across prediction, tracing, and coding formats.";
        suggestedMode = "topic-review";
        minutes = 8;
      }

      recCandidates.push(Object.freeze({
        topicId: wk.topicId,
        week: Number(wk.week) || 0,
        title: wk.title,
        shortTitle: wk.shortTitle || wk.title,
        state: m.state,
        stars: m.stars,
        reason,
        minutes,
        suggestedMode,
        priorityScore: Math.round(score)
      }));
    }

    recCandidates.sort((a, b) => b.priorityScore - a.priorityScore || a.week - b.week);
    const weakRecommendations = recCandidates.slice(0, 5);

    return Object.freeze({
      overallPct,
      band,
      strong: Object.freeze(strong),
      practice: Object.freeze(practice),
      priority: Object.freeze(priority),
      weakRecommendations: Object.freeze(weakRecommendations),
      byWeek: Object.freeze(byWeek),
      totalWeeksCount: byWeek.length,
      completedWeeksCount: strong.length,
      masteredWeeksCount: byWeek.filter((w) => w.state === "Mastered").length
    });
  }

  // ---------------------------------------------------------------------------
  // 4b. Authoritative XP Schedule, Idempotent Learning XP & League Metrics
  // ---------------------------------------------------------------------------
  const REWARD_XP_SCHEDULE = Object.freeze({
    code: Object.freeze({ first_solve: Object.freeze([40, 70, 100, 140]) }),
    build_structure: Object.freeze({ first_solve: Object.freeze([50, 75, 105, 140]) }),
    trace_structure: Object.freeze({ first_solve: Object.freeze([35, 50, 65, 85]) }),
    measure_ops: Object.freeze({ first_solve: Object.freeze([45, 70, 95, 130]) }),
    write_tests: Object.freeze({ first_solve: Object.freeze([45, 70, 95, 130]) }),
    refactor: Object.freeze({ first_solve: Object.freeze([50, 75, 105, 140]) }),
    project: Object.freeze({ first_solve: Object.freeze([60, 85, 115, 140]) }),
    checkpoint: Object.freeze({ checkpoint_complete: 50, first_solve: 50 }),
    diagnostic: Object.freeze({ diagnostic_complete: 30, first_solve: 30 }),
    sensor_project: Object.freeze({ first_solve: Object.freeze([40, 70, 100, 140]) }),
    capstone: Object.freeze({ first_solve: Object.freeze([40, 70, 100, 140]) }),
    quiz: Object.freeze({ first_solve: Object.freeze([30, 30, 30, 30]) }),
    trace: Object.freeze({ first_solve: Object.freeze([35, 50, 70, 95]) }),
    measure: Object.freeze({ first_solve: Object.freeze([45, 65, 85, 115]) }),
    algo_arena: Object.freeze({ first_solve: Object.freeze([45, 65, 90, 120]) }),
    bug: Object.freeze({ first_solve: Object.freeze([50, 70, 90, 110]) }),
    codebots: Object.freeze({
      first_solve: Object.freeze([32, 48, 64, 80]),
      star_2: Object.freeze([8, 12, 16, 20]),
      star_3: Object.freeze([8, 12, 16, 20])
    }),
    decompose: Object.freeze({ first_solve: Object.freeze([45, 65, 85, 110]) }),
    parsons: Object.freeze({ first_solve: Object.freeze([40, 55, 70, 90]) }),
    explain: Object.freeze({ explain_why: 15, first_solve: 15 }),
    arena_duel: Object.freeze({ duel_win_1: 25, duel_win_2: 25, first_solve: 25 }),
    bugbot: Object.freeze({ first_solve: 40 }),
    professor: Object.freeze({ first_solve: 80 }),
    golf: Object.freeze({
      golf_shortest: 40,
      golf_readable: 40,
      golf_fastest: 40,
      golf_elegant: 40,
      first_solve: 40
    }),
    escape: Object.freeze({
      escape_clue: 15,
      escape_door: Object.freeze([120, 120, 160, 160]),
      first_solve: 120
    }),
    output_race: Object.freeze({ race_daily: 25, first_solve: 25 }),
    detective: Object.freeze({ detective_daily: 25, first_solve: 25 }),
    daily_bite: Object.freeze({ daily_bite: 25, daily_bite_wrong: 5 }),
    drill: Object.freeze({ drill_daily: 20, first_solve: 20 }),
    boss_defeat: Object.freeze({ boss_defeat: 150 }),
    boss_raid: Object.freeze({ boss_raid_daily: 15 }),
    mock_final: Object.freeze({ mock_final_run: 40 }),
    class_battle: Object.freeze({ class_battle_round: 10, class_battle_wrong: 5 }),
    improvements: Object.freeze({
      first_no_hint: 10,
      first_harder_variant: 15,
      first_transfer: 15
    }),
    legacy_backfill: Object.freeze({ legacy_backfill: 0 })
  });

  const IMPROVEMENT_REWARDS = Object.freeze({
    first_solve: Object.freeze({
      type: "first_solve",
      finite: true,
      label: "First verified completion"
    }),
    first_no_hint: Object.freeze({
      type: "first_no_hint",
      finite: true,
      bonusXp: 10,
      label: "First hint-free solve"
    }),
    first_harder_variant: Object.freeze({
      type: "first_harder_variant",
      finite: true,
      bonusXp: 15,
      label: "First harder variant"
    }),
    first_transfer: Object.freeze({
      type: "first_transfer",
      finite: true,
      bonusXp: 15,
      label: "First multi-format transfer"
    })
  });

  const BASE_EXPLORER_RANKS = Object.freeze([
    Object.freeze({ tier: 1, name: "Rookie", minScore: 0, minWeeks: 0, minPracticing: 0, minStrong: 0, minMastered: 0, minFamilies: 0, minDays: 0, gateLabel: "Starting rank" }),
    Object.freeze({ tier: 2, name: "Wanderer", minScore: 120, minWeeks: 2, minPracticing: 2, minStrong: 0, minMastered: 0, minFamilies: 2, minDays: 2, gateLabel: "≥1 Code or Bug solve" }),
    Object.freeze({ tier: 3, name: "Explorer", minScore: 260, minWeeks: 4, minPracticing: 0, minStrong: 2, minMastered: 0, minFamilies: 3, minDays: 4, gateLabel: "≥2 substantive (Code/Bug/Decompose)" }),
    Object.freeze({ tier: 4, name: "Investigator", minScore: 420, minWeeks: 6, minPracticing: 0, minStrong: 4, minMastered: 0, minFamilies: 4, minDays: 6, gateLabel: "≥3 Bug solves across ≥2 weeks" }),
    Object.freeze({ tier: 5, name: "Pathfinder", minScore: 580, minWeeks: 9, minPracticing: 0, minStrong: 6, minMastered: 2, minFamilies: 5, minDays: 8, gateLabel: "≥3 Challenging (diff ≥ 3) solves" }),
    Object.freeze({ tier: 6, name: "Code Adventurer", minScore: 740, minWeeks: 12, minPracticing: 0, minStrong: 9, minMastered: 4, minFamilies: 6, minDays: 10, gateLabel: "≥1 Boss defeat, Escape Room, or Mock Final" }),
    Object.freeze({ tier: 7, name: "Master Explorer", minScore: 880, minWeeks: 14, minPracticing: 0, minStrong: 12, minMastered: 7, minFamilies: 7, minDays: 12, gateLabel: "Capstone Project or Mock Final (≥70%)" })
  ]);

  function scaleRankTarget(base14, totalWeeks) {
    if (base14 <= 0) return 0;
    const n = Math.max(1, Math.round(Number(totalWeeks) || 14));
    if (n === 14) return base14;
    return Math.min(n, Math.max(1, Math.round((base14 * n) / 14)));
  }

  function getExplorerRanks(weekCountOverride) {
    const pack = getActivePack();
    if (pack && pack.modes && Array.isArray(pack.modes.explorerRanks) && pack.modes.explorerRanks.length) {
      return Object.freeze(pack.modes.explorerRanks.map((r) => Object.freeze({ ...r })));
    }
    const totalWeeks = Math.max(1, Math.round(Number(weekCountOverride) || getWeeks().length || 14));
    const cap = getCapstoneConfig();
    const capStages = cap && Array.isArray(cap.stages) ? cap.stages.length : 0;
    const capMinStages = cap
      ? (Number(cap.minStagesForRank) || (capStages > 0 ? Math.max(1, Math.ceil((capStages * 2) / 3)) : 6))
      : 0;
    const hasBugs = courseHasBugMode();

    let prevWeeks = 0;
    let prevStrong = 0;
    let prevMastered = 0;

    return Object.freeze(BASE_EXPLORER_RANKS.map((r) => {
      const minWeeks = Math.max(prevWeeks, scaleRankTarget(r.minWeeks, totalWeeks));
      const minPracticing = scaleRankTarget(r.minPracticing, totalWeeks);
      const minStrong = Math.max(prevStrong, scaleRankTarget(r.minStrong, totalWeeks));
      const minMastered = Math.max(prevMastered, scaleRankTarget(r.minMastered, totalWeeks));
      prevWeeks = minWeeks;
      prevStrong = minStrong;
      prevMastered = minMastered;

      let gateLabel = r.gateLabel;
      if (r.tier === 2 && !hasBugs) {
        gateLabel = "≥1 hands-on coding solve";
      } else if (r.tier === 3 && !hasBugs) {
        gateLabel = "≥2 substantive coding or analysis solves";
      } else if (r.tier === 4 && !hasBugs) {
        const minSubWeeks = Math.min(totalWeeks, 2);
        gateLabel = "≥3 substantive solves across ≥" + minSubWeeks + " weeks";
      } else if (r.tier === 7) {
        if (cap) {
          const capName = cap.title || "Capstone Project";
          gateLabel = capName + " (≥" + capMinStages + " stages) or Mock Final (≥70%)";
        } else {
          gateLabel = "Mock Final (≥70%) or ≥2 Boss defeats";
        }
      }

      return Object.freeze({
        ...r,
        minWeeks,
        minPracticing,
        minStrong,
        minMastered,
        gateLabel
      });
    }));
  }

  function resolveRewardXp(activityFamily, rewardType = "first_solve", difficulty = 1, metadata = null) {
    const fam = String(activityFamily || "code").toLowerCase();
    const rType = String(rewardType || "first_solve").toLowerCase();
    const d = Math.max(1, Math.min(4, Math.round(Number(difficulty) || 1)));
    const meta = metadata && typeof metadata === "object" ? metadata : null;

    if (rType === "legacy_backfill" || fam === "legacy_backfill") return 0;

    if (Object.prototype.hasOwnProperty.call(REWARD_XP_SCHEDULE.improvements, rType)) {
      return REWARD_XP_SCHEDULE.improvements[rType];
    }

    if (rType === "daily_bite" && meta && meta.correct === false) {
      return REWARD_XP_SCHEDULE.daily_bite.daily_bite_wrong;
    }
    if (rType === "class_battle_round" && meta && meta.correct === false) {
      return REWARD_XP_SCHEDULE.class_battle.class_battle_wrong;
    }

    const famSched = REWARD_XP_SCHEDULE[fam];
    if (famSched) {
      const entry = Object.prototype.hasOwnProperty.call(famSched, rType)
        ? famSched[rType]
        : famSched.first_solve;
      if (Array.isArray(entry)) {
        return Math.max(0, Math.min(300, Number(entry[d - 1] ?? entry[0]) || 0));
      }
      if (typeof entry === "number") {
        return Math.max(0, Math.min(300, Math.round(entry)));
      }
    }
    return 0;
  }

  function computeLearningXp({
    baseXp,
    diff = 1,
    hintsUsed = 0,
    attempts = 1,
    firstSolve = true,
    independent,
    activityFamily,
    rewardType,
    improvements,
    claimedTypes
  } = {}) {
    const d = Math.max(1, Math.min(4, Math.round(Number(diff) || 1)));
    const hints = Math.max(0, Math.round(Number(hintsUsed) || 0));
    const claimedSet = new Set(Array.isArray(claimedTypes) ? claimedTypes.map((x) => String(x)) : []);

    const requestedImps = [];
    const addImp = (rt) => {
      const key = String(rt || "").toLowerCase();
      if (
        (key === "first_no_hint" || key === "first_harder_variant" || key === "first_transfer") &&
        !claimedSet.has(key) &&
        !requestedImps.includes(key)
      ) {
        requestedImps.push(key);
      }
    };
    if (rewardType) addImp(rewardType);
    if (Array.isArray(improvements)) {
      for (const imp of improvements) addImp(imp);
    }

    if (firstSolve === false) {
      let improvementBonus = 0;
      const impParts = [];
      for (const key of requestedImps) {
        const amt = REWARD_XP_SCHEDULE.improvements[key] || 0;
        if (amt > 0) {
          improvementBonus += amt;
          const desc = IMPROVEMENT_REWARDS[key] ? IMPROVEMENT_REWARDS[key].label.toLowerCase() : key;
          impParts.push("+" + amt + " " + desc);
        }
      }
      if (improvementBonus > 0) {
        return Object.freeze({
          total: improvementBonus,
          coreXp: 0,
          independenceBonus: 0,
          correctionBonus: 0,
          improvementBonus,
          repeat: true,
          practiceOnly: false,
          rewardTypes: Object.freeze(requestedImps.slice()),
          label: "+" + improvementBonus + " XP (" + impParts.join(", ") + ")"
        });
      }
      return Object.freeze({
        total: 0,
        coreXp: 0,
        independenceBonus: 0,
        correctionBonus: 0,
        improvementBonus: 0,
        repeat: true,
        practiceOnly: true,
        rewardTypes: Object.freeze([]),
        label: "+0 XP (already completed · practice mode)"
      });
    }

    const base = typeof baseXp === "number" && baseXp > 0
      ? Math.round(baseXp)
      : activityFamily
        ? (resolveRewardXp(activityFamily, "first_solve", d) || [30, 50, 75, 100][d - 1])
        : [30, 50, 75, 100][d - 1];

    const coreXp = base;
    const isIndependent = independent !== undefined ? !!independent : hints === 0;
    const independenceBonus = isIndependent
      ? Math.round(base * 0.2)
      : hints === 1
        ? Math.round(base * 0.1)
        : 0;
    const correctionBonus = 0;

    let improvementBonus = 0;
    const rewardTypes = ["first_solve"];
    if (isIndependent && !claimedSet.has("first_no_hint")) {
      rewardTypes.push("first_no_hint");
    }
    const parts = ["+" + coreXp + " learning"];
    if (independenceBonus > 0) parts.push("+" + independenceBonus + " independent");

    for (const key of requestedImps) {
      if (key === "first_no_hint") continue;
      const amt = REWARD_XP_SCHEDULE.improvements[key] || 0;
      if (amt > 0) {
        improvementBonus += amt;
        rewardTypes.push(key);
        const desc = IMPROVEMENT_REWARDS[key] ? IMPROVEMENT_REWARDS[key].label.toLowerCase() : key;
        parts.push("+" + amt + " " + desc);
      }
    }

    const total = coreXp + independenceBonus + improvementBonus;

    return Object.freeze({
      total,
      coreXp,
      independenceBonus,
      correctionBonus,
      improvementBonus,
      repeat: false,
      practiceOnly: false,
      rewardTypes: Object.freeze(rewardTypes),
      label: "+" + total + " XP (" + parts.join(", ") + ")"
    });
  }

  // ---------------------------------------------------------------------------
  // 4c. Canonical 5-Pillar League Score (0..1000) & 7 Explorer Ranks
  //     Matches private.compute_user_league_metrics in PostgreSQL 1-to-1.
  // ---------------------------------------------------------------------------
  const SOLVE_REWARD_TYPES = new Set([
    "first_solve",
    "legacy_backfill",
    "boss_defeat",
    "escape_door",
    "mock_final_run",
    "golf_shortest",
    "golf_readable",
    "golf_fastest",
    "golf_elegant",
    "duel_win_1",
    "duel_win_2",
    "daily_bite",
    "race_daily",
    "detective_daily",
    "drill_daily",
    "class_battle_round",
    "checkpoint_complete",
    "diagnostic_complete"
  ]);

  const NON_CURRICULUM_FAMILIES = new Set(["boss_defeat", "boss_raid", "mock_final", "class_battle"]);

  function utcDateKey(ts) {
    if (ts == null || ts === "") return null;
    const d = ts instanceof Date ? ts : new Date(ts);
    if (Number.isNaN(d.getTime())) return null;
    return (
      d.getUTCFullYear() +
      "-" +
      String(d.getUTCMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getUTCDate()).padStart(2, "0")
    );
  }

  function utcIsoWeekKey(ts) {
    if (ts == null || ts === "") return null;
    const d = ts instanceof Date ? new Date(ts.getTime()) : new Date(ts);
    if (Number.isNaN(d.getTime())) return null;
    const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const dayNum = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
    const isoYear = utc.getUTCFullYear();
    const yearStart = new Date(Date.UTC(isoYear, 0, 1));
    const weekNo = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
    return isoYear + "-W" + String(weekNo).padStart(2, "0");
  }

  function levelFromXp(xp) {
    const clean = Math.max(0, Math.floor(Number(xp) || 0));
    return Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * clean) / 25)) / 2));
  }

  function familyToLeagueBucket(family, activityId) {
    const f = String(family || "").toLowerCase();
    const id = String(activityId || "").toLowerCase();
    if (f === "boss_defeat" || f === "boss_raid" || f === "class_battle") return null;
    if (
      f === "sensor_project" ||
      f === "project" ||
      f === "capstone" ||
      f === "escape" ||
      f === "mock_final" ||
      f === "checkpoint" ||
      matchCapstoneStage(id) !== null ||
      id.startsWith("escape:") ||
      id.startsWith("mock_final:")
    ) {
      return "integration";
    }
    if (f === "code" || f === "refactor" || f === "build_structure") return "code";
    if (f === "bug" || f === "write_tests") return "bug";
    if (f === "decompose" || f === "trace_structure") return "decompose";
    if (f === "codebots" || f === "bot" || f === "algo_arena") return "codebots";
    if (f === "parsons" || f === "measure" || f === "measure_ops") return "parsons";
    if (f === "bugbot" || f === "professor" || f === "golf" || f === "arena_duel") return "arena";
    if (
      f === "quiz" ||
      f === "predict" ||
      f === "trace" ||
      f === "diagnostic" ||
      f === "concept" ||
      f === "exception" ||
      f === "pattern" ||
      f === "detective" ||
      f === "daily_bite" ||
      f === "output_race" ||
      f === "drill" ||
      f === "explain"
    ) {
      return "quiz";
    }
    return "code";
  }

  function normalizeClaimList(claimsInput) {
    if (!claimsInput) return [];
    let rawList = [];
    if (Array.isArray(claimsInput)) {
      rawList = claimsInput;
    } else if (claimsInput instanceof Map) {
      rawList = Array.from(claimsInput.values());
    } else if (typeof claimsInput === "object") {
      if (Array.isArray(claimsInput.claims)) {
        rawList = claimsInput.claims;
      } else if (claimsInput.rewardClaims && typeof claimsInput.rewardClaims === "object") {
        rawList = Array.isArray(claimsInput.rewardClaims)
          ? claimsInput.rewardClaims
          : Object.values(claimsInput.rewardClaims);
      } else {
        rawList = Object.values(claimsInput);
      }
    }

    const pack = getActivePack();
    const capstone = getCapstoneConfig();
    const maxWeek = getMaxWeekNumber();
    const firstTopic = (getWeeks()[0] && getWeeks()[0].topicId) || "w01";
    const dedup = new Map();

    for (const c of rawList) {
      if (!c || typeof c !== "object") continue;
      const activityId = String(c.activity_id || c.activityId || c.id || "").trim();
      if (!activityId) continue;
      const rewardType = String(c.reward_type || c.rewardType || "first_solve").trim().toLowerCase();
      const rewardVersion = Math.max(1, Math.round(Number(c.reward_version ?? c.rewardVersion) || 1));
      const key = activityId + "|" + rewardType + "|" + rewardVersion;
      if (dedup.has(key)) continue;

      let family = String(c.activity_family || c.activityFamily || "").trim().toLowerCase();
      if (!family) {
        if (pack && pack.hooks && typeof pack.hooks.resolveActivityFamily === "function") {
          try {
            const resolved = pack.hooks.resolveActivityFamily({ id: activityId, ...c });
            if (resolved) family = String(resolved).trim().toLowerCase();
          } catch {}
        }
      }
      if (!family) {
        if (rewardType === "boss_defeat" || activityId.startsWith("boss:")) family = "boss_defeat";
        else if (rewardType === "boss_raid_daily" || activityId.startsWith("raid:")) family = "boss_raid";
        else if (rewardType === "mock_final_run" || activityId.startsWith("mock_final:")) family = "mock_final";
        else if (rewardType === "escape_door" || rewardType === "escape_clue" || activityId.startsWith("escape:")) family = "escape";
        else if (capstone && matchCapstoneStage(activityId, capstone) !== null) {
          family = capstone.family || "capstone";
        } else {
          const fmt = resolveItemFormat({ id: activityId, kind: c.kind || c.format || c.activity_type });
          family = fmt === "bot" ? "codebots" : (fmt === "predict" || fmt === "concept" ? "quiz" : fmt);
        }
      }

      const rawWeek = Number(c.week);
      const week = Number.isFinite(rawWeek) && rawWeek >= 1 && rawWeek <= maxWeek
        ? Math.round(rawWeek)
        : resolveItemWeek({ id: activityId, topicId: c.topic || c.topicId });
      const meta = getWeekMeta(week);
      const topic = String(c.topic || c.topicId || (meta ? meta.topicId : firstTopic));
      const rawDiff = Number(c.difficulty ?? c.diff);
      const difficulty = Number.isFinite(rawDiff) && rawDiff >= 1 && rawDiff <= 4 ? Math.round(rawDiff) : 1;
      const awardedXp = Math.max(0, Math.min(300, Math.round(Number(c.awarded_xp ?? c.awardedXp) || 0)));
      const awardedAt = c.awarded_at ?? c.awardedAt ?? c.t ?? null;
      const metadata = c.metadata && typeof c.metadata === "object" && !Array.isArray(c.metadata) ? c.metadata : {};

      dedup.set(key, {
        activity_id: activityId,
        activity_family: family,
        reward_type: rewardType,
        reward_version: rewardVersion,
        week,
        topic,
        difficulty,
        awarded_xp: awardedXp,
        awarded_at: awardedAt,
        metadata
      });
    }
    return Array.from(dedup.values());
  }

  function computeLeagueMetrics(claimsInput, evidenceInput = null, opts = {}) {
    const options = opts && typeof opts === "object" ? opts : {};
    const claims = normalizeClaimList(claimsInput);
    const evMap = evidenceInput && typeof evidenceInput === "object"
      ? evidenceInput
      : (claimsInput && !Array.isArray(claimsInput) && claimsInput.evidence && typeof claimsInput.evidence === "object"
          ? claimsInput.evidence
          : (options.state && options.state.evidence && typeof options.state.evidence === "object" ? options.state.evidence : {}));

    const weeks = getWeeks();
    const totalWeeks = weeks.length;
    const maxWeek = getMaxWeekNumber();
    const firstTopic = (weeks[0] && weeks[0].topicId) || "w01";
    const capstone = getCapstoneConfig();
    const shortTitle = getCourseShortTitle();
    const hasBugs = courseHasBugMode();

    const nowMs = options.now != null ? new Date(options.now).getTime() : Date.now();
    const validNow = Number.isFinite(nowMs) ? nowMs : Date.now();
    const cutoffMs = validNow - 60 * 86400000;
    const legacyXpOffset = Math.max(0, Math.round(Number(options.legacyXpOffset) || 0));

    let claimedXpSum = 0;
    const activeDaySet = new Set();
    const weekDaysMap = new Map();

    const curriculumSolved = new Map();
    const distinctBuckets = new Set();
    const bossDefeatIds = new Set();
    const capstoneStageSet = new Set();
    const challengingWeeks = new Set();
    const bugSolvedIds = new Set();
    const bugWeeks = new Set();
    const substantiveWeeks = new Set();
    let challengingSolvedCount = 0;
    let escapeDoorCount = 0;
    let mockFinalCount = 0;
    let bestMockPct = Math.max(
      0,
      Number(options.bestMockPct) ||
      Number(options.state && options.state.bests && options.state.bests.bestMockPct) ||
      0
    );
    let profOrBugbotSolved = false;

    const mockList = Array.isArray(options.mockFinals)
      ? options.mockFinals
      : (options.state && Array.isArray(options.state.mockFinals) ? options.state.mockFinals : []);
    for (const mf of mockList) {
      if (mf && typeof mf === "object" && Number(mf.pct) > bestMockPct) {
        bestMockPct = Number(mf.pct);
      }
    }

    for (const c of claims) {
      claimedXpSum += c.awarded_xp;

      if (c.awarded_at != null) {
        const tsMs = new Date(c.awarded_at).getTime();
        if (Number.isFinite(tsMs) && tsMs >= cutoffMs && tsMs <= validNow + 86400000) {
          const dayKey = utcDateKey(tsMs);
          const isoWk = utcIsoWeekKey(tsMs);
          if (dayKey) {
            activeDaySet.add(dayKey);
            if (isoWk) {
              if (!weekDaysMap.has(isoWk)) weekDaysMap.set(isoWk, new Set());
              weekDaysMap.get(isoWk).add(dayKey);
            }
          }
        }
      }

      const id = c.activity_id;
      const fam = c.activity_family;
      const rt = c.reward_type;

      if (rt === "boss_defeat" || fam === "boss_defeat") {
        const bossKey = id.replace(/^boss:/i, "").trim().toLowerCase();
        if (bossKey) bossDefeatIds.add(bossKey);
        continue;
      }

      if (rt === "boss_raid_daily" || fam === "boss_raid") {
        continue;
      }

      if (rt === "mock_final_run" || fam === "mock_final") {
        mockFinalCount++;
        distinctBuckets.add("integration");
        if (c.metadata && Number(c.metadata.pct) > bestMockPct) {
          bestMockPct = Number(c.metadata.pct);
        }
        continue;
      }

      if (rt === "escape_door" || (fam === "escape" && rt === "first_solve")) {
        escapeDoorCount++;
        distinctBuckets.add("integration");
      }

      if (!SOLVE_REWARD_TYPES.has(rt)) continue;

      const bucket = familyToLeagueBucket(fam, id);
      if (bucket) distinctBuckets.add(bucket);

      if (fam === "professor" || fam === "bugbot" || fam === "algo_arena") {
        profOrBugbotSolved = true;
      }

      // Capstone stage tracking (e.g., CP1 Sensor Project stages 1..9 or course-defined capstone stages)
      if (capstone) {
        const stageHit = matchCapstoneStage(id, capstone);
        if (stageHit !== null) {
          capstoneStageSet.add(stageHit);
        } else if (fam === "sensor_project" || fam === "capstone" || (capstone.family && fam === capstone.family)) {
          capstoneStageSet.add(id);
        }
      }

      if (NON_CURRICULUM_FAMILIES.has(fam)) continue;

      const ev = evMap[id] && typeof evMap[id] === "object" ? evMap[id] : null;
      const wk = Math.max(1, Math.min(maxWeek, Number(c.week || (ev && ev.week)) || resolveItemWeek({ id })));
      const wkMeta = getWeekMeta(wk);
      const topicId = (ev && ev.topicId) || c.topic || (wkMeta ? wkMeta.topicId : firstTopic);
      const diff = Math.max(c.difficulty || 1, Number(ev && ev.diff) || 1);
      const format = (ev && ev.kind)
        ? resolveItemFormat({ kind: ev.kind, id })
        : (c.metadata && c.metadata.format)
          ? resolveItemFormat({ kind: c.metadata.format, id })
          : (fam === "sensor_project" || fam === "capstone" ? "code" : fam === "codebots" ? "bot" : resolveItemFormat({ kind: fam, id }));
      const isSubstantive =
        fam === "code" ||
        fam === "bug" ||
        fam === "decompose" ||
        fam === "sensor_project" ||
        fam === "project" ||
        fam === "capstone" ||
        fam === "measure" ||
        fam === "measure_ops" ||
        fam === "algo_arena" ||
        fam === "build_structure" ||
        fam === "write_tests" ||
        fam === "refactor" ||
        SUBSTANTIVE_FORMATS.has(format);
      const cognitive = (ev && ev.cognitive) || (c.metadata && c.metadata.cognitive) || null;
      const isChallenging = diff >= 3 || cognitive === "transfer" || cognitive === "integration";

      const existing = curriculumSolved.get(id);
      if (!existing) {
        curriculumSolved.set(id, {
          id,
          week: wk,
          topicId,
          family: fam,
          format,
          diff,
          isSubstantive,
          isChallenging
        });
      } else {
        existing.diff = Math.max(existing.diff, diff);
        existing.isSubstantive = existing.isSubstantive || isSubstantive;
        existing.isChallenging = existing.isChallenging || isChallenging;
      }
    }

    const weekItems = new Map();
    const topicItems = new Map();
    const familyCounts = new Map();
    let substantiveTotal = 0;
    let codeOrBugTotal = 0;

    for (const wkMeta of weeks) {
      const wn = Number(wkMeta.week);
      if (Number.isFinite(wn)) weekItems.set(wn, []);
      if (wkMeta.topicId) topicItems.set(wkMeta.topicId, []);
    }

    for (const rec of curriculumSolved.values()) {
      if (weekItems.has(rec.week)) weekItems.get(rec.week).push(rec);
      if (topicItems.has(rec.topicId)) topicItems.get(rec.topicId).push(rec);
      familyCounts.set(rec.family, (familyCounts.get(rec.family) || 0) + 1);

      if (rec.isSubstantive) {
        substantiveTotal++;
        substantiveWeeks.add(rec.week);
      }
      if (
        rec.family === "code" ||
        rec.family === "bug" ||
        rec.family === "sensor_project" ||
        rec.family === "project" ||
        rec.family === "capstone" ||
        rec.family === "measure" ||
        rec.family === "algo_arena" ||
        rec.family === "build_structure" ||
        rec.family === "write_tests" ||
        rec.family === "refactor" ||
        rec.format === "code" ||
        rec.format === "bug" ||
        rec.format === "build_structure"
      ) {
        codeOrBugTotal++;
      }
      if (rec.family === "bug" || rec.format === "bug") {
        bugSolvedIds.add(rec.id);
        bugWeeks.add(rec.week);
      }
      if (rec.isChallenging) {
        challengingSolvedCount++;
        challengingWeeks.add(rec.week);
      }
    }

    // --- Pillar 1: Curriculum Breadth (scaled cleanly to active weeks, max 350, 35%) ---
    let p1Raw = 0;
    let weeksCovered = 0;
    let weeksDeep = 0;
    const activeWeekCount = weeks.length;
    const basePerWeek = activeWeekCount > 0 ? (activeWeekCount === 14 ? 15 : 210 / activeWeekCount) : 0;
    const deepPerWeek = activeWeekCount > 0 ? (activeWeekCount === 14 ? 10 : 140 / activeWeekCount) : 0;

    for (const wkMeta of weeks) {
      const wn = Number(wkMeta.week);
      const list = weekItems.get(wn) || [];
      if (list.length >= 1) {
        p1Raw += basePerWeek;
        weeksCovered++;
        const fams = new Set(list.map((r) => r.family));
        const subs = list.filter((r) => r.isSubstantive).length;
        if (list.length >= 3 && (fams.size >= 2 || subs >= 1)) {
          p1Raw += deepPerWeek;
          weeksDeep++;
        }
      }
    }
    const p1 = Math.min(350, Math.round(p1Raw));

    // --- Pillar 2: Topic & Mastery Breadth (scaled cleanly to active weeks, max 300, 30%) ---
    let p2Raw = 0;
    let practicingTopics = 0;
    let developingTopics = 0;
    let strongTopics = 0;
    let masteredTopics = 0;
    const p2Scale = activeWeekCount > 0 ? (14 / activeWeekCount) : 0;

    for (const meta of weeks) {
      if (!meta || !meta.topicId) continue;
      const list = topicItems.get(meta.topicId) || [];
      const solvedCount = list.length;
      if (solvedCount === 0) continue;

      const fmts = new Set(list.map((r) => r.format));
      let subs = 0;
      let chals = 0;
      let accSum = 0;
      let attemptedCount = 0;

      for (const rec of list) {
        if (rec.isSubstantive) subs++;
        if (rec.isChallenging) chals++;
        const ev = evMap[rec.id];
        if (ev && Number(ev.attempts) > 0) {
          const tries = Math.max(1, Number(ev.attempts));
          const corr = ev.correctCount != null ? Number(ev.correctCount) : 1;
          accSum += Math.min(1, Math.max(0.2, corr / tries));
        } else {
          accSum += 1.0;
        }
        attemptedCount++;
      }

      for (const [evId, ev] of Object.entries(evMap)) {
        if (!ev || typeof ev !== "object" || ev.coreSyllabus === false) continue;
        if (curriculumSolved.has(evId)) continue;
        const evTid = ev.topicId || resolveItemTopicId({ id: evId, week: ev.week });
        if (evTid !== meta.topicId) continue;
        if (Number(ev.attempts) > 0 && !ev.solvedAt) {
          attemptedCount++;
        }
      }

      const accuracy = attemptedCount > 0 ? Math.round((accSum / attemptedCount) * 100) : 100;

      if (solvedCount >= 5 && fmts.size >= 3 && subs >= 2 && chals >= 1 && accuracy >= 80) {
        p2Raw += 21.5 * p2Scale;
        masteredTopics++;
        strongTopics++;
        developingTopics++;
        practicingTopics++;
      } else if (solvedCount >= 4 && fmts.size >= 2 && subs >= 1 && accuracy >= 70) {
        p2Raw += 18 * p2Scale;
        strongTopics++;
        developingTopics++;
        practicingTopics++;
      } else if ((solvedCount >= 3 && fmts.size >= 2) || (solvedCount >= 2 && subs >= 1)) {
        p2Raw += 13 * p2Scale;
        developingTopics++;
        practicingTopics++;
      } else if (solvedCount >= 2) {
        p2Raw += 8 * p2Scale;
        practicingTopics++;
      } else {
        p2Raw += 4 * p2Scale;
      }
    }
    const p2 = Math.min(300, Math.round(p2Raw));

    // --- Pillar 3: Activity Diversity & Challenges (max 200, 20%) ---
    const activityFamilies = Math.min(8, distinctBuckets.size);
    const diversityPts = Math.min(120, activityFamilies * 15);

    const bossesDefeated = bossDefeatIds.size;
    const bossPts = bossesDefeated === 0
      ? 0
      : bossesDefeated === 1
        ? 15
        : Math.min(30, 15 + 10 + Math.max(0, bossesDefeated - 2) * 5);

    const challengingPts = Math.min(25, challengingWeeks.size * 5);

    const capstoneStages = capstoneStageSet.size;
    let capstonePts = 0;
    if (capstone) {
      const stageTarget = Array.isArray(capstone.stages) && capstone.stages.length ? capstone.stages.length : 9;
      const tier3 = stageTarget;
      const tier2 = Math.max(1, Math.ceil((stageTarget * 2) / 3));
      const tier1 = Math.max(1, Math.ceil(stageTarget / 3));
      capstonePts = capstoneStages >= tier3 ? 15 : capstoneStages >= tier2 ? 10 : capstoneStages >= tier1 ? 5 : 0;
    }
    const mockPts = mockFinalCount >= 1 || mockList.length >= 1
      ? (!capstone && bestMockPct >= 70 ? 15 : 5)
      : 0;
    const escapePts = escapeDoorCount >= 1 ? 5 : 0;
    const profBugbotPts = profOrBugbotSolved ? 5 : 0;
    const integrationPts = Math.min(25, capstonePts + mockPts + escapePts + profBugbotPts);

    const p3 = Math.min(200, diversityPts + bossPts + challengingPts + integrationPts);

    // --- Pillar 4: Consistency & Active Days (UTC, max 100, 10%) ---
    const activeDays = activeDaySet.size;
    const daysPts = 5 * Math.min(14, activeDays);
    let cadenceWeeks = 0;
    for (const daySet of weekDaysMap.values()) {
      if (daySet.size >= 2) cadenceWeeks++;
    }
    const cadencePts = 6 * Math.min(5, cadenceWeeks);
    const p4 = Math.min(100, daysPts + cadencePts);

    // --- Pillar 5: Limited Activity Volume (Diminishing Caps, max 50, 5%) ---
    let weekCappedSum = 0;
    for (const wkMeta of weeks) {
      const wn = Number(wkMeta.week);
      weekCappedSum += Math.min(6, (weekItems.get(wn) || []).length);
    }
    let famCappedSum = 0;
    for (const cnt of familyCounts.values()) {
      famCappedSum += Math.min(15, cnt);
    }
    const effectiveV = Math.min(weekCappedSum, famCappedSum);
    const p5Raw =
      Math.min(25, effectiveV) * 1.2 +
      Math.max(0, Math.min(25, effectiveV - 25)) * 0.6 +
      Math.max(0, Math.min(25, effectiveV - 50)) * 0.2;
    const p5 = Math.min(50, Math.round(p5Raw));

    const leagueScore = Math.min(1000, p1 + p2 + p3 + p4 + p5);
    const totalXp = legacyXpOffset + claimedXpSum;
    const level = levelFromXp(totalXp);

    // --- 7 Explorer Progression Ranks (scaled to active pack) ---
    const ranks = getExplorerRanks(activeWeekCount || 14);
    const capStageCount = capstone && Array.isArray(capstone.stages) ? capstone.stages.length : 0;
    const minCapStages = capstone
      ? (Number(capstone.minStagesForRank) || (capStageCount > 0 ? Math.max(1, Math.ceil((capStageCount * 2) / 3)) : 6))
      : 0;

    const hasAdvIntegration = bossesDefeated >= 1 || escapeDoorCount >= 1 || mockFinalCount >= 1 || mockList.length >= 1;
    const hasMasterCapstone = capstone
      ? (capstoneStages >= minCapStages || bestMockPct >= 70)
      : (bestMockPct >= 70 || bossesDefeated >= 2);

    const minBugWeeks = Math.min(Math.max(1, activeWeekCount || 1), 2);
    const tier4GateMet = hasBugs
      ? (bugSolvedIds.size >= 3 && bugWeeks.size >= minBugWeeks)
      : (substantiveTotal >= 3 && substantiveWeeks.size >= minBugWeeks);

    const checkRank = (r) => {
      if (r.tier === 1) return true;
      if (leagueScore < r.minScore) return false;
      if (weeksCovered < r.minWeeks) return false;
      if (r.minPracticing > 0 && practicingTopics < r.minPracticing) return false;
      if (r.minStrong > 0 && strongTopics < r.minStrong) return false;
      if (r.minMastered > 0 && masteredTopics < r.minMastered) return false;
      if (activityFamilies < r.minFamilies) return false;
      if (activeDays < r.minDays) return false;
      if (r.tier === 2) return codeOrBugTotal >= 1;
      if (r.tier === 3) return substantiveTotal >= 2;
      if (r.tier === 4) return tier4GateMet;
      if (r.tier === 5) return challengingSolvedCount >= 3;
      if (r.tier === 6) return hasAdvIntegration;
      if (r.tier === 7) return hasMasterCapstone;
      return true;
    };

    let explorerTier = 1;
    for (let idx = 1; idx < ranks.length; idx++) {
      if (checkRank(ranks[idx])) explorerTier = ranks[idx].tier;
      else break;
    }
    const rankMeta = ranks.find((r) => r.tier === explorerTier) || ranks[0];
    const explorerRank = rankMeta.name;

    let nextRank = null;
    const nextIdx = ranks.findIndex((r) => r.tier === explorerTier) + 1;
    if (nextIdx > 0 && nextIdx < ranks.length) {
      const next = ranks[nextIdx];
      const reqs = [
        { id: "score", label: "League Score", current: leagueScore, target: next.minScore, met: leagueScore >= next.minScore },
        { id: "weeks", label: shortTitle + " Weeks Explored", current: weeksCovered, target: next.minWeeks, met: weeksCovered >= next.minWeeks }
      ];
      if (next.minPracticing > 0) {
        reqs.push({ id: "practicing", label: "Practicing+ Topics", current: practicingTopics, target: next.minPracticing, met: practicingTopics >= next.minPracticing });
      }
      if (next.minStrong > 0) {
        reqs.push({ id: "strong", label: "Strong+ Topics", current: strongTopics, target: next.minStrong, met: strongTopics >= next.minStrong });
      }
      if (next.minMastered > 0) {
        reqs.push({ id: "mastered", label: "Mastered Topics", current: masteredTopics, target: next.minMastered, met: masteredTopics >= next.minMastered });
      }
      reqs.push(
        { id: "families", label: "Activity Types", current: activityFamilies, target: next.minFamilies, met: activityFamilies >= next.minFamilies },
        { id: "days", label: "Active UTC Days (60d)", current: activeDays, target: next.minDays, met: activeDays >= next.minDays }
      );
      if (next.tier === 2) {
        reqs.push({ id: "gate", label: next.gateLabel, current: codeOrBugTotal, target: 1, met: codeOrBugTotal >= 1 });
      } else if (next.tier === 3) {
        reqs.push({ id: "gate", label: next.gateLabel, current: substantiveTotal, target: 2, met: substantiveTotal >= 2 });
      } else if (next.tier === 4) {
        reqs.push({
          id: "gate",
          label: next.gateLabel,
          current: hasBugs ? bugSolvedIds.size : substantiveTotal,
          target: 3,
          met: tier4GateMet
        });
      } else if (next.tier === 5) {
        reqs.push({ id: "gate", label: next.gateLabel, current: challengingSolvedCount, target: 3, met: challengingSolvedCount >= 3 });
      } else if (next.tier === 6) {
        reqs.push({ id: "gate", label: next.gateLabel, current: hasAdvIntegration ? 1 : 0, target: 1, met: hasAdvIntegration });
      } else if (next.tier === 7) {
        reqs.push({ id: "gate", label: next.gateLabel, current: hasMasterCapstone ? 1 : 0, target: 1, met: hasMasterCapstone });
      }
      nextRank = Object.freeze({
        tier: next.tier,
        name: next.name,
        minScore: next.minScore,
        requirements: Object.freeze(reqs.map((r) => Object.freeze(r)))
      });
    }

    const breakdown = Object.freeze({
      p1_breadth: p1,
      p2_mastery: p2,
      p3_diversity: p3,
      p4_consistency: p4,
      p5_volume: p5,
      breadth: Object.freeze({ score: p1, max: 350, weeksCovered, weeksDeep, totalWeeks }),
      mastery: Object.freeze({ score: p2, max: 300, practicingTopics, developingTopics, strongTopics, masteredTopics }),
      diversity: Object.freeze({
        score: p3,
        max: 200,
        familyPts: diversityPts,
        families: activityFamilies,
        bossPts,
        bossesDefeated,
        challengingPts,
        challengingWeeks: challengingWeeks.size,
        integrationPts,
        capstoneStages,
        sensorStages: capstoneStages
      }),
      consistency: Object.freeze({ score: p4, max: 100, activeDays, cadenceWeeks }),
      volume: Object.freeze({ score: p5, max: 50, effectiveVolume: effectiveV })
    });

    const distinctSolved = curriculumSolved.size;

    return Object.freeze({
      formulaVersion: "v1",
      leagueScore,
      league_score: leagueScore,
      explorerRank,
      explorer_rank: explorerRank,
      explorerTier,
      explorer_tier: explorerTier,
      totalXp,
      authoritative_xp: totalXp,
      level,
      authoritative_level: level,
      totalWeeks,
      total_weeks: totalWeeks,
      weeksCovered,
      weeks_covered: weeksCovered,
      practicingTopics,
      developingTopics,
      strongTopics,
      strong_topics: strongTopics,
      masteredTopics,
      mastered_topics: masteredTopics,
      activityFamilies,
      activity_families: activityFamilies,
      activityBuckets: Object.freeze(Array.from(distinctBuckets)),
      bossesDefeated,
      bosses_defeated: bossesDefeated,
      activeDays,
      active_days: activeDays,
      cadenceWeeks,
      distinctSolved,
      solved_count: distinctSolved,
      capstoneStages,
      sensorStages: capstoneStages,
      breakdown,
      nextRank
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Adaptive Next-Activity Pickers
  // ---------------------------------------------------------------------------
  function pickSimilar(currentItem, allItems, state) {
    if (!currentItem || !currentItem.id) return null;
    const catalog = Array.isArray(allItems) && allItems.length ? allItems : collectAllItems();
    const curTopic = resolveItemTopicId(currentItem);
    const curDiff = resolveItemDiff(currentItem);
    const curSkills = new Set(Array.isArray(currentItem.skills) ? currentItem.skills : []);
    const curPrompt = String(currentItem.prompt || currentItem.q || currentItem.task || "").trim().toLowerCase();
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : {});
    const doneMap = (st && st.done) || {};
    const evMap = (st && st.evidence) || {};

    let candidates = catalog.filter((item) => {
      if (!item || !item.id || item.id === currentItem.id) return false;
      const p = String(item.prompt || item.q || item.task || "").trim().toLowerCase();
      if (curPrompt && p && p === curPrompt) return false;
      return resolveItemTopicId(item) === curTopic;
    });

    if (!candidates.length && curSkills.size) {
      candidates = catalog.filter((item) => {
        if (!item || !item.id || item.id === currentItem.id) return false;
        return Array.isArray(item.skills) && item.skills.some((s) => curSkills.has(s));
      });
    }
    if (!candidates.length) return null;

    const scored = candidates.map((item) => {
      const solved = !!(doneMap[item.id] || (evMap[item.id] && evMap[item.id].solvedAt));
      const dGap = Math.abs(resolveItemDiff(item) - curDiff);
      const sameFmt = resolveItemFormat(item) === resolveItemFormat(currentItem);
      let score = 0;
      if (!solved) score += 30;
      if (dGap === 0) score += 20;
      else if (dGap === 1) score += 12;
      if (sameFmt) score += 6;
      return { item, tier: Math.floor(score / 15) };
    });

    const maxTier = Math.max(...scored.map((x) => x.tier));
    const topBand = scored.filter((x) => x.tier >= maxTier - 1).map((x) => x.item);
    const drawn = draw(topBand, { bucket: "adaptive-similar-" + curTopic, count: 1, state: st });
    return drawn[0] || topBand[0] || null;
  }

  function pickHarder(currentItem, allItems, state) {
    if (!currentItem || !currentItem.id) return null;
    const catalog = Array.isArray(allItems) && allItems.length ? allItems : collectAllItems();
    const curTopic = resolveItemTopicId(currentItem);
    const curDiff = resolveItemDiff(currentItem);
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : {});
    const doneMap = (st && st.done) || {};
    const evMap = (st && st.evidence) || {};

    let candidates = catalog.filter((item) => {
      if (!item || !item.id || item.id === currentItem.id) return false;
      return resolveItemTopicId(item) === curTopic && resolveItemDiff(item) > curDiff;
    });

    if (!candidates.length) {
      candidates = catalog.filter((item) => {
        if (!item || !item.id || item.id === currentItem.id) return false;
        return resolveItemTopicId(item) === curTopic && SUBSTANTIVE_FORMATS.has(resolveItemFormat(item)) && resolveItemDiff(item) >= curDiff;
      });
    }

    if (!candidates.length) {
      const nextWeeks = getWeeks().filter((w) => Array.isArray(w.prereqs) && w.prereqs.includes(curTopic));
      const nextTopicIds = new Set(nextWeeks.map((w) => w.topicId));
      if (nextTopicIds.size) {
        candidates = catalog.filter((item) => item && item.id && nextTopicIds.has(resolveItemTopicId(item)) && resolveItemDiff(item) >= Math.min(3, curDiff));
      }
    }
    if (!candidates.length) return null;

    const scored = candidates.map((item) => {
      const solved = !!(doneMap[item.id] || (evMap[item.id] && evMap[item.id].solvedAt));
      const step = resolveItemDiff(item) - curDiff;
      let score = 0;
      if (!solved) score += 25;
      if (step === 1) score += 20;
      else if (step === 2) score += 10;
      if (SUBSTANTIVE_FORMATS.has(resolveItemFormat(item))) score += 12;
      return { item, tier: Math.floor(score / 15) };
    });

    const maxTier = Math.max(...scored.map((x) => x.tier));
    const topBand = scored.filter((x) => x.tier === maxTier).map((x) => x.item);
    const drawn = draw(topBand, { bucket: "adaptive-harder-" + curTopic, count: 1, state: st });
    return drawn[0] || topBand[0] || null;
  }

  function pickSimpler(currentItem, allItems, state) {
    if (!currentItem || !currentItem.id) return null;
    const catalog = Array.isArray(allItems) && allItems.length ? allItems : collectAllItems();
    const curTopic = resolveItemTopicId(currentItem);
    const curDiff = resolveItemDiff(currentItem);
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : {});

    let candidates = catalog.filter((item) => {
      if (!item || !item.id || item.id === currentItem.id) return false;
      return resolveItemTopicId(item) === curTopic && resolveItemDiff(item) < curDiff;
    });

    if (!candidates.length) {
      const meta = getWeekMeta(curTopic);
      const prereqs = meta && Array.isArray(meta.prereqs) ? meta.prereqs : [];
      if (prereqs.length) {
        const preSet = new Set(prereqs);
        candidates = catalog.filter((item) =>
          item && item.id && preSet.has(resolveItemTopicId(item)) && resolveItemDiff(item) <= 2
        );
      }
    }

    if (!candidates.length) {
      candidates = catalog.filter((item) => {
        if (!item || !item.id || item.id === currentItem.id) return false;
        const fmt = resolveItemFormat(item);
        return resolveItemTopicId(item) === curTopic && (fmt === "predict" || fmt === "concept" || fmt === "trace");
      });
    }
    if (!candidates.length) return null;

    const drawn = draw(candidates, { bucket: "adaptive-simpler-" + curTopic, count: 1, state: st });
    return drawn[0] || candidates[0] || null;
  }

  function pickPracticeSet(topicIdOrAll, allItems, state, length = 10, opts = {}) {
    const catalog = Array.isArray(allItems) && allItems.length ? allItems : collectAllItems();
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : {});
    const targetLen = Math.max(1, Math.min(40, Math.round(Number(length) || 10)));
    const playableFormats = new Set(["predict", "concept", "trace", "bug", "decompose", "code", "build_structure", "measure"]);
    const playable = catalog.filter((item) => item && item.id && playableFormats.has(resolveItemFormat(item)));
    if (!playable.length) return [];

    const isMixedAll = !topicIdOrAll || topicIdOrAll === "all" || topicIdOrAll === "mixed";
    const seedBase = opts.seed !== undefined && opts.seed !== null ? String(opts.seed) : null;

    if (isMixedAll) {
      const coreWeeks = getWeeks().filter((w) => w.coreSyllabus !== false);
      const selected = [];
      const used = new Set();

      let orderedWeeks = coreWeeks.slice();
      if (opts.prioritizeWeak) {
        orderedWeeks.sort((a, b) => {
          const ma = computeTopicMastery(a.topicId, st, catalog).readinessScore;
          const mb = computeTopicMastery(b.topicId, st, catalog).readinessScore;
          return ma - mb;
        });
      } else {
        orderedWeeks = shuffle(orderedWeeks, seedBase ? mulberry32(seedBase + ":wk") : undefined);
      }

      const formatCycle = ["predict", "bug", "decompose", "code", "concept", "predict", "code", "bug", "predict", "decompose"];
      let cycleIdx = 0;

      for (const wk of orderedWeeks) {
        if (selected.length >= targetLen) break;
        const desiredFmt = formatCycle[cycleIdx % formatCycle.length];
        cycleIdx++;
        let pick = draw(playable, {
          bucket: "mixed-practice",
          count: 1,
          topicIds: [wk.topicId],
          formats: [desiredFmt],
          excludeIds: used,
          prioritizeWeak: !!opts.prioritizeWeak,
          state: st,
          seed: seedBase ? seedBase + ":p1:" + wk.week : undefined
        });
        if (!pick.length) {
          pick = draw(playable, {
            bucket: "mixed-practice",
            count: 1,
            topicIds: [wk.topicId],
            excludeIds: used,
            prioritizeWeak: !!opts.prioritizeWeak,
            state: st,
            seed: seedBase ? seedBase + ":p1b:" + wk.week : undefined
          });
        }
        if (pick[0]) {
          selected.push(pick[0]);
          used.add(pick[0].id);
        }
      }

      let guard = 0;
      while (selected.length < targetLen && guard < targetLen * 3) {
        guard++;
        const desiredFmt = formatCycle[cycleIdx % formatCycle.length];
        cycleIdx++;
        let pick = draw(playable, {
          bucket: "mixed-practice",
          count: 1,
          formats: [desiredFmt],
          excludeIds: used,
          prioritizeWeak: opts.prioritizeWeak !== false,
          state: st,
          seed: seedBase ? seedBase + ":p2:" + guard : undefined
        });
        if (!pick.length) {
          pick = draw(playable, {
            bucket: "mixed-practice",
            count: 1,
            excludeIds: used,
            state: st,
            seed: seedBase ? seedBase + ":p2b:" + guard : undefined
          });
        }
        if (!pick.length) break;
        selected.push(pick[0]);
        used.add(pick[0].id);
      }

      return selected;
    }

    const meta = getWeekMeta(topicIdOrAll);
    const tid = meta ? meta.topicId : String(topicIdOrAll);
    const bucket = "practice-" + tid;
    const topicPool = playable.filter((item) => resolveItemTopicId(item) === tid);

    const quotas = targetLen <= 5
      ? [
          { formats: ["predict", "concept", "trace"], n: 2 },
          { formats: ["bug"], n: 1 },
          { formats: ["decompose"], n: 1 },
          { formats: ["code", "measure"], n: 1 }
        ]
      : targetLen <= 10
        ? [
            { formats: ["predict", "concept", "trace"], n: 4 },
            { formats: ["bug"], n: 2 },
            { formats: ["decompose"], n: 2 },
            { formats: ["code", "measure"], n: 2 }
          ]
        : [
            { formats: ["predict", "concept", "trace"], n: Math.round(targetLen * 0.4) },
            { formats: ["bug"], n: Math.round(targetLen * 0.2) },
            { formats: ["decompose"], n: Math.round(targetLen * 0.15) },
            { formats: ["code", "measure"], n: Math.max(2, targetLen - Math.round(targetLen * 0.75)) }
          ];

    const selected = [];
    const used = new Set();

    for (let i = 0; i < quotas.length; i++) {
      const q = quotas[i];
      const need = Math.min(q.n, targetLen - selected.length);
      if (need <= 0) break;
      const drawn = draw(topicPool, {
        bucket,
        count: need,
        formats: q.formats,
        excludeIds: used,
        prioritizeWeak: true,
        state: st,
        seed: seedBase ? seedBase + ":q" + i : undefined
      });
      for (const item of drawn) {
        selected.push(item);
        used.add(item.id);
      }
    }

    if (selected.length < targetLen) {
      const more = draw(topicPool, {
        bucket,
        count: targetLen - selected.length,
        excludeIds: used,
        state: st,
        seed: seedBase ? seedBase + ":fill" : undefined
      });
      for (const item of more) {
        selected.push(item);
        used.add(item.id);
      }
    }

    if (selected.length < targetLen && meta && meta.week > 1) {
      const review = pickSpacedReview(playable, meta.week, st, targetLen - selected.length, {
        excludeIds: used,
        seed: seedBase ? seedBase + ":rev" : undefined
      });
      for (const item of review) {
        selected.push(item);
        used.add(item.id);
      }
    }

    const fmtOrder = { concept: 0, predict: 1, trace: 1, decompose: 2, bug: 3, code: 4, build_structure: 4, measure: 4 };
    selected.sort((a, b) => (fmtOrder[resolveItemFormat(a)] || 0) - (fmtOrder[resolveItemFormat(b)] || 0) || resolveItemDiff(a) - resolveItemDiff(b));
    return selected.slice(0, targetLen);
  }

  // ---------------------------------------------------------------------------
  // 6. Meaningful Achievements Evaluator (Pack-Driven & Course-Agnostic)
  // ---------------------------------------------------------------------------
  function evaluateMeaningfulBadges(state, allItems) {
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : {});
    const catalog = Array.isArray(allItems) && allItems.length ? allItems : collectAllItems();
    const readiness = computeReadiness(st, catalog);
    const byTopic = new Map(readiness.byWeek.map((w) => [w.topicId, w]));
    const evMap = (st && st.evidence) || {};
    const doneMap = (st && st.done) || {};
    const itemById = new Map(catalog.map((it) => [it.id, it]));
    const pack = getActivePack();
    const shortTitle = getCourseShortTitle();
    const capstone = getCapstoneConfig();
    const totalWeeks = readiness.byWeek.length;

    const isStrongPlus = (tid) => {
      const m = byTopic.get(tid);
      return !!(m && (m.state === "Strong" || m.state === "Mastered"));
    };

    const bugSolvedIds = new Set();
    const bugWeeks = new Set();
    const decSolvedIds = new Set();
    const decWeeks = new Set();
    const codeSolvedIds = new Set();
    const codeWeeks = new Set();
    const capstoneStagesDone = new Set();

    const inspectSolved = (id, item, ev) => {
      const fmt = resolveItemFormat({ kind: ev && ev.kind, id, ...(item || {}) });
      const wk = (ev && ev.week) || (item ? resolveItemWeek(item) : resolveItemWeek({ id }));
      if (fmt === "bug") {
        bugSolvedIds.add(id);
        bugWeeks.add(wk);
      }
      if (fmt === "decompose") {
        decSolvedIds.add(id);
        decWeeks.add(wk);
      }
      if (fmt === "code" || fmt === "build_structure" || fmt === "measure" || fmt === "algo_arena") {
        codeSolvedIds.add(id);
        codeWeeks.add(wk);
      }
      if (capstone) {
        const stg = matchCapstoneStage(item || id, capstone);
        if (stg !== null) capstoneStagesDone.add(stg);
      }
    };

    for (const [id, ev] of Object.entries(evMap)) {
      if (ev && (ev.solvedAt || ev.correctCount > 0)) {
        inspectSolved(id, itemById.get(id), ev);
      }
    }
    for (const [id, d] of Object.entries(doneMap)) {
      if (d && !id.includes(":")) {
        inspectSolved(id, itemById.get(id), null);
      }
    }

    const mk = (id, name, description, earned, progress, target, icon) => Object.freeze({
      id,
      name,
      description,
      earned: !!earned,
      progress: Math.min(target, Math.max(0, Math.round(progress))),
      target,
      pct: earned ? 100 : Math.min(99, Math.round((Math.min(target, progress) / Math.max(1, target)) * 100)),
      icon
    });

    // 1. Custom course pack meaningfulBadges evaluator or declarative specs
    const packBadges = pack && pack.modes ? pack.modes.meaningfulBadges : null;
    if (typeof packBadges === "function") {
      try {
        const custom = packBadges({
          state: st,
          catalog,
          readiness,
          byTopic,
          isStrongPlus,
          bugSolvedIds,
          bugWeeks,
          decSolvedIds,
          decWeeks,
          codeSolvedIds,
          codeWeeks,
          capstoneStagesDone,
          capstone,
          shortTitle,
          totalWeeks,
          mk
        });
        if (Array.isArray(custom)) return Object.freeze(custom);
      } catch {}
    } else if (Array.isArray(packBadges) && packBadges.length) {
      const ctx = {
        state: st,
        readiness,
        byTopic,
        isStrongPlus,
        bugSolvedIds,
        bugWeeks,
        decSolvedIds,
        decWeeks,
        codeSolvedIds,
        codeWeeks,
        capstoneStagesDone,
        totalWeeks
      };
      return Object.freeze(packBadges.map((spec) => {
        if (typeof spec.evaluate === "function") {
          const res = spec.evaluate(ctx) || {};
          return mk(spec.id, spec.name, spec.description, !!res.earned, Number(res.progress) || 0, Number(res.target) || 1, spec.icon || "🏅");
        }
        return mk(spec.id, spec.name, spec.description, !!spec.earned, Number(spec.progress) || 0, Number(spec.target) || 1, spec.icon || "🏅");
      }));
    }

    // 2. CP1 canonical 8-badge set when CP1 syllabus topics are active
    const isCp1Topics = byTopic.has("w04_for") && byTopic.has("w05_while") && byTopic.has("w09_funcs") && byTopic.has("w14_capstone");
    if (isCp1Topics) {
      const w4 = byTopic.get("w04_for") || { distinctSolved: 0, substantiveSolved: 0 };
      const w5 = byTopic.get("w05_while") || { distinctSolved: 0, substantiveSolved: 0 };
      const w9 = byTopic.get("w09_funcs") || { distinctSolved: 0 };
      const w10 = byTopic.get("w10_scope") || { distinctSolved: 0 };
      const w11 = byTopic.get("w11_errors") || { distinctSolved: 0 };
      const w12 = byTopic.get("w12_files") || { distinctSolved: 0 };
      const w13 = byTopic.get("w13_numpy") || { distinctSolved: 0 };
      const w14 = byTopic.get("w14_capstone") || { distinctSolved: 0, state: "Not started" };
      const capStageTotal = capstone && Array.isArray(capstone.stages) && capstone.stages.length ? capstone.stages.length : 9;
      const capTitle = (capstone && capstone.title) || "Guided Sensor Log Project";

      const loopTamerEarned = (isStrongPlus("w04_for") && isStrongPlus("w05_while")) ||
        ((w4.distinctSolved + w5.distinctSolved) >= 6 && (w4.substantiveSolved + w5.substantiveSolved) >= 2);
      const loopTamerProg = Math.min(6, w4.distinctSolved + w5.distinctSolved);
      const bugHunterEarned = bugSolvedIds.size >= 8 && bugWeeks.size >= 3;
      const funcBuilderEarned = isStrongPlus("w09_funcs") && w10.distinctSolved >= 2;
      const dataStrongCount = ["w06_lists", "w07_dicts", "w13_numpy"].filter(isStrongPlus).length;
      const dataExplorerEarned = dataStrongCount >= 2 && w13.distinctSolved >= 2;
      const excHandlerEarned = isStrongPlus("w11_errors") && w12.distinctSolved >= 2;
      const algoArchEarned = decSolvedIds.size >= 6 && decWeeks.size >= 4;
      const capstoneEarned = capstoneStagesDone.size >= capStageTotal || w14.state === "Mastered";
      const finalReadyEarned = totalWeeks > 0 &&
        (readiness.band === "Strong Final Readiness" || readiness.band === "Exam Ready") &&
        readiness.byWeek.every((w) => w.state !== "Not started");

      return Object.freeze([
        mk("loop-tamer", "Loop Tamer", "Master for and while loops across multiple formats (Weeks 4–5).", loopTamerEarned, loopTamerProg, 6, "🔁"),
        mk("bug-hunter-pro", "Bug Hunter", "Diagnose and repair 8+ bugs spanning at least 3 " + shortTitle + " weeks.", bugHunterEarned, bugSolvedIds.size, 8, "🪲"),
        mk("function-builder", "Function Builder", "Reach Strong mastery in Functions and apply Scope (Weeks 9–10).", funcBuilderEarned, Math.min(4, w9.distinctSolved) + Math.min(2, w10.distinctSolved), 6, "🧩"),
        mk("data-explorer", "Data Explorer", "Build strong transfer across Lists, Dicts/Tuples, and NumPy/Plotting.", dataExplorerEarned, dataStrongCount * 2 + Math.min(2, w13.distinctSolved), 6, "📊"),
        mk("exception-handler", "Exception Handler", "Reach Strong mastery in try/except and handle File I/O safely (Weeks 11–12).", excHandlerEarned, Math.min(4, w11.distinctSolved) + Math.min(2, w12.distinctSolved), 6, "🛡️"),
        mk("algorithm-architect", "Algorithm Architect", "Decompose 6+ algorithms cleanly across at least 4 " + shortTitle + " weeks.", algoArchEarned, decSolvedIds.size, 6, "📐"),
        mk("sensor-engineer", "Sensor Engineer", "Complete all " + capStageTotal + " stages of the Week " + (capstone && capstone.week ? capstone.week : totalWeeks) + " " + capTitle + ".", capstoneEarned, capstoneStagesDone.size, capStageTotal, "🌡️"),
        mk("final-ready", "Final Ready", "Reach Strong Final Readiness across all " + totalWeeks + " official " + shortTitle + " weeks.", finalReadyEarned, readiness.overallPct, 70, "🎓")
      ]);
    }

    // 3. Course-agnostic meaningful badges for any course pack (CP2, DSA, future courses)
    const startedWeeks = readiness.byWeek.filter((w) => w.state !== "Not started").length;
    const strongWeeks = readiness.strong.length;
    const masteredWeeks = readiness.masteredWeeksCount;
    const foundationTarget = Math.min(Math.max(1, totalWeeks), 3);
    const broadTarget = Math.max(1, Math.ceil(totalWeeks / 2));
    const masteryTarget = Math.max(1, Math.ceil(totalWeeks / 3));
    const badges = [
      mk(
        "foundation-builder",
        "Foundation Builder",
        "Reach Strong mastery across at least " + foundationTarget + " " + shortTitle + " " + (foundationTarget === 1 ? "week" : "weeks") + ".",
        strongWeeks >= foundationTarget,
        strongWeeks,
        foundationTarget,
        "🧱"
      ),
      mk(
        "broad-explorer",
        "Broad Explorer",
        "Explore at least " + broadTarget + " distinct " + shortTitle + " weeks.",
        startedWeeks >= broadTarget,
        startedWeeks,
        broadTarget,
        "🧭"
      ),
      mk(
        "hands-on-builder",
        "Hands-On Builder",
        "Solve 8+ coding or analysis challenges across at least " + Math.min(Math.max(1, totalWeeks), 3) + " weeks.",
        codeSolvedIds.size >= 8 && codeWeeks.size >= Math.min(Math.max(1, totalWeeks), 3),
        codeSolvedIds.size,
        8,
        "💻"
      )
    ];

    if (courseHasBugMode()) {
      const bugWkTarget = Math.min(Math.max(1, totalWeeks), 3);
      badges.push(mk(
        "bug-hunter-pro",
        "Bug Hunter",
        "Diagnose and repair 6+ bugs spanning at least " + bugWkTarget + " " + shortTitle + " weeks.",
        bugSolvedIds.size >= 6 && bugWeeks.size >= bugWkTarget,
        bugSolvedIds.size,
        6,
        "🪲"
      ));
    }

    badges.push(mk(
      "topic-master",
      "Topic Master",
      "Reach Mastered (5 stars) on at least " + masteryTarget + " " + shortTitle + " " + (masteryTarget === 1 ? "topic" : "topics") + ".",
      masteredWeeks >= masteryTarget,
      masteredWeeks,
      masteryTarget,
      "⭐"
    ));

    if (capstone) {
      const stageTarget = Array.isArray(capstone.stages) && capstone.stages.length ? capstone.stages.length : 6;
      const capTitle = capstone.title || (shortTitle + " Capstone");
      badges.push(mk(
        "capstone-builder",
        capTitle,
        "Complete all " + stageTarget + " stages of " + capTitle + ".",
        capstoneStagesDone.size >= stageTarget,
        capstoneStagesDone.size,
        stageTarget,
        "🏗️"
      ));
    }

    const finalReadyEarned = totalWeeks > 0 &&
      (readiness.band === "Strong Final Readiness" || readiness.band === "Exam Ready") &&
      readiness.byWeek.every((w) => w.state !== "Not started");
    badges.push(mk(
      "final-ready",
      "Final Ready",
      "Reach Strong Final Readiness across all " + totalWeeks + " " + shortTitle + " weeks.",
      finalReadyEarned,
      readiness.overallPct,
      70,
      "🎓"
    ));

    return Object.freeze(badges);
  }

  // ---------------------------------------------------------------------------
  // 7. End-of-Session Summary Renderer (renderSessionSummary)
  // ---------------------------------------------------------------------------
  function domEl(tag, attrs, ...kids) {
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
    const addKid = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(addKid);
      else node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(addKid);
    return node;
  }

  function statePillClass(stateLabel) {
    if (stateLabel === "Mastered" || stateLabel === "Strong") return "pill ok";
    if (stateLabel === "Developing" || stateLabel === "Practicing") return "pill blue";
    if (stateLabel === "Learning") return "pill warn";
    return "pill";
  }

  function renderSessionSummary(summary = {}, onLaunchNext) {
    const solved = Math.max(0, Math.round(Number(summary.solved) || 0));
    const total = Math.max(0, Math.round(Number(summary.total) || 0));
    const acc = summary.accuracy != null
      ? Math.round(Number(summary.accuracy))
      : (total > 0 ? Math.round((solved / total) * 100) : 0);
    const xp = summary.demo ? 0 : Math.max(0, Math.round(Number(summary.xpEarned) || 0));
    const topics = Array.isArray(summary.topicsTouched) ? summary.topicsTouched : [];
    const rec = summary.nextRecommendation || null;

    const headRow = domEl("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
      domEl("div", { class: "eyebrow grow" }, summary.eyebrow || "Session complete"),
      summary.demo ? domEl("span", { class: "pill warn" }, "Teacher Demo · No XP saved") : null
    );

    const stats = domEl("div", { class: "statgrid" },
      domEl("div", { class: "statbox" },
        domEl("b", null, solved + " / " + total),
        domEl("span", null, "Solved")
      ),
      domEl("div", { class: "statbox" },
        domEl("b", null, acc + "%"),
        domEl("span", null, "Accuracy")
      ),
      domEl("div", { class: "statbox" },
        domEl("b", null, summary.demo ? "Demo" : "+" + xp + " XP"),
        domEl("span", null, summary.demo ? "Progress unchanged" : "Learning XP")
      ),
      summary.elapsedSec != null
        ? domEl("div", { class: "statbox" },
            domEl("b", null, Math.floor(summary.elapsedSec / 60) + ":" + String(Math.round(summary.elapsedSec % 60)).padStart(2, "0")),
            domEl("span", null, "Time")
          )
        : null
    );

    const topicRow = topics.length
      ? domEl("div", { class: "stack", style: { gap: "6px" } },
          domEl("div", { class: "eyebrow" }, "Topics practiced"),
          domEl("div", { class: "row", style: { flexWrap: "wrap", gap: "6px" } },
            topics.map((t) => {
              const starStr = t.stars != null ? " " + "★".repeat(t.stars) + "☆".repeat(Math.max(0, 5 - t.stars)) : "";
              return domEl("span", { class: statePillClass(t.state) },
                (t.week ? "W" + String(t.week).padStart(2, "0") + " · " : "") +
                (t.shortTitle || t.title || t.topicId) +
                (t.state ? " (" + t.state + ")" : "") +
                starStr
              );
            })
          )
        )
      : null;

    const recBox = rec
      ? domEl("div", { class: "note", style: { display: "flex", flexDirection: "column", gap: "8px" } },
          domEl("div", null,
            domEl("strong", null, "Recommended next task: "),
            (rec.week ? "Week " + rec.week + " — " : "") + (rec.title || rec.shortTitle || rec.topicId),
            rec.minutes ? " (~" + rec.minutes + " min)" : ""
          ),
          rec.reason ? domEl("div", { class: "small dim" }, rec.reason) : null,
          typeof onLaunchNext === "function"
            ? domEl("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
                domEl("button", {
                  type: "button",
                  class: "btn blue sm",
                  onclick: () => onLaunchNext(rec)
                }, rec.ctaLabel || "Start recommended practice")
              )
            : null
        )
      : null;

    const actions = domEl("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } });
    if (typeof summary.onRetry === "function") {
      actions.append(domEl("button", { type: "button", class: "btn plain sm", onclick: summary.onRetry }, "Run a fresh set"));
    }
    if (typeof summary.onBack === "function") {
      actions.append(domEl("button", { type: "button", class: "btn plain sm", onclick: summary.onBack }, summary.backLabel || "Back to Prep Center"));
    }

    return domEl("section", {
      class: "card stack pq-session-summary",
      "aria-label": "End of session summary"
    },
      headRow,
      domEl("h2", null, summary.title || "Great work — session complete!"),
      stats,
      topicRow,
      recBox,
      actions.childNodes.length ? actions : null
    );
  }

  // ---------------------------------------------------------------------------
  // 8. Frozen & Non-Writable Public Exports: window.PQDeck & window.PQMastery
  // ---------------------------------------------------------------------------
  const PQDeck = Object.freeze({
    get RECENT_KEY() {
      return getRecentKey();
    },
    getRecentKey,
    MAX_RECENT,
    hashSeed,
    mulberry32,
    shuffle,
    shuffleOptions,
    draw,
    recordSeen,
    getRecent,
    resetDeck,
    pickSpacedReview,
    mergeRecentStores,
    mergeIntoLocalRecent
  });

  const PQMastery = Object.freeze({
    STATES,
    BANDS,
    get EXPLORER_RANKS() {
      return getExplorerRanks();
    },
    getExplorerRanks,
    getCapstoneConfig,
    REWARD_XP_SCHEDULE,
    IMPROVEMENT_REWARDS,
    getWeeks,
    getWeekMeta,
    collectAllItems,
    resolveItemWeek,
    resolveItemTopicId,
    resolveItemFormat,
    resolveItemDiff,
    resolveItemDifficulty,
    isCoreSyllabusItem,
    getEvidence,
    recordEvidence,
    computeTopicMastery,
    computeReadiness,
    resolveRewardXp,
    computeLearningXp,
    computeLeagueMetrics,
    utcDateKey,
    utcIsoWeekKey,
    pickSimilar,
    pickHarder,
    pickSimpler,
    pickPracticeSet,
    evaluateMeaningfulBadges,
    renderSessionSummary
  });

  Object.defineProperty(globalThis, "PQDeck", {
    value: PQDeck,
    writable: false,
    configurable: false,
    enumerable: true
  });

  Object.defineProperty(globalThis, "PQMastery", {
    value: PQMastery,
    writable: false,
    configurable: false,
    enumerable: true
  });
})();
