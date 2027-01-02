/* ==========================================================================
   DSA — Single Source of Truth Course Configuration
   All week counts, week cards, CLO mappings, exam coverage ranges, glossary
   items, Big-O table rows, and Python staging links derive from this file so
   extending from 11 to 14 weeks requires zero structural HTML/JS rework.
   ========================================================================== */
(function (global) {
  "use strict";

  var CONFIG = {
    code: "DSA",
    title: "Data Structures and Algorithms",
    subtitle: "Second-Year Mechatronics Engineering",
    instructor: "Dr. Arif Solmaz",
    language: "Python 3 (standard library only)",
    sessionFormat: "3 hours/week (three 50-minute hours)",
    stretchNote:
      "Config-driven schedule: stretching to a 14-week term splits Week 7 (Recursion + Fast Sorting), Week 9 (Trees + BSTs), and Week 11 (Graph Traversals + Dijkstra/Grids).",

    clos: [
      {
        id: "CLO1",
        name: "Memory & Execution Tracing",
        desc: "Trace Python code by hand—including variable aliasing, loops, function calls, recursion, and pointer rewiring—recording variable bindings and data-structure states at every step.",
        weeks: [1, 3, 4, 5, 6, 7, 8, 9, 10, 11],
        assessed: "Weekly Part A hand traces (personalized by student ID), Checkpoints W1–W11, Midterm A/B, Final A/B"
      },
      {
        id: "CLO2",
        name: "Complexity Measurement & Big-O",
        desc: "Count primitive operations, distinguish best and worst cases, apply Big-O simplification rules, and validate theoretical growth curves against empirical timing runs.",
        weeks: [2, 3, 4, 6, 7, 8, 9, 10, 11],
        assessed: "Checkpoints W2–W4 & W6–W11, Part C scaling justifications, Midterm A/B, Final A/B"
      },
      {
        id: "CLO3",
        name: "Linear Data Structures",
        desc: "Implement, trace, and apply lists/arrays, stacks, queues, fixed-size ring buffers, and singly/doubly linked lists to sequential mechatronics workloads.",
        weeks: [1, 3, 5, 6, 10],
        assessed: "Checkpoints W1, W3, W5, W6; Assignments A1, A3, A5, A6 (hidden tests); Midterm A/B; Final A/B"
      },
      {
        id: "CLO4",
        name: "Searching & Sorting",
        desc: "Trace and implement linear/binary search and elementary and divide-and-conquer sorting algorithms (bubble, selection, insertion, merge, quicksort), justifying trade-offs.",
        weeks: [3, 4, 7],
        assessed: "Checkpoints W3, W4, W7; Assignments A3, A4, A7; Midterm A/B; Final A/B"
      },
      {
        id: "CLO5",
        name: "Hash Tables & Binary Search Trees",
        desc: "Implement and trace hash tables (chaining, linear probing, resizing) and binary search trees (traversals, search, insert, three-case delete), explaining collision and shape effects.",
        weeks: [8, 9],
        assessed: "Checkpoints W8, W9; Assignments A8, A9; Final A/B"
      },
      {
        id: "CLO6",
        name: "Heaps & Graph Pathfinding",
        desc: "Implement binary min-heaps and graph traversals (BFS, DFS) and trace heapsort and Dijkstra's algorithm to schedule tasks and find shortest paths.",
        weeks: [10, 11],
        assessed: "Checkpoints W10, W11; Assignments A10, A11; Final A/B"
      },
      {
        id: "CLO7",
        name: "Engineering Selection & Verification",
        desc: "Select, justify, and verify with automated Python tests the appropriate data structure and algorithm for a physical constraint (deadline, memory bound, input mix).",
        weeks: [1, 2, 3, 5, 8, 10, 11],
        assessed: "Assignment Part B/C implementations + test suites, oral explanations, Final A/B design questions"
      }
    ],

    exams: [
      {
        id: "midterm",
        label: "Midterm Exam",
        afterWeek: 6,
        coversStart: 1,
        coversEnd: 6,
        duration: "90 minutes",
        format: "On paper · closed book",
        status: "ready",
        prepHref: "midterm-prep/index.html",
        note: "Core topics only from Weeks 1–6: Python basics & aliasing, step counting & O(1)/O(n)/O(n²), lists/searching, selection/insertion sort, stacks/queues, and singly linked list head ops."
      },
      {
        id: "final",
        label: "Final Exam",
        afterWeek: 11,
        coversStart: 1,
        coversEnd: 11,
        duration: "90 minutes",
        format: "On paper · closed book · ~70% from Weeks 7–11",
        status: "ready",
        prepHref: "final-prep/index.html",
        note: "Core topics only across Weeks 1–11 (~70% from Weeks 7–11: recursion & merge sort, dict/set & chaining, BST basics & leaf delete, min-heap insert & heapq, adjacency lists, BFS & traced DFS)."
      }
    ],

    weeks: [
      {
        num: 1,
        slug: "w1",
        title: "Python Restart and Thinking in Steps",
        status: "ready",
        clos: ["CLO1", "CLO3", "CLO7"],
        scenario: "Temperature-sensor log held in a list (min, max, mean, readings above a limit).",
        topics: ["Variables, if, lists, for loops, functions", "Names vs. objects & aliasing (b = a vs. .copy())"],
        extraTopics: ["if/elif/else branch tracer", "while loops & range() forms", "Function call flow (mutate vs. copy)"],
        pythonNew: [
          "Variables & object references",
          "int, float, str, bool & + - * /",
          "Comparisons (== != < <= > >=) & and / or / not",
          "if / elif / else & print()",
          "list literals, indexing (a[i], a[-1]), len(), .append(), .copy()",
          "for x in seq / range(), def / return (and None when omitted)"
        ],
        pythonExtra: ["while loops (Extra practice)"],
        cp1Links: [
          { week: 1, label: "CP1 W1: Variables & print()" },
          { week: 2, label: "CP1 W2: Operators & Types" },
          { week: 3, label: "CP1 W3: if / elif / else & Booleans" },
          { week: 4, label: "CP1 W4: for Loops & range()" },
          { week: 5, label: "CP1 W5: while Loops" },
          { week: 6, label: "CP1 W6: Lists & Aliasing" },
          { week: 9, label: "CP1 W9: Functions" }
        ],
        animations: [
          "List Indexing, .append() & IndexError",
          "Accumulator Loop Tracer",
          "Memory & Aliasing Diagram (b = a vs b = a.copy())"
        ],
        games: ["Program the Gripper (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 2,
        slug: "w2",
        title: "Measuring Algorithms: Counting Steps and Big-O",
        status: "ready",
        clos: ["CLO2", "CLO7"],
        scenario: "A controller loop must finish in 1 ms as the number of sensors grows.",
        topics: ["Counting steps in 1 loop & 2 nested loops", "O(1), O(n), O(n²); O(log n) as halving", "O(n log n) & O(2ⁿ) named/pictured only"],
        extraTopics: ["Best vs. worst case scanner", "Timing experiment (time.perf_counter)", "Big-O formal simplification"],
        pythonNew: ["Integer floor division //, exponent **, round()"],
        pythonExtra: ["import time, time.perf_counter()", "import math, math.log2()"],
        cp1Links: [
          { week: 4, label: "CP1 W4: Nested Loops" },
          { week: 5, label: "CP1 W5: while Halving" }
        ],
        animations: ["Loop Operation Dot Grid", "Growth-Rate Race vs. 1 ms Deadline"],
        games: ["Will It Finish? (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 3,
        slug: "w3",
        title: "Arrays and Searching",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO3", "CLO4", "CLO7"],
        scenario: "Thermistor calibration table: find temperature from measured resistance.",
        topics: ["O(1) indexing & insert/delete shifting", "Linear search & Binary search (found / not found)"],
        extraTopics: ["Capacity doubling intuition", "Contiguous memory address demo"],
        pythonNew: ["list.insert(i, x)", "list.pop(i)"],
        pythonExtra: [],
        cp1Links: [{ week: 6, label: "CP1 W6: List Methods & Search" }],
        animations: ["Insert & Delete Cell Shift", "Binary Search (found / not_found)"],
        games: ["Calibration Duel (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 4,
        slug: "w4",
        title: "Elementary Sorting",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO4"],
        scenario: "Median filter removing spikes from a noisy distance sensor.",
        topics: ["Selection sort & Insertion sort (trace both)", "Implement Insertion sort"],
        extraTopics: ["Bubble sort", "Stability & 3-way algorithm race"],
        pythonNew: ["Explicit 3-line swap with temp", "range(start, stop, step)"],
        pythonExtra: [],
        cp1Links: [{ week: 4, label: "CP1 W4: Nested Loops" }, { week: 6, label: "CP1 W6: Lists" }],
        animations: ["Selection Sort", "Insertion Sort"],
        games: ["Sort by Hand (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 5,
        slug: "w5",
        title: "Stacks and Queues",
        status: "ready",
        clos: ["CLO1", "CLO3", "CLO7"],
        scenario: "3D printer / CNC command queue and bracket matching.",
        topics: ["LIFO stack & FIFO queue with list / deque", "First class (Stack) & bracket matching"],
        extraTopics: ["Fixed-size ring buffer & modulo %"],
        pythonNew: ["class, __init__, self", "from collections import deque", "raise IndexError"],
        pythonExtra: ["[0] * n & modulo % wrap-around"],
        cp1Links: [{ week: 6, label: "CP1 W6: Lists" }, { week: 9, label: "CP1 W9: Functions" }, { week: 11, label: "CP1 W11: Raising Errors" }],
        animations: ["LIFO Stack of Plates & Bracket Check", "Conveyor-Belt FIFO Queue"],
        games: ["Train Shunting (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 6,
        slug: "w6",
        title: "Linked Lists",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO3"],
        scenario: "Editable waypoint list for a mobile robot path.",
        topics: ["Nodes & references", "Singly linked list: traverse, insert/delete at head, find"],
        extraTopics: ["Middle insert/delete splice", "Doubly linked list & cost comparison"],
        pythonNew: ["None, is None / is not None", "Default parameter next_node=None", "Node pointer rewiring"],
        pythonExtra: [],
        cp1Links: [{ week: 9, label: "CP1 W9: Default Parameters" }, { week: 10, label: "CP1 W10: Scope" }],
        animations: ["Singly Linked Traverse & Insert Head", "Singly Linked Delete Head"],
        games: ["Rewire It (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 7,
        slug: "w7",
        title: "Recursion and Fast Sorting",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO4"],
        scenario: "Merging time-stamped multi-sensor logs and sorting readings.",
        topics: ["Recursion with base case & call stack", "Merge sort (trace by hand)"],
        extraTopics: ["Recursion tree demo", "Quicksort & partition demo"],
        pythonNew: ["Recursive functions", "List slicing arr[:mid] and arr[mid:]"],
        pythonExtra: [],
        cp1Links: [{ week: 9, label: "CP1 W9: Functions" }, { week: 10, label: "CP1 W10: Functions Calling Functions" }],
        animations: ["Call-Stack Frames", "Merge Sort Split & Merge"],
        games: ["Tower of Hanoi / Partition (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 8,
        slug: "w8",
        title: "Hash Tables",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO5", "CLO7"],
        scenario: "Finding handlers for CAN-bus message IDs and counting machine error codes.",
        topics: ["dict & set in use", "Hash function, buckets & chaining"],
        extraTopics: ["Linear probing", "Load factor & resizing/rehash"],
        pythonNew: ["dict ({}, .get(), in)", "set (set(), .add(), in)"],
        pythonExtra: ["ord() & looping over string chars"],
        cp1Links: [{ week: 7, label: "CP1 W7: Dictionaries" }, { week: 8, label: "CP1 W8: String Iteration" }],
        animations: ["CAN-Bus dict Lookup", "Hash Buckets & Chaining"],
        games: ["Hash It (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 9,
        slug: "w9",
        title: "Trees and Binary Search Trees",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO5"],
        scenario: "Robot articulated link hierarchy (base → arm → wrist → fingers).",
        topics: ["Tree vocabulary", "BST search, insert & delete leaf", "In-order & level-order traversal"],
        extraTopics: ["Pre-order & post-order traversal", "3-case BST delete & degenerate stick"],
        pythonNew: ["TreeNode left / right links", "Recursive tree traversals & deque level-order"],
        pythonExtra: [],
        cp1Links: [{ week: 9, label: "CP1 W9: Functions" }],
        animations: ["Traversals (in-order, level-order)", "BST Insert & Delete Leaf"],
        games: ["Plant the Tree (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 10,
        slug: "w10",
        title: "Heaps and Priority Queues",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO3", "CLO6", "CLO7"],
        scenario: "Alarm and task prioritization inside a real-time machine controller.",
        topics: ["Priority queue idea & heap in a list", "Insert with sift-up; extract-min traced only", "Using heapq"],
        extraTopics: ["Implementing extract-min", "Heapsort (extract-min ascending)"],
        pythonNew: ["Tuples (priority, task_id)", "import heapq (heappush, heappop)"],
        pythonExtra: ["heapq.heapify()"],
        cp1Links: [{ week: 7, label: "CP1 W7: Tuples" }],
        animations: ["Min-Heap Tree + List Dual View", "heapq Controller Scheduling"],
        games: ["Task Scheduler (Lv 1–2 Core; Lv 3 Extra)"]
      },
      {
        num: 11,
        slug: "w11",
        title: "Graphs and Path Finding",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO6", "CLO7"],
        scenario: "AGV navigation in a warehouse grid and maze-solving robot.",
        topics: ["Graph as adjacency list", "BFS & shortest path on a grid", "DFS traced only"],
        extraTopics: ["Adjacency matrix", "Recursive DFS", "Dijkstra demo & 4-node trace"],
        pythonNew: ["Combining dict, set, deque & list stack"],
        pythonExtra: ['float("inf") (used in Dijkstra)'],
        cp1Links: [{ week: 6, label: "CP1 W6: Lists" }, { week: 7, label: "CP1 W7: Dictionaries" }, { week: 9, label: "CP1 W9: Functions" }],
        animations: ["Adjacency List", "BFS Queue Frontier & Grid Maze", "DFS Iterative Stack (trace)"],
        games: ["Warehouse Robot (Lv 1–2 Core; Lv 3 Extra)"]
      }
    ],

    bigOStructures: [
      { structure: "Python list (Dynamic Array)", readPeek: "Index a[i]: O(1)", search: "O(n)", insert: "Back: O(1) amort. / Front: O(n)", remove: "Back: O(1) / Front: O(n)", space: "O(n)", note: "Contiguous cells; front or middle edits shift neighbors." },
      { structure: "Sorted list (Static Table)", readPeek: "Index a[i]: O(1)", search: "O(log n)", insert: "O(n) (keeps order)", remove: "O(n) (keeps order)", space: "O(n)", note: "Ideal for fixed calibration lookup tables." },
      { structure: "Stack (list tail / deque)", readPeek: "Top peek: O(1)", search: "O(n)", insert: "Push: O(1) amortized", remove: "Pop: O(1)", space: "O(n)", note: "LIFO; used for bracket matching, undo, and recursion calls." },
      { structure: "Queue (collections.deque)", readPeek: "Front peek: O(1)", search: "O(n)", insert: "Enqueue: O(1)", remove: "Dequeue: O(1)", space: "O(n)", note: "FIFO; list.pop(0) is O(n) so use deque instead." },
      { structure: "Ring Buffer (Fixed Capacity k)", extra: true, readPeek: "Head / Tail: O(1)", search: "O(k)", insert: "Enqueue: O(1)", remove: "Dequeue: O(1)", space: "O(k)", note: "Optional Extra (W5). Bounded memory; wraps with modulo %." },
      { structure: "Singly Linked List (head only)", readPeek: "Head: O(1) / Index i: O(n)", search: "O(n)", insert: "Head: O(1) (middle: Extra)", remove: "Head: O(1) (middle: Extra)", space: "O(n)", note: "Extra next reference per node; no shifting at head." },
      { structure: "Hash Table (dict / set)", readPeek: "Lookup key: O(1) avg / O(n) worst", search: "Key in table: O(1) avg", insert: "O(1) avg", remove: "O(1) avg", space: "O(n)", note: "CPython uses open addressing. Our separate chaining example stores collisions in bucket lists." },
      { structure: "Binary Search Tree (BST)", readPeek: "Min/Max: O(h)", search: "O(log n) bal / O(n) stick", insert: "O(log n) bal / O(n) stick", remove: "Leaf delete core; 3-case Extra", space: "O(n)", note: "Tree height h sets cost; in-order yields sorted keys." },
      { structure: "Binary Min-Heap (heapq)", readPeek: "Min peek: O(1)", search: "O(n)", insert: "Push: O(log n)", remove: "Extract-min: O(log n) (traced)", space: "O(n)", note: "Complete tree packed into a contiguous list." },
      { structure: "Graph (Adjacency List, V & E)", readPeek: "Edge check (u,v): O(deg(u))", search: "Scan neighbors(u): O(deg(u))", insert: "Append neighbor: O(1) amortized without duplicate checks", remove: "Edge (u,v): O(deg(u))", space: "O(V + E)", note: "Preferred for sparse warehouse grids and road networks." },
      { structure: "Graph (Adjacency Matrix, V²)", extra: true, readPeek: "Edge check (u,v): O(1)", search: "Scan row u: O(V)", insert: "Set edge: O(1)", remove: "Clear edge: O(1)", space: "O(V²)", note: "Optional Extra (W11). Fast edge check, quadratic memory." }
    ],

    bigOAlgorithms: [
      { algorithm: "Linear Search", week: 3, best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)", note: "Works on unsorted lists; stops immediately on hit." },
      { algorithm: "Binary Search", week: 3, best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)", note: "Requires sorted data and constant-time indexing." },
      { algorithm: "Bubble Sort", week: 4, extra: true, best: "O(n) (early stop)", average: "O(n²)", worst: "O(n²)", space: "O(1)", note: "Optional Extra (W4). In-place; many swaps." },
      { algorithm: "Selection Sort", week: 4, best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)", note: "In-place, at most n swaps; trace in Core." },
      { algorithm: "Insertion Sort", week: 4, best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", note: "In-place; fast on small or nearly sorted data." },
      { algorithm: "Merge Sort", week: 7, best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)", note: "Divide-and-conquer; traced by hand in Core." },
      { algorithm: "Quicksort", week: 7, extra: true, best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n) average, O(n) worst", note: "Unbalanced partitions can produce a linear recursion depth." },
      { algorithm: "Heapsort (via MinHeap)", week: 10, extra: true, best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n) new list", note: "Optional Extra (W10). n extract_min calls build output." },
      { algorithm: "Breadth-First Search (BFS)", week: 11, best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)", space: "O(V)", note: "Uses FIFO queue; finds shortest unweighted path." },
      { algorithm: "Depth-First Search (DFS)", week: 11, best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)", space: "O(V + E)", note: "Marking on pop permits duplicate stack entries. Recursive DFS uses O(V) space." },
      { algorithm: "Dijkstra Shortest Path", week: 11, extra: true, best: "O((V + E) log V)", average: "O((V + E) log V)", worst: "O((V + E) log V)", space: "O(V + E)", note: "Nonnegative weights, simple graph. Lazy heap entries can accumulate. An indexed heap needs O(V) space." }
    ],

    glossary: [
      { term: "Object Reference & Aliasing", week: 1, def: "A variable name points to an object in memory. Two names pointing to the same list (b = a) are aliases: mutating through one changes what the other sees.", diagram: "aliasing" },
      { term: "Data Structure", week: 1, def: "An organized way of storing and connecting values in memory so specific operations (lookup, append, remove) behave predictably.", diagram: "datastructure" },
      { term: "Algorithm", week: 1, def: "A finite, step-by-step, unambiguous procedure that transforms valid inputs into outputs.", diagram: "algorithm" },
      { term: "Big-O Notation", week: 2, def: "Describes how the step count scales as input size n grows large, dropping constant multipliers and lower-order terms.", diagram: "bigo" },
      { term: "Contiguous Array & Binary Search", week: 3, def: "Elements sit side-by-side in memory for O(1) index arithmetic; sorted arrays can be halved repeatedly with low, mid, and high bounds.", diagram: "bsearch" },
      { term: "In-Place & Elementary Sort", week: 4, def: "In-place uses O(1) extra memory (Selection & Insertion sort in Core; Bubble sort & stability in Extra).", diagram: "sort" },
      { term: "Stack (LIFO) & Queue (FIFO)", week: 5, def: "Stack removes the newest item (last-in, first-out); queue removes the oldest item (first-in, first-out).", diagram: "stackqueue" },
      { term: "Ring Buffer", week: 5, extra: true, def: "Optional Extra (W5). Fixed-capacity array whose head and tail indices wrap from capacity - 1 back to 0 using modulo %.", diagram: "ring" },
      { term: "Linked List Node", week: 6, def: "An object holding a value and a reference (next) to the following node, or None at the end.", diagram: "linked" },
      { term: "Recursion & Call Stack", week: 7, def: "A function that solves a smaller subproblem until reaching a base case; each active call waits in a stack frame.", diagram: "recursion" },
      { term: "Hash Table & Chaining", week: 8, def: "Maps keys to bucket indices with hash(key) % m; chaining stores colliding keys in a list inside that bucket. (Linear probing & resizing are Extra.)", diagram: "hash" },
      { term: "Binary Search Tree (BST)", week: 9, def: "A binary tree where every node's left subtree holds smaller keys and its right subtree holds larger keys.", diagram: "bst" },
      { term: "Binary Min-Heap", week: 10, def: "A complete binary tree stored in a list where every parent is less than or equal to its children.", diagram: "heap" },
      { term: "Graph, BFS & DFS (Dijkstra Extra)", week: 11, def: "Vertices connected by edges; BFS explores layer-by-layer (queue), DFS dives deep (stack, traced only). Dijkstra weighted paths are Extra.", diagram: "graph" }
    ]
  };

  global.DSA_CONFIG = CONFIG;
})(window);
