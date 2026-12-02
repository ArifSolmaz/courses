// PyQuest Platform — Computer Programming I (CP1) Course Pack Manifest
// Preserves 100% of CP1 item, mission, world, bug, bot, parsons, golf, professor,
// bugbot, escape, boss, badge, and skin IDs.
// PUBLIC REPOSITORY FILE: ZERO answers, solutions, hidden tests, or class codes.
(() => {
  "use strict";

  const packData = (globalThis.__PQ_PACK_DATA__ && globalThis.__PQ_PACK_DATA__.cp1) || {};
  const coreCatalog = packData.coreCatalog || {};
  const matrix = packData.matrix || null;
  const expansion = packData.expansion || globalThis.PQ_EXPANSION || null;
  const coach = packData.coach || {
    TOPICS: {},
    WEEK_TO_TOPICS: {},
    WEEK_TOPIC_MAP: {},
    WEEK_ORDER: [],
    WEEK_NUM_TO_TOPIC_ID: [""],
    topics: {},
    weekToTopics: {},
    weekOrder: [],
    weekNumToTopicId: [""]
  };

  function getBanks() {
    const pd = globalThis.__PQ_PACK_DATA__ && globalThis.__PQ_PACK_DATA__.cp1;
    if (pd && pd.banks && Object.keys(pd.banks).length) return pd.banks;
    return globalThis.PQC_BANKS || {};
  }

  function deepClone(val) {
    if (val === null || typeof val !== "object") return val;
    if (Array.isArray(val)) return val.map(deepClone);
    const out = {};
    for (const k of Object.keys(val)) out[k] = deepClone(val[k]);
    return out;
  }

  function hydrateInto(targetPQC) {
    if (!targetPQC || typeof targetPQC !== "object") return targetPQC;

    // Reset CP1 expansion flags so repeated CP1 -> CP2 -> CP1 switches stay deterministic
    delete targetPQC._cp1LegacyAdded;
    delete targetPQC._cp1LegacyCaptured;
    delete targetPQC._cp1LegacyMissionsByWeek;
    delete targetPQC._cp1MergedChunkKeys;

    targetPQC.skills = deepClone(coreCatalog.skills || []);
    targetPQC.mis = deepClone(coreCatalog.mis || {});
    targetPQC.bank = deepClone(coreCatalog.bank || []);
    targetPQC.bugs = deepClone(coreCatalog.bugs || []);
    targetPQC.botApi = deepClone(coreCatalog.botApi || {});
    targetPQC.botLevels = deepClone(coreCatalog.botLevels || []);
    targetPQC.worlds = deepClone(coreCatalog.worlds || []);
    targetPQC.duelCats = deepClone(coreCatalog.duelCats || []);
    targetPQC.duelTiers = deepClone(coreCatalog.duelTiers || []);
    targetPQC.templates = deepClone(coreCatalog.templates || []);
    targetPQC.arenaBots = deepClone(coreCatalog.arenaBots || []);
    targetPQC.bugbot = deepClone(coreCatalog.bugbot || []);
    targetPQC.professor = deepClone(coreCatalog.professor || []);
    targetPQC.parsons = deepClone(coreCatalog.parsons || []);
    targetPQC.golf = deepClone(coreCatalog.golf || []);
    targetPQC.rooms = deepClone(coreCatalog.rooms || []);
    targetPQC.bosses = deepClone(coreCatalog.bosses || []);
    targetPQC.bossRules = deepClone(coreCatalog.bossRules || {});
    targetPQC.badges = deepClone(coreCatalog.badges || []);
    targetPQC.skins = deepClone(coreCatalog.skins || []);
    targetPQC.pre = deepClone(coreCatalog.pre || { examples: {} });
    targetPQC.decompose = [];
    targetPQC.codeBank = [];
    targetPQC.explain = [];
    targetPQC.FALLBACK_TOPIC_BY_WEEK = deepClone(coreCatalog.FALLBACK_TOPIC_BY_WEEK || []);
    targetPQC.QUIZ_ALIAS_MAP = deepClone(coreCatalog.QUIZ_ALIAS_MAP || {});
    targetPQC.TEACHER_SANDBOX_EXAMPLES = deepClone(coreCatalog.TEACHER_SANDBOX_EXAMPLES || []);

    if (expansion && typeof expansion.applyExpansion === "function") {
      expansion.applyExpansion(targetPQC, {
        matrix,
        banks: getBanks(),
        silent: true
      });
    }

    return targetPQC;
  }

  // Build an isolated merged CP1 catalog snapshot for the manifest's weeks, modes, and normalized items
  const snapshot = hydrateInto({});

  const DIFF_LABELS = ["", "basic", "intermediate", "challenging", "stretch"];
  const FORBIDDEN_PUBLIC_KEYS = new Set([
    "ans", "answer", "answers", "solution", "solutions", "why",
    "bugLine", "bugLines", "correct_order", "correctOrder",
    "expected", "hiddenTests", "hidden_tests", "refSolution", "reference"
  ]);

  function resolveActivityFamily(item) {
    if (!item || typeof item !== "object") return null;
    if (item.family) return item.family;
    if (item.activity_family) return item.activity_family;
    const id = String(item.id || "");
    if (/^sp-0?[1-9](?:-|$)/i.test(id) || (Number(item.sensorStage) >= 1 && Number(item.sensorStage) <= 9)) {
      return "sensor_project";
    }
    return null;
  }

  function sanitizeVisibleTests(tests) {
    if (!Array.isArray(tests)) return [];
    return tests.map((t) => {
      if (!t || typeof t !== "object") return null;
      const clean = {};
      if (t.name !== undefined) clean.name = t.name;
      if (t.stdin !== undefined) clean.stdin = t.stdin;
      if (t.expr !== undefined) clean.expr = t.expr;
      if (t.files !== undefined) clean.files = deepClone(t.files);
      return clean;
    }).filter(Boolean);
  }

  function normalizeItem(raw, defaults) {
    if (!raw || typeof raw !== "object" || !raw.id) return null;
    const wk = Number(raw.week || raw.w || (matrix ? matrix.resolveItemWeek(raw) : 1)) || 1;
    const weekMeta = (matrix && matrix.BY_WEEK && matrix.BY_WEEK[wk]) || null;
    const topicId = raw.topicId || raw.topic || (weekMeta && weekMeta.topicId) || "w01_vars";
    const diffNum = Math.max(1, Math.min(4, Number(raw.diff) || 1));
    const diffLabel = raw.difficulty || DIFF_LABELS[diffNum] || "basic";
    const prereqs = Array.isArray(raw.prerequisites)
      ? raw.prerequisites.slice()
      : (weekMeta && Array.isArray(weekMeta.prereqs) ? weekMeta.prereqs.slice() : []);
    const skills = Array.isArray(raw.skills)
      ? raw.skills.slice()
      : (weekMeta && Array.isArray(weekMeta.skills) ? weekMeta.skills.slice() : []);

    const isSensor = resolveActivityFamily(raw) === "sensor_project";
    const activityType = defaults.activity_type || raw.kind || raw.type || "code";
    const activityFamily = isSensor ? "sensor_project" : (defaults.activity_family || activityType);
    const part = isSensor ? "project" : (defaults.part || "practice");

    const prompt = raw.prompt || raw.task || raw.q || raw.promise || raw.story || raw.intro || "";
    const starterCode = raw.starter_code !== undefined
      ? raw.starter_code
      : (raw.starter !== undefined
          ? raw.starter
          : (raw.code !== undefined
              ? raw.code
              : (raw.buggy !== undefined
                  ? raw.buggy
                  : (raw.professor !== undefined ? raw.professor : ""))));

    const item = {
      id: raw.id,
      course_id: "cp1",
      week: wk,
      w: wk,
      part,
      topic: topicId,
      topicId,
      difficulty: diffNum,
      diff: diffNum,
      difficultyLabel: diffLabel,
      activity_type: activityType,
      activity_family: activityFamily,
      title: raw.title || raw.name || raw.id,
      prompt,
      starter_code: starterCode,
      prerequisites: prereqs,
      skills,
      grader: {
        rpc: defaults.rpc,
        mode: raw.mode || defaults.graderMode || activityType,
        harness: Boolean(defaults.harness),
        visible_tests: sanitizeVisibleTests(raw.tests)
      }
    };

    // Preserve safe public type-specific fields for rendering and compatibility
    const safePublicFields = [
      "kind", "type", "mode", "fn", "story", "symptom", "cognitive", "examTag",
      "options", "pool", "steps", "distractors", "hints", "files", "stdin",
      "demo", "demoTest", "examples", "maps", "api", "par", "coins", "short",
      "goal", "promise", "buggy", "sample", "professor", "objects", "door",
      "sensorStage", "xp"
    ];
    for (const key of safePublicFields) {
      if (raw[key] !== undefined && !FORBIDDEN_PUBLIC_KEYS.has(key)) {
        item[key] = deepClone(raw[key]);
      }
    }

    return item;
  }

  function buildNormalizedItems(cat) {
    const items = [];
    const seen = new Set();
    const pushItem = (raw, defaults) => {
      if (!raw || !raw.id || seen.has(raw.id)) return;
      const norm = normalizeItem(raw, defaults);
      if (!norm) return;
      seen.add(norm.id);
      items.push(norm);
    };

    // 1. Campaign inline code & parsons missions (preserves w1-*..w11-* legacy mission IDs)
    for (const w of cat.worlds || []) {
      for (const m of w.missions || []) {
        if (!m || !m.id) continue;
        if (m.type === "code" || (!m.type && m.task)) {
          pushItem(m, {
            part: "campaign",
            activity_type: "code",
            activity_family: "code",
            rpc: "grade_code_submission",
            graderMode: m.mode || (m.fn ? "function" : "program"),
            harness: true
          });
        } else if (m.type === "parsons" && Array.isArray(m.pool)) {
          pushItem(m, {
            part: "campaign",
            activity_type: "parsons",
            activity_family: "parsons",
            rpc: "grade_code_submission",
            graderMode: "parsons",
            harness: true
          });
        }
      }
    }

    // 2. Expanded coding bank (includes weekly practice + sp-01..sp-09 Sensor Project stages)
    for (const c of cat.codeBank || []) {
      pushItem(c, {
        part: "practice",
        activity_type: "code",
        activity_family: "code",
        rpc: "grade_code_submission",
        graderMode: c.mode || (c.fn ? "function" : "program"),
        harness: true
      });
    }

    // 3. Quiz bank (predict / exception / detective / concept)
    for (const q of cat.bank || []) {
      pushItem(q, {
        part: "practice",
        activity_type: q.kind || "predict",
        activity_family: "quiz",
        rpc: "grade_quiz_answer",
        graderMode: "quiz",
        harness: false
      });
    }

    // 4. Explain-why conceptual bank
    for (const ex of cat.explain || []) {
      pushItem(ex, {
        part: "practice",
        activity_type: "explain",
        activity_family: "explain",
        rpc: "grade_quiz_answer",
        graderMode: "quiz",
        harness: false
      });
    }

    // 5. Bug Hunt items
    for (const b of cat.bugs || []) {
      pushItem(b, {
        part: "practice",
        activity_type: "bug",
        activity_family: "bug",
        rpc: "grade_bug_line",
        graderMode: "bug",
        harness: true
      });
    }

    // 6. Plan & Build (Algorithm Decomposition)
    for (const d of cat.decompose || []) {
      pushItem(d, {
        part: "practice",
        activity_type: "decompose",
        activity_family: "decompose",
        rpc: "grade_decomposition",
        graderMode: "decompose",
        harness: false
      });
    }

    // 7. Parsons puzzles
    for (const p of cat.parsons || []) {
      pushItem(p, {
        part: "lab",
        activity_type: "parsons",
        activity_family: "parsons",
        rpc: "grade_code_submission",
        graderMode: "parsons",
        harness: true
      });
    }

    // 8. CodeBots levels
    for (const bot of cat.botLevels || []) {
      pushItem(bot, {
        part: "practice",
        activity_type: "bot",
        activity_family: "codebots",
        rpc: "client_bot",
        graderMode: "bot",
        harness: false
      });
    }

    // 9. Arena BugBot counterexample challenges
    for (const bb of cat.bugbot || []) {
      pushItem(bb, {
        part: "arena",
        activity_type: "bug",
        activity_family: "bugbot",
        rpc: "grade_bugbot_input",
        graderMode: "bugbot",
        harness: false
      });
    }

    // 10. Arena Beat-the-Professor efficiency challenges
    for (const prof of cat.professor || []) {
      pushItem(prof, {
        part: "arena",
        activity_type: "code",
        activity_family: "professor",
        rpc: "grade_code_submission",
        graderMode: "function",
        harness: true
      });
    }

    // 11. Puzzle Lab Code Golf
    for (const g of cat.golf || []) {
      pushItem(g, {
        part: "lab",
        activity_type: "code",
        activity_family: "golf",
        rpc: "grade_code_submission",
        graderMode: "function",
        harness: true
      });
    }

    // 12. Puzzle Lab Escape Rooms
    for (const r of cat.rooms || []) {
      pushItem(r, {
        part: "lab",
        activity_type: "predict",
        activity_family: "escape",
        rpc: "grade_quiz_answer",
        graderMode: "escape",
        harness: false
      });
    }

    return items;
  }

  const weeks = (snapshot.worlds || []).map((w) => {
    const meta = (matrix && matrix.BY_WEEK && matrix.BY_WEEK[w.n]) || {};
    return {
      week: w.n,
      n: w.n,
      id: w.id,
      worldId: w.id,
      topicId: w.topicId || meta.topicId || ("w" + String(w.n).padStart(2, "0")),
      name: w.name,
      title: w.topic || meta.title || w.name,
      shortTitle: w.shortTitle || meta.shortTitle || w.name,
      topic: w.topic || meta.title || w.name,
      sprite: w.sprite || "house",
      boss: w.boss || null,
      intro: w.intro || "",
      engineeringFocus: w.engineeringFocus || meta.engineeringFocus || "",
      prereqs: Array.isArray(meta.prereqs) ? meta.prereqs.slice() : [],
      skills: Array.isArray(meta.skills) ? meta.skills.slice() : [],
      outcomes: Array.isArray(w.outcomes) ? w.outcomes.slice() : (Array.isArray(meta.outcomes) ? meta.outcomes.slice() : []),
      examWeight: Number(meta.examWeight) || 7,
      status: "ready",
      missions: deepClone(w.missions || [])
    };
  });

  const navigation = [
    { route: "home", icon: "campaign", label: "Campaign", tileSub: null },
    { route: "final-prep", icon: "star", label: "Final Exam Prep", tileLabel: "Final Prep", tileSub: "14-week readiness", showTile: true },
    { route: "decompose", icon: "bulb", label: "Plan & Build", tileSub: (snapshot.decompose.length || 42) + " decompositions", showTile: true },
    { route: "sensor-project", icon: "bolt", label: "Sensor Project", tileSub: "9 guided stages", showTile: true },
    { route: "arena", icon: "arena", label: "Arena", tileSub: "Duel a rival", showTile: true },
    { route: "lab", icon: "puzzles", label: "Puzzle Lab", tileSub: "Quick puzzles", showTile: true },
    { route: "bugs", icon: "bughunt", label: "Bug Hunt", tileSub: null },
    { route: "bots", icon: "codebots", label: "CodeBots", tileSub: null },
    { route: "boss", icon: "boss", label: "Boss Raid", tileSub: "Hit the boss", showTile: true },
    { route: "league", icon: "league", label: "League", tileSub: "Class & bots", showTile: true },
    { route: "sandbox", icon: "sandbox", label: "Sandbox", tileSub: null },
    { route: "profile", icon: "profile", label: "Profile", tileSub: null },
    null,
    { route: "teacher", icon: "teacher", label: "Teacher", tileSub: null, teacherOnly: true }
  ];

  const capstoneConfig = {
    id: "sensor-project",
    route: "sensor-project",
    title: "Sensor Project",
    fullTitle: "Guided Week 14 Sensor Log Project",
    subtitle: "9 guided stages",
    buttonLabel: "Open 9-Stage Sensor Project",
    week: 14,
    topicId: "w14_capstone",
    family: "sensor_project",
    stages: (matrix && Array.isArray(matrix.SENSOR_PROJECT_STAGES)) ? matrix.SENSOR_PROJECT_STAGES : []
  };

  const manifest = {
    course_id: "cp1",
    course_key: "CP1",
    title: "Computer Programming I",
    shortTitle: "CP1",
    tagline: "Learn to program",
    summary: "Variables, control flow, collections, functions, files, and NumPy.",
    version: (matrix && matrix.VERSION) || "2026-cp1-14w",
    status: "ready",
    review_eligible: true,

    identity: {
      brandLabel: "PyQuest",
      brandAccent: "CP1",
      accentHex: "#2c5fd3",
      badgeIcon: "snake",
      footerLabel: "14 weeks · Official CP1 Curriculum",
      outcomes: (matrix && Array.isArray(matrix.COURSE_OUTCOMES)) ? matrix.COURSE_OUTCOMES.slice() : [],
      sandboxExamples: deepClone(coreCatalog.TEACHER_SANDBOX_EXAMPLES || [])
    },

    navigation,
    matrix,
    skills: deepClone(snapshot.skills || []),
    misconceptions: deepClone(snapshot.mis || {}),
    weeks,
    items: buildNormalizedItems(snapshot),

    modes: {
      botApi: deepClone(snapshot.botApi || {}),
      botLevels: deepClone(snapshot.botLevels || []),
      duelCats: deepClone(snapshot.duelCats || []),
      duelTiers: deepClone(snapshot.duelTiers || []),
      templates: deepClone(snapshot.templates || []),
      arenaBots: deepClone(snapshot.arenaBots || []),
      bugbot: deepClone(snapshot.bugbot || []),
      professor: deepClone(snapshot.professor || []),
      parsons: deepClone(snapshot.parsons || []),
      golf: deepClone(snapshot.golf || []),
      rooms: deepClone(snapshot.rooms || []),
      bosses: deepClone(snapshot.bosses || []),
      bossRules: deepClone(snapshot.bossRules || {}),
      badges: deepClone(snapshot.badges || []),
      skins: deepClone(snapshot.skins || []),
      preExamples: deepClone((snapshot.pre && snapshot.pre.examples) || {}),
      pre: deepClone(snapshot.pre || { examples: {} }),
      quizAliases: deepClone(coreCatalog.QUIZ_ALIAS_MAP || {}),
      fallbackTopicByWeek: deepClone(coreCatalog.FALLBACK_TOPIC_BY_WEEK || []),
      legacyWeekOverrides: deepClone((matrix && matrix.LEGACY_ITEM_WEEK_OVERRIDES) || {}),
      capstone: capstoneConfig,
      coach,
      algorithmArena: null
    },

    hooks: {
      hydrate(pack, targetPQC) {
        return hydrateInto(targetPQC || globalThis.PQC);
      },

      registerRoutes(addRoute, PQ, pack) {
        const register = typeof addRoute === "function"
          ? addRoute
          : (PQ && typeof PQ.route === "function" ? PQ.route.bind(PQ) : null);
        if (!register) return;

        register(/^sensor-project$/, "sensor-project", () => {
          const h = PQ && PQ.h;
          const warn = (msg) => h ? h("div.note.warn", msg) : document.createTextNode(msg);
          if (!globalThis.PQFinalExam || (typeof PQFinalExam.renderSensorProject !== "function" && typeof PQFinalExam.renderCapstoneProject !== "function")) {
            return { el: warn("Sensor Project module is not loaded."), crumbs: [["Sensor Project"]] };
          }
          const allItems = globalThis.PQMastery && typeof PQMastery.collectAllItems === "function"
            ? PQMastery.collectAllItems()
            : (pack && Array.isArray(pack.items) ? pack.items : []);
          const state = (PQ && PQ.State && PQ.State.s) || {};
          const ctx = { allItems, state, capstone: (pack && pack.modes && pack.modes.capstone) || capstoneConfig };
          const proj = typeof PQFinalExam.renderSensorProject === "function"
            ? PQFinalExam.renderSensorProject(ctx)
            : PQFinalExam.renderCapstoneProject(ctx);
          return { el: proj.el, destroy: proj.destroy, crumbs: proj.crumbs || [["Sensor Project"]] };
        });
      },

      badgePredicates(St, C) {
        const getState = () => (St && typeof St === "object" && St.s ? St.s : (St || (globalThis.PQ && PQ.State ? PQ.State.s : {})));
        const checkDone = (m) => {
          if (St && typeof St.isDone === "function") return St.isDone(m);
          const s = getState();
          const done = (s && s.done) || {};
          if (!m) return false;
          const key = m.type === "bot" ? m.level : m.type === "bug" ? m.bug : m.type === "decompose" ? (m.decompose || m.id) : m.id;
          return !!(done[m.id] || done[key]);
        };
        return {
          "algo-apprentice": () => {
            const s = getState();
            const done = (s && s.done) || {};
            const worlds = (C && C.worlds) || [];
            return ["w9-streak", "w9-encode", "w9-pairs", "w9-maze", "w9-mystery"].some((id) => !!done[id]) ||
              !!(worlds[13] && Array.isArray(worlds[13].missions) && worlds[13].missions.some(checkDone));
          }
        };
      },

      resolveActivityFamily,

      onActivate(PQ, pack) {
        if (globalThis.PQCoach && typeof PQCoach.loadPack === "function") {
          PQCoach.loadPack((pack && pack.modes && pack.modes.coach) || coach);
        }
      },

      onDeactivate() {}
    }
  };

  if (globalThis.PQPlatform && typeof PQPlatform.registerPack === "function") {
    PQPlatform.registerPack(manifest);
  } else {
    globalThis.PQCoursePacks = globalThis.PQCoursePacks || {};
    globalThis.PQCoursePacks[manifest.course_id] = manifest;
  }
})();
