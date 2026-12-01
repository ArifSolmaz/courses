// PyQuest Platform — Computer Programming II (CP2) Course Pack Manifest
// Weeks 1-4 + CP1 Placement Diagnostic ready; Weeks 5-14 roadmap coming soon.
// PUBLIC REPOSITORY FILE: ZERO answers, solutions, hidden tests, or class codes.
(() => {
  "use strict";

  const deepFreeze = (obj) => {
    if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const k of Object.keys(obj)) deepFreeze(obj[k]);
    }
    return obj;
  };

  const deepClone = (val) => {
    if (val === null || typeof val !== "object") return val;
    if (Array.isArray(val)) return val.map(deepClone);
    const out = {};
    for (const k of Object.keys(val)) out[k] = deepClone(val[k]);
    return out;
  };

  const COURSE_OUTCOMES = [
    "Refactor messy scripts into readable, well-structured functions using Rename, Extract, Simplify, and Document.",
    "Design reusable functions with default arguments, keyword arguments, safe None sentinels, and clear docstrings.",
    "Decompose a larger problem into 6 to 8 pure, testable functions wired into a read, clean, process, and output pipeline.",
    "Use dictionaries as pipeline tools for counters, histograms, O(1) lookup tables, and structured records.",
    "Read, validate, and write CSV and JSON files against an explicit data schema.",
    "Clean and normalize messy sensor data by handling missing values, outliers, and unit conversions.",
    "Process numeric arrays efficiently with NumPy and present results clearly with matplotlib charts.",
    "Verify every pipeline stage independently with assert-based tests, basic timing benchmarks, and modular imports."
  ];

  const DEFAULT_MASTERY_CRITERIA = {
    minDistinctItems: 4,
    minFormats: 2,
    requireSubstantive: true
  };

  const DEFAULT_ACTIVITY_TYPES = ["predict", "bug", "code", "refactor", "write_tests", "decompose", "concept"];

  const SKILLS = [
    { id: "refactor", name: "Refactoring", group: "Clean Code", week: 1 },
    { id: "config", name: "CONFIG Pattern", group: "Clean Code", week: 1 },
    { id: "adv_funcs", name: "Advanced Functions", group: "Modularity", week: 2 },
    { id: "docstrings", name: "Docstrings", group: "Modularity", week: 2 },
    { id: "decomposition", name: "Decomposition", group: "Modularity", week: 3 },
    { id: "contracts", name: "I/O Contracts", group: "Modularity", week: 3 },
    { id: "dict_pipeline", name: "Dict Pipelines", group: "Data Tools", week: 4 },
    { id: "csv_json", name: "CSV & JSON", group: "Data Tools", week: 5 },
    { id: "data_clean", name: "Data Cleaning", group: "Processing", week: 6 },
    { id: "numpy_vec", name: "NumPy Vectorization", group: "Processing", week: 7 },
    { id: "matplotlib", name: "Matplotlib Output", group: "Output", week: 8 },
    { id: "assert_test", name: "Assert Testing", group: "Verification", week: 9 },
    { id: "profiling", name: "Timing & Profiling", group: "Scaling", week: 10 },
    { id: "modules", name: "Modules & Imports", group: "Scaling", week: 11 },
    { id: "sensor_pipeline", name: "Sensor Log Pipeline", group: "Project", week: 12 }
  ];

  const MISCONCEPTIONS = {
    mutable_default: {
      name: "Mutable default argument",
      fix: "Never write `items=[]` or `cfg={}` in a def header. Use `None` as the default and create a fresh container inside the function."
    },
    global_state: {
      name: "Hidden global state",
      fix: "Pass inputs as parameters and return outputs instead of reading or mutating global variables inside pipeline helpers."
    },
    god_function: {
      name: "One function doing everything",
      fix: "Split reading, cleaning, computing, and reporting into small single-responsibility functions."
    },
    magic_numbers: {
      name: "Hardcoded magic numbers",
      fix: "Move thresholds, limits, and filenames into a top-level CONFIG block or named parameters."
    },
    mutating_input: {
      name: "Unexpected input mutation",
      fix: "Return a new cleaned list or dictionary rather than silently modifying the caller's data in place."
    },
    key_missing: {
      name: "Unsafe dictionary lookup",
      fix: "Use `.get(key, default)` or test `key in table` before accessing keys in counters or lookup tables."
    },
    schema_skip: {
      name: "Skipping schema validation",
      fix: "Check required columns, types, and physical ranges before running summary math."
    },
    circular_dep: {
      name: "Circular function dependencies",
      fix: "Organize helpers bottom-up so leaf functions depend on nothing and `main()` orchestrates the stages."
    },
    untested_edge: {
      name: "Missing edge-case asserts",
      fix: "Test empty inputs, boundary thresholds, and bad rows alongside the normal case."
    },
    float_equality: {
      name: "Exact float comparison",
      fix: "Compare computed floats with a small tolerance such as `abs(a - b) < 1e-6` instead of `==`."
    }
  };

  const WEEKS = [
    {
      week: 1,
      topicId: "cp2_w01_refactor",
      title: "From Working to Clean: The Refactoring Mindset",
      shortTitle: "Refactoring Mindset",
      worldId: "w1",
      worldName: "Refactor Workshop",
      sprite: "house",
      boss: null,
      intro: "Review CP1 foundations and apply the Four Refactoring Moves: Rename, Extract, Simplify, and Document.",
      prereqs: [],
      skills: ["refactor", "config"],
      outcomes: [
        "Spot common code smells in working Python scripts",
        "Apply Rename, Extract, Simplify, and Document without changing behavior",
        "Move tunable parameters into a clean CONFIG block"
      ],
      courseOutcomeNums: [1],
      engineeringFocus: "Clean up a multi-sensor alarm script",
      patterns: ["rename-extract", "config-cell", "guard-clause"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 2,
      topicId: "cp2_w02_funcs",
      title: "Functions with Superpowers",
      shortTitle: "Advanced Functions",
      worldId: "w2",
      worldName: "Function Forge",
      sprite: "factory",
      boss: null,
      intro: "Design dependable functions with default arguments, keyword arguments, None sentinels, and Google-style docstrings.",
      prereqs: ["cp2_w01_refactor"],
      skills: ["adv_funcs", "docstrings"],
      outcomes: [
        "Use default and keyword arguments cleanly",
        "Avoid the mutable default argument trap with None sentinels",
        "Write clear Google-style docstrings and basic assert checks"
      ],
      courseOutcomeNums: [2, 8],
      engineeringFocus: "Build a reusable circuit and sensor helper library",
      patterns: ["none-sentinel", "keyword-config", "docstring-contract"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 3,
      topicId: "cp2_w03_modular",
      title: "The Decomposition Recipe: Divide & Conquer",
      shortTitle: "Modular Thinking",
      worldId: "w3",
      worldName: "Pipeline Foundry",
      sprite: "box",
      boss: null,
      intro: "Apply the six-step decomposition recipe (Read, Decompose, Name, Contract, Draw, Code) with zero-logic main().",
      prereqs: ["cp2_w02_funcs"],
      skills: ["decomposition", "contracts"],
      outcomes: [
        "Break a problem into 6 to 8 single-responsibility functions",
        "Define clear I/O contracts and dependency graphs with no cycles",
        "Implement leaf functions first and eliminate global state"
      ],
      courseOutcomeNums: [3],
      engineeringFocus: "Decompose a sensor validation and alert pipeline",
      patterns: ["leaf-first", "zero-logic-main", "io-contract"],
      examWeight: 10,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 4,
      topicId: "cp2_w04_dicts",
      title: "dict as a Pipeline Tool: Counters, Histograms & Lookups",
      shortTitle: "Dict Pipelines",
      worldId: "w4",
      worldName: "Lookup Vault",
      sprite: "cave",
      boss: null,
      intro: "Use dictionaries as reusable pipeline stages for frequency counting, bin histograms, and O(1) lookup tables.",
      prereqs: ["cp2_w03_modular"],
      skills: ["dict_pipeline", "decomposition"],
      outcomes: [
        "Implement counter, histogram bucketing, and lookup-table stages",
        "Work safely with nested dicts and dict comprehensions",
        "Chain counter, histogram, and lookup functions into one pipeline"
      ],
      courseOutcomeNums: [3, 4],
      engineeringFocus: "Summarize factory sensor logs and signal buckets",
      patterns: ["counter", "histogram-buckets", "lookup-table"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 5,
      topicId: "cp2_w05_csv_json",
      title: "Reading the World: CSV & JSON as Pipeline Input",
      shortTitle: "CSV & JSON Input",
      worldId: "w5",
      worldName: "Data Dock",
      sprite: "tower",
      boss: null,
      intro: "Read and write CSV and JSON files and validate incoming records against an explicit schema.",
      prereqs: ["cp2_w04_dicts"],
      skills: ["csv_json", "contracts"],
      outcomes: [
        "Load structured records from CSV and JSON files",
        "Validate column names, types, and required fields",
        "Export clean pipeline outputs to CSV or JSON"
      ],
      courseOutcomeNums: [5],
      engineeringFocus: "Validate raw telemetry files before processing",
      patterns: ["schema-validator", "csv-loader", "json-export"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 6,
      topicId: "cp2_w06_clean",
      title: "Clean Stage: Data Cleaning & Normalization",
      shortTitle: "Data Cleaning",
      worldId: "w6",
      worldName: "Filter Station",
      sprite: "dial",
      boss: null,
      intro: "Handle missing values, filter physical outliers, and normalize measurements in an isolated clean stage.",
      prereqs: ["cp2_w05_csv_json"],
      skills: ["data_clean", "decomposition"],
      outcomes: [
        "Separate valid records from missing or out-of-range readings",
        "Apply min-max normalization and basic standardization",
        "Test cleaning helpers on empty and boundary inputs"
      ],
      courseOutcomeNums: [6],
      engineeringFocus: "Clean noisy temperature and voltage streams",
      patterns: ["validate-filter-normalize", "outlier-guard"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 7,
      topicId: "cp2_w07_numpy",
      title: "Compute Stage: NumPy for Efficient Processing",
      shortTitle: "NumPy Compute",
      worldId: "w7",
      worldName: "Vector Lab",
      sprite: "computer",
      boss: null,
      intro: "Replace slow element-by-element loops with vectorized NumPy operations inside your compute stage.",
      prereqs: ["cp2_w06_clean"],
      skills: ["numpy_vec"],
      outcomes: [
        "Convert numeric tables into NumPy arrays",
        "Use vectorized arithmetic, masking, and axis aggregations",
        "Compare loop-based and vectorized compute stages"
      ],
      courseOutcomeNums: [7],
      engineeringFocus: "Vectorize batch sensor signal calculations",
      patterns: ["vectorized-mask", "axis-summary"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 8,
      topicId: "cp2_w08_matplotlib",
      title: "Present Stage: Matplotlib for Pipeline Output",
      shortTitle: "Matplotlib Plots",
      worldId: "w8",
      worldName: "Chart Studio",
      sprite: "note",
      boss: null,
      intro: "Present pipeline results with clear, labeled matplotlib figures and comparison plots.",
      prereqs: ["cp2_w07_numpy"],
      skills: ["matplotlib"],
      outcomes: [
        "Build clear plots with titles, axis labels, grids, and legends",
        "Compare raw and cleaned signals side by side",
        "Save plot artifacts alongside summary reports"
      ],
      courseOutcomeNums: [7],
      engineeringFocus: "Visualize raw vs filtered measurement series",
      patterns: ["comparison-plot", "labeled-figure"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 9,
      topicId: "cp2_w09_testing",
      title: "Verify Stage: Testing Your Pipeline",
      shortTitle: "Assert Testing",
      worldId: "w9",
      worldName: "Test Bench",
      sprite: "door",
      boss: null,
      intro: "Write small assert-based test suites to verify every pipeline function independently.",
      prereqs: ["cp2_w03_modular", "cp2_w06_clean"],
      skills: ["assert_test", "contracts"],
      outcomes: [
        "Write focused unit assertions for pure pipeline functions",
        "Test normal, boundary, empty, and malformed inputs",
        "Catch regressions before wiring stages together"
      ],
      courseOutcomeNums: [8],
      engineeringFocus: "Build a stage-by-stage verification suite",
      patterns: ["unit-assert", "edge-case-matrix"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 10,
      topicId: "cp2_w10_perf",
      title: "Measuring Your Pipeline: Performance",
      shortTitle: "Pipeline Timing",
      worldId: "w10",
      worldName: "Timing Track",
      sprite: "canyon",
      boss: null,
      intro: "Time each stage separately to locate real bottlenecks and measure optimization gains.",
      prereqs: ["cp2_w07_numpy", "cp2_w09_testing"],
      skills: ["profiling", "numpy_vec"],
      outcomes: [
        "Measure per-function execution time cleanly",
        "Compare two implementations on equal inputs",
        "Report timing results concisely in a benchmark summary"
      ],
      courseOutcomeNums: [8],
      engineeringFocus: "Profile each stage of a sensor analyzer",
      patterns: ["stage-timing", "before-after-benchmark"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 11,
      topicId: "cp2_w11_modules",
      title: "Organizing Your Pipeline: Project Structure",
      shortTitle: "Modules & Imports",
      worldId: "w11",
      worldName: "Module Harbor",
      sprite: "castle",
      boss: null,
      intro: "Move helper functions out of notebook cells into clean Python modules under src/.",
      prereqs: ["cp2_w03_modular", "cp2_w09_testing"],
      skills: ["modules", "decomposition"],
      outcomes: [
        "Organize pipeline helpers into reusable .py module files",
        "Import project functions cleanly in Colab and scripts",
        "Keep configuration separate from library logic"
      ],
      courseOutcomeNums: [3, 8],
      engineeringFocus: "Split sensor helpers into src/ modules",
      patterns: ["src-module-layout", "clean-imports"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 12,
      topicId: "cp2_w12_proj_start",
      title: "Mini Project v2: Sensor Log Analyzer (Start)",
      shortTitle: "Project: Build",
      worldId: "w12",
      worldName: "Sensor Lab",
      sprite: "palm",
      boss: null,
      intro: "Design and build a decomposed Sensor Log Analyzer from dependency graph to working output.",
      prereqs: ["cp2_w11_modules"],
      skills: ["sensor_pipeline", "data_clean", "matplotlib"],
      outcomes: [
        "Draw a dependency graph and contracts before coding",
        "Implement clean, normalize, summarize, plot, and export stages",
        "Wire every stage through a zero-logic main() runner"
      ],
      courseOutcomeNums: [3, 5, 6, 7],
      engineeringFocus: "Assemble Sensor Log Analyzer v2",
      patterns: ["end-to-end-pipeline"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 13,
      topicId: "cp2_w13_proj_extend",
      title: "Mini Project v2.1: Improve & Extend",
      shortTitle: "Project: Extend",
      worldId: "w13",
      worldName: "Signal Bay",
      sprite: "tree",
      boss: null,
      intro: "Add moving-average and median filters plus CONFIG options without breaking existing stages.",
      prereqs: ["cp2_w12_proj_start"],
      skills: ["sensor_pipeline", "config", "assert_test"],
      outcomes: [
        "Extend a modular pipeline with smoothing filters cleanly",
        "Control pipeline behavior from one CONFIG cell",
        "Expand the assert test suite to cover new features"
      ],
      courseOutcomeNums: [3, 6, 8],
      engineeringFocus: "Extend pipeline with moving-average and median filters",
      patterns: ["signal-smoothing", "regression-tests"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 14,
      topicId: "cp2_w14_demo",
      title: "Final: Demo & Reflection",
      shortTitle: "Demo & Reflection",
      worldId: "w14",
      worldName: "Showcase Arena",
      sprite: "arena",
      boss: null,
      intro: "Demonstrate your modular pipeline, present test coverage, and reflect on your design choices.",
      prereqs: ["cp2_w13_proj_extend"],
      skills: ["sensor_pipeline", "assert_test", "decomposition"],
      outcomes: [
        "Walk through your dependency graph and function contracts",
        "Verify every stage passes its test report",
        "Reflect on refactoring and design improvements"
      ],
      courseOutcomeNums: [3, 8],
      engineeringFocus: "Present final sensor pipeline and test report",
      patterns: ["design-review", "test-report"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    }
  ];

  const BY_WEEK = {};
  const BY_TOPIC = {};
  const BY_WORLD = {};
  const EXISTING_WORLD_TO_WEEK = {};
  const EXISTING_WORLD_WEEKS = {};
  for (const entry of WEEKS) {
    BY_WEEK[entry.week] = entry;
    BY_TOPIC[entry.topicId] = entry;
    BY_WORLD[entry.worldId] = entry;
    EXISTING_WORLD_TO_WEEK[entry.worldId] = entry.week;
    EXISTING_WORLD_TO_WEEK[entry.week] = entry.week;
    EXISTING_WORLD_WEEKS[entry.worldId] = [entry.week];
  }

  const DIFFICULTY_LEVELS = {
    basic: { key: "basic", diff: 1, label: "Basic", targetPct: 30 },
    intermediate: { key: "intermediate", diff: 2, label: "Intermediate", targetPct: 45 },
    challenging: { key: "challenging", diff: 3, label: "Challenging", targetPct: 20 },
    stretch: { key: "stretch", diff: 4, label: "Stretch", targetPct: 5 }
  };

  const COGNITIVE_LEVELS = [
    "recall", "comprehension", "prediction", "trace", "diagnosis",
    "modification", "construction", "decomposition", "transfer", "integration"
  ];

  const getWeek = (n) => BY_WEEK[Number(n)] || null;
  const getTopic = (topicId) => BY_TOPIC[topicId] || null;
  const resolveItemWeek = (item) => {
    if (!item || typeof item !== "object") return 1;
    if (typeof item.week === "number" && BY_WEEK[item.week]) return item.week;
    if (item.topicId && BY_TOPIC[item.topicId]) return BY_TOPIC[item.topicId].week;
    if (item.topic && BY_TOPIC[item.topic]) return BY_TOPIC[item.topic].week;
    if (typeof item.w === "number" && BY_WEEK[item.w]) return item.w;
    return 1;
  };
  const resolveTopicId = (item) => {
    if (item && item.topicId && BY_TOPIC[item.topicId]) return item.topicId;
    if (item && item.topic && BY_TOPIC[item.topic]) return item.topic;
    const wk = resolveItemWeek(item);
    return (BY_WEEK[wk] && BY_WEEK[wk].topicId) || "cp2_w01_refactor";
  };

  const MATRIX = deepFreeze({
    VERSION: "2026-cp2-w01-w04",
    COURSE: "CP2",
    COURSE_TITLE: "Computer Programming II",
    COURSE_OUTCOMES,
    WEEKS,
    BY_WEEK,
    BY_TOPIC,
    BY_WORLD,
    SENSOR_PROJECT_STAGES: [],
    EXISTING_WORLD_TO_WEEK,
    EXISTING_WORLD_WEEKS,
    LEGACY_ITEM_WEEK_OVERRIDES: {},
    DIFFICULTY_LEVELS,
    COGNITIVE_LEVELS,
    SKILLS,
    getWeek,
    getTopic,
    resolveItemWeek,
    resolveTopicId
  });

  const SANDBOX_EXAMPLES = [
    [
      "CONFIG Sensor Mini-Pipeline",
      "CONFIG = {\"temp_limit\": 75.0, \"unit\": \"C\"}\n\ndef find_alarms(readings, limit):\n    return [r for r in readings if r > limit]\n\nsamples = [68.2, 74.9, 78.4, 81.0]\nprint(\"Alarms:\", find_alarms(samples, CONFIG[\"temp_limit\"]))\n"
    ],
    [
      "Safe Default Sentinel (None)",
      "def add_reading(value, log=None):\n    if log is None:\n        log = []\n    log.append(value)\n    return log\n\nprint(add_reading(21.5))\nprint(add_reading(22.0))\n"
    ],
    [
      "Voltage Divider + Assert",
      "def voltage_divider(vin, r1, r2):\n    \"\"\"Return output voltage across r2.\"\"\"\n    return vin * (r2 / (r1 + r2))\n\nvout = voltage_divider(12.0, 1000.0, 1000.0)\nassert abs(vout - 6.0) < 1e-6\nprint(\"Vout:\", vout)\n"
    ],
    [
      "Dict Counter + Lookup",
      "STATUS_TEXT = {\"OK\": \"Normal\", \"WARN\": \"Check\", \"ERR\": \"Stop\"}\nevents = [\"OK\", \"OK\", \"WARN\", \"OK\", \"ERR\"]\ncounts = {}\nfor code in events:\n    counts[code] = counts.get(code, 0) + 1\nfor code, n in counts.items():\n    print(STATUS_TEXT.get(code, \"Unknown\"), n)\n"
    ]
  ];

  const navigation = [
    { route: "home", icon: "campaign", label: "Campaign", tileSub: null },
    { route: "final-prep", icon: "star", label: "Exam Prep", tileSub: "14-week readiness", showTile: true },
    { route: "decompose", icon: "bulb", label: "Pipeline Builder", tileSub: "Decompose into stages", showTile: true },
    { route: "projects", icon: "bolt", label: "Projects", tileSub: "Sensor log pipelines", showTile: true },
    { route: "arena", icon: "arena", label: "Arena", tileSub: "Duel a rival", showTile: true },
    { route: "bugs", icon: "bughunt", label: "Debug Lab", tileSub: "Fix pipeline bugs", showTile: true },
    { route: "boss", icon: "boss", label: "Bosses", tileSub: "Test your pipeline", showTile: true },
    { route: "league", icon: "league", label: "CP2 League", tileSub: "Class & bots", showTile: true },
    { route: "sandbox", icon: "sandbox", label: "Sandbox", tileSub: null },
    { route: "profile", icon: "profile", label: "Profile", tileSub: null },
    null,
    { route: "teacher", icon: "teacher", label: "Teacher", tileSub: null, teacherOnly: true }
  ];

  const fallbackTopicByWeek = [null].concat(WEEKS.map((w) => w.topicId));
  const weekOrder = Object.freeze(WEEKS.map((w) => w.topicId));
  const weekNumToTopicId = Object.freeze([""].concat(WEEKS.map((w) => w.topicId)));

  const bankData =
    (globalThis.__PQ_PACK_DATA__ && globalThis.__PQ_PACK_DATA__.cp2 && globalThis.__PQ_PACK_DATA__.cp2.bankW01W04) ||
    { diagnostic: null, items: [], coach: { topics: {}, weekToTopics: {} } };

  const rawCoachTopics = (bankData.coach && bankData.coach.topics) || {};
  const coachTopics = Object.freeze(
    Object.fromEntries(
      Object.entries(rawCoachTopics).map(([k, v]) => [k, Object.freeze({ id: k, ...v })])
    )
  );
  const rawWeekToTopics = (bankData.coach && bankData.coach.weekToTopics) || {};
  const coachWeekMap = Object.freeze(
    Object.fromEntries(
      Object.entries(rawWeekToTopics).map(([k, arr]) => [k, Object.freeze(Array.isArray(arr) ? arr.slice() : [])])
    )
  );

  const coach = Object.freeze({
    TOPICS: coachTopics,
    WEEK_TO_TOPICS: coachWeekMap,
    WEEK_TOPIC_MAP: coachWeekMap,
    WEEK_ORDER: weekOrder,
    WEEK_NUM_TO_TOPIC_ID: weekNumToTopicId,
    topics: coachTopics,
    weekToTopics: coachWeekMap,
    weekOrder,
    weekNumToTopicId
  });

  const QUIZ_TYPES = new Set(["quiz", "predict", "concept", "exception", "detective", "trace"]);
  const CODE_TYPES = new Set(["code", "refactor", "write_tests"]);

  const allItems = Array.isArray(bankData.items) ? deepClone(bankData.items) : [];
  const diagnostic = bankData.diagnostic ? deepClone(bankData.diagnostic) : null;

  const bankItems = allItems.filter((it) => it && it.part !== "CHECKPOINT" && QUIZ_TYPES.has(it.activity_type));
  const bugItems = allItems.filter((it) => it && it.part !== "CHECKPOINT" && it.activity_type === "bug");
  const decomposeItems = allItems.filter((it) => it && it.part !== "CHECKPOINT" && it.activity_type === "decompose");
  const codeBankItems = allItems.filter((it) => it && it.part !== "CHECKPOINT" && CODE_TYPES.has(it.activity_type));

  const toCampaignMission = (it) => {
    const t = it.activity_type;
    if (QUIZ_TYPES.has(t)) {
      return {
        id: it.id,
        type: "quiz",
        item: it.id,
        title: it.title,
        story: it.story || "",
        week: it.week,
        w: it.week,
        part: it.part,
        topic: it.topic,
        topicId: it.topicId,
        skills: it.skills.slice(),
        diff: it.diff,
        estimated_minutes: it.estimated_minutes
      };
    }
    if (t === "bug") {
      return {
        id: it.id,
        type: "bug",
        bug: it.id,
        title: it.title,
        story: it.story || "",
        week: it.week,
        w: it.week,
        part: it.part,
        topic: it.topic,
        topicId: it.topicId,
        skills: it.skills.slice(),
        diff: it.diff,
        estimated_minutes: it.estimated_minutes
      };
    }
    if (t === "decompose") {
      return {
        id: it.id,
        type: "decompose",
        decompose: it.id,
        title: it.title,
        story: it.story || "",
        week: it.week,
        w: it.week,
        part: it.part,
        topic: it.topic,
        topicId: it.topicId,
        skills: it.skills.slice(),
        diff: it.diff,
        estimated_minutes: it.estimated_minutes
      };
    }
    return { ...deepClone(it), type: t };
  };

  const weeks = WEEKS.map((w) => {
    const coreItems = allItems.filter((it) => it && Number(it.week) === w.week && String(it.part || "").toUpperCase() === "CORE");
    return {
      week: w.week,
      n: w.week,
      id: w.worldId,
      worldId: w.worldId,
      topicId: w.topicId,
      name: w.worldName,
      title: w.title,
      shortTitle: w.shortTitle,
      topic: w.title,
      sprite: w.sprite,
      boss: w.boss,
      intro: w.intro,
      engineeringFocus: w.engineeringFocus,
      prereqs: w.prereqs.slice(),
      skills: w.skills.slice(),
      outcomes: w.outcomes.slice(),
      examWeight: w.examWeight,
      status: w.status,
      missions: coreItems.map(toCampaignMission)
    };
  });

  const duelCats = [
    { id: "refactor", name: "Refactoring" },
    { id: "functions", name: "Functions" },
    { id: "pipelines", name: "Pipelines" },
    { id: "dicts", name: "Dictionaries" },
    { id: "debugging", name: "Debug Lab" }
  ];

  const duelTiers = [
    { id: 1, name: "Casual", par: 180, xp: 30 },
    { id: 2, name: "Normal", par: 270, xp: 45 },
    { id: 3, name: "Hard", par: 400, xp: 65 },
    { id: 4, name: "Nightmare", par: 600, xp: 90 }
  ];

  const arenaBots = [
    { id: "rookie", name: "RookieBot", rating: 800, blurb: "Packs everything into one giant function.", acc: [0.55, 0.85], attempts: [2, 4], eff: [1.2, 2.2], speed: [0.9, 1.5] },
    { id: "pipeline", name: "PipeBot", rating: 1100, blurb: "Clean stages, quick passes, checks edge cases.", acc: [0.85, 1], attempts: [1, 2], eff: [1.0, 1.4], speed: [0.5, 0.9] }
  ];

  const skins = [
    { id: "cp2-teal", name: "Pipeline Teal", level: 1, body: "#0f766e", trim: "#fde68a", dark: "#0b4f4a" },
    { id: "cp2-steel", name: "Lab Steel", level: 4, body: "#334155", trim: "#38bdf8", dark: "#1e293b" }
  ];

  const badges = [
    { id: "first-mission", name: "First Stage", desc: "Complete your first CP2 mission." },
    { id: "clean-refactor", name: "Clean Refactor", desc: "Complete Week 1 refactoring drills.", title: "Refactorer" },
    { id: "pipeline-builder", name: "Pipeline Architect", desc: "Decompose a multi-stage sensor pipeline in Week 3.", title: "Pipeline Architect" }
  ];

  const bossRules = { solve: 500, noHints: 150, firstTry: 1.5, raidHit: 300, raidQuick: 100, raidRepeat: 80 };

  const manifest = {
    course_id: "cp2",
    course_key: "CP2",
    title: "Computer Programming II",
    shortTitle: "CP2",
    tagline: "Build larger programs",
    summary: "Refactoring, modular functions, data pipelines, testing, and projects.",
    version: "2026-cp2-w01-w04",
    status: "ready",
    review_eligible: true,

    identity: {
      brandLabel: "PyQuest",
      brandAccent: "CP2",
      accentHex: "#0f766e",
      badgeIcon: "factory",
      campaignEyebrow: "CP2 · 14 weeks (Weeks 1–4 live)",
      campaignTitle: "Build larger programs",
      footerLabel: "14 weeks · CP2 Curriculum (Weeks 1–4 live)",
      outcomes: COURSE_OUTCOMES.slice(),
      sandboxExamples: deepClone(SANDBOX_EXAMPLES)
    },

    navigation,
    matrix: MATRIX,
    skills: deepClone(SKILLS),
    misconceptions: deepClone(MISCONCEPTIONS),
    weeks,
    items: deepClone(allItems),
    diagnostic,

    modes: {
      botApi: {},
      botLevels: [],
      duelCats,
      duelTiers,
      templates: [],
      arenaBots,
      bugbot: [],
      professor: [],
      parsons: [],
      golf: [],
      rooms: [],
      bosses: [],
      bossRules,
      badges,
      skins,
      preExamples: {},
      pre: { examples: {} },
      quizAliases: {},
      fallbackTopicByWeek,
      legacyWeekOverrides: {},
      capstone: null,
      coach,
      algorithmArena: null
    },

    hooks: {
      hydrate(pack, targetPQC) {
        const PQC = targetPQC || globalThis.PQC;
        if (!PQC || typeof PQC !== "object") return PQC;
        delete PQC._cp1LegacyAdded;
        delete PQC._cp1LegacyCaptured;
        delete PQC._cp1LegacyMissionsByWeek;
        delete PQC._cp1MergedChunkKeys;

        PQC.skills = deepClone(SKILLS);
        PQC.mis = deepClone(MISCONCEPTIONS);
        PQC.worlds = deepClone(weeks);
        PQC.bank = deepClone(bankItems);
        PQC.bugs = deepClone(bugItems);
        PQC.codeBank = deepClone(codeBankItems);
        PQC.decompose = deepClone(decomposeItems);
        PQC.items = deepClone(allItems);
        PQC.diagnostic = diagnostic ? deepClone(diagnostic) : null;
        PQC.explain = [];
        PQC.botApi = {};
        PQC.botLevels = [];
        PQC.duelCats = deepClone(duelCats);
        PQC.duelTiers = deepClone(duelTiers);
        PQC.templates = [];
        PQC.arenaBots = deepClone(arenaBots);
        PQC.bugbot = [];
        PQC.professor = [];
        PQC.parsons = [];
        PQC.golf = [];
        PQC.rooms = [];
        PQC.bosses = [];
        PQC.bossRules = deepClone(bossRules);
        PQC.badges = deepClone(badges);
        PQC.skins = deepClone(skins);
        PQC.pre = { examples: {} };
        PQC.FALLBACK_TOPIC_BY_WEEK = fallbackTopicByWeek.slice();
        PQC.QUIZ_ALIAS_MAP = {};
        PQC.TEACHER_SANDBOX_EXAMPLES = deepClone(SANDBOX_EXAMPLES);
        PQC.mergeExpandedBanks = () => ({
          worlds: PQC.worlds.length,
          bank: PQC.bank.length,
          bugs: PQC.bugs.length,
          codeBank: PQC.codeBank.length,
          decompose: PQC.decompose.length,
          parsons: 0,
          botLevels: 0,
          bugbot: 0,
          golf: 0,
          professor: 0,
          rooms: 0,
          explain: 0,
          bosses: 0
        });
        PQC.getWeekCatalog = (wk) => {
          const n = Number(wk) || 1;
          const world = PQC.worlds.find((w) => w.n === n) || null;
          const code = PQC.codeBank.filter((it) => Number(it.week || it.w) === n);
          const bugs = PQC.bugs.filter((it) => Number(it.week || it.w) === n);
          const decompose = PQC.decompose.filter((it) => Number(it.week || it.w) === n);
          const quiz = PQC.bank.filter((it) => Number(it.week || it.w) === n);
          const all = [].concat(code, bugs, decompose, quiz);
          return {
            week: n,
            world,
            meta: BY_WEEK[n] || null,
            campaign: world && Array.isArray(world.missions) ? world.missions : [],
            code,
            bugs,
            decompose,
            quiz,
            parsons: [],
            bots: [],
            all
          };
        };
        return PQC;
      },

      registerRoutes(addRoute, PQ) {
        const register = typeof addRoute === "function"
          ? addRoute
          : (PQ && typeof PQ.route === "function" ? PQ.route.bind(PQ) : null);
        if (!register) return;

        register(/^projects$/, "projects", () => {
          const h = PQ && PQ.h;
          if (!h) return { el: document.createTextNode("CP2 Projects are coming soon."), crumbs: [["Projects"]] };
          return {
            el: h("div.stack",
              h("div",
                h("div.eyebrow", "CP2 · Projects"),
                h("h1", "CP2 Pipeline Projects"),
                h("p", "Guided multi-stage engineering projects unlock as CP2 weeks open. Use Sandbox now to test your own helper functions.")
              ),
              h("div.card.stack",
                h("div.eyebrow", "Planned Projects"),
                h("h3", "Sensor Log Analyzer (Weeks 12–14)"),
                h("p.small", "Read raw CSV/JSON logs, validate schemas, clean outliers, compute NumPy summaries, plot results, and verify each stage with asserts."),
                h("div.row",
                  h("button.btn.blue", { type: "button", onclick: () => PQ.go("sandbox") }, "Open Sandbox"),
                  h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to Campaign")
                )
              )
            ),
            crumbs: [["Projects"]]
          };
        });
      },

      badgePredicates() {
        return {
          "first-mission": (s) => Boolean(s && s.done && Object.keys(s.done).length >= 1),
          "clean-refactor": (s) => Boolean(s && s.done && s.done["cp2-w01-refactor-alarm"]),
          "pipeline-builder": (s) => Boolean(s && s.done && s.done["cp2-w03-dec-sensor-validator"])
        };
      },

      resolveActivityFamily(item) {
        return (item && (item.family || item.activity_family)) || null;
      },

      onActivate(PQ, pack) {
        if (globalThis.PQCoach && typeof PQCoach.loadPack === "function") {
          PQCoach.loadPack((pack && pack.modes && pack.modes.coach) || coach);
        }
      },

      onDeactivate() {}
    }
  };

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp2 = { ...(packData.cp2 || {}), matrix: MATRIX, coach };

  if (globalThis.PQPlatform && typeof PQPlatform.registerPack === "function") {
    PQPlatform.registerPack(manifest);
  } else {
    globalThis.PQCoursePacks = globalThis.PQCoursePacks || {};
    globalThis.PQCoursePacks[manifest.course_id] = manifest;
  }
})();
