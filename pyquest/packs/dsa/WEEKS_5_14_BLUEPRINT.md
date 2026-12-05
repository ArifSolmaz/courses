# PyQuest DSA — Weeks 1–14 Shipped Campaign & Grader Contract Manifest

> **Status:** All 14 weeks (`W01`–`W14`), the 8-item ungraded CP1+CP2 Diagnostic (`dsa-diag-warmup`), all 4 Algorithm Arena sandboxes (`#algo-arena`), live Graph Quest (`#graph-quest`), and 12 term projects (`#projects`) are **live (`status: "ready"`)**.
> **Pack Split (`pyquest/packs/registry.js`):** `bank-w01-w04.js` -> `bank-w05-w09.js` -> `bank-w10-w14.js` -> `algo-arena.js` -> `projects-catalog.js` -> `manifest.js` (loaded lazily only after access verification; zero eager script tags in `pyquest/dsa/index.html`).
> **Pedagogy & Budget:** Every week follows the **BUILD -> WATCH -> MEASURE** loop and enforces the strict **4-part rule** (`CORE`, `PRACTICE`, `CHALLENGE`, `CHECKPOINT` with 3 randomized variants `v0`/`v1`/`v2` testing only CORE skills). CORE targets **45–50 min** in W1–W13 and **35 min** in W14 (respecting 2 h live presentations) to fit cleanly inside the 1-hour in-class PyQuest block.
> **Course Boundary (Zero AA Overlap):** DSA stops cleanly at intuitive empirical Big-O (no formal `(c, n0)` proofs or Master theorem), first-look `dict` memoization in W5 (no DP tables/Bellman equations), and unweighted 4-neighbor occupancy-grid BFS in W13 (Dijkstra, A*, topological sort, MST, Grid DP, and NP-completeness belong to Year 3 Algorithm Analysis `aa/`).
> **Zero-Leakage Public Contract:** This file lists ONLY public item IDs, structural types, and server RPC grader modes so instructors can maintain out-of-repo private seed files (`pyquest/.private/dsa-private-seed.sql`, `pyquest/.private/dsa-reference-solutions.json`, `pyquest/.private/platform-migration.sql`). Zero answers, reference code, or hidden test criteria appear anywhere in this repository.

---

## Summary by Week (W01–W14)

| Week | Topic ID | Midterm | Status | CORE (items / min) | PRACTICE | CHALLENGE | CHECKPOINT (variants / sub-items) | Coach Topics |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **W01** | `dsa_w01_measure` | Yes | `ready` | 3 / 45m | 3 | 2 | 3v (9 sub) | big_o, benchmark |
| **W02** | `dsa_w02_arrays` | Yes | `ready` | 4 / 50m | 4 | 2 | 3v (9 sub) | dynamic_array, classes_primer, benchmark |
| **W03** | `dsa_w03_linked` | Yes | `ready` | 4 / 50m | 3 | 2 | 3v (9 sub) | linked_list, classes_primer |
| **W04** | `dsa_w04_stacks_queues` | Yes | `ready` | 4 / 50m | 3 | 2 | 3v (9 sub) | stack_queue, ring_buffer, big_o |
| **W05** | `dsa_w05_recursion` | Yes | `ready` | 3 / 45m | 3 | 2 | 3v (9 sub) | recursion, big_o, stack_queue |
| **W06** | `dsa_w06_search` | Yes | `ready` | 3 / 45m | 3 | 2 | 3v (9 sub) | binary_search, benchmark, big_o |
| **W07** | `dsa_w07_sort` | Yes | `ready` | 3 / 50m | 3 | 2 | 3v (9 sub) | sorting, benchmark, recursion |
| **W08** | `dsa_w08_hashing` | No | `ready` | 4 / 50m | 3 | 2 | 3v (9 sub) | hashing, benchmark, classes_primer |
| **W09** | `dsa_w09_heaps` | No | `ready` | 4 / 50m | 3 | 2 | 3v (9 sub) | heap_pq, benchmark, dynamic_array |
| **W10** | `dsa_w10_trees` | No | `ready` | 4 / 50m | 3 | 2 | 3v (9 sub) | trees, stack_queue, big_o |
| **W11** | `dsa_w11_bst` | No | `ready` | 4 / 50m | 3 | 2 | 3v (9 sub) | bst, trees, benchmark |
| **W12** | `dsa_w12_graphs` | No | `ready` | 4 / 50m | 3 | 2 | 3v (9 sub) | graphs, stack_queue, big_o |
| **W13** | `dsa_w13_grid_bfs` | No | `ready` | 3 / 45m | 3 | 2 | 3v (9 sub) | grid_bfs, graphs, stack_queue |
| **W14** | `dsa_w14_capstone` | No | `ready` | 3 / 35m | 3 | 2 | 3v (9 sub) | capstone, benchmark, big_o |

- **Ungraded Diagnostic (`dsa-diag-warmup`):** 8 items (`dsa-diag-01` .. `dsa-diag-08`, `counts_toward_grade: false`).
- **Campaign Items (W01–W14):** **135** top-level items + **126** checkpoint sub-items = **261** unique `dsa-*` campaign IDs (**269** total incl. diagnostic).
- **Server Grader RPC Totals (Campaign W01–W14):** `grade_quiz_answer`: **116** · `grade_code_submission`: **131** · `submit_checkpoint_attempt`: **14** (plus 8 diagnostic quiz items).
- **Coach Topics:** 17 topics (`big_o`, `benchmark`, `classes_primer`, `dynamic_array`, `linked_list`, `stack_queue`, `ring_buffer`, `recursion`, `binary_search`, `sorting`, `hashing`, `heap_pq`, `trees`, `bst`, `graphs`, `grid_bfs`, `capstone`).
- **Term Projects (`PQ_DSA_PROJECTS`):** 12 projects × 5 milestones (`w04_naive`, `w07_improve1`, `w09_improve2`, `w12_graph`, `w14_bench`) = 60 project steps.

---

## Complete Item ID & Grader Contract Manifest (W01–W14)

### Week 1 — Measuring Cost: Linear Scan, Growth & Python Sets (`dsa_w01_measure`)
- **Skills:** `big_o`, `benchmark` · **Prereqs:** None · **CORE Budget:** 45 min · **Midterm:** Yes

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w01-onboard` | `code` | `function` | 10 | `grade_code_submission` |
| CORE | `dsa-w01-trace-scan` | `trace_structure` | `array` | 15 | `grade_quiz_answer` |
| CORE | `dsa-w01-measure-list-vs-set` | `measure_ops` | `measure_ops` | 20 | `grade_code_submission` |
| PRACTICE | `dsa-w01-prac-set-basics` | `code` | `function` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w01-prac-growth-classes` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w01-prac-measurement-tools` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w01-chal-beat-duplicates` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w01-chal-measure-nested` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHECKPOINT | `dsa-w01-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w01-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w01-chk-v0-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w01-chk-v0-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w01-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w01-chk-v1-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w01-chk-v1-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w01-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w01-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w01-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

### Week 2 — Arrays & Built-In Costs: DynamicArray, append vs insert(0) (`dsa_w02_arrays`)
- **Skills:** `classes_primer`, `dynamic_array`, `benchmark` · **Prereqs:** `dsa_w01_measure` · **CORE Budget:** 50 min · **Midterm:** Yes

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w02-classes-1` | `build_structure` | `array` | 10 | `grade_code_submission` |
| CORE | `dsa-w02-build-dynarray` | `build_structure` | `dynamic_array` | 15 | `grade_code_submission` |
| CORE | `dsa-w02-trace-dynarray` | `trace_structure` | `dynamic_array` | 10 | `grade_quiz_answer` |
| CORE | `dsa-w02-measure-append-vs-insert0` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w02-classes-2` | `build_structure` | `array` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w02-prac-dynarray-pop` | `build_structure` | `dynamic_array` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w02-concept-amortized` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w02-prac-trace-bounds` | `trace_structure` | `dynamic_array` | 10 | `grade_code_submission` |
| CHALLENGE | `dsa-w02-chal-beat-plus1` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w02-chal-insert-at` | `build_structure` | `dynamic_array` | 20 | `grade_code_submission` |
| CHECKPOINT | `dsa-w02-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w02-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w02-chk-v0-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w02-chk-v0-c1` | `build_structure` | `dynamic_array` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w02-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w02-chk-v1-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w02-chk-v1-c1` | `build_structure` | `array` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w02-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w02-chk-v2-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w02-chk-v2-c1` | `build_structure` | `dynamic_array` | — | `grade_code_submission` |

### Week 3 — Linked Lists: Node Class, Insert/Delete & Robot Undo Trail (`dsa_w03_linked`)
- **Skills:** `linked_list`, `classes_primer` · **Prereqs:** `dsa_w02_arrays` · **CORE Budget:** 50 min · **Midterm:** Yes

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w03-build-linked-list` | `build_structure` | `linked_list` | 15 | `grade_code_submission` |
| CORE | `dsa-w03-trace-pointers` | `trace_structure` | `linked_list` | 10 | `grade_code_submission` |
| CORE | `dsa-w03-build-robot-trail` | `build_structure` | `linked_list` | 15 | `grade_code_submission` |
| CORE | `dsa-w03-predict-lost-pointer` | `predict` | `quiz` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w03-prac-edge-delete` | `build_structure` | `linked_list` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w03-prac-insert-after` | `build_structure` | `linked_list` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w03-prac-trace-delete-head` | `trace_structure` | `linked_list` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w03-chal-beat-prepend` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w03-chal-reverse-inplace` | `build_structure` | `linked_list` | 20 | `grade_code_submission` |
| CHECKPOINT | `dsa-w03-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w03-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w03-chk-v0-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w03-chk-v0-c1` | `build_structure` | `linked_list` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w03-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w03-chk-v1-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w03-chk-v1-c1` | `build_structure` | `linked_list` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w03-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w03-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w03-chk-v2-c1` | `build_structure` | `linked_list` | — | `grade_code_submission` |

### Week 4 — Stacks, Queues & Deques: RingBuffer & G-Code Checker (`dsa_w04_stacks_queues`)
- **Skills:** `stack_queue`, `ring_buffer` · **Prereqs:** `dsa_w03_linked` · **CORE Budget:** 50 min · **Midterm:** Yes

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w04-build-stack-gcode` | `build_structure` | `stack` | 15 | `grade_code_submission` |
| CORE | `dsa-w04-build-ringbuffer` | `build_structure` | `ring_buffer` | 15 | `grade_code_submission` |
| CORE | `dsa-w04-trace-ringbuffer` | `trace_structure` | `ring_buffer` | 10 | `grade_quiz_answer` |
| CORE | `dsa-w04-concept-pop0-trap` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w04-prac-gcode-edges` | `predict` | `quiz` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w04-prac-ring-edges` | `trace_structure` | `ring_buffer` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w04-prac-deque-queue` | `build_structure` | `queue` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w04-chal-beat-pop0` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w04-chal-arm-undo-redo` | `build_structure` | `stack` | 20 | `grade_code_submission` |
| CHECKPOINT | `dsa-w04-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w04-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w04-chk-v0-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w04-chk-v0-c1` | `build_structure` | `stack` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w04-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w04-chk-v1-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w04-chk-v1-c1` | `build_structure` | `ring_buffer` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w04-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w04-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w04-chk-v2-c1` | `build_structure` | `queue` | — | `grade_code_submission` |

### Week 5 — Recursion: Call Stack in Trace It & Memoization (First Look) (`dsa_w05_recursion`)
- **Skills:** `recursion`, `big_o` · **Prereqs:** `dsa_w04_stacks_queues` · **CORE Budget:** 45 min · **Midterm:** Yes

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w05-trace-callstack` | `trace_structure` | `call_stack` | 15 | `grade_quiz_answer` |
| CORE | `dsa-w05-code-bom-mass` | `code` | `function` | 15 | `grade_code_submission` |
| CORE | `dsa-w05-measure-fib-memo` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w05-prac-factorial` | `code` | `function` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w05-prac-trace-basecase` | `trace_structure` | `call_stack` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w05-prac-concept-memo-trap` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w05-chal-beat-steps` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w05-chal-bom-deepest` | `code` | `function` | 15 | `grade_code_submission` |
| CHECKPOINT | `dsa-w05-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w05-chk-v0-q1` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w05-chk-v0-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w05-chk-v0-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w05-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w05-chk-v1-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w05-chk-v1-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w05-chk-v2-q1` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w05-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w05-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

### Week 6 — Searching: Linear vs Binary (Sort Once, Search Many) (`dsa_w06_search`)
- **Skills:** `binary_search`, `benchmark` · **Prereqs:** `dsa_w01_measure`, `dsa_w02_arrays` · **CORE Budget:** 45 min · **Midterm:** Yes

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w06-code-binary-search` | `code` | `function` | 15 | `grade_code_submission` |
| CORE | `dsa-w06-trace-bsearch` | `trace_structure` | `array` | 15 | `grade_quiz_answer` |
| CORE | `dsa-w06-measure-linear-vs-binary` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w06-prac-telemetry-index` | `build_structure` | `array` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w06-prac-trace-inf-loop` | `trace_structure` | `array` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w06-prac-sort-once-tradeoff` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w06-chal-beat-window` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w06-chal-threshold-bound` | `code` | `function` | 15 | `grade_code_submission` |
| CHECKPOINT | `dsa-w06-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w06-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w06-chk-v0-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w06-chk-v0-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w06-chk-v1-q1` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w06-chk-v1-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w06-chk-v1-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w06-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w06-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w06-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

### Week 7 — Sorting: Insertion & Merge Sort Operation Counts (`dsa_w07_sort`)
- **Skills:** `sorting`, `benchmark` · **Prereqs:** `dsa_w05_recursion`, `dsa_w06_search` · **CORE Budget:** 50 min · **Midterm:** Yes

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w07-code-insertion-sort` | `code` | `function` | 15 | `grade_code_submission` |
| CORE | `dsa-w07-code-merge-sort` | `code` | `function` | 20 | `grade_code_submission` |
| CORE | `dsa-w07-measure-ins-vs-merge` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w07-prac-trace-insertion` | `trace_structure` | `array` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w07-prac-stability` | `code` | `function` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w07-prac-concept-sort-choice` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w07-chal-beat-reversed` | `measure_ops` | `measure_ops` | 20 | `grade_code_submission` |
| CHALLENGE | `dsa-w07-chal-hybrid-sort` | `code` | `function` | 15 | `grade_code_submission` |
| CHECKPOINT | `dsa-w07-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w07-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w07-chk-v0-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w07-chk-v0-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w07-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w07-chk-v1-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w07-chk-v1-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w07-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w07-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w07-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

### Week 8 — Hash Tables: Chaining & Linear Probing (`dsa_w08_hashing`)
- **Skills:** `hashing`, `benchmark` · **Prereqs:** `dsa_w02_arrays`, `dsa_w03_linked` · **CORE Budget:** 50 min · **Midterm:** No

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w08-code-stable-hash` | `code` | `function` | 10 | `grade_code_submission` |
| CORE | `dsa-w08-build-chaining` | `build_structure` | `hash_table` | 15 | `grade_code_submission` |
| CORE | `dsa-w08-trace-tombstone` | `trace_structure` | `hash_table` | 10 | `grade_quiz_answer` |
| CORE | `dsa-w08-measure-list-vs-hash` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w08-prac-linear-probing` | `build_structure` | `hash_table` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w08-prac-trace-fix-tombstone` | `trace_structure` | `hash_table` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w08-prac-concept-loadfactor` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w08-chal-beat-collision` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w08-chal-chaining-rehash` | `build_structure` | `hash_table` | 20 | `grade_code_submission` |
| CHECKPOINT | `dsa-w08-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w08-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w08-chk-v0-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w08-chk-v0-c1` | `build_structure` | `hash_table` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w08-chk-v1-q1` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w08-chk-v1-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w08-chk-v1-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w08-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w08-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w08-chk-v2-c1` | `build_structure` | `hash_table` | — | `grade_code_submission` |

### Week 9 — Heaps & Priority Queues: Binary Heap & Welding Scheduler (`dsa_w09_heaps`)
- **Skills:** `heap_pq`, `benchmark` · **Prereqs:** `dsa_w02_arrays`, `dsa_w07_sort` · **CORE Budget:** 50 min · **Midterm:** No

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w09-predict-heap-indices` | `predict` | `quiz` | 10 | `grade_quiz_answer` |
| CORE | `dsa-w09-build-minheap` | `build_structure` | `heap` | 15 | `grade_code_submission` |
| CORE | `dsa-w09-trace-heap` | `trace_structure` | `heap` | 10 | `grade_quiz_answer` |
| CORE | `dsa-w09-measure-list-vs-heap` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w09-prac-welding-scheduler` | `build_structure` | `heap` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w09-prac-trace-siftdown` | `trace_structure` | `heap` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w09-prac-concept-heap-ops` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w09-chal-beat-topk` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w09-chal-build-heap` | `code` | `function` | 20 | `grade_code_submission` |
| CHECKPOINT | `dsa-w09-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w09-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w09-chk-v0-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w09-chk-v0-c1` | `build_structure` | `heap` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w09-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w09-chk-v1-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w09-chk-v1-c1` | `build_structure` | `heap` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w09-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w09-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w09-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

### Week 10 — Trees & Traversals (`dsa_w10_trees`)
- **Skills:** `trees`, `recursion` · **Prereqs:** `dsa_w04_stacks_queues`, `dsa_w05_recursion` · **CORE Budget:** 50 min · **Midterm:** No
- **Checkpoint CORE-Scope Note (Wave 4):** All 3 `dsa-w10-chk` variants test strictly CORE Week 10 skills (`dsa-w10-chk-v2-q1` assesses DFS `O(h)` call-stack space vs BFS `O(w)` queue space; zero CHALLENGE-only `tree_diameter` leakage).

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w10-build-treenode` | `build_structure` | `tree` | 15 | `grade_code_submission` |
| CORE | `dsa-w10-code-dfs-traversals` | `code` | `function` | 15 | `grade_code_submission` |
| CORE | `dsa-w10-code-level-order` | `code` | `function` | 10 | `grade_code_submission` |
| CORE | `dsa-w10-trace-traversals` | `trace_structure` | `tree` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w10-prac-edge-height` | `code` | `function` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w10-prac-traversal-uses` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w10-prac-eval-expr` | `code` | `function` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w10-chal-measure-diameter` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w10-chal-level-groups` | `code` | `function` | 15 | `grade_code_submission` |
| CHECKPOINT | `dsa-w10-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w10-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w10-chk-v0-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w10-chk-v0-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w10-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w10-chk-v1-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w10-chk-v1-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w10-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w10-chk-v2-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w10-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

### Week 11 — Binary Search Trees: Balanced vs Degenerate (`dsa_w11_bst`)
- **Skills:** `bst`, `benchmark` · **Prereqs:** `dsa_w10_trees` · **CORE Budget:** 50 min · **Midterm:** No

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w11-build-bst-core` | `build_structure` | `bst` | 15 | `grade_code_submission` |
| CORE | `dsa-w11-build-bst-delete` | `build_structure` | `bst` | 15 | `grade_code_submission` |
| CORE | `dsa-w11-trace-bst-skew` | `trace_structure` | `bst` | 10 | `grade_quiz_answer` |
| CORE | `dsa-w11-measure-bst-order` | `measure_ops` | `measure_ops` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w11-prac-valid-bst` | `code` | `function` | 15 | `grade_code_submission` |
| PRACTICE | `dsa-w11-prac-delete-root` | `trace_structure` | `bst` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w11-prac-bst-height-cost` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w11-chal-measure-lookup` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w11-chal-range-query` | `code` | `function` | 15 | `grade_code_submission` |
| CHECKPOINT | `dsa-w11-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w11-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w11-chk-v0-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w11-chk-v0-c1` | `build_structure` | `bst` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w11-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w11-chk-v1-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w11-chk-v1-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w11-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w11-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w11-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

### Week 12 — Graphs: Adjacency List vs Matrix, BFS & DFS (`dsa_w12_graphs`)
- **Skills:** `graphs`, `stack_queue` · **Prereqs:** `dsa_w04_stacks_queues`, `dsa_w08_hashing`, `dsa_w10_trees` · **CORE Budget:** 50 min · **Midterm:** No

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w12-build-graph-bfs` | `build_structure` | `graph` | 15 | `grade_code_submission` |
| CORE | `dsa-w12-build-dfs-components` | `build_structure` | `graph` | 15 | `grade_code_submission` |
| CORE | `dsa-w12-trace-bfs-late-visited` | `trace_structure` | `graph` | 10 | `grade_code_submission` |
| CORE | `dsa-w12-measure-adj-list-vs-matrix` | `measure_ops` | `measure_ops` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w12-prac-cycles-isolated` | `code` | `function` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w12-prac-list-vs-matrix-concept` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w12-prac-bfs-vs-dfs-order` | `predict` | `quiz` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w12-chal-beat-visited-list` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w12-chal-shortest-hops` | `code` | `function` | 15 | `grade_code_submission` |
| CHECKPOINT | `dsa-w12-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w12-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w12-chk-v0-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w12-chk-v0-c1` | `build_structure` | `graph` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w12-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w12-chk-v1-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w12-chk-v1-c1` | `build_structure` | `graph` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w12-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w12-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w12-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

### Week 13 — Grid Paths for a Robot: BFS Shortest Path (`dsa_w13_grid_bfs`)
- **Skills:** `grid_bfs`, `graphs` · **Prereqs:** `dsa_w12_graphs` · **CORE Budget:** 45 min · **Midterm:** No

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w13-build-robot-grid` | `build_structure` | `graph` | 15 | `grade_code_submission` |
| CORE | `dsa-w13-build-shortest-path` | `build_structure` | `graph` | 20 | `grade_code_submission` |
| CORE | `dsa-w13-trace-grid-wave` | `trace_structure` | `graph` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w13-prac-edge-cases` | `code` | `function` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w13-prac-unweighted-boundary` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w13-prac-parent-reconstruct` | `code` | `function` | 10 | `grade_code_submission` |
| CHALLENGE | `dsa-w13-chal-beat-grid-bfs` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w13-chal-multi-dock` | `build_structure` | `graph` | 15 | `grade_code_submission` |
| CHECKPOINT | `dsa-w13-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w13-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w13-chk-v0-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w13-chk-v0-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w13-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w13-chk-v1-q2` | `predict` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w13-chk-v1-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w13-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w13-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w13-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

### Week 14 — Capstone: Fast Log Indexer & 12-Project Integration (`dsa_w14_capstone`)
- **Skills:** `stack_queue`, `ring_buffer`, `heap_pq`, `benchmark` · **Prereqs:** `dsa_w04_stacks_queues`, `dsa_w09_heaps`, `dsa_w13_grid_bfs` · **CORE Budget:** 35 min · **Midterm:** No

| Part | Item ID | Activity Type | Structure / Mode | Min | Grader RPC |
| :--- | :--- | :--- | :--- | :-: | :--- |
| CORE | `dsa-w14-concept-ds-selection` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| CORE | `dsa-w14-build-log-indexer` | `build_structure` | `hash_table` | 15 | `grade_code_submission` |
| CORE | `dsa-w14-measure-indexer-vs-scan` | `measure_ops` | `measure_ops` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w14-prac-indexer-edges` | `code` | `function` | 10 | `grade_code_submission` |
| PRACTICE | `dsa-w14-prac-honest-benchmark` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| PRACTICE | `dsa-w14-prac-structure-match` | `concept` | `quiz` | 10 | `grade_quiz_answer` |
| CHALLENGE | `dsa-w14-chal-beat-log-workload` | `measure_ops` | `measure_ops` | 15 | `grade_code_submission` |
| CHALLENGE | `dsa-w14-chal-sliding-window-max` | `code` | `function` | 15 | `grade_code_submission` |
| CHECKPOINT | `dsa-w14-chk` | `checkpoint` | `checkpoint` | 15 | `submit_checkpoint_attempt` |
| ↳ V0 | `dsa-w14-chk-v0-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w14-chk-v0-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V0 | `dsa-w14-chk-v0-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V1 | `dsa-w14-chk-v1-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w14-chk-v1-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V1 | `dsa-w14-chk-v1-c1` | `code` | `function` | — | `grade_code_submission` |
| ↳ V2 | `dsa-w14-chk-v2-q1` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w14-chk-v2-q2` | `concept` | `quiz` | — | `grade_quiz_answer` |
| ↳ V2 | `dsa-w14-chk-v2-c1` | `code` | `function` | — | `grade_code_submission` |

---

## Automated Verification Gate for Future Pack Changes

Every PR touching `pyquest/packs/dsa/` or `pyquest/packs/registry.js` must pass:
1. `node --check pyquest/packs/registry.js pyquest/packs/dsa/*.js` (0 syntax errors)
2. `node tools/platform-tests/curriculum-validator.mjs` (14/14 built weeks pass strict 4-part rule, 0 leaks, 0 ID collisions, valid DAG, frozen `PQ_DSA_PROJECTS`)
3. `node tools/platform-tests/security-scan.mjs` (0 public leaks, frozen non-writable globals, zero edits to `fall/cp1/` or `aa/`)
4. `node tools/platform-tests/platform-smoke.mjs` & `node tools/platform-tests/e2e-platform.mjs` (minimal Entrance Gate, CP1/CP2 isolation, diagnostic, Structure Lab, Trace It, Complexity Lab, Algorithm Arena, live Graph Quest, Project Lab)
