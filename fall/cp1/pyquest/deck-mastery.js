(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. Canonical 14-Week CP1 Syllabus Fallback (defers to window.PQC_MATRIX)
  // ---------------------------------------------------------------------------
  const FALLBACK_WEEKS = Object.freeze([
    Object.freeze({
      week: 1, topicId: "w01_vars", worldId: "w1",
      title: "Colab Setup, Variables & Data Types", shortTitle: "Variables & Types",
      prereqs: Object.freeze([]), skills: Object.freeze(["vars", "notebooks", "io"]),
      examWeight: 6, coreSyllabus: true, midterm: true, finalExam: true
    }),
    Object.freeze({
      week: 2, topicId: "w02_ops", worldId: "w2",
      title: "Operators, F-Strings & Type Conversion", shortTitle: "Operators & F-Strings",
      prereqs: Object.freeze(["w01_vars"]), skills: Object.freeze(["types_ops", "io", "vars"]),
      examWeight: 7, coreSyllabus: true, midterm: true, finalExam: true
    }),
    Object.freeze({
      week: 3, topicId: "w03_cond", worldId: "w3",
      title: "Conditionals & Decision Making", shortTitle: "Conditionals",
      prereqs: Object.freeze(["w02_ops"]), skills: Object.freeze(["cond", "types_ops"]),
      examWeight: 8, coreSyllabus: true, midterm: true, finalExam: true
    }),
    Object.freeze({
      week: 4, topicId: "w04_for", worldId: "w4",
      title: "for Loops & range — Repetition", shortTitle: "for Loops",
      prereqs: Object.freeze(["w03_cond"]), skills: Object.freeze(["for", "loops_control"]),
      examWeight: 8, coreSyllabus: true, midterm: true, finalExam: true
    }),
    Object.freeze({
      week: 5, topicId: "w05_while", worldId: "w5",
      title: "while Loops, break & continue", shortTitle: "while Loops",
      prereqs: Object.freeze(["w04_for"]), skills: Object.freeze(["while", "loops_control"]),
      examWeight: 8, coreSyllabus: true, midterm: true, finalExam: true
    }),
    Object.freeze({
      week: 6, topicId: "w06_lists", worldId: "w6",
      title: "Lists & Accumulator Patterns", shortTitle: "Lists & Patterns",
      prereqs: Object.freeze(["w04_for", "w05_while"]), skills: Object.freeze(["list", "for", "efficiency"]),
      examWeight: 9, coreSyllabus: true, midterm: true, finalExam: true
    }),
    Object.freeze({
      week: 7, topicId: "w07_dicts", worldId: "w7",
      title: "Dictionaries & Tuples", shortTitle: "Dicts & Tuples",
      prereqs: Object.freeze(["w06_lists"]), skills: Object.freeze(["dict", "tuple", "set"]),
      examWeight: 8, coreSyllabus: true, midterm: true, finalExam: true
    }),
    Object.freeze({
      week: 8, topicId: "w08_strings", worldId: "w8",
      title: "String Processing", shortTitle: "Strings",
      prereqs: Object.freeze(["w06_lists"]), skills: Object.freeze(["str", "list"]),
      examWeight: 8, coreSyllabus: true, midterm: false, finalExam: true
    }),
    Object.freeze({
      week: 9, topicId: "w09_funcs", worldId: "w9",
      title: "Functions — Basics", shortTitle: "Functions",
      prereqs: Object.freeze(["w06_lists", "w08_strings"]), skills: Object.freeze(["func"]),
      examWeight: 9, coreSyllabus: true, midterm: false, finalExam: true
    }),
    Object.freeze({
      week: 10, topicId: "w10_scope", worldId: "w10",
      title: "Scope & Mini-Library", shortTitle: "Scope & Libraries",
      prereqs: Object.freeze(["w09_funcs"]), skills: Object.freeze(["scope", "func"]),
      examWeight: 6, coreSyllabus: true, midterm: false, finalExam: true
    }),
    Object.freeze({
      week: 11, topicId: "w11_errors", worldId: "w11",
      title: "Error Handling", shortTitle: "Error Handling",
      prereqs: Object.freeze(["w09_funcs"]), skills: Object.freeze(["exceptions", "debug"]),
      examWeight: 7, coreSyllabus: true, midterm: false, finalExam: true
    }),
    Object.freeze({
      week: 12, topicId: "w12_files", worldId: "w12",
      title: "File I/O & CSV", shortTitle: "File I/O & CSV",
      prereqs: Object.freeze(["w08_strings", "w11_errors"]), skills: Object.freeze(["file", "str", "exceptions"]),
      examWeight: 7, coreSyllabus: true, midterm: false, finalExam: true
    }),
    Object.freeze({
      week: 13, topicId: "w13_numpy", worldId: "w13",
      title: "Tables, NumPy & Plotting", shortTitle: "NumPy & Plotting",
      prereqs: Object.freeze(["w06_lists", "w12_files"]), skills: Object.freeze(["numpy", "plot", "list"]),
      examWeight: 5, coreSyllabus: true, midterm: false, finalExam: true
    }),
    Object.freeze({
      week: 14, topicId: "w14_capstone", worldId: "w14",
      title: "Integrated Sensor Log Project", shortTitle: "Sensor Project",
      prereqs: Object.freeze(["w07_dicts", "w10_scope", "w12_files", "w13_numpy"]),
      skills: Object.freeze(["sensors", "file", "exceptions", "func", "list", "dict"]),
      examWeight: 4, coreSyllabus: true, midterm: false, finalExam: true
    })
  ]);

  const FALLBACK_LEGACY_WORLD_TO_WEEK = Object.freeze({
    w1: 1, w2: 3, w3: 4, w4: 9, w5: 8, w6: 6, w7: 7, w8: 12, w9: 14, w10: 13, w11: 14,
    1: 1, 2: 3, 3: 4, 4: 9, 5: 8, 6: 6, 7: 7, 8: 12, 9: 14, 10: 13, 11: 14
  });

  const SKILL_TO_WEEK = Object.freeze({
    sensors: 14,
    numpy: 13,
    plot: 13,
    file: 12,
    exceptions: 11,
    scope: 10,
    func: 9,
    str: 8,
    dict: 7,
    tuple: 7,
    set: 7,
    list: 6,
    while: 5,
    for: 4,
    loops_control: 4,
    cond: 3,
    types_ops: 2,
    notebooks: 1,
    vars: 1,
    io: 1
  });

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

  const SUBSTANTIVE_FORMATS = new Set(["code", "bug", "decompose"]);
  const RECENT_KEY = "pyquest-recent-v1";
  const MAX_RECENT = 40;

  // Session-only fallback buffer used when localStorage is disabled or in demo mode
  const memoryRecent = new Map();

  // ---------------------------------------------------------------------------
  // 2. Demo Guard & Matrix Lookups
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
    return FALLBACK_WEEKS;
  }

  function getLegacyWorldMap() {
    const m = globalThis.PQC_MATRIX;
    if (m && m.EXISTING_WORLD_TO_WEEK && typeof m.EXISTING_WORLD_TO_WEEK === "object") {
      return m.EXISTING_WORLD_TO_WEEK;
    }
    return FALLBACK_LEGACY_WORLD_TO_WEEK;
  }

  function getWeekMeta(weekOrTopicId) {
    const weeks = getWeeks();
    if (typeof weekOrTopicId === "number") {
      return weeks.find((w) => w.week === weekOrTopicId) || null;
    }
    if (typeof weekOrTopicId === "string") {
      const s = weekOrTopicId.trim();
      const byTopic = weeks.find((w) => w.topicId === s);
      if (byTopic) return byTopic;
      const m = /^w0?(\d+)$/i.exec(s);
      if (m) {
        const num = Number(m[1]);
        return weeks.find((w) => w.week === num) || null;
      }
      const numOnly = /^\d+$/.test(s) ? Number(s) : NaN;
      if (!Number.isNaN(numOnly)) {
        return weeks.find((w) => w.week === numOnly) || null;
      }
    }
    return null;
  }

  function resolveItemDiff(item) {
    if (!item || typeof item !== "object") return 1;
    if (typeof item.diff === "number" && item.diff >= 1 && item.diff <= 4) {
      return Math.round(item.diff);
    }
    if (typeof item.difficulty === "string") {
      const mapped = DIFF_NAME_TO_NUM[item.difficulty.toLowerCase()];
      if (mapped) return mapped;
    }
    return 1;
  }

  function resolveItemDifficulty(item) {
    if (item && typeof item.difficulty === "string") {
      const low = item.difficulty.toLowerCase();
      if (DIFF_NAME_TO_NUM[low]) return low;
    }
    return DIFF_NUM_TO_NAME[resolveItemDiff(item)] || "basic";
  }

  function resolveItemFormat(item) {
    if (!item || typeof item !== "object") return "code";
    const raw = String(item.format || item.kind || item.type || "").toLowerCase();
    const id = String(item.id || "").toLowerCase();

    if (raw === "bugbot" || id.startsWith("bb-")) return "bugbot";
    if (raw === "parsons" || id.startsWith("p-")) return "parsons";
    if (raw === "decompose" || raw === "decomposition" || id.startsWith("dec-")) return "decompose";
    if (raw === "bot" || Array.isArray(item.maps) || id.startsWith("bot-")) return "bot";
    if (raw === "golf" || id.startsWith("golf-")) return "golf";
    if (raw === "professor" || id.startsWith("prof-")) return "professor";
    if (raw === "bug" || id.startsWith("b-") || item.buggy !== undefined) return "bug";
    if (raw === "predict" || raw === "exception") return "predict";
    if (raw === "concept" || raw === "detective" || raw === "pattern" || raw === "explain") return "concept";
    if (raw === "quiz") return item.code ? "predict" : "concept";
    if (raw === "code") return "code";
    if (Array.isArray(item.options) && item.options.length) {
      return item.code ? "predict" : "concept";
    }
    if (item.cognitive === "decomposition" && Array.isArray(item.pool)) return "decompose";
    return "code";
  }

  function resolveItemWeek(item) {
    if (!item || typeof item !== "object") return 1;

    if (typeof item.week === "number" && item.week >= 1 && item.week <= 14) {
      return Math.round(item.week);
    }
    if (typeof item.topicId === "string") {
      const meta = getWeekMeta(item.topicId);
      if (meta) return meta.week;
    }

    const matrixOverrides = globalThis.PQC_MATRIX && globalThis.PQC_MATRIX.LEGACY_ITEM_WEEK_OVERRIDES;
    if (matrixOverrides && item.id && typeof matrixOverrides[item.id] === "number") {
      return matrixOverrides[item.id];
    }

    const id = String(item.id || "").toLowerCase();
    if (id.startsWith("sp-") || id.startsWith("w11-") || id.startsWith("sensor-vault")) return 14;
    if (id.startsWith("w10-")) return 13;

    const idWeekMatch = /(?:^|-)w(0?\d|1[0-4])(?:-|_)/.exec(id);
    if (idWeekMatch) {
      const parsed = Number(idWeekMatch[1]);
      // Distinguish new bank IDs (`dec-w08-`, `q-w05-`, `c-w12-`) from legacy campaign IDs (`w4-global-counter`)
      if (id.startsWith("dec-w") || id.startsWith("p-w") || id.startsWith("q-w") ||
          id.startsWith("b-w") || id.startsWith("c-w") || id.startsWith("bot-w") ||
          id.startsWith("bb-w") || id.startsWith("golf-w") || id.startsWith("prof-w") ||
          id.startsWith("exp-w") || /^w(?:0[1-9]|1[2-4])-/.test(id)) {
        if (parsed >= 1 && parsed <= 14) return parsed;
      }
    }

    const skills = Array.isArray(item.skills) ? item.skills : [];
    const legacyMap = getLegacyWorldMap();

    // Specific legacy overrides where a legacy world spanned multiple official syllabus weeks
    if (id === "w4-global-counter" || skills.includes("scope")) return 10;
    if (id === "w8-safe" || skills.includes("exceptions")) return 11;
    if (skills.includes("sensors")) return 14;
    if (skills.includes("numpy") || skills.includes("plot")) return 13;

    if (typeof item.w === "number" && item.w >= 1) {
      if (item.w === 1 && (skills.includes("types_ops") || id.includes("thermo") || id.includes("simit"))) return 2;
      if (item.w === 3 && skills.includes("while")) return 5;
      if (item.w === 8 && skills.includes("exceptions") && !skills.includes("file")) return 11;
      const mapped = legacyMap["w" + item.w] || legacyMap[item.w];
      if (typeof mapped === "number" && mapped >= 1 && mapped <= 14) return mapped;
    }

    if (typeof item.worldId === "string") {
      const mapped = legacyMap[item.worldId];
      if (typeof mapped === "number" && mapped >= 1 && mapped <= 14) return mapped;
    }

    // Fall back to highest-specificity skill mapping
    for (const sk of skills) {
      if (SKILL_TO_WEEK[sk]) return SKILL_TO_WEEK[sk];
    }

    return 1;
  }

  function resolveItemTopicId(item) {
    if (item && typeof item.topicId === "string") {
      const meta = getWeekMeta(item.topicId);
      if (meta) return meta.topicId;
    }
    const wk = resolveItemWeek(item);
    const meta = getWeekMeta(wk);
    return meta ? meta.topicId : "w01_vars";
  }

  function isCoreSyllabusItem(item) {
    if (!item || typeof item !== "object") return true;
    if (item.coreSyllabus === false || item.bonus === true || item.optional === true) return false;
    const wk = resolveItemWeek(item);
    const meta = getWeekMeta(wk);
    return meta ? meta.coreSyllabus !== false : false;
  }

  // Unified catalog collector across legacy window.PQC + expanded window.PQC_BANKS
  function collectAllItems() {
    const byId = new Map();
    const add = (raw, forcedKind, extra) => {
      if (!raw || typeof raw !== "object" || !raw.id) return;
      const id = String(raw.id);
      const merged = extra ? { ...extra, ...raw } : { ...raw };
      if (forcedKind && !merged.kind) merged.kind = forcedKind;
      if (!merged.format) merged.format = resolveItemFormat(merged);
      if (!merged.week) merged.week = resolveItemWeek(merged);
      if (!merged.topicId) merged.topicId = resolveItemTopicId(merged);
      if (!merged.diff) merged.diff = resolveItemDiff(merged);
      if (!merged.difficulty) merged.difficulty = resolveItemDifficulty(merged);
      if (merged.coreSyllabus === undefined) merged.coreSyllabus = isCoreSyllabusItem(merged);
      // Prefer richer expanded bank metadata if an ID already exists
      if (!byId.has(id) || (raw.week && !byId.get(id).week)) {
        byId.set(id, merged);
      }
    };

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

    const banks = globalThis.PQC_BANKS;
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
    if (isDemoSession()) {
      const obj = {};
      for (const [k, v] of memoryRecent.entries()) obj[k] = v.slice();
      return obj;
    }
    try {
      const raw = globalThis.localStorage ? globalThis.localStorage.getItem(RECENT_KEY) : null;
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      const obj = {};
      for (const [k, v] of memoryRecent.entries()) obj[k] = v.slice();
      return obj;
    }
  }

  function writeRecentStore(store) {
    if (isDemoSession()) {
      memoryRecent.clear();
      for (const [k, v] of Object.entries(store || {})) {
        if (Array.isArray(v)) memoryRecent.set(k, v.slice(-MAX_RECENT));
      }
      return false;
    }
    try {
      if (globalThis.localStorage) {
        globalThis.localStorage.setItem(RECENT_KEY, JSON.stringify(store));
        return true;
      }
    } catch {
      // Fallback to in-memory ring buffer if storage quota exceeded or disabled
    }
    memoryRecent.clear();
    for (const [k, v] of Object.entries(store || {})) {
      if (Array.isArray(v)) memoryRecent.set(k, v.slice(-MAX_RECENT));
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
    if (!bucket) {
      memoryRecent.clear();
      if (!isDemoSession()) {
        try {
          if (globalThis.localStorage) globalThis.localStorage.removeItem(RECENT_KEY);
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
    const rawKind = String(item.kind || "").toLowerCase();
    const rawType = String(item.type || "").toLowerCase();
    if (formatSet.has(norm) || formatSet.has(rawKind) || formatSet.has(rawType)) return true;
    if (formatSet.has("quiz") && (norm === "predict" || norm === "concept")) return true;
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
      // Lightly shuffle oldest half and newest half separately so replay stays fresh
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

    // Score earlier-week items by topic weakness + staleness (rustiness) + unsolved boost
    const scored = earlier.map((item) => {
      const w = resolveItemWeek(item);
      const m = masteryByWeek.get(w);
      const ev = evMap[item.id];
      const solved = !!(doneMap[item.id] || (ev && ev.solvedAt));
      let priority = 0;

      if (m) {
        // Weak or rusty topics float to top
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

      // Group into priority tiers so Fisher-Yates stays genuinely varied within each tier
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

    // First pass: diversify across distinct rusty earlier weeks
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

    // Second pass: fill any remaining requested slots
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

    // 1. Eligible pool (valid id, not excluded)
    const dedup = new Map();
    for (const item of source) {
      if (!item || typeof item !== "object" || !item.id) continue;
      if (excludeSet.has(item.id)) continue;
      if (!dedup.has(item.id)) dedup.set(item.id, item);
    }
    const eligible = Array.from(dedup.values());
    if (!eligible.length) return [];

    // 2. Curriculum filter
    const afterCurriculum = filterByCurriculum(eligible, opts.weeks, opts.topicIds);

    // 3. Format & difficulty filter
    let filtered = afterCurriculum.filter((item) => matchesFormats(item, formatSet) && matchesDifficulties(item, diffSet));
    // Graceful fallback if difficulty filter alone emptied the slice
    if (!filtered.length && diffSet && diffSet.size) {
      filtered = afterCurriculum.filter((item) => matchesFormats(item, formatSet));
    }
    if (!filtered.length) return [];

    const st = opts.state || (globalThis.PQ && PQ.State ? PQ.State.s : null);

    // 4. Optional spaced review slice from earlier weeks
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

    // 5. Mastery prioritization (tiered) + exclude recent (graceful fallback) + Fisher-Yates shuffle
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
      topicId: entry.topicId || prev.topicId || resolveItemTopicId(entry),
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

    // Aggregate per-distinct-item records (strictly deduped by itemId for transfer guarantee!)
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

    // Backward compatibility: include legacy state.done entries not already in state.evidence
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
      // Per-distinct-item accuracy (capped at 1.0 so repeating one solved item 10x cannot game accuracy)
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

    // 6-State Transfer Mastery Classification (Transfer Guarantee strictly enforced!)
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
      // 2+ distinct solved OR single format only
      stateLabel = "Practicing";
      stars = 2;
      readinessScore = Math.min(54, 34 + Math.min(14, distinctSolved * 3) + Math.round(accuracy / 20));
    } else {
      // Attempted, < 2 distinct solved (including repeating the exact same item 10x!)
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
      week: meta.week,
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
    if (overallPct >= 88 && unstartedCount === 0) {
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

    // Build non-shaming ranked recommendations for "What should I study next?"
    const masteryMap = new Map(byWeek.map((w) => [w.topicId, w]));
    const recCandidates = [];

    for (const wk of coreWeeks) {
      const m = masteryMap.get(wk.topicId);
      if (!m || m.state === "Mastered") continue;

      let score = (100 - m.readinessScore) + (Number(wk.examWeight) || 6) * 2;
      let reason = "";
      let suggestedMode = "topic-review";
      let minutes = 8;

      // Boost prerequisites of topics the student is actively working on
      const unlocksActive = coreWeeks.some((other) => {
        const om = masteryMap.get(other.topicId);
        return om && om.attempts > 0 && Array.isArray(other.prereqs) && other.prereqs.includes(wk.topicId);
      });

      if (m.errorTypes.length > 0 && m.accuracy < 75) {
        score += 35;
        reason = "Recent " + m.errorTypes[0] + " signals — a short debugging and tracing set will strengthen this topic.";
        suggestedMode = "bug";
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
        // Prefer earlier unstarted syllabus weeks first so study order feels structured
        score += Math.max(0, 18 - wk.week);
        reason = "Official CP1 syllabus week not yet explored — start with a 5-question guided review.";
        suggestedMode = "topic-review";
        minutes = 5;
      } else if (m.state === "Strong") {
        score -= 20;
        reason = "Nearly mastered — tackle a challenging transfer problem to reach 5 stars.";
        suggestedMode = "code";
        minutes = 8;
      } else {
        reason = "Build steady transfer across prediction, debugging, and coding formats.";
        suggestedMode = "topic-review";
        minutes = 8;
      }

      recCandidates.push(Object.freeze({
        topicId: wk.topicId,
        week: wk.week,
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
      completedWeeksCount: strong.length,
      masteredWeeksCount: byWeek.filter((w) => w.state === "Mastered").length
    });
  }

  // Non-punitive Learning XP: hints NEVER penalize core learning credit!
  function computeLearningXp({
    baseXp,
    diff = 1,
    hintsUsed = 0,
    attempts = 1,
    firstSolve = true,
    independent,
    corrected
  } = {}) {
    const d = Math.max(1, Math.min(4, Math.round(Number(diff) || 1)));
    const base = typeof baseXp === "number" && baseXp > 0
      ? Math.round(baseXp)
      : [30, 50, 75, 100][d - 1];
    const hints = Math.max(0, Math.round(Number(hintsUsed) || 0));
    const tries = Math.max(1, Math.round(Number(attempts) || 1));

    if (firstSolve === false) {
      const reviewXp = Math.max(5, Math.round(base * 0.2));
      return Object.freeze({
        total: reviewXp,
        coreXp: reviewXp,
        independenceBonus: 0,
        correctionBonus: 0,
        repeat: true,
        label: "+" + reviewXp + " XP (practice review)"
      });
    }

    // Core learning credit is ALWAYS 100% — Learning Coach and hints never reduce core XP!
    const coreXp = base;
    const isIndependent = independent !== undefined ? !!independent : hints === 0;
    const independenceBonus = isIndependent
      ? Math.round(base * 0.2)
      : hints === 1
        ? Math.round(base * 0.1)
        : 0;
    const isCorrected = corrected !== undefined ? !!corrected : tries > 1;
    const correctionBonus = isCorrected ? Math.round(base * 0.15) : 0;
    const total = coreXp + independenceBonus + correctionBonus;

    const parts = ["+" + coreXp + " learning"];
    if (independenceBonus > 0) parts.push("+" + independenceBonus + " independent");
    if (correctionBonus > 0) parts.push("+" + correctionBonus + " persistence");

    return Object.freeze({
      total,
      coreXp,
      independenceBonus,
      correctionBonus,
      repeat: false,
      label: "+" + total + " XP (" + parts.join(", ") + ")"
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

    // If topic pool is exhausted, expand to overlapping skills
    if (!candidates.length && curSkills.size) {
      candidates = catalog.filter((item) => {
        if (!item || !item.id || item.id === currentItem.id) return false;
        return Array.isArray(item.skills) && item.skills.some((s) => curSkills.has(s));
      });
    }
    if (!candidates.length) return null;

    // Prefer unsolved, close difficulty (|diff - curDiff| <= 1), and fresh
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

    // If already at top difficulty on this topic, look for a substantive coding/bug/decompose challenge on same topic
    if (!candidates.length) {
      candidates = catalog.filter((item) => {
        if (!item || !item.id || item.id === currentItem.id) return false;
        return resolveItemTopicId(item) === curTopic && SUBSTANTIVE_FORMATS.has(resolveItemFormat(item)) && resolveItemDiff(item) >= curDiff;
      });
    }

    // Or step to a dependent topic in the syllabus
    if (!candidates.length) {
      const nextWeeks = getWeeks().filter((w) => Array.isArray(w.prereqs) && w.prereqs.includes(curTopic));
      const nextTopicIds = new Set(nextWeeks.map((w) => w.topicId));
      if (nextTopicIds.size) {
        candidates = catalog.filter((item) => item && item.id && nextTopicIds.has(resolveItemTopicId(item)) && resolveItemDiff(item) >= Math.min(3, curDiff));
      }
    }
    if (!candidates.length) return null;

    // Prefer immediate step up (curDiff + 1), unsolved, substantive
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

    // 1. Strictly lower difficulty on the same topic
    let candidates = catalog.filter((item) => {
      if (!item || !item.id || item.id === currentItem.id) return false;
      return resolveItemTopicId(item) === curTopic && resolveItemDiff(item) < curDiff;
    });

    // 2. If already basic (diff 1), pull a foundational item from a prerequisite topic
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

    // 3. Fallback: another basic prediction/concept item on same topic
    if (!candidates.length) {
      candidates = catalog.filter((item) => {
        if (!item || !item.id || item.id === currentItem.id) return false;
        const fmt = resolveItemFormat(item);
        return resolveItemTopicId(item) === curTopic && (fmt === "predict" || fmt === "concept");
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
    const playableFormats = new Set(["predict", "concept", "bug", "decompose", "code"]);
    const playable = catalog.filter((item) => item && item.id && playableFormats.has(resolveItemFormat(item)));
    if (!playable.length) return [];

    const isMixedAll = !topicIdOrAll || topicIdOrAll === "all" || topicIdOrAll === "mixed";
    const seedBase = opts.seed !== undefined && opts.seed !== null ? String(opts.seed) : null;

    if (isMixedAll) {
      // Comprehensive randomized mix across all 14 CP1 syllabus weeks
      const coreWeeks = getWeeks().filter((w) => w.coreSyllabus !== false);
      const selected = [];
      const used = new Set();

      // Guarantee coverage across distinct weeks (prioritizing weaker weeks when requested)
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

      // Target format recipe across a mixed final practice run: ~40% quiz, ~20% bug, ~15% decompose, ~25% code
      const formatCycle = ["predict", "bug", "decompose", "code", "concept", "predict", "code", "bug", "predict", "decompose"];
      let cycleIdx = 0;

      // Pass 1: 1 item per week up to targetLen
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

      // Pass 2: fill remaining slots (e.g. 15 or 25 questions) balancing formats & weak weeks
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

    // Topic-specific balanced multi-format practice set (warm-up -> diagnosis -> decompose -> coding transfer)
    const meta = getWeekMeta(topicIdOrAll);
    const tid = meta ? meta.topicId : String(topicIdOrAll);
    const bucket = "practice-" + tid;
    const topicPool = playable.filter((item) => resolveItemTopicId(item) === tid);

    const quotas = targetLen <= 5
      ? [
          { formats: ["predict", "concept"], n: 2 },
          { formats: ["bug"], n: 1 },
          { formats: ["decompose"], n: 1 },
          { formats: ["code"], n: 1 }
        ]
      : targetLen <= 10
        ? [
            { formats: ["predict", "concept"], n: 4 },
            { formats: ["bug"], n: 2 },
            { formats: ["decompose"], n: 2 },
            { formats: ["code"], n: 2 }
          ]
        : [
            { formats: ["predict", "concept"], n: Math.round(targetLen * 0.4) },
            { formats: ["bug"], n: Math.round(targetLen * 0.2) },
            { formats: ["decompose"], n: Math.round(targetLen * 0.15) },
            { formats: ["code"], n: Math.max(2, targetLen - Math.round(targetLen * 0.75)) }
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

    // Fill remaining from same topic across any playable format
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

    // Optional gentle spaced-review top-up if requested length exceeds topic pool size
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

    // Order smoothly from warm-up difficulty to transfer challenge while preserving variety
    const fmtOrder = { concept: 0, predict: 1, decompose: 2, bug: 3, code: 4 };
    selected.sort((a, b) => (fmtOrder[resolveItemFormat(a)] || 0) - (fmtOrder[resolveItemFormat(b)] || 0) || resolveItemDiff(a) - resolveItemDiff(b));
    return selected.slice(0, targetLen);
  }

  // ---------------------------------------------------------------------------
  // 6. Meaningful Achievements Evaluator (8 CP1 Mastery Badges)
  // ---------------------------------------------------------------------------
  function evaluateMeaningfulBadges(state, allItems) {
    const st = state || (globalThis.PQ && PQ.State ? PQ.State.s : {});
    const catalog = Array.isArray(allItems) && allItems.length ? allItems : collectAllItems();
    const readiness = computeReadiness(st, catalog);
    const byTopic = new Map(readiness.byWeek.map((w) => [w.topicId, w]));
    const evMap = (st && st.evidence) || {};
    const doneMap = (st && st.done) || {};
    const itemById = new Map(catalog.map((it) => [it.id, it]));

    const isStrongPlus = (tid) => {
      const m = byTopic.get(tid);
      return !!(m && (m.state === "Strong" || m.state === "Mastered"));
    };

    // Count distinct solved Bug Hunt items & weeks covered
    const bugSolvedIds = new Set();
    const bugWeeks = new Set();
    const decSolvedIds = new Set();
    const decWeeks = new Set();
    const sensorStagesDone = new Set();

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
      if (/^sp-0?[1-9]-/.test(id) || (item && item.sensorStage >= 1 && item.sensorStage <= 9)) {
        const stg = (item && item.sensorStage) || Number((/^sp-0?([1-9])-/.exec(id) || [])[1] || 0);
        if (stg >= 1 && stg <= 9) sensorStagesDone.add(stg);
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

    const w4 = byTopic.get("w04_for") || { distinctSolved: 0, substantiveSolved: 0 };
    const w5 = byTopic.get("w05_while") || { distinctSolved: 0, substantiveSolved: 0 };
    const w9 = byTopic.get("w09_funcs") || { distinctSolved: 0 };
    const w10 = byTopic.get("w10_scope") || { distinctSolved: 0 };
    const w11 = byTopic.get("w11_errors") || { distinctSolved: 0 };
    const w12 = byTopic.get("w12_files") || { distinctSolved: 0 };
    const w13 = byTopic.get("w13_numpy") || { distinctSolved: 0 };
    const w14 = byTopic.get("w14_capstone") || { distinctSolved: 0, state: "Not started" };

    const loopTamerEarned = (isStrongPlus("w04_for") && isStrongPlus("w05_while")) ||
      ((w4.distinctSolved + w5.distinctSolved) >= 6 && (w4.substantiveSolved + w5.substantiveSolved) >= 2);
    const loopTamerProg = Math.min(6, w4.distinctSolved + w5.distinctSolved);

    const bugHunterEarned = bugSolvedIds.size >= 8 && bugWeeks.size >= 3;
    const funcBuilderEarned = isStrongPlus("w09_funcs") && w10.distinctSolved >= 2;

    const dataStrongCount = ["w06_lists", "w07_dicts", "w13_numpy"].filter(isStrongPlus).length;
    const dataExplorerEarned = dataStrongCount >= 2 && w13.distinctSolved >= 2;

    const excHandlerEarned = isStrongPlus("w11_errors") && w12.distinctSolved >= 2;
    const algoArchEarned = decSolvedIds.size >= 6 && decWeeks.size >= 4;
    const sensorEngEarned = sensorStagesDone.size >= 9 || w14.state === "Mastered";
    const finalReadyEarned = (readiness.band === "Strong Final Readiness" || readiness.band === "Exam Ready") &&
      readiness.byWeek.every((w) => w.state !== "Not started");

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

    return Object.freeze([
      mk("loop-tamer", "Loop Tamer", "Master for and while loops across multiple formats (Weeks 4–5).", loopTamerEarned, loopTamerProg, 6, "🔁"),
      mk("bug-hunter-pro", "Bug Hunter", "Diagnose and repair 8+ bugs spanning at least 3 CP1 weeks.", bugHunterEarned, bugSolvedIds.size, 8, "🪲"),
      mk("function-builder", "Function Builder", "Reach Strong mastery in Functions and apply Scope (Weeks 9–10).", funcBuilderEarned, Math.min(4, w9.distinctSolved) + Math.min(2, w10.distinctSolved), 6, "🧩"),
      mk("data-explorer", "Data Explorer", "Build strong transfer across Lists, Dicts/Tuples, and NumPy/Plotting.", dataExplorerEarned, dataStrongCount * 2 + Math.min(2, w13.distinctSolved), 6, "📊"),
      mk("exception-handler", "Exception Handler", "Reach Strong mastery in try/except and handle File I/O safely (Weeks 11–12).", excHandlerEarned, Math.min(4, w11.distinctSolved) + Math.min(2, w12.distinctSolved), 6, "🛡️"),
      mk("algorithm-architect", "Algorithm Architect", "Decompose 6+ algorithms cleanly across at least 4 CP1 weeks.", algoArchEarned, decSolvedIds.size, 6, "📐"),
      mk("sensor-engineer", "Sensor Engineer", "Complete all 9 stages of the Week 14 Guided Sensor Log Project.", sensorEngEarned, sensorStagesDone.size, 9, "🌡️"),
      mk("final-ready", "Final Ready", "Reach Strong Final Readiness across all 14 official CP1 weeks.", finalReadyEarned, readiness.overallPct, 70, "🎓")
    ]);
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
    RECENT_KEY,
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
    computeLearningXp,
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
