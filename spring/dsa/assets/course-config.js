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
        note: "Covers Weeks 1–6: Python memory model, Big-O counting, arrays/searching, elementary sorting, stacks/queues/ring buffers, and linked lists."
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
        note: "Comprehensive across the whole course, with roughly 70% focused on recursion/fast sorting, hash tables, trees/BSTs, heaps, and graphs."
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
        topics: ["Names vs. objects & aliasing", "Lists, indexing & copying", "Loops, conditionals & functions", "Data structure vs. algorithm"],
        pythonNew: [
          "Variables & object references",
          "int, float, str, bool & + - * /",
          "Comparisons (== != < <= > >=) & and / or / not",
          "if / elif / else & print()",
          "list literals, indexing (a[i], a[-1]), len(), .append(), .copy()",
          "for x in seq / range(), while, def / return (and None when omitted)"
        ],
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
          "Thermostat Branch Tracer (if/elif/else)",
          "List Indexing, .append() & IndexError",
          "range() Forms & while Loop Tracer",
          "Accumulator Loop Tracer",
          "Memory & Aliasing Diagram (b = a vs b = a.copy())",
          "Function Call Flow (copy vs. in-place)"
        ],
        games: ["Program the Gripper"]
      },
      {
        num: 2,
        slug: "w2",
        title: "Measuring Algorithms: Counting Steps and Big-O",
        status: "ready",
        clos: ["CLO2", "CLO7"],
        scenario: "A controller loop must finish in 1 ms as the number of sensors grows.",
        topics: ["Counting primitive operations", "Best vs. worst case", "Growth rates 1, log n, n, n log n, n², 2ⁿ", "Big-O simplification & timing"],
        pythonNew: ["import (time, math)", "time.perf_counter()", "math.log2()", "Integer floor division //, exponent **, round()"],
        cp1Links: [
          { week: 4, label: "CP1 W4: Nested Loops" },
          { week: 5, label: "CP1 W5: while Halving" }
        ],
        animations: ["Best vs. Worst Case Scanner", "Loop Operation Dot Grid", "Growth-Rate Race vs. 1 ms Deadline"],
        games: ["Will It Finish?"]
      },
      {
        num: 3,
        slug: "w3",
        title: "Arrays and Searching",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO3", "CLO4", "CLO7"],
        scenario: "Thermistor calibration table: find temperature from measured resistance.",
        topics: ["Contiguous memory & O(1) indexing", "Insert/delete cell shifting", "Capacity doubling intuition", "Linear search & Binary search"],
        pythonNew: ["list.insert(i, x)", "list.pop(i)"],
        cp1Links: [{ week: 6, label: "CP1 W6: List Methods & Search" }],
        animations: ["Contiguous Memory Indexing", "Insert & Delete Cell Shift", "Capacity Doubling", "Linear Search", "Binary Search (low/mid/high)"],
        games: ["Calibration Duel"]
      },
      {
        num: 4,
        slug: "w4",
        title: "Elementary Sorting",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO4"],
        scenario: "Median filter removing spikes from a noisy distance sensor.",
        topics: ["Bubble, Selection & Insertion sort", "Comparisons vs. swaps", "In-place & stable sorting", "When Insertion sort shines"],
        pythonNew: ["Explicit 3-line swap with temp", "range(start, stop, step)"],
        cp1Links: [{ week: 4, label: "CP1 W4: Nested Loops" }, { week: 6, label: "CP1 W6: Lists" }],
        animations: ["Bubble Sort", "Selection Sort", "Insertion Sort", "3-Way Algorithm Race"],
        games: ["Sort by Hand"]
      },
      {
        num: 5,
        slug: "w5",
        title: "Stacks and Queues",
        status: "ready",
        clos: ["CLO1", "CLO3", "CLO7"],
        scenario: "3D printer / CNC command queue and ring buffer moving-average filter.",
        topics: ["LIFO & FIFO operations", "list vs. collections.deque", "Fixed-size ring buffer", "First classes & bracket matching"],
        pythonNew: ["class, __init__, self", "[0] * n", "Modulo % wrap-around", "from collections import deque", "raise IndexError"],
        cp1Links: [{ week: 6, label: "CP1 W6: Lists" }, { week: 9, label: "CP1 W9: Functions" }, { week: 11, label: "CP1 W11: Raising Errors" }],
        animations: ["LIFO Stack of Plates", "Conveyor-Belt FIFO Queue", "Circular Ring Buffer"],
        games: ["Train Shunting"]
      },
      {
        num: 6,
        slug: "w6",
        title: "Linked Lists",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO3"],
        scenario: "Editable waypoint list for a mobile robot path.",
        topics: ["Nodes & references", "Insert/delete at head, middle, tail", "Singly vs. doubly linked", "Array vs. linked-list trade-offs"],
        pythonNew: ["None, is None / is not None", "Default parameter next_node=None", "Node pointer rewiring"],
        cp1Links: [{ week: 9, label: "CP1 W9: Default Parameters" }, { week: 10, label: "CP1 W10: Scope" }],
        animations: ["Singly Linked Rewiring (+ Mistake Mode)", "Doubly Linked Traversal & Splice", "List vs. Linked-List Cost"],
        games: ["Rewire It"]
      },
      {
        num: 7,
        slug: "w7",
        title: "Recursion and Fast Sorting",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO4"],
        scenario: "Merging time-stamped multi-sensor logs and sorting 10³–10⁶ readings.",
        topics: ["Base & recursive cases", "Call stack & recursion trees", "Merge sort & Quicksort", "Why O(n log n) vs. O(n²) worst case"],
        pythonNew: ["Recursive functions", "List slicing arr[:mid] and arr[mid:]"],
        cp1Links: [{ week: 9, label: "CP1 W9: Functions" }, { week: 10, label: "CP1 W10: Functions Calling Functions" }],
        animations: ["Call-Stack Frames", "Recursion Tree", "Merge Sort Split & Merge", "Quicksort & Partition Zoom"],
        games: ["Tower of Hanoi", "Be the Partition"]
      },
      {
        num: 8,
        slug: "w8",
        title: "Hash Tables",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO5", "CLO7"],
        scenario: "Finding handlers for CAN-bus message IDs and counting machine error codes.",
        topics: ["Key-to-value hashing & buckets", "Chaining vs. linear probing", "Load factor & resizing", "Python dict & set; O(1) avg vs. O(n) worst"],
        pythonNew: ["dict ({}, .get(), in)", "set (set(), .add(), in)", "ord() & looping over string chars"],
        cp1Links: [{ week: 7, label: "CP1 W7: Dictionaries" }, { week: 8, label: "CP1 W8: String Iteration" }],
        animations: ["Hash Buckets & Chaining", "Linear Probing (Insert & Search)", "Load Factor & Rehash", "CAN-Bus dict Lookup"],
        games: ["Hash It"]
      },
      {
        num: 9,
        slug: "w9",
        title: "Trees and Binary Search Trees",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO5"],
        scenario: "Robot articulated link hierarchy (base → arm → wrist → fingers).",
        topics: ["Tree vocabulary & binary trees", "Pre, in, post, level-order traversal", "BST search, insert, 3-case delete", "Balanced vs. degenerate stick"],
        pythonNew: ["TreeNode left / right links", "Recursive tree traversals & deque level-order"],
        cp1Links: [{ week: 9, label: "CP1 W9: Functions" }],
        animations: ["Tree Traversals Light-Up", "BST Search, Insert & 3-Case Delete", "Balanced vs. Stick Height"],
        games: ["Plant the Tree", "Traversal Runner"]
      },
      {
        num: 10,
        slug: "w10",
        title: "Heaps and Priority Queues",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO3", "CLO6", "CLO7"],
        scenario: "Alarm and task prioritization inside a real-time machine controller.",
        topics: ["Priority-queue model", "Binary min-heap in a list", "Parent/child index math; sift up/down", "Heapsort (extract-min) & heapq"],
        pythonNew: ["Tuples (priority, task_id)", "import heapq (heappush, heappop, heapify)"],
        cp1Links: [{ week: 7, label: "CP1 W7: Tuples" }],
        animations: ["Min-Heap Tree + List Dual View", "Heapsort Ascending via extract_min"],
        games: ["Task Scheduler"]
      },
      {
        num: 11,
        slug: "w11",
        title: "Graphs and Path Finding",
        status: "ready",
        clos: ["CLO1", "CLO2", "CLO6", "CLO7"],
        scenario: "AGV navigation in a warehouse grid and maze-solving robot.",
        topics: ["Directed, undirected & weighted graphs", "Adjacency list vs. matrix", "BFS shortest path & DFS", "Dijkstra with heapq; grids as graphs"],
        pythonNew: ['float("inf")', "Combining dict, deque & heapq"],
        cp1Links: [{ week: 6, label: "CP1 W6: Lists" }, { week: 7, label: "CP1 W7: Dictionaries" }, { week: 9, label: "CP1 W9: Functions" }],
        animations: ["Adjacency List vs. Matrix", "BFS Queue Frontier", "DFS Stack Dive & Backtrack", "Dijkstra Weighted Shortest Path"],
        games: ["Warehouse Robot"]
      }
    ],

    bigOStructures: [
      { structure: "Python list (Dynamic Array)", readPeek: "Index a[i]: O(1)", search: "O(n)", insert: "Back: O(1) amort. / Front: O(n)", remove: "Back: O(1) / Front: O(n)", space: "O(n)", note: "Contiguous cells; front or middle edits shift neighbors." },
      { structure: "Sorted list (Static Table)", readPeek: "Index a[i]: O(1)", search: "O(log n)", insert: "O(n) (keeps order)", remove: "O(n) (keeps order)", space: "O(n)", note: "Ideal for fixed calibration lookup tables." },
      { structure: "Stack (list tail / deque)", readPeek: "Top peek: O(1)", search: "O(n)", insert: "Push: O(1)", remove: "Pop: O(1)", space: "O(n)", note: "LIFO; used for bracket matching, undo, and recursion calls." },
      { structure: "Queue (collections.deque)", readPeek: "Front peek: O(1)", search: "O(n)", insert: "Enqueue: O(1)", remove: "Dequeue: O(1)", space: "O(n)", note: "FIFO; list.pop(0) is O(n) so use deque instead." },
      { structure: "Ring Buffer (Fixed Capacity k)", readPeek: "Head / Tail: O(1)", search: "O(k)", insert: "Enqueue: O(1)", remove: "Dequeue: O(1)", space: "O(k)", note: "Bounded memory; wraps around with modulo %." },
      { structure: "Singly Linked List (head only)", readPeek: "Head: O(1) / Index i: O(n)", search: "O(n)", insert: "Head or after node: O(1)", remove: "Head or after node: O(1)", space: "O(n)", note: "Extra next reference per node; no shifting on splices." },
      { structure: "Hash Table (dict / set)", readPeek: "Lookup key: O(1) avg / O(n) worst", search: "Key in table: O(1) avg", insert: "O(1) avg / O(n) resize", remove: "Chaining: O(1) avg", space: "O(n)", note: "Keep load factor α below ~0.7 via resizing." },
      { structure: "Binary Search Tree (BST)", readPeek: "Min/Max: O(h)", search: "O(log n) bal / O(n) stick", insert: "O(log n) bal / O(n) stick", remove: "O(log n) bal / O(n) stick", space: "O(n)", note: "Tree height h determines cost; in-order yields sorted keys." },
      { structure: "Binary Min-Heap (heapq)", readPeek: "Min peek: O(1)", search: "O(n)", insert: "Push: O(log n)", remove: "Extract-min: O(log n)", space: "O(n)", note: "Complete tree packed into a contiguous list." },
      { structure: "Graph (Adjacency List, V & E)", readPeek: "Edge check (u,v): O(deg(u))", search: "Scan neighbors(u): O(deg(u))", insert: "Vertex or edge: O(1)", remove: "Edge (u,v): O(deg(u))", space: "O(V + E)", note: "Preferred for sparse warehouse grids and road networks." },
      { structure: "Graph (Adjacency Matrix, V²)", readPeek: "Edge check (u,v): O(1)", search: "Scan row u: O(V)", insert: "Set edge: O(1)", remove: "Clear edge: O(1)", space: "O(V²)", note: "Fast edge check, but quadratic memory on large grids." }
    ],

    bigOAlgorithms: [
      { algorithm: "Linear Search", week: 3, best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)", note: "Works on unsorted lists; stops immediately on hit." },
      { algorithm: "Binary Search", week: 3, best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)", note: "Requires sorted contiguous access." },
      { algorithm: "Bubble Sort", week: 4, best: "O(n) (early stop)", average: "O(n²)", worst: "O(n²)", space: "O(1)", note: "In-place and stable; many swaps." },
      { algorithm: "Selection Sort", week: 4, best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)", note: "In-place, at most n swaps, not sensitive to order." },
      { algorithm: "Insertion Sort", week: 4, best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", note: "In-place and stable; fast on small or nearly sorted data." },
      { algorithm: "Merge Sort", week: 7, best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)", note: "Stable divide-and-conquer; reliable worst case." },
      { algorithm: "Quicksort", week: 7, best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n) avg", note: "Fast in practice; bad pivots hit O(n²)." },
      { algorithm: "Heapsort (via MinHeap)", week: 10, best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n) new list", note: "n extract_min calls build sorted ascending output." },
      { algorithm: "Breadth-First Search (BFS)", week: 11, best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)", space: "O(V)", note: "Uses FIFO queue; finds shortest unweighted path." },
      { algorithm: "Depth-First Search (DFS)", week: 11, best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)", space: "O(V)", note: "Uses stack or recursion; explores one branch deeply." },
      { algorithm: "Dijkstra Shortest Path", week: 11, best: "O((V + E) log V)", average: "O((V + E) log V)", worst: "O((V + E) log V)", space: "O(V)", note: "Uses heapq priority queue; requires non-negative weights." }
    ],

    glossary: [
      { term: "Object Reference & Aliasing", week: 1, def: "A variable name points to an object in memory. Two names pointing to the same list (b = a) are aliases: mutating through one changes what the other sees.", diagram: "aliasing" },
      { term: "Data Structure", week: 1, def: "An organized way of storing and connecting values in memory so specific operations (lookup, append, remove) behave predictably.", diagram: "datastructure" },
      { term: "Algorithm", week: 1, def: "A finite, step-by-step, unambiguous procedure that transforms valid inputs into outputs.", diagram: "algorithm" },
      { term: "Big-O Notation", week: 2, def: "Describes how the step count scales as input size n grows large, dropping constant multipliers and lower-order terms.", diagram: "bigo" },
      { term: "Contiguous Array & Binary Search", week: 3, def: "Elements sit side-by-side in memory for O(1) index arithmetic; sorted arrays can be halved repeatedly with low, mid, and high bounds.", diagram: "bsearch" },
      { term: "In-Place & Stable Sort", week: 4, def: "In-place uses O(1) extra memory; stable keeps equal-key items in their original relative order.", diagram: "sort" },
      { term: "Stack (LIFO) & Queue (FIFO)", week: 5, def: "Stack removes the newest item (last-in, first-out); queue removes the oldest item (first-in, first-out).", diagram: "stackqueue" },
      { term: "Ring Buffer", week: 5, def: "Fixed-capacity array whose head and tail indices wrap from capacity - 1 back to 0 using modulo %.", diagram: "ring" },
      { term: "Linked List Node", week: 6, def: "An object holding a value and a reference (next) to the following node, or None at the end.", diagram: "linked" },
      { term: "Recursion & Call Stack", week: 7, def: "A function that solves a smaller subproblem until reaching a base case; each active call waits in a stack frame.", diagram: "recursion" },
      { term: "Hash Table & Collision", week: 8, def: "Maps keys to bucket indices with hash(key) % m; collisions occur when two distinct keys land in the same bucket.", diagram: "hash" },
      { term: "Binary Search Tree (BST)", week: 9, def: "A binary tree where every node's left subtree holds smaller keys and its right subtree holds larger keys.", diagram: "bst" },
      { term: "Binary Min-Heap", week: 10, def: "A complete binary tree stored in a list where every parent is less than or equal to its children.", diagram: "heap" },
      { term: "Graph, BFS, DFS & Dijkstra", week: 11, def: "Vertices connected by edges; BFS explores layer-by-layer (queue), DFS dives deep (stack/recursion), Dijkstra finds cheapest weighted paths (priority queue).", diagram: "graph" }
    ]
  };

  global.DSA_CONFIG = CONFIG;
})(window);
