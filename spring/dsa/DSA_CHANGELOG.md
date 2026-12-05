# Data Structures & Algorithms (DSA) — Overhaul Changelog

**Course:** Data Structures and Algorithms with Python for Mechatronics Engineering (ISTUN, Year 2 Spring, 14 Weeks)  
**Repository:** `/Users/arf/.gemini/antigravity/scratch/courses`  
**Working Branch:** `spring/dsa-course-overhaul`  
**Phase 0 Baseline (`main`):** `99e411b427f558eb7f4ddd8da724db391241fd7c` (`99e411b`)  
**Safety Boundaries Verified Throughout:**
- `fall/` (including `fall/cp1/`), `spring/cp2/`, `spring/phy102/`, and `aa/` remain **0 bytes modified** relative to `99e411b`.
- Archived `spring/dsa/web/` (`DSA_Course_Dashboard.html`, `DSA_Syllabus.html`, `Week_05_P1..P4_*.ipynb`) remains **preserved intact** for legacy platform tests and `aa/tools/` references.
- `pyquest/dsa/index.html` (Minimal Entrance Gate) remains **0 bytes modified** — zero `/packs/dsa/` scripts load before authentication; all pack scripts register solely via `pyquest/packs/registry.js`.

---

## Chronological Phase History

### Phase 0 — Baseline Snapshot & Safety Boundary (`99e411b`)
- Branched `spring/dsa-course-overhaul` cleanly from `main` at commit `99e411b427f558eb7f4ddd8da724db391241fd7c`.
- Captured pre-overhaul baseline across all platform test suites (`curriculum-validator.mjs` 76/79, `security-scan.mjs` 179/181, `platform-smoke.mjs` 47/50 with 28/28 Playwright E2E passing, `audit_links.py` 0 DSA errors) and locked the non-negotiable untouched-directory and zero-leakage guardrails.

---

### Phases 1–3 — Authoritative Audits & Master Redesign Plan (`e31e050`)
Produced six foundational audit and blueprint artifacts under `spring/dsa/`:
- `spring/dsa/DSA_AUDIT.md` — 38 strictly classified findings (`CONFIRMED PROBLEM`, `TECHNICAL BUG`, `PEDAGOGICAL RISK`, `INTENTIONAL DESIGN`, `OPTIONAL IMPROVEMENT`) across 10 audit domains.
- `spring/dsa/DSA_PREREQUISITE_MATRIX.md` — 38-skill `CP1 -> CP2 -> DSA -> AA` progression matrix proving **0% OOP** and **0% dedicated `set` coverage** in CP1/CP2, identifying 14 hidden-prerequisite violations, and specifying weekly collapsible `"Need a refresher?"` routing.
- `spring/dsa/DSA_SPRING_PYQUEST_MAP.md` (Sections 1–5) — 54-file `spring/dsa/` inventory, 82-row baseline Spring ↔ PyQuest alignment table, 18-section pedagogical template gap audit, and per-week workload audit exposing systemic 70–90 min CORE overflows against the 60-minute class slot.
- `spring/dsa/DSA_COMPLEXITY_AUDIT.md` — Line-by-line audit of unqualified `O(1)` hash bounds, omitted `amortized`/`O(h)`/`+ k` qualifiers, misclassified `O(n)` sorted duplicates, project complexity errors, and 40+ `"exact"`/`"prove"` benchmark overclaims.
- `spring/dsa/DSA_MEASUREMENT_MODEL.md` — Developer dissection of `PQ_HARNESS` (bytecode tracing + synthetic AST bumps + empirically verified blind spots) paired with the 4-tool Student Measurement Note.
- `spring/dsa/DSA_REDESIGN_PLAN.md` — 12 seven-field Change Groups (`CG-01`–`CG-12`), the 18-section Spring weekly template mapped to existing `spring.css` classes, unified assessment & 5-milestone schedule, canonical W1–W14 shared API signatures, and non-overlapping 4-wave parallel build split.

---

### Phase 4 — Week 1 Reference Redesign (`f6da3f5`)
Established Week 1 as the gold-standard reference week (**ZERO Python `class`/OOP anywhere in Week 1**):
- **`spring/dsa/w1/index.html`:** Rebuilt on the 18-section template (`sec-num` `01`–`08`, unified topbar, 50 ms factory fault-code Opening Problem, collapsible CP1/CP2 `"Need a refresher?"` box, Python `set` taught from scratch with zero set comprehensions, gradual Big-O doubling for $O(1), O(n), O(n^2)$ removing formal $(c, n_0)$ and log-log slopes, ≤72-ch ASCII Visual Mental Models, `.predict-first` Trace-by-Hand tables, 4 `[data-py-cell]` labs with mandatory `# --- Tests with assert ---`, honest `[data-opcount]` separating `set_build_only` ($n$) and `set_build_plus_queries` ($n + m$) vs `list_m_queries` ($m \cdot n$), embedded 4-tool Student Measurement Note, PyQuest CORE/PRACTICE/CHALLENGE deep links, Common Mistakes, Week Summary, conceptual Exit Question, 6-item Self-Check, and honest `"Project Studio (No PyQuest Submission This Week)"` box).
- **`pyquest/packs/dsa/bank-w01-w04.js` (W1 + Diagnostic + W1 Coach):**
  - Preserved ungraded 8-item `dsa-diag-warmup` (`dsa-diag-01..08`, zero `class`/`set` items).
  - Replaced Week 1 with 9 OOP-free items, trimming CORE from 75 min (+15m diag = 90m) down to **3 items / 45 min** (`dsa-w01-onboard` `linear_scan_count`, `dsa-w01-trace-scan` pure-function list scan, `dsa-w01-measure-list-vs-set` with honest $O(m \cdot n)$ vs $O(n + m)$ expected framing and `"Run & Measure"`).
  - Added 3 OOP-free PRACTICE items (`dsa-w01-prac-set-basics`, `dsa-w01-prac-growth-classes`, `dsa-w01-prac-measurement-tools`), 2 CHALLENGE items (fixing `dsa-w01-chal-beat-duplicates` to return first-repeat order in genuine $O(n)$ expected with no `sorted()`, plus `dsa-w01-chal-measure-nested`), and 3 OOP-free randomized CHECKPOINT variants (`dsa-w01-chk` `v0`/`v1`/`v2`).
  - Fixed `coach.benchmark.example` to time a 1,000-query batch loop rather than a single lookup.
- **`pyquest/packs/dsa/manifest.js` (W1 initial alignment):** Moved `classes_primer` skill to `week: 2`, cleaned W1 outcomes/intro, `COURSE_OUTCOMES[0]`, `MISCONCEPTIONS.quadratic_in`, and `SANDBOX_EXAMPLES[0]`.

---

### Phase 5 — Week 2 Minimal Object Model Primer & `DynamicArray` Unification (`f06007e`)
- **`spring/dsa/w2/index.html`:** Taught Python's minimal object model completely from scratch (`class`, `__init__`, `self`, attributes, methods, `__repr__` without unexplained `!r`) via `SensorReading` and relocated `FaultRegistry` (`set`, `.add()`, `.discard()`, `has`, `__len__`, `all_sorted`, safe `initial_codes=None` default). Added ≤72-ch Object References & Box-and-Arrow diagram bridging CP1 W6 list aliasing directly to W3 `Node`. Explicitly taught `__len__` and `__getitem__` via `TelemetryBuffer` raising `IndexError` with **zero `@property` decorators**. Renamed `GrowableArray` to canonical **`DynamicArray`** (`capacity()` plain method, doubling `_resize`, `resizes`, `copies`, `< 2n` copy sum, real instrumented `[data-opcount]`).
- **`pyquest/packs/dsa/bank-w01-w04.js` (W2):** Relocated `dsa-w02-classes-1` (`SensorReading`) to CORE and `dsa-w02-classes-2` (`FaultRegistry`) to PRACTICE; trimmed W2 CORE from 75m to **4 items / 50 min**; unified all W2 builds and `dsa-w02-chk` (`v0`/`v1`/`v2`) on `DynamicArray` with plain `capacity()` (zero `@property`); fixed `dsa-w02-concept-amortized` hint math (`<= 2n - 2 < 2n`).

---

### Phase 6 — Spring DSA Weeks 3–14 Standardization & Canonical API Alignment (`f06007e`)
Standardized all 12 remaining weekly lessons (`spring/dsa/w3/index.html` – `w14/index.html`) onto the exact 18-section gold-standard template (unified topbar, strictly incrementing `sec-num` `01`–`08`, collapsible CP1/CP2/DSA refreshers, ≤72-ch Visual Mental Models, `.predict-first` Trace-by-Hand boxes, canonical `[data-py-cell]` labs with `# --- Tests with assert ---`, real instrumented `[data-opcount]` widgets, PyQuest CORE/PRACTICE/CHALLENGE deep links, Common Mistakes, Week Summaries, Exit Questions, 6-item Self-Checks, honest 5-milestone `.project-step-box` labels, and **0 raw `<`** inside `<pre><code>`):
- **W3 (`w3/index.html`):** Bridged W2 object references (`a.next -> b`) to canonical `Node(value, next_node=None)`, `LinkedList` (`pop_head() -> None`, explicitly taught consecutive-head `delete_all(value)`, `insert_after`, 3-pointer `reverse`, optional `self.tail` callout), and `RobotTrail`. Replaced hardcoded opcount formulas (`n + 1`, `2`) with real instrumented shifting/pointer loops.
- **W4 (`w4/index.html`):** Behavior-first ADTs: `Stack`, `validate_gcode_brackets` (explicitly teaching interleaved `([)]` counter-trap), `DualStackUndo`, `JobQueue` (`collections.deque`), and non-throwing embedded `RingBuffer` (`enqueue -> bool`, `dequeue`/`peek` `-> item | None`, `items_in_order`). Replaced archived `web/Week_05_P1..P2` inline links with active `../projects/` links. Marked `Milestone 1 Due in PyQuest (w04_naive)`.
- **W5 (`w5/index.html`):** Connected call-stack frames directly to W4 `Stack`; canonical `factorial`, nested-dict BOM `total_mass(part)`, `fib_naive`, `fib_memo(n, memo=None)` (strictly first look; Year 3 AA owns DP). Removed premature tree jargon (`left spine`, `leaf`, `internal node`) and underived $\phi^n$.
- **W6 (`w6/index.html`):** Formally introduced **$O(\log n)$** halving growth; taught `bisect_left`/`bisect_right` and canonical `linear_search`, `binary_search`, `lower_bound`, `SortedTelemetryIndex` (`O(\log n + k)` range extraction) using named helper `_get_ts` (zero raw `lambda`).
- **W7 (`w7/index.html`):** Formally introduced **$O(n \log n)$**; focused cleanly on pure non-mutating `insertion_sort`, `insertion_sort_ops`, stable `merge` (`<=`), and `merge_sort` (named `get_priority`, zero raw `lambda`, zero Bubble/Selection clutter); linked `../exam-prep/midterm.html` at Midterm boundary (`Milestone 2 Starts`).
- **W8 (`w8/index.html`):** Opened with `dict` bridge + 10-line direct-bucket snippet; explicitly taught `ord(ch)` and `__contains__`; canonical `stable_hash`, `ChainingHashTable`, and `LinearProbingHashTable` (`_DELETED = object()`, `load_factor()`, `effective_load()`), qualifying all hash bounds as `O(1)` expected / `O(n)` worst-case (`Milestone 2 Due`).
- **W9 (`w9/index.html`):** Added **5-minute Complete Binary Tree & Array-Index Mini-Primer** with ≤72-ch synchronized tree+array diagram before `MinHeap` and `WeldingTaskScheduler` (`heapq` with `(priority, seq, job_id)` FIFO tie-breaking); removed forward `TreeNode` references; **fixed duplicate section number `07` → `08`** (`Milestone 3 Starts`).
- **W10 (`w10/index.html`):** Canonical `TreeNode`, `preorder`, `inorder`, `postorder`, `level_order` (`deque`), `count_nodes`, `eval_expr`, and strict course-wide **`tree_height(None) == -1`, single leaf `== 0`** convention (`Milestone 3 In Progress`).
- **W11 (`w11/index.html`):** Canonical `BSTNode` and `BST` (`insert`, `contains`, `min_value`, `inorder`, 3-case `delete`, `height`, `__len__`), `bst_from_sorted`, `is_valid_bst`, `range_query`; **removed untaught `__slots__` and list-node `SimpleBST`**; headlined all bounds as **`O(h)` (`O(\log n)` balanced / `O(n)` worst)** (`Milestone 3 Due`).
- **W12 (`w12/index.html`):** Added ≤72-ch side-by-side Graph / Adjacency List / Adjacency Matrix visual model; canonical `Graph` (`bfs` marking `visited` on enqueue, `dfs`, `connected_components`); explicit `bfs_visited_late` trace & mesh enqueue-count lab; linked live `#graph-quest` (`Milestone 4 Starts`).
- **W13 (`w13/index.html`):** Canonical `RobotGrid` (`free_neighbors` returning a plain `list` — **zero `yield`**, zero set comprehensions!), `shortest_path`, `distance_to_nearest_dock`, `shortest_grid_path`; plain-English glosses for Chebyshev distance & obstacle inflation; explicit Unweighted-Only ↔ Year 3 AA scope boundary; linked live `#graph-quest` (`Milestone 4 Due`).
- **W14 (`w14/index.html`):** Canonical `FastLogIndexer` (`ingest`/`build`, `by_sensor`, `in_time_range`, `top_k_hottest` — zero `setdefault`, zero raw `lambda`); fixed `[data-opcount]` to generate genuinely unsorted logs and separate counted merge-sort + dict build (`indexed_build_and_sort`) from `indexed_queries`; fixed BST selection row (`O(h)`) and `dict` rows (`O(1)` expected); embedded the 8-question Engineering Justification Rubric; **fixed `.project-step-box` from `"Due before next class"` to `"Final Milestone 5 & Live Presentations (w14_bench — Submit in Week 14 Session)"`**.

---

### Phase 7 — PyQuest Engine Fixes, Algorithm Arena Polish, Live `#graph-quest`, Complete W5–W14 Banks & Registry/Manifest Merge (`f06007e` + W1–W14 Integration)

#### Phase 7A — Shared Engine, Live `#graph-quest` & Algorithm Arena (`f06007e`)
- **`pyquest/engine/deck-mastery.js`:** Fixed `resolveItemFormat(item)` so `build_structure`, `trace_structure`, and `measure_ops` resolve to distinct canonical formats (`"build_structure"`, `"trace"`, `"measure"`) before generic `"code"` fallback (restoring accurate `minFormats: 2` mastery tracking with zero impact on CP1/CP2).
- **`pyquest/engine/dsa-labs.js`:**
  - Replaced all 9 `"Exact Operations"` / `"prove"` labels with honest `"Estimated Operation Cost (PyQuest Cost Model)"` copy and embedded collapsible `<details class="pq-dsa-cost-note">` inside both `#complexity-lab` and `MeasureOpsTask`.
  - Brought `TraceStructureTask` code-fix mode to full parity with `BuildStructureTask` (`S.drafts` save/restore + Reset, `S.itemFailures`, `PQCoach`, `prereqReview`, `self_missing` primer tips).
  - Preserved index `0` presets (`DynamicArray (resize)` and `list vs set lookup`) and expanded `TRACE_TEMPLATES` to **8 templates** (adding `Hash Table (Linear Probing + DEL)`, `MinHeap (push/pop)`, `BST Insert & Skewed Chain`, `Graph BFS Frontier`) and `COMPLEXITY_EXPERIMENTS` to **6 experiments** (adding `Linear vs Binary Search`, `Insertion vs Merge Sort`, `Balanced vs Skewed BST`).
  - **Launched LIVE `#graph-quest` workbench** replacing the static `"Opens in Week 12"` placeholder: **Tab 1 (Week 12 Sensor Network BFS vs DFS)** with 3 presets, side-by-side Adjacency List & Matrix, BFS/DFS toggle, `"Late-visited bug"` duplicate-flooding toggle, Step/Play/Pause/Reset, live Queue/Stack/Visited/Components readouts; **Tab 2 (Week 13 8×10 Robot Occupancy Grid Unweighted BFS)** with clickable wall/Start/Goal editor, 3 presets (`Open Corridor`, `U-Trap`, `Unreachable Dock`), wave distance rings, parent arrows, shortest-path highlight, and Year 3 AA scope callout.
- **`pyquest/engine/project-lab.js`:** Added `parsePublicSampleToDataset(project)` in Preview Mode converting CSV/pipe/grid/JSON `publicSample` strings into structured `dict`s matching step `run_step(dataset)` contracts.
- **`pyquest/engine/review-bridge.js` & `teacher-mode.js`:** Confirmed `classes_primer` at `week: 2`; replaced hardcoded `"coming_soon"` fallback in `teacher-mode.js` with `PQCourseRegistry.get(cid)?.status || "ready"`.
- **`pyquest/packs/dsa/algo-arena.js`:** Sorting Arena defaults Insertion Sort vs Merge Sort, marks Selection/Bubble `(Optional)`, and notes Merge Sort's $O(n)$ auxiliary buffer; Hash Depot (`m = 11`) shows both active $\alpha = \text{stored}/m$ and effective $\alpha_{\text{eff}} = (\text{stored} + \text{DEL})/m$; BST Sandbox enforces empty `-1` / leaf `0` height.

#### Phase 7B — Complete W1–W14 Campaign Banks, Registry Wiring & Manifest Merge
- **`pyquest/packs/dsa/bank-w01-w04.js` (W2–W4 polish):** Capped W2–W4 CORE at **50 min/week**; unified `DynamicArray`, `LinkedList`/`RobotTrail`, `Stack`/`RingBuffer`/`JobQueue`/`DualStackUndo`; **fixed `dsa-w04-chal-beat-pop0`** prompt & `driverTemplate` (`drained = drain_sensor_queue(readings)`, removing contradictory `"exact FIFO sum"` wording); fixed all 9 UI button labels (`"Run & Measure"`, `"Trace My Code"`).
- **`pyquest/packs/dsa/bank-w05-w09.js` (NEW):** Authored **47 top-level items** (+ 45 checkpoint sub-items) and **5 coach topics** (`recursion`, `binary_search`, `sorting`, `hashing`, `heap_pq`) for Weeks 5–9, all passing strict 4-part rules with CORE budgets **45–50 min** (`W05 45m`, `W06 45m`, `W07 50m`, `W08 50m`, `W09 50m`).
- **`pyquest/packs/dsa/bank-w10-w14.js` (NEW):** Authored **48 top-level items** (+ 45 checkpoint sub-items) and **5 coach topics** (`trees`, `bst`, `graphs`, `grid_bfs`, `capstone`) for Weeks 10–14 (`structureType: "graph"` for W13 grid tasks), with CORE budgets **35–50 min** (`W10 50m`, `W11 50m`, `W12 50m`, `W13 45m`, `W14 35m` light for 2 h presentations).
- **`pyquest/packs/registry.js`:** Registered all 6 DSA scripts in `COURSES.dsa.scripts` in exact load order (`bank-w01-w04.js`, `bank-w05-w09.js`, `bank-w10-w14.js`, `algo-arena.js`, `projects-catalog.js`, `manifest.js`) while keeping `pyquest/dsa/index.html` untouched.
- **`pyquest/packs/dsa/manifest.js`:** Merged all 3 banks into **135 top-level items + 126 checkpoint sub-items = 261 unique campaign IDs** (+ 8 diagnostic items = **269 total `dsa-*` IDs**) and **17 coach topics** (`45 build_structure`, `21 trace_structure`, `25 measure_ops`). Marked **all 14 weeks `status: "ready"`**, fixed **Week 7 `midterm: true`**, bumped version to `"2026-dsa-w01-w14"`, updated `classes-ready` badge (`dsa-w02-classes-1 && dsa-w02-classes-2`) and added `grid-navigator` badge (`dsa-w13-build-shortest-path`), updated `#graph-quest` tile to `"Graphs & Grid BFS"`, and aligned W14 intro to `FastLogIndexer` and the 12-project hub.
- **`pyquest/packs/dsa/WEEKS_5_14_BLUEPRINT.md`:** Regenerated into the complete public-safe **W1–W14 Item ID & Grader Contract Manifest** (0 answer/solution leaks).

---

### Phase 8 — Project Starter Repairs, 12 Project Pages, Meta Pages, Exam-Prep & English `content.md` (`f06007e`)
- **`pyquest/packs/dsa/projects-catalog.js`:**
  - Repaired the critical `SyntaxError: unterminated triple-quoted string literal` (12 deleted lines each) in `#01 robot-scheduler` and `#03 sensor-indexer` top-level `starterCode` — verifying **12/12 top-level + 60/60 step starters** pass Python `ast.parse()`.
  - Stripped premature `import heapq` and unused `from collections import deque` from all 12 `w04_naive` starters.
  - Fixed `#08 factory-network` (`O(1)` expected adjacency-list lookup + `O(deg(u) log deg(u))` sort), qualified all `O(1)` hash claims as `expected`, replaced `"prove"`/`"exact"` overclaims, and fixed leaked `&plusmn;` entity.
- **All 12 `spring/dsa/projects/*.html` + `spring/dsa/projects/index.html`:**
  - Escaped all **104 raw `<` characters** inside `<pre><code>` blocks as `&lt;` across all active HTML files (eliminating the root cause of the catalog regex crash).
  - Fixed complexity tables (`gcode-editor.html`: `O(n + k log k)` and `O(h)` balanced/worst BST; `fast-log-indexer.html`: `O(n log n)` sort + `O(n)` midpoint BST build noting `O(n^2)` naive sorted-insert + `O(V + E + d log n + k)`; `warehouse-robot.html` and all others: `O(1)` expected hash ops, `"Measured Evidence Required"`).
  - Added 10-line **Pattern Hint** callouts inside `vibration-spike.html` (Monotonic Deque) and `welding-queue.html` (Monotonic Stack).
  - Added uniform **Scope Boundary — Unweighted Graphs Only (Year 3 AA Handoff)** callouts to all 12 project pages and added the **8 Engineering Justification Questions** + unified 5-milestone schedule & grading policy to `projects/index.html`.
- **Course Meta & Exam-Prep (`spring/dsa/{index,syllabus,print}.html`, `exam-prep/{index,midterm,final}.html`, `content.md`):**
  - Unified topbar, assessment policy (Midterm 50% / Final 50%; Project 30% milestones / 30% random demos / 40% final live + Mandatory Pass Rule), 5-milestone schedule, and `1 h lecture · 50 m PyQuest CORE · 1 h studio` split across every hub page.
  - Fixed `index.html:365` archived-pages blurb and moved legacy `web/Week_05_P1..P4` links cleanly into `.older-pages`.
  - Fixed Master Big-O tables in `print.html` (unified KaTeX math) and `exam-prep/index.html` (added `amortized`, `expected`, `O(n)` worst-case on Hash insert/delete, `O(h)` on BST, `O(log n + k)` on ranges) and added deep links to PyQuest checkpoints, `#algo-arena`, and `#graph-quest`.
  - Rewrote **`spring/dsa/content.md`** completely in **100% English** (0 Turkish characters) matching active `syllabus.html`, the 12-project model, 4-tool measurement discipline, and 14-week live PyQuest campaign.

---

### Phase 9 — Companion Colab Notebooks (`Week_01.ipynb`–`Week_14.ipynb`) & Instructor/Alignment Documentation
- **Companion Notebooks (`spring/dsa/notebooks/Week_01.ipynb`–`Week_14.ipynb`, CG-10):** Upgrading all 14 notebooks from passive pre-solved demos (6–12 cells, 0 `# TODO` tasks) into active 10–14 cell Colab labs with canonical Section 5 API parity (W1 zero OOP + `set` from scratch; W2 `DynamicArray` / zero `@property`; W3–W14 exact signatures), 2–3 guided `# EXERCISE (TODO)` + `assert` tasks per notebook, multi-trial `time.perf_counter()` benchmarks alongside manual dominant-op counters, PyQuest deep links, Week Summaries, and conceptual Exit Questions (100% English, 0 `time.time()`).
- **Documentation & Verification Artifacts (Deliverables #12–#13 + Alignment Verification):**
  - Created `spring/dsa/DSA_INSTRUCTOR_GUIDE.md` — full course operational playbook and 14-week teaching playbook (all 10 required instructor elements per week, ≤72-ch whiteboard diagrams, runnable canonical live-code + `assert`s, exact PyQuest CORE budgets and 3-variant checkpoint breakdowns).
  - Created `spring/dsa/DSA_CHANGELOG.md` — this structured phase-by-phase changelog, bug-fix ledger, and file manifest.
  - Appended Section 6 to `spring/dsa/DSA_SPRING_PYQUEST_MAP.md` — Post-Redesign Spring ↔ PyQuest Alignment Verification Matrix confirming 100% `ALIGNED` across all 14 weeks (`bank-w01-w04.js`, `bank-w05-w09.js`, `bank-w10-w14.js`, `#trace-it`, `#complexity-lab`, `#algo-arena`, live `#graph-quest`, `#projects`).

---

### Wave 4 — Technical QA & 4-Persona Pedagogical Hardening (CG-11 & CG-12)
Executed full technical QA (`curriculum-validator.mjs`, `security-scan.mjs`, `platform-smoke.mjs`, `e2e-platform.mjs`, `audit_links.py`, Playwright responsive/print sweeps) alongside an independent 4-Persona Pedagogical Audit (Weak Student, Average Student, Strong Student, Instructor), then resolved all 7 blocking defects (`B1`–`B7`), all 5 minor polish items (`M1`–`M5`), and the 3 strictly scoped platform-test updates:

#### Scoped Automated Test Updates (Zero Relaxation of Security/Boundary Checks)
1. `tools/platform-tests/curriculum-validator.mjs` (`L1146–1153`): Evolved `dsa` expected `builtWeeks` from `[1, 2, 3, 4]` to `[1..14]` (keeping `cp2` unchanged at `[1..4]`).
2. `tools/platform-tests/e2e-platform.mjs` (`L5550–5595` & `L1484`): Evolved Suite 11A to verify `#world-w1` has zero OOP (`dsa-w01-onboard` + `dsa-w01-measure-list-vs-set`) and `#world-w2` / `#play-build-dsa-w02-classes-1` hosts Python Classes Primer + Watch My Object; evolved Suite 8E `s-dsa-review` submitted-checkpoint fixture `[1..4]` → `[1..14]` so Tier 4 CP1 review reaches live W1–W14 state.
3. `tools/platform-tests/e2e-platform.mjs` (`L5735–5762`): Evolved Suite 11C `#graph-quest` test from static `"Opens in Week 12"` placeholder to live interactive Network BFS/DFS SVG + 8×10 Robot Occupancy Grid BFS verification.

#### Blocking Fixes (`B1`–`B7`)
- **B1 — W8 `stable_hash` Canonical Alignment (`spring/dsa/w8/index.html`):** Replaced untaught `& 0x7FFFFFFF` bitwise hashing across all 5 code blocks with canonical `h = (h * 31 + ord(ch)) % capacity`, eliminating bucket-index divergence against `Week_08.ipynb`, `DSA_INSTRUCTOR_GUIDE.md`, and PyQuest (`dsa-w08-code-stable-hash`, `dsa-w08-build-chaining`, `dsa-w08-chk-v1-c1`).
- **B2 — W9 Untaught `@classmethod` Removal & `heapify_list` Contract (`spring/dsa/w9/index.html`, `spring/dsa/notebooks/Week_09.ipynb`, `spring/dsa/DSA_INSTRUCTOR_GUIDE.md`):** Removed untaught `@classmethod def from_list(cls, items)`; implemented standalone bottom-up `heapify_list(items) -> list` returning a valid plain min-heap `list` (matching PyQuest `dsa-w09-chal-build-heap` 1-to-1) plus plain helper `build_min_heap(items) -> MinHeap`.
- **B3 — W10 `O(n)` DFS Traversal Pattern (`spring/dsa/w10/index.html` Lab 10.2, `spring/dsa/DSA_INSTRUCTOR_GUIDE.md`):** Replaced `O(n^2)` list concatenation (`+`) in `postorder`/`preorder` with canonical `O(n)` `out = []` + inner `_walk(node)` `out.append(node.value)`.
- **B4 — W10 Checkpoint CORE-Only Alignment (`pyquest/packs/dsa/bank-w10-w14.js` `dsa-w10-chk-v2-q1`, `spring/dsa/DSA_INSTRUCTOR_GUIDE.md`, `pyquest/packs/dsa/WEEKS_5_14_BLUEPRINT.md`):** Replaced CHALLENGE-only `tree_diameter(root)` question with strictly CORE-aligned DFS `O(h)` call-stack space vs BFS `O(w)` queue space (zero forbidden answer-leakage keys).
- **B5 — W11 `bst_from_sorted` Return-Type Unification (`spring/dsa/w11/index.html` Lab 11.3):** Aligned Lab 11.3 `bst_from_sorted(sorted_vals)` to return a `BST` instance (matching Lab 11.2, `Week_11.ipynb`, and PyQuest) and pass `tree.root` to `range_query`.
- **B6 — W3–W14 Section 06 PyQuest Practice Path & Hero Chips (`spring/dsa/w3..w14/index.html`):** Synced all Section 06 cards (exact `dsa-wXX-...` IDs, CORE/PRACTICE/CHALLENGE placements, durations including W3/W4 PRACTICE `35m`) and W5/W6 hero chips (`45m PyQuest CORE`) verbatim with shipped `bank-w01-w04.js`, `bank-w05-w09.js`, and `bank-w10-w14.js`.
- **B7 — Broken Relative Markdown Links (`spring/dsa/DSA_PREREQUISITE_MATRIX.md` Section 5.2):** Fixed all 39 relative links (`../../../fall/cp1/web/Week_XX.html` → `../../fall/cp1/web/Week_XX.html`, `../../cp2/wN/` → `../cp2/wN/`) and added a 1-line note on the extra `../` inside `spring/dsa/wN/index.html`, achieving **0 missing local files across all of `spring/dsa/`** in `tools/audit_links.py`.

#### Minor Polish Fixes (`M1`–`M5`)
- **M1 (`spring/dsa/projects/fast-log-indexer.html`, `pyquest/packs/dsa/projects-catalog.js`):** Replaced untaught `@property def ops(self)` on Project 07 `FastLogIndexer` with a plain `self.ops = 0` attribute (updated alongside `self.build_ops` / `self.query_ops`, zero `@property` across all 12 projects).
- **M2 (`spring/dsa/DSA_INSTRUCTOR_GUIDE.md` W14):** Updated `FastLogIndexer` live-code example from `build(records)` to canonical `ingest(record)` + `_ensure_sorted()` (matching `w14/index.html`, `Week_14.ipynb`, and `dsa-w14-build-log-indexer`) and qualified `by_sensor` as `O(1)` expected bucket lookup + `O(k)` list copy.
- **M3 (`spring/dsa/w14/index.html`):** Harmonized the 8 Engineering Justification Questions verbatim with `spring/dsa/projects/index.html` (explicitly asking for *alternative considered* and *why rejected*).
- **M4 (`spring/dsa/w4/index.html` Lab 4.3):** Added `peek()` and `is_empty()` with `assert`s to `JobQueue` (matching `dsa-w04-prac-deque-queue` & `dsa-w04-chk-v2-c1`).
- **M5 (`pyquest/engine/dsa-labs.js`, `spring/dsa/projects/gcode-editor.html`, `spring/dsa/projects/teach-pendant.html`):** Updated Complexity Lab series label to `"set build + lookup O(n+m) exp."` and qualified `list`-backed stack push/pop as `O(1) amortized`.

- **Out-of-Repo Private Vault Note (CG-12):** Because `pyquest/.private/` is gitignored, `pyquest/packs/dsa/WEEKS_5_14_BLUEPRINT.md` supplies the exact public-safe ID and grader contract manifest for seeding server-side `teacher_answer_keys` and `grader_cases` in Supabase outside git (including the Wave 4 CORE-aligned `dsa-w10-chk-v2-q1` update).

---

## Verified Bug Fix Ledger

| Bug ID | Severity | File(s) | Defect Fixed |
| :---: | :---: | :--- | :--- |
| **B-01** | **CRITICAL** | `pyquest/packs/dsa/projects-catalog.js` (`#01 robot-scheduler`, `#03 sensor-indexer`) | Fixed `SyntaxError: unterminated triple-quoted string literal` (restored 12 lines per project deleted by `<[^>]+>` eating unescaped `<=` through `->`). |
| **B-02** | **MEDIUM** | 16 active HTML files under `spring/dsa/` | Escaped all **104 raw `<`** characters inside `<pre><code>` blocks as `&lt;` (root cause of B-01). |
| **B-03** | **CRITICAL** | `pyquest/packs/dsa/bank-w01-w04.js` (`dsa-w04-chal-beat-pop0`) | Resolved prompt vs starter return-type contradiction (`"exact FIFO sum"` vs returning `out` list); aligned prompt & driver (`drained = drain_sensor_queue(readings)`) cleanly to FIFO list contract. |
| **B-04** | **HIGH** | `pyquest/engine/deck-mastery.js` (`resolveItemFormat`) | Stopped `build_structure`, `trace_structure`, and `measure_ops` from collapsing into `"code"`, restoring `minFormats: 2` mastery calculations. |
| **B-05** | **HIGH** | `pyquest/packs/dsa/manifest.js` (Week 7) | Fixed `midterm: false` → **`midterm: true`** on Week 7 so Midterm W1–W7 scope is consistent everywhere. |
| **B-06** | **MEDIUM** | `spring/dsa/w9/index.html` | Fixed duplicate `<span class="sec-num">07</span>` on Exercises & Self-Check → strictly incrementing `01`..`08`. |
| **B-07** | **MEDIUM** | `spring/dsa/w14/index.html` | Replaced impossible Week 14 `"Due before next class in PyQuest"` deadline with `"Final Milestone 5 & Live Presentations (w14_bench — Submit in Week 14 Session)"`. |
| **B-08** | **MEDIUM** | `pyquest/engine/project-lab.js` | Added `parsePublicSampleToDataset(project)` so Preview Mode passes a structured `dict` (not raw CSV `str`) to `run_step(dataset)`. |
| **B-09** | **MEDIUM** | `pyquest/packs/dsa/bank-w01-w04.js` | Aligned all 9 UI prompt button labels to exact engine buttons (`"Run & Measure"`, `"Trace My Code"`). |
| **B-10** | **MEDIUM** | `pyquest/engine/dsa-labs.js` (`TraceStructureTask`) | Added draft persistence (`S.drafts`), `S.itemFailures`, `PQCoach`, `prereqReview`, and `self_missing` tips to Trace code-fix mode. |
| **B-11** | **MEDIUM** | `pyquest/packs/dsa/manifest.js` & `review-bridge.js` | Aligned `classes_primer` to `week: 2` everywhere and updated `classes-ready` badge predicate to `dsa-w02-classes-1 && dsa-w02-classes-2`. |
| **B-12** | **LOW** | `pyquest/packs/dsa/bank-w01-w04.js` (`coach.benchmark`) | Replaced single-call lookup timing example with a 1,000-query batch timing loop consistent with its own pitfall warning. |
| **B-13** | **LOW** | `pyquest/engine/teacher-mode.js` | Replaced hardcoded `"coming_soon"` fallback with `PQCourseRegistry.get(cid)?.status || "ready"`. |
| **B-14** | **LOW** | `spring/dsa/index.html:365` | Corrected false archived-pages blurb (archived `web/` pages already had Linked Lists & Grid Paths; true divergence is obsolete ungraded/4-notebook policy) and moved `web/Week_05_P1..P4` into `.older-pages`. |

---

## Complexity & Measurement Model Corrections Summary

1. **Duplicate Sensor ID Challenge (`dsa-w01-chal-beat-duplicates`):** Removed `sorted(dups)` so returning unique repeats in first-repeat order is genuinely **$O(n)$ expected** (explicitly noting that sorting $k$ repeats raises complexity to **$O(n + k \log k)$ expected**, worst-case **$O(n \log n)$**).
2. **Two-Input `list` vs `set` Lookup:** Standardized **$O(m \cdot n)$ worst-case** vs **$O(n + m)$ expected** (noting $O(n^2)$ vs $O(n)$ expected as the $m = n$ special case) and separated upfront `set(data)` build cost ($n$) in `w1/index.html` instead of hardcoding `set_ops = 1`.
3. **Required Big-O Qualifiers Everywhere:**
   - `set` / `dict` / hash tables → **`O(1)` expected** (`O(1)` amortized expected on resize insert; **`O(n)` worst-case** under collisions).
   - `DynamicArray.append` & `list`-backed `Stack.push` → **`O(1)` amortized** (`O(n)` worst-case resize); fixed `dsa-w02-concept-amortized` hint (`<= 2n - 2 < 2n`).
   - Unbalanced `BST` → **`O(h)` (`O(\log n)` balanced / `O(n)` worst-case)** across `w11`, `w14`, `print.html`, `exam-prep/`, `gcode-editor.html`, and `fast-log-indexer.html` (explicitly warning about $O(n^2)$ naive build on sorted timestamps/G-code lines).
   - Output-sensitive bounds → **`O(\log n + k)`** on range extraction (`w6`, `w14`, `print.html`), **`O(n + k \log k)`** on `gcode-editor.html`, and **`O(1)` expected bucket + `O(\deg(u) \log \deg(u))` sort** on `factory-network`.
4. **Honest Measurement Framing (40+ strings cleaned):** Replaced all `"exact operation counts"` and `"benchmarks prove Big-O"` overclaims across `dsa-labs.js`, `manifest.js`, all 3 banks, `algo-arena.js`, `projects-catalog.js`, `WEEKS_5_14_BLUEPRINT.md`, `spring/dsa/w1..w14`, meta/exam/project pages, and `content.md` with **estimated operation cost (PyQuest cost model)**, **empirical verification / measured evidence**, and the embedded **4-tool Student Measurement Note**. Replaced hardcoded W3 opcounts (`n + 1`, `2`) and pre-sorted W14 opcounts with genuinely instrumented shifting and sorting loops; noted Merge Sort's $O(n)$ auxiliary buffer in Sorting Arena and exposed effective occupancy $\alpha_{\text{eff}} = (\text{stored} + \text{DEL}) / m$ in Hash Depot.

---

## Complete Modified & Created File Manifest

| Area | Action | Exact Repository Paths | Count |
| :--- | :---: | :--- | :---: |
| **Audits, Plan & Instructor Docs** | NEW | `spring/dsa/{DSA_AUDIT, DSA_PREREQUISITE_MATRIX, DSA_SPRING_PYQUEST_MAP, DSA_COMPLEXITY_AUDIT, DSA_MEASUREMENT_MODEL, DSA_REDESIGN_PLAN, DSA_INSTRUCTOR_GUIDE, DSA_CHANGELOG}.md` | 8 |
| **Spring Weekly Lessons** | MOD | `spring/dsa/w1/index.html` – `spring/dsa/w14/index.html` | 14 |
| **Spring Meta & Exam Prep** | MOD | `spring/dsa/{index.html, syllabus.html, print.html, content.md}`, `spring/dsa/exam-prep/{index.html, midterm.html, final.html}` | 7 |
| **Spring Projects Hub & Specs** | MOD | `spring/dsa/projects/index.html` + all 12 `spring/dsa/projects/{robot-scheduler, gcode-editor, sensor-indexer, warehouse-robot, vibration-spike, parts-inventory, fast-log-indexer, factory-network, elevator-controller, welding-queue, teach-pendant, parcel-conveyor}.html` | 13 |
| **Companion Colab Notebooks** | MOD (Phase 9) | `spring/dsa/notebooks/Week_01.ipynb` – `spring/dsa/notebooks/Week_14.ipynb` | 14 |
| **PyQuest Shared Engine** | MOD | `pyquest/engine/{deck-mastery.js, dsa-labs.js, project-lab.js, review-bridge.js, teacher-mode.js}` | 5 |
| **PyQuest DSA Pack & Registry** | NEW / MOD | `pyquest/packs/registry.js`, `pyquest/packs/dsa/{manifest.js, bank-w01-w04.js, algo-arena.js, projects-catalog.js, WEEKS_5_14_BLUEPRINT.md}` (MOD) + `pyquest/packs/dsa/{bank-w05-w09.js, bank-w10-w14.js}` (NEW) | 8 |
| **Platform Tests (Wave 4 Scoped Updates)** | MOD (Wave 4) | `tools/platform-tests/{curriculum-validator.mjs, e2e-platform.mjs}` (3 strictly scoped evolutions) | 2 |
| **Untouched Safety Zones** | PRESERVED | `fall/`, `spring/cp2/`, `spring/phy102/`, `aa/`, `spring/dsa/web/`, `pyquest/dsa/index.html` (`0` bytes changed) | — |
