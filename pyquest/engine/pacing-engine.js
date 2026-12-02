// PyQuest Arena — Self-Paced Weekly Engine, 4-Part Model, "Next for you" & Student Progress
// Loaded dynamically ONLY after server-verified access via platform-shell.js.
// Grades are NEVER computed client-side; all checkpoint scores & averages come strictly from server RPCs.
(() => {
  "use strict";

  const PARTS = Object.freeze(["core", "practice", "challenge", "checkpoint"]);

  const PART_META = Object.freeze({
    core: Object.freeze({
      id: "core",
      label: "CORE",
      shortLabel: "CORE",
      desc: "Weekly minimum (~60–90 min)",
      tone: "blue"
    }),
    practice: Object.freeze({
      id: "practice",
      label: "PRACTICE",
      shortLabel: "PRACTICE",
      desc: "Extra repetition on the same skills",
      tone: ""
    }),
    challenge: Object.freeze({
      id: "challenge",
      label: "CHALLENGE",
      shortLabel: "CHALLENGE",
      desc: "Harder problems for fast finishers",
      tone: "yolk"
    }),
    checkpoint: Object.freeze({
      id: "checkpoint",
      label: "CHECKPOINT",
      shortLabel: "CHECKPOINT",
      desc: "Short graded check on this week's core skills",
      tone: "ok"
    })
  });

  const DEFAULT_POLICY = Object.freeze({
    grade_weight_pct: 20,
    late_penalty_pct: 0,
    drop_lowest: 0,
    max_attempts: 2,
    retry_new_variant: true
  });

  const CHALLENGE_FAMILIES = new Set([
    "golf",
    "escape",
    "codebots",
    "boss",
    "professor",
    "bugbot",
    "sensor_project"
  ]);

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

  // ---------------------------------------------------------------------------
  // Context & Catalog Helpers
  // ---------------------------------------------------------------------------

  function getActivePack(ctx) {
    if (ctx && ctx.pack) return ctx.pack;
    if (globalThis.PQ && typeof PQ.getActivePack === "function") {
      const pk = PQ.getActivePack();
      if (pk) return pk;
    }
    if (globalThis.PQPlatform && typeof PQPlatform.getActivePack === "function") {
      return PQPlatform.getActivePack() || null;
    }
    return null;
  }

  function getActiveCourseId(ctx) {
    if (ctx && ctx.courseId) return String(ctx.courseId).trim().toLowerCase();
    const pk = getActivePack(ctx);
    if (pk && pk.course_id) return String(pk.course_id).trim().toLowerCase();
    if (globalThis.PQPlatform && typeof PQPlatform.getActiveCourseId === "function") {
      const id = PQPlatform.getActiveCourseId();
      if (id) return String(id).trim().toLowerCase();
    }
    if (globalThis.PQCloud && typeof PQCloud.getActiveCourseId === "function") {
      const id = PQCloud.getActiveCourseId();
      if (id) return String(id).trim().toLowerCase();
    }
    return "cp1";
  }

  function getCatalog(ctx) {
    if (ctx && ctx.catalog) return ctx.catalog;
    return globalThis.PQC || {};
  }

  function getState(ctx) {
    if (ctx && ctx.state) return ctx.state;
    if (globalThis.PQ && PQ.State && PQ.State.s) return PQ.State.s;
    return { done: {}, evidence: {}, skills: {}, mis: {}, misconceptions: {}, settings: {} };
  }

  function getWorlds(ctx) {
    const C = getCatalog(ctx);
    if (Array.isArray(C.worlds) && C.worlds.length) return C.worlds;
    const pk = getActivePack(ctx);
    if (pk && Array.isArray(pk.weeks) && pk.weeks.length) {
      return pk.weeks.map((w, idx) => ({
        id: w.worldId || w.id || ("w" + (w.week || (idx + 1))),
        n: Number(w.week || w.n || (idx + 1)),
        week: Number(w.week || w.n || (idx + 1)),
        topicId: w.topicId || ("w" + String(w.week || (idx + 1)).padStart(2, "0")),
        name: w.name || w.worldName || w.shortTitle || w.title || ("Week " + (w.week || (idx + 1))),
        shortTitle: w.shortTitle || w.name || w.title || ("Week " + (w.week || (idx + 1))),
        topic: w.title || w.topic || w.shortTitle || ("Week " + (w.week || (idx + 1))),
        missions: Array.isArray(w.missions) ? w.missions : [],
        skills: Array.isArray(w.skills) ? w.skills : [],
        checkpoint: w.checkpoint || null
      }));
    }
    return [];
  }

  function getTotalWeeks(ctx) {
    const worlds = getWorlds(ctx);
    if (worlds.length) return worlds.length;
    const m = globalThis.PQC_MATRIX;
    if (m && Array.isArray(m.WEEKS) && m.WEEKS.length) return m.WEEKS.length;
    return 14;
  }

  function isTeacherContext(ctx) {
    if (ctx && typeof ctx.isTeacher === "boolean") return ctx.isTeacher;
    if (globalThis.PQ && typeof PQ.isTeacher === "function") return PQ.isTeacher() === true;
    if (globalThis.PQCloud && typeof PQCloud.isTeacher === "function") return PQCloud.isTeacher() === true;
    return false;
  }

  function isReviewCourseContext(ctx, pacing) {
    if (ctx && typeof ctx.isReview === "boolean") return ctx.isReview;
    if (pacing && pacing.is_review === true) return true;
    const cl = globalThis.PQCloud;
    if (!cl || isTeacherContext(ctx)) return false;
    const cid = getActiveCourseId(ctx);
    const enrolled = typeof cl.getEnrolledCourses === "function" ? cl.getEnrolledCourses() : [];
    if (enrolled.some((c) => c && c.course_id === cid)) return false;
    const review = typeof cl.getReviewCourses === "function" ? cl.getReviewCourses() : [];
    return review.some((c) => c && c.course_id === cid);
  }

  function canonicalIdOf(item) {
    if (!item) return "";
    if (typeof item === "string") return item;
    if (item._canonicalId) return String(item._canonicalId);
    const t = String(item.type || item.activity_type || item.kind || "").toLowerCase();
    if (t === "bot" && item.level) return String(item.level);
    if (t === "bug" && item.bug) return String(item.bug);
    if (t === "decompose" && item.decompose) return String(item.decompose);
    if (t === "quiz" && item.item) return String(item.item);
    return String(item.id || "");
  }

  function resolveDiff(item) {
    if (!item || typeof item !== "object") return 1;
    if (typeof item.diff === "number" && Number.isFinite(item.diff)) {
      return Math.max(1, Math.min(4, Math.round(item.diff)));
    }
    if (typeof item.difficulty === "number" && Number.isFinite(item.difficulty)) {
      return Math.max(1, Math.min(4, Math.round(item.difficulty)));
    }
    const label = String(item.difficultyLabel || item.difficulty || "").toLowerCase();
    if (label === "basic" || label === "easy") return 1;
    if (label === "intermediate" || label === "medium") return 2;
    if (label === "challenging" || label === "hard") return 3;
    if (label === "stretch" || label === "expert") return 4;
    return 1;
  }

  function resolveItemWeek(item, fallbackWeek) {
    if (item && typeof item.week === "number" && item.week >= 1) return Math.round(item.week);
    if (item && typeof item.w === "number" && item.w >= 1) return Math.round(item.w);
    if (globalThis.PQMastery && typeof PQMastery.resolveItemWeek === "function") {
      try {
        const w = Number(PQMastery.resolveItemWeek(item));
        if (Number.isFinite(w) && w >= 1) return Math.round(w);
      } catch {}
    }
    return Math.max(1, Math.round(Number(fallbackWeek) || 1));
  }

  function isItemSolved(item, state) {
    const st = state || getState();
    if (!st || typeof st !== "object") return false;
    const done = st.done || {};
    const ev = st.evidence || {};
    const keys = [];
    if (typeof item === "string") {
      keys.push(item);
    } else if (item && typeof item === "object") {
      if (item.id) keys.push(String(item.id));
      const ck = canonicalIdOf(item);
      if (ck && ck !== item.id) keys.push(ck);
      if (item._missionId && item._missionId !== item.id) keys.push(String(item._missionId));
    }
    for (const k of keys) {
      if (!k) continue;
      if (done[k]) return true;
      if (ev[k] && ev[k].solvedAt) return true;
    }
    return false;
  }

  function routeForItem(item) {
    if (!item || typeof item !== "object") return "home";
    if (item._routeHash) return String(item._routeHash).replace(/^#/, "");
    if (item._missionId) return "mission-" + item._missionId;
    const id = canonicalIdOf(item) || item.id;
    if (!id) return "home";
    const rawType = String(item.activity_type || item.kind || item.type || "").toLowerCase();
    if (rawType === "write_tests") return "play-write-tests-" + id;
    if (rawType === "refactor") return "play-refactor-" + id;
    if (rawType === "build_structure") return "play-build-" + id;
    if (rawType === "trace_structure") return "play-trace-" + id;
    if (rawType === "measure_ops") return "play-measure-" + id;
    const fmt = (globalThis.PQMastery && typeof PQMastery.resolveItemFormat === "function")
      ? PQMastery.resolveItemFormat(item)
      : (rawType || "code");
    if (fmt === "decompose") return "play-dec-" + id;
    if (fmt === "bug") return "play-bug-" + id;
    if (fmt === "parsons") return "play-parsons-" + id;
    if (fmt === "bot") return "play-" + id;
    if (QUIZ_TYPES.has(fmt)) return "play-quiz-" + id;
    return "play-code-" + id;
  }

  function itemDisplayTitle(item) {
    if (!item || typeof item !== "object") return "Activity";
    if (item.title) return String(item.title);
    if (item.name) return String(item.name);
    if (item.q) {
      const q = String(item.q).replace(/\s+/g, " ").trim();
      return q.length > 72 ? q.slice(0, 71) + "…" : q;
    }
    return String(item.id || "Activity");
  }

  function itemKindLabel(item) {
    if (!item || typeof item !== "object") return "Activity";
    const rawType = String(item.activity_type || item.kind || item.type || "").toLowerCase();
    if (rawType === "write_tests") return "Write the tests";
    if (rawType === "refactor") return "Refactor";
    if (rawType === "build_structure") return "Structure Lab";
    if (rawType === "trace_structure") return "Trace It";
    if (rawType === "measure_ops") return "Complexity Lab";
    const fmt = (globalThis.PQMastery && typeof PQMastery.resolveItemFormat === "function")
      ? PQMastery.resolveItemFormat(item)
      : (rawType || "code");
    if (fmt === "bug") return "Bug Hunt";
    if (fmt === "decompose") return "Plan & Build";
    if (fmt === "parsons") return "Parsons";
    if (fmt === "bot") return "CodeBot";
    if (fmt === "trace") return "Trace";
    if (fmt === "measure") return "Benchmark";
    if (fmt === "predict") return "Predict";
    if (fmt === "exception") return "Error Trace";
    if (fmt === "concept" || fmt === "explain" || fmt === "detective") return "Quiz";
    if (fmt === "golf") return "Code Golf";
    if (fmt === "professor") return "Efficiency";
    if (fmt === "bugbot") return "BugBot";
    if (fmt === "escape") return "Escape Room";
    return "Code";
  }

  // ---------------------------------------------------------------------------
  // 1. 4-Part Weekly Model Normalization
  // ---------------------------------------------------------------------------

  function packUsesExplicitFourParts(pack) {
    if (!pack || !Array.isArray(pack.items)) return false;
    for (const it of pack.items) {
      if (!it || typeof it.part !== "string") continue;
      const p = it.part.trim().toLowerCase();
      if (p === "core" || p === "challenge" || p === "checkpoint") return true;
    }
    return false;
  }

  function normalizeItemPart(item, opts = {}) {
    if (!item || typeof item !== "object") return "practice";

    // Explicit canonical 4-part tag takes priority (case-insensitive)
    const rawStr = typeof item.part === "string" ? item.part.trim() : "";
    const rawPart = rawStr.toLowerCase();
    if (rawPart === "core" || rawPart === "challenge" || rawPart === "checkpoint") {
      return rawPart;
    }
    if (rawPart === "practice") {
      // Respect explicit "practice" for authored 4-part packs or explicit uppercase/mixed-case tags;
      // for pre-Step-3 copy packs that defaulted all non-campaign items to lowercase "practice",
      // apply the fallback classifier below so CodeBots and harder items map to Challenge.
      const explicitPack = opts && typeof opts.explicitFourParts === "boolean"
        ? opts.explicitFourParts
        : (opts && opts.pack ? packUsesExplicitFourParts(opts.pack) : (rawStr !== "practice"));
      if (explicitPack) return "practice";
    }

    const id = String(canonicalIdOf(item) || item.id || "").toLowerCase();
    const actType = String(item.activity_type || item.kind || item.type || "").toLowerCase();
    const fam = String(item.activity_family || item.family || "").toLowerCase();
    const diff = resolveDiff(item);

    // Checkpoint fallback detection
    if (
      rawPart === "exam" ||
      item.isCheckpoint === true ||
      actType === "checkpoint" ||
      fam === "checkpoint" ||
      /^(?:chk|checkpoint)-/.test(id)
    ) {
      return "checkpoint";
    }

    // Challenge fallback detection (arena, golf, escape, codebots, bosses, capstone project, or high-diff non-core)
    if (
      rawPart === "arena" ||
      rawPart === "project" ||
      CHALLENGE_FAMILIES.has(fam) ||
      actType === "bot" ||
      item.type === "bot"
    ) {
      return "challenge";
    }

    // Core fallback detection for campaign-track missions in course packs without explicit 4-part tags
    const isCampaign =
      rawPart === "campaign" ||
      item._isCampaignMission === true ||
      Boolean(opts && opts.campaignIds && (opts.campaignIds.has(id) || opts.campaignIds.has(String(item.id || "").toLowerCase())));

    if (isCampaign) {
      return "core";
    }

    // Harder non-campaign activities belong in Challenge
    if (diff >= 3) {
      return "challenge";
    }

    // Default repetition/drills map to Practice
    return "practice";
  }

  function resolveReferencedItem(mission, C) {
    if (!mission || typeof mission !== "object") return mission;
    const t = String(mission.type || mission.activity_type || "").toLowerCase();
    const findIn = (arr, targetId) => (Array.isArray(arr) ? arr.find((x) => x && x.id === targetId) : null);
    let base = null;
    if (t === "quiz" && mission.item) base = findIn(C.bank, mission.item) || findIn(C.explain, mission.item);
    else if (t === "bug" && mission.bug) base = findIn(C.bugs, mission.bug);
    else if (t === "bot" && mission.level) base = findIn(C.botLevels, mission.level);
    else if (t === "decompose" && mission.decompose) base = findIn(C.decompose, mission.decompose);
    if (!base) return mission;
    return {
      ...base,
      title: mission.title || base.title || base.name,
      story: mission.story || base.story,
      week: mission.week || mission.w || base.week || base.w,
      w: mission.week || mission.w || base.week || base.w,
      topicId: mission.topicId || base.topicId,
      part: mission.part || base.part,
      _missionId: mission.id,
      _canonicalId: base.id
    };
  }

  function getWeekParts(weekNum, ctx = {}) {
    const wk = Math.max(1, Math.round(Number(weekNum) || 1));
    const C = getCatalog(ctx);
    const pk = getActivePack(ctx);
    const st = getState(ctx);
    const worlds = getWorlds(ctx);
    const world = worlds.find((w) => Number(w.n || w.week) === wk) || null;
    const cat = typeof C.getWeekCatalog === "function"
      ? C.getWeekCatalog(wk)
      : { campaign: world ? (world.missions || []) : [], code: [], bugs: [], decompose: [], quiz: [], parsons: [], bots: [], all: [] };

    const campaignIds = new Set();
    const missionIdByCanonical = new Map();
    const rawPool = [];

    // 1. Campaign missions from the week's world
    for (const m of (world && Array.isArray(world.missions) ? world.missions : [])) {
      if (!m || !m.id) continue;
      const resolved = resolveReferencedItem(m, C);
      const ck = canonicalIdOf(resolved) || m.id;
      campaignIds.add(String(m.id).toLowerCase());
      campaignIds.add(String(ck).toLowerCase());
      missionIdByCanonical.set(String(ck), m.id);
      rawPool.push({
        ...resolved,
        week: wk,
        w: wk,
        _canonicalId: ck,
        _missionId: m.id,
        _isCampaignMission: true,
        _routeHash: "mission-" + m.id
      });
    }

    // 2. Week catalog items
    for (const it of (cat && Array.isArray(cat.all) ? cat.all : [])) {
      if (it && it.id) rawPool.push(it);
    }

    // 3. Any additional unified pack items for this week (including explicit checkpoint / challenge / arena items)
    const packItems = (pk && Array.isArray(pk.items)) ? pk.items : (Array.isArray(C.items) ? C.items : []);
    for (const it of packItems) {
      if (!it || !it.id) continue;
      if (resolveItemWeek(it, 0) === wk) {
        rawPool.push(it);
      }
    }

    // Deduplicate by canonical ID, keeping campaign mission metadata when present
    const byId = new Map();
    for (const raw of rawPool) {
      if (!raw || typeof raw !== "object") continue;
      const ck = canonicalIdOf(raw) || raw.id;
      if (!ck) continue;
      const existing = byId.get(ck);
      if (existing) {
        // Preserve explicit canonical part if the later record defines one
        const rawPart = String(raw.part || "").trim().toLowerCase();
        if (PARTS.includes(rawPart) && !PARTS.includes(String(existing.part || "").trim().toLowerCase())) {
          existing.part = rawPart;
        }
        if (raw.variant_index !== undefined && existing.variant_index === undefined) {
          existing.variant_index = raw.variant_index;
        }
        continue;
      }
      const missionId = raw._missionId || missionIdByCanonical.get(ck) || null;
      const enriched = {
        ...raw,
        id: raw.id || ck,
        week: wk,
        w: wk,
        _canonicalId: ck,
        _missionId: missionId,
        _isCampaignMission: Boolean(raw._isCampaignMission || missionId)
      };
      enriched._routeHash = raw._routeHash || routeForItem(enriched);
      enriched._part = normalizeItemPart(enriched, { campaignIds, pack: pk, explicitFourParts: packUsesExplicitFourParts(pk) });
      enriched._done = isItemSolved(enriched, st);
      byId.set(ck, enriched);
    }

    const core = [];
    const practice = [];
    const challenge = [];
    const checkpoint = [];
    const all = [];

    for (const item of byId.values()) {
      all.push(item);
      if (item._part === "core") core.push(item);
      else if (item._part === "challenge") challenge.push(item);
      else if (item._part === "checkpoint") checkpoint.push(item);
      else practice.push(item);
    }

    // Sort practice/challenge cleanly by difficulty ascending then title
    const sortByDiff = (a, b) => resolveDiff(a) - resolveDiff(b) || itemDisplayTitle(a).localeCompare(itemDisplayTitle(b));
    practice.sort(sortByDiff);
    challenge.sort(sortByDiff);

    return {
      week: wk,
      world,
      core,
      practice,
      challenge,
      checkpoint,
      all,
      coreDone: core.filter((x) => x._done).length,
      coreTotal: core.length,
      practiceDone: practice.filter((x) => x._done).length,
      practiceTotal: practice.length,
      challengeDone: challenge.filter((x) => x._done).length,
      challengeTotal: challenge.length
    };
  }

  // ---------------------------------------------------------------------------
  // 2. Deterministic Checkpoint Spec & Variant Selection
  // ---------------------------------------------------------------------------

  function isServerGradableCheckpointItem(item) {
    if (!item || typeof item !== "object" || !item.id) return false;
    const fam = String(item.activity_family || item.family || "").toLowerCase();
    if (fam === "codebots" || fam === "golf" || fam === "escape" || fam === "bugbot" || fam === "professor" || fam === "boss") {
      return false;
    }
    const rawType = String(item.activity_type || item.kind || item.type || "").toLowerCase();
    if (rawType === "write_tests") {
      return Boolean(item.prompt || item.task || item.signature || item.starter || item.starter_code);
    }
    if (rawType === "refactor") {
      return Boolean(item.task || item.prompt || item.starter || item.starter_code || (Array.isArray(item.qualityGoals) && item.qualityGoals.length));
    }
    if (rawType === "build_structure") {
      return Boolean(item.task || item.prompt || item.starter || item.starter_code || item.classContract);
    }
    if (rawType === "trace_structure") {
      return (Array.isArray(item.options) && item.options.length >= 2) || Boolean(item.starter || item.starter_code);
    }
    if (rawType === "measure_ops") {
      return Boolean(item.task || item.prompt || item.starter || item.starter_code || item.driverTemplate || item.driver_template);
    }
    const fmt = (globalThis.PQMastery && typeof PQMastery.resolveItemFormat === "function")
      ? PQMastery.resolveItemFormat(item)
      : rawType;
    if (fmt === "bot" || fmt === "golf" || fmt === "escape" || fmt === "bugbot" || fmt === "professor") return false;
    if (QUIZ_TYPES.has(fmt)) {
      return Array.isArray(item.options) && item.options.length >= 2;
    }
    if (fmt === "bug") {
      return Boolean(item.buggy || item.code || item.starter_code);
    }
    if (fmt === "decompose") {
      return (Array.isArray(item.pool) && item.pool.length >= 2) || (Array.isArray(item.steps) && item.steps.length >= 2);
    }
    if (fmt === "code" || fmt === "parsons" || fmt === "measure") {
      return Boolean(item.task || item.prompt || item.fn || item.starter || item.starter_code || item.pool);
    }
    return false;
  }

  function hashString(str) {
    let h = 2166136261;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededShuffle(arr, seedStr) {
    const out = arr.slice();
    let a = hashString(seedStr) || 1;
    const next = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function checkpointSubmissionMode(item) {
    const rawType = String(item.activity_type || item.kind || item.type || "").toLowerCase();
    if (rawType === "write_tests") return "write_tests";
    if (rawType === "refactor") return "refactor";
    if (rawType === "build_structure") return "build_structure";
    if (rawType === "trace_structure") {
      return (Array.isArray(item.options) && item.options.length >= 2) ? "quiz" : "trace_structure";
    }
    if (rawType === "measure_ops") return "measure_ops";
    const fmt = (globalThis.PQMastery && typeof PQMastery.resolveItemFormat === "function")
      ? PQMastery.resolveItemFormat(item)
      : (rawType || "code");
    if (fmt === "bug") return "bug";
    if (fmt === "decompose") return "decompose";
    if (QUIZ_TYPES.has(fmt)) return "quiz";
    if (fmt === "parsons") return "code";
    return "code";
  }

  function extractVariantItemList(rawVariant, wk, cid, parentTopicId) {
    const normalizeSub = (sub) => {
      if (!sub || typeof sub !== "object") return null;
      return {
        ...sub,
        course_id: sub.course_id || cid,
        week: sub.week || wk,
        w: sub.w || sub.week || wk,
        topicId: sub.topicId || sub.topic || parentTopicId || undefined
      };
    };
    if (Array.isArray(rawVariant)) {
      return rawVariant.map(normalizeSub).filter(isServerGradableCheckpointItem);
    }
    if (rawVariant && typeof rawVariant === "object") {
      if (Array.isArray(rawVariant.items)) {
        return rawVariant.items.map(normalizeSub).filter(isServerGradableCheckpointItem);
      }
      const single = normalizeSub(rawVariant);
      if (isServerGradableCheckpointItem(single)) return [single];
    }
    return [];
  }

  function getWeekCheckpointSpec(weekNum, ctx = {}) {
    const wk = Math.max(1, Math.round(Number(weekNum) || 1));
    const cid = getActiveCourseId(ctx);
    const parts = getWeekParts(wk, ctx);
    const w = parts.world;
    const parentTopicId = (w && w.topicId) || null;
    const title = "Week " + wk + " Checkpoint" + (w && w.shortTitle ? (" · " + w.shortTitle) : "");

    // Case A1: Explicit week.checkpoint.variants declared on the week object
    if (w && w.checkpoint && Array.isArray(w.checkpoint.variants) && w.checkpoint.variants.length) {
      const variants = w.checkpoint.variants
        .map((v) => extractVariantItemList(v, wk, cid, parentTopicId))
        .filter((v) => v.length > 0);
      if (variants.length > 0) {
        return {
          week: wk,
          title: w.checkpoint.title || title,
          explicit: true,
          hasItems: true,
          variantCount: variants.length,
          getItemsForVariant: (idx = 0) => variants[((Math.round(Number(idx) || 0) % variants.length) + variants.length) % variants.length].slice(),
          allCandidateIds: [...new Set(variants.flat().map((it) => canonicalIdOf(it)))]
        };
      }
    }

    // Case A2: Explicit CHECKPOINT container item(s) with item.variants[] array
    const variantContainers = parts.checkpoint.filter((it) => it && Array.isArray(it.variants) && it.variants.length > 0);
    if (variantContainers.length > 0) {
      const primary = variantContainers[0];
      const variants = primary.variants
        .map((v) => extractVariantItemList(v, wk, cid, primary.topicId || primary.topic || parentTopicId))
        .filter((v) => v.length > 0);
      if (variants.length > 0) {
        return {
          week: wk,
          title: primary.title || title,
          explicit: true,
          hasItems: true,
          variantCount: variants.length,
          getItemsForVariant: (idx = 0) => variants[((Math.round(Number(idx) || 0) % variants.length) + variants.length) % variants.length].slice(),
          allCandidateIds: [...new Set(variants.flat().map((it) => canonicalIdOf(it)))]
        };
      }
    }

    // Case A3: Separate explicit CHECKPOINT items grouped by variant_index
    const explicitItems = parts.checkpoint.filter(isServerGradableCheckpointItem);
    if (explicitItems.length > 0) {
      const grouped = new Map();
      let hasExplicitVariantIndex = false;
      for (const it of explicitItems) {
        const vi = it.variant_index !== undefined ? Math.max(0, Math.round(Number(it.variant_index) || 0))
          : (it.variant !== undefined ? Math.max(0, Math.round(Number(it.variant) || 0)) : null);
        if (vi !== null) hasExplicitVariantIndex = true;
        const key = vi !== null ? vi : 0;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(it);
      }
      const variants = hasExplicitVariantIndex
        ? [...grouped.entries()].sort((a, b) => a[0] - b[0]).map(([, list]) => list)
        : [explicitItems];
      return {
        week: wk,
        title,
        explicit: true,
        hasItems: true,
        variantCount: variants.length,
        getItemsForVariant: (idx = 0) => variants[((Math.round(Number(idx) || 0) % variants.length) + variants.length) % variants.length].slice(),
        allCandidateIds: [...new Set(variants.flat().map((it) => canonicalIdOf(it)))]
      };
    }

    // Case B: Deterministic fallback checkpoint assembled from the week's server-gradable items
    const gradable = parts.all.filter(isServerGradableCheckpointItem);
    if (!gradable.length) {
      return {
        week: wk,
        title,
        explicit: false,
        hasItems: false,
        variantCount: 1,
        getItemsForVariant: () => [],
        allCandidateIds: []
      };
    }

    const quizzes = seededShuffle(
      gradable.filter((it) => checkpointSubmissionMode(it) === "quiz"),
      cid + ":chk-q:w" + wk
    );
    const handsOn = seededShuffle(
      gradable.filter((it) => {
        const m = checkpointSubmissionMode(it);
        return m === "code" || m === "bug" || m === "decompose";
      }),
      cid + ":chk-h:w" + wk
    );

    const targetPerVariant = Math.min(4, gradable.length);
    const maxVariants = Math.max(1, Math.min(3, Math.ceil(gradable.length / Math.max(1, Math.min(2, targetPerVariant)))));
    const variants = [];
    for (let v = 0; v < maxVariants; v++) {
      const picked = [];
      const seen = new Set();
      const pushUnique = (it) => {
        if (!it) return;
        const ck = canonicalIdOf(it);
        if (!ck || seen.has(ck)) return;
        seen.add(ck);
        picked.push(it);
      };

      // Up to 2 quizzes per variant, rotating offset by variant index
      const qWanted = Math.min(2, quizzes.length);
      for (let i = 0; i < qWanted; i++) {
        pushUnique(quizzes[(v * 2 + i) % quizzes.length]);
      }
      // Up to 2 hands-on (code / bug / decompose) per variant, rotating offset
      const hWanted = Math.min(targetPerVariant - picked.length, handsOn.length);
      for (let i = 0; i < hWanted; i++) {
        pushUnique(handsOn[(v * 2 + i) % handsOn.length]);
      }
      // Fill any remaining slots up to targetPerVariant
      if (picked.length < targetPerVariant) {
        const rest = seededShuffle(gradable, cid + ":chk-fill:w" + wk + ":v" + v);
        for (const it of rest) {
          if (picked.length >= targetPerVariant) break;
          pushUnique(it);
        }
      }
      if (picked.length > 0) variants.push(picked);
    }

    const finalVariants = variants.length ? variants : [gradable.slice(0, targetPerVariant)];
    return {
      week: wk,
      title,
      explicit: false,
      hasItems: true,
      variantCount: finalVariants.length,
      getItemsForVariant: (idx = 0) => finalVariants[((Math.round(Number(idx) || 0) % finalVariants.length) + finalVariants.length) % finalVariants.length].slice(),
      allCandidateIds: [...new Set(finalVariants.flat().map((it) => canonicalIdOf(it)))]
    };
  }

  // ---------------------------------------------------------------------------
  // 3. Calendar & Strict Week Lock Enforcement
  // ---------------------------------------------------------------------------

  function getCachedServerPacing(ctx) {
    if (ctx && ctx.pacing !== undefined) return ctx.pacing;
    const cid = getActiveCourseId(ctx);
    if (globalThis.PQCloud && typeof PQCloud.getCachedPacing === "function") {
      return PQCloud.getCachedPacing(cid);
    }
    return null;
  }

  function getEffectivePacing(ctx = {}) {
    const cid = getActiveCourseId(ctx);
    const raw = getCachedServerPacing(ctx);
    const isTeacher = isTeacherContext(ctx);
    const isReview = isReviewCourseContext(ctx, raw);
    const totalWeeks = getTotalWeeks(ctx);
    const hasCalendar = Boolean(
      raw &&
      raw.ok === true &&
      raw.has_calendar === true &&
      Array.isArray(raw.schedule) &&
      raw.schedule.length > 0
    );

    const scheduleByWeek = {};
    if (raw && Array.isArray(raw.schedule)) {
      for (const entry of raw.schedule) {
        const wk = Number(entry && entry.week);
        if (Number.isFinite(wk) && wk >= 1) {
          scheduleByWeek[wk] = entry;
        }
      }
    }

    const policy = Object.freeze({
      ...DEFAULT_POLICY,
      ...(raw && raw.policy && typeof raw.policy === "object" ? raw.policy : {})
    });

    const checkpointsByWeek = {};
    if (raw && raw.checkpoints_by_week && typeof raw.checkpoints_by_week === "object") {
      for (const [k, v] of Object.entries(raw.checkpoints_by_week)) {
        const wk = Number(v && v.week != null ? v.week : k);
        if (Number.isFinite(wk) && wk >= 1 && v && typeof v === "object") {
          checkpointsByWeek[wk] = v;
        }
      }
    }
    if (raw && Array.isArray(raw.checkpoints)) {
      for (const cp of raw.checkpoints) {
        const wk = Number(cp && cp.week);
        if (Number.isFinite(wk) && wk >= 1 && !checkpointsByWeek[wk]) {
          checkpointsByWeek[wk] = cp;
        }
      }
    }

    let currentWeek = 1;
    if (hasCalendar) {
      const serverCurrent = Number(raw.current_week);
      if (Number.isFinite(serverCurrent) && serverCurrent >= 1) {
        currentWeek = Math.min(totalWeeks, Math.round(serverCurrent));
      } else {
        const curEntry = raw.schedule.find((s) => s && s.is_current);
        if (curEntry && curEntry.week) {
          currentWeek = Math.min(totalWeeks, Math.round(Number(curEntry.week)));
        } else {
          const unlockedPast = raw.schedule.filter((s) => s && s.unlocked && !s.is_future);
          if (unlockedPast.length) {
            currentWeek = Math.min(totalWeeks, Math.max(...unlockedPast.map((s) => Number(s.week) || 1)));
          }
        }
      }
    } else {
      // Fallback without calendar: derive current week from existing progression
      const worlds = getWorlds(ctx);
      const st = getState(ctx);
      currentWeek = 1;
      for (const w of worlds) {
        const wk = Number(w.n || w.week || 1);
        const u = isWeekUnlockedFallback(wk, worlds, st, isTeacher || isReview);
        if (u) {
          currentWeek = wk;
          const parts = getWeekParts(wk, ctx);
          if (parts.coreTotal > 0 && parts.coreDone < parts.coreTotal) break;
        }
      }
    }

    const classId = (raw && raw.class_id)
      || (globalThis.PQCloud && typeof PQCloud.getActiveClassId === "function" ? PQCloud.getActiveClassId(cid) : null);

    // Merge server diagnostics with locally saved diagnostics (for immediate "Next for you" updates before server refetch)
    const mergedDiagnostics = [];
    const seenDiagIds = new Set();
    if (raw && Array.isArray(raw.diagnostics)) {
      for (const d of raw.diagnostics) {
        if (!d || typeof d !== "object") continue;
        const did = String(d.diagnostic_id || "");
        if (did) seenDiagIds.add(did);
        mergedDiagnostics.push(d);
      }
    }
    const localSt = getState(ctx);
    if (localSt && localSt.diagnostics && typeof localSt.diagnostics === "object") {
      for (const [did, d] of Object.entries(localSt.diagnostics)) {
        if (!d || typeof d !== "object") continue;
        const key = String(d.diagnostic_id || did || "");
        if (key && seenDiagIds.has(key)) continue;
        if (key) seenDiagIds.add(key);
        mergedDiagnostics.push(d);
      }
    }

    return {
      courseId: cid,
      classId,
      displayName: (raw && raw.display_name) || null,
      isTeacher,
      isReview,
      hasCalendar,
      hasServerPacing: Boolean(raw && raw.ok === true && (raw.class_id || raw.has_calendar !== undefined || raw.policy)),
      checkpointsEnabled: !isReview,
      calendar: (raw && raw.calendar) || null,
      schedule: (raw && Array.isArray(raw.schedule)) ? raw.schedule : [],
      scheduleByWeek,
      currentWeek,
      totalWeeks,
      policy,
      checkpointsByWeek,
      grade: (raw && raw.grade) || null,
      diagnostics: mergedDiagnostics,
      grantingClasses: (raw && Array.isArray(raw.granting_classes)) ? raw.granting_classes : []
    };
  }

  function isWeekUnlockedFallback(weekNum, worlds, st, bypass) {
    if (bypass || weekNum <= 1 || (st && st.settings && st.settings.unlockAll)) return true;
    const w = worlds.find((x) => Number(x.n || x.week) === weekNum);
    if (!w) return true;
    const ms = Array.isArray(w.missions) ? w.missions : [];
    if (ms.length === 0) return true; // Previewable coming-soon roadmap week
    if (ms.some((m) => isItemSolved(m, st))) return true;
    for (const later of worlds) {
      if (Number(later.n || later.week) > weekNum && Array.isArray(later.missions) && later.missions.some((m) => isItemSolved(m, st))) {
        return true;
      }
    }
    const prev = worlds.find((x) => Number(x.n || x.week) === weekNum - 1);
    if (!prev || !Array.isArray(prev.missions) || prev.missions.length === 0) return true;
    const prevDone = prev.missions.filter((m) => isItemSolved(m, st)).length;
    return prevDone >= Math.ceil(prev.missions.length / 2);
  }

  function isWeekUnlocked(weekNum, ctx = {}) {
    const wk = Math.max(1, Math.round(Number(weekNum) || 1));
    const eff = ctx._eff || getEffectivePacing(ctx);
    const entry = eff.scheduleByWeek[wk] || null;
    const base = {
      week: wk,
      hasCalendar: eff.hasCalendar,
      isReview: eff.isReview,
      isTeacher: eff.isTeacher,
      openDate: (entry && entry.open_date) || null,
      openAt: (entry && entry.open_at) || null,
      dueDate: (entry && entry.due_date) || null,
      dueAt: (entry && entry.due_at) || null,
      isExamWeek: Boolean(entry && entry.is_exam_week),
      override: (entry && entry.override) || null,
      isCurrent: entry ? Boolean(entry.is_current) : wk === eff.currentWeek,
      isPast: entry ? Boolean(entry.is_past) : wk < eff.currentWeek,
      isFuture: entry ? Boolean(entry.is_future) : wk > eff.currentWeek
    };

    if (eff.isTeacher) {
      return { ...base, unlocked: true, reason: "teacher" };
    }
    if (eff.isReview) {
      return { ...base, unlocked: true, reason: "review" };
    }
    if (eff.hasCalendar) {
      if (entry) {
        const unlocked = entry.unlocked === true;
        return {
          ...base,
          unlocked,
          reason: unlocked
            ? (entry.override === "open" ? "teacher_open" : "calendar_open")
            : (entry.override === "locked" ? "teacher_locked" : "future_locked")
        };
      }
      // If calendar is active and a week has no schedule entry beyond current_week, fail closed
      const unlocked = wk <= eff.currentWeek;
      return { ...base, unlocked, reason: unlocked ? "calendar_open" : "future_locked" };
    }

    const worlds = getWorlds(ctx);
    const st = getState(ctx);
    const unlocked = isWeekUnlockedFallback(wk, worlds, st, false);
    return { ...base, unlocked, reason: unlocked ? "progression_open" : "progression_locked" };
  }

  // ---------------------------------------------------------------------------
  // 4. Plain English Date & Due Formatting
  // ---------------------------------------------------------------------------

  const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function parseDateLike(val) {
    if (!val) return null;
    if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val;
    const s = String(val).trim();
    if (!s) return null;
    // Handle pure YYYY-MM-DD safely without timezone shift surprises
    const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (isoDate) {
      return new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]), 12, 0, 0);
    }
    const parsed = new Date(s);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  function formatDateShort(val) {
    const d = parseDateLike(val);
    if (!d) return "";
    return SHORT_MONTHS[d.getMonth()] + " " + d.getDate();
  }

  function formatDueHint(dueAt, nowVal) {
    const due = parseDateLike(dueAt);
    if (!due) return "";
    const now = nowVal ? parseDateLike(nowVal) : new Date();
    if (!now) return "Due " + formatDateShort(due);
    const diffMs = due.getTime() - now.getTime();
    if (diffMs < 0) return "Past due";
    const diffHours = diffMs / 3600000;
    if (diffHours <= 24) {
      const sameDay = due.getFullYear() === now.getFullYear() && due.getMonth() === now.getMonth() && due.getDate() === now.getDate();
      return sameDay ? "Due today" : "Due tomorrow";
    }
    const diffDays = Math.ceil(diffHours / 24);
    if (diffDays <= 1) return "Due tomorrow";
    if (diffDays <= 6) return "Due in " + diffDays + " days";
    return "Due " + formatDateShort(due);
  }

  // ---------------------------------------------------------------------------
  // 5. Core-By-Week Summary, Review Cards, & Student Weekly Progress (NO Rankings!)
  // ---------------------------------------------------------------------------

  function buildCoreProgressMap(ctx = {}) {
    const worlds = getWorlds(ctx);
    const totalWeeks = worlds.length || getTotalWeeks(ctx);
    const out = {};
    for (let wk = 1; wk <= totalWeeks; wk++) {
      const parts = getWeekParts(wk, ctx);
      if (parts.coreTotal > 0 || parts.all.length > 0) {
        out[String(wk)] = { done: parts.coreDone, total: parts.coreTotal };
      }
    }
    return out;
  }

  function checkpointDisplayStatus(cp, dueAt, nowDate) {
    if (cp && cp.excused) return { code: "excused", label: "Excused", tone: "blue" };
    const status = String((cp && cp.status) || "").toLowerCase();
    const attempts = Number((cp && cp.attempt_count) || 0);
    if (status === "submitted") return { code: "submitted", label: "Submitted", tone: "ok" };
    if (status === "late") return { code: "late", label: "Late", tone: "warn" };
    if (status === "in_progress") return { code: "in_progress", label: "In progress", tone: "blue" };
    if (attempts > 0) {
      return cp.is_late
        ? { code: "late", label: "Late", tone: "warn" }
        : { code: "submitted", label: "Submitted", tone: "ok" };
    }
    const due = parseDateLike(dueAt || (cp && cp.due_at));
    if (cp && cp.is_missing) return { code: "missing", label: "Missing", tone: "bad" };
    if (due && nowDate && due.getTime() < nowDate.getTime()) {
      return { code: "missing", label: "Missing", tone: "bad" };
    }
    return { code: "not_started", label: "Not started", tone: "" };
  }

  function collectRecordedMisconceptions(st, C) {
    const out = [];
    const seen = new Set();
    const misCatalog = (C && C.mis) || {};
    const misObj = (st && st.misconceptions && typeof st.misconceptions === "object") ? st.misconceptions : {};
    for (const [tag, rec] of Object.entries(misObj)) {
      if (!tag) continue;
      const count = typeof rec === "number" ? rec : Number(rec && rec.count) || 0;
      if (count <= 0) continue;
      seen.add(tag);
      const meta = misCatalog[tag] || null;
      out.push({
        tag,
        name: (meta && meta.name) || tag.replace(/[_-]+/g, " "),
        fix: (meta && meta.fix) || "",
        count,
        week: (rec && Number(rec.week)) || null,
        lastAt: (rec && rec.last_at) ? Date.parse(rec.last_at) || 0 : 0,
        skills: (meta && Array.isArray(meta.skills)) ? meta.skills : []
      });
    }
    const oldMis = (st && st.mis && typeof st.mis === "object") ? st.mis : {};
    for (const [tag, rec] of Object.entries(oldMis)) {
      if (!tag || seen.has(tag)) continue;
      const count = typeof rec === "number" ? rec : Number(rec && rec.n) || 0;
      if (count <= 0) continue;
      const meta = misCatalog[tag] || null;
      out.push({
        tag,
        name: (meta && meta.name) || tag.replace(/[_-]+/g, " "),
        fix: (meta && meta.fix) || "",
        count,
        week: null,
        lastAt: (rec && Number(rec.t)) || 0,
        skills: (meta && Array.isArray(meta.skills)) ? meta.skills : []
      });
    }
    out.sort((a, b) => b.count - a.count || b.lastAt - a.lastAt);
    return out;
  }

  const DEFAULT_MIS_SKILL_MAP = Object.freeze({
    strnum: ["io", "str"],
    assigncompare: ["cond"],
    elif: ["cond"],
    precedence: ["cond"],
    infinite: ["while"],
    offbyone: ["for", "list"],
    initacc: ["for", "list"],
    printreturn: ["func"],
    index: ["str", "list"],
    alias: ["list"],
    keyerr: ["dict"],
    zerodiv: ["cond"],
    scope: ["func"],
    truthy: ["cond"],
    boundary: ["cond"],
    empty: ["list", "str"],
    value: ["io", "file"],
    exceptions: ["file"],
    immutable: ["str"],
    intdiv: ["vars"],
    nested: ["for"]
  });

  function collectReviewCards(ctx, eff, partsByWeek, nowDate) {
    const st = getState(ctx);
    const C = getCatalog(ctx);
    const pk = getActivePack(ctx);
    const nowMs = nowDate ? nowDate.getTime() : Date.now();
    const SPACED_DUE_MS = 2 * 86400000; // 2 days before clean work becomes due for spaced review
    const unlockedWeeks = [];
    const unlockedItems = [];
    const unlockedWeekSet = new Set();

    for (let wk = 1; wk <= eff.totalWeeks; wk++) {
      const lock = isWeekUnlocked(wk, { ...ctx, _eff: eff });
      if (!lock.unlocked) continue;
      unlockedWeeks.push(wk);
      unlockedWeekSet.add(wk);
      const p = partsByWeek[wk];
      if (p) {
        for (const it of p.all) {
          if (it._part !== "checkpoint") unlockedItems.push(it);
        }
      }
    }

    const cards = [];
    const seenIds = new Set();
    const pushCard = (card) => {
      if (!card) return;
      const dedupKey = card.key || (card.item ? ("item:" + canonicalIdOf(card.item)) : ("route:" + card.route));
      if (seenIds.has(dedupKey)) return;
      seenIds.add(dedupKey);
      cards.push(card);
    };

    // Step 4: Cross-course prerequisite review suggestions (highest priority inside Priority 4)
    let cross = [];
    if (ctx && Array.isArray(ctx.crossCourseReviewSuggestions)) {
      cross = ctx.crossCourseReviewSuggestions;
    } else if (!eff.isReview && globalThis.PQReviewBridge && typeof PQReviewBridge.buildCrossCourseSuggestions === "function") {
      try {
        cross = PQReviewBridge.buildCrossCourseSuggestions({
          courseId: eff.courseId,
          classId: eff.classId,
          pack: pk,
          catalog: C,
          state: st,
          pacing: getCachedServerPacing(ctx),
          diagnostics: eff.diagnostics,
          currentWeek: eff.currentWeek,
          hasCalendar: eff.hasCalendar,
          isReview: eff.isReview,
          reviewCourses: ctx && ctx.reviewCourses,
          reviewPacks: ctx && ctx.reviewPacks
        }) || [];
      } catch {}
    }
    for (const sug of cross) {
      if (!sug || typeof sug !== "object") continue;
      const revCourseId = sug.reviewCourseId || sug.courseId || null;
      const revShort = sug.reviewCourseShortTitle || (revCourseId ? String(revCourseId).toUpperCase() : "Review");
      pushCard({
        key: "cross:" + (revCourseId || "") + ":" + (sug.skillId || "") + ":" + (sug.itemId || sug.id || sug.title || ""),
        source: "cross_course",
        isCrossCourse: true,
        courseId: revCourseId,
        reviewCourseId: revCourseId,
        reviewCourseShortTitle: revShort,
        reviewCourseTitle: sug.reviewCourseTitle || revShort,
        itemId: sug.itemId || sug.id || null,
        skillId: sug.skillId || null,
        skillLabel: sug.skillLabel || sug.skillId || null,
        triggerSource: sug.triggerSource || "cross_course",
        week: sug.week || null,
        title: sug.title || "Prerequisite review",
        reason: sug.reason || ("Review " + (sug.skillLabel || "prerequisite skill") + " in " + revShort),
        route: sug.route || null,
        returnCourseId: sug.returnCourseId || eff.courseId,
        returnCourseShortTitle: sug.returnCourseShortTitle || null,
        returnCourseTitle: sug.returnCourseTitle || null,
        returnClassId: sug.returnClassId || eff.classId || null,
        returnItemId: sug.returnItemId || null,
        returnItemTitle: sug.returnItemTitle || null,
        returnHash: sug.returnHash || "#home",
        suggestion: sug,
        item: sug.item || null
      });
    }

    // 1. Recorded misconceptions matched to unlocked items
    const packMisSkills = (pk && pk.modes && pk.modes.misSkills) || {};
    const misList = collectRecordedMisconceptions(st, C);
    for (const m of misList.slice(0, 3)) {
      const sks = (m.skills && m.skills.length) ? m.skills : (packMisSkills[m.tag] || DEFAULT_MIS_SKILL_MAP[m.tag] || []);
      const match = unlockedItems.find((it) => {
        if (m.week && resolveItemWeek(it, 1) !== m.week) return false;
        return Array.isArray(it.skills) && it.skills.some((s) => sks.includes(s));
      }) || unlockedItems.find((it) => Array.isArray(it.skills) && it.skills.some((s) => sks.includes(s)))
        || (m.week ? unlockedItems.find((it) => resolveItemWeek(it, 1) === m.week && !it._done) : null);
      if (match) {
        pushCard({
          key: "mis:" + m.tag + ":" + canonicalIdOf(match),
          source: "misconception",
          misconceptionTag: m.tag,
          week: resolveItemWeek(match, eff.currentWeek),
          title: itemDisplayTitle(match),
          reason: "Review misconception: " + m.name,
          route: routeForItem(match),
          item: match
        });
      }
    }

    // 2. Due spaced-review items from deck-mastery.js strictly within earlier unlocked weeks (w < currentWeek)
    // Only include earlier weeks that are genuinely due (stale >= 2 days, unresolved errors, or low accuracy)
    // so fast students who cleanly mastered earlier + current work today advance to Priority 5 (PRACTICE/CHALLENGE).
    const evMap = (st && st.evidence && typeof st.evidence === "object") ? st.evidence : {};
    const doneMap = (st && st.done && typeof st.done === "object") ? st.done : {};
    const itemLastSolvedMs = (it) => {
      const ck = canonicalIdOf(it);
      const ev = evMap[ck] || evMap[it.id];
      const d = doneMap[ck] || doneMap[it.id];
      const tEv = ev && ev.solvedAt ? Number(ev.solvedAt) : 0;
      const tDone = d && d.t ? Number(d.t) : 0;
      return Math.max(Number.isFinite(tEv) ? tEv : 0, Number.isFinite(tDone) ? tDone : 0);
    };
    const itemHasUnresolvedError = (it) => {
      const ck = canonicalIdOf(it);
      const ev = evMap[ck] || evMap[it.id];
      if (!ev) return false;
      if (ev.attempts > 0 && !ev.solvedAt) return true;
      if (Array.isArray(ev.errorTypes) && ev.errorTypes.length > 0 && (ev.attempts || 0) > (ev.solvedCount || 0)) return true;
      return false;
    };

    if (globalThis.PQDeck && typeof PQDeck.pickSpacedReview === "function" && eff.currentWeek >= 2 && unlockedItems.length) {
      const dueEarlierWeeks = new Set();
      for (let wk = 1; wk < eff.currentWeek; wk++) {
        if (!unlockedWeekSet.has(wk)) continue;
        const wkParts = partsByWeek[wk];
        if (!wkParts || !wkParts.all.length) continue;
        let lastWeekSolvedMs = 0;
        let hasError = false;
        for (const it of wkParts.all) {
          const ts = itemLastSolvedMs(it);
          if (ts > lastWeekSolvedMs) lastWeekSolvedMs = ts;
          if (itemHasUnresolvedError(it)) hasError = true;
        }
        let mastery = null;
        if (globalThis.PQMastery && typeof PQMastery.computeTopicMastery === "function") {
          try {
            const topicRef = (wkParts.world && wkParts.world.topicId) || wk;
            mastery = PQMastery.computeTopicMastery(topicRef, st, unlockedItems);
          } catch {}
        }
        const mLastMs = mastery && mastery.lastSolvedAt ? Number(mastery.lastSolvedAt) : 0;
        const latestMs = Math.max(lastWeekSolvedMs, Number.isFinite(mLastMs) ? mLastMs : 0);
        const isStale = latestMs > 0 && (nowMs - latestMs) >= SPACED_DUE_MS;
        const isWeakMastery = Boolean(
          mastery &&
          mastery.attempts > 0 &&
          mastery.state !== "Mastered" &&
          mastery.state !== "Strong" &&
          (mastery.accuracy < 80 || (Array.isArray(mastery.errorTypes) && mastery.errorTypes.length > 0))
        );
        if (isStale || hasError || isWeakMastery) {
          dueEarlierWeeks.add(wk);
        }
      }

      if (dueEarlierWeeks.size > 0) {
        const duePool = unlockedItems.filter((it) => {
          const wk = resolveItemWeek(it, 1);
          if (!dueEarlierWeeks.has(wk)) return false;
          const ts = itemLastSolvedMs(it);
          if (ts > 0 && (nowMs - ts) < SPACED_DUE_MS && !itemHasUnresolvedError(it)) return false;
          return true;
        });
        if (duePool.length > 0) {
          const spaced = PQDeck.pickSpacedReview(duePool, eff.currentWeek, st, 4, { bucket: "pacing-review" });
          for (const it of spaced || []) {
            const wk = resolveItemWeek(it, 1);
            if (!dueEarlierWeeks.has(wk)) continue;
            const w = partsByWeek[wk] && partsByWeek[wk].world;
            const topicLabel = (w && (w.shortTitle || w.name)) || ("Week " + wk);
            pushCard({
              source: "spaced_review",
              week: wk,
              title: itemDisplayTitle(it),
              reason: "Review due: " + topicLabel,
              route: routeForItem(it),
              item: it
            });
          }
        }
      }
    }

    // 3. Weak topics/skills from PQMastery.computeReadiness & ungraded placement diagnostics strictly within unlocked weeks
    const diagWeakSkillSet = new Set();
    for (const diag of (eff.diagnostics || [])) {
      if (diag && Array.isArray(diag.weak_skills)) {
        for (const sk of diag.weak_skills) {
          if (sk) diagWeakSkillSet.add(String(sk));
        }
      }
    }
    if (diagWeakSkillSet.size > 0) {
      for (const it of unlockedItems) {
        if (it._done) continue;
        if (Array.isArray(it.skills) && it.skills.some((s) => diagWeakSkillSet.has(String(s)))) {
          const wk = resolveItemWeek(it, 1);
          const skId = it.skills.find((s) => diagWeakSkillSet.has(String(s)));
          const skMeta = (C && Array.isArray(C.skills)) ? C.skills.find((x) => x && x.id === skId) : null;
          pushCard({
            source: "diagnostic_weak_skill",
            week: wk,
            skillId: skId,
            title: itemDisplayTitle(it),
            reason: "Review weak skill: " + ((skMeta && skMeta.name) || skId),
            route: routeForItem(it),
            item: it
          });
          if (cards.length >= 6) break;
        }
      }
    }

    if (globalThis.PQMastery && typeof PQMastery.computeReadiness === "function" && unlockedItems.length) {
      try {
        const readiness = PQMastery.computeReadiness(st, unlockedItems);
        const weakTopics = (readiness && Array.isArray(readiness.byWeek) ? readiness.byWeek : [])
          .filter((w) => {
            if (!unlockedWeekSet.has(Number(w.week)) || w.attempts <= 0) return false;
            if (w.accuracy < 75) return true;
            if (Array.isArray(w.errorTypes) && w.errorTypes.length > 0 && w.accuracy < 90) return true;
            return false;
          })
          .sort((a, b) => a.accuracy - b.accuracy || a.week - b.week);
        for (const wt of weakTopics.slice(0, 3)) {
          const wk = Number(wt.week);
          const wkParts = partsByWeek[wk];
          const cand = wkParts
            ? (wkParts.practice.find((x) => !x._done) || wkParts.core.find((x) => !x._done) || wkParts.practice[0] || wkParts.core[0])
            : null;
          if (cand) {
            pushCard({
              source: "weak_skill",
              week: wk,
              topicId: wt.topicId,
              title: itemDisplayTitle(cand),
              reason: "Review weak skill: " + (wt.shortTitle || ("Week " + wk)),
              route: routeForItem(cand),
              item: cand
            });
          }
        }
      } catch {}
    }

    return cards;
  }

  function computeStudentProgress(ctx = {}) {
    const nowDate = ctx.now ? (parseDateLike(ctx.now) || new Date()) : new Date();
    const eff = ctx._eff || getEffectivePacing(ctx);
    const worlds = getWorlds(ctx);
    const totalWeeks = worlds.length || eff.totalWeeks;
    const partsByWeek = {};
    const locksByWeek = {};

    for (let wk = 1; wk <= totalWeeks; wk++) {
      partsByWeek[wk] = getWeekParts(wk, ctx);
      locksByWeek[wk] = isWeekUnlocked(wk, { ...ctx, _eff: eff });
    }

    const pk = getActivePack(ctx);
    const C = getCatalog(ctx);
    const builtSummary = (globalThis.PQReviewBridge && typeof PQReviewBridge.getBuiltWeeksSummary === "function")
      ? PQReviewBridge.getBuiltWeeksSummary(pk, C)
      : null;

    let curWk = Math.max(1, Math.min(totalWeeks, eff.currentWeek));
    if (eff.isReview && builtSummary && builtSummary.builtWeekNums.length > 0) {
      const firstIncompleteBuilt = builtSummary.builtWeekNums.find((wk) => {
        const p = partsByWeek[wk];
        return p && p.coreTotal > 0 && p.coreDone < p.coreTotal;
      });
      curWk = firstIncompleteBuilt || builtSummary.builtWeekNums[0];
    }
    const curParts = partsByWeek[curWk] || getWeekParts(curWk, ctx);
    const curLock = locksByWeek[curWk] || isWeekUnlocked(curWk, { ...ctx, _eff: eff });

    // Earlier unlocked weeks with unfinished CORE (oldest week first)
    const behindWeeks = [];
    const catchUpItems = [];
    for (let wk = 1; wk < curWk; wk++) {
      const lock = locksByWeek[wk];
      const parts = partsByWeek[wk];
      if (!lock || !lock.unlocked || !parts) continue;
      if (parts.coreTotal <= 0) continue;
      const unfinished = parts.core.filter((x) => !x._done);
      if (unfinished.length > 0) {
        behindWeeks.push({
          week: wk,
          title: (parts.world && (parts.world.shortTitle || parts.world.name)) || ("Week " + wk),
          coreDone: parts.coreDone,
          coreTotal: parts.coreTotal,
          remainingCount: unfinished.length,
          items: unfinished
        });
        for (const it of unfinished) {
          catchUpItems.push({ week: wk, item: it, title: itemDisplayTitle(it), route: routeForItem(it) });
        }
      }
    }

    // Build student's OWN checkpoint rows across unlocked weeks (plus any week with an attempt)
    const checkpoints = [];
    let hasEarlierPendingCheckpoint = false;
    let currentCheckpointPendingSoon = false;

    for (let wk = 1; wk <= totalWeeks; wk++) {
      const lock = locksByWeek[wk];
      const cp = eff.checkpointsByWeek[wk] || null;
      const spec = getWeekCheckpointSpec(wk, ctx);
      const isVisible = eff.checkpointsEnabled && (lock.unlocked || (cp && Number(cp.attempt_count) > 0));
      if (!isVisible) continue;
      if (!spec.hasItems && !cp) continue;

      const dueAt = (cp && cp.due_at) || lock.dueAt || null;
      const dueDate = lock.dueDate || (dueAt ? formatDateShort(dueAt) : null);
      const maxAttempts = Number((cp && cp.max_attempts) || eff.policy.max_attempts || 2);
      const attemptCount = Number((cp && cp.attempt_count) || 0);
      const attemptsRemaining = cp && cp.attempts_remaining != null
        ? Math.max(0, Number(cp.attempts_remaining))
        : Math.max(0, maxAttempts - attemptCount);
      const disp = checkpointDisplayStatus(cp, dueAt, nowDate);
      const excused = Boolean(cp && cp.excused);
      const isExamWeek = Boolean(lock.isExamWeek);
      const dueParsed = parseDateLike(dueAt);
      const isPastDue = Boolean(dueParsed && dueParsed.getTime() < nowDate.getTime());
      const dueSoon = Boolean(dueParsed && (dueParsed.getTime() - nowDate.getTime()) <= 48 * 3600000);
      const hasSubmission = attemptCount > 0 && disp.code !== "in_progress";
      const canStart = Boolean(
        eff.checkpointsEnabled &&
        lock.unlocked &&
        spec.hasItems &&
        !excused &&
        !isExamWeek &&
        attemptsRemaining > 0
      );

      if (wk < curWk && !excused && !isExamWeek && !hasSubmission && spec.hasItems && isPastDue) {
        hasEarlierPendingCheckpoint = true;
      }
      if (wk === curWk && !excused && !isExamWeek && !hasSubmission && spec.hasItems && (isPastDue || dueSoon)) {
        currentCheckpointPendingSoon = true;
      }

      checkpoints.push({
        week: wk,
        title: spec.title,
        worldName: (partsByWeek[wk] && partsByWeek[wk].world && (partsByWeek[wk].world.shortTitle || partsByWeek[wk].world.name)) || ("Week " + wk),
        status: disp.code,
        statusLabel: disp.label,
        statusTone: disp.tone,
        effectiveScore: cp && cp.effective_score != null ? Number(cp.effective_score) : null,
        firstAttemptScore: cp && cp.first_attempt_score != null ? Number(cp.first_attempt_score) : null,
        attemptCount,
        maxAttempts,
        attemptsRemaining,
        dueAt,
        dueDate,
        dueHint: formatDueHint(dueAt, nowDate),
        isPastDue,
        dueSoon,
        isLate: Boolean(cp && cp.is_late),
        isMissing: disp.code === "missing",
        excused,
        excusedReason: (cp && cp.excused_reason) || null,
        isExamWeek,
        hasItems: spec.hasItems,
        hasSubmission,
        canStart,
        lastVariantIndex: cp && cp.last_variant_index != null ? Number(cp.last_variant_index) : null,
        activeAttemptId: (cp && cp.active_attempt_id) || null
      });
    }

    // Plain status label: EXACTLY "On track", "Catching up", or "Behind by N week(s)"
    let statusLabel = "On track";
    let statusTone = "ok";
    if (behindWeeks.length === 1) {
      statusLabel = "Behind by 1 week";
      statusTone = "warn";
    } else if (behindWeeks.length >= 2) {
      statusLabel = "Behind by " + behindWeeks.length + " weeks";
      statusTone = "bad";
    } else if (hasEarlierPendingCheckpoint || (currentCheckpointPendingSoon && curParts.coreDone < curParts.coreTotal)) {
      statusLabel = "Catching up";
      statusTone = "warn";
    }

    // Review cards due (strictly unlocked weeks)
    const reviewCards = collectReviewCards(ctx, eff, partsByWeek, nowDate);

    // Unlocked challenges (current unlocked week first, then past unlocked weeks — NEVER locked future weeks!)
    const unlockedChallenges = [];
    const challengeWeekOrder = [curWk];
    for (let wk = curWk - 1; wk >= 1; wk--) challengeWeekOrder.push(wk);
    for (let wk = curWk + 1; wk <= totalWeeks; wk++) {
      if (locksByWeek[wk] && locksByWeek[wk].unlocked) challengeWeekOrder.push(wk);
    }
    for (const wk of challengeWeekOrder) {
      const lock = locksByWeek[wk];
      const parts = partsByWeek[wk];
      if (!lock || !lock.unlocked || !parts) continue;
      const ordered = [...parts.challenge.filter((x) => !x._done), ...parts.challenge.filter((x) => x._done)];
      for (const it of ordered) {
        unlockedChallenges.push({
          week: wk,
          item: it,
          title: itemDisplayTitle(it),
          done: it._done,
          diff: resolveDiff(it),
          kindLabel: itemKindLabel(it),
          route: routeForItem(it)
        });
      }
    }

    const thisWeekCheckpoint = checkpoints.find((c) => c.week === curWk) || null;
    const coreByWeek = {};
    for (let wk = 1; wk <= totalWeeks; wk++) {
      const p = partsByWeek[wk];
      if (p && (p.coreTotal > 0 || p.all.length > 0)) {
        coreByWeek[String(wk)] = { done: p.coreDone, total: p.coreTotal };
      }
    }

    const progress = {
      courseId: eff.courseId,
      classId: eff.classId,
      displayName: eff.displayName,
      currentWeek: curWk,
      totalWeeks,
      hasCalendar: eff.hasCalendar,
      hasServerPacing: eff.hasServerPacing,
      isReview: eff.isReview,
      isTeacher: eff.isTeacher,
      checkpointsEnabled: eff.checkpointsEnabled,
      grantingClasses: eff.grantingClasses || [],
      builtWeeks: builtSummary ? builtSummary.builtWeekNums : [],
      builtWeeksCount: builtSummary ? builtSummary.builtCount : totalWeeks,
      hasUnbuiltWeeks: builtSummary ? builtSummary.hasUnbuiltWeeks : false,
      policy: eff.policy,
      statusLabel,
      statusTone,
      thisWeek: {
        week: curWk,
        title: (curParts.world && (curParts.world.shortTitle || curParts.world.name)) || ("Week " + curWk),
        coreDone: curParts.coreDone,
        coreTotal: curParts.coreTotal,
        corePct: curParts.coreTotal > 0 ? Math.round((curParts.coreDone / curParts.coreTotal) * 100) : 0,
        practiceDone: curParts.practiceDone,
        practiceTotal: curParts.practiceTotal,
        challengeDone: curParts.challengeDone,
        challengeTotal: curParts.challengeTotal,
        dueAt: curLock.dueAt,
        dueDate: curLock.dueDate,
        dueHint: formatDueHint(curLock.dueAt, nowDate),
        isExamWeek: curLock.isExamWeek,
        checkpoint: thisWeekCheckpoint
      },
      behindWeeks,
      catchUpItems,
      checkpoints,
      grade: eff.grade,
      diagnostics: eff.diagnostics,
      reviewCards,
      unlockedChallenges,
      coreByWeek,
      partsByWeek,
      locksByWeek
    };

    progress.nextForYou = pickNextForYouFromComputed(progress, ctx);
    return progress;
  }

  // ---------------------------------------------------------------------------
  // 6. "Next for you" Personal Path Engine (Exact 5-Tier Priority Order)
  // ---------------------------------------------------------------------------

  function pickNextForYouFromComputed(prog, ctx = {}) {
    const queue = [];
    const seenKeys = new Set();
    const pushAction = (act) => {
      if (!act) return;
      const key = act.key || (act.kind + ":" + (act.route || act.title));
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      queue.push(act);
    };

    const curWk = prog.currentWeek;
    const nowDate = ctx.now ? (parseDateLike(ctx.now) || new Date()) : new Date();

    // Priority 1: Open checkpoint due soon (unlocked, not excused, not completed, attempts remaining, nearest due date first)
    if (prog.checkpointsEnabled) {
      const openCheckpoints = prog.checkpoints
        .filter((cp) => {
          if (!cp.canStart || cp.excused || cp.isExamWeek || !cp.hasItems) return false;
          if (cp.hasSubmission) return false; // already submitted at least once
          // Prioritize checkpoints that have a due date within 7 days / past due, or when current week CORE is already done
          if (cp.isPastDue || cp.dueSoon) return true;
          if (cp.dueAt) {
            const d = parseDateLike(cp.dueAt);
            if (d && (d.getTime() - nowDate.getTime()) <= 7 * 86400000) return true;
          }
          // When no calendar due date exists, surface current week's checkpoint once current CORE is finished
          const wkParts = prog.partsByWeek[cp.week];
          if (cp.week === curWk && wkParts && wkParts.coreTotal > 0 && wkParts.coreDone >= wkParts.coreTotal) {
            return true;
          }
          return false;
        })
        .sort((a, b) => {
          const ta = a.dueAt ? (parseDateLike(a.dueAt)?.getTime() ?? Infinity) : Infinity;
          const tb = b.dueAt ? (parseDateLike(b.dueAt)?.getTime() ?? Infinity) : Infinity;
          return ta - tb || a.week - b.week;
        });

      for (const cp of openCheckpoints) {
        const dueReason = cp.isPastDue
          ? ("Week " + cp.week + " checkpoint is past due")
          : cp.dueHint
            ? ("Checkpoint " + cp.dueHint.toLowerCase())
            : ("Week " + cp.week + " checkpoint is open");
        pushAction({
          key: "checkpoint:" + cp.week,
          priority: 1,
          kind: "checkpoint",
          part: "checkpoint",
          week: cp.week,
          title: "Week " + cp.week + " Checkpoint",
          reason: dueReason,
          cta: cp.attemptCount > 0 ? "Continue" : "Start",
          route: "checkpoint-" + cp.week
        });
      }
    }

    // Priority 2: Unfinished CORE of the current week
    const curParts = prog.partsByWeek[curWk];
    if (curParts && prog.locksByWeek[curWk] && prog.locksByWeek[curWk].unlocked) {
      const unfinishedCurCore = curParts.core.filter((x) => !x._done);
      for (const it of unfinishedCurCore) {
        pushAction({
          key: "core:" + canonicalIdOf(it),
          priority: 2,
          kind: "core",
          part: "core",
          week: curWk,
          item: it,
          title: itemDisplayTitle(it),
          reason: "Finish Week " + curWk + " CORE (" + curParts.coreDone + "/" + curParts.coreTotal + " done)",
          cta: curParts.coreDone > 0 ? "Continue" : "Start",
          route: routeForItem(it)
        });
      }
    }

    // Priority 3: CORE of earlier weeks missed (catch-up, oldest week first)
    for (const cItem of prog.catchUpItems) {
      pushAction({
        key: "catchup:" + canonicalIdOf(cItem.item),
        priority: 3,
        kind: "catchup",
        part: "core",
        week: cItem.week,
        item: cItem.item,
        title: cItem.title,
        reason: "Catch up on Week " + cItem.week + " CORE",
        cta: "Start",
        route: cItem.route
      });
    }

    // Priority 4: Review of weak skills, recorded misconceptions, spaced-review cards & Step 4 cross-course suggestions
    for (const rc of prog.reviewCards) {
      const isCross = Boolean(rc.isCrossCourse || rc.source === "cross_course");
      pushAction({
        key: rc.key || ("review:" + (rc.route || rc.title)),
        priority: 4,
        kind: "review",
        part: "practice",
        source: rc.source,
        isCrossCourse: isCross,
        week: rc.week,
        courseId: rc.courseId || rc.reviewCourseId || null,
        reviewCourseId: rc.reviewCourseId || rc.courseId || null,
        reviewCourseShortTitle: rc.reviewCourseShortTitle || null,
        reviewCourseTitle: rc.reviewCourseTitle || null,
        itemId: rc.itemId || (rc.item && canonicalIdOf(rc.item)) || null,
        skillId: rc.skillId || null,
        skillLabel: rc.skillLabel || null,
        triggerSource: rc.triggerSource || null,
        returnCourseId: rc.returnCourseId || null,
        returnCourseShortTitle: rc.returnCourseShortTitle || null,
        returnCourseTitle: rc.returnCourseTitle || null,
        returnClassId: rc.returnClassId || null,
        returnItemId: rc.returnItemId || null,
        returnItemTitle: rc.returnItemTitle || null,
        returnHash: rc.returnHash || null,
        suggestion: rc.suggestion || null,
        misconceptionTag: rc.misconceptionTag || null,
        item: rc.item || null,
        title: rc.title,
        reason: rc.reason,
        cta: isCross ? ("Review in " + (rc.reviewCourseShortTitle || String(rc.reviewCourseId || rc.courseId || "").toUpperCase())) : "Start",
        route: rc.route || (rc.item ? routeForItem(rc.item) : "home")
      });
    }

    // Priority 5a: PRACTICE (current unlocked week first, then past unlocked weeks — NEVER locked future weeks!)
    const unlockedWeekOrder = [curWk];
    for (let wk = curWk - 1; wk >= 1; wk--) unlockedWeekOrder.push(wk);
    for (let wk = curWk + 1; wk <= prog.totalWeeks; wk++) {
      if (prog.locksByWeek[wk] && prog.locksByWeek[wk].unlocked) unlockedWeekOrder.push(wk);
    }

    for (const wk of unlockedWeekOrder) {
      const lock = prog.locksByWeek[wk];
      const parts = prog.partsByWeek[wk];
      if (!lock || !lock.unlocked || !parts) continue;
      for (const it of parts.practice.filter((x) => !x._done).slice(0, 3)) {
        pushAction({
          key: "practice:" + canonicalIdOf(it),
          priority: 5,
          kind: "practice",
          part: "practice",
          week: wk,
          item: it,
          title: itemDisplayTitle(it),
          reason: "Practice Week " + wk + " skills",
          cta: "Start",
          route: routeForItem(it)
        });
      }
    }

    // Priority 5b: CHALLENGE (current unlocked week first, then past unlocked weeks — NEVER locked future weeks!)
    for (const ch of prog.unlockedChallenges.filter((x) => !x.done).slice(0, 6)) {
      pushAction({
        key: "challenge:" + canonicalIdOf(ch.item),
        priority: 5,
        kind: "challenge",
        part: "challenge",
        week: ch.week,
        item: ch.item,
        title: ch.title,
        reason: "Try a Week " + ch.week + " challenge",
        cta: "Start",
        route: ch.route
      });
    }

    return {
      primary: queue[0] || null,
      queue: queue.slice(0, 8)
    };
  }

  function pickNextForYou(ctx = {}) {
    const prog = computeStudentProgress(ctx);
    return prog.nextForYou;
  }

  // ---------------------------------------------------------------------------
  // 7. Checkpoint Submission Builder (Zero Client-Side Grades!)
  // ---------------------------------------------------------------------------

  function buildCheckpointSubmissionItem(item, response = {}) {
    const itemId = canonicalIdOf(item) || (item && item.id) || "";
    const mode = checkpointSubmissionMode(item);
    const out = {
      item_id: String(itemId),
      mode
    };
    if (mode === "quiz") {
      out.answer = response.answer != null ? String(response.answer) : "";
    } else if (mode === "bug") {
      out.line = Math.round(Number(response.line) || 0);
      out.answer = String(out.line);
      if (Array.isArray(response.results)) out.results = response.results;
    } else if (mode === "decompose") {
      out.steps = Array.isArray(response.steps) ? response.steps.map((s) => String(s)) : [];
    } else if (mode === "measure_ops") {
      out.results = Array.isArray(response.results) ? response.results : [];
      out.ops = Math.max(0, Math.round(Number(response.ops) || 0));
      if (response.growth_class != null) out.growth_class = String(response.growth_class);
      if (Array.isArray(response.points)) out.points = response.points;
    } else {
      out.results = Array.isArray(response.results) ? response.results : [];
      out.ops = Math.max(0, Math.round(Number(response.ops) || 0));
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Frozen, Non-Writable Public Export (`window.PQPacing`)
  // ---------------------------------------------------------------------------

  const api = Object.freeze({
    PARTS,
    PART_META,
    DEFAULT_POLICY,
    normalizeItemPart,
    canonicalIdOf,
    isItemSolved,
    routeForItem,
    itemDisplayTitle,
    itemKindLabel,
    getWeekParts,
    getWeekCheckpointSpec,
    checkpointSubmissionMode,
    buildCheckpointSubmissionItem,
    getEffectivePacing,
    isWeekUnlocked,
    buildCoreProgressMap,
    computeStudentProgress,
    pickNextForYou,
    formatDateShort,
    formatDueHint
  });

  try {
    Object.defineProperty(globalThis, "PQPacing", {
      value: api,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch {
    globalThis.PQPacing = api;
  }
})();
