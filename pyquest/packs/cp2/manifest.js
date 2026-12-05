// PyQuest Platform — Computer Programming II (CP2) Course Pack Manifest
// Weeks 1–14 + CP1 Placement Diagnostic ready.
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
    "Design reusable functions with default arguments, keyword arguments, safe None sentinels, and clear docstrings describing inputs, behavior, and return values.",
    "Decompose a larger problem into a small set of focused, testable functions wired through a thin orchestration main() into a read, clean, process, and output pipeline.",
    "Use dictionaries as pipeline tools for counters, histograms, efficient key-based lookup tables, and structured records.",
    "Read, validate, and write CSV and JSON files against an explicit data schema.",
    "Clean and normalize messy sensor data using pure functions for missing values, hardware sentinels, physical bounds, simple imputation, and unit or range scaling.",
    "Process numeric arrays efficiently with NumPy and present results in clear engineering figures with matplotlib.",
    "Verify every pipeline stage independently with assert-based tests, empirical timing and profiling, and plain .py module imports."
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
      fix: "Compare computed floats with a small tolerance such as `math.isclose(a, b)` or `abs(a - b) < 1e-6` instead of `==`."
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
      intro: "Design dependable functions with default arguments, keyword arguments, None sentinels, and clear docstrings describing inputs, behavior, and return values.",
      prereqs: ["cp2_w01_refactor"],
      skills: ["adv_funcs", "docstrings"],
      outcomes: [
        "Use default and keyword arguments cleanly",
        "Avoid the mutable default argument trap with None sentinels",
        "Write clear docstrings describing inputs, behavior, and return values (with units) alongside basic assert checks"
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
      intro: "Apply the six-step decomposition recipe (Read, Decompose, Name, Contract, Draw, Code) with a thin orchestration main().",
      prereqs: ["cp2_w02_funcs"],
      skills: ["decomposition", "contracts"],
      outcomes: [
        "Break a problem into a small set of focused, testable single-responsibility functions",
        "Define clear I/O contracts and dependency graphs with no cycles",
        "Implement leaf functions first, eliminate global state, and wire stages through a thin orchestration main()"
      ],
      courseOutcomeNums: [3],
      engineeringFocus: "Decompose a sensor validation and alert pipeline",
      patterns: ["leaf-first", "thin-orchestration-main", "io-contract"],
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
      intro: "Use dictionaries as reusable pipeline stages for frequency counting, bin histograms, and efficient key-based lookup tables.",
      prereqs: ["cp2_w03_modular"],
      skills: ["dict_pipeline", "decomposition"],
      outcomes: [
        "Implement counter, histogram bucketing, and efficient key-based lookup-table stages",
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
      intro: "Read and write CSV and JSON files and validate incoming records against a simple, explicit row schema.",
      prereqs: ["cp2_w04_dicts"],
      skills: ["csv_json", "contracts"],
      outcomes: [
        "Load structured records from CSV (DictReader) and JSON files",
        "Validate required columns, numeric types, and physical ranges with row conservation",
        "Export clean pipeline outputs to CSV or JSON"
      ],
      courseOutcomeNums: [5],
      engineeringFocus: "Validate raw telemetry files before processing",
      patterns: ["schema-validator", "csv-loader", "json-export"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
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
      intro: "Build pure cleaning functions for missing values, hardware sentinels, physical bounds, simple imputation, and unit or min-max scaling (statistical IQR/z-score and interpolation are optional challenge extensions).",
      prereqs: ["cp2_w05_csv_json"],
      skills: ["data_clean", "decomposition"],
      outcomes: [
        "Detect missing values, NaN, and hardware sentinels while keeping valid zero readings intact",
        "Write pure, non-mutating cleaning functions for simple imputation (drop, mean/median, forward fill) and physical-bounds clipping or flagging",
        "Apply unit normalization and zero-range-guarded min-max scaling (optional challenge: IQR, z-score, and gap interpolation)"
      ],
      courseOutcomeNums: [6],
      engineeringFocus: "Clean noisy temperature and voltage streams",
      patterns: ["validate-filter-normalize", "outlier-guard"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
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
      intro: "Use NumPy 1D and 2D arrays, shapes, boolean masks, and axis reductions inside your compute stage, verified against pure-Python loops with np.allclose().",
      prereqs: ["cp2_w06_clean"],
      skills: ["numpy_vec"],
      outcomes: [
        "Create 1D and 2D NumPy arrays and reason clearly about shape, ndim, and dtype",
        "Apply vectorized arithmetic, np.clip, boolean masks (&, |, ~), and axis=0 vs axis=1 summaries",
        "Verify vectorized outputs against reference loops with np.allclose() (optional challenge: broadcasting and convolution)"
      ],
      courseOutcomeNums: [7],
      engineeringFocus: "Vectorize batch sensor signal calculations",
      patterns: ["vectorized-mask", "axis-summary"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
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
      intro: "Present pipeline results in clear engineering figures using fig, ax = plt.subplots() with titles, labeled units, grids, legends, and threshold lines.",
      prereqs: ["cp2_w07_numpy"],
      skills: ["matplotlib"],
      outcomes: [
        "Build clear engineering figures (line, scatter, bar, histogram) with titles, axis labels with units, grids, legends, and threshold lines",
        "Keep Output plotting stages separate from Clean and Compute logic using fig, ax = plt.subplots()",
        "Save figures cleanly before displaying them (optional challenge: multi-panel diagnostic dashboards)"
      ],
      courseOutcomeNums: [7],
      engineeringFocus: "Visualize raw vs filtered measurement series",
      patterns: ["comparison-plot", "labeled-figure"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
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
      intro: "Write focused assert-based test suites covering normal cases, boundaries, bad inputs, float tolerances, expected exceptions, and purity invariants.",
      prereqs: ["cp2_w03_modular", "cp2_w06_clean"],
      skills: ["assert_test", "contracts"],
      outcomes: [
        "Test normal, boundary, empty, and malformed inputs with assert and math.isclose()",
        "Verify expected ValueError exceptions explicitly without bare except: blocks",
        "Check stage invariants (row conservation, bounds, input immutability) before wiring stages together"
      ],
      courseOutcomeNums: [8],
      engineeringFocus: "Build a stage-by-stage verification suite",
      patterns: ["unit-assert", "edge-case-matrix"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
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
      intro: "Ask 'Where is my program slow?' using empirical timing with time.perf_counter(), repeated trials, stage profiling, and verified speedups (formal Big-O theory starts in DSA).",
      prereqs: ["cp2_w07_numpy", "cp2_w09_testing"],
      skills: ["profiling", "numpy_vec"],
      outcomes: [
        "Measure stage execution time empirically with time.perf_counter() across multiple trials",
        "Profile pipeline stages to locate real bottlenecks before optimizing",
        "Verify output equivalence with assert/np.allclose() before reporting practical set, join, or NumPy speedups"
      ],
      courseOutcomeNums: [8],
      engineeringFocus: "Profile each stage of a sensor analyzer",
      patterns: ["stage-timing", "before-after-benchmark"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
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
      intro: "Organize pipeline helpers into plain .py modules with clean imports, stdlib-safe filenames, and if __name__ == '__main__': guards (advanced packaging and circular-import audits are optional challenges).",
      prereqs: ["cp2_w03_modular", "cp2_w09_testing"],
      skills: ["modules", "decomposition"],
      outcomes: [
        "Split pipeline stages into plain .py module files with clear responsibilities",
        "Use explicit imports cleanly while avoiding wildcard import * and stdlib filename shadowing",
        "Protect script entry points and self-tests with if __name__ == '__main__':"
      ],
      courseOutcomeNums: [3, 8],
      engineeringFocus: "Split sensor helpers into clean .py stage modules",
      patterns: ["stage-module-layout", "clean-imports", "main-guard"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 12,
      topicId: "cp2_w12_proj_start",
      title: "Guided Synthesis Case Study: Sensor Log Analyzer (Build)",
      shortTitle: "Case Study: Build",
      worldId: "w12",
      worldName: "Sensor Lab",
      sprite: "palm",
      boss: null,
      intro: "Follow the Guided Synthesis Case Study (Sensor Log Analyzer) to see Weeks 1–11 wired end to end, then mirror the same structure in your own assigned Semester Project.",
      prereqs: ["cp2_w11_modules"],
      skills: ["sensor_pipeline", "data_clean", "matplotlib"],
      outcomes: [
        "Draw a dependency graph and stage contracts before coding",
        "Implement CSV ingest, pure per-sensor normalization, summary, and export stages",
        "Wire every stage through a thin orchestration main() and mirror the pattern in your assigned Semester Project"
      ],
      courseOutcomeNums: [3, 5, 6, 7],
      engineeringFocus: "Assemble the Guided Synthesis Case Study (Sensor Log Analyzer)",
      patterns: ["end-to-end-pipeline"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 13,
      topicId: "cp2_w13_proj_extend",
      title: "Guided Synthesis Case Study: Extend & Harden",
      shortTitle: "Case Study: Extend",
      worldId: "w13",
      worldName: "Signal Bay",
      sprite: "tree",
      boss: null,
      intro: "Extend the Guided Synthesis Case Study with moving-average and median filters, CONFIG-driven selection, and regression tests without breaking existing stages.",
      prereqs: ["cp2_w12_proj_start"],
      skills: ["sensor_pipeline", "config", "assert_test"],
      outcomes: [
        "Extend a modular pipeline with moving-average and median smoothing filters cleanly",
        "Control filter choices and window sizes from one CONFIG dictionary",
        "Expand assert regression suites to harden both the Guided Synthesis Case Study and your assigned Semester Project"
      ],
      courseOutcomeNums: [3, 6, 8],
      engineeringFocus: "Extend the Guided Synthesis Case Study with smoothing filters and regression tests",
      patterns: ["signal-smoothing", "regression-tests"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 14,
      topicId: "cp2_w14_demo",
      title: "Final: Case Study Audit, Project Demo & Reflection",
      shortTitle: "Demo & Reflection",
      worldId: "w14",
      worldName: "Showcase Arena",
      sprite: "arena",
      boss: null,
      intro: "Audit pipeline quality on the Guided Synthesis Case Study, verify regression and acceptance checks, and prepare your assigned Semester Project live presentation.",
      prereqs: ["cp2_w13_proj_extend"],
      skills: ["sensor_pipeline", "assert_test", "decomposition"],
      outcomes: [
        "Audit code structure, docstrings, exception safety, and function contracts across stages",
        "Verify regression diffs and final acceptance tests on unseen data",
        "Walk through your assigned Semester Project architecture, tests, and live demo changes confidently"
      ],
      courseOutcomeNums: [3, 8],
      engineeringFocus: "Verify final pipeline quality and present your assigned Semester Project",
      patterns: ["design-review", "test-report"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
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
    VERSION: "2026-cp2-w01-w14",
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
    ],
    [
      "CSV DictReader + Schema Check",
      "import csv, io\n\ncsv_text = \"sensor_id,temp_c\\nS1,24.5\\nS2,ERR\\nS3,31.2\\n\"\nvalid = []\nfor row in csv.DictReader(io.StringIO(csv_text)):\n    try:\n        valid.append((row[\"sensor_id\"], float(row[\"temp_c\"])))\n    except ValueError:\n        continue\nprint(\"Valid rows:\", valid)\n"
    ],
    [
      "NumPy Mask & Axis Summary",
      "import numpy as np\n\n# 3 timestamps x 2 sensor channels\nM = np.array([[22.0, 45.0], [24.0, 47.0], [26.0, 49.0]])\nprint(\"Shape:\", M.shape)\nprint(\"Per-sensor mean (axis=0):\", M.mean(axis=0).tolist())\nprint(\"Per-time max (axis=1):\", M.max(axis=1).tolist())\n"
    ]
  ];

  const navigation = [
    { route: "home", icon: "campaign", label: "Campaign", tileSub: null },
    { route: "final-prep", icon: "star", label: "Exam Prep", tileSub: "14-week readiness", showTile: true },
    { route: "decompose", icon: "bulb", label: "Pipeline Builder", tileSub: "Decompose into stages", showTile: true },
    { route: "projects", icon: "bolt", label: "Projects", tileSub: "12 term projects", showTile: true },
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

  const cp2PackRoot = (globalThis.__PQ_PACK_DATA__ && globalThis.__PQ_PACK_DATA__.cp2) || {};
  const emptyBank = { diagnostic: null, items: [], coach: { topics: {}, weekToTopics: {} } };
  const bankW01W04 = cp2PackRoot.bankW01W04 || emptyBank;
  const bankW05W09 = cp2PackRoot.bankW05W09 || emptyBank;
  const bankW10W14 = cp2PackRoot.bankW10W14 || emptyBank;

  const rawCoachTopics = Object.assign(
    {},
    (bankW01W04.coach && bankW01W04.coach.topics) || {},
    (bankW05W09.coach && bankW05W09.coach.topics) || {},
    (bankW10W14.coach && bankW10W14.coach.topics) || {}
  );
  const coachTopics = Object.freeze(
    Object.fromEntries(
      Object.entries(rawCoachTopics).map(([k, v]) => [k, Object.freeze({ id: k, ...v })])
    )
  );
  const rawWeekToTopics = Object.assign(
    {},
    (bankW01W04.coach && bankW01W04.coach.weekToTopics) || {},
    (bankW05W09.coach && bankW05W09.coach.weekToTopics) || {},
    (bankW10W14.coach && bankW10W14.coach.weekToTopics) || {}
  );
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

  const mergedRawItems = []
    .concat(Array.isArray(bankW01W04.items) ? bankW01W04.items : [])
    .concat(Array.isArray(bankW05W09.items) ? bankW05W09.items : [])
    .concat(Array.isArray(bankW10W14.items) ? bankW10W14.items : []);
  const allItems = deepClone(mergedRawItems);
  const diagnostic = bankW01W04.diagnostic ? deepClone(bankW01W04.diagnostic) : null;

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
    { id: "data-numpy", name: "Data & NumPy" },
    { id: "testing", name: "Testing & Modules" },
    { id: "debugging", name: "Debug Lab" }
  ];

  const duelSkillMap = {
    refactor: ["refactor", "config"],
    functions: ["adv_funcs", "docstrings"],
    pipelines: ["decomposition", "contracts", "sensor_pipeline"],
    dicts: ["dict_pipeline"],
    "data-numpy": ["csv_json", "data_clean", "numpy_vec", "matplotlib"],
    testing: ["assert_test", "profiling", "modules"]
  };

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
    { id: "pipeline-builder", name: "Pipeline Architect", desc: "Decompose a multi-stage sensor pipeline in Week 3.", title: "Pipeline Architect" },
    { id: "data-cleaner", name: "Data Cleaner", desc: "Complete Week 5 schema validation and Week 6 pure data cleaning.", title: "Data Cleaner" },
    { id: "vector-visualizer", name: "Vector & Plot Engineer", desc: "Complete Week 7 NumPy axes and Week 8 engineering figure drills.", title: "Vector Engineer" },
    { id: "test-guardian", name: "Test Guardian", desc: "Complete Week 9 invariant tests and Week 10 stage profiling.", title: "Test Guardian" },
    { id: "pipeline-finisher", name: "Pipeline Finisher", desc: "Complete the Week 14 final pipeline refactor and acceptance test suite.", title: "Pipeline Finisher" }
  ];

  const bossRules = { solve: 500, noHints: 150, firstTry: 1.5, raidHit: 300, raidQuick: 100, raidRepeat: 80 };

  const inClassSchedule =
    "5 h / week: ~2 h lecture · 1.5 h PyQuest (CORE + 15 m Weekly Checkpoint fit in ~80–90 m; PRACTICE & CHALLENGE optional) · 1.5 h project with random demos. Midterm week and Week 14: presentations for everyone.";

  const projectCatalog = Array.isArray(globalThis.PQ_CP2_PROJECTS)
    ? globalThis.PQ_CP2_PROJECTS
    : ((globalThis.__PQ_PACK_DATA__ && globalThis.__PQ_PACK_DATA__.cp2 && Array.isArray(globalThis.__PQ_PACK_DATA__.cp2.projects))
      ? globalThis.__PQ_PACK_DATA__.cp2.projects
      : []);

  const manifest = {
    course_id: "cp2",
    course_key: "CP2",
    title: "Computer Programming II",
    shortTitle: "CP2",
    tagline: "Build larger programs",
    summary: "Refactoring, modular functions, data pipelines, testing, and projects.",
    inClassSchedule,
    version: "2026-cp2-w01-w14",
    status: "ready",
    review_eligible: true,

    identity: {
      brandLabel: "PyQuest",
      brandAccent: "CP2",
      accentHex: "#0f766e",
      badgeIcon: "factory",
      campaignEyebrow: "CP2 · 14 weeks (Weeks 1–14 live)",
      campaignTitle: "Build larger programs",
      footerLabel: "14 weeks · CP2 Curriculum",
      inClassSchedule,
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
    projects: deepClone(projectCatalog),

    modes: {
      botApi: {},
      botLevels: [],
      duelCats,
      duelSkillMap,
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
        PQC.projects = deepClone(projectCatalog);
        PQC.inClassSchedule = inClassSchedule;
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

      registerRoutes() {
        // #projects is handled centrally by pyquest-core.js -> PQProjectLab.render
      },

      badgePredicates() {
        return {
          "first-mission": (s) => Boolean(s && s.done && Object.keys(s.done).length >= 1),
          "clean-refactor": (s) => Boolean(s && s.done && s.done["cp2-w01-refactor-alarm"]),
          "pipeline-builder": (s) => Boolean(s && s.done && s.done["cp2-w03-dec-sensor-validator"]),
          "data-cleaner": (s) => Boolean(s && s.done && s.done["cp2-w05-code-schema-row"] && s.done["cp2-w06-code-forward-fill"]),
          "vector-visualizer": (s) => Boolean(s && s.done && s.done["cp2-w07-code-2d-axes"] && s.done["cp2-w08-code-line-standard"]),
          "test-guardian": (s) => Boolean(s && s.done && s.done["cp2-w09-tests-clean-invariants"] && s.done["cp2-w10-code-hotspot-pct"]),
          "pipeline-finisher": (s) => Boolean(s && s.done && s.done["cp2-w14-refactor-final-stage"] && s.done["cp2-w14-tests-final-pack"])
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
