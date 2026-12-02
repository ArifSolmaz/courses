// PyQuest Platform — Data Structures and Algorithms (DSA) Course Pack Manifest
// Step 1 valid schema stub aligned to the 14-week BUILD -> WATCH -> MEASURE plan
// (Weeks 1-4 content and Algorithm Arena labs populated in Step 6).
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
    "Predict time and space complexity with Big-O notation and verify growth using operation counts and time.perf_counter().",
    "Build core data structures from scratch in Python using classes: growable arrays, linked lists, stacks, queues, ring buffers, hash tables, heaps, and binary trees.",
    "Trace pointer updates, stack frames, probe sequences, tree traversals, and graph frontiers step by step.",
    "Choose between linear, logarithmic, and constant-time data structures based on real access patterns and measured evidence.",
    "Implement BFS and DFS on adjacency-list graphs and find shortest obstacle-free paths on 2D occupancy grids.",
    "Combine data structures in a complete mechatronics capstone system with verified performance benchmarks."
  ];

  const DEFAULT_MASTERY_CRITERIA = {
    minDistinctItems: 4,
    minFormats: 2,
    requireSubstantive: true
  };

  const DEFAULT_ACTIVITY_TYPES = ["predict", "trace", "measure", "code", "concept"];

  const SKILLS = [
    { id: "big_o", name: "Big-O Growth", group: "Measurement", week: 1 },
    { id: "benchmark", name: "Benchmarking", group: "Measurement", week: 1 },
    { id: "classes_primer", name: "Python Classes", group: "Foundations", week: 2 },
    { id: "dynamic_array", name: "Growable Arrays", group: "Linear", week: 2 },
    { id: "linked_list", name: "Linked Lists", group: "Linear", week: 3 },
    { id: "stack_queue", name: "Stacks & Queues", group: "Linear", week: 4 },
    { id: "ring_buffer", name: "Ring Buffers", group: "Linear", week: 4 },
    { id: "recursion", name: "Recursion", group: "Algorithms", week: 5 },
    { id: "binary_search", name: "Binary Search", group: "Algorithms", week: 6 },
    { id: "sorting", name: "Sorting", group: "Algorithms", week: 7 },
    { id: "hashing", name: "Hash Tables", group: "Lookup", week: 8 },
    { id: "heap_pq", name: "Heaps & PQ", group: "Hierarchical", week: 9 },
    { id: "trees", name: "Trees & Traversals", group: "Hierarchical", week: 10 },
    { id: "bst", name: "Binary Search Trees", group: "Hierarchical", week: 11 },
    { id: "graphs", name: "Graphs (BFS/DFS)", group: "Graphs", week: 12 },
    { id: "grid_bfs", name: "Grid BFS", group: "Graphs", week: 13 }
  ];

  const MISCONCEPTIONS = {
    list_pop0: {
      name: "O(n) front removal on a list",
      fix: "list.pop(0) shifts every remaining item. Use collections.deque.popleft() or a ring buffer for O(1) queue removal."
    },
    amortized_double: {
      name: "Resizing by +1 instead of doubling",
      fix: "Growing an array by a constant amount makes n appends O(n^2); doubling capacity keeps append O(1) amortized."
    },
    self_missing: {
      name: "Missing self in class methods",
      fix: "Every instance method receives `self` as its first parameter and stores object fields on `self.<name>`."
    },
    lost_pointer: {
      name: "Overwriting the next pointer too early",
      fix: "Save `node.next` (or connect the new node first) before updating `head` or `prev.next` so the rest of the chain is not lost."
    },
    missing_base_case: {
      name: "Missing or unreachable base case",
      fix: "Ensure every recursive call moves strictly toward a base case that stops without recursing."
    },
    unsorted_bsearch: {
      name: "Binary search on unsorted data",
      fix: "Binary search requires sorted order; factor in the O(n log n) sort cost when deciding if sort-once-search-many pays off."
    },
    tombstone_delete: {
      name: "Clearing a slot to None in linear probing",
      fix: "In open-addressed hash tables, deleting a key must leave a tombstone marker so later searches do not stop early."
    },
    skewed_bst: {
      name: "Assuming a BST is always O(log n)",
      fix: "Inserting already-sorted keys turns an unbalanced BST into a linked chain with O(n) search."
    },
    bfs_visited_late: {
      name: "Marking BFS nodes visited on pop instead of enqueue",
      fix: "Mark a node or grid cell visited as soon as you enqueue it, or duplicates will flood the queue."
    },
    quadratic_in: {
      name: "Repeated O(n) list membership inside a loop",
      fix: "Checking `x in a_list` inside a loop is O(n^2). Convert the lookup collection to a set or dict for O(1) checks."
    }
  };

  // Exact 14-week BUILD -> WATCH -> MEASURE DSA syllabus (zero overlap with AA's Dijkstra/DP)
  const WEEKS = [
    {
      week: 1,
      topicId: "dsa_w01_measure",
      title: "Measuring Cost: Big-O & Operation Counting",
      shortTitle: "Measuring Cost",
      worldId: "w1",
      worldName: "Benchmark Lab",
      sprite: "computer",
      boss: null,
      intro: "Predict scaling with Big-O, count real operations, and measure runtime accurately with time.perf_counter().",
      prereqs: [],
      skills: ["big_o", "benchmark"],
      outcomes: [
        "Distinguish O(1), O(log n), O(n), O(n log n), and O(n^2) growth",
        "Measure real runtime cleanly with time.perf_counter()",
        "Connect operation counts to control-loop timing budgets"
      ],
      courseOutcomeNums: [1],
      engineeringFocus: "Verify sensor-loop latency against a 10 ms budget",
      patterns: ["op-counting", "perf-counter", "growth-curve"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 2,
      topicId: "dsa_w02_arrays",
      title: "Growable Arrays & Python Classes Primer",
      shortTitle: "Growable Arrays",
      worldId: "w2",
      worldName: "Array Yard",
      sprite: "box",
      boss: null,
      intro: "Learn Python classes (__init__, self, methods) and build a growable dynamic array to see why doubling is amortized O(1).",
      prereqs: ["dsa_w01_measure"],
      skills: ["classes_primer", "dynamic_array"],
      outcomes: [
        "Define clean Python classes with __init__, self, and __repr__",
        "Build a dynamic array that doubles capacity when full",
        "Measure copy counts for +1 growth vs doubling growth"
      ],
      courseOutcomeNums: [1, 2],
      engineeringFocus: "Buffer variable-length encoder telemetry safely",
      patterns: ["class-state", "capacity-doubling", "amortized-cost"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 3,
      topicId: "dsa_w03_linked",
      title: "Linked Lists & Pointer Tracing",
      shortTitle: "Linked Lists",
      worldId: "w3",
      worldName: "Pointer Bridge",
      sprite: "canyon",
      boss: null,
      intro: "Build Node and singly/doubly linked lists, trace every link update, and benchmark front insert against arrays.",
      prereqs: ["dsa_w02_arrays"],
      skills: ["linked_list", "classes_primer"],
      outcomes: [
        "Build Node and LinkedList classes supporting prepend, append, find, and delete",
        "Trace head and next pointer updates without losing nodes",
        "Measure linked list vs array trade-offs for indexing vs front insertion"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Manage dynamic command chains on a robot controller",
      patterns: ["node-traversal", "pointer-rewire", "two-pointer"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 4,
      topicId: "dsa_w04_stacks_queues",
      title: "Stacks, Queues, Deques & Ring Buffers",
      shortTitle: "Stacks, Queues & Rings",
      worldId: "w4",
      worldName: "Command Depot",
      sprite: "factory",
      boss: null,
      intro: "Build LIFO stacks, FIFO queues, fixed-size CircularBuffer ring buffers, and a CNC G-code bracket validator.",
      prereqs: ["dsa_w03_linked"],
      skills: ["stack_queue", "ring_buffer"],
      outcomes: [
        "Choose between stack (LIFO), queue (FIFO), deque, and fixed-size ring buffer",
        "Implement a bounded CircularBuffer with O(1) push and overwrite",
        "Validate CNC G-code brackets with a stack and benchmark pop(0) vs deque.popleft()"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Validate CNC G-code and buffer high-rate vibration samples",
      patterns: ["lifo-stack", "fifo-deque", "circular-buffer"],
      examWeight: 9,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 5,
      topicId: "dsa_w05_recursion",
      title: "Recursion, Call Stack & Memoization",
      shortTitle: "Recursion",
      worldId: "w5",
      worldName: "Stack Tower",
      sprite: "tower",
      boss: null,
      intro: "Trace the call stack, identify base and recursive cases, and speed up repeated subproblems with memoization.",
      prereqs: ["dsa_w04_stacks_queues"],
      skills: ["recursion", "big_o"],
      outcomes: [
        "Trace recursive call frames and stack depth by hand",
        "Write clear base cases and recursive steps",
        "Measure naive exponential recursion vs memoized lookup"
      ],
      courseOutcomeNums: [1, 3],
      engineeringFocus: "Trace hierarchical assembly bills of materials",
      patterns: ["base-recursive", "call-stack-trace", "memo-cache"],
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
      topicId: "dsa_w06_search",
      title: "Searching: Linear vs Binary Search",
      shortTitle: "Searching",
      worldId: "w6",
      worldName: "Bisect Ridge",
      sprite: "dial",
      boss: null,
      intro: "Implement iterative binary search, use Python's bisect module, and measure when sort-once-search-many wins.",
      prereqs: ["dsa_w01_measure", "dsa_w02_arrays"],
      skills: ["binary_search", "benchmark"],
      outcomes: [
        "Trace low, mid, and high invariants in binary search without off-by-one bugs",
        "Use bisect for range queries on sorted timestamps",
        "Measure break-even query counts for sort-once-search-many"
      ],
      courseOutcomeNums: [1, 3, 4],
      engineeringFocus: "Locate timestamped events in sorted telemetry logs",
      patterns: ["binary-search-invariant", "bisect-range"],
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
      topicId: "dsa_w07_sort",
      title: "Sorting Algorithms & Trade-Offs",
      shortTitle: "Sorting",
      worldId: "w7",
      worldName: "Sorting Arena",
      sprite: "arena",
      boss: null,
      intro: "Step through insertion, selection, merge, and quicksort in the Sorting Arena and compare comparisons, writes, and stability.",
      prereqs: ["dsa_w05_recursion", "dsa_w06_search"],
      skills: ["sorting", "benchmark"],
      outcomes: [
        "Trace insertion, selection, merge, and quicksort step by step",
        "Compare O(n^2) vs O(n log n) algorithms on random, nearly-sorted, and reversed inputs",
        "Explain stability and how Python Timsort behaves in practice"
      ],
      courseOutcomeNums: [1, 3, 4],
      engineeringFocus: "Order calibration tables with minimal writes",
      patterns: ["divide-and-merge", "in-place-shift", "stability"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 8,
      topicId: "dsa_w08_hashing",
      title: "Hash Tables: Chaining & Linear Probing",
      shortTitle: "Hash Tables",
      worldId: "w8",
      worldName: "Hash Depot",
      sprite: "cave",
      boss: null,
      intro: "Build hash tables with separate chaining and linear probing, handle tombstones cleanly, and measure load factor.",
      prereqs: ["dsa_w02_arrays", "dsa_w03_linked"],
      skills: ["hashing", "benchmark"],
      outcomes: [
        "Implement hash-table insert, lookup, update, and delete",
        "Explain collisions, load factor, and why linear probing needs tombstones",
        "Benchmark hash lookup vs linear and binary search"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Index part serial numbers and sensor IDs in O(1)",
      patterns: ["chaining-buckets", "linear-probing-tombstone"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 9,
      topicId: "dsa_w09_heaps",
      title: "Heaps & Priority Queues",
      shortTitle: "Heaps & PQ",
      worldId: "w9",
      worldName: "Priority Spire",
      sprite: "castle",
      boss: null,
      intro: "Build a binary min-heap, use heapq for top-k and task scheduling, and compare heap operations against repeated sorting.",
      prereqs: ["dsa_w02_arrays", "dsa_w07_sort"],
      skills: ["heap_pq", "benchmark"],
      outcomes: [
        "Trace sift-up and sift-down on an array-backed binary heap",
        "Use heapq to schedule urgent tasks and find top-k readings",
        "Benchmark O(n log k) heap selection vs full O(n log n) sorting"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Schedule welding jobs by priority and cooldown",
      patterns: ["min-heap-sift", "top-k-stream", "priority-scheduler"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 10,
      topicId: "dsa_w10_trees",
      title: "Trees & Traversals",
      shortTitle: "Trees",
      worldId: "w10",
      worldName: "Tree Canopy",
      sprite: "tree",
      boss: null,
      intro: "Represent hierarchical data with TreeNode and trace pre-order, in-order, post-order, and level-order traversals.",
      prereqs: ["dsa_w04_stacks_queues", "dsa_w05_recursion"],
      skills: ["trees", "recursion"],
      outcomes: [
        "Build binary tree nodes and compute height and node counts",
        "Trace pre-order, in-order, post-order, and level-order outputs",
        "Match each traversal order to its natural engineering use case"
      ],
      courseOutcomeNums: [2, 3],
      engineeringFocus: "Traverse robot subsystem trees and expression trees",
      patterns: ["dfs-traversals", "bfs-level-order"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 11,
      topicId: "dsa_w11_bst",
      title: "Binary Search Trees: Balanced vs Skewed",
      shortTitle: "BST",
      worldId: "w11",
      worldName: "BST Garden",
      sprite: "palm",
      boss: null,
      intro: "Build BST insert and search, explore balanced vs skewed trees in BST Sandbox, and measure why tree shape governs speed.",
      prereqs: ["dsa_w10_trees"],
      skills: ["bst", "benchmark"],
      outcomes: [
        "Maintain the BST ordering invariant during insert and search",
        "Verify that in-order traversal of a BST yields sorted keys",
        "Contrast O(log n) balanced search against O(n) skewed search"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Maintain ordered calibration thresholds dynamically",
      patterns: ["bst-invariant", "height-vs-cost"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 12,
      topicId: "dsa_w12_graphs",
      title: "Graphs: Adjacency Lists, BFS & DFS",
      shortTitle: "Graphs",
      worldId: "w12",
      worldName: "Graph Network",
      sprite: "door",
      boss: null,
      intro: "Represent networks with adjacency lists, traverse with BFS and DFS, and detect connected components.",
      prereqs: ["dsa_w04_stacks_queues", "dsa_w08_hashing", "dsa_w10_trees"],
      skills: ["graphs", "stack_queue"],
      outcomes: [
        "Represent directed and undirected graphs with adjacency lists",
        "Trace BFS queues and DFS stacks with a visited set",
        "Count connected components and test reachability"
      ],
      courseOutcomeNums: [3, 5],
      engineeringFocus: "Check connectivity in factory sensor and relay networks",
      patterns: ["adjacency-list", "bfs-frontier", "connected-components"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 13,
      topicId: "dsa_w13_grid_bfs",
      title: "Grid BFS: Shortest Paths & Obstacles",
      shortTitle: "Grid BFS",
      worldId: "w13",
      worldName: "Occupancy Grid",
      sprite: "note",
      boss: null,
      intro: "Navigate 2D occupancy grids with breadth-first search to find guaranteed minimum-step obstacle-free paths.",
      prereqs: ["dsa_w12_graphs"],
      skills: ["grid_bfs", "graphs"],
      outcomes: [
        "Model a 2D obstacle map as an implicit four-neighbor graph",
        "Reconstruct shortest paths using parent pointers in BFS",
        "Handle blocked targets, bounds checks, and visited sets cleanly"
      ],
      courseOutcomeNums: [3, 5],
      engineeringFocus: "Plan shortest collision-free paths for a mobile robot",
      patterns: ["grid-neighbors", "parent-path-reconstruct"],
      examWeight: 5,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "coming_soon",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 14,
      topicId: "dsa_w14_capstone",
      title: "Capstone: Mechatronics Data-Structure Systems",
      shortTitle: "Capstone Project",
      worldId: "w14",
      worldName: "Systems Hub",
      sprite: "house",
      boss: null,
      intro: "Expand a mechatronics system (CNC G-Code Validator, Vibration Spike Detector, Robotic Arm Undo/Redo, or Welding Scheduler) with benchmarks.",
      prereqs: ["dsa_w04_stacks_queues", "dsa_w09_heaps", "dsa_w13_grid_bfs"],
      skills: ["stack_queue", "ring_buffer", "heap_pq", "benchmark"],
      outcomes: [
        "Select and justify multiple data structures for one engineering problem",
        "Implement clean classes with verified invariants and edge-case tests",
        "Prove performance choices with measured benchmark curves"
      ],
      courseOutcomeNums: [1, 2, 4, 6],
      engineeringFocus: "Build and benchmark a complete mechatronics DS subsystem",
      patterns: ["ds-selection", "benchmark-proof"],
      examWeight: 5,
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
    return (BY_WEEK[wk] && BY_WEEK[wk].topicId) || "dsa_w01_measure";
  };

  const MATRIX = deepFreeze({
    VERSION: "2026-dsa-14w-stub",
    COURSE: "DSA",
    COURSE_TITLE: "Data Structures and Algorithms",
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
      "Benchmark with perf_counter()",
      "import time\n\nfor n in [1000, 5000, 20000]:\n    data = list(range(n))\n    t0 = time.perf_counter()\n    found = (n - 1) in data\n    dt_ms = (time.perf_counter() - t0) * 1000\n    print(f\"n={n:5d}: {dt_ms:.3f} ms (found={found})\")\n"
    ],
    [
      "Classes Primer: Node Chain",
      "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nhead = Node(\"SCAN\", Node(\"GRIP\", Node(\"LIFT\")))\ncur = head\nwhile cur is not None:\n    print(cur.value)\n    cur = cur.next\n"
    ],
    [
      "Fixed-Size Ring Buffer",
      "class CircularBuffer:\n    def __init__(self, capacity):\n        self.buf = [None] * capacity\n        self.cap = capacity\n        self.idx = 0\n\n    def push(self, x):\n        self.buf[self.idx] = x\n        self.idx = (self.idx + 1) % self.cap\n\nrb = CircularBuffer(3)\nfor v in [10, 20, 30, 40]:\n    rb.push(v)\nprint(rb.buf)\n"
    ],
    [
      "deque.popleft() Queue",
      "from collections import deque\n\nq = deque([\"JOB-1\", \"JOB-2\", \"JOB-3\"])\nwhile q:\n    print(\"Running\", q.popleft())\n"
    ]
  ];

  // DSA-specific navigation: NO Bug Hunt, NO CodeBots, NO Sensor Project!
  const navigation = [
    { route: "home", icon: "campaign", label: "DSA Campaign", tileSub: null },
    { route: "structure-lab", icon: "puzzles", label: "Structure Lab", tileSub: "Build from scratch", showTile: true },
    { route: "trace-it", icon: "bulb", label: "Trace It", tileSub: "Step through pointers", showTile: true },
    { route: "complexity-lab", icon: "clock", label: "Complexity Lab", tileSub: "Measure Big-O curves", showTile: true },
    { route: "algo-arena", icon: "arena", label: "Algorithm Arena", tileSub: "Visual DS drills", showTile: true },
    { route: "graph-quest", icon: "bolt", label: "Graph Quest", tileSub: "BFS, DFS & grids", showTile: true },
    { route: "boss", icon: "boss", label: "Boss Problems", tileSub: "Multi-DS challenges", showTile: true },
    { route: "final-prep", icon: "star", label: "Exam Prep", tileSub: "14-week readiness", showTile: true },
    { route: "league", icon: "league", label: "DSA League", tileSub: "Class & bots", showTile: true },
    { route: "sandbox", icon: "sandbox", label: "Sandbox", tileSub: null },
    { route: "profile", icon: "profile", label: "Profile", tileSub: null },
    null,
    { route: "teacher", icon: "teacher", label: "Teacher", tileSub: null, teacherOnly: true }
  ];

  const fallbackTopicByWeek = [null].concat(WEEKS.map((w) => w.topicId));
  const weekOrder = Object.freeze(WEEKS.map((w) => w.topicId));
  const weekNumToTopicId = Object.freeze([""].concat(WEEKS.map((w) => w.topicId)));

  const coach = Object.freeze({
    TOPICS: Object.freeze({}),
    WEEK_TO_TOPICS: Object.freeze({}),
    WEEK_TOPIC_MAP: Object.freeze({}),
    WEEK_ORDER: weekOrder,
    WEEK_NUM_TO_TOPIC_ID: weekNumToTopicId,
    topics: Object.freeze({}),
    weekToTopics: Object.freeze({}),
    weekOrder,
    weekNumToTopicId
  });

  const weeks = WEEKS.map((w) => ({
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
    missions: []
  }));

  const duelCats = [
    { id: "big-o", name: "Big-O" },
    { id: "arrays-lists", name: "Arrays & Lists" },
    { id: "stacks-queues", name: "Stacks & Queues" },
    { id: "trees-heaps", name: "Trees & Heaps" },
    { id: "graphs", name: "Graphs" }
  ];

  const duelTiers = [
    { id: 1, name: "O(1) Warmup", par: 180, xp: 30 },
    { id: 2, name: "O(log n)", par: 270, xp: 45 },
    { id: 3, name: "O(n log n)", par: 400, xp: 65 },
    { id: 4, name: "Optimal", par: 600, xp: 90 }
  ];

  const arenaBots = [
    { id: "linear", name: "LinearBot", rating: 900, blurb: "Scans every list from index 0 to the end.", acc: [0.65, 0.9], attempts: [2, 3], eff: [1.5, 2.5], speed: [0.8, 1.3] },
    { id: "logbot", name: "LogBot", rating: 1300, blurb: "Cuts the search space in half every step.", acc: [0.9, 1], attempts: [1, 2], eff: [0.95, 1.15], speed: [0.4, 0.7] }
  ];

  const skins = [
    { id: "dsa-violet", name: "Graph Violet", level: 1, body: "#6d28d9", trim: "#c4b5fd", dark: "#4c1d95" },
    { id: "dsa-amber", name: "Benchmark Gold", level: 4, body: "#d97706", trim: "#fef3c7", dark: "#92400e" }
  ];

  const badges = [
    { id: "first-mission", name: "First Benchmark", desc: "Complete your first DSA mission." },
    { id: "pointer-tracer", name: "Pointer Tracer", desc: "Complete Week 3 linked list pointer drills.", title: "Pointer Tracer" },
    { id: "grid-navigator", name: "Grid Navigator", desc: "Find shortest paths in Week 13 Grid BFS.", title: "Grid Navigator" }
  ];

  const bossRules = { solve: 500, noHints: 150, firstTry: 1.5, raidHit: 300, raidQuick: 100, raidRepeat: 80 };

  const DSA_PLACEHOLDER_ROUTES = [
    ["structure-lab", "Structure Lab", "Build arrays, linked lists, stacks, ring buffers, hash tables, heaps, and trees from scratch."],
    ["trace-it", "Trace It", "Step through pointer updates, call stacks, probe sequences, and traversals one operation at a time."],
    ["complexity-lab", "Complexity Lab", "Predict Big-O growth and compare real operation counts and time.perf_counter() curves."],
    ["algo-arena", "Algorithm Arena", "Interactive visual labs: Sorting Arena, Hash Depot, BST Sandbox, and Stack/Queue Command Centre."],
    ["graph-quest", "Graph Quest", "Explore adjacency-list BFS/DFS and 2D occupancy-grid shortest-path navigation."]
  ];

  const manifest = {
    course_id: "dsa",
    course_key: "DSA",
    title: "Data Structures and Algorithms",
    shortTitle: "DSA",
    tagline: "Think algorithmically",
    summary: "Build, watch, and measure arrays, linked lists, stacks, queues, trees, and graphs.",
    version: "2026-dsa-14w-stub",
    status: "coming_soon",
    review_eligible: false,

    identity: {
      brandLabel: "PyQuest",
      brandAccent: "DSA",
      accentHex: "#6d28d9",
      badgeIcon: "arena",
      footerLabel: "14 weeks · DSA Curriculum",
      outcomes: COURSE_OUTCOMES.slice(),
      sandboxExamples: deepClone(SANDBOX_EXAMPLES)
    },

    navigation,
    matrix: MATRIX,
    skills: deepClone(SKILLS),
    misconceptions: deepClone(MISCONCEPTIONS),
    weeks,
    items: [],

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
      algorithmArena: {
        status: "coming_soon",
        labs: ["sorting-arena", "hash-depot", "bst-sandbox", "stack-queue-command"]
      }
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
        PQC.bank = [];
        PQC.bugs = [];
        PQC.codeBank = [];
        PQC.decompose = [];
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
          worlds: PQC.worlds.length, bank: 0, bugs: 0, codeBank: 0, decompose: 0,
          parsons: 0, botLevels: 0, bugbot: 0, golf: 0, professor: 0, rooms: 0, explain: 0, bosses: 0
        });
        PQC.getWeekCatalog = (wk) => {
          const n = Number(wk) || 1;
          return {
            week: n,
            world: PQC.worlds.find((w) => w.n === n) || null,
            meta: BY_WEEK[n] || null,
            campaign: [], code: [], bugs: [], decompose: [], quiz: [], parsons: [], bots: [], all: []
          };
        };
        return PQC;
      },

      registerRoutes(addRoute, PQ) {
        const register = typeof addRoute === "function"
          ? addRoute
          : (PQ && typeof PQ.route === "function" ? PQ.route.bind(PQ) : null);
        if (!register) return;

        for (const [slug, label, desc] of DSA_PLACEHOLDER_ROUTES) {
          register(new RegExp("^" + slug + "$"), slug, () => {
            const h = PQ && PQ.h;
            if (!h) return { el: document.createTextNode(label + " is coming soon."), crumbs: [[label]] };
            return {
              el: h("div.stack",
                h("div",
                  h("div.eyebrow", "DSA · " + label),
                  h("h1", label),
                  h("p", desc)
                ),
                h("div.card.stack",
                  h("div.eyebrow", "Coming soon"),
                  h("h3", label + " unlocks with DSA Weeks 1–4"),
                  h("p.small", "You can already try the DSA Python examples in Sandbox or explore the 14-week syllabus map."),
                  h("div.row",
                    h("button.btn.blue", { type: "button", onclick: () => PQ.go("sandbox") }, "Open Sandbox"),
                    h("button.btn.plain", { type: "button", onclick: () => PQ.go("home") }, "Back to DSA Campaign")
                  )
                )
              ),
              crumbs: [[label]]
            };
          });
        }
      },

      badgePredicates() {
        return {};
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
  packData.dsa = { matrix: MATRIX, coach };

  if (globalThis.PQPlatform && typeof PQPlatform.registerPack === "function") {
    PQPlatform.registerPack(manifest);
  } else {
    globalThis.PQCoursePacks = globalThis.PQCoursePacks || {};
    globalThis.PQCoursePacks[manifest.course_id] = manifest;
  }
})();
