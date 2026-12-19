# DSA Course Build Progress

_Re-read `COURSE_BRIEF.md` and this file at the start of every session. Never store answers, keys, or exam content here._

## Current Phase
- **Revision (`dsa-lighter`) — Stage A & Stage B Complete; PR ready for instructor review.**

## Standing Rules (Week 2 Onward)
4. **Pedagogical order everywhere**: No concept is taught by text and a run box alone. Every unit follows: concrete mechatronics situation → interactive animation → prediction → runnable Python → hand trace → practice.
5. **Negative test cases mandatory**: Every test suite includes cases that must fail (wrong programs lose in games, wrong answers rejected in quizzes, untouched starters pass 0 checks).
6. **Full per-week contact-sheet walkthrough**: One contact-sheet page per week in the private folder (`walkthrough.html` + `walkthrough_shots/`), showing screenshots of every student page, every animation (start, middle, end, and each mode), and every game level (both a win and a loss).
7. **Tracer & seeded randomness**: `trace_python.py` tracks canonical object-identity aliasing (`objK`) and class instances so tests verify arrows as well as values, plus expected exceptions; `verify_animations.cjs` seeds its random generator (`--seed`, default `20260201`) so failures reproduce identically.
8. **Firefox status**: Playwright Firefox fails headless launch inside this macOS sandbox (`Could not find profile folder.`). Keep listing only tested engines (`Chromium/Chrome` and `WebKit/Safari`) in public pages and supply exact manual Firefox verification steps until solved.
9. **Baseline platform tests**: Do NOT change `tools/platform-tests/` or `pyquest/config.js` to silence pre-existing / Item G expected failures.
10. **Runtime behavioral assertions**: Every statement about what the student will see ("about 4× as long", "crosses the deadline") is asserted by a test that runs the page. A format check is not enough.
11. **Define before first use**: Every term or notation is defined in the lesson before its first use. Glossary entries do not count.
12. **Clean notation**: Math in text uses `n²` and `2ⁿ`; Python code uses Python operators (`**`). Never `^` for power.
13. **Genuine exercise variation**: Core, Stretch, and Challenge exercises differ in what they ask, not only in name, and none is a copy of a lesson example.
14. **Truthful charts**: Charts never clip silently; every series is distinguishable at some setting; captions are checked against plotted values.

## 14-Week Stretch Plan (Reference Only — Not Built Now)
- Regular 14-week terms can stretch this config-driven course by splitting:
  1. Week 7 → Recursion (call stack & recursion trees) + Fast Sorting (merge sort & quicksort)
  2. Week 9 → General Trees & Traversals + Binary Search Trees
  3. Week 11 → Graph Representations, BFS & DFS + Shortest Paths (Dijkstra) & Warehouse Grids

## Done
- **Phase 0 & Phase 1 Approved** (Draft PR #76 on branch `spring-dsa`).
- **Legacy Move & Item G Link Retargeting**: Tagged `main` (`6f97ab1`) as `dsa-14w`, moved legacy site unchanged to `spring/dsa-14w/`, and updated downstream links cleanly in commit `0c53534`.
- **Shared Component Library (`spring/dsa/assets/`) & Tooling (`spring/dsa/tools/`)**:
  - `dsa-theme.css`, `dsa-core.js`, `dsa-python.js`, `dsa-quiz.js` (with custom recap title/saveScore options), `dsa-game.js`, `course-config.js`.
  - `dsa-viz.js`: Persistent SVG components (`createMemoryDiagram`, `createArrayStrip` with `showNegIdx` & `errorSlot`, `createVarStrip`, `createBranchDiagram`, `createDotGrid`, `createGrowthChart`).
  - `trace_python.py` & `verify_animations.cjs`: `sys.settrace` step parity including object-identity aliases, class instances, expected exceptions, and seeded PRNG (`--seed 20260201`).
  - `verify_python_snippets.py` & `verify_site.py`: Strict positive allow-list AST checks (`python_staging.json`), `data-expected-regex` timing checks, untouched assignment starter 0-pass + private reference solution 100%-pass checks.
  - `capture_walkthrough.mjs`: Generic `--week N` contact-sheet generator into private folder.
- **Week 1 Finished (`spring/dsa/w1/` & private `w1/`)**:
  - Added 3 missing interactive animations built on `DSAViz` components: `w1-branch-tracer`, `w1-index-strip` (positive/negative indices, `.append()`, `IndexError`), and `w1-range-while` (4 modes: `range(n)`, `range(a,b)`, `range(a,b,step)`, `while`), bringing Week 1 to 6 animations total (210 traced inputs matching CPython `sys.settrace`).
  - Fixed Unit 1 (`temp_c = 32`), Unit 3 (`"while stops at step ="`), and Unit 5 (`None` one-sentence intro + `TypeError` on `total + 10`) wording; added `allow_none: true` for Week 1.
  - Updated `w1_starter.py` & `test_w1.py` so untouched starter passes 0 of 9 checks, and captured Week 1 walkthrough contact sheet (33 screenshots in private repo).
- **Week 2 Complete (`spring/dsa/w2/` & private `w2/`)**: Verified with live Pyodide scaling ratios (~2× linear / ~4× quadratic), extended growth chart to `n = 40` with Linear/Zoom/Log₁₀ scale toggles and top-exit arrows, Big-O defined before first use, `**` power notation everywhere, genuine game scaling + first-try stars, and distinct coding exercises.
- **Week 3 Complete (`spring/dsa/w3/` & private `w3/`)**:
  - `w3/index.html`: Week 2 visual recap + 5 recall questions (`data/recap.js`); Python box (`list.insert`, `list.pop` + CP1 W6 link); 5 animations (`w3-array-memory`, `w3-shift-ops` insert/delete, `w3-capacity-grow`, `w3-linear-search`, `w3-binary-search` found/not_found — 147 traced runs matching CPython `sys.settrace`); `"Calibration Duel"` 3-level binary-search game; 3 distinct 0-pass exercises (`linear_find_last`, `binary_search_count`, `insert_position`); 24-question bank (`data/quiz.js`).
  - `w3/worksheet.html`, `w3/cheatsheet.html`, `w3/assignment.html`, `w3/starter/{w3_starter.py, test_w3.py, data/thermistor_table_w3.txt}`.
  - Private `w3/`: full instructor pack (`75/75` hidden tests, batch grader verified `100/100` vs `0/100`, `28`-shot `walkthrough.html`).
- **Week 4 Complete (`spring/dsa/w4/` & private `w4/`)**:
  - Added persistent `createBarChart` (and cleared `.viz-stage` inside `rebuild()`) in `dsa-viz.js`; normalized object `{id, label}` modes in `verify_animations.cjs`.
  - `w4/index.html`: Week 3 visual recap + 5 recall questions (`data/recap.js`); Python box (3-line temp swap & backward `range(start, stop, -1)` + CP1 W4/W6 links); in-place and stable defined before first use; 4 animations (`w4-bubble-sort`, `w4-selection-sort`, `w4-insertion-sort`, `w4-sort-race` `random`/`nearly_sorted`/`reversed` — 126 traced runs matching CPython `sys.settrace`); `"Sort by Hand"` 3-level game with 3-mistake loss; 3 distinct 0-pass exercises (`is_sorted_non_decreasing`, `insertion_sort_descending`, `count_insertion_shifts`); 24-question bank (`data/quiz.js`).
  - `w4/worksheet.html`, `w4/cheatsheet.html`, `w4/assignment.html`, `w4/starter/{w4_starter.py, test_w4.py, data/distance_spikes_w4.txt}`.
  - Private `w4/`: full instructor pack (`75/75` hidden tests, batch grader verified `100/100` vs `0/100`, `25`-shot `walkthrough.html`).

- **Week 5 Complete (`spring/dsa/w5/` & private `w5/`)**:
  - Upgraded `trace_python.py` for `collections.deque` and `verify_animations.cjs` (`canonicalizeStep` + `defaultInputByMode`), added persistent `createStackView` & `createRingBufferView` to `dsa-viz.js`, and fixed `dsa-quiz.js` `order` answer handling cleanly.
  - `w5/index.html`: Week 4 visual recap + 5 recall questions (`data/recap.js`); Python box (`class`, `__init__`, `self`, `[0] * n`, `%`, `from collections import deque`, `raise IndexError` + CP1 W6/W9/W11 links); 3 animations / 5 modes (`w5-stack-plates` `ops` & `brackets`, `w5-queue-conveyor` `collections.deque`, `w5-ring-buffer` `sensor_overwrite` & `cnc_refuse` — 105 traced runs matching CPython `sys.settrace`); `"Train Shunting"` 3-level game with 3-mistake loss; 3 distinct 0-pass exercises (`reverse_with_stack`, `brackets_balanced`, `SensorRingBuffer`); 24-question bank (`data/quiz.js`). Offline `file://` Pyodide execution of `from collections import deque` verified in both Chromium and WebKit.
  - `w5/worksheet.html`, `w5/cheatsheet.html`, `w5/assignment.html`, `w5/starter/{w5_starter.py, test_w5.py, data/cnc_commands_w5.txt}`.
  - Private `w5/`: full instructor pack (`75/75` hidden tests, batch grader verified `100/100` vs `0/100`, `22`-shot `walkthrough.html`).

- **Week 6 Complete (`spring/dsa/w6/` & private `w6/`)**:
  - Added persistent `createLinkedListView` to `dsa-viz.js` (node boxes, singly/doubly pointer arrows, `⊥ None` terminator, pointer badges, hatched `✕ Lost` orphan state).
  - `w6/index.html`: Week 5 visual recap + 5 recall questions (`data/recap.js`); Python box (`None`, `is None` / `is not None`, `next_node=None` + CP1 W9/W10 links); 4 animations / 9 modes (`w6-singly-rewire` `traverse`/`insert_head`/`insert_after`/`mistake_lost_tail`, `w6-singly-delete` `delete_middle`/`delete_head`/`delete_tail`, `w6-doubly-linked`, `w6-list-vs-ll` — 189 traced runs matching CPython `sys.settrace` including `DNode` cycles); `"Rewire It"` 3-level game with orphan `✕ Lost` visual feedback & 3-mistake loss; 3 distinct 0-pass exercises (`list_length_and_sum`, `insert_at_tail`, `delete_first_value`); 24-question bank (`data/quiz.js`).
  - `w6/worksheet.html`, `w6/cheatsheet.html`, `w6/assignment.html`, `w6/starter/{w6_starter.py, test_w6.py, data/waypoints_w6.txt}`.
  - Private `w6/`: full instructor pack (`75/75` hidden tests, batch grader verified `100/100` vs `0/100`, `28`-shot `walkthrough.html`).

- **Midterm Pack Complete (`spring/dsa/midterm-prep/` & private `midterm/`)**:
  - Public `midterm-prep/`: `index.html` (Weeks 1–6 visual summary, structure selection guide, and 12-question mixed review set in `data/review_quiz.js` covering all 6 question formats), `practice-exam.html` (90 min, 100 pts, A4 printable, 60% tracing/reading + 20% MCQ + 20% short code completion `<= 10 lines`), `practice-solutions.html` (worked solutions with symbolic formulas, substitutions, and pointer chains).
  - Private `midterm/`: parallel closed-book Midterm Version A & B exams (`midterm_A.html`, `midterm_B.html`), full worked keys with partial-credit rubrics and Question-to-Week/CLO mappings (`midterm_A_key.html`, `midterm_B_key.html`), `verify_midterm.py`, and 8-shot `walkthrough.html` (1280×800 desktop & 360×780 phone).
  - Extended `verify_browsers.mjs` to test `midterm-prep/{index,practice-exam,practice-solutions}.html` and `#midterm-review-host` across Chromium and WebKit (`file://` and `http://`).

- **Pre-Phase 3 Fixes (`b8cc1210` public / `6932036` private)**:
  - Extracted `planLinkedListEdges` and added self-loop + back-link cubic Bézier arrows to `createLinkedListView`, plus drawn-arrow vs. traced-object-link parity in `verify_animations.cjs` and DOM verification of `mistake_lost_tail`'s self-loop in `verify_browsers.mjs`.
  - Redesigned `createGrowthChart` (header exit rows + right-hand readout column) and added `assertNoSvgTextOverlap` across `linear`/`zoom`/`log` at `n = 2, 10, 20, 32, 40`.
  - Fixed `practice-exam.html` Part IV prompt/box line-limit agreement (`10 lines`).

- **Week 7 Complete (`spring/dsa/w7/` & private `w7/`)**:
  - Upgraded `trace_python.py` to emit per-frame `call_stack` with shared object-ID map, `verify_animations.cjs` to check full `call_stack` + aliasing parity, and `dsa-viz.js` with persistent `createCallStackView` & `createTreeView`.
  - `w7/index.html`: Week 6 visual recap + 5 recall questions (`data/recap.js`); Python box (`Recursion` + list slicing `arr[:mid]`/`arr[mid:]` + CP1 W9/W10 links); 4 animations / 7 modes (`w7-call-stack` `factorial`/`sum_slice`, `w7-recursion-tree` `fib`/`divide_count`, `w7-merge-sort`, `w7-quicksort` `average`/`worst_sorted` — 147 traced runs matching CPython `sys.settrace` including full `call_stack` and shared `obj1` vs copy slice IDs); two 3-level games (`"Tower of Hanoi"` and `"Be the Partition"` with win/loss states); live Pyodide benchmark (`Insertion ~4× vs Merge ~2×`); 3 distinct 0-pass exercises (`recursive_max`, `merge_unique_logs`, `merge_sort_count`); 24-question bank (`data/quiz.js`).
  - `w7/worksheet.html`, `w7/cheatsheet.html`, `w7/assignment.html`, `w7/starter/{w7_starter.py, test_w7.py, data/sensor_logs_w7.txt}`.
  - Private `w7/`: full instructor pack (`100/100` vs `0/100` via `batch_grade.py --week 7`, `32`-shot `walkthrough.html`).
- **Week 8 Complete (`spring/dsa/w8/` & private `w8/`)**:
  - Added persistent `createHashTableView` (separate chaining & open-addressing probing modes plus load-factor α bar gauge) to `dsa-viz.js`.
  - `w8/index.html`: Week 7 visual recap + 5 recall questions (`data/recap.js`); Python box (`dict`, `set`, `in`/`not in`, `.get()`, `.add()`, `.keys()`, `.values()`, string character loop & `ord()` + CP1 W7/W8 links); 4 animations / 6 modes (`w8-can-dict`, `w8-chaining` `insert_search`/`delete_chain`, `w8-linear-probing` `insert`/`search` with NO tombstones, `w8-rehash` — 126 traced runs matching CPython `sys.settrace` including lines, vars, and aliases); `"Hash It"` 3-level game (win/loss + rehash threshold check); 3 distinct 0-pass exercises (`string_hash`, `count_error_codes`, `ChainingTable`); 24-question bank (`data/quiz.js`).
  - `w8/worksheet.html`, `w8/cheatsheet.html`, `w8/assignment.html`, `w8/starter/{w8_starter.py, test_w8.py, data/can_bus_log_w8.txt}`.
  - Private `w8/`: full instructor pack (`100/100` vs `0/100` via `batch_grade.py --week 8`, `25`-shot `walkthrough.html`).
- **Week 9 Complete (`spring/dsa/w9/` & private `w9/`)**:
  - Added pure `planBinaryTreeLayout` and persistent `createBinaryTreeView` (renders binary `left`/`right` branches, degenerate-stick clamping, detached staging nodes, clickable null slots, and live pointer badges) to `dsa-viz.js`; extended `verify_animations.cjs` to check CPython `TreeNode` `left`/`right` object links against drawn tree edges.
  - `w9/index.html`: Week 8 visual recap + 5 recall questions (`data/recap.js`); Python box (`TreeNode`, recursive tree helpers, `collections.deque` + CP1 W9 link); 3 animations / 11 modes (`w9-traversals` `preorder`/`inorder`/`postorder`/`levelorder`, `w9-bst-ops` `search`/`insert`/`delete_leaf`/`delete_one_child`/`delete_two_children`, `w9-bst-shape` `balanced`/`degenerate_stick` — 231 traced runs matching CPython `sys.settrace` including lines, vars, aliases, `call_stack`, and `left`/`right` edges); two 3-level games (`"Plant the Tree"` and `"Traversal Runner"` with win/loss states); 3 distinct 0-pass exercises (`tree_height`, `bst_min_max`, `bst_range_collect`); 24-question bank (`data/quiz.js`).
  - `w9/worksheet.html`, `w9/cheatsheet.html`, `w9/assignment.html`, `w9/starter/{w9_starter.py, test_w9.py, data/robot_joints_w9.txt}`.
  - Private `w9/`: full instructor pack (`100/100` vs `0/100` via `batch_grade.py --week 9`, `34`-shot `walkthrough.html`).
- **Week 10 Complete (`spring/dsa/w10/` & private `w10/`)**:
  - Added persistent `createHeapDualView` (synced complete binary tree + flat array `h[0..n-1]`, pointer badges, clickable nodes/cells, and ascending `out` strip) to `dsa-viz.js`.
  - `w10/index.html`: Week 9 visual recap + 5 recall questions (`data/recap.js`); Python box (`Tuple` priority records + `import heapq` [`heappush`, `heappop`, `heapify`] + CP1 W7 link); 3 animations / 4 modes (`w10-min-heap` `insert_sift_up`/`extract_sift_down`, `w10-heapsort` ascending via `extract_min`, `w10-heapq-controller` — 84 traced runs matching CPython `sys.settrace`); `"Task Scheduler"` 3-level game (win/loss + smaller-child sift-down enforcement); 3 distinct 0-pass exercises (`parent_and_children`, `is_min_heap`, `k_smallest_readings` with offline `heapq` check); 24-question bank (`data/quiz.js`).
  - `w10/worksheet.html`, `w10/cheatsheet.html`, `w10/assignment.html`, `w10/starter/{w10_starter.py, test_w10.py, data/controller_alarms_w10.txt}`.
  - Private `w10/`: full instructor pack (`100/100` vs `0/100` via `batch_grade.py --week 10`, `21`-shot `walkthrough.html`).
- **Week 11 Complete (`spring/dsa/w11/` & private `w11/`)**:
  - Added `float('inf')` support in `trace_python.py` and persistent `createGraphView` (directed/curved edges, weights, adjacency list/matrix side panel) + `createGridView` to `dsa-viz.js`.
  - `w11/index.html`: Week 10 visual recap + 5 recall questions (`data/recap.js`); Python box (`float('inf')` + `dict`/`set`/`deque`/`heapq` toolkit + CP1 W6/W7/W9 links); 4 separate animations / 7 modes (`w11-graph-repr` `adj_list`/`adj_matrix`, `w11-bfs` `graph_shortest`/`grid_maze`, `w11-dfs` `iterative_stack`/`recursive_call`, `w11-dijkstra` — 147 traced runs matching CPython `sys.settrace`); `"Warehouse Robot"` 3-level game (`BFS`, `Maze`, `Dijkstra` weighted grid with obstacle drawing, win/loss states); 3 distinct 0-pass exercises (`build_undirected_adj`, `bfs_shortest_distance`, `dfs_reachable_count`); 24-question bank (`data/quiz.js`).
  - `w11/worksheet.html`, `w11/cheatsheet.html`, `w11/assignment.html`, `w11/starter/{w11_starter.py, test_w11.py, data/warehouse_map_w11.txt}`.
  - Private `w11/`: full instructor pack (`100/100` vs `0/100` via `batch_grade.py --week 11`, `26`-shot `walkthrough.html`), verified across Chromium & WebKit (`file://` and `http://`).

- **Final Exam Pack Complete (`spring/dsa/final-prep/` & private `final/`)**:
  - Public `final-prep/`: `index.html` (Weeks 1–11 visual summary, Weeks 7–11 structure/algorithm selection guide, and 16-question cumulative review quiz in `data/review_quiz.js`), `practice-exam.html` (90 min, 100 pts, A4 printable, 30 pts W1–6 / 70 pts W7–11, 60 pts tracing & code reading + 20 pts MCQ + 20 pts short code completion `<= 10 lines`), `practice-solutions.html` (worked solutions, symbolic formulas before numbers, Question-to-Week/CLO mapping).
  - Updated `course-config.js` (`final` `status: "ready"`, `prepHref: "final-prep/index.html"`) and `index.html` so both Midterm and Final exam cards render prep links cleanly.
  - Private `final/`: parallel closed-book Final Version A & B exams (`final_A.html`, `final_B.html`), full worked keys with partial-credit rubrics and Question-to-Week/CLO mappings (`final_A_key.html`, `final_B_key.html`), `verify_final.py` (all calculations, traces, outputs, and code completions verified in CPython; zero overlap checked), and 8-shot `walkthrough.html`.
  - Extended `verify_browsers.mjs` to test `final-prep/{index,practice-exam,practice-solutions}.html` and `#final-review-host` across Chromium and WebKit (`file://` and `http://`).

- **Role-Table Bug Fix & Phase 4 Whole-Course Audit Complete**:
  - Fixed `ROLE_COLORS.swap` `TypeError` in `dsa-viz.js` (`createHeapDualView` edge coloring) and added `ROLE_COLORS.neutral` guard in `createGraphView`; replaced all non-table `"swap"` roles with `"move"` across `w9/anim-w9.js`, `w10/anim-w10.js`, `w11/anim-w11.js`, and `w11/game-w11.js`.
  - Added static role-table enforcement to `verify_site.py` parsing `ROLE_COLORS` and `ROLE_META` in `dsa-viz.js` and rejecting any unknown role string across all `anim-*.js` and `game-*.js` files.
  - Hardened `verify_browsers.mjs` to step EVERY mode of EVERY animation from Step `1/N` to `N/N` and back, test `Reset`, `Random input`, `Predict` unlock, `Play/Pause`, and `checkCourseLevelPages` (`index.html`, `syllabus.html`, `glossary.html`, `big-o.html`, `python-refresher.html`, dark mode toggle), plus W11 `localStorage` persistence and quiz grading (`PASS ALL` across Chromium & WebKit on `file://` and `http://` with 0 errors).
  - Created and verified private `tools/publish_solution.py` (`--dry-run`, publish to temp copy + run visible tests + assert zero private-marker leaks + `--unpublish` across Weeks 1, 4, 11).
  - Verified whole course: `verify_site.py`, `verify_python_snippets.py --all`, `verify_animations.cjs --all` (79 modes × 21 = 1,659 traces), `batch_grade.py` W1–W11 (`100/100` vs `0/100`), `verify_midterm.py`, `verify_final.py`, and refreshed all 11 weekly walkthrough contact sheets (`w1`..`w11`).

- **Revision (`dsa-lighter`) — Stage A Complete (Weeks 1–11 + Course-Level Pages)**:
  - Branch `dsa-lighter` active (no pushes to `main`). All non-core material moved unchanged and still working into `<details id="sec-extra" class="extra-section">` (`Extra (optional, not examined)`).
  - Shared helpers updated: `dsa-viz.js` (`data-modes` filtering), `dsa-game.js` (`data-levels` filtering), `dsa-quiz.js` (`extra` core/extra filter, default 6 Qs), `dsa-theme.css` (`.extra-section`, `.extra-badge`, `.extra-row`), and `verify_python_snippets.py` / `verify_site.py`.
  - Core targets met across all 11 weeks:
    - Core prose words (before → after): W1 `1236→555`, W2 `1180→544`, W3 `966→415`, W4 `1380→398`, W5 `1122→442`, W6 `1088→422`, W7 `1428→396`, W8 `1609→418`, W9 `1495→403`, W10 `1376→404`, W11 `1452→596`.
    - Core animations: ≤ 2 per week except **W1** (3: `w1-index-strip`, `w1-loop-tracer`, `w1-memory`) and **W11** (3: `w11-graph-repr` `adj_list`, `w11-bfs`, `w11-dfs` `iterative_stack`) per Rule 4 approval.
    - W6 decision: middle insert/delete moved entirely into Extra so Core W6 stays strictly traverse, insert/delete at head, and find (every core concept animated).
    - Quizzes: 3-question recap (W2–W11), 6-question Core draw (`13–18` core Qs per 24-Q bank; Extra tagged `extra: true`).
    - Assignments: Part A (40 pts personalized hand trace, core only) + Part B (60 pts, 1 core function) + optional Part C bonus (up to +10 pts, total capped at 100). Rule 13 distinctness verified for W1–W11.
    - Course-level pages updated: `course-config.js`, `syllabus.html`, `big-o.html`, `glossary.html`, `python-refresher.html`.
    - Added `↺ Restart Level` to `w2/game-w2.js` so single-level Challenge Level 3 can reset cleanly without page reload.
    - Verified: `verify_site.py` PASS, `verify_python_snippets.py --all` PASS, `verify_animations.cjs --all` PASS (79 modes × 21 seeded runs matching CPython `sys.settrace`), batch grader W1–W11 (`0` untouched starter / `100` reference solution), and `verify_browsers.mjs` updated for Core/Extra splits (3 recap, 6 core quiz, `#sec-extra` expansion).

- **Revision (`dsa-lighter`) — Stage B Complete (Quiz Gate, Midterm Pack & Final Pack)**:
  - Added automated Extra-term gate (`spring/dsa/tools/extra_terms.json` + `verify_site.py`) enforcing `>= 12` core quiz Qs per week and zero Extra terms inside Core quiz/recap questions (W1=18, W2=12, W3=14, W4=15, W5=13, W6=14, W7=13, W8=13, W9=13, W10=14, W11=12 core Qs; tagged `w2-q06`, `w2-q24`, `w6-q6`, `w8-q7`, `w8-q21`, `w11-q1` as `extra: true`; added `w8-q25` and `w8-q26`; cleaned Extra distractors/explanations).
  - Rewrote `midterm-prep/` and instructor-only Midterm A/B exams to Core W1–W6 only (100 pts, 90 min, 60 pts tracing/reading, inputs `<= 6` items, Q14 strictly head operations, Part IV `<= 6` lines with header + worked example, `data-week`/`data-topic` validated against `course-config.js`, zero Extra terms).
  - Rewrote `final-prep/` and instructor-only Final A/B exams to Core W1–W11 only (100 pts, 90 min, exact 30% W1–W6 / 70% W7–W11 split, 60 pts tracing/reading, Q12 split into Q12a chaining 4 pts + Q12b BST insert/in-order/leaf delete 6 pts, level-order tested as MCQ Q8, `<= 6` items / `<= 5` graph nodes, Part IV `<= 6` lines with header + worked example, zero Extra terms).

## In Progress
- None (all checks run on `dsa-lighter`).

## Next
- Instructor review and merge of PR (`dsa-lighter` → `main`).
