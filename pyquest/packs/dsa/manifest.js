// PyQuest Platform — Data Structures and Algorithms (DSA) Course Pack Manifest
// Weeks 1–14 + CP1/CP2 Warm-Up Diagnostic + Algorithm Arena + Live Graph Quest ready.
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
    "Predict time and space complexity with Big-O notation and verify growth using estimated operation counts (PyQuest Complexity Lab) and batched time.perf_counter() timings.",
    "Build core data structures from scratch in Python using classes: growable arrays, linked lists, stacks, queues, ring buffers, hash tables, heaps, and binary trees.",
    "Trace pointer updates, call stacks, probe sequences, tree traversals, and graph frontiers step by step on real Python objects.",
    "Choose between constant, logarithmic, linear, and quadratic data structures based on access patterns and measured evidence.",
    "Implement BFS and DFS on adjacency-list graphs and find shortest obstacle-free paths on 2D robot occupancy grids.",
    "Combine multiple data structures in a mechatronics capstone system with verified benchmark evidence."
  ];

  const DEFAULT_MASTERY_CRITERIA = {
    minDistinctItems: 4,
    minFormats: 2,
    requireSubstantive: true
  };

  const DEFAULT_ACTIVITY_TYPES = ["build_structure", "trace_structure", "measure_ops", "code", "predict", "concept"];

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
      fix: "Checking `x in a_list` inside a loop over m items costs O(m * n) (O(n^2) when m = n). Convert the lookup collection to a set or dict once before the loop for O(1) expected checks."
    }
  };

  // Exact 14-week BUILD -> WATCH -> MEASURE DSA syllabus (zero overlap with AA's Dijkstra/A*/MST/DP)
  const WEEKS = [
    {
      week: 1,
      topicId: "dsa_w01_measure",
      title: "Measuring Cost: Linear Scan, Growth & Python Sets",
      shortTitle: "Measuring Cost",
      worldId: "w1",
      worldName: "Benchmark Lab",
      sprite: "computer",
      boss: null,
      intro: "Count linear-scan steps, learn Python sets from scratch, compare repeated list vs set lookups using estimated operation counts and batched time.perf_counter() timings, and separate our four measurement tools (Python classes start in Week 2).",
      prereqs: [],
      skills: ["big_o", "benchmark"],
      outcomes: [
        "Count inspected elements in a linear scan across early, middle, last, empty, and missing cases",
        "Match flat (x1), doubling (x2), and quadrupling (x4) curves to O(1), O(n), and O(n^2)",
        "Use Python sets (set(), .add(), .discard(), in) to turn O(m * n) list scans into O(n + m) expected",
        "Distinguish Big-O analysis, PyQuest's estimated operation-cost model, batched time.perf_counter(), and MCU deadlines"
      ],
      courseOutcomeNums: [1, 4],
      engineeringFocus: "Verify fault-lookup scaling against a 50 ms factory scan cycle",
      patterns: ["linear-scan", "doubling-growth", "set-basics", "perf-counter-batch"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 2,
      topicId: "dsa_w02_arrays",
      title: "Arrays & Built-In Costs: DynamicArray, append vs insert(0)",
      shortTitle: "Growable Arrays",
      worldId: "w2",
      worldName: "Array Yard",
      sprite: "box",
      boss: null,
      intro: "Build your Python Classes Primer (class, object, self, __init__, attributes, references — using __repr__, __len__, and __getitem__ as helper tools), implement DynamicArray with capacity doubling and a plain capacity() method, and compare O(1) amortized append against O(n) single insert(0) (O(n^2) total across n calls).",
      prereqs: ["dsa_w01_measure"],
      skills: ["classes_primer", "dynamic_array", "benchmark"],
      outcomes: [
        "Build Python classes from scratch with class, object, self, __init__, instance attributes, and references (using __repr__, __len__, and __getitem__ as practical helper tools)",
        "Implement DynamicArray with capacity doubling, plain capacity() method, and strict bounds checks",
        "Measure why doubling gives O(1) amortized append while repeating +1 resizes or n calls to insert(0, x) (each O(n)) scales as O(n^2) total"
      ],
      courseOutcomeNums: [1, 2, 3],
      engineeringFocus: "Buffer variable-length encoder telemetry safely",
      patterns: ["dunder-methods", "capacity-doubling", "amortized-cost"],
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
      topicId: "dsa_w03_linked",
      title: "Linked Lists: Node Class, Insert/Delete & Robot Undo Trail",
      shortTitle: "Linked Lists",
      worldId: "w3",
      worldName: "Pointer Bridge",
      sprite: "canyon",
      boss: null,
      intro: "Build Node and singly LinkedList classes from scratch, watch real pointer rewiring in Trace It, and implement a RobotTrail undo history.",
      prereqs: ["dsa_w02_arrays"],
      skills: ["linked_list", "classes_primer"],
      outcomes: [
        "Build Node(value, next_node=None) and LinkedList supporting prepend, append, contains, pop_head() -> None, delete_all, and in-place reverse",
        "Trace head and next pointer updates without dropping nodes or creating cycles",
        "Compare O(1) linked-list prepend against O(n) list.insert(0) using estimated operation counts"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Manage dynamic waypoint undo trails on a mobile robot",
      patterns: ["node-traversal", "pointer-rewire", "three-pointer-reverse"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 4,
      topicId: "dsa_w04_stacks_queues",
      title: "Stacks, Queues & Deques: RingBuffer & G-Code Checker",
      shortTitle: "Stacks, Queues & Rings",
      worldId: "w4",
      worldName: "Command Depot",
      sprite: "factory",
      boss: null,
      intro: "Build LIFO stacks, validate CNC G-code brackets (catching interleaved ([)] traps), implement a non-throwing fixed-capacity RingBuffer, and compare deque.popleft() vs list.pop(0).",
      prereqs: ["dsa_w03_linked"],
      skills: ["stack_queue", "ring_buffer"],
      outcomes: [
        "Choose between stack (LIFO), queue (FIFO), deque, and fixed-capacity ring buffer",
        "Implement a bounded RingBuffer with O(1) modulo wrap-around enqueue (True/False) and dequeue (item/None)",
        "Validate CNC G-code brackets with a stack and verify empirically that deque.popleft() beats list.pop(0)"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Validate CNC G-code and buffer high-rate sensor streams",
      patterns: ["lifo-stack", "fifo-deque", "circular-ring-buffer"],
      examWeight: 9,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 5,
      topicId: "dsa_w05_recursion",
      title: "Recursion & the Call Stack (First-Look Memoization Extension)",
      shortTitle: "Recursion",
      worldId: "w5",
      worldName: "Stack Tower",
      sprite: "tower",
      boss: null,
      intro: "Trace live recursive call frames in Trace It, write clear base cases and smaller subproblems for nested BOM assemblies, and explore dict memoization as a Practice/Extension first look (full DP is in Year 3 AA).",
      prereqs: ["dsa_w04_stacks_queues"],
      skills: ["recursion", "big_o"],
      outcomes: [
        "Trace recursive call frames and stack depth step by step in Trace It",
        "Write clear base cases and recursive transitions without infinite recursion",
        "Practice/Extension: see memoization as a first-look dict cache that turns repeated exponential (~2^n) calls into O(n) expected work"
      ],
      courseOutcomeNums: [1, 3],
      engineeringFocus: "Sum hierarchical assembly bills of materials recursively",
      patterns: ["base-recursive", "call-stack-trace", "memo-first-look"],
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
      topicId: "dsa_w06_search",
      title: "Searching: Linear vs Binary (Sort Once, Search Many)",
      shortTitle: "Searching",
      worldId: "w6",
      worldName: "Bisect Ridge",
      sprite: "dial",
      boss: null,
      intro: "Implement iterative binary search and lower_bound, build SortedTelemetryIndex with Python's bisect module, and measure when sort-once-search-many beats repeated linear scans.",
      prereqs: ["dsa_w01_measure", "dsa_w02_arrays"],
      skills: ["binary_search", "benchmark"],
      outcomes: [
        "Trace low, mid, and high invariants in binary search (O(log n)) without infinite-loop bugs",
        "Use bisect for O(log n + k) range queries on sorted telemetry timestamps",
        "Evaluate break-even query counts for sort-once-search-many vs linear scans and O(n + m) expected hash lookups"
      ],
      courseOutcomeNums: [1, 3, 4],
      engineeringFocus: "Locate timestamped events in sorted telemetry logs",
      patterns: ["binary-search-invariant", "bisect-range"],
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
      topicId: "dsa_w07_sort",
      title: "Sorting: Insertion & Merge Sort Operation Counts",
      shortTitle: "Sorting",
      worldId: "w7",
      worldName: "Sorting Arena",
      sprite: "arena",
      boss: null,
      intro: "Implement and race Insertion Sort vs stable Merge Sort in the Sorting Arena, comparing estimated operation counts across random, nearly-sorted, and reversed inputs.",
      prereqs: ["dsa_w05_recursion", "dsa_w06_search"],
      skills: ["sorting", "benchmark"],
      outcomes: [
        "Trace Insertion Sort and Merge Sort step by step, tracking comparisons, shifts, and Merge Sort's O(n) auxiliary buffer",
        "Contrast O(n^2) worst-case Insertion Sort (O(n) best-case) vs guaranteed O(n log n) Merge Sort",
        "Explain sorting stability (<= in merge) and how Python's Timsort combines both ideas"
      ],
      courseOutcomeNums: [1, 3, 4],
      engineeringFocus: "Order calibration tables with minimal comparisons and writes",
      patterns: ["insertion-shift", "divide-and-merge", "stability"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: true,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 8,
      topicId: "dsa_w08_hashing",
      title: "Hash Tables: Chaining Core & Linear Probing",
      shortTitle: "Hash Tables",
      worldId: "w8",
      worldName: "Hash Depot",
      sprite: "cave",
      boss: null,
      intro: "Open the black box behind dict and set: build ChainingHashTable (CORE) and measure O(1) expected lookup, practice LinearProbingHashTable (PRACTICE), and explore _DELETED tombstones, rehashing, and effective load factor (CHALLENGE).",
      prereqs: ["dsa_w02_arrays", "dsa_w03_linked"],
      skills: ["hashing", "benchmark"],
      outcomes: [
        "Implement deterministic stable_hash(key, capacity) and hash-table put, get, delete, and __contains__",
        "Explain hash buckets, collisions, and chaining (CORE); practice linear probing (PRACTICE); and explore _DELETED tombstones, rehashing, and effective load factor (CHALLENGE)",
        "Compare O(1) expected (O(n) worst-case) hash lookup against linear and binary search"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Index part serial numbers and sensor IDs in O(1) expected time",
      patterns: ["chaining-buckets", "linear-probing-tombstone"],
      examWeight: 8,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 9,
      topicId: "dsa_w09_heaps",
      title: "Heaps & Priority Queues: Binary Heap & Welding Scheduler",
      shortTitle: "Heaps & PQ",
      worldId: "w9",
      worldName: "Priority Spire",
      sprite: "castle",
      boss: null,
      intro: "Learn the complete binary tree array-index model, build an array-backed MinHeap, use heapq for a FIFO WeldingTaskScheduler, and compare against repeated scanning and sorting.",
      prereqs: ["dsa_w02_arrays", "dsa_w07_sort"],
      skills: ["heap_pq", "benchmark"],
      outcomes: [
        "Map parent, left, and right indices in a 0-indexed binary heap and trace sift-up and sift-down",
        "Use heapq with (priority, seq, job_id) tuples for FIFO tie-breaking in WeldingTaskScheduler",
        "Compare O(n log n) heap extraction against O(n^2) unsorted scanning and repeated sorting"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Schedule robotic welding jobs by priority and arrival order",
      patterns: ["min-heap-sift", "top-k-stream", "priority-scheduler"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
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
      intro: "Represent robot hierarchies with TreeNode, compute unified tree_height (None -> -1, leaf -> 0), prioritize pre-order, in-order, and deque level-order traversals (with lighter post-order intuition), and match each order to the question it answers.",
      prereqs: ["dsa_w04_stacks_queues", "dsa_w05_recursion"],
      skills: ["trees", "recursion"],
      outcomes: [
        "Build binary tree nodes and compute tree height (None -> -1, leaf -> 0) and node counts",
        "Trace pre-order, in-order, and level-order outputs (plus light post-order intuition)",
        "Explain how different traversal orders answer different engineering questions"
      ],
      courseOutcomeNums: [2, 3],
      engineeringFocus: "Traverse robot subsystem trees and expression trees",
      patterns: ["dfs-traversals", "bfs-level-order"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 11,
      topicId: "dsa_w11_bst",
      title: "Binary Search Trees: Balanced vs Degenerate",
      shortTitle: "BST",
      worldId: "w11",
      worldName: "BST Garden",
      sprite: "palm",
      boss: null,
      intro: "Build CORE BST operations (ordering invariant, insert, search, inorder, height) and compare balanced O(log n) vs skewed O(n) shapes; practice simple deletion and explore full 3-case successor delete as a Challenge extension.",
      prereqs: ["dsa_w10_trees"],
      skills: ["bst", "benchmark"],
      outcomes: [
        "Maintain the BST ordering invariant across insert, contains, min_value, and height (with full 3-case delete as a Challenge extension)",
        "Verify that in-order traversal of a BST yields sorted keys",
        "Contrast O(h) performance: O(log n) balanced trees vs O(n) worst-case degenerate chains on sorted input"
      ],
      courseOutcomeNums: [2, 3, 4],
      engineeringFocus: "Maintain ordered calibration thresholds dynamically",
      patterns: ["bst-invariant", "height-vs-cost"],
      examWeight: 7,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 12,
      topicId: "dsa_w12_graphs",
      title: "Graphs: Adjacency List vs Matrix, BFS & DFS",
      shortTitle: "Graphs",
      worldId: "w12",
      worldName: "Graph Network",
      sprite: "door",
      boss: null,
      intro: "Explore the live Graph Quest workbench! Compare adjacency lists vs matrices and trace BFS queues and DFS stacks marking visited on enqueue (CORE), practice connected components (PRACTICE), and explore cycle/bipartite reasoning (CHALLENGE).",
      prereqs: ["dsa_w04_stacks_queues", "dsa_w08_hashing", "dsa_w10_trees"],
      skills: ["graphs", "stack_queue"],
      outcomes: [
        "Compare adjacency-list O(V + E) and adjacency-matrix O(V^2) representations",
        "Trace BFS queues and DFS stacks with O(1) expected visited-set checks marked on enqueue",
        "Test reachability (CORE), find connected components (PRACTICE), and explore cycle or bipartite graph checks (CHALLENGE)"
      ],
      courseOutcomeNums: [3, 5],
      engineeringFocus: "Check connectivity in factory sensor and relay networks",
      patterns: ["adjacency-list", "bfs-frontier", "connected-components"],
      examWeight: 6,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 13,
      topicId: "dsa_w13_grid_bfs",
      title: "Grid Paths for a Robot: BFS Shortest Path",
      shortTitle: "Grid BFS",
      worldId: "w13",
      worldName: "Occupancy Grid",
      sprite: "note",
      boss: null,
      intro: "Navigate 2D robot occupancy grids in Graph Quest with unweighted 4-neighbor BFS shortest paths (weighted terrain costs and Dijkstra/A* belong to Year 3 Algorithm Analysis).",
      prereqs: ["dsa_w12_graphs"],
      skills: ["grid_bfs", "graphs"],
      outcomes: [
        "Model a 2D obstacle grid as an implicit four-neighbor graph",
        "Reconstruct guaranteed minimum-step paths using BFS parent pointers",
        "Know when unweighted BFS applies and where weighted pathfinding continues in Algorithm Analysis (AA)"
      ],
      courseOutcomeNums: [3, 5],
      engineeringFocus: "Plan shortest collision-free paths for a mobile robot",
      patterns: ["grid-neighbors", "parent-path-reconstruct"],
      examWeight: 5,
      coreSyllabus: true,
      midterm: false,
      finalExam: true,
      status: "ready",
      masteryCriteria: { ...DEFAULT_MASTERY_CRITERIA },
      activityTypes: [...DEFAULT_ACTIVITY_TYPES]
    },
    {
      week: 14,
      topicId: "dsa_w14_capstone",
      title: "Capstone: Fast Log Indexer & 12-Project Integration",
      shortTitle: "Capstone Project",
      worldId: "w14",
      worldName: "Systems Hub",
      sprite: "house",
      boss: null,
      intro: "Synthesize hash maps, sorted bisect indexes, heaps, and BFS in FastLogIndexer and your assigned term project from the 12-project hub, backed by measured benchmark evidence for Week 14 live presentations.",
      prereqs: ["dsa_w04_stacks_queues", "dsa_w09_heaps", "dsa_w13_grid_bfs"],
      skills: ["stack_queue", "ring_buffer", "heap_pq", "benchmark"],
      outcomes: [
        "Select and justify multiple data structures for one mechatronics workload using the 8-question rubric",
        "Implement clean classes with verified invariants and assert edge-case tests",
        "Support performance choices with estimated operation counts and batched time.perf_counter() curves"
      ],
      courseOutcomeNums: [1, 2, 4, 6],
      engineeringFocus: "Build and benchmark a complete mechatronics DS subsystem",
      patterns: ["ds-selection", "benchmark-evidence"],
      examWeight: 5,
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
    return (BY_WEEK[wk] && BY_WEEK[wk].topicId) || "dsa_w01_measure";
  };

  const MATRIX = deepFreeze({
    VERSION: "2026-dsa-w01-w14",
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
      "Benchmark list vs set (batched perf_counter)",
      "import time\n\nqueries = 200\nfor n in [1000, 3000, 6000]:\n    data_list = list(range(n))\n    probes = [n + k for k in range(queries)]\n    t0 = time.perf_counter()\n    for p in probes:\n        _ = p in data_list\n    list_ms = (time.perf_counter() - t0) * 1000\n    t1 = time.perf_counter()\n    data_set = set(data_list)\n    for p in probes:\n        _ = p in data_set\n    set_ms = (time.perf_counter() - t1) * 1000\n    print(f\"n={n:5d}: list={list_ms:.3f} ms, set+build={set_ms:.4f} ms\")\n"
    ],
    [
      "Classes Primer: Node Chain",
      "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nhead = Node(\"SCAN\", Node(\"GRIP\", Node(\"LIFT\")))\ncur = head\nwhile cur is not None:\n    print(cur.value)\n    cur = cur.next\n"
    ],
    [
      "Fixed-Capacity RingBuffer",
      "class RingBuffer:\n    def __init__(self, capacity):\n        self._buf = [None] * capacity\n        self._cap = capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def enqueue(self, x):\n        if self._size == self._cap:\n            return False\n        self._buf[self._tail] = x\n        self._tail = (self._tail + 1) % self._cap\n        self._size += 1\n        return True\n\n    def dequeue(self):\n        if self._size == 0:\n            return None\n        val = self._buf[self._head]\n        self._buf[self._head] = None\n        self._head = (self._head + 1) % self._cap\n        self._size -= 1\n        return val\n\nrb = RingBuffer(3)\nfor v in [10, 20, 30]:\n    rb.enqueue(v)\nprint(\"Dequeue:\", rb.dequeue())\nrb.enqueue(40)\nprint(\"Backing slots:\", rb._buf)\n"
    ],
    [
      "deque.popleft() Queue",
      "from collections import deque\n\nq = deque([\"JOB-1\", \"JOB-2\", \"JOB-3\"])\nwhile q:\n    print(\"Running\", q.popleft())\n"
    ]
  ];

  // DSA-native navigation: ZERO Bug Hunt, ZERO CodeBots, ZERO Sensor Project!
  const navigation = [
    { route: "home", icon: "campaign", label: "DSA Campaign", tileSub: null },
    { route: "structure-lab", icon: "puzzles", label: "Structure Lab", tileSub: "Build from scratch", showTile: true },
    { route: "trace-it", icon: "bulb", label: "Trace It", tileSub: "Step through pointers", showTile: true },
    { route: "complexity-lab", icon: "clock", label: "Complexity Lab", tileSub: "Measure Big-O curves", showTile: true },
    { route: "algo-arena", icon: "arena", label: "Algorithm Arena", tileSub: "Visual DS labs", showTile: true },
    { route: "projects", icon: "bolt", label: "Project Lab", tileSub: "12 term projects", showTile: true },
    { route: "graph-quest", icon: "bolt", label: "Graph Quest", tileSub: "Graphs & Grid BFS", showTile: true },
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

  const dsaPackRoot = (globalThis.__PQ_PACK_DATA__ && globalThis.__PQ_PACK_DATA__.dsa) || {};
  const emptyBank = { diagnostic: null, items: [], coach: { topics: {}, weekToTopics: {} } };
  const bankW01W04 = dsaPackRoot.bankW01W04 || emptyBank;
  const bankW05W09 = dsaPackRoot.bankW05W09 || emptyBank;
  const bankW10W14 = dsaPackRoot.bankW10W14 || emptyBank;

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

  const QUIZ_TYPES = new Set(["quiz", "predict", "concept", "exception", "detective"]);
  const CODE_TYPES = new Set(["code", "build_structure", "measure_ops"]);

  const isQuizTrace = (it) =>
    Boolean(it && it.activity_type === "trace_structure" && Array.isArray(it.options) && it.options.length > 0);
  const isCodeTrace = (it) =>
    Boolean(it && it.activity_type === "trace_structure" && !isQuizTrace(it));

  const mergedRawItems = []
    .concat(Array.isArray(bankW01W04.items) ? bankW01W04.items : [])
    .concat(Array.isArray(bankW05W09.items) ? bankW05W09.items : [])
    .concat(Array.isArray(bankW10W14.items) ? bankW10W14.items : []);
  const allItems = deepClone(mergedRawItems);
  const diagnostic = bankW01W04.diagnostic ? deepClone(bankW01W04.diagnostic) : null;

  const bankItems = allItems.filter(
    (it) => it && it.part !== "CHECKPOINT" && (QUIZ_TYPES.has(it.activity_type) || isQuizTrace(it))
  );
  const codeBankItems = allItems.filter(
    (it) => it && it.part !== "CHECKPOINT" && (CODE_TYPES.has(it.activity_type) || isCodeTrace(it))
  );
  const buildItems = allItems.filter((it) => it && it.part !== "CHECKPOINT" && it.activity_type === "build_structure");
  const traceItems = allItems.filter((it) => it && it.part !== "CHECKPOINT" && it.activity_type === "trace_structure");
  const measureItems = allItems.filter((it) => it && it.part !== "CHECKPOINT" && it.activity_type === "measure_ops");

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
    { id: "classes-ready", name: "Class Builder", desc: "Complete the Week 2 Python Classes Primer missions.", title: "Class Builder" },
    { id: "pointer-tracer", name: "Pointer Tracer", desc: "Complete Week 3 linked list pointer drills.", title: "Pointer Tracer" },
    { id: "ring-engineer", name: "Ring Engineer", desc: "Build the fixed-capacity RingBuffer in Week 4.", title: "Ring Engineer" },
    { id: "grid-navigator", name: "Grid Navigator", desc: "Find shortest paths in Week 13 Grid BFS.", title: "Grid Navigator" }
  ];

  const bossRules = { solve: 500, noHints: 150, firstTry: 1.5, raidHit: 300, raidQuick: 100, raidRepeat: 80 };

  const inClassSchedule =
    "3 h / week: 1 h lecture · 1 h PyQuest (~35–50 m CORE + start 15 m Weekly Checkpoint; finish before next class if needed) · 1 h project studio with random demos. Midterm week and Week 14: ~2 h of live presentations for everyone.";

  const projectCatalog = Array.isArray(globalThis.PQ_DSA_PROJECTS)
    ? globalThis.PQ_DSA_PROJECTS
    : ((globalThis.__PQ_PACK_DATA__ && globalThis.__PQ_PACK_DATA__.dsa && Array.isArray(globalThis.__PQ_PACK_DATA__.dsa.projects))
      ? globalThis.__PQ_PACK_DATA__.dsa.projects
      : []);

  const manifest = {
    course_id: "dsa",
    course_key: "DSA",
    title: "Data Structures and Algorithms",
    shortTitle: "DSA",
    tagline: "Think algorithmically",
    summary: "Build, watch, and measure arrays, linked lists, stacks, queues, trees, and graphs.",
    inClassSchedule,
    version: "2026-dsa-w01-w14",
    status: "ready",
    review_eligible: false,

    identity: {
      brandLabel: "PyQuest",
      brandAccent: "DSA",
      accentHex: "#6d28d9",
      badgeIcon: "arena",
      campaignEyebrow: "DSA · 14 weeks (Weeks 1–14 live)",
      campaignTitle: "Think algorithmically",
      footerLabel: "14 weeks · DSA Curriculum",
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
        status: "ready",
        labs: ["sorting-arena", "stack-queue-command", "hash-depot", "bst-sandbox"]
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
        PQC.bank = deepClone(bankItems);
        PQC.bugs = [];
        PQC.codeBank = deepClone(codeBankItems);
        PQC.buildItems = deepClone(buildItems);
        PQC.traceItems = deepClone(traceItems);
        PQC.measureItems = deepClone(measureItems);
        PQC.items = deepClone(allItems);
        PQC.diagnostic = diagnostic ? deepClone(diagnostic) : null;
        PQC.projects = deepClone(projectCatalog);
        PQC.inClassSchedule = inClassSchedule;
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
          worlds: PQC.worlds.length,
          bank: PQC.bank.length,
          bugs: 0,
          codeBank: PQC.codeBank.length,
          decompose: 0,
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
          const quiz = PQC.bank.filter((it) => Number(it.week || it.w) === n);
          const all = [].concat(code, quiz);
          return {
            week: n,
            world,
            meta: BY_WEEK[n] || null,
            campaign: world && Array.isArray(world.missions) ? world.missions : [],
            code,
            bugs: [],
            decompose: [],
            quiz,
            parsons: [],
            bots: [],
            all
          };
        };
        return PQC;
      },

      registerRoutes(addRoute, PQ, pack) {
        if (globalThis.PQDsaLabs && typeof PQDsaLabs.registerRoutes === "function") {
          PQDsaLabs.registerRoutes(addRoute, PQ, pack || manifest);
        }
      },

      badgePredicates() {
        return {
          "first-mission": (s) => Boolean(s && s.done && Object.keys(s.done).length >= 1),
          "classes-ready": (s) => Boolean(s && s.done && s.done["dsa-w02-classes-1"] && s.done["dsa-w02-classes-2"]),
          "pointer-tracer": (s) => Boolean(s && s.done && s.done["dsa-w03-trace-pointers"]),
          "ring-engineer": (s) => Boolean(s && s.done && s.done["dsa-w04-build-ringbuffer"]),
          "grid-navigator": (s) => Boolean(s && s.done && s.done["dsa-w13-build-shortest-path"])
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
  packData.dsa = { ...(packData.dsa || {}), matrix: MATRIX, coach };

  if (globalThis.PQPlatform && typeof PQPlatform.registerPack === "function") {
    PQPlatform.registerPack(manifest);
  } else {
    globalThis.PQCoursePacks = globalThis.PQCoursePacks || {};
    globalThis.PQCoursePacks[manifest.course_id] = manifest;
  }
})();
