// PyQuest Arena — Cross-Course Review Bridge
// Loaded dynamically ONLY after server-verified access via platform-shell.js.
// Handles cross-course prerequisite parsing, skill aliasing, built-weeks filtering,
// cross-course practice suggestions, and tab-scoped return-context state.
(() => {
  "use strict";

  const RETURN_CTX_KEY = "pq_review_return_ctx_v1";
  const RETURN_CTX_MAX_AGE_MS = 12 * 3600 * 1000;
  let memoryReturnCtx = null;

  const QUIZ_TYPES = new Set([
    "quiz",
    "predict",
    "exception",
    "detective",
    "concept",
    "explain",
    "pattern",
    "trace"
  ]);

  const NON_REVIEW_FAMILIES = new Set([
    "checkpoint",
    "boss",
    "boss_defeat",
    "escape",
    "golf",
    "professor",
    "bugbot"
  ]);

  // Built-in skill metadata and natural prerequisite aliases per course
  // Used for reliable resolution even before a target course pack is loaded.
  const COURSE_SKILL_DEFS = Object.freeze({
    cp1: Object.freeze([
      { id: "vars", name: "Variables", week: 1, aliases: ["variables", "variable", "var", "data_types", "types", "vars_types", "variables_types", "basics", "w01", "w01_vars"] },
      { id: "notebooks", name: "Notebooks", week: 1, aliases: ["notebook", "colab", "cells"] },
      { id: "io", name: "Input / Output", week: 1, aliases: ["input_output", "input", "output", "print", "printing", "fstrings", "f_strings", "fstring", "formatting"] },
      { id: "types_ops", name: "Types & Operators", week: 2, aliases: ["operators", "ops", "arithmetic", "expressions", "type_conversion", "casting", "w02", "w02_ops"] },
      { id: "cond", name: "Conditionals", week: 3, aliases: ["conditionals", "conditional", "if", "if_else", "if_elif", "booleans", "boolean", "logic", "branching", "decisions", "w03", "w03_cond"] },
      { id: "for", name: "for Loops", week: 4, aliases: ["for_loops", "for_loop", "loops", "loop", "iteration", "range", "nested_loops", "w04", "w04_for"] },
      { id: "while", name: "while Loops", week: 5, aliases: ["while_loops", "while_loop", "sentinel", "w05", "w05_while"] },
      { id: "loops_control", name: "Loop Control", week: 5, aliases: ["loop_control", "break_continue", "break", "continue"] },
      { id: "list", name: "Lists", week: 6, aliases: ["lists", "list_ops", "list_indexing", "indexing", "slicing", "accumulator", "accumulators", "arrays", "array", "w06", "w06_lists"] },
      { id: "efficiency", name: "Efficiency", week: 6, aliases: ["patterns", "list_patterns"] },
      { id: "dict", name: "Dictionaries", week: 7, aliases: ["dicts", "dictionary", "dictionaries", "hash_map", "maps", "key_value", "w07", "w07_dicts"] },
      { id: "tuple", name: "Tuples", week: 7, aliases: ["tuples", "unpacking"] },
      { id: "str", name: "Strings", week: 8, aliases: ["strings", "string", "string_methods", "text", "w08", "w08_strings"] },
      { id: "func", name: "Functions", week: 9, aliases: ["functions", "function", "def", "parameters", "return", "returns", "w09", "w09_funcs"] },
      { id: "scope", name: "Scope", week: 10, aliases: ["variable_scope", "local_global", "composition", "w10", "w10_scope"] },
      { id: "exceptions", name: "Exceptions", week: 11, aliases: ["exception", "errors", "error_handling", "try_except", "try", "w11", "w11_errors"] },
      { id: "debug", name: "Debugging", week: 11, aliases: ["debugging", "bugs", "tracing"] },
      { id: "file", name: "Files & CSV", week: 12, aliases: ["files", "file_io", "files_exceptions", "files_and_exceptions", "csv", "reading_files", "io_files", "w12", "w12_files"] },
      { id: "numpy", name: "NumPy", week: 13, aliases: ["numpy_arrays", "ndarray", "w13", "w13_numpy"] },
      { id: "plot", name: "Plotting", week: 13, aliases: ["matplotlib", "plots", "charts"] },
      { id: "sensors", name: "Sensor Pipeline", week: 14, aliases: ["sensor_pipeline", "capstone", "w14", "w14_capstone"] }
    ]),
    cp2: Object.freeze([
      { id: "refactor", name: "Refactoring", week: 1, aliases: ["refactoring", "clean_code", "code_smells", "smells", "cp2_w01_refactor"] },
      { id: "config", name: "CONFIG Pattern", week: 1, aliases: ["config_pattern", "constants", "configuration", "magic_numbers"] },
      { id: "adv_funcs", name: "Advanced Functions", week: 2, aliases: ["functions", "function", "func", "advanced_functions", "kwargs", "default_args", "none_sentinel", "mutable_default", "cp2_w02_funcs"] },
      { id: "docstrings", name: "Docstrings", week: 2, aliases: ["docstring", "documentation"] },
      { id: "decomposition", name: "Decomposition", week: 3, aliases: ["decompose", "modular", "modularity", "pipeline", "pipelines", "cp2_w03_decomp", "cp2_w03_modular"] },
      { id: "contracts", name: "I/O Contracts", week: 3, aliases: ["io_contracts", "interfaces", "signatures"] },
      { id: "dict_pipeline", name: "Dict Pipelines", week: 4, aliases: ["dicts", "dict", "dictionaries", "dictionary", "counters", "histograms", "lookup", "lookup_table", "cp2_w04_dicts"] },
      { id: "csv_json", name: "CSV & JSON", week: 5, aliases: ["files", "file", "file_io", "csv", "json", "cp2_w05_files", "cp2_w05_csv_json"] },
      { id: "data_clean", name: "Data Cleaning", week: 6, aliases: ["cleaning", "outliers", "validation", "cp2_w06_clean"] },
      { id: "numpy_vec", name: "NumPy Vectorization", week: 7, aliases: ["numpy", "vectorization", "cp2_w07_numpy"] },
      { id: "matplotlib", name: "Matplotlib Output", week: 8, aliases: ["plotting", "plots", "charts", "cp2_w08_plot"] },
      { id: "assert_test", name: "Assert Testing", week: 9, aliases: ["testing", "tests", "assert", "asserts", "write_tests", "unit_tests", "cp2_w09_test"] },
      { id: "profiling", name: "Timing & Profiling", week: 10, aliases: ["timing", "benchmark", "perf_counter", "cp2_w10_profile"] },
      { id: "modules", name: "Modules & Imports", week: 11, aliases: ["imports", "packages", "cp2_w11_modules"] },
      { id: "sensor_pipeline", name: "Sensor Log Pipeline", week: 12, aliases: ["capstone", "pipeline_project", "cp2_w12_project"] }
    ]),
    dsa: Object.freeze([
      { id: "big_o", name: "Big-O Growth", week: 1, aliases: ["bigo", "complexity", "growth"] },
      { id: "benchmark", name: "Benchmarking", week: 1, aliases: ["timing", "perf_counter", "count_ops"] },
      { id: "classes_primer", name: "Python Classes", week: 2, aliases: ["classes", "oop", "class", "self", "self_missing", "init", "__init__", "methods", "attributes", "python_classes"] },
      { id: "dynamic_array", name: "Growable Arrays", week: 2, aliases: ["dynamic_arrays", "arrays"] },
      { id: "linked_list", name: "Linked Lists", week: 3, aliases: ["linked_lists", "pointers", "nodes"] },
      { id: "stack_queue", name: "Stacks & Queues", week: 4, aliases: ["stacks", "queues", "deque"] },
      { id: "ring_buffer", name: "Ring Buffers", week: 4, aliases: ["ring_buffers", "circular_buffer"] },
      { id: "recursion", name: "Recursion", week: 5, aliases: ["recursive"] },
      { id: "binary_search", name: "Binary Search", week: 6, aliases: ["bsearch"] },
      { id: "sorting", name: "Sorting", week: 7, aliases: ["sort"] },
      { id: "hashing", name: "Hash Tables", week: 8, aliases: ["hash_table", "hash_tables", "hash"] },
      { id: "heap_pq", name: "Heaps & PQ", week: 9, aliases: ["heap", "heaps", "priority_queue"] },
      { id: "trees", name: "Trees & Traversals", week: 10, aliases: ["tree", "traversals"] },
      { id: "bst", name: "Binary Search Trees", week: 11, aliases: ["binary_search_tree"] },
      { id: "graphs", name: "Graphs (BFS/DFS)", week: 12, aliases: ["graph", "bfs", "dfs"] },
      { id: "grid_bfs", name: "Grid BFS", week: 13, aliases: ["grid", "shortest_path"] }
    ])
  });

  // Precomputed fast lookup indices per course
  const SKILL_INDEX_BY_COURSE = Object.create(null);
  const ALIAS_INDEX_BY_COURSE = Object.create(null);
  for (const [cid, list] of Object.entries(COURSE_SKILL_DEFS)) {
    const byId = Object.create(null);
    const byAlias = Object.create(null);
    for (const def of list) {
      byId[def.id] = def;
      byAlias[normalizeToken(def.id)] = def;
      byAlias[normalizeToken(def.name)] = def;
      for (const alias of def.aliases || []) {
        byAlias[normalizeToken(alias)] = def;
      }
    }
    SKILL_INDEX_BY_COURSE[cid] = byId;
    ALIAS_INDEX_BY_COURSE[cid] = byAlias;
  }

  // Track packs we already kicked off lazy-loading for so we never spam loads
  const lazyRequestedPacks = new Set();

  function normalizeCourseId(raw) {
    if (!raw) return null;
    const clean = String(raw).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    return clean || null;
  }

  function normalizeToken(raw) {
    if (raw == null) return "";
    return String(raw)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
  }

  function humanizeSkill(raw) {
    const clean = String(raw || "")
      .trim()
      .replace(/^[a-z0-9_-]+:/i, "")
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) return "Prerequisite skill";
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }

  function getCourseMetaSafe(courseId) {
    const cid = normalizeCourseId(courseId);
    if (!cid) return { course_id: "", shortTitle: "", title: "" };
    if (globalThis.PQPlatform && typeof PQPlatform.getCourseMeta === "function") {
      const m = PQPlatform.getCourseMeta(cid);
      if (m) return m;
    }
    if (globalThis.PQCourseRegistry && typeof PQCourseRegistry.get === "function") {
      const r = PQCourseRegistry.get(cid);
      if (r) return r;
    }
    return { course_id: cid, course_key: cid.toUpperCase(), shortTitle: cid.toUpperCase(), title: cid.toUpperCase() };
  }

  function getRegisteredPack(courseId, ctx) {
    const cid = normalizeCourseId(courseId);
    if (!cid) return null;
    if (ctx && ctx.reviewPacks && ctx.reviewPacks[cid]) return ctx.reviewPacks[cid];
    if (ctx && ctx.pack && normalizeCourseId(ctx.pack.course_id) === cid) return ctx.pack;
    if (globalThis.PQPlatform && typeof PQPlatform.getPack === "function") {
      const p = PQPlatform.getPack(cid);
      if (p) return p;
    }
    if (globalThis.PQCoursePacks && PQCoursePacks[cid]) return PQCoursePacks[cid];
    return null;
  }

  function triggerLazyPackLoad(courseId) {
    const cid = normalizeCourseId(courseId);
    if (!cid || lazyRequestedPacks.has(cid)) return;
    if (getRegisteredPack(cid)) return;
    if (!globalThis.PQPlatform || typeof PQPlatform.ensurePackLoaded !== "function") return;
    lazyRequestedPacks.add(cid);
    PQPlatform.ensurePackLoaded(cid).catch(() => {
      lazyRequestedPacks.delete(cid);
    });
  }

  // ---------------------------------------------------------------------------
  // 1. Skill Resolution & Cross-Course Prerequisite Parsing
  // ---------------------------------------------------------------------------

  function resolveSkillInCourse(courseId, rawSkill, packOverride) {
    const cid = normalizeCourseId(courseId);
    if (!cid) return null;
    const rawStr = String(rawSkill || "").trim();
    const tok = normalizeToken(rawStr);
    if (!tok) return null;

    const pack = packOverride || getRegisteredPack(cid);

    // 1. Check loaded pack skills (exact ID or normalized name)
    const packSkills = (pack && Array.isArray(pack.skills) && pack.skills)
      || (pack && pack.matrix && Array.isArray(pack.matrix.SKILLS) && pack.matrix.SKILLS)
      || [];
    for (const sk of packSkills) {
      if (!sk || !sk.id) continue;
      if (normalizeToken(sk.id) === tok || normalizeToken(sk.name) === tok) {
        return {
          courseId: cid,
          rawSkill: rawStr,
          skillId: String(sk.id),
          skillLabel: String(sk.name || humanizeSkill(sk.id)),
          week: Number(sk.week) || null
        };
      }
    }

    // 2. Check loaded pack weeks (e.g., "w06_lists" or week shortTitle)
    const packWeeks = (pack && Array.isArray(pack.weeks) && pack.weeks)
      || (pack && pack.matrix && Array.isArray(pack.matrix.WEEKS) && pack.matrix.WEEKS)
      || [];
    for (const w of packWeeks) {
      if (!w) continue;
      if (normalizeToken(w.topicId) === tok || normalizeToken(w.shortTitle) === tok) {
        const primarySkill = (Array.isArray(w.skills) && w.skills[0]) ? String(w.skills[0]) : null;
        if (primarySkill) {
          const skMeta = packSkills.find((s) => s && s.id === primarySkill);
          return {
            courseId: cid,
            rawSkill: rawStr,
            skillId: primarySkill,
            skillLabel: (skMeta && skMeta.name) || getSkillLabel(cid, primarySkill),
            week: Number(w.week || w.n) || null
          };
        }
      }
    }

    // 3. Built-in alias & skill index for the course
    const aliasMap = ALIAS_INDEX_BY_COURSE[cid];
    if (aliasMap && aliasMap[tok]) {
      const def = aliasMap[tok];
      return {
        courseId: cid,
        rawSkill: rawStr,
        skillId: def.id,
        skillLabel: def.name,
        week: def.week || null
      };
    }

    // 4. Clean fallback keeping normalized skill token
    return {
      courseId: cid,
      rawSkill: rawStr,
      skillId: tok,
      skillLabel: humanizeSkill(rawStr),
      week: null
    };
  }

  function hasKnownSkillInCourse(courseId, rawSkill, packOverride) {
    const cid = normalizeCourseId(courseId);
    const tok = normalizeToken(rawSkill);
    if (!cid || !tok) return false;
    const pack = packOverride || getRegisteredPack(cid);
    const packSkills = (pack && Array.isArray(pack.skills) && pack.skills)
      || (pack && pack.matrix && Array.isArray(pack.matrix.SKILLS) && pack.matrix.SKILLS)
      || [];
    for (const sk of packSkills) {
      if (sk && (normalizeToken(sk.id) === tok || normalizeToken(sk.name) === tok)) return true;
    }
    const aliasMap = ALIAS_INDEX_BY_COURSE[cid];
    return Boolean(aliasMap && aliasMap[tok]);
  }

  function getSkillLabel(courseIdOrCombined, skillIdMaybe) {
    let cid = normalizeCourseId(courseIdOrCombined);
    let rawSkill = skillIdMaybe;
    if (skillIdMaybe === undefined && typeof courseIdOrCombined === "string") {
      if (courseIdOrCombined.includes(":")) {
        const idx = courseIdOrCombined.indexOf(":");
        cid = normalizeCourseId(courseIdOrCombined.slice(0, idx));
        rawSkill = courseIdOrCombined.slice(idx + 1);
      } else {
        cid = null;
        rawSkill = courseIdOrCombined;
      }
    }
    if (typeof rawSkill === "string" && rawSkill.includes(":")) {
      const idx = rawSkill.indexOf(":");
      cid = normalizeCourseId(rawSkill.slice(0, idx)) || cid;
      rawSkill = rawSkill.slice(idx + 1);
    }
    const tok = normalizeToken(rawSkill);
    if (!tok) return "Skill";

    if (cid && hasKnownSkillInCourse(cid, rawSkill)) {
      const resolved = resolveSkillInCourse(cid, rawSkill);
      if (resolved && resolved.skillLabel) return resolved.skillLabel;
    }
    // Search across all known courses if courseId omitted or skill came from another pack
    for (const candidateCid of Object.keys(COURSE_SKILL_DEFS)) {
      if (hasKnownSkillInCourse(candidateCid, rawSkill)) {
        const resolved = resolveSkillInCourse(candidateCid, rawSkill);
        if (resolved && resolved.skillLabel) return resolved.skillLabel;
      }
    }
    return humanizeSkill(rawSkill);
  }

  function parsePrerequisite(raw, opts = {}) {
    if (!raw) return null;

    // Object format: { course_id: "cp1", skill: "lists" }
    if (typeof raw === "object" && !Array.isArray(raw)) {
      const cid = normalizeCourseId(raw.course_id || raw.courseId || raw.course || opts.defaultCourseId);
      const rawSkill = raw.skill || raw.skill_id || raw.skillId || raw.topic || raw.topicId || raw.id || "";
      if (!cid || !String(rawSkill).trim()) return null;
      const resolved = resolveSkillInCourse(cid, rawSkill, opts.pack);
      if (!resolved) return null;
      if (raw.label || raw.name) {
        resolved.skillLabel = String(raw.label || raw.name);
      }
      return resolved;
    }

    if (typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;

    // String format with explicit course prefix: "cp1:lists", "cp1:for_loops", "cp2:functions"
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx > 0) {
      const cid = normalizeCourseId(trimmed.slice(0, colonIdx));
      const rawSkill = trimmed.slice(colonIdx + 1).trim();
      if (!cid || !rawSkill) return null;
      return resolveSkillInCourse(cid, rawSkill, opts.pack);
    }

    // Bare skill string (for diagnostic weak skills or explicit defaultCourseId)
    if (opts.defaultCourseId) {
      const cid = normalizeCourseId(opts.defaultCourseId);
      if (!cid) return null;
      return resolveSkillInCourse(cid, trimmed, opts.pack);
    }

    if (opts.allowBare && Array.isArray(opts.targetCourseIds)) {
      for (const tCid of opts.targetCourseIds) {
        const cid = normalizeCourseId(tCid);
        if (!cid) continue;
        const pack = (opts.reviewPacks && opts.reviewPacks[cid]) || getRegisteredPack(cid);
        if (hasKnownSkillInCourse(cid, trimmed, pack)) {
          return resolveSkillInCourse(cid, trimmed, pack);
        }
      }
    }

    return null;
  }

  function extractCrossCoursePrerequisites(item, activeCourseId, opts = {}) {
    if (!item || typeof item !== "object") return [];
    const activeCid = normalizeCourseId(activeCourseId);
    const rawList = [];
    if (Array.isArray(item.prerequisites)) rawList.push(...item.prerequisites);
    if (Array.isArray(item.prereqs)) rawList.push(...item.prereqs);
    if (Array.isArray(item.review_prerequisites)) rawList.push(...item.review_prerequisites);

    const out = [];
    const seen = new Set();
    for (const entry of rawList) {
      const parsed = parsePrerequisite(entry, { allowBare: false });
      if (!parsed || !parsed.courseId) continue;
      if (activeCid && parsed.courseId === activeCid) continue;
      const key = parsed.courseId + ":" + parsed.skillId;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(parsed);
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // 2. Built-Weeks-Only Helper
  // ---------------------------------------------------------------------------

  function resolveItemWeekInPack(item, pack) {
    if (!item || typeof item !== "object") return 0;
    if (typeof item.week === "number" && item.week >= 1) return Math.round(item.week);
    if (typeof item.w === "number" && item.w >= 1) return Math.round(item.w);
    if (pack && pack.matrix && typeof pack.matrix.resolveItemWeek === "function") {
      try {
        const wk = Number(pack.matrix.resolveItemWeek(item));
        if (Number.isFinite(wk) && wk >= 1) return Math.round(wk);
      } catch {}
    }
    return 0;
  }

  function getBuiltWeeksSummary(pack, catalogOverride) {
    const pk = pack || (globalThis.PQPlatform && typeof PQPlatform.getActivePack === "function" ? PQPlatform.getActivePack() : null);
    const activeCid = globalThis.PQPlatform && typeof PQPlatform.getActiveCourseId === "function"
      ? normalizeCourseId(PQPlatform.getActiveCourseId())
      : null;
    const pkCid = pk ? normalizeCourseId(pk.course_id) : null;
    const cat = catalogOverride || ((pkCid && activeCid && pkCid === activeCid && globalThis.PQC) ? globalThis.PQC : null);

    const rawWeeks = (pk && Array.isArray(pk.weeks) && pk.weeks.length)
      ? pk.weeks
      : (cat && Array.isArray(cat.worlds) && cat.worlds.length)
        ? cat.worlds
        : (pk && pk.matrix && Array.isArray(pk.matrix.WEEKS) && pk.matrix.WEEKS.length)
          ? pk.matrix.WEEKS
          : [];

    const itemCountByWeek = new Map();
    const bump = (wk, n = 1) => {
      const wNum = Math.round(Number(wk) || 0);
      if (wNum < 1) return;
      itemCountByWeek.set(wNum, (itemCountByWeek.get(wNum) || 0) + n);
    };

    // Count items declared on pack.items (excluding explicit checkpoint-only entries when checking practice)
    if (pk && Array.isArray(pk.items)) {
      const seenItemIds = new Set();
      for (const it of pk.items) {
        if (!it || !it.id || seenItemIds.has(it.id)) continue;
        seenItemIds.add(it.id);
        const wk = resolveItemWeekInPack(it, pk);
        if (wk >= 1) bump(wk, 1);
      }
    }

    // Count missions directly on pack.weeks
    for (const w of rawWeeks) {
      const wk = Math.round(Number(w && (w.week || w.n)) || 0);
      if (wk < 1) continue;
      const msCount = Array.isArray(w.missions) ? w.missions.length : 0;
      if (msCount > 0 && (itemCountByWeek.get(wk) || 0) < msCount) {
        itemCountByWeek.set(wk, msCount);
      }
    }

    // Also include active hydrated catalog items if inspecting the active course
    if (cat) {
      if (typeof cat.getWeekCatalog === "function") {
        for (const w of rawWeeks) {
          const wk = Math.round(Number(w && (w.week || w.n)) || 0);
          if (wk < 1) continue;
          try {
            const wc = cat.getWeekCatalog(wk);
            const wcCount = (wc && Array.isArray(wc.all) ? wc.all.length : 0)
              + (wc && Array.isArray(wc.campaign) ? wc.campaign.length : 0);
            if (wcCount > (itemCountByWeek.get(wk) || 0)) {
              itemCountByWeek.set(wk, wcCount);
            }
          } catch {}
        }
      }
      if (Array.isArray(cat.worlds)) {
        for (const w of cat.worlds) {
          const wk = Math.round(Number(w && (w.n || w.week)) || 0);
          const msCount = Array.isArray(w && w.missions) ? w.missions.length : 0;
          if (wk >= 1 && msCount > (itemCountByWeek.get(wk) || 0)) {
            itemCountByWeek.set(wk, msCount);
          }
        }
      }
    }

    const builtWeeks = [];
    for (const w of rawWeeks) {
      const wk = Math.round(Number(w && (w.week || w.n)) || 0);
      if (wk < 1) continue;
      const count = itemCountByWeek.get(wk) || 0;
      if (count >= 1) {
        builtWeeks.push({
          ...w,
          week: wk,
          n: wk,
          itemCount: count
        });
      }
    }
    builtWeeks.sort((a, b) => a.week - b.week);

    const totalCount = rawWeeks.length;
    const builtWeekNums = builtWeeks.map((w) => w.week);
    return {
      builtWeeks,
      builtWeekNums,
      builtCount: builtWeeks.length,
      totalCount,
      hasUnbuiltWeeks: totalCount > builtWeeks.length
    };
  }

  function getBuiltWeeks(pack, catalogOverride) {
    return getBuiltWeeksSummary(pack, catalogOverride).builtWeeks;
  }

  // ---------------------------------------------------------------------------
  // 3. Tab-Scoped Return-Context Session State (sessionStorage)
  // ---------------------------------------------------------------------------

  function readStorageSafe(key) {
    try {
      return globalThis.sessionStorage ? globalThis.sessionStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  function writeStorageSafe(key, val) {
    try {
      if (globalThis.sessionStorage) globalThis.sessionStorage.setItem(key, val);
    } catch {}
  }

  function removeStorageSafe(key) {
    try {
      if (globalThis.sessionStorage) globalThis.sessionStorage.removeItem(key);
    } catch {}
  }

  function setReturnContext(ctx) {
    if (!ctx || typeof ctx !== "object") {
      clearReturnContext();
      return null;
    }
    const fromCourseId = normalizeCourseId(ctx.fromCourseId);
    const reviewCourseId = normalizeCourseId(ctx.reviewCourseId);
    if (!fromCourseId || !reviewCourseId || fromCourseId === reviewCourseId) {
      return null;
    }
    const fromMeta = getCourseMetaSafe(fromCourseId);
    const revMeta = getCourseMetaSafe(reviewCourseId);
    const rawHash = ctx.fromHash ? String(ctx.fromHash).trim() : "#home";
    const fromHash = rawHash.startsWith("#") ? rawHash : ("#" + rawHash);
    const skillId = ctx.skillId ? String(ctx.skillId).trim() : null;
    const skillLabel = ctx.skillLabel
      ? String(ctx.skillLabel).trim()
      : (skillId ? getSkillLabel(reviewCourseId, skillId) : "Prerequisite skill");

    const record = {
      fromCourseId,
      fromCourseShortTitle: ctx.fromCourseShortTitle || fromMeta.shortTitle || fromCourseId.toUpperCase(),
      fromCourseTitle: ctx.fromCourseTitle || fromMeta.title || fromCourseId.toUpperCase(),
      fromClassId: ctx.fromClassId ? String(ctx.fromClassId) : null,
      fromItemId: ctx.fromItemId ? String(ctx.fromItemId) : null,
      fromItemTitle: ctx.fromItemTitle ? String(ctx.fromItemTitle) : null,
      fromHash,
      reviewCourseId,
      reviewCourseShortTitle: ctx.reviewCourseShortTitle || revMeta.shortTitle || reviewCourseId.toUpperCase(),
      reviewItemId: ctx.reviewItemId ? String(ctx.reviewItemId) : null,
      skillId,
      skillLabel,
      createdAt: Date.now()
    };
    memoryReturnCtx = record;
    writeStorageSafe(RETURN_CTX_KEY, JSON.stringify(record));
    return record;
  }

  function getReturnContext(filterReviewCourseId) {
    let parsed = null;
    const raw = readStorageSafe(RETURN_CTX_KEY);
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = null;
      }
    }
    if (!parsed) parsed = memoryReturnCtx;
    if (!parsed || typeof parsed !== "object" || !parsed.fromCourseId || !parsed.reviewCourseId) {
      return null;
    }
    if (parsed.createdAt && (Date.now() - Number(parsed.createdAt)) > RETURN_CTX_MAX_AGE_MS) {
      clearReturnContext();
      return null;
    }
    const filterCid = normalizeCourseId(filterReviewCourseId);
    if (filterCid && normalizeCourseId(parsed.reviewCourseId) !== filterCid) {
      return null;
    }
    return { ...parsed };
  }

  function clearReturnContext() {
    memoryReturnCtx = null;
    removeStorageSafe(RETURN_CTX_KEY);
  }

  // ---------------------------------------------------------------------------
  // 4. Concrete Practice Item Lookup in a Granted Review Pack
  // ---------------------------------------------------------------------------

  function readLocalReviewDoneSet(reviewCourseId) {
    const doneSet = new Set();
    const cid = normalizeCourseId(reviewCourseId);
    if (!cid) return doneSet;
    const key = (globalThis.PQPlatform && typeof PQPlatform.storageKey === "function")
      ? PQPlatform.storageKey("state", cid)
      : ("pyquest-platform-state-v1:" + cid);
    try {
      const raw = globalThis.localStorage ? globalThis.localStorage.getItem(key) : null;
      if (!raw) return doneSet;
      const st = JSON.parse(raw);
      if (st && st.done && typeof st.done === "object") {
        for (const k of Object.keys(st.done)) {
          if (st.done[k]) doneSet.add(k);
        }
      }
      if (st && st.evidence && typeof st.evidence === "object") {
        for (const [k, ev] of Object.entries(st.evidence)) {
          if (ev && ev.solvedAt) doneSet.add(k);
        }
      }
    } catch {}
    return doneSet;
  }

  function routeForPackItem(item, pack) {
    if (!item || typeof item !== "object" || !item.id) return "home";
    const id = String(item.id);
    const part = String(item.part || "").toLowerCase();
    // Check if this item is a direct campaign mission in pack.weeks
    if (pack && Array.isArray(pack.weeks)) {
      for (const w of pack.weeks) {
        if (!w || !Array.isArray(w.missions)) continue;
        const m = w.missions.find((x) => x && (x.id === id || x.item === id || x.bug === id || x.decompose === id || x.level === id));
        if (m && m.id) return "mission-" + m.id;
      }
    }
    if (part === "campaign") return "mission-" + id;
    const fam = String(item.activity_family || item.family || "").toLowerCase();
    const actType = String(item.activity_type || item.kind || item.type || "code").toLowerCase();
    if (fam === "decompose" || actType === "decompose") return "play-dec-" + id;
    if (fam === "bug" || actType === "bug") return "play-bug-" + id;
    if (fam === "parsons" || actType === "parsons") return "play-parsons-" + id;
    if (fam === "write_tests" || actType === "write_tests") return "play-write-tests-" + id;
    if (fam === "refactor" || actType === "refactor") return "play-refactor-" + id;
    if (fam === "build_structure" || actType === "build_structure") return "play-build-" + id;
    if (fam === "trace_structure" || actType === "trace_structure") return "play-trace-" + id;
    if (fam === "measure_ops" || actType === "measure_ops") return "play-measure-" + id;
    if (fam === "codebots" || actType === "bot") return "play-" + id;
    if (fam === "quiz" || fam === "explain" || QUIZ_TYPES.has(actType)) return "play-quiz-" + id;
    return "play-code-" + id;
  }

  function itemDisplayTitle(item) {
    if (!item || typeof item !== "object") return "Practice activity";
    if (item.title) return String(item.title);
    if (item.name) return String(item.name);
    if (item.q) {
      const q = String(item.q).replace(/\s+/g, " ").trim();
      return q.length > 72 ? q.slice(0, 71) + "…" : q;
    }
    return String(item.id || "Practice activity");
  }

  function findReviewItemsForSkill(reviewCourseId, skillId, opts = {}) {
    const cid = normalizeCourseId(reviewCourseId);
    if (!cid) return [];
    const pack = opts.pack || getRegisteredPack(cid, opts);
    if (!pack) {
      if (opts.lazyLoad !== false) triggerLazyPackLoad(cid);
      return [];
    }
    const builtSummary = getBuiltWeeksSummary(pack);
    if (builtSummary.builtCount === 0) return [];

    const resolved = resolveSkillInCourse(cid, skillId, pack);
    const targetSkillId = resolved ? resolved.skillId : normalizeToken(skillId);
    const targetWeek = resolved ? resolved.week : null;
    const doneSet = opts.reviewDoneSet || readLocalReviewDoneSet(cid);

    const rawItems = Array.isArray(pack.items) ? pack.items : [];
    const candidates = [];
    const seen = new Set();

    const consider = (it, weekFallback) => {
      if (!it || typeof it !== "object" || !it.id || seen.has(it.id)) return;
      const part = String(it.part || "").toLowerCase();
      const fam = String(it.activity_family || it.family || "").toLowerCase();
      const actType = String(it.activity_type || it.kind || it.type || "code").toLowerCase();
      if (part === "checkpoint" || part === "exam" || it.isCheckpoint === true) return;
      if (NON_REVIEW_FAMILIES.has(fam) || NON_REVIEW_FAMILIES.has(actType)) return;
      seen.add(it.id);

      const itemSkills = Array.isArray(it.skills) ? it.skills.map((s) => {
        const rs = resolveSkillInCourse(cid, s, pack);
        return rs ? rs.skillId : normalizeToken(s);
      }) : [];
      const wk = resolveItemWeekInPack(it, pack) || weekFallback || 0;
      const directSkillMatch = Boolean(
        (targetSkillId && itemSkills.includes(targetSkillId)) ||
        (cid === "cp2" && (targetSkillId === "assert_test" || targetSkillId === "write_tests") && actType === "write_tests")
      );
      const weekMatch = Boolean(targetWeek && wk === targetWeek);
      if (!directSkillMatch && !weekMatch) return;

      const diff = Math.max(1, Math.min(4, Math.round(Number(it.diff || it.difficulty) || 1)));
      const solved = doneSet.has(it.id);
      const isCoreOrPractice = part === "campaign" || part === "core" || part === "practice";
      const isDirectPracticeType = actType === "code" || actType === "bug" || actType === "parsons" || actType === "write_tests" || actType === "refactor" || actType === "build_structure" || actType === "trace_structure" || actType === "measure_ops" || QUIZ_TYPES.has(actType);

      let score = 0;
      if (!solved) score += 100;
      if (directSkillMatch) score += 40;
      if (isCoreOrPractice) score += 20;
      if (isDirectPracticeType) score += 15;
      score += Math.max(0, 12 - diff * 3); // Prefer basic/intermediate (diff 1-2) for quick review

      candidates.push({
        item: it,
        itemId: String(it.id),
        title: itemDisplayTitle(it),
        week: wk || targetWeek || 1,
        route: routeForPackItem(it, pack),
        solved,
        score
      });
    };

    for (const it of rawItems) consider(it, 0);
    if (!candidates.length && Array.isArray(pack.weeks)) {
      for (const w of pack.weeks) {
        const wk = Math.round(Number(w && (w.week || w.n)) || 0);
        for (const m of (w && Array.isArray(w.missions) ? w.missions : [])) {
          consider(m, wk);
        }
      }
    }

    candidates.sort((a, b) => b.score - a.score || a.week - b.week || a.title.localeCompare(b.title));
    const limit = Math.max(1, Number(opts.limit) || 3);
    return candidates.slice(0, limit);
  }

  function findClassesPrimerItems(opts = {}) {
    const pack = opts.pack || getRegisteredPack("dsa", opts) || (globalThis.PQPlatform && typeof PQPlatform.getActivePack === "function" ? PQPlatform.getActivePack() : null);
    if (!pack || normalizeCourseId(pack.course_id) !== "dsa") return [];
    const doneSet = opts.doneSet || readLocalReviewDoneSet("dsa");
    const rawItems = Array.isArray(pack.items) ? pack.items : [];
    const matches = [];
    const seen = new Set();

    for (const it of rawItems) {
      if (!it || typeof it !== "object" || !it.id || seen.has(it.id)) continue;
      const part = String(it.part || "").toLowerCase();
      if (part === "checkpoint" || part === "exam" || it.isCheckpoint === true) continue;
      const skills = Array.isArray(it.skills) ? it.skills.map((s) => normalizeToken(s)) : [];
      const wk = resolveItemWeekInPack(it, pack);
      const isPrimer = skills.includes("classes_primer") && (wk === 0 || wk <= 2);
      if (!isPrimer) continue;
      seen.add(it.id);
      const solved = doneSet.has(it.id);
      const diff = Math.max(1, Math.min(4, Math.round(Number(it.diff || it.difficulty) || 1)));
      const score = (solved ? 0 : 100) + (part === "core" ? 30 : (part === "practice" ? 20 : 10)) + (12 - diff * 3);
      matches.push({
        item: it,
        itemId: String(it.id),
        title: itemDisplayTitle(it),
        week: wk || 1,
        route: routeForPackItem(it, pack),
        solved,
        skillId: "classes_primer",
        skillLabel: "Python Classes",
        score
      });
    }

    matches.sort((a, b) => b.score - a.score || a.week - b.week || a.title.localeCompare(b.title));
    const limit = Math.max(1, Number(opts.limit) || 3);
    return matches.slice(0, limit);
  }

  function buildClassesPrimerSuggestions(ctx = {}) {
    const activeCid = resolveActiveCourseId(ctx);
    if (activeCid !== "dsa") return [];
    const state = ctx.state || (globalThis.PQ && PQ.State && PQ.State.s) || {};
    const misObj = (state && state.misconceptions && typeof state.misconceptions === "object") ? state.misconceptions : {};
    const selfMis = misObj.self_missing;
    const hasSelfIssue = typeof selfMis === "number" ? selfMis > 0 : Boolean(selfMis && Number(selfMis.count) > 0);
    const stateSkills = (state && state.skills && typeof state.skills === "object") ? state.skills : {};
    const cpRec = stateSkills.classes_primer;
    const weakPrimer = typeof cpRec === "number"
      ? (cpRec > 0 && cpRec < 70)
      : Boolean(cpRec && Number(cpRec.n) > 0 && Number(cpRec.m) < 0.7);
    if (!hasSelfIssue && !weakPrimer && ctx.force !== true) return [];

    return findClassesPrimerItems({ pack: ctx.pack, limit: ctx.limit || 2 }).map((m) => ({
      ...m,
      courseId: "dsa",
      triggerSource: hasSelfIssue ? "self_missing" : "weak_skill",
      reason: hasSelfIssue
        ? "Review Python Classes (`self` and `__init__`) before retrying class methods"
        : "Strengthen Python Classes foundations in Weeks 1–2"
    }));
  }

  // ---------------------------------------------------------------------------
  // 5. Cross-Course Review Suggestion Engine
  // ---------------------------------------------------------------------------

  function getGrantedReviewCourseIds(ctx) {
    if (ctx && Array.isArray(ctx.reviewCourses)) {
      const out = [];
      const seen = new Set();
      for (const rc of ctx.reviewCourses) {
        const cid = normalizeCourseId(typeof rc === "string" ? rc : (rc && (rc.course_id || rc.course_key)));
        if (cid && !seen.has(cid)) {
          seen.add(cid);
          out.push(cid);
        }
      }
      return out;
    }
    if (globalThis.PQCloud && typeof PQCloud.getReviewCourses === "function") {
      return PQCloud.getReviewCourses()
        .map((rc) => normalizeCourseId(rc && (rc.course_id || rc.course_key)))
        .filter(Boolean);
    }
    return [];
  }

  function resolveActiveCourseId(ctx) {
    if (ctx && ctx.courseId) return normalizeCourseId(ctx.courseId);
    if (ctx && ctx.pack && ctx.pack.course_id) return normalizeCourseId(ctx.pack.course_id);
    if (globalThis.PQPlatform && typeof PQPlatform.getActiveCourseId === "function") {
      const cid = PQPlatform.getActiveCourseId();
      if (cid) return normalizeCourseId(cid);
    }
    if (globalThis.PQCloud && typeof PQCloud.getActiveCourseId === "function") {
      const cid = PQCloud.getActiveCourseId();
      if (cid) return normalizeCourseId(cid);
    }
    return null;
  }

  function resolveActiveItems(ctx) {
    if (ctx && Array.isArray(ctx.items)) return ctx.items;
    const out = [];
    const seen = new Set();
    const push = (it) => {
      if (!it || typeof it !== "object" || !it.id || seen.has(it.id)) return;
      seen.add(it.id);
      out.push(it);
    };
    const pk = (ctx && ctx.pack) || (globalThis.PQPlatform && PQPlatform.getActivePack && PQPlatform.getActivePack()) || null;
    if (pk && Array.isArray(pk.items)) pk.items.forEach(push);
    if (pk && Array.isArray(pk.weeks)) {
      for (const w of pk.weeks) {
        for (const m of (w && Array.isArray(w.missions) ? w.missions : [])) push(m);
      }
    }
    const C = (ctx && ctx.catalog) || globalThis.PQC || null;
    if (C) {
      for (const arr of [C.items, C.codeBank, C.bank, C.bugs, C.decompose, C.parsons, C.botLevels]) {
        if (Array.isArray(arr)) arr.forEach(push);
      }
      if (Array.isArray(C.worlds)) {
        for (const w of C.worlds) {
          for (const m of (w && Array.isArray(w.missions) ? w.missions : [])) push(m);
        }
      }
    }
    return out;
  }

  function isSolvedInState(itemId, state) {
    if (!itemId || !state || typeof state !== "object") return false;
    if (state.done && state.done[itemId]) return true;
    if (state.evidence && state.evidence[itemId] && state.evidence[itemId].solvedAt) return true;
    return false;
  }

  function routeForMainItem(item) {
    if (!item || typeof item !== "object") return "#home";
    if (globalThis.PQPacing && typeof PQPacing.routeForItem === "function") {
      const r = PQPacing.routeForItem(item);
      return r.startsWith("#") ? r : ("#" + r);
    }
    const pk = globalThis.PQPlatform && PQPlatform.getActivePack ? PQPlatform.getActivePack() : null;
    const r = routeForPackItem(item, pk);
    return r.startsWith("#") ? r : ("#" + r);
  }

  function buildItemReviewSuggestions(item, ctx = {}) {
    if (!item || typeof item !== "object") return [];
    const activeCid = resolveActiveCourseId(ctx);
    const grantedIds = getGrantedReviewCourseIds(ctx).filter((cid) => cid !== activeCid);
    if (!grantedIds.length) return [];
    const grantedSet = new Set(grantedIds);

    const prereqs = extractCrossCoursePrerequisites(item, activeCid);
    if (!prereqs.length) return [];

    const activeMeta = getCourseMetaSafe(activeCid);
    const returnClassId = (ctx && ctx.classId)
      || (globalThis.PQCloud && typeof PQCloud.getActiveClassId === "function" ? PQCloud.getActiveClassId(activeCid) : null);
    const fromTitle = itemDisplayTitle(item);
    const fromHash = (ctx && ctx.returnHash) || (typeof location !== "undefined" && location.hash ? location.hash : routeForMainItem(item));

    const suggestions = [];
    const seen = new Set();

    for (const pr of prereqs) {
      if (!grantedSet.has(pr.courseId)) continue;
      const pack = getRegisteredPack(pr.courseId, ctx);
      if (!pack) {
        triggerLazyPackLoad(pr.courseId);
        continue;
      }
      const matches = findReviewItemsForSkill(pr.courseId, pr.skillId, { pack, limit: 2, lazyLoad: false });
      const chosen = matches[0];
      if (!chosen) continue;
      const dedup = pr.courseId + ":" + pr.skillId;
      if (seen.has(dedup)) continue;
      seen.add(dedup);
      const revMeta = getCourseMetaSafe(pr.courseId);
      suggestions.push({
        reviewCourseId: pr.courseId,
        reviewCourseShortTitle: revMeta.shortTitle || pr.courseId.toUpperCase(),
        reviewCourseTitle: revMeta.title || pr.courseId.toUpperCase(),
        itemId: chosen.itemId,
        title: chosen.title,
        week: chosen.week,
        route: chosen.route,
        skillId: pr.skillId,
        skillLabel: pr.skillLabel,
        triggerSource: "repeated_failure",
        reason: "Review " + pr.skillLabel + " in " + (revMeta.shortTitle || pr.courseId.toUpperCase()) + " for " + fromTitle,
        returnCourseId: activeCid,
        returnCourseShortTitle: activeMeta.shortTitle || (activeCid ? activeCid.toUpperCase() : ""),
        returnCourseTitle: activeMeta.title || (activeCid ? activeCid.toUpperCase() : ""),
        returnClassId: returnClassId || null,
        returnItemId: item.id ? String(item.id) : null,
        returnItemTitle: fromTitle,
        returnHash: fromHash
      });
    }
    return suggestions;
  }

  function buildCrossCourseSuggestions(ctx = {}) {
    const activeCid = resolveActiveCourseId(ctx);
    if (!activeCid) return [];

    // Do not suggest cross-course reviews when already inside a review-only course
    if (ctx.isReview === true) return [];
    const pacing = ctx.pacing !== undefined
      ? ctx.pacing
      : (globalThis.PQCloud && typeof PQCloud.getCachedPacing === "function" ? PQCloud.getCachedPacing(activeCid) : null);
    if (pacing && pacing.is_review === true) return [];

    const grantedIds = getGrantedReviewCourseIds(ctx).filter((cid) => cid !== activeCid);
    if (!grantedIds.length) return [];

    // Partition granted review courses into loaded-with-built-items vs not-yet-loaded
    const readyReviewIds = [];
    const unloadedReviewIds = [];
    for (const cid of grantedIds) {
      const pack = getRegisteredPack(cid, ctx);
      if (!pack) {
        unloadedReviewIds.push(cid);
        continue;
      }
      if (getBuiltWeeksSummary(pack).builtCount > 0) {
        readyReviewIds.push(cid);
      }
    }
    const eligibleReviewIds = [...readyReviewIds, ...unloadedReviewIds];
    if (!eligibleReviewIds.length) return [];
    const eligibleSet = new Set(eligibleReviewIds);
    const readySet = new Set(readyReviewIds);
    const unloadedSet = new Set(unloadedReviewIds);

    const state = ctx.state || (globalThis.PQ && PQ.State && PQ.State.s) || {};
    const activeItems = resolveActiveItems(ctx);
    const itemsById = new Map();
    for (const it of activeItems) {
      if (it && it.id) itemsById.set(String(it.id), it);
    }

    const activeMeta = getCourseMetaSafe(activeCid);
    const returnClassId = (ctx && ctx.classId)
      || (pacing && pacing.class_id)
      || (globalThis.PQCloud && typeof PQCloud.getActiveClassId === "function" ? PQCloud.getActiveClassId(activeCid) : null);

    const needs = [];
    const seenNeed = new Set();
    const pushNeed = (need) => {
      if (!need || !need.reviewCourseId || !need.skillId) return;
      if (!eligibleSet.has(need.reviewCourseId)) return;
      const key = need.reviewCourseId + ":" + need.skillId;
      if (seenNeed.has(key)) return;
      seenNeed.add(key);
      needs.push(need);
    };

    // Priority 1: Repeated failures on a main-course item (state.itemFailures[itemId] >= 2 while unsolved)
    const failures = (state && state.itemFailures && typeof state.itemFailures === "object")
      ? state.itemFailures
      : {};
    const failedEntries = Object.entries(failures)
      .map(([itemId, count]) => ({ itemId, count: Number(count) || 0 }))
      .filter((e) => e.count >= 2 && !isSolvedInState(e.itemId, state))
      .sort((a, b) => b.count - a.count);

    for (const fe of failedEntries) {
      const item = itemsById.get(fe.itemId);
      if (!item) continue;
      const prereqs = extractCrossCoursePrerequisites(item, activeCid);
      for (const pr of prereqs) {
        const revMeta = getCourseMetaSafe(pr.courseId);
        pushNeed({
          reviewCourseId: pr.courseId,
          skillId: pr.skillId,
          skillLabel: pr.skillLabel,
          triggerSource: "repeated_failure",
          reason: "Review " + pr.skillLabel + " in " + (revMeta.shortTitle || pr.courseId.toUpperCase()) + " before retrying " + itemDisplayTitle(item),
          returnItemId: String(item.id),
          returnItemTitle: itemDisplayTitle(item),
          returnHash: routeForMainItem(item)
        });
      }
    }

    // Priority 2: Diagnostic weak skills (pacing.diagnostics + ctx.diagnostics + local state.diagnostics)
    const mergedDiagnostics = [];
    const seenDiag = new Set();
    const addDiag = (d) => {
      if (!d || typeof d !== "object" || !Array.isArray(d.weak_skills)) return;
      const key = String(d.diagnostic_id || "");
      if (key && seenDiag.has(key)) return;
      if (key) seenDiag.add(key);
      mergedDiagnostics.push(d);
    };
    if (Array.isArray(ctx.diagnostics)) ctx.diagnostics.forEach(addDiag);
    if (pacing && Array.isArray(pacing.diagnostics)) pacing.diagnostics.forEach(addDiag);
    if (state && state.diagnostics && typeof state.diagnostics === "object") {
      Object.values(state.diagnostics).forEach(addDiag);
    }

    const activePackForDiag = (ctx && ctx.pack) || getRegisteredPack(activeCid, ctx);
    const diagWeeksWindow = activePackForDiag && activePackForDiag.diagnostic && Array.isArray(activePackForDiag.diagnostic.weeksShown)
      ? activePackForDiag.diagnostic.weeksShown.map((n) => Number(n)).filter((n) => Number.isFinite(n) && n >= 1)
      : null;
    const effCurrentWeek = Number(ctx.currentWeek || (pacing && pacing.current_week) || 0);
    const enforceDiagWindow = Boolean(
      diagWeeksWindow &&
      diagWeeksWindow.length > 0 &&
      (ctx.hasCalendar === true || (pacing && pacing.has_calendar === true)) &&
      effCurrentWeek >= 1
    );
    const allowDiagSuggestions = !enforceDiagWindow || diagWeeksWindow.includes(effCurrentWeek);

    if (allowDiagSuggestions) {
      for (const diag of mergedDiagnostics) {
        for (const rawSk of diag.weak_skills) {
          const parsed = parsePrerequisite(rawSk, {
            allowBare: true,
            targetCourseIds: eligibleReviewIds,
            reviewPacks: ctx.reviewPacks
          });
          if (!parsed || !eligibleSet.has(parsed.courseId)) continue;
          const revMeta = getCourseMetaSafe(parsed.courseId);
          pushNeed({
            reviewCourseId: parsed.courseId,
            skillId: parsed.skillId,
            skillLabel: parsed.skillLabel,
            triggerSource: "diagnostic",
            reason: "From placement check: review " + parsed.skillLabel + " in " + (revMeta.shortTitle || parsed.courseId.toUpperCase()),
            returnItemId: null,
            returnItemTitle: null,
            returnHash: "#home"
          });
        }
      }
    }

    // Priority 3: Checkpoint / mastery weak skills & misconceptions whose prerequisites map to a granted review course
    const weakMainSkills = new Set();
    const weakMainWeeks = new Set();

    // 3a. Low-accuracy skills in state.skills
    const stateSkills = (state && state.skills && typeof state.skills === "object") ? state.skills : {};
    for (const [skId, rec] of Object.entries(stateSkills)) {
      if (typeof rec === "number" && rec > 0 && rec < 65) {
        weakMainSkills.add(skId);
      } else if (rec && typeof rec === "object" && Number(rec.n) > 0 && Number(rec.m) < 0.7) {
        weakMainSkills.add(skId);
      }
    }

    // 3b. Low-score server checkpoints (< 75%)
    const cpList = (pacing && Array.isArray(pacing.checkpoints)) ? pacing.checkpoints : [];
    for (const cp of cpList) {
      if (!cp || cp.excused) continue;
      const effScore = cp.effective_score != null ? Number(cp.effective_score) : null;
      if (effScore !== null && Number.isFinite(effScore) && effScore < 75 && Number(cp.week) >= 1) {
        weakMainWeeks.add(Number(cp.week));
      }
    }

    // 3c. Recorded misconceptions with week info
    const misObj = (state && state.misconceptions && typeof state.misconceptions === "object") ? state.misconceptions : {};
    for (const [tag, rec] of Object.entries(misObj)) {
      const cnt = typeof rec === "number" ? rec : Number(rec && rec.count) || 0;
      if (cnt <= 0) continue;
      if (rec && Number(rec.week) >= 1) weakMainWeeks.add(Number(rec.week));
      // Check if tag directly parses as a cross-course prereq
      const direct = parsePrerequisite(tag, { allowBare: false });
      if (direct && eligibleSet.has(direct.courseId)) {
        const revMeta = getCourseMetaSafe(direct.courseId);
        pushNeed({
          reviewCourseId: direct.courseId,
          skillId: direct.skillId,
          skillLabel: direct.skillLabel,
          triggerSource: "weak_skill",
          reason: "Strengthen " + direct.skillLabel + " in " + (revMeta.shortTitle || direct.courseId.toUpperCase()),
          returnItemId: null,
          returnItemTitle: null,
          returnHash: "#progress"
        });
      }
    }

    // Map weak main-course items/weeks to their cross-course prerequisites
    if (weakMainSkills.size > 0 || weakMainWeeks.size > 0) {
      for (const it of activeItems) {
        const wk = Number(it.week || it.w || 0);
        const matchesWeakSkill = Array.isArray(it.skills) && it.skills.some((s) => weakMainSkills.has(String(s)));
        const matchesWeakWeek = wk >= 1 && weakMainWeeks.has(wk);
        if (!matchesWeakSkill && !matchesWeakWeek) continue;
        const prereqs = extractCrossCoursePrerequisites(it, activeCid);
        for (const pr of prereqs) {
          const revMeta = getCourseMetaSafe(pr.courseId);
          pushNeed({
            reviewCourseId: pr.courseId,
            skillId: pr.skillId,
            skillLabel: pr.skillLabel,
            triggerSource: "weak_skill",
            reason: "Strengthen " + pr.skillLabel + " in " + (revMeta.shortTitle || pr.courseId.toUpperCase()) + " for Week " + (wk || 1),
            returnItemId: it.id ? String(it.id) : null,
            returnItemTitle: itemDisplayTitle(it),
            returnHash: routeForMainItem(it)
          });
        }
      }

      // Also check active pack week-level prereqs
      const activePack = getRegisteredPack(activeCid, ctx);
      if (activePack && Array.isArray(activePack.weeks)) {
        for (const w of activePack.weeks) {
          const wk = Number(w && (w.week || w.n) || 0);
          const wkHasWeakSkill = Array.isArray(w && w.skills) && w.skills.some((s) => weakMainSkills.has(String(s)));
          if (!weakMainWeeks.has(wk) && !wkHasWeakSkill) continue;
          const prereqs = extractCrossCoursePrerequisites(w, activeCid);
          for (const pr of prereqs) {
            const revMeta = getCourseMetaSafe(pr.courseId);
            pushNeed({
              reviewCourseId: pr.courseId,
              skillId: pr.skillId,
              skillLabel: pr.skillLabel,
              triggerSource: "weak_skill",
              reason: "Strengthen " + pr.skillLabel + " in " + (revMeta.shortTitle || pr.courseId.toUpperCase()) + " for Week " + wk,
              returnItemId: null,
              returnItemTitle: (w && (w.shortTitle || w.name)) || ("Week " + wk),
              returnHash: w && (w.worldId || w.id) ? ("#world-" + (w.worldId || w.id)) : "#home"
            });
          }
        }
      }
    }

    // Lazily load any unloaded granted review course that actually has a needed skill
    for (const need of needs) {
      if (unloadedSet.has(need.reviewCourseId)) {
        triggerLazyPackLoad(need.reviewCourseId);
      }
    }

    // Resolve each need to a concrete practice item in the loaded review pack
    const suggestions = [];
    const seenReviewItem = new Set();
    const maxSuggestions = Math.max(1, Number(ctx.limit) || 4);

    for (const need of needs) {
      if (suggestions.length >= maxSuggestions) break;
      if (!readySet.has(need.reviewCourseId)) continue;
      const pack = getRegisteredPack(need.reviewCourseId, ctx);
      if (!pack) continue;
      const matches = findReviewItemsForSkill(need.reviewCourseId, need.skillId, { pack, limit: 4, lazyLoad: false });
      const chosen = matches.find((m) => !seenReviewItem.has(need.reviewCourseId + ":" + m.itemId)) || matches[0];
      if (!chosen) continue;
      seenReviewItem.add(need.reviewCourseId + ":" + chosen.itemId);
      const revMeta = getCourseMetaSafe(need.reviewCourseId);
      suggestions.push({
        reviewCourseId: need.reviewCourseId,
        reviewCourseShortTitle: revMeta.shortTitle || need.reviewCourseId.toUpperCase(),
        reviewCourseTitle: revMeta.title || need.reviewCourseId.toUpperCase(),
        itemId: chosen.itemId,
        title: chosen.title,
        week: chosen.week,
        route: chosen.route,
        skillId: need.skillId,
        skillLabel: need.skillLabel,
        triggerSource: need.triggerSource,
        reason: need.reason,
        returnCourseId: activeCid,
        returnCourseShortTitle: activeMeta.shortTitle || activeCid.toUpperCase(),
        returnCourseTitle: activeMeta.title || activeCid.toUpperCase(),
        returnClassId: returnClassId || null,
        returnItemId: need.returnItemId || null,
        returnItemTitle: need.returnItemTitle || null,
        returnHash: need.returnHash || "#home"
      });
    }

    return suggestions;
  }

  // ---------------------------------------------------------------------------
  // 6. One-Click Cross-Course Jump & Return Navigation Helpers
  // ---------------------------------------------------------------------------

  async function jumpToReviewSuggestion(suggestion) {
    if (!suggestion || !suggestion.reviewCourseId) return null;
    const fromCourseId = normalizeCourseId(suggestion.returnCourseId)
      || (globalThis.PQPlatform && typeof PQPlatform.getActiveCourseId === "function" ? PQPlatform.getActiveCourseId() : null);
    if (fromCourseId && fromCourseId !== normalizeCourseId(suggestion.reviewCourseId)) {
      setReturnContext({
        fromCourseId,
        fromCourseShortTitle: suggestion.returnCourseShortTitle,
        fromCourseTitle: suggestion.returnCourseTitle,
        fromClassId: suggestion.returnClassId,
        fromItemId: suggestion.returnItemId,
        fromItemTitle: suggestion.returnItemTitle,
        fromHash: suggestion.returnHash || "#home",
        reviewCourseId: suggestion.reviewCourseId,
        reviewItemId: suggestion.itemId,
        skillId: suggestion.skillId,
        skillLabel: suggestion.skillLabel
      });
    }
    const targetHash = suggestion.route
      ? (String(suggestion.route).startsWith("#") ? String(suggestion.route) : ("#" + suggestion.route))
      : "#home";
    if (globalThis.PQPlatform && typeof PQPlatform.openCourse === "function") {
      return PQPlatform.openCourse(suggestion.reviewCourseId, { hash: targetHash });
    }
    if (globalThis.PQPlatform && typeof PQPlatform.activateCourse === "function") {
      return PQPlatform.activateCourse(suggestion.reviewCourseId, { returnHash: targetHash });
    }
    return null;
  }

  async function returnToMainCourse(ctxOverride) {
    const ctx = ctxOverride || getReturnContext();
    if (!ctx || !ctx.fromCourseId) return null;
    const fromCourseId = ctx.fromCourseId;
    const fromHash = ctx.fromHash || "#home";
    clearReturnContext();
    if (globalThis.PQPlatform && typeof PQPlatform.openCourse === "function") {
      return PQPlatform.openCourse(fromCourseId, { hash: fromHash });
    }
    if (globalThis.PQPlatform && typeof PQPlatform.activateCourse === "function") {
      return PQPlatform.activateCourse(fromCourseId, { returnHash: fromHash });
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // Frozen, Non-Writable Public Export (`window.PQReviewBridge`)
  // ---------------------------------------------------------------------------

  const api = Object.freeze({
    COURSE_SKILL_DEFS,
    parsePrerequisite,
    extractCrossCoursePrerequisites,
    resolveSkillInCourse,
    getSkillLabel,
    getBuiltWeeks,
    getBuiltWeeksSummary,
    findReviewItemsForSkill,
    findClassesPrimerItems,
    buildClassesPrimerSuggestions,
    buildItemReviewSuggestions,
    buildCrossCourseSuggestions,
    setReturnContext,
    getReturnContext,
    clearReturnContext,
    jumpToReviewSuggestion,
    returnToMainCourse
  });

  try {
    Object.defineProperty(globalThis, "PQReviewBridge", {
      value: api,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis.PQReviewBridge = api;
  }
})();
