# DSA Semester Projects — Difficulty & Fairness Audit

> **Scope:** Complete pedagogical fairness audit of all 12 random-draw DSA semester projects across `spring/dsa/projects/*.html`, `spring/dsa/projects/index.html`, and `pyquest/packs/dsa/projects-catalog.js`, cross-checked against `tools/platform-tests/curriculum-validator.mjs` and the PyQuest server-side project grader (`private.grade_project_output`).
> **Audience:** Second-year Mechatronics Engineering students transitioning from CP1/CP2 into Python OOP and core data structures (3 h/week: 1 h lecture, 50 m PyQuest CORE, 1 h studio).
> **Policy:** No project solutions, private datasets, or expected variant outputs appear in this document.

---

## 1. Executive Summary

Because DSA assigns each student **1 of 12 semester projects by random draw** and requires passing the final live presentation (40% of project grade, mandatory pass gate) alongside 5 graded PyQuest milestones (30%) and weekly random demos (30%), all 12 projects must carry **substantially equivalent required difficulty** anchored strictly to **DSA CORE** concepts.

Our audit of all 12 HTML specifications and all 60 PyQuest milestone definitions (`12 projects × 5 steps`) found **severe random-draw unfairness** across the current project set:

- **5 projects are `Unfairly Heavy`** (`02 gcode-editor`, `05 vibration-spike`, `06 parts-inventory`, `09 elevator-controller`, `10 welding-queue`): they currently require untaught competitive-programming techniques (**monotonic deque**, **monotonic stack**), fragile multi-heap architectures (**triple heaps** whose partition invariant breaks on emergency floor jumps), **full 3-case 2-child BST deletion**, **directed 3-color DFS cycle detection**, or **CNC expression-tree parsing** alongside 4–6 simultaneous structures.
- **3 projects are `Elevated`** (`07 fast-log-indexer`, `08 factory-network`, `11 teach-pendant`): they require **undirected cycle detection** (W12 CHALLENGE) + connected components + adjacency-matrix benchmarking (`08`), an untaught **synchronized auxiliary `min_stack`** (`11`), or high multi-index breadth with dual operation counters (`07`).
- **4 projects are `Balanced`** (`01 robot-scheduler`, `03 sensor-indexer`, `04 warehouse-robot`, `12 parcel-conveyor`): `03` and `04` represent the gold-standard DSA CORE fairness target, while `01` and `12` use only CORE structures with modest W9–11 dual-structure cleanup needed.

### Critical Cross-Project Spec-vs-Grader Landmines Discovered

Beyond uneven algorithmic difficulty, the audit uncovered **three hidden traps** that unfairly penalize randomly drawn students:

1. **Undocumented `bst_height` Convention Mismatch (Affects 10 of 12 Projects):**
   - Week 10–11 lectures and `spring/dsa/syllabus.html` define `tree_height(None) == -1` (edge-count height: empty tree = `-1`, single node = `0`).
   - PyQuest `w09_improve2` grading for **10 projects** (`01`, `02`, `03`, `05`, `06`, `07`, `08`, `10`, `11`, `12`) expects **node-count height** (empty tree = `0`, single node = `1`, `1 + max(left_height, right_height)`), and neither the HTML specs nor `projects-catalog.js` currently states this convention. Students applying the lecture formula fail `bst_height` by 1.
2. **Project 10 (`welding-queue`) `next_hotter_indices` Spec-vs-Grader Contradiction:**
   - `spring/dsa/projects/welding-queue.html` (data format edge cases, starter docstring, and the 10-line pattern-hint snippet) instructs students to return the **target index `j`** with **`-1`** if no hotter weld pass exists.
   - `pyquest/packs/dsa/projects-catalog.js` and the PyQuest server grader expect the **wait distance `j - i`** with **`0`** if no hotter pass exists across `w04_naive`, `w07_improve1`, and `w14_bench`. Any student following the HTML specification fails automated grading.
3. **Project 09 (`elevator-controller`) Broken Dual-Heap Partition Invariant Under Emergency Jumps:**
   - Splitting pending normal calls into `up_heap` (`floor >= current_floor`) and `down_heap` (`floor <= current_floor`) breaks immediately whenever an `EMERGENCY` call jumps `current_floor` past queued normal stops (as occurs in Project 09's own public practice sample!), unless students implement extra cross-heap rebalancing plus generation-stamped lazy cancellation for cancel-then-re-request sequences.

### Zero-Breakage Normalization Principle

Inspection of `tools/platform-tests/curriculum-validator.mjs` and the server-side grading function `private.grade_project_output` confirms that:

- PyQuest grades **only the JSON key/value dictionary** returned by `run_step(dataset)` against `project_step_variants.expected_output` (with `1e-4` float tolerance). It never inspects internal data structure classes or forbids CORE-only implementations.
- `curriculum-validator.mjs` requires preserving:
  - exact numbering `1..12` and exact `slug` parity with `project_definitions` in `platform-migration.sql`,
  - exact 5 milestone IDs (`w04_naive`, `w07_improve1`, `w09_improve2`, `w12_graph`, `w14_bench`),
  - `def run_step` in top-level and step-level `starterCode`,
  - non-empty `complexityTrajectory`,
  - exact key/count parity between `outputSchema[step_id]` and `steps[i].outputKeys`,
  - deep-frozen non-writable `PQ_DSA_PROJECTS` with zero answer/fault leaks.

Consequently, **every single project can be normalized to an equitable `REQUIRED CORE` path** using **only DSA CORE structures** while reclassifying all advanced or untaught algorithms to **`OPTIONAL DISTINCTION / BONUS EXTENSION`** — with **zero changes to `run_step(dataset)` contracts, `outputKeys`, `project_definitions`, or `project_step_variants`**.

---

## 2. DSA CORE Scope Baseline (Reference Standard)

All fairness evaluations below measure each project strictly against what is taught as **REQUIRED CORE** in DSA Weeks 1–14:

| DSA CORE Capability | Course Week | Explicitly **Out of CORE** (Practice / Challenge / Untaught) |
|---|---|---|
| Lists, linear scans, operation counting, `DynamicArray` | W1–W2 | Advanced amortized proofs, dunder protocol design as primary objective |
| Singly `LinkedList` (`Node`, `prepend`, `pop_head`, basic traversal) | W3 | Doubly linked lists, complex pointer-splicing state machines |
| `Stack` (bracket check, `DualStackUndo`), `collections.deque` queue, circular `RingBuffer` | W4 | **Monotonic deque**, **monotonic stack**, **auxiliary synchronized `min_stack`** |
| Basic recursion (base case, recursive step, call stack, simple traversal) | W5 | Memoization / dynamic programming (PRACTICE/CHALLENGE; AA handoff) |
| Iterative binary search (`binary_search`, `lower_bound` / `bisect`) | W6 | Specialized multi-key binary search trees |
| Standard sorting (`insertion_sort`, `merge_sort`, Python `sorted`/Timsort) | W7 | Custom hybrid Timsort / external merge sort |
| Separate chaining hash table (`ChainingHashTable`) & Python `dict` / `set` (`O(1)` expected) | W8 | Linear probing (PRACTICE), tombstones & complex rehashing (CHALLENGE) |
| Single binary `MinHeap` / `MaxHeap` (`MinHeap` / `heapq`, incl. single size-`k` top-`k` heap) | W9 | **Dual/triple interacting directional heaps**, indexed decrease-key heaps, Floyd bulk heapify |
| Binary tree traversals: preorder, inorder, level-order | W10 | Heavy postorder assessments, **arithmetic expression-tree parsers** |
| `BST`: invariant, `insert`, `search`/`contains`, `inorder` (+ simple range filter), `height`, balanced vs skewed | W11 | Simple 0/1-child delete (PRACTICE), **full 3-case 2-child BST deletion with successor replacement (CHALLENGE)**, lexicographical prefix upper-bound pruning tricks |
| Unweighted graph adjacency list (`dict`), unweighted BFS (`deque`) & DFS intuition | W12 | Connected components (PRACTICE — requires guidance if graded), **directed 3-color DFS cycle detection (CHALLENGE)**, **undirected parent-tracking DFS cycle detection (CHALLENGE)**, bipartite checks, adjacency-matrix parallel benchmarks |
| 2D occupancy-grid unweighted 4-neighbor BFS (`RobotGrid`) | W13 | Weighted shortest paths (Dijkstra, A*), MST, topological sort (Year 3 AA) |

---

## 3. Complete Fairness Audit Table (All 12 DSA Projects)

**Rating Scales (1 = Lightest/Cleanest, 5 = Heaviest/Most Fragile):**
- **Python/OOP:** Number of classes, interacting mutable fields, custom parsing, and stateful synchronization.
- **Algorithmic:** Presence of untaught/CHALLENGE algorithms and simultaneous multi-structure coordination.
- **Debugging & Testing:** Subtle edge cases, state-desync traps, spec-vs-grader mismatches, and failure opacity.
- **Overall Fairness Rating:** `Balanced` | `Elevated` | `Unfairly Heavy`.

| # | Project (`slug`) | Structures Required in Current Spec (**NON-CORE / OVERLOAD FLAGGED**) | Python / OOP | Algorithmic | Debugging & Testing | Overall Fairness Rating |
|---|---|---|---|---|---|---|
| 01 | **Robot Task Scheduler** (`robot-scheduler`) | List, Hash map (`tasks_by_id`), Sort + Binary search, Single `MinHeap`, Completion `BST`, Zone BFS. **Flags:** W9–11 dual Heap + BST stacking; lazy-cancel stale heap entries + closed-zone deferral re-queueing; undocumented node-count `bst_height`. | **3 / 5** | **3 / 5** | **3 / 5** | **Balanced** |
| 02 | **G-Code Editor with Undo/Redo & Validation** (`gcode-editor`) | List snapshots, `Stack` validator, Two-stack `EditDelta`, Hash maps (`line_map`, `sub_headers`), `BST`, Call-graph BFS. **Flags:** **[NON-CORE] Directed 3-color DFS cycle detection (`has_cycle` graded key)**; **[NON-CORE] implied 3-case BST deletion on `DELETE`/`UNDO`/`REDO`**; **[NON-CORE] CNC macro Expression Tree (`TreeNode`)**; **[OVERLOAD] extra `MinHeap` syntax warnings + sorted macro bisect** (3 structures in W9–11); comment-vs-bracket rule ambiguity; undocumented `bst_height`. | **4 / 5** | **5 / 5** | **5 / 5** | **Unfairly Heavy** |
| 03 | **Sensor Event Indexer** (`sensor-indexer`) | List, Hash maps (`by_id`, `by_sensor`), Sort + Binary search, Timestamp `BST` (insert/range/height, no delete), Fault-propagation BFS. **Flags:** Extra prose-only size-`k` `MinHeap` in W9–11; **[NON-CORE]** live-change prompt `delete_before` (BST deletion); undocumented `bst_height`. | **2 / 5** | **2 / 5** | **2 / 5** | **Balanced** |
| 04 | **Warehouse Robot Lookup + Grid BFS** (`warehouse-robot`) | List, Hash SKU map, Sort + Binary search, Single `MinHeap`, 2D occupancy-grid 4-neighbor BFS. **Flags:** **[NON-CORE]** prose-only live stock-decrement `BST` in W9–11 (implies BST delete + re-insert on every pick; absent from starter code and `outputKeys`); minor bin-coordinate wording ambiguity. | **2 / 5** | **2 / 5** | **2 / 5** | **Balanced** |
| 05 | **Vibration Spike Detector** (`vibration-spike`) | List window, `RingBuffer`, Hash map (`spikes_by_mount`), Size-`k` `MinHeap`, Amplitude `BST`, Mount BFS. **Flags:** **[UNTAUGHT NON-CORE] Monotonic Deque (`sliding_window_max`)** demanded in W7–8, W14, demos, and live-change prompts (incl. parallel min+max & per-mount monotonic deques); 6 simultaneous structures in one streaming class; undocumented `bst_height`. | **4 / 5** | **5 / 5** | **4 / 5** | **Unfairly Heavy** |
| 06 | **Parts Inventory with Prefix Search** (`parts-inventory`) | List, Sorted array + `lower_bound` bisect, Hash map, Part-code `BST`, Low-stock `MinHeap`, BOM BFS. **Flags:** **[NON-CORE] Full 3-case 2-child BST deletion (`delete` with in-order successor)** required in spec, starter code & demos; **[NON-CORE] lexicographical prefix upper-bound BST right-subtree pruning**; **[NON-CORE] circular BOM cycle detection** in W12 prose; 5 classes / 3 full inventory implementations; undocumented `bst_height` + before-vs-after delete confusion. | **4 / 5** | **4 / 5** | **5 / 5** | **Unfairly Heavy** |
| 07 | **Fast Log Indexer** (`fast-log-indexer`) | List scanner, 2 Hash inverted indexes (`by_device`, `by_level`), Sorted array + Binary search, Size-`k` `MinHeap`, Timestamp `BST` (no delete), Bus BFS. **Flags:** Zero untaught algorithms, but **high breadth** (5+ structures in one class + dual `build_ops`/`query_ops` tracking + midpoint balanced BST build note); undocumented `bst_height`. | **3 / 5** | **3 / 5** | **3 / 5** | **Elevated** |
| 08 | **Factory Network Maintenance Routes** (`factory-network`) | Flat edge list, Hash adjacency list + `locked` set, Sort + bisect, Ticket `MinHeap`, Service `BST`, Shortest-hop BFS. **Flags:** **[NON-CORE] Undirected parent-tracking DFS cycle detection (`has_backup_cycle` graded key in W12 & W14)**; **[PRACTICE]** `component_count` graded key needing guided BFS loop; **[OVERLOAD]** parallel Adjacency Matrix `O(V²)` benchmark + W9–11 dual Heap/BST; undocumented `bst_height`. | **3 / 5** | **4 / 5** | **4 / 5** | **Elevated** |
| 09 | **Elevator Request Controller** (`elevator-controller`) | List, Hash dedup (`by_id`, `active_floors`), Sorted floor bisect, Shaft-transfer BFS. **Flags:** **[NON-CORE] Triple interacting heaps (`emerg_heap` + `up_heap` + negated-key `down_heap`)** whose floor-split invariant breaks under emergency floor jumps; **[NON-CORE] stale-heap cancel-then-re-request trap**; extra prose-only Floor `BST`; tuple state-space `(shaft, floor)` BFS with multi-goal predicate. | **4 / 5** | **5 / 5** | **5 / 5** | **Unfairly Heavy** |
| 10 | **Welding Cell Job Queue** (`welding-queue`) | List, `deque` FIFO, Hash maps (`by_id`, `by_fixture`), Merge sort, Single `MinHeap` (lazy cancel), Thermal `BST`, Cell-handoff BFS. **Flags:** **[UNTAUGHT NON-CORE] Monotonic Stack (`next_hotter_monotonic`)** demanded in W7–8, W14 & demos; **[CRITICAL SPEC BUG]** HTML spec & hint return target index / `-1` while PyQuest grader requires wait distance `j - i` / `0`; 6 structures in one class; undocumented `bst_height`. | **4 / 5** | **4 / 5** | **5 / 5** | **Unfairly Heavy** |
| 11 | **Robot Arm Teach Pendant** (`teach-pendant`) | List snapshots, Two-stack `DualStackUndo`, Hash (`waypoints`), Energy `BST`, Top-`k` `MinHeap`, Safe-transition BFS. **Flags:** **[UNTAUGHT NON-CORE] Auxiliary synchronized `min_stack`** coupled to `record`/`undo`/`redo`; competing `PoseNode` linked-list vs stack ambiguity; W9–11 dual Energy BST + Top-`k` Heap; undocumented `bst_height`. | **3 / 5** | **4 / 5** | **4 / 5** | **Elevated** |
| 12 | **Parcel Sorting Conveyor Simulation** (`parcel-conveyor`) | List `pop(0)`, `deque` / `RingBuffer` belts & chutes, Hash maps (`by_id`, `chutes`), Express `MinHeap`, Weight `BST` (no delete), Jam-reroute BFS. **Flags:** Zero untaught algorithms; moderate 5-structure + recirculation/overflow simulation state; undocumented `bst_height`. | **3 / 5** | **3 / 5** | **3 / 5** | **Balanced** |

### Summary Spread Before Normalization

| Fairness Tier | Count | Projects |
|---|---|---|
| **Balanced** | 4 | `01 robot-scheduler`, `03 sensor-indexer`, `04 warehouse-robot`, `12 parcel-conveyor` |
| **Elevated** | 3 | `07 fast-log-indexer`, `08 factory-network`, `11 teach-pendant` |
| **Unfairly Heavy** | 5 | `02 gcode-editor`, `05 vibration-spike`, `06 parts-inventory`, `09 elevator-controller`, `10 welding-queue` |

A student randomly drawing Project 03 or 04 faces **2/5 difficulty across pure DSA CORE structures**, whereas a classmate drawing Project 02, 05, 06, 09, or 10 faces **4–5/5 difficulty with untaught/CHALLENGE algorithms and hidden spec traps**. Normalization eliminates that unfair lottery.

---

## 4. Concrete Normalization Plan (All 12 DSA Projects)

### Universal Normalization Rules Applied Across All 12 Projects

1. **Explicit Two-Track Framing on Every Project Page & Catalog Prompt:**
   - Every project HTML spec adds a prominent **`REQUIRED CORE Path (Graded 100% Baseline)`** vs **`OPTIONAL DISTINCTION / BONUS EXTENSION`** callout box directly above `#steps` and tags bonus methods/extensions in `#starter-code` and `#demo-focus`.
   - Weekly random demos and Week 14 live-change prompts assess **only REQUIRED CORE concepts** unless a student explicitly opts into a Distinction extension.
2. **Standardize `bst_height` Documentation (Projects 01, 02, 03, 05, 06, 07, 08, 10, 11, 12):**
   - Explicitly document in both `#data-format` and `projects-catalog.js` (`outputSchema`, `outputKeys`, and `w09_improve2` starter comments):
     > *`bst_height` uses **node-count height** (`empty = 0`, single node = `1`, `1 + max(left, right)`), which equals `edge_height + 1` from Week 10's `tree_height(None) == -1` convention.*
3. **Preserve 100% PyQuest & Supabase Compatibility:**
   - Zero changes to `slug`, `number`, `step_id`, `def run_step(dataset):`, `outputKeys` names/types, `project_definitions`, or `project_step_variants`.
   - Where a milestone `outputKey` originally assumed a non-CORE algorithm (`has_cycle` in P02, `has_backup_cycle` in P08, `window_max_peak` in P05, `next_hotter_indices` in P10, `served_reqs` in P09, `min_energy_pose` in P11, `total_parts`/`prefix_matches` after delete in P06), the `REQUIRED CORE` path provides a **mathematically identical CORE-only algorithm** that passes every variant identically.

---

### Project 01: Robot Task Scheduler (`robot-scheduler`) — Currently `Balanced`

- **Flagged Issues:** W9–11 asks for both `MinHeap` and `BST` (both are needed for `w09_improve2` keys, though BST pruning and static merge-sort+bisect comparison add extra clutter); lazy cancellation + closed-zone deferral loop needs crisp guidance; undocumented node-count `bst_height`.
- **REQUIRED CORE Path:**
  - `w04_naive`: Plain Python `list` scheduler (`NaiveTaskScheduler`) with linear duplicate scan, linear cancel, linear min-key dispatch, and `self.ops` counting.
  - `w07_improve1`: Hash map (`dict` or `ChainingHashTable`) keyed by `task_id` for `O(1)` expected duplicate check, lookup, and cancellation status flag (`status = "CANCELLED"`).
  - `w09_improve2`: Single binary `MinHeap` (`MinHeap` / `heapq`) keyed by `(priority, arrival_tick, task_id)` skipping cancelled entries on pop + CORE `BST` (`insert` by completion tick, standard in-order traversal filtered to `[t1, t2]` for `completed_in_range`, node-count `bst_height`).
  - `w12_graph`: Adjacency-list `Graph` + unweighted `deque` BFS (`shortest_hops`) skipping `closed_zones`; defer popped tasks whose destination zone is unreachable.
  - `w14_bench`: Operation-count comparison (`NaiveTaskScheduler` vs `IndexedHeapScheduler`) + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - Pruned BST subtree skipping (`O(h + k)` range walk).
  - Static merge-sort (W7) + binary-search (W6) batch backlog benchmark.
  - Custom `ChainingHashTable` drop-in replacing Python `dict`, heap compaction under heavy cancellation, and `O(1)` expected `pending_count_in_zone`.
- **Contract Preservation:** All 22 `outputKeys` across all 5 steps preserved verbatim; `bst_height` node-count convention explicitly noted.

---

### Project 02: G-Code Editor with Undo/Redo & Validation (`gcode-editor`) — Currently `Unfairly Heavy` → Normalized to `Balanced`

- **Flagged Issues:** Requires **directed 3-color DFS cycle detection** (`has_cycle`, W12 CHALLENGE), implies **3-case BST deletion** on `DELETE`/`UNDO`/`REDO` (W11 CHALLENGE), demands **CNC macro Expression Tree parsing** (untaught), stacks a third W9–11 **`MinHeap` warning tracker**, adds extra sorted macro-variable bisect, leaves comment-vs-bracket validation ambiguous, and omits `bst_height` convention + `O(1) amortized` qualifier in catalog.
- **REQUIRED CORE Path:**
  - `w04_naive`: `NaiveGCodeEditor` with full-list snapshots + CORE W4 single-pass `Stack` bracket validator checking `()`, `[]`, `{}` uniformly across each line.
  - `w07_improve1`: CORE W4 Two-Stack `EditDelta` undo/redo (`O(1)` amortized) + CORE W8 hash map `line_map` (`line_num -> text`) and `sub_headers` (`Oxxxx -> line_num`).
  - `w09_improve2`: CORE W11 `BST` using **`insert` only** (inserting `SET` line numbers in insertion order to compute node-count `bst_height` — **no BST deletion required!**). Answer `range_lines_found` via CORE in-order BST walk filtered against currently active `line_map` keys (matching surviving lines exactly!).
  - `w12_graph`: Build directed adjacency list from `Oxxxx` headers and `M98 Pxxxx` calls; run CORE W12 unweighted `deque` BFS from `O100` for `reachable_subs`, `dead_subs`, and `call_depth`. Compute `has_cycle` using a **guided 5-line CORE BFS reachability check**: a directed call graph contains a cycle if and only if some defined subroutine `s` is reachable from one of its own outgoing neighbors via standard CORE BFS (zero 3-color DFS recursion-stack state machine required!).
  - `w14_bench`: Operation-count comparison (full-list snapshot undo vs two-stack deltas + hash + BST) + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - `O(V + E)` 3-color DFS cycle detection with explicit recursion-stack tracking.
  - In-place 3-case BST deletion synchronized with `DELETE`, `UNDO`, and `REDO`.
  - Binary `TreeNode` expression tree for CNC feed-rate macro math.
  - `MinHeap` top-`k` syntax-warning severity tracker.
  - Sorted macro-variable binary search and bounded `RingBuffer` undo history cap.
- **Contract Preservation:** All 24 `outputKeys` across all 5 steps preserved verbatim; `bst_height` matches insertion-order BST node-count height; CORE BFS-from-neighbors produces 100% identical `has_cycle` booleans on every directed graph (including self-loops and disconnected cycles).

---

### Project 03: Sensor Event Indexer (`sensor-indexer`) — Currently `Balanced`

- **Flagged Issues:** Already clean DSA CORE; only needs removal of extra prose-only W9–11 `MinHeap` requirement, reclassification of Week 14 live-change prompt `delete_before(cutoff_ms)` (BST deletion), and explicit `bst_height` node-count convention note.
- **REQUIRED CORE Path:**
  - `w04_naive`: `NaiveSensorIndexer` plain list with linear duplicate scan, `get_by_sensor`, and `range_query`.
  - `w07_improve1`: CORE W8 hash maps (`by_id`, `by_sensor`) + CORE W6–7 sorted timestamp list with binary search.
  - `w09_improve2`: CORE W11 `TimeBSTNode` BST keyed by `timestamp_ms` (grouping equal timestamps in `node.events`, `insert`, in-order range filter for `range_ids`, node-count `bst_height` — zero deletion).
  - `w12_graph`: CORE W12 directed adjacency-list BFS up to `max_hops` (`trace_downstream_alarms`) combining reachable sensors with `[t0, t0 + window_ms]` window filtering.
  - `w14_bench`: Benchmark naive list vs hash + BST (shuffled vs sorted timestamp insertion orders) + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - Size-`k` `MinHeap` for top-`k` peak sensor readings.
  - Pruned BST subtree skipping (`O(h + k)`).
  - `bst_from_sorted` midpoint builder and `delete_before(cutoff_ms)` BST deletion (removed from required live-change prompts).
- **Contract Preservation:** All 21 `outputKeys` across all 5 steps preserved verbatim.

---

### Project 04: Warehouse Robot Item Lookup + Shortest Grid Path (`warehouse-robot`) — Currently `Balanced`

- **Flagged Issues:** Already clean DSA CORE; W9–11 prose mentions a live stock-decrement `BST` (which requires BST deletion + re-insertion on every pick, yet is absent from starter code and PyQuest `outputKeys`); minor bin-coordinate wording clarification needed.
- **REQUIRED CORE Path:**
  - `w04_naive`: `WarehouseIndex(use_fast=False)` plain list SKU lookup and FIFO order processing (`list.pop(0)`).
  - `w07_improve1`: CORE W8 hash map (`items_by_sku`) for `O(1)` expected SKU lookup and stock checks.
  - `w09_improve2`: CORE W9 single binary `MinHeap` (`order_heap`) dispatching orders by `(priority, seq, order_id)` (no stock BST required in CORE!).
  - `w12_graph`: CORE W13 `WarehouseRobotGrid` 2D occupancy-grid 4-neighbor `deque` BFS (`S -> bin -> P`) with `parent` reconstruction and drivable pickup cell convention stated clearly.
  - `w14_bench`: Benchmark list vs hash + heap and grid scaling + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - Live stock-quantity `BST` (supporting decrement updates via delete + re-insert).
  - Static W6–7 sorted low-stock binary search comparison.
  - Multi-packing-station multi-source BFS and `list.pop(0)` vs `deque.popleft()` grid wavefront benchmark.
- **Contract Preservation:** All 23 `outputKeys` across all 5 steps preserved verbatim.

---

### Project 05: Vibration Spike Detector (`vibration-spike`) — Currently `Unfairly Heavy` → Normalized to `Balanced`

- **Flagged Issues:** Demands untaught **`Monotonic Deque`** sliding-window maximum in W7–8, W14, demos, and live-change prompts (including parallel min/max and per-mount monotonic deques), stacks 6 structures inside `StreamingSpikeDetector`, and omits `bst_height` convention.
- **REQUIRED CORE Path:**
  - `w04_naive`: `NaiveSpikeDetector` plain list sliding window (`append` + `pop(0)`), window-max scan, and full sort for top-`k` spikes.
  - `w07_improve1`: Replace list `pop(0)` with CORE W4 **`collections.deque` / `RingBuffer`** bounded sliding window (`O(1)` eviction + straightforward window-max scan over the active `W`-element window — produces 100% identical `window_max_peak` and `rolling_max_last`!) + CORE W8 `spikes_by_mount` hash map.
  - `w09_improve2`: CORE W9 single size-`k` `MinHeap` for `top_k_indices` / `top_k_values` + CORE W11 simple `amp_bst` (`insert` by `accel_g`, in-order filter for `band_count`, node-count `bst_height`).
  - `w12_graph`: CORE W12 undirected mount-graph `deque` BFS within `max_hops` + hash-map lookup for correlated spikes within `±delta_ms`.
  - `w14_bench`: Benchmark naive list (`pop(0)` + full sort) vs deque + hash + size-`k` heap + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - `O(n)` **Monotonic Deque** sliding-window maximum (retain the 10-line pattern-hint box clearly badged as Distinction/Bonus so interested students can still explore `O(n)` vs `O(n·W)` scaling!).
  - Parallel monotonic deque for sliding-window minimum (`max - min`) and per-mount monotonic deques.
  - Pruned BST range walk and fixed-capacity `RingBuffer` pre-spike post-mortem export.
- **Contract Preservation:** All 21 `outputKeys` across all 5 steps preserved verbatim; `window_max_peak` and `rolling_max_last` match identically whether computed via CORE deque window scan or bonus monotonic deque.

---

### Project 06: Parts Inventory with Prefix Search (`parts-inventory`) — Currently `Unfairly Heavy` → Normalized to `Balanced`

- **Flagged Issues:** Explicitly requires **full 3-case 2-child BST deletion** (`BSTPartsInventory.delete` with in-order successor, W11 CHALLENGE), **prefix upper-bound BST right-subtree pruning trick**, **circular BOM cycle detection** (W12 CHALLENGE, not even in `outputKeys`), 3 full inventory classes + MinHeap, and omits `bst_height` convention while risking confusion over before-vs-after delete height.
- **REQUIRED CORE Path:**
  - `w04_naive`: `NaivePartsInventory` unsorted list with linear exact lookup, `startswith(prefix)` scan, and low-stock count.
  - `w07_improve1`: `SortedArrayInventory` using CORE W7 merge sort / `sorted` + CORE W6 `lower_bound` binary search (`prefix_search` & exact lookup) + CORE W8 `by_code` hash map.
  - `w09_improve2`: `BSTPartsInventory` using CORE W11 BST **`insert` only** (measure node-count `bst_height` **before** deletes, exactly matching the `w09_improve2` contract!). Handle `delete_codes` by removing codes from the CORE `by_code` hash map and skipping removed keys during CORE in-order BST traversal for `prefix_search` (**zero 3-case BST deletion required in CORE!**). Compute `lowest_stock_codes` with CORE W9 single `MinHeap` (or W7 sort).
  - `w12_graph`: CORE W12 directed BOM adjacency-list BFS from `assembly_code` collecting reachable leaf components (nodes with no outgoing BOM edges), verifying stock in `by_code` (`O(1)` expected), and recording `max_bom_depth`.
  - `w14_bench`: Benchmark naive list vs sorted-bisect vs BST across growing catalog sizes + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - In-place **3-case BST deletion** (0/1/2-child with in-order successor replacement).
  - Pruned right-subtree lexicographical upper-bound BST prefix optimization.
  - Circular BOM directed DFS cycle detection.
  - `insert_live` sorted-array shift-count benchmark and `O(1)` expected category histogram.
- **Contract Preservation:** All 21 `outputKeys` across all 5 steps preserved verbatim (`w09_improve2` already defines `bst_height` as height *before* deletes!).

---

### Project 07: Fast Log Indexer (`fast-log-indexer`) — Currently `Elevated` → Normalized to `Balanced`

- **Flagged Issues:** Zero untaught algorithms (mirrors Week 14 Capstone), but stacks 5+ indexes simultaneously (`by_device_map`, `by_level_map`, `sorted_records`, `time_bst`, size-`k` `MinHeap`, `bus_graph`) plus dual `build_ops`/`query_ops` accounting, midpoint balanced BST build mention, and undocumented `bst_height` convention.
- **REQUIRED CORE Path:**
  - `w04_naive`: `NaiveLogScanner` plain list scans for device, level, time range, and sorted top-`k`.
  - `w07_improve1`: CORE W8 hash inverted indexes (`by_device_map`, `by_level_map`) + CORE W6–7 sorted timestamp list with binary search (`in_time_range`).
  - `w09_improve2`: CORE W9 single size-`k` `MinHeap` (`top_k_values` with deterministic tie-break) + CORE W11 simple `time_bst` (`insert` unique timestamps, in-order range filter for `range_count`, node-count `bst_height`).
  - `w12_graph`: CORE W12 undirected `bus_graph` bounded-hop `deque` BFS (`correlate_fault`) returning `WARN`/`ERROR`/`CRIT` logs in `[t_center - delta_ms, t_center + delta_ms]`.
  - `w14_bench`: Single unified `self.ops` benchmark comparing naive vs indexed + break-even explanation + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - Separate `build_ops` vs `query_ops` instrumentation with empirical `q*` break-even curve.
  - Midpoint `O(n)` balanced BST builder from sorted logs (`bst_from_sorted`) and pruned BST subtree skipping.
  - Streaming `append_log`, smaller-bucket combined filter intersection, and `deque` sliding-window error-burst detector.
- **Contract Preservation:** All 21 `outputKeys` across all 5 steps preserved verbatim.

---

### Project 08: Factory Network Maintenance Routes (`factory-network`) — Currently `Elevated` → Normalized to `Balanced`

- **Flagged Issues:** Requires **undirected parent-tracking DFS cycle detection** (`has_backup_cycle`, W12 CHALLENGE, graded in both `w12_graph` and `w14_bench`), **connected components** (`component_count`, W12 PRACTICE, graded in both `w12_graph` and `w14_bench`), parallel **Adjacency Matrix `O(V²)` benchmark**, dual W9–11 Heap + BST, and omits `bst_height` convention.
- **REQUIRED CORE Path:**
  - `w04_naive`: `NaiveEdgeListNetwork` flat edge list scanning all `E` edges for `neighbors`, `hub_neighbors`, and `max_degree_station`.
  - `w07_improve1`: CORE W8 hash adjacency list (`dict[station, set[neighbor]]`) + `locked` set + station hash registry.
  - `w09_improve2`: CORE W9 single `MinHeap` for `dispatched_tickets` + CORE W11 simple `service_bst` (`insert` by `last_service_day`, in-order filter for `overdue_stations`, node-count `bst_height`).
  - `w12_graph`: CORE W12 `deque` BFS (`shortest_route_bfs`) skipping `locked` stations, PLUS two **guided CORE-BFS reuses** (no new graph algorithms required!):
    1. **`component_count` & `isolated_stations`:** Loop over `OPEN` stations; whenever a station is unvisited, increment `component_count` and run the existing CORE BFS to mark its open component visited (stations not reached from `MAINT_BAY` are `isolated_stations`).
    2. **`has_backup_cycle` (guided CORE vertex-edge count):** Let `comp` be the set of `OPEN` stations reachable from `MAINT_BAY` via CORE BFS. In any connected simple undirected graph (no self-loops or duplicate edges), a cycle exists **if and only if** the number of undirected edges inside `comp` satisfies `E_comp >= V_comp` (computed in 3 lines by summing open neighbor counts within `comp`, dividing by 2, and comparing with `len(comp)`).
  - `w14_bench`: Benchmark flat edge list (`O(V·E)`) vs adjacency list (`O(V + E)`) + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - Undirected parent-tracking DFS cycle detector (`has_backup_cycle` via DFS).
  - Explicit Adjacency Matrix `O(V²)` implementation & sparse-graph benchmark comparison.
  - Single-point-of-failure lockout analysis and multi-hub multi-source BFS.
- **Contract Preservation:** All 20 `outputKeys` across all 5 steps preserved verbatim; because `FactoryGraph` is a simple undirected graph with `MAINT_BAY` open, `E_comp >= V_comp` is mathematically equivalent to undirected cycle detection on every variant.

---

### Project 09: Elevator Request Controller (`elevator-controller`) — Currently `Unfairly Heavy` → Normalized to `Balanced`

- **Flagged Issues:** Demands **three simultaneous interacting heaps** (`emerg_heap` + `up_heap` + negated-key `down_heap`) whose directional floor-partition invariant breaks whenever an `EMERGENCY` call moves `current_floor` across pending normal stops; introduces a subtle **cancel-then-re-request stale-heap bug** across `active_floors` and 3 heaps; adds prose-only Floor `BST` comparison; and uses `(shaft, floor)` tuple state-space BFS without explicit node-string formatting guidance.
- **REQUIRED CORE Path:**
  - `w04_naive`: `NaiveElevatorController` plain list with linear duplicate scan, linear cancel, and sweep-direction next-stop scan.
  - `w07_improve1`: CORE W8 hash deduplication (`active_floors` set) and `O(1)` expected direct cancellation via `by_id` hash map.
  - `w09_improve2`: **Single CORE W9 `MinHeap` (`emerg_heap`)** ordered by `(tick, req_id)` for immediate `EMERGENCY` preemption + **CORE active-normal-request map/sorted list** (using W6/W7 binary search or scanning active floors in `O(F)` where `F <= 20` floors!) to select the closest pending normal stop in the current sweep direction (`>= current_floor` when `UP`, `<= current_floor` when `DOWN`, flipping cleanly when none exist in current direction). This completely eliminates the broken emergency-jump dual-heap partition bug AND the cancel-then-re-request stale-entry bug while keeping `O(1)` expected dedup/cancel and `O(log n)` emergency dispatch!
  - `w12_graph`: CORE W12 unweighted `deque` BFS over the two-shaft transfer graph with explicit documentation of node labels and lexicographical neighbor ordering (`transfer_hops`, `transfer_path`, `reachable`).
  - `w14_bench`: Benchmark naive list vs hash-indexed single-heap controller + total floors traveled + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - Dual directional heaps (`up_heap` with `+floor` and `down_heap` with `-floor`) with explicit post-emergency re-partitioning and generation-counter lazy cancellation.
  - Floor `BST` range query `[f1, f2]` comparison.
  - Starvation-cap promotion and nearest-emergency tie-break.
- **Contract Preservation:** All 20 `outputKeys` across all 5 steps preserved verbatim (`served_reqs`, `emergency_served_first`, `total_floors_traveled`, `final_floor`, `transfer_hops`, `transfer_path`, `reachable`, `parity_ok` depend solely on deterministic dispatch order, not internal heap count!).

---

### Project 10: Welding Cell Job Queue (`welding-queue`) — Currently `Unfairly Heavy` → Normalized to `Balanced`

- **Flagged Issues:** Demands untaught **`Monotonic Stack`** (`next_hotter_monotonic`) in W7–8, W14, and demos; contains a **CRITICAL spec-vs-grader mismatch** (`welding-queue.html` specifies target index / `-1` while `projects-catalog.js` and PyQuest expect wait distance `j - i` / `0`!); stacks 6 structures in `HeapWeldingScheduler`; and omits `bst_height` convention.
- **REQUIRED CORE Path:**
  - **Immediate Bug Fix:** Align `welding-queue.html` (prose, edge cases, starter docstrings, and bonus hint box) to the exact PyQuest contract: `next_hotter_indices[i]` is the **wait distance `j - i`** to the next strictly hotter weld job (`0` if none exists).
  - `w04_naive`: `NaiveWeldingQueue` plain list FIFO (`list.pop(0)`), linear priority scan, and straightforward CORE nested-loop `next_hotter_wait` returning wait distance `j - i` (`0` if none).
  - `w07_improve1`: CORE W4 `collections.deque` (`O(1)` FIFO) + CORE W8 `by_id` hash registry for `O(1)` expected duplicate rejection and cancellation; compute `next_hotter_indices` using the CORE nested scan (passes `w07_improve1` and `w14_bench` identically!).
  - `w09_improve2`: CORE W9 single binary `MinHeap` priority scheduler (`(priority, arrival_s, job_id)`) with lazy cancel flag + CORE W11 simple `temp_bst` (`insert` unique temperatures, in-order filter for `temp_band_ids`, node-count `bst_height`).
  - `w12_graph`: CORE W12 directed `deque` BFS (`handoff_route_bfs`) from `LOAD` to `QC_OUT` skipping `offline_stages`.
  - `w14_bench`: Benchmark naive list (`pop(0)` + linear scan) vs deque + hash + binary min-heap + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - `O(n)` **Monotonic Stack** optimization for `next_hotter_indices` (fix the 10-line pattern-hint box to compute `i - prev` with default `0` and badge it clearly as Distinction/Bonus!).
  - Pruned BST range walk, bottom-up Floyd `O(n)` bulk heapify benchmark, and fixture thermal cooldown penalty.
- **Contract Preservation:** All 20 `outputKeys` across all 5 steps preserved verbatim; fixing the HTML spec resolves a guaranteed student failure on `w04_naive`, `w07_improve1`, and `w14_bench`.

---

### Project 11: Robot Arm Teach Pendant (`teach-pendant`) — Currently `Elevated` → Normalized to `Balanced`

- **Flagged Issues:** Requires untaught **auxiliary synchronized `min_stack`** coupled across `record`/`undo`/`redo`; introduces ambiguity between Two-Stack vs linked `PoseNode` undo; stacks both Energy `BST` and Top-`k` `MinHeap` in `w09_improve2`; omits `bst_height` convention and `O(1) amortized` qualifier in catalog.
- **REQUIRED CORE Path:**
  - `w04_naive`: `NaiveTeachPendant` full-list snapshot undo/redo + linear `min_energy_pose` scan + joint-angle validation `[-180, 180]`.
  - `w07_improve1`: CORE W4 Two-Stack (`undo_stack`, `redo_stack`, `O(1)` amortized `DualStackUndo`) + CORE W8 `waypoints` hash map (`O(1)` expected `FIND`). Compute `min_energy_pose` via a clean CORE scan over `undo_stack` (identical output without needing a synchronized `min_stack`!).
  - `w09_improve2`: CORE W11 Energy `BST` (`insert` recorded poses by `energy_j`, in-order filter for `energy_range_poses`, node-count `bst_height`) + CORE W7 `sorted` (or single W9 `MinHeap`) for `top_k_energy_poses`.
  - `w12_graph`: CORE W12 undirected `deque` BFS (`safe_transition_bfs`) avoiding `blocked` poses.
  - `w14_bench`: Benchmark snapshot-list undo + linear lookup vs two-stack + hash + BST + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - `O(1)` auxiliary synchronized **`min_stack`** (and `max_speed_stack`) coupled to `record`/`undo`/`redo`.
  - Singly/doubly linked `PoseNode` trail alternative (`O(1)` worst-case undo/redo).
  - Streaming size-`k` `MinHeap` for top-`k` high-energy poses and pruned BST range walk.
- **Contract Preservation:** All 20 `outputKeys` across all 5 steps preserved verbatim.

---

### Project 12: Parcel Sorting Conveyor Simulation (`parcel-conveyor`) — Currently `Balanced`

- **Flagged Issues:** Zero untaught algorithms; clean DSA CORE progression (`deque` + hash + Express `MinHeap` + Weight `BST` + Jam-Reroute BFS). Needs explicit `bst_height` node-count convention note and clear CORE-vs-Bonus framing for custom `RingBuffer`/`ChainingHashTable` drop-ins and pruned BST traversal.
- **REQUIRED CORE Path:**
  - `w04_naive`: `NaiveConveyorSim` plain list belt (`list.pop(0)`), linear barcode duplicate scan, chute capacity overflow to `RECIRC`.
  - `w07_improve1`: CORE W4 `collections.deque` belts/chutes (`O(1)` `popleft`) + CORE W8 `by_id` and `chutes` hash maps (`O(1)` expected dedup & `LOOKUP`).
  - `w09_improve2`: CORE W9 single Express `MinHeap` (`(priority, arrival_tick, parcel_id)`) + CORE W11 simple `weight_bst` (`insert` by `weight_kg`, in-order filter for `weight_band_ids`, node-count `bst_height`).
  - `w12_graph`: CORE W12 directed `deque` BFS (`route_to_chute_bfs`) from `INTAKE` to `dest_chute` skipping `jammed` junctions.
  - `w14_bench`: Benchmark `list.pop(0)` + linear scan vs `deque` + hash + heap + parity check.
- **OPTIONAL DISTINCTION / BONUS EXTENSION:**
  - Fixed-capacity custom `RingBuffer` drop-in replacing `collections.deque` and custom `ChainingHashTable` drop-in replacing `dict`.
  - Pruned BST range walk (`O(h + k)`), W6–7 sorted weight-manifest binary search benchmark, and express-starvation fairness ratio.
- **Contract Preservation:** All 22 `outputKeys` across all 5 steps preserved verbatim.

---

## 5. Post-Normalization Fairness Verification

After applying the `REQUIRED CORE` vs `OPTIONAL DISTINCTION / BONUS EXTENSION` reclassification and fixing the two spec-vs-grader defects (`bst_height` convention + P10 `next_hotter_indices`), all 12 random-draw projects converge to a fair, consistent DSA CORE envelope:

| # | Project (`slug`) | Before | Non-CORE Moved to Bonus (or Guided CORE Equivalence) | After (CORE Path) | PyQuest / Supabase Contract Impact |
|---|---|---|---|---|---|
| 01 | `robot-scheduler` | Balanced | Pruned BST, static bisect comparison, heap compaction | **Balanced** (2–3/5) | **Zero breakage** (+ `bst_height` note) |
| 02 | `gcode-editor` | **Unfairly Heavy** | 3-color DFS cycle → **CORE BFS check**; 3-case BST delete, Expression Tree, MinHeap warnings → **Bonus** | **Balanced** (3/5) | **Zero breakage** (+ `bst_height` note) |
| 03 | `sensor-indexer` | Balanced | Prose-only MinHeap, live-change `delete_before` BST delete → **Bonus** | **Balanced** (2/5) | **Zero breakage** (+ `bst_height` note) |
| 04 | `warehouse-robot` | Balanced | Prose-only live stock-decrement BST → **Bonus** | **Balanced** (2/5) | **Zero breakage** |
| 05 | `vibration-spike` | **Unfairly Heavy** | **Monotonic Deque** (incl. parallel/per-mount) → **Bonus**; CORE uses `deque` window scan | **Balanced** (3/5) | **Zero breakage** (+ `bst_height` note) |
| 06 | `parts-inventory` | **Unfairly Heavy** | **3-case BST deletion** → CORE hash-filtered BST; prefix upper-bound pruning & circular BOM cycle → **Bonus** | **Balanced** (3/5) | **Zero breakage** (+ `bst_height` note) |
| 07 | `fast-log-indexer` | **Elevated** | Dual op counters, midpoint balanced BST, pruned walk → **Bonus** | **Balanced** (3/5) | **Zero breakage** (+ `bst_height` note) |
| 08 | `factory-network` | **Elevated** | **DFS cycle detection** → **CORE BFS `E_comp >= V_comp`**; Adjacency Matrix → **Bonus** | **Balanced** (3/5) | **Zero breakage** (+ `bst_height` note) |
| 09 | `elevator-controller` | **Unfairly Heavy** | **Dual/Triple Heaps** & Floor BST → **Bonus**; CORE uses single Emergency `MinHeap` + hash/sorted sweep | **Balanced** (3/5) | **Zero breakage** |
| 10 | `welding-queue` | **Unfairly Heavy** | **Monotonic Stack** → **Bonus**; CORE uses nested scan; **FIX `-1`/index vs `0`/distance bug** | **Balanced** (3/5) | **Zero breakage** (+ bug fix & `bst_height` note) |
| 11 | `teach-pendant` | **Elevated** | **Auxiliary `min_stack`**, linked `PoseNode`, streaming top-`k` heap → **Bonus** | **Balanced** (3/5) | **Zero breakage** (+ `bst_height` note) |
| 12 | `parcel-conveyor` | Balanced | Custom `RingBuffer`/`ChainingHashTable` drop-ins, pruned BST → **Bonus** | **Balanced** (3/5) | **Zero breakage** (+ `bst_height` note) |

### Validation Gate Checklist (For Implementation Phase)

Once the companion HTML and `pyquest/packs/dsa/projects-catalog.js` edits are executed, verify zero regressions with:

1. `node tools/platform-tests/curriculum-validator.mjs` — verifies `step7-projects (dsa)`, `step7-projects-no-leak (dsa)`, `step7-projects-vault (dsa)` (`12/12` parity with `project_definitions`), `complexityTrajectory`, `outputSchema` vs `outputKeys` length parity, and `def run_step` presence.
2. `node tools/platform-tests/security-scan.mjs` — verifies deep-frozen non-writable `PQ_DSA_PROJECTS` and zero forbidden/answer/fault leaks.
3. Cross-check that every HTML spec's `REQUIRED CORE` output conventions (`bst_height` node-count across 10 projects; `next_hotter_indices` wait-distance/`0` in P10; `has_cycle` BFS check in P02; `has_backup_cycle` `E_comp >= V_comp` in P08) match `pyquest/packs/dsa/projects-catalog.js` verbatim.
