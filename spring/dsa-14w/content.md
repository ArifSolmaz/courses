# Data Structures and Algorithms (Python, Web Lessons, Colab + PyQuest)

**Institution / Department:** Istanbul Health and Technology University (ISTUN) — Mechatronics Engineering  
**Term:** Spring 2026-27 · **Duration:** 14 weeks — **3 hours/week** (`1 h lecture · 50 m PyQuest CORE · 1 h supervised project studio`)  
**Format:** Interactive web lessons (`spring/dsa/w1/`–`w14/`), aligned Google Colab notebooks (`notebooks/Week_01.ipynb`–`Week_14.ipynb`), 12 random-draw semester projects (`spring/dsa/projects/`), and **PyQuest DSA** (`pyquest/dsa/`, Weeks 1–14 live).  
**Prerequisites & Review Access:** CP1 and CP2 (loops, `list`, `dict`, pure functions, `assert` testing, basic `time.perf_counter()` timing). Week 1 includes PyQuest onboarding and an **ungraded 8-question CP1+CP2 Warm-Up Diagnostic** (`counts_toward_grade: false`) with direct routing to CP1/CP2 Review Mode. No prior OOP or `set` background is assumed: Week 1 teaches `set` from scratch with zero classes, and Week 2 teaches Python's minimal object model from scratch.

---

## Core Mastery: Choose, Build, Test, and Justify

> **CP1 -> CP2 -> DSA -> AA Progression:** Choose the right data representation and algorithm, implement cleanly in Python, verify edge cases with `assert`, and justify every trade-off with honest Big-O analysis and measured scaling evidence.
>
> Every week follows the same engineering cycle: motivate with a real mechatronics bottleneck, trace by hand, implement cleanly with `assert` tests, measure estimated operation counts and batched `time.perf_counter()` curves across growing input sizes `n`, and answer:
> **"Which structure fits this access pattern, what alternative did I reject, and what analysis and measurements support my choice?"**

---

## Weekly Class Split, Unified Assessment & 5 Project Milestones

- **Weekly In-Class Structure (`3 h / week`):** `1 h lecture & hand-tracing` · `1 h PyQuest CORE (45–50 min target)` · `1 h supervised project studio with 3–4 min random demos`. In Midterm week and Week 14: `~2 h live project presentations for everyone`.
- **Written & Practical Exams:** **Midterm Exam (Weeks 1–7)** and **Final Exam (Weeks 1–14)** — weighted **50% Midterm / 50% Final** within the course exam component (the exact registrar exam-vs-project split is announced on the institutional syllabus/LMS each term).
- **Semester Project (12 Random-Draw Projects):** Each student draws 1 of 12 mechatronics projects (`spring/dsa/projects/`) and builds a naive `list` baseline first before upgrading with sorting, hashing, heaps, trees/BSTs, and unweighted BFS/DFS graphs. Internal project grading:
  - **30% PyQuest milestone steps (5 milestones)** graded on each student's fixed private dataset
  - **30% random weekly in-class demos** (3–4 minutes tracing code and measurements)
  - **40% final live presentation** (unseen dataset + one live code modification)
  - **Mandatory Pass Rule:** Without passing the final live presentation, the project does not pass.
- **Exact 5 PyQuest Project Milestones (`pyquest/packs/dsa/projects-catalog.js`):**
  1. `w04_naive` — **Week 4** (W1–W3 studio prep; submit in Week 4)
  2. `w07_improve1` — **Weeks 7–8** (W5–W6 studio prep; start W7, due W8 + Midterm live demo)
  3. `w09_improve2` — **Weeks 9–11** (start W9, W10 studio prep, due W11)
  4. `w12_graph` — **Weeks 12–13** (start W12, due W13)
  5. `w14_bench` — **Week 14** (submit before/during the Week 14 live presentation session)
- **Ungraded Study Tools:** Weekly web lessons, Colab notebooks, worked exercises, and the Week 1 CP1+CP2 Warm-Up Diagnostic are ungraded learning tools.

---

## Honest Measurement Model (4 Separate Tools)

Students never claim that a finite benchmark mathematically proves Big-O or measures exact CPU cycles. DSA keeps four tools clearly distinct:

1. **Analytical Big-O (with required qualifiers):** Worst-case, expected (`set`/`dict`/hash tables: `O(1)` expected, `O(n)` worst-case), amortized (dynamic array `append` and `list`-backed `Stack.push`: `O(1)` amortized, `O(n)` worst resize), height-dependent (unbalanced BST: `O(h)` = `O(log n)` balanced / `O(n)` worst), two-input (`O(m * n)` vs `O(n + m)` expected), and output-sensitive (`O(log n + k)`, `O(n + k log k)`).
2. **Educational Operation-Cost Model:** Explicit manual `ops += 1` counters in course labs plus PyQuest Complexity Lab's **estimated operation counts** (CPython bytecode opcodes + synthetic built-in bumps) for repeatable scaling curves.
3. **Batched `time.perf_counter()` Timing:** Wall-clock timings run over multi-query batches (never timing a single lookup once) to reduce OS and browser WASM clock jitter.
4. **Embedded Real-Time Deadlines (MCU/PLC):** Hardware controllers care about deterministic worst-case bounds (e.g., fixed-RAM `RingBuffer` `O(1)` worst-case vs resizing arrays).

---

## 14-Week Live Campaign Plan (Spring Web + Colab + PyQuest)

All 14 weeks are live (`status: "ready"`) in **PyQuest DSA** (`pyquest/dsa/`) with 4-part decks (`CORE`, `PRACTICE`, `CHALLENGE`, `CHECKPOINT`), **Structure Lab**, **Trace It**, **Complexity Lab**, **Algorithm Arena**, **Graph Quest**, and **Project Lab**.

### Phase 1: Measuring Cost & Python Foundations (Weeks 1–2)

#### Week 01 — Measuring Cost, Growth & Python Sets (Zero OOP)
- **Focus:** Linear scan step counts (early, middle, last, missing, empty), Python `set` taught from scratch (`set()`, `.add()`, `.discard()`, `in`, hashable keys), gradual Big-O doubling (`O(1)`, `O(n)`, `O(n^2)` with gentle previews of `O(log n)` and `O(n log n)`), `assert` tests, and the 4-tool measurement note.
- **Honest comparison:** Repeated `list` membership (`O(m * n)` worst-case) vs building a `set` once (`O(n + m)` expected, accounting for `O(n)` build cost and `O(n)` worst-case collision caveat).
- **PyQuest:** `#world-w1` (45 min CORE, zero classes) + ungraded `#diagnostic` (8 CP1+CP2 questions).

#### Week 02 — Python Object Model & `DynamicArray`
- **Focus:** Minimal Python object model from scratch (`class`, `__init__`, `self`, attributes, methods, `__repr__`, `__len__`, `__getitem__`, box-and-arrow object references) via `SensorReading` and `FaultRegistry` (relocated from Week 1).
- **Custom structure:** Unified `DynamicArray` with doubling `_resize` (`< 2n` total copies -> `O(1)` amortized `append`, `O(n)` worst-case resize) vs `+c` additive growth and `insert(0, x)` (`O(n^2)` total across `n` calls).
- **PyQuest:** `#world-w2` (50 min CORE) + `#trace-it` (`DynamicArray` resize trace).

### Phase 2: Linear Structures & Recursion (Weeks 3–5)

#### Week 03 — Linked Lists
- **Focus:** `Node` and singly `LinkedList` (`prepend`, `append`, `contains`, `pop_head() -> None`, `delete`, `delete_all`, `insert_after`, `reverse`, `to_list`, `__len__`) plus `RobotTrail` undo log.
- **Trade-off:** `O(1)` head pointer rewiring vs `O(n)` array shifting, contrasted with `O(n)` random indexing and heap-node overhead.

#### Week 04 — Stack, Queue, Deque & Ring Buffer
- **Focus:** LIFO `Stack` (CNC G-code bracket validator including the interleaved `([)]` counter-trap), `DualStackUndo`, `collections.deque` `JobQueue`, and non-throwing fixed-capacity `RingBuffer` (`enqueue -> bool`, `dequeue -> item | None`, `O(1)` worst-case, fixed `O(C)` RAM).
- **Project Milestone 1 (`w04_naive`):** Submit naive Python `list` baseline and initial scaling counts in `#projects`.

#### Week 05 — Recursion & the Call Stack
- **Focus:** Base cases, shrinking steps, call-stack frames (`O(d)` stack space), dict-based Bill of Materials `total_mass(part)`, and first-look `fib_memo(n, memo=None)` dictionary caching (`O(n)` calls + `O(1)` expected cache hits). Full dynamic programming belongs to Year 3 Algorithm Analysis (AA).

### Phase 3: Searching, Sorting & Hashing (Weeks 6–8)

#### Week 06 — Searching: Linear vs Binary Search
- **Focus:** Formal introduction to `O(log n)` halving growth; `linear_search`, iterative `binary_search`, `lower_bound`, `bisect_left`/`bisect_right`, `SortedTelemetryIndex` (`O(log n + k)` range extraction), and the "sort once, search many times" break-even trade-off.

#### Week 07 — Sorting: Insertion Sort & Merge Sort *(Midterm Boundary: Weeks 1–7)*
- **Focus:** Formal introduction to `O(n log n)`; `insertion_sort` (`O(n)` nearly sorted, `O(n^2)` worst, `O(1)` extra space, stable) vs `merge_sort` (`O(n log n)` guaranteed, `O(n)` auxiliary buffer, stable), Timsort overview, and `#algo-arena` Sorting Arena.
- **Assessment & Project:** **Midterm Exam covers Weeks 1–7.** Start Project Milestone 2 (`w07_improve1`).

#### Week 08 — Hash Tables: Chaining & Linear Probing
- **Focus:** Opening the black box behind `dict` and `set`: `stable_hash` (using `ord(ch)`), `ChainingHashTable`, `LinearProbingHashTable` with `_DELETED` tombstones and `__contains__`, active load factor `n / m` vs effective occupancy `(n + tombstones) / m`, and `O(1)` expected (`O(1)` amortized expected for rehash inserts) vs `O(n)` worst-case.
- **Project Milestone 2 (`w07_improve1`):** Submit due Week 8 + Midterm live demo.

### Phase 4: Heaps & Trees (Weeks 9–11)

#### Week 09 — Heap & Priority Queue
- **Focus:** 5-minute Complete Binary Tree & Array-Index Mini-Primer (`parent = (i - 1) // 2`, `left = 2i + 1`, `right = 2i + 2`), array-backed `MinHeap` (`peek` `O(1)`, `push`/`pop` `O(log n)`, bottom-up `heapify` `O(n)`), and `WeldingTaskScheduler` (`heapq` with `(priority, seq, job_id)` FIFO tie-breaking) + `O(n log k)` top-`k` streams.
- **Project Milestone 3 (`w09_improve2`):** Start in Week 9.

#### Week 10 — Trees & Traversals
- **Focus:** `TreeNode`, recursive DFS traversals (`preorder`, `inorder`, `postorder` in `O(n)` time, `O(h)` stack space), `deque` BFS `level_order` (`O(w)` queue space), strict height convention (`tree_height(None) == -1`, leaf `== 0`), and expression tree evaluation (`eval_expr`).

#### Week 11 — Binary Search Trees
- **Focus:** `BSTNode` and `BST` (`insert`, `contains`, `min_value`, `inorder`, 3-case `delete` via in-order successor, `bst_from_sorted`, `range_query` in `O(h + k)`). Headline bound: `O(h)` (`O(log n)` balanced / `O(n)` worst-case degenerate chain on sorted input).
- **Project Milestone 3 (`w09_improve2`):** Submit due Week 11.

### Phase 5: Graphs, Robot Grids & Capstone (Weeks 12–14)

#### Week 12 — Graphs: Representations, BFS & DFS
- **Focus:** Side-by-side graph, adjacency list (`O(V + E)` space & traversal, `O(1)` expected edge check with `set`), and adjacency matrix (`O(V^2)` space & traversal); unweighted BFS (`deque`, marking `visited` on enqueue to prevent queue flooding) and DFS; connected components; interactive `#graph-quest` Sensor Network explorer.
- **Project Milestone 4 (`w12_graph`):** Start in Week 12.

#### Week 13 — Grid Paths for a Robot (Unweighted BFS)
- **Focus:** `RobotGrid` implicit 4-neighbor occupancy grid (`free_neighbors` returning a plain `list`), shortest collision-free unweighted path via BFS + `parent` dict (`O(R * C)` time & space), multi-source BFS (`distance_to_nearest_dock`), and interactive `#graph-quest` 8x10 Occupancy Grid visualizer.
- **DSA <-> AA Boundary:** All DSA graphs are unweighted (unit step cost `1`). Weighted terrain, Dijkstra's algorithm, A* heuristics, MSTs, topological sort, and dynamic programming belong to Year 3 **Algorithm Analysis (AA)** (`aa/`).
- **Project Milestone 4 (`w12_graph`):** Submit due Week 13.

#### Week 14 — Capstone Synthesis & Live Project Presentations
- **Focus:** Multi-index architecture in `FastLogIndexer` (combining `dict` `O(1)` expected lookups, sorted timestamp `bisect` `O(log n + k)` ranges, and `heapq` `O(n log k)` top-`k` queries), honest upfront sort/build vs query break-even analysis, and final live presentations.
- **Project Milestone 5 (`w14_bench`):** Submit before/during the Week 14 live presentation session, run on an unseen dataset, apply one live code modification, and answer the **8 Engineering Justification Questions** (data stored, frequent operations, chosen structure, Big-O rationale, alternative considered, why rejected, `assert` test coverage, and measured evidence).

---

## Semester Projects (12 Random-Draw Projects)

Active specifications live in `spring/dsa/projects/` and `pyquest/packs/dsa/projects-catalog.js`:
1. Robot Task Scheduler (`robot-scheduler`)
2. G-Code Editor with Undo/Redo and Validation (`gcode-editor`)
3. Sensor Event Indexer (`sensor-indexer`)
4. Warehouse Robot Item Lookup + Shortest Grid Path (`warehouse-robot`)
5. Vibration Spike Detector with Sliding Window & Top-k (`vibration-spike`)
6. Parts Inventory with Prefix Search (`parts-inventory`)
7. Fast Log Indexer (`fast-log-indexer`)
8. Factory Network Maintenance Routes (`factory-network`)
9. Elevator Request Controller (`elevator-controller`)
10. Welding Cell Job Queue (`welding-queue`)
11. Robot Arm Teach Pendant with Undo/Redo (`teach-pendant`)
12. Parcel Sorting Conveyor Simulation (`parcel-conveyor`)

*Archived reference materials:* Earlier single-page dashboards (`spring/dsa/web/DSA_Course_Dashboard.html`, `DSA_Syllabus.html`) and four legacy Week 5 studio notebooks (`spring/dsa/web/Week_05_P1..P4_*.ipynb`) remain preserved in `spring/dsa/web/` for archival background only.
