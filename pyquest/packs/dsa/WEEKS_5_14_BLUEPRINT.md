# PyQuest DSA — Weeks 5–14 Content & Engine Blueprint

> **Scope:** Concrete authoring and engineering specification for Data Structures and Algorithms (DSA) Weeks 5–14 (`status: "coming_soon"` in Step 6).  
> **Pedagogy:** Every built week follows the DSA **BUILD → WATCH → MEASURE** loop and enforces the strict **4-part weekly rule** (`CORE`, `PRACTICE`, `CHALLENGE`, `CHECKPOINT` with 3 randomized variants where every variant includes both a hidden-test implementation task and a growth-class classification check).  
> **Course boundary (zero AA overlap):** Algorithm Analysis (`aa/`) is taught in a later term and owns Dijkstra, A*, topological sort, minimum spanning trees (MST), and full dynamic programming (DP). DSA stops cleanly at:
> - **Week 5:** recursion call stack + memoization *only as a first look* (simple cache dict, not full DP state design).
> - **Week 13:** unweighted 2D robot grid BFS shortest path, with weighted paths mentioned *only as a pointer to third-year Algorithm Analysis (AA)*.
>
> **Zero-leakage rule:** All answer keys, reference implementations, hidden tests, growth-class answers, and server op budgets for Weeks 5–14 live exclusively in gitignored `pyquest/.private/dsa-private-seed.sql` and `pyquest/.private/dsa-reference-solutions.json`. Zero CP1-only modes (`Bug Hunt`, `CodeBots`, `Sensor Project`) are ever included in DSA.

---

## Shared Authoring Rules for Weeks 5–14

1. **IDs & Prerequisites:**
   - Every item ID is globally unique and prefixed `dsa-wXX-*` (e.g., `dsa-w05-build-bom`, `dsa-w12-trace-bfs`, `dsa-w13-chk-v0-c1`).
   - `prerequisites` contains **only same-course** DSA `topicId`s or `itemId`s (strict DAG, never forward-week).
   - Cross-course prerequisites from CP1 or CP2 go exclusively in `review_prerequisites` (e.g., `["cp1:dicts", "cp2:adv_funcs"]`).
2. **4-Part Minimums per Week:**
   - **CORE:** ≥ 4 items (≥ 60–75 min), combining at least one `build_structure`, one `trace_structure`, one `measure_ops` (or complexity reasoning), and one concept/prediction check.
   - **PRACTICE:** ≥ 3 items targeting edge cases (empty inputs, 1-node structures, duplicates, skewed inputs, disconnected graphs, blocked targets).
   - **CHALLENGE:** ≥ 2 items including at least one `measure_ops` **beat-the-reference** task enforced by server-side `count_ops` budgets (never wall-clock `time.time()`).
   - **CHECKPOINT (`dsa-wXX-chk`):** 3 randomized variants (`variant_index: 0, 1, 2`). Every variant contains at least:
     - (a) 1 hidden-test class/algorithm implementation (`build_structure` or `code`), and
     - (b) 1 growth-class question (`1`, `log n`, `n`, `n log n`, `n^2`, `2^n` where applicable) or structural complexity check.
3. **Engine & Visualizer Hooks:**
   - **Structure Lab (`#structure-lab`):** runs hidden tests via `get_activity_test_harness` + `grade_code_submission` and supports live **Watch My Object** inspection via `Py.traceStructure`.
   - **Trace It (`#trace-it`):** executes real student/snippet Python in Pyodide and renders real snapshots (never scripted fake animations), surfacing corrupted pointers, infinite recursion depth guards, missing tombstones, or late BFS visited marking directly in the diagram.
   - **Complexity Lab (`#complexity-lab`):** measures exact operation counts (`count_ops`) across input sizes `n`, plots the curve, enforces server op budgets, and grades the student's Big-O growth-class choice.
   - **Algorithm Arena (`#algo-arena`):** already ships interactive visual sandboxes for Weeks 4, 7, 8, and 11 (Stack/Queue Command Centre, Sorting Arena, Hash Depot, BST Sandbox).
   - **Graph Quest (`#graph-quest`):** opens in **Week 12** and expands in **Week 13** for interactive adjacency-list BFS/DFS and 2D robot occupancy-grid shortest-path exploration.

---

## Week-by-Week Specification (Weeks 5–14)

### Week 5 — Recursion: Call Stack in Trace It & Memoization (First Look)
- **Topic ID:** `dsa_w05_recursion` · **Skills:** `recursion`, `big_o`
- **Same-course prereqs:** `["dsa_w04_stacks_queues"]` · **Review prereqs:** `["cp1:functions", "cp1:dicts", "cp2:adv_funcs"]`
- **BUILD (`build_structure` / `code`):**
  - `BOMPart` / `total_mass(part)`: recursive bill-of-materials mass calculator over nested sub-assemblies.
  - `count_paths_memo(steps, cache=None)` / `fib_memo(n, memo=None)`: first look at memoization with a dictionary cache (explicitly avoiding `memo={}` mutable-default trap).
- **WATCH (`trace_structure`):**
  - `structureType: "recursion"` / `"call_stack"` via `sys.settrace`: live call-stack frames showing function name, arguments, locals, depth, `'call'` vs `'return'` events, and return values.
  - Fault visual: missing base case hits depth guard and highlights repeating frames in Trace It (`missing_base_case` misconception).
- **MEASURE (`measure_ops`):**
  - Compare naive recursive `fib_naive(n)` vs memoized `fib_memo(n)` across `n = [5, 10, 15, 20, 25]` using `count_ops`.
  - **Beat-the-reference budget:** replace O(2^n) recursive step-counter with O(n) memoized version under strict `max_ops` at `n = 25` + classify growth `n`.
- **4-Part Plan:**
  - `CORE` (4 items, ~70 min): Trace It call stack walkthrough; BUILD recursive BOM tree sum; MEASURE naive vs memoized `count_ops`; concept check on base case & stack overflow.
  - `PRACTICE` (3 items): base-case off-by-one, recursive list max on 1-element list, memo dictionary mutation/default-arg edge case.
  - `CHALLENGE` (2 items): `measure_ops` beat-the-reference memoized step count; recursive nested G-code macro expander with cycle/depth guard.
  - `CHECKPOINT` (`dsa-w05-chk`, 3 variants): each variant pairs a recursive implementation (hidden tests) + a call-stack/growth-class question.

---

### Week 6 — Searching: Linear vs Binary Search ("Sort Once, Search Many Times")
- **Topic ID:** `dsa_w06_search` · **Skills:** `binary_search`, `benchmark`
- **Same-course prereqs:** `["dsa_w01_measure", "dsa_w02_arrays"]` · **Review prereqs:** `["cp1:lists", "cp1:loops"]`
- **BUILD (`build_structure` / `code`):**
  - `SortedLogIndex`: class storing sorted `(timestamp_ms, reading)` pairs with iterative `find_exact(ts)`, `lower_bound(ts)`, and `range_query(lo_ts, hi_ts)` (plus Python `bisect` comparison).
- **WATCH (`trace_structure`):**
  - `structureType: "array"` with pointer annotations `lo`, `mid`, `hi`: watch the active search window halve every step; catch infinite-loop bugs (`lo = mid` instead of `lo = mid + 1`) live!
- **MEASURE (`measure_ops`):**
  - Compare linear search vs binary search over `n = [32, 64, 128, 256, 512, 1024]`.
  - **Break-even experiment:** measure `q` queries on unsorted data (`q * O(n)`) vs sort once + `q` binary searches (`O(n log n) + q * O(log n)`).
  - **Beat-the-reference budget:** implement O(log n) `SortedLogIndex.find_exact` beating linear scan budget at `n = 1024` + classify `log n`.
- **4-Part Plan:**
  - `CORE` (4 items, ~70 min): BUILD iterative binary search; WATCH `lo`/`mid`/`hi` trace; MEASURE linear vs binary `count_ops`; concept on `unsorted_bsearch` prerequisite & break-even query count.
  - `PRACTICE` (3 items): empty array, target below min / above max, duplicate timestamps (`bisect_left` vs `bisect_right`).
  - `CHALLENGE` (2 items): `measure_ops` beat-the-reference multi-query sorted timestamp index; peak/threshold boundary finder on monotonic calibration curve.
  - `CHECKPOINT` (`dsa-w06-chk`, 3 variants): each variant pairs an iterative binary search / `lower_bound` hidden-test task + a growth-class question (`log n` vs `n` vs `n log n`).

---

### Week 7 — Sorting: Insertion Sort & Merge Sort, Operation Counts Compared
- **Topic ID:** `dsa_w07_sort` · **Skills:** `sorting`, `benchmark`
- **Same-course prereqs:** `["dsa_w05_recursion", "dsa_w06_search"]` · **Review prereqs:** `["cp1:lists", "cp2:decomposition"]`
- **BUILD (`build_structure` / `code`):**
  - `insertion_sort(items)` (in-place shifts) and `merge(left, right)` + `merge_sort(items)` (stable divide-and-conquer).
  - Tie-in to **Algorithm Arena → Sorting Arena** (already live in `#algo-arena`) for interactive head-to-head races on Random, Nearly Sorted, Reversed, and Few Unique datasets.
- **WATCH (`trace_structure`):**
  - `structureType: "array"` + `"recursion"`: step through insertion shifts on a nearly-sorted calibration table vs merge-sort split/merge call frames.
- **MEASURE (`measure_ops`):**
  - Compare `insertion_sort` vs `merge_sort` on reversed arrays (`n = [20, 40, 80, 160]`) AND on nearly-sorted arrays to observe O(n²) vs O(n log n) vs O(n) best-case behavior.
  - **Beat-the-reference budget:** replace O(n²) insertion sort with O(n log n) merge sort on reversed telemetry batches under strict `max_ops` + classify `n log n`.
- **4-Part Plan:**
  - `CORE` (4 items, ~75 min): BUILD `insertion_sort`; BUILD `merge` & `merge_sort`; WATCH sorting trace / Sorting Arena drill; MEASURE reversed vs nearly-sorted `count_ops`.
  - `PRACTICE` (3 items): empty & 1-item lists, duplicate keys & stability verification (`(priority, seq_id)`), tracing one merge pass.
  - `CHALLENGE` (2 items): `measure_ops` beat-the-reference `merge_sort` on reversed input; hybrid threshold sort (insertion sort for small subarrays inside merge sort, connecting to Python Timsort).
  - `CHECKPOINT` (`dsa-w07-chk`, 3 variants): each variant pairs a hidden-test sort/merge function + a growth-class question (worst/best case of insertion vs merge sort).

---

### Week 8 — Hash Tables: Chaining & Linear Probing
- **Topic ID:** `dsa_w08_hashing` · **Skills:** `hashing`, `benchmark`
- **Same-course prereqs:** `["dsa_w02_arrays", "dsa_w03_linked"]` · **Review prereqs:** `["cp1:dicts", "cp2:dict_pipeline"]`
- **BUILD (`build_structure`):**
  - `ChainedHashMap(capacity=8)`: bucket list of `(key, value)` pairs with `put`, `get`, `delete`, `__len__`, and rehash at load factor `alpha > 0.75`.
  - `LinearProbeMap(capacity=11)`: open-addressed table with explicit `_TOMBSTONE` sentinel so deletions never break probe chains.
  - Tie-in to **Algorithm Arena → Hash Depot** (already live in `#algo-arena`).
- **WATCH (`trace_structure`):**
  - `structureType: "hash_table"`: renders bucket arrays + chains OR open-addressed slots with `key % m` home-slot badges, probe jumps, load factor `alpha`, and `DEL` tombstone markers. Deleting by setting `None` immediately shows a subsequent `get()` stopping early and missing a live key (`tombstone_delete` misconception)!
- **MEASURE (`measure_ops`):**
  - Compare lookup ops at load factor `0.3` vs `0.9` (without resizing) and compare `ChainedHashMap` vs linear list scan across `n = [25, 50, 100, 200, 400]`.
  - **Beat-the-reference budget:** index part serial numbers with O(1) average lookup beating linear scan under strict `max_ops` + classify `1` (average lookup) / `n` (batch of `n` lookups).
- **4-Part Plan:**
  - `CORE` (4 items, ~75 min): BUILD `ChainedHashMap`; BUILD `LinearProbeMap` with tombstones; WATCH collision & tombstone probe trace; MEASURE load-factor impact with `count_ops`.
  - `PRACTICE` (3 items): updating an existing key without duplicating, deleting missing key, probing wrap-around at end of table + tombstone slot reuse on insert.
  - `CHALLENGE` (2 items): `measure_ops` beat-the-reference sensor serial lookup with dynamic rehash; clustering analysis on bad vs good hash function.
  - `CHECKPOINT` (`dsa-w08-chk`, 3 variants): each variant pairs a hidden-test hash map method + a growth-class / load-factor complexity question.

---

### Week 9 — Heap & Priority Queue: Binary Heap & Welding Task Scheduler
- **Topic ID:** `dsa_w09_heaps` · **Skills:** `heap_pq`, `benchmark`
- **Same-course prereqs:** `["dsa_w02_arrays", "dsa_w07_sort"]` · **Review prereqs:** `["cp1:lists", "cp2:contracts"]`
- **BUILD (`build_structure`):**
  - `MinHeap`: array-backed binary min-heap (`push`, `pop`, `peek`, `__len__`, `_sift_up`, `_sift_down`) using `parent = (i - 1) // 2`, `left = 2*i + 1`, `right = 2*i + 2`.
  - `WeldingScheduler`: priority queue scheduling welding cell jobs by `(priority, arrival_seq, job_id)` (aligning with `Week_05_P4_WeldingTaskScheduler.ipynb`!).
- **WATCH (`trace_structure`):**
  - `structureType: "heap"`: dual synchronized SVG view showing BOTH the backing array indices `[0..k-1]` AND the binary tree levels, animating real swaps during `_sift_up` and `_sift_down`!
- **MEASURE (`measure_ops`):**
  - Compare repeated `sorted()` re-sorting on every incoming job vs `MinHeap` / `heapq` push+pop across `n = [20, 40, 80, 160, 320]`.
  - **Beat-the-reference budget:** top-`k` vibration alerts / priority dispatch beating repeated O(n log n) full sort under strict `max_ops` + classify `n log n` / `log n` per push.
- **4-Part Plan:**
  - `CORE` (4 items, ~75 min): BUILD `MinHeap` (`push`/`peek`/`_sift_up`); BUILD `MinHeap.pop` (`_sift_down`); WATCH dual array+tree heap trace; MEASURE heap vs repeated sort `count_ops`.
  - `PRACTICE` (3 items): pop/peek on empty heap, tie-breaking by FIFO arrival order, 1-child vs 2-child `_sift_down` edge case.
  - `CHALLENGE` (2 items): `measure_ops` beat-the-reference `WeldingScheduler` stream; O(n) bottom-up `heapify` builder vs O(n log n) repeated pushes.
  - `CHECKPOINT` (`dsa-w09-chk`, 3 variants): each variant pairs a hidden-test heap/scheduler implementation + a growth-class question (`push`/`pop` O(log n), `peek` O(1)).

---

### Week 10 — Trees & Traversals
- **Topic ID:** `dsa_w10_trees` · **Skills:** `trees`, `recursion`
- **Same-course prereqs:** `["dsa_w04_stacks_queues", "dsa_w05_recursion"]` · **Review prereqs:** `["cp1:lists", "cp2:decomposition"]`
- **BUILD (`build_structure`):**
  - `TreeNode(value, left=None, right=None)` + traversal helpers (`preorder`, `inorder`, `postorder`, `level_order` using `collections.deque`), plus `tree_height(root)` and `count_nodes(root)`.
- **WATCH (`trace_structure`):**
  - `structureType: "tree"`: SVG binary tree layout traversing real `.left` / `.right` pointers (with visited `id(node)` cycle guard) and highlighting the live visit order + queue/stack frontier during pre/in/post/level-order traversals!
- **MEASURE (`measure_ops`):**
  - Verify every full traversal visits each node once (`O(n)` ops regardless of shape) across `n = [15, 31, 63, 127, 255]`.
- **4-Part Plan:**
  - `CORE` (4 items, ~70 min): BUILD `TreeNode` + `height`/`count_nodes`; BUILD DFS traversals (`preorder`, `inorder`, `postorder`); BUILD BFS `level_order` with `deque`; WATCH traversal order trace.
  - `PRACTICE` (3 items): empty tree (`None` root), single-node tree height convention (`0` vs `-1` clearly specified), matching traversal orders to real tasks (post-order for bottom-up mass/cleanup, level-order for layer inspection).
  - `CHALLENGE` (2 items): `measure_ops` O(n) single-pass diameter/balanced check (beating naive O(n²) repeated `height()` calls!); robot subsystem expression-tree evaluator.
  - `CHECKPOINT` (`dsa-w10-chk`, 3 variants): each variant pairs a hidden-test tree traversal/aggregation task + a growth-class question (`n` nodes visited).

---

### Week 11 — Binary Search Trees: Insert, Search, Delete & Shape Sensitivity
- **Topic ID:** `dsa_w11_bst` · **Skills:** `bst`, `benchmark`
- **Same-course prereqs:** `["dsa_w10_trees"]` · **Review prereqs:** `["cp2:contracts"]`
- **BUILD (`build_structure`):**
  - `BST`: `insert(key)`, `contains(key)`, `min_key()`, `inorder()`, and `delete(key)` (0-child leaf, 1-child splice, 2-child inorder-successor replacement).
  - Tie-in to **Algorithm Arena → BST Sandbox** (already live in `#algo-arena`) comparing Balanced insertion order vs Sorted (degenerate chain!) order.
- **WATCH (`trace_structure`):**
  - `structureType: "bst"`: real SVG BST rendering `.root` → `.left`/`.right`, showing tree height, search path comparisons, and immediately revealing a degenerate skewed chain when keys are inserted sorted (`skewed_bst` misconception)!
- **MEASURE (`measure_ops`):**
  - Measure `contains()` ops on a balanced BST vs a sorted-input degenerate BST across `n = [15, 31, 63, 127, 255]` (`O(log n)` vs `O(n)`).
  - **Beat-the-reference budget:** build a balanced BST from a sorted array (`from_sorted_list` midpoint split) so lookups stay under O(log n) op budget + classify `log n` vs `n` worst case.
- **4-Part Plan:**
  - `CORE` (4 items, ~75 min): BUILD `BST` (`insert`, `contains`, `inorder`); BUILD `BST.delete` (leaf, 1-child, 2-child); WATCH balanced vs degenerate insertion trace; MEASURE height & search ops in Complexity Lab.
  - `PRACTICE` (3 items): duplicate key policy, deleting root node with 2 children, validating BST invariant (global `(lo, hi)` bounds trap, not just immediate child check!).
  - `CHALLENGE` (2 items): `measure_ops` beat-the-reference balanced midpoint BST construction for O(log n) lookups; `range_search(lo, hi)` pruning subtrees cleanly.
  - `CHECKPOINT` (`dsa-w11-chk`, 3 variants): each variant pairs a hidden-test BST operation (`insert`/`contains`/`delete`/`is_valid_bst`) + a balanced vs skewed growth-class question.

---

### Week 12 — Graphs: Adjacency List vs Matrix, BFS & DFS (**Graph Quest Opens!**)
- **Topic ID:** `dsa_w12_graphs` · **Skills:** `graphs`, `stack_queue`
- **Same-course prereqs:** `["dsa_w04_stacks_queues", "dsa_w08_hashing", "dsa_w10_trees"]` · **Review prereqs:** `["cp1:dicts", "cp2:dict_pipeline"]`
- **Graph Quest (`#graph-quest`) Unlock:**
  - Replaces the `#graph-quest` coming-soon placeholder with an interactive Graph Quest workbench: toggle adjacency list vs adjacency matrix, step through BFS (FIFO `deque` frontier) vs DFS (LIFO stack / recursion), inspect `visited` set updates, and explore connected factory sensor/relay networks.
- **BUILD (`build_structure`):**
  - `Graph`: adjacency-list graph (`add_edge(u, v, directed=False)`, `neighbors(u)`, `bfs_order(start)`, `dfs_order(start)`, `connected_components()`).
- **WATCH (`trace_structure`):**
  - `structureType: "graph"`: SVG node-edge layout reading student's real adjacency dict, highlighting `visited` set and active `queue`/`stack` frontier. Marking a node visited on pop instead of enqueue immediately visualizes duplicate queue flooding (`bfs_visited_late` misconception)!
- **MEASURE (`measure_ops`):**
  - Compare adjacency list `O(V + E)` vs adjacency matrix `O(V²)` neighbor scans on sparse factory relay graphs (`E ≈ 2V`).
  - **Beat-the-reference budget:** sparse-graph BFS reachability using adjacency list + `set` visited + `deque` beating O(V²) matrix scan / O(V) `visited` list scan + classify `n` (linear in `V + E`).
- **4-Part Plan:**
  - `CORE` (4 items, ~75 min): BUILD `Graph` adjacency list + `bfs_order`; BUILD `dfs_order` & `connected_components`; WATCH BFS vs DFS frontier in Trace It / Graph Quest; MEASURE sparse list vs matrix `count_ops`.
  - `PRACTICE` (3 items): cyclic graph termination, isolated vertices / disconnected components, `bfs_visited_late` duplicate-queue bug diagnosis.
  - `CHALLENGE` (2 items): `measure_ops` beat-the-reference sparse sensor network reachability; unweighted hop-distance map (`shortest_hops(start)`).
  - `CHECKPOINT` (`dsa-w12-chk`, 3 variants): each variant pairs a hidden-test graph BFS/DFS/component function + a complexity question (`O(V + E)` vs `O(V^2)`).

---

### Week 13 — Grid Paths for a Robot: BFS Shortest Path (+ Pointer to AA)
- **Topic ID:** `dsa_w13_grid_bfs` · **Skills:** `grid_bfs`, `graphs`
- **Same-course prereqs:** `["dsa_w12_graphs"]` · **Review prereqs:** `["cp1:lists", "cp1:loops"]`
- **Course Boundary Note:** Strictly **unweighted 4-neighbor BFS shortest path** on 2D occupancy grids (`0` = free, `1` = obstacle). Weighted terrain costs (Dijkstra, A*) are **not** taught or assessed here — students receive a single clean forward pointer: *"Need weighted terrain costs or heuristics? You will build Dijkstra and A\* in third-year Algorithm Analysis (AA)."*
- **Graph Quest (`#graph-quest`) Expansion:**
  - Adds a 2D Occupancy Grid mode where students draw walls, place Start/Goal, and watch their own Python BFS expand wave-by-wave and reconstruct the minimum-step path via parent pointers.
- **BUILD (`build_structure`):**
  - `shortest_grid_path(grid, start, goal)`: 4-neighbor BFS with bounds check, obstacle check, immediate `visited.add(nxt)` on enqueue, and `parent` dict path reconstruction returning `[(r, c), ...]` or `None`.
- **WATCH (`trace_structure`):**
  - `structureType: "grid_bfs"` (or `"graph"` grid mode): 2D grid SVG showing wave distance rings, queue frontier, parent arrows, and final reconstructed robot path.
- **MEASURE (`measure_ops`):**
  - Measure grid BFS ops across grid sizes `R x C` (`[6x6, 10x10, 14x14, 18x18]`), showing ops scale linearly with cell count `N = R * C` when marking visited on enqueue, vs blowing up when marking visited on pop!
  - **Beat-the-reference budget:** `shortest_grid_path` using `deque` + `set` visited marked on enqueue beating `list.pop(0)` + list visited under strict `max_ops` + classify `n` (linear in grid cells).
- **4-Part Plan:**
  - `CORE` (4 items, ~75 min): BUILD 4-neighbor generator & bounds/obstacle check; BUILD `shortest_grid_path` with parent pointers; WATCH BFS wave expansion in Trace It / Graph Quest; concept check on why BFS guarantees fewest steps on unweighted grids (and why weighted paths belong to AA).
  - `PRACTICE` (3 items): `start == goal`, unreachable/walled-off goal returning `None`, obstacle at start/goal boundary.
  - `CHALLENGE` (2 items): `measure_ops` beat-the-reference large occupancy-grid BFS; multi-source charging-station distance map (enqueue all stations at distance 0).
  - `CHECKPOINT` (`dsa-w13-chk`, 3 variants): each variant pairs a hidden-test grid BFS task + a growth-class question (`O(R * C)` cells, `O(1)` `deque` queue ops).

---

### Week 14 — Capstone Project: Fast Log Indexer or Expanded Week 5 Mechatronics Projects
- **Topic ID:** `dsa_w14_capstone` · **Skills:** `stack_queue`, `ring_buffer`, `heap_pq`, `benchmark`
- **Same-course prereqs:** `["dsa_w04_stacks_queues", "dsa_w09_heaps", "dsa_w13_grid_bfs"]` · **Review prereqs:** `["cp2:decomposition", "cp2:assert_test"]`
- **Project Tracks (aligned directly with `spring/dsa/web/` notebooks + Fast Log Indexer):**
  1. **Track A — Fast Log Indexer:** Combine a hash index (`dict`/`set` by sensor ID), sorted timestamp array (`bisect` range queries), and top-`k` anomaly heap (`heapq`), proving speedup against naive linear scans with `count_ops` and `time.perf_counter()`.
  2. **Track B — Expanded Week 5 Mechatronics Projects (from `spring/dsa/web/`):**
     - `Week_05_P1_GCodeValidator.ipynb` → CNC G-Code Validator (stack + error line diagnostics + benchmark)
     - `Week_05_P2_VibrationSpikeDetector.ipynb` → Vibration Spike Detector (ring buffer + monotonic deque sliding-window max vs O(n·W) brute force)
     - `Week_05_P3_RoboticArmUndoRedo.ipynb` → Robotic Arm Undo/Redo (dual stacks / linked trail + checkpoint snapshots)
     - `Week_05_P4_WeldingTaskScheduler.ipynb` → Welding Task Scheduler (min-heap priority queue + FIFO tie-breaking + cooldown queue)
- **BUILD (`build_structure`):**
  - `FastLogIndexer`: `ingest(record)`, `by_sensor(sensor_id)` (O(1) dict lookup), `in_window(t_lo, t_hi)` (O(log n + k) binary search), `top_k_spikes(k)` (O(n log k) heap).
- **WATCH (`trace_structure`):**
  - Composite structure inspector showing index buckets / sorted window / heap top-k side by side on a sample mechatronics log stream.
- **MEASURE (`measure_ops`):**
  - **Capstone Beat-the-Reference:** prove `FastLogIndexer` beats a naive linear-list log scanner across `n = [50, 100, 200, 400]` under a strict server `max_ops` budget + justify complexity choices.
- **4-Part Plan:**
  - `CORE` (4 items, ~80 min): DS selection matrix (matching access patterns to structures); BUILD `FastLogIndexer` core index; MEASURE indexed vs brute-force `count_ops`; capstone benchmark verification checklist.
  - `PRACTICE` (3 items): empty log queries, unknown sensor ID, `k > len(logs)` in `top_k_spikes`.
  - `CHALLENGE` (2 items): `measure_ops` beat-the-reference combined query workload; sliding-window monotonic deque vibration spike detector (O(n) beating O(n·W)).
  - `CHECKPOINT` (`dsa-w14-chk`, 3 variants): each variant pairs a hidden-test multi-DS integration method + a trade-off / growth-class selection question.

---

## Engine & Private Vault Checklist for Future Weeks 5–14 PRs

| Milestone | Engine Additions Needed | Private Vault Additions (`pyquest/.private/`) |
| :--- | :--- | :--- |
| **Weeks 5–7** | Extend `PQDsaLabs` Trace It SVG for `call_stack` frame cards & `binary_search` (`lo`/`mid`/`hi`) markers | `dsa-w05-*` .. `dsa-w07-*` answer keys, hidden tests, op budgets, reference solutions |
| **Weeks 8–11** | Extend Trace It SVG for `hash_table` (buckets + tombstones), dual `heap` (array + tree), and `tree`/`bst` SVG layout | `dsa-w08-*` .. `dsa-w11-*` answer keys, hidden tests, op budgets, reference solutions |
| **Weeks 12–14** | Replace `#graph-quest` coming-soon placeholder with interactive Graph & 2D Occupancy Grid BFS/DFS workbench | `dsa-w12-*` .. `dsa-w14-*` answer keys, hidden tests, op budgets, reference solutions |

Every future PR populating Weeks 5–14 must pass:
1. `node tools/platform-tests/curriculum-validator.mjs` (0 errors, strict 4-part rule on every built week)
2. `node tools/platform-tests/security-scan.mjs` (0 public leaks, zero edits to `fall/cp1/` or `aa/`)
3. `node tools/platform-tests/verify-pack-solutions.mjs --course dsa` (100% positive reference pass + 100% negative naive-solution/budget failure)
4. Throwaway PG16 double-apply check of `pyquest/.private/platform-migration.sql` with exact `get_vault_status('dsa')` parity.
