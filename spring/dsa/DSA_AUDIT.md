# Data Structures & Algorithms (DSA) — Authoritative Phase 0–1 Course & Platform Audit

**Course:** Data Structures and Algorithms with Python for Mechatronics Engineering (ISTUN, Year 2 Spring, 14 Weeks, 3 h/wk)  
**Repository:** `/Users/arf/.gemini/antigravity/scratch/courses`  
**Working Branch:** `spring/dsa-course-overhaul`  
**Phase 0 Baseline Commit (`main`):** `99e411b427f558eb7f4ddd8da724db391241fd7c` (`99e411b`)  
**Audit Precedence Rule:** Active `spring/dsa/` HTML lessons, active `pyquest/packs/dsa/` definitions, and active CP1/CP2/AA routes override archived legacy pages (`spring/dsa/web/`, `spring/dsa/content.md`, `aa/scope/`).  
**Supporting Phase 1–2 Detailed Reports:**
- `spring/dsa/DSA_PREREQUISITE_MATRIX.md` (38-skill CP1 → CP2 → DSA → AA matrix & 14 verified hidden-prerequisite violations)
- `spring/dsa/DSA_SPRING_PYQUEST_MAP.md` (54-file inventory, 82-row Spring ↔ PyQuest alignment map, 18-section template & workload audit)
- `spring/dsa/DSA_MEASUREMENT_MODEL.md` (`PQ_HARNESS` technical dissection, empirical blind-spot tests, baseline platform test results, student measurement guide)
- `spring/dsa/DSA_COMPLEXITY_AUDIT.md` (complete algorithmic complexity & benchmark-overclaim audit across Spring DSA and PyQuest)

---

## 1. Phase 0 Snapshot & Repository Safety Boundaries

| Property | Verified Baseline Value |
| :--- | :--- |
| **Repository root** | `/Users/arf/.gemini/antigravity/scratch/courses` |
| **Active branch** | `spring/dsa-course-overhaul` (branched cleanly from `main` at `99e411b427f558eb7f4ddd8da724db391241fd7c`) |
| **`main` preservation** | Untouched (`99e411b427f558eb7f4ddd8da724db391241fd7c`); zero history rewrites |
| **Strictly untouched folders** | `fall/` (incl. `fall/cp1/`), `spring/cp2/`, `spring/phy102/`, `aa/` — `git diff main -- fall/cp1/ aa/` is verified `0` bytes |
| **Scoped overhaul targets** | `spring/dsa/` (active HTML, notebooks, `content.md`), `pyquest/packs/dsa/`, `pyquest/packs/registry.js`, targeted shared engine fixes in `pyquest/engine/{deck-mastery,dsa-labs,review-bridge,project-lab,teacher-mode}.js`, and intentional test evolutions in `tools/platform-tests/` |

### Baseline Automated Test Suite Status (Before Overhaul)

| Test Suite | Baseline Result | DSA / Platform Details |
| :--- | :--- | :--- |
| `node tools/platform-tests/curriculum-validator.mjs` | **76/79 PASS** (3 FAIL, 5 WARN) | **100% of DSA checks PASS** (42 manifest items, 38 graded IDs, 12 projects / 60 steps, 0 public leaks, strict 4-part rule on W1–W4). The 3 failures are exclusively CP1 vault checks expecting gitignored `pyquest/.private/platform-migration.sql` (absent in public clone). |
| `node tools/platform-tests/security-scan.mjs` | **179/181 PASS** (2 FAIL) | All DSA isolation, RLS/RPC, and zero-leak checks PASS. The 2 failures are absent gitignored `.private/platform-migration.sql` and live Supabase URL/publishable key in `pyquest/config.js` vs empty-placeholder check. |
| `node tools/platform-tests/platform-smoke.mjs` | **47/50 PASS** (3 FAIL) | **All 28 Playwright E2E checks PASS** (0 console/page/network errors across CP1, CP2, DSA, Teacher switching, all 7 DSA routes). The 3 failures are `pyquest/config.js` live credentials and absent legacy CP1 `.private/supabase-complete-migration.sql`. |
| `node tools/platform-tests/verify-pack-solutions.mjs --course dsa` | **SKIP (exit 0)** | Clean public-CI skip (`pyquest/.private/` absent). |
| `python3 tools/audit_links.py` | **0 DSA/PyQuest errors** | 0 broken local links, anchors, or Colab URLs across all 35 `spring/dsa/` HTML files and `pyquest/`. (1,181 repo-wide errors are strictly in untouched legacy folders.) |
| Static Python & Lab Execution Audit | **100% Spring cells OK; 2 CRITICAL catalog crashes** | 14/14 `opcount-widget` `data-preview` tables match `count_ops(n)`; 26/26 non-matplotlib `py-cell` labs pass all `assert`s; 78/78 notebook code cells and 12/12 HTML project skeletons pass `ast.parse`; **2/12 `projects-catalog.js` top-level starters fail `ast.parse` (`SyntaxError`)**. |

---

## 2. Active vs Archived Source Map

### 2.1 Active Course & Platform Sources (Canonical)

| Layer | Repository Path(s) | Count | Role & Current State |
| :--- | :--- | :---: | :--- |
| **Spring DSA Hubs & Meta** | `spring/dsa/{index.html, syllabus.html, print.html}` | 3 | English course landing page, official syllabus, and 14-week printable reference packet. Built on shared `spring/assets/{spring.css, spring-ui.js, spring-pyodide.js, spring-opcount.js}` (`data-course="dsa"`, violet `#6d28d9`). |
| **Spring DSA Weekly Notes** | `spring/dsa/w1/index.html` – `w14/index.html` | 14 | English single-column interactive weekly lessons with Pyodide `[data-py-cell]` labs, `[data-opcount]` plots, leveled `.exercise-bank`, and `.self-check` items. |
| **Spring DSA Projects** | `spring/dsa/projects/index.html` + 12 project specs (`robot-scheduler`, `gcode-editor`, `sensor-indexer`, `warehouse-robot`, `vibration-spike`, `parts-inventory`, `fast-log-indexer`, `factory-network`, `elevator-controller`, `welding-queue`, `teach-pendant`, `parcel-conveyor`) | 13 | Active 12-project random-draw catalog with 5 milestones (`W4`, `W7–8`, `W9–11`, `W12–13`, `W14`), public practice samples, and syntax-valid `# TODO` Python skeletons. |
| **Spring DSA Exam Prep** | `spring/dsa/exam-prep/{index.html, midterm.html, final.html}` | 3 | English Midterm (W1–W7) and Final (W1–W14) study guides, worked problems, and mock quizzes. |
| **Companion Colab Notebooks** | `spring/dsa/notebooks/Week_01.ipynb` – `Week_14.ipynb` | 14 | 100% English Colab notebooks mirroring lesson code, currently pre-solved demos (0 `# TODO` tasks) thinning to 6 cells in W10–W14. |
| **PyQuest Entry Shell & Registry** | `pyquest/dsa/index.html`, `pyquest/packs/registry.js` | 2 | Minimal Entrance Gate shell (`window.__PQ_BOOT__ = { basePath: "../", entryCourse: "dsa" }`) — **zero pack `<script>` tags loaded before gate verification**; scripts are declared exclusively in `registry.js` (`COURSES.dsa.scripts`). |
| **PyQuest DSA Course Pack** | `pyquest/packs/dsa/{manifest.js, bank-w01-w04.js, algo-arena.js, projects-catalog.js, WEEKS_5_14_BLUEPRINT.md}` | 5 | W1–W4 + CP1/CP2 warm-up diagnostic + 4 Algorithm Arena labs + 12-project catalog live (`status: "ready"`); W5–W14 currently `status: "coming_soon"` with 0 live missions. |
| **PyQuest Shared Engine** | `pyquest/engine/{pyquest-core.js, dsa-labs.js, deck-mastery.js, review-bridge.js, project-lab.js, teacher-mode.js}` | 6 | Houses `PQ_HARNESS`, BUILD/WATCH/MEASURE tasks, SVG renderers (already supporting all 14 weeks' structures!), `#graph-quest` placeholder, mastery format resolver, and cross-course review bridge. |

### 2.2 Archived & Stale Files (Must Remain Preserved Where Tested)

| File(s) | Status | Language | Why It Is Archived & Why `web/` MUST NOT Be Deleted |
| :--- | :--- | :--- | :--- |
| `spring/dsa/web/DSA_Course_Dashboard.html` | **ARCHIVED** | English | Superseded monolithic dashboard reflecting the obsolete ungraded-practice / 4-notebook / W1-Classes-Primer policy. **MUST NOT BE DELETED:** actively tested by `tools/platform-tests/platform-smoke.mjs:784` (`href="../../../pyquest/dsa/"`) and `tools/platform-tests/e2e-platform.mjs:5846–5920` (14 non-empty weeks, 0 `time.time()`, 0 AA overlap, ISTUN footer), and linked by `aa/tools/{build_legacy.py, course_reference.html, engineering.html, weeks/w14.html}` (under untouched `aa/`). |
| `spring/dsa/web/DSA_Syllabus.html` | **ARCHIVED** | English | Superseded standalone syllabus from the ungraded-practice era. **MUST NOT BE DELETED:** actively tested by `platform-smoke.mjs:785` and `e2e-platform.mjs:5879–5920`. |
| `spring/dsa/web/Week_05_P1..P4_*.ipynb` (4 files) | **ARCHIVED** (legacy reference) | English | Legacy 4-project studio notebooks (G-Code Validator, Vibration Spike Detector, Robotic Arm Undo/Redo, Welding Task Scheduler). Still linked from `index.html:340–355` (incorrectly promoted alongside active 12-project hub), `w4`, `w9`, `w14`, `projects/index.html`, and 4 project specs. Keep files in place (avoid breaking any external bookmarks), demote links clearly into `.older-pages` / optional archived reference. |
| `spring/dsa/content.md` | **STALE / DRIFTED** | **Turkish** (+ EN headers) | Outdated Turkish course outline asserting ungraded practice, W1 Classes Primer Part 1, and linking `web/DSA_Syllabus.html`. Must be rewritten in clean English aligned with active `syllabus.html` and the 12-project model. |

> **Factual Error in Active Page (`spring/dsa/index.html:365`):** The `.older-pages` blurb falsely states that `web/DSA_Course_Dashboard.html` and `web/DSA_Syllabus.html` *"reflect the earlier topic order before Linked Lists and Robot Grid Paths were added."* Both archived pages already include Week 03 Linked Lists and Week 13 Grid Paths; their true divergence is the obsolete ungraded-practice / 4-notebook / W1-Classes-Primer policy.

---

## 3. Current Curriculum & Prerequisite Gaps

Verified directly against active CP1 (`fall/cp1/`), active CP2 (`spring/cp2/`), and active AA (`aa/`) sources (`DSA_PREREQUISITE_MATRIX.md`):

1. **0% Python OOP (`class`) in CP1 and CP2 (`CRITICAL`):** Neither CP1 nor CP2 teaches `class`, `__init__`, `self`, instance attributes, methods, `__repr__`, `__len__`, or `__getitem__` (CP2 W8 mentions "object-oriented" solely for Matplotlib's `fig, ax` API). Every Python class construct is **100% NEW DSA MATERIAL**.
2. **Severe Week 1 OOP Clash (`CRITICAL`):** Active `spring/dsa/w1/index.html:100` teaches **zero classes** and explicitly defers OOP to Week 2 (*"Before we build custom data-structure classes in Week 2..."*), and `pyquest/engine/review-bridge.js:79` assigns `classes_primer` to **Week 2**. Yet PyQuest W1 (`bank-w01-w04.js`, `manifest.js:43,115`) requires Python classes in **3 of 5 CORE missions** (`dsa-w01-classes-1`, `dsa-w01-trace-lookup`, `dsa-w01-build-fault-registry`), **2 of 3 PRACTICE missions**, and **all 3 CHECKPOINT variants** — including `__len__` (assigned to Week 2 in `manifest.js:141–145`) and unintroduced `set.discard()`!
3. **0% Dedicated Python `set` Lesson in CP1 and CP2 (`HIGH`):** CP1 never teaches `set` (only boilerplate `done = set(practiced)` in notebook headers); CP2 has zero dedicated `set` week/outcome (incidental use only in W5/W6/W10/W12–W14; 0 coverage in CP2 PyQuest W1–W4). Therefore `set` is **NEW DSA MATERIAL** that must be taught from scratch in DSA W1 from the repeated-membership requirement (`set()`, `.add()`, `.discard()`, `in`, uniqueness, hashability) and **never** tested in the CP1/CP2 prerequisite diagnostic. `w1/index.html:118–120,163` currently gives `set` 1 table row and jumps directly into an unintroduced set comprehension (`{sid for sid, _, _ in logs}`).
4. **Premature Formal Asymptotics in Week 1 (`HIGH`):** `w1/index.html:198–199, 279` injects AA-level formal $(c, n_0)$ Big-O inequality notation ($T(n) \le c \cdot g(n)\ \forall n \ge n_0$) and log-log power-law slopes ($y = c \cdot n^k$), and assesses $O(\log n)$ and $O(n \log n)$ ratios before students ever build binary search (W6) or merge sort (W7).
5. **Week 2 Untaught Dunder & Decorator Gaps (`HIGH`):** PyQuest W2 CORE/CHECKPOINT (`dsa-w02-classes-2`, `dsa-w02-build-dynarray`, `dsa-w02-chk-v0-c1`, `dsa-w02-chk-v2-q2`) requires `__getitem__(self, index)` and `@property`, neither of which is taught in `spring/dsa/w2/index.html`, CP1, or CP2. Both `w2/index.html:169,522` and PyQuest W1 also use `{x!r}` format conversion without explanation, and `w2:620` cites untaught `__str__`.
6. **Week 2–3 Missing Object-Reference Mental Model Bridge (`HIGH`):** CP1 W6 teaches list aliasing (`alias = raw`), yet DSA W2–W3 never explicitly bridges list aliasing to custom object references (`a -> [10]`, `b -> [20]`, `a.next -> b`) before jumping into `self.head = new_node` and `cur = cur.next`. W3 Ex 5 (`w3:606`) also introduces Floyd's slow/fast cycle algorithm without scaffolding.
7. **Week 9 → Week 10 Tree Terminology Sequence Inversion (`HIGH`):** `w9/index.html` (Heaps) uses **69 binary-tree vocabulary references** (`complete binary tree`, `root`, `parent`, `child`, `leaf`, `non-leaf`, `level`, `tree height`, `left/right subtrees`, `Node` pointers) **one full week before** `w10/index.html:98` defines Tree Vocabulary!
8. **Untaught Python Idioms Silently Leaking Into Core Code (`MEDIUM`):**
   - `yield (nr, nc)` generator in `w13/index.html:108` (`free_neighbors`) — 0% coverage in CP1, CP2, and DSA W1–W12.
   - `__slots__` in `w11/index.html:379` (never taught anywhere) + Lab 11.2 switching to list-node `SimpleBST` instead of `BSTNode`.
   - Anonymous `lambda` keys in `w6:261`, `w7:326,465`, `w14:288,309,343,430` and `dict.setdefault` in `w14:294–295` without refresher.
   - Unexplained `__contains__` in `w8/index.html:527–532` (Ex 4).
   - Premature `import heapq` inside all 12 `w04_naive` starters in `projects-catalog.js` (5 weeks before W9 teaches `heapq`).
   - Tree jargon (`left spine`, `right child`, `leaf`, `internal nodes`) and underived $O(\phi^n)$ in `w5/index.html:149,175,216,407`.
9. **Missing Refresher Bridges (`MEDIUM`):** Zero `"Need a refresher?"` CP1/CP2 links exist in `w2`–`w13`, and CP2 PyQuest W5–W14 are `coming_soon` so review links for CP2 W5–W11 (`assert`, `perf_counter`, `matplotlib`, `csv/json`, `modules`) must point to active `spring/cp2/wN/` web pages.
10. **Clean DSA ↔ AA Scope Boundary (`INTENTIONAL DESIGN`):** W5 stops cleanly at first-look `dict` memoization (`memo=None`) and W13 stops cleanly at unweighted 4-neighbor occupancy-grid BFS with explicit handoff to Year 3 Algorithm Analysis (`aa/w9` Dijkstra, `aa/w10` A*, `aa/w11` topological sort, `aa/w12` Kruskal/MST, `aa/w13` Grid DP, `aa/w14` TSP / P vs NP).

---

## 4. Spring ↔ PyQuest Mismatches & API Drift

Verified across all 82 Spring ↔ PyQuest alignment rows (`DSA_SPRING_PYQUEST_MAP.md`):

1. **W1–W4 Class Names, Signatures & Return/Error Conventions Diverge:**
   - **W1:** Spring W1 has 0 classes and 0 `assert` tests; PyQuest W1 requires `SensorReading`, `SensorLog`, `FaultRegistry` (`__len__`, `set.discard`), `UniqueBatchCounter`, and 3 OOP checkpoint classes.
   - **W2:** Spring W2 defines `GrowableArray` (`get`/`set`, no `__getitem__`, no `@property`, no `resizes`, no `to_list`); PyQuest W2 requires `DynamicArray` (`__getitem__`, `@property def capacity`, `resizes`, `to_list`) and `TelemetryBuffer` (`__getitem__`).
   - **W3:** Spring W3 `LinkedList` maintains `self.tail` (`O(1)` append) and raises `IndexError` in `delete_first`; PyQuest W3 `LinkedList` omits `tail` (`O(n)` append), returns `None` from `pop_head()`, and tests untaught multi-match `delete_all()` in `dsa-w03-prac-edge-delete`.
   - **W4:** Spring W4 `RingBuffer` raises `OverflowError`/`IndexError`; PyQuest W4 `RingBuffer` returns `True`/`False`/`None` and adds `peek()`. Worse, PyQuest W4 PRACTICE (`dsa-w04-prac-gcode-edges`), CHALLENGE (`dsa-w04-chal-arm-undo-redo`), and **CHECKPOINT v2 (`dsa-w04-chk-v2-q2`, `v2-c1`)** assess interleaved bracket counter failure (`([)]`) and two-stack undo/redo (`DualStackUndo`) — **neither of which is taught in Spring W4!**
2. **Weeks 5–14 Missing from PyQuest Campaign Despite Live Spring CTAs:** `manifest.js` marks W5–W14 `status: "coming_soon"` with 0 live missions and renders `#graph-quest` as a static `"Opens in Week 12"` notice, yet `spring/dsa/w5`–`w14/index.html` all promote live `"Practice in PyQuest"` and `"Submit step in PyQuest"` buttons. Coach topics for W5–W14 do not exist and fall back to W1–W4.
3. **Three-Way Grading Policy Contradiction:**
   - `syllabus.html:358–370` & `exam-prep/index.html:45`: Midterm **50%** + Final **50%** = **100%** (no project weight included).
   - `syllabus.html:372–401`, `index.html:288–297`, `projects/index.html:80–97`: Graded semester project (**30%** weekly steps + **30%** random demos + **40%** final live presentation + mandatory final live pass gate) with **no formula** connecting project score to the 50/50 course grade.
   - `content.md` (Turkish) & archived `web/DSA_Syllabus.html`: Declare all projects and PyQuest completely **ungraded**.
4. **14 Phantom Weekly Project Deadlines vs 5 Actual PyQuest Milestones:** Every weekly page `w1`–`w14/index.html` displays a `.project-step-box` labeled `"Due before next class in PyQuest"` (14 boxes), whereas `pyquest/packs/dsa/projects-catalog.js` and `projects/index.html` define **only 5 milestone submissions** (`w04_naive` W4, `w07_improve1` W7–8, `w09_improve2` W9–11, `w12_graph` W12–13, `w14_bench` W14). `w14/index.html:562` even says `"Due before next class in PyQuest"` on the final week!
5. **Untaught Project Algorithms in Projects 05 & 10:** `projects/vibration-spike.html` (W7–8: **Monotonic Deque**) and `projects/welding-queue.html` (W7–8: **Monotonic Stack**) require algorithms never implemented in active Spring `w1`–`w14` core notes (only in archived `web/Week_05_P2`/`P4`).
6. **Language & Policy Drift in `spring/dsa/content.md`:** All 33 active HTML pages and 14 notebooks are 100% English (`0` Turkish characters), whereas `content.md` is written in Turkish and reflects the pre-overhaul syllabus.
7. **Passive Pre-Solved Notebooks (`notebooks/Week_01..14.ipynb`):** All 14 notebooks ship completely solved (0 `# TODO` cells, 0 PyQuest links, 0 Exit Questions; 9/14 lack `perf_counter()` benchmarks; W10–W14 shrink to 6 bare cells).
8. **Legacy 4-Notebook Track Conflict:** `spring/dsa/index.html:336–361`, `manifest.js:477`, and `WEEKS_5_14_BLUEPRINT.md:216–220` still promote legacy `web/Week_05_P1..P4` notebooks alongside the active 12-project random-draw hub.

---

## 5. Broken Code & Engine Bugs

Verified by direct Python AST parsing, runtime execution, and static JS inspection (`DSA_MEASUREMENT_MODEL.md` §A.4 & board post #249):

| ID | Severity | Exact File & Line(s) | Verified Technical Bug & Root Cause |
| :--- | :---: | :--- | :--- |
| **B-01** | **CRITICAL** | `pyquest/packs/dsa/projects-catalog.js` (Project #01 `robot-scheduler` `starterCode` L53–55/112–114; Project #03 `sensor-indexer` `starterCode` L59–61/112–114) | **`SyntaxError: unterminated triple-quoted string literal`** — fails `ast.parse()`! Caused by a naive `<[^>]+>` HTML-stripping regex run during catalog generation against unescaped `<=` in docstrings (`spring/dsa/projects/robot-scheduler.html:274` `t_start <= completion_tick <= t_end` and `sensor-indexer.html:281` `t_start <= timestamp_ms <= t_end`) matching through `->` comments 12 lines below, deleting closing `"""`, `__repr__`, `class IndexedHeapScheduler:` / `class FastSensorIndexer:`, `__init__`, and the first attribute! |
| **B-02** | **MEDIUM** | 16 active HTML files under `spring/dsa/` (incl. `projects/*.html`) | **104 raw unescaped `<` characters inside `<pre><code>` blocks.** While browsers tolerate `< ` / `<=` in HTML5, they directly triggered **B-01** and corrupt downstream HTML extractors/parsers. |
| **B-03** | **CRITICAL** | `pyquest/packs/dsa/bank-w01-w04.js:3868–3880` (`dsa-w04-chal-beat-pop0`) | **Prompt vs starter return-type contradiction:** Prompt demands `"the exact FIFO sum"` (and `driverTemplate` binds `checksum = drain_sensor_queue(readings)`), while starter returns `out` (a **`list`** of all readings). Students following the prompt fail tests expecting the list contract. |
| **B-04** | **HIGH** | `pyquest/engine/deck-mastery.js:279–304` (`resolveItemFormat`) | **Mastery format collapse bug:** Checks `raw === "trace"` and `raw === "measure"`, NOT `"trace_structure"`, `"measure_ops"`, or `"build_structure"`. Since none of the 42 items in `bank-w01-w04.js` declare a separate `format` property, `build_structure`, `measure_ops`, and code-fix `trace_structure` all fall through to `"code"`, breaking `minFormats: 2` week mastery calculations. |
| **B-05** | **HIGH** | `pyquest/packs/dsa/manifest.js:294` | **Midterm flag bug:** Sets `midterm: false` on Week 7 (Sorting), contradicting `index.html`, `syllabus.html`, `print.html`, `w7/index.html`, and `exam-prep/midterm.html` (all establish Midterm = Weeks 1–7). |
| **B-06** | **MEDIUM** | `spring/dsa/w9/index.html:548` | **Duplicate section numbering:** Both Section 07 Exercises (`L457`) and Self-Check (`L548`) render `<span class="sec-num">07</span>`. |
| **B-07** | **MEDIUM** | `spring/dsa/w14/index.html:562` | **Impossible deadline label:** `.project-step-box` displays `"Due before next class in PyQuest"` on Week 14 (final week of semester). |
| **B-08** | **MEDIUM** | `pyquest/packs/dsa/projects-catalog.js` vs `pyquest/engine/project-lab.js:509–526` | **Preview Mode `publicSample` type mismatch:** All 12 DSA projects store `publicSample` as a raw CSV/text **`str`**, whereas every step `starterCode` docstring specifies `dataset: dict loaded by PyQuest`. Running Preview Mode passes a `str` instead of a `dict`. |
| **B-09** | **MEDIUM** | `pyquest/packs/dsa/bank-w01-w04.js` vs `pyquest/engine/dsa-labs.js:1262, 1388` | **UI button label drift:** 6 `measure_ops` prompts instruct `"Click Measure"` while the actual button is `"Run & Measure"`; 3 `trace_structure` prompts instruct `"Click Trace"` while the button is `"Trace My Code"`. |
| **B-10** | **MEDIUM** | `pyquest/engine/dsa-labs.js:1261–1294` (`TraceStructureTask` code-fix mode) | **Missing learner scaffolding in Trace code-fix mode:** Does not persist drafts to `S.drafts`, does not increment `S.itemFailures`, and does not mount `PQCoach`, `prereqReview`, or `self_missing` primer tips (unlike `BuildStructureTask`). |
| **B-11** | **MEDIUM** | `pyquest/engine/review-bridge.js:79` vs `pyquest/packs/dsa/manifest.js:43` | **Skill week mismatch:** `review-bridge.js` maps `classes_primer` to Week 2 while `manifest.js` maps it to Week 1 (and `manifest.js:899` ties `"classes-ready"` badge to `dsa-w01-classes-1`). |
| **B-12** | **LOW** | `pyquest/packs/dsa/bank-w01-w04.js:4410–4411` (`coach.benchmark`) | **Self-contradictory coach example:** `coach.benchmark.example` times a **single** `target in fault_set` call once immediately above `coach.benchmark.mistake` warning against *"Timing tiny inputs once"*. |
| **B-13** | **LOW** | `pyquest/engine/teacher-mode.js:319` | **Stale fallback status:** Defaults course status fallback to `"coming_soon"` for CP2/DSA. |

---

## 6. Workload Audit

**Institutional Time Budget (`syllabus.html`, `projects/index.html`, `manifest.js:738`):**
- **3 hours/week in-class:** `60 min lecture` + **`60 min PyQuest CORE`** + `60 min supervised project studio (with 3–4 min random demos)`.
- **Week 7/8 Midterm & Week 14:** `~2 hours` devoted to live project presentations for all students, leaving at most **1 hour** for class review/PyQuest in Week 14.
- **Realistic outside-class study:** `~60–90 min/week` (optional PRACTICE/CHALLENGE, weekly checkpoint, project milestone work).

### Audited Workload Violations

| Scope | Current / Planned PyQuest CORE | In-Class Budget (`≤ 60m`) | Total Weekly Load (All Activities) | Diagnosis |
| :--- | :---: | :---: | :---: | :--- |
| **Week 1 (Live)** | **75 min** + 15 min diagnostic = **90 min** (5 CORE items incl. 3 OOP builds/traces!) | **+30 min OVER** | ~320 min (5.3 h) | **SEVERE OVERLOAD:** Longest Spring reading (2,721 words) + 90 min CORE/diag + untaught OOP blocker. |
| **Weeks 2–4 (Live)** | **75 min** every week (4–5 CORE items) | **+15 min OVER** | 315–375 min (5.25–6.25 h; spike in W4 due to `w04_naive`) | **SYSTEMIC OVERFLOW:** Students cannot finish CORE inside the 1-hour PyQuest block. |
| **Weeks 5–13 (Blueprint)** | **70–75 min** planned (0 min live today) | **+10–15 min OVER** | 286–369 min (spikes in W8, W11, W13 milestone weeks) | **OVERBUDGET PLAN:** Blueprint repeats the 70–75 min CORE pattern. |
| **Week 14 (Blueprint)** | **80 min** planned (heaviest week!) | **UNREALISTIC** | ~360 min + **2 h live presentations** | **SCHEDULE COLLISION:** 2 h mandatory live presentations leave zero room for an 80 min CORE + full 2,192-word lesson! |

**Required Redesign Cap:** Trim in-class PyQuest CORE to **45–50 minutes** (3–4 focused items, **satisfying `curriculum-validator.mjs` `MIN_CORE_ITEMS = 3`!**) for W1–W13, and **25–35 minutes** (3 light synthesis/review items) for W14, while shifting extra drills into outside-class PRACTICE and CHALLENGE.

---

## 7. Complexity & Measurement Model Issues

Synthesized from `DSA_COMPLEXITY_AUDIT.md` and `DSA_MEASUREMENT_MODEL.md`:

### 7.1 Mathematical & Algorithmic Complexity Inaccuracies

1. **False $O(n)$ on Sorted Duplicate Detector (`dsa-w01-chal-beat-duplicates`, `bank-w01-w04.js:859–914`):** Calls `find_duplicate_ids(ids)` returning `sorted(dups)` an "$O(n)$" algorithm and grades it as `O(n)`. True complexity is **$O(n + k \log k)$ expected** ($k$ = distinct repeated IDs, worst-case **$O(n \log n)$** when $k = \Theta(n)$). It only looks linear in the driver because `ids = list(range(n)) + [n - 1, 0]` artificially freezes $k = 2$.
2. **Two-Input `list` vs `set` Collapsed to Single-Variable $O(n^2)$ vs $O(n)$:** `bank-w01-w04.js:504–564`, `manifest.js:98`, and `coach.big_o:4402–4403` omit that checking $m$ incoming IDs against $n$ known IDs is **$O(m \cdot n)$ worst-case** vs **$O(n + m)$ expected** ($O(n^2)$ vs $O(n)$ holds only when $m \approx n$).
3. **Unqualified $O(1)$ on `set` and `dict`:** Pervasive across `dsa-labs.js:1750`, `manifest.js:98,318`, `bank-w01-w04.js`, `WEEKS_5_14_BLUEPRINT.md:222`, `w1` plot legends, `w11`–`w14`, `projects/*.html`, `projects-catalog.js`, and `content.md`. Must consistently state **$O(1)$ expected (average-case)** (amortized expected for insert with resizing; **$O(n)$ worst-case** under hash collisions).
4. **Missing `amortized` / Worst-Case Qualifiers:** `exam-prep/index.html:99,113,120–121`, `print.html:70,72`, and `bank-w01-w04.js:1610,3486` omit **amortized** on `DynamicArray.append`/`list`-backed `Stack.push` ($O(n)$ worst-case resize) and omit $O(n)$ worst-case on Hash Table insert/delete. In `dsa-w02-concept-amortized` (`bank-w01-w04.js:1714`), the hint writes `total copies < n`, contradicting `opt[0]` (`< 2n`) — `< n` holds only at exact powers of 2 ($n = 2^k$). `print.html:74` also writes `O(log n)` for range `[lo, hi]` extraction instead of `O(log n + k)`.
5. **Unbalanced BST Claimed as $O(\log n)$ on Sorted Inputs:** `projects/gcode-editor.html:96–97,103–104` (sequential G-code lines `N10, N20, ...`), `projects/fast-log-indexer.html:96–97` (sorted timestamps → $O(n^2)$ naive build!), and `w14/index.html:222` claim $O(\log n)$ / $O(n \log n)$ for an unbalanced BST without making **$O(h)$ ($O(\log n)$ balanced / $O(n)$ worst-case)** the headline bound.
6. **Direct Complexity Errors in Project Specs & Catalog:**
   - `projects/gcode-editor.html:122`: `"O(n) scan + sort"` → actually **$O(n + k \log k)$** ($O(n \log n)$ worst-case).
   - `projects-catalog.js:2203, 2331` (`factory-network`): `"Sorted neighbors of hub via O(1) adjacency list"` → actually **$O(1)$ expected bucket lookup + $O(\deg(u) \log \deg(u))$ sort**.
   - `projects/warehouse-robot.html:115, 151`: `O((RC)^2)` is a valid worst-case upper bound for `list.pop(0)` BFS, though open grids have an $O(R+C)$ wavefront (`O(RC(R+C))`).

### 7.2 Measurement Model Ambiguity, Blind Spots & Overclaims

1. **`count_ops` Collides Across 3 Incompatible Mechanisms:**
   - **PyQuest `PQ_HARNESS` (`pyquest-core.js:182`):** Hybrid **(CPython VM bytecode opcodes via `sys.settrace` `f_trace_opcodes=True`) + (partial synthetic AST cost bumps via `_OpInstrumentor`)**. Moreover, `BuildStructureTask` runs with `instrument_ops=False` (raw opcodes only), while `MeasureOpsTask` and `ProjectLab` use `instrument_ops=True`!
   - **Spring DSA notes & notebooks (`w1..w14`):** Manual Python `ops += 1` counters — EXCEPT `w1:389` hardcodes `set_ops = 1` (hiding `set(data)` build cost), `w3:476,489` hardcode `array_front = n + 1` and `linked_prepend = 2`, and `w14:357–392` feeds pre-sorted logs (`i * 10`) without sorting them while claiming `"(including upfront index build!)"`.
   - **Algorithm Arena (`algo-arena.js`):** Pure JS simulation counters — Sorting Arena omits Merge Sort's $O(n \log n)$ auxiliary `slice()` writes from `Writes`, and Hash Depot displays `alpha = stored / m` while omitting tombstones (`(stored + tombstones) / m`).
2. **Empirically Verified `PQ_HARNESS` Blind Spots:**
   - `target in deque(range(n))` measures constant `5` ops (fake $O(1)$, lower than `set`'s `6`!) because `deque` is omitted from `_pq_in`.
   - `while items: del items[0]` and `while items: items = items[1:]` measure fake $O(n)$ instead of $O(n^2)$ (`ast.Delete` and slicing uninstrumented).
   - `sorted(already_sorted)` is synthetically billed $O(n \log n)$ (ignoring Timsort's $O(n)$ runs), while `sorted(x for x in items)` (generator) is billed fake $O(n)$ because `len(gen)` raises `TypeError`.
   - `any([True] + [False]*n)` is billed fake $O(n)$; aliased `f = sorted`, chained `in`, `set_a & set_b`, `heapq.*`, and `bisect.*` are uninstrumented (fake $O(1)$).
   - Bytecode counts vary across CPython versions (3.11 / 3.12 / 3.13 / 3.14), and browser Pyodide `time.perf_counter()` suffers ~0.1–1 ms timer coarsening and WASM overhead.
3. **40+ `"Exact"` / `"Prove"` Overclaims:** Across `dsa-labs.js` (9 UI strings), `manifest.js` (7 strings), `bank-w01-w04.js`, `WEEKS_5_14_BLUEPRINT.md`, `algo-arena.js`, `projects-catalog.js`, `spring/dsa/w1..w14/index.html`, `print.html`, `projects/*.html`, and `content.md`, finite cost-model runs are repeatedly called `"exact operation counts"` that `"prove"` Big-O. They must be consistently reframed as **estimated operation counts (educational cost model)** providing **empirical verification / measured evidence** alongside mathematical Big-O analysis.

---

## 8. UI, Responsive, Print & Diagram Issues

Verified across `spring/assets/spring.css` and all 35 HTML files (`DSA_SPRING_PYQUEST_MAP.md` §5.6):

1. **Wide `<pre>` Lines Break ASCII Diagrams on Print & Mobile:** Lessons and projects reach 95–130 characters/line (`w14` 130ch, `w13` 115ch, `w11` 113ch, `w9` 101ch, `teach-pendant.html` 109ch, `parcel-conveyor.html` 104ch). Because `spring.css:1993` sets `@media print { pre { white-space: pre-wrap; word-break: break-word; } }`, ASCII pointer/array/tree diagrams wider than ~72 characters wrap onto extra lines and scramble arrow alignment on paper!
2. **Missing Visual Mental Models:** Weeks 1, 6, 7, 12, and 14 contain **zero** visual diagrams (no ASCII or inline SVG mental model).
3. **Incomplete Topbar Navigation:** `w1`–`w14/index.html`, `index.html`, and `syllabus.html` topbars omit `projects/`, `exam-prep/`, and `print.html` (violating `spring/WEEK_CHECKLIST.md:18`), whereas `print.html` includes all of them. On 390px mobile viewports, 7-item sticky topbars wrap to 2–3 rows (~130–160px tall).
4. **96 Bare PyQuest Links:** Every link from `spring/dsa/` to PyQuest points to bare `/courses/pyquest/dsa/` without deep-linking to `#world-wN`, `#structure-lab`, `#trace-it`, `#complexity-lab`, `#algo-arena`, `#graph-quest`, `#projects`, or `#diagnostic`.
5. **18-Section Pedagogical Template Gaps:** All 14 weekly pages currently lack: Engineering Opening Problem (Section 1), compact `"Need a refresher?"` callouts (Section 4, absent W2–W14), dedicated Trace-by-Hand boxes before worked solutions (Section 8), explicit PyQuest CORE / PRACTICE / CHALLENGE link blocks (Sections 13–15), Common Mistakes callouts (absent in W2, W4, W7, W10, W13, W14), Week Summary (Section 17), and conceptual Exit Question (Section 18).
6. **Print & Typography Polish:** Tall 90–107 line `.py-cell` blocks with `break-inside: avoid` (`spring.css:1995`) cause large half-page PDF gaps; `print.html:70–79` mixes monospace `<code>O(1)</code>` and KaTeX `$O(n^2)$` in the same row; 6–7 column tables in W1, W2, W7 force horizontal scrolling on 390px phones.

---

## 9. Missing Campaign Weeks & Unbuilt Interactive Labs

1. **10 of 14 PyQuest Weeks Empty (`status: "coming_soon"`):** `pyquest/packs/dsa/manifest.js` has **zero live items** for Weeks 5–14 (`dsa_w05_recursion` through `dsa_w14_capstone`). Only `bank-w01-w04.js` exists; `bank-w05-w09.js` and `bank-w10-w14.js` are not yet built or registered in `pyquest/packs/registry.js`.
2. **Learning Coach Gaps:** `bank-w01-w04.js` defines coach topics only for Weeks 1–4 (`big_o`, `benchmark`, `classes_primer`, `dynamic_array`, `linked_list`, `stack_queue`, `ring_buffer`). Weeks 5–14 have zero coach lessons (`recursion`, `binary_search`, `sorting`, `hashing`, `heap_pq`, `trees`, `bst`, `graphs`, `grid_bfs`, `capstone`).
3. **Static `#graph-quest` Placeholder (`pyquest/engine/dsa-labs.js:2083–2120`):** Clicking `Graph Quest` in the left rail opens a static `"Opens in Week 12"` card with zero interactive graph traversal or 2D occupancy-grid BFS controls.
4. **Trace It & Complexity Lab Presets Limited to W1–W5:** `TRACE_TEMPLATES` (`dsa-labs.js:1676–1744`) covers only W2–W5 (`DynamicArray`, `LinkedList`, `RingBuffer`, `factorial`), and `COMPLEXITY_EXPERIMENTS` (`dsa-labs.js:1746–1801`) covers only W1–W4 (`list vs set`, `append vs insert(0)`, `pop(0) vs deque`) — even though `renderHashTableSVG`, `renderHeapOrTreeSVG`, `renderGraphSVG`, and `renderCallStackSVG` **already exist** in `dsa-labs.js:390–588`!
5. **Sorting Arena Scope Clutter (`pyquest/packs/dsa/algo-arena.js`):** Sorting Arena promotes Selection Sort and Bubble Sort alongside Insertion Sort and Merge Sort, even though active W7 teaches only Insertion Sort and Merge Sort (plus Timsort overview).

---

## 10. Master Classified Findings Register

Every audited finding is assigned **EXACTLY ONE** controlled classification:  
`CONFIRMED PROBLEM` | `PEDAGOGICAL RISK` | `TECHNICAL BUG` | `INTENTIONAL DESIGN` | `OPTIONAL IMPROVEMENT`.

| ID | Classification | Area | Summary of Verified Finding | Primary Location(s) |
| :---: | :--- | :--- | :--- | :--- |
| **F-01** | `CONFIRMED PROBLEM` | Prereq / W1–W2 | Week 1 OOP clash: CP1/CP2 = 0% OOP and Spring W1 = 0% OOP, yet PyQuest W1 CORE/PRACTICE/CHECKPOINT demands classes (`SensorReading`, `FaultRegistry`, `__len__`, `set.discard`). | `spring/dsa/w1/index.html`, `pyquest/packs/dsa/bank-w01-w04.js`, `manifest.js:43,115` |
| **F-02** | `CONFIRMED PROBLEM` | Prereq / W1 | Python `set` has 0% dedicated coverage in CP1/CP2 (`NEW DSA MATERIAL`), yet W1 treats it as a 1-row refresher and jumps into unintroduced set comprehensions. | `spring/dsa/w1/index.html:118–120,163` |
| **F-03** | `CONFIRMED PROBLEM` | Campaign / W5–W14 | PyQuest W5–W14 are `status: "coming_soon"` with 0 live missions and no W5–W14 coach topics, despite live PyQuest CTAs on Spring `w5`–`w14`. | `pyquest/packs/dsa/manifest.js:240–492`, `spring/dsa/w5..w14/index.html` |
| **F-04** | `CONFIRMED PROBLEM` | Interactive Lab | `#graph-quest` is a static `"Opens in Week 12"` placeholder with no interactive Graph or 2D Occupancy Grid BFS workbench. | `pyquest/engine/dsa-labs.js:2083–2120`, `manifest.js:590` |
| **F-05** | `CONFIRMED PROBLEM` | Workload | PyQuest CORE runs 75 min/wk in W1–W4 (90 min in W1 with diagnostic) and plans 70–80 min in W5–W14 (incl. 80 min on W14 during 2 h presentations), exceeding the 60 min in-class slot every week. | `bank-w01-w04.js`, `WEEKS_5_14_BLUEPRINT.md`, `syllabus.html` |
| **F-06** | `CONFIRMED PROBLEM` | Governance / Grading | Three-way grading contradiction: Midterm 50% + Final 50% = 100% (`syllabus.html`, `exam-prep/index.html`) vs graded 30/30/40 project + mandatory live pass gate (`projects/index.html`, `syllabus.html`) vs ungraded (`content.md`, `web/DSA_Syllabus.html`). | `spring/dsa/{syllabus.html, index.html, projects/index.html, exam-prep/index.html, content.md}` |
| **F-07** | `CONFIRMED PROBLEM` | Governance / Projects | 14 weekly `"Due before next class in PyQuest"` project boxes across `w1`–`w14` contradict the 5 actual PyQuest project milestones (`W4, W7–8, W9–11, W12–13, W14`). | `spring/dsa/w1..w14/index.html`, `projects-catalog.js`, `projects/index.html` |
| **F-08** | `CONFIRMED PROBLEM` | Prereq / W2 API | Spring W2 never teaches `__getitem__` or `@property` (required in PyQuest W2 CORE/CHECKPOINT), uses `GrowableArray` vs PyQuest `DynamicArray`, and omits `!r` explanation. | `spring/dsa/w2/index.html`, `bank-w01-w04.js` (W2) |
| **F-09** | `CONFIRMED PROBLEM` | API Drift / W3–W4 | W3 `tail`+`IndexError` vs no-tail+`None`+untaught `delete_all()`; W4 `RingBuffer` raise vs `True`/`False`/`None`; PyQuest W4 PRACTICE/CHECKPOINT v2 tests untaught `DualStackUndo` & `([)]` counter-trap. | `spring/dsa/{w3,w4}/index.html`, `bank-w01-w04.js` (W3–W4) |
| **F-10** | `CONFIRMED PROBLEM` | Measurement / Copy | `count_ops` collides across 3 incompatible mechanisms (`PQ_HARNESS` hybrid bytecode+AST, manual Spring counters, pure-JS Arena) and 40+ strings falsely claim `"exact"` ops or that benchmarks `"prove"` Big-O. | `dsa-labs.js`, `pyquest-core.js`, `manifest.js`, `bank-w01-w04.js`, `spring/dsa/*` |
| **F-11** | `CONFIRMED PROBLEM` | Complexity | `dsa-w01-chal-beat-duplicates` falsely classifies `sorted(dups)` duplicate detection as $O(n)$ instead of $O(n + k \log k)$ expected ($O(n \log n)$ worst-case). | `pyquest/packs/dsa/bank-w01-w04.js:859–914` |
| **F-12** | `CONFIRMED PROBLEM` | Complexity | Unqualified $O(1)$ on `set`/`dict`, single-variable collapse of $O(m \cdot n)$ vs $O(n + m)$ expected, missing `amortized` on `DynamicArray`/`Stack.push`, and unbalanced BST claimed as $O(\log n)$ on sorted keys. | `DSA_COMPLEXITY_AUDIT.md` §§1, 4, 6, 10, 12 |
| **F-13** | `CONFIRMED PROBLEM` | Complexity / Projects | Direct complexity errors in `gcode-editor.html:122` (`O(n)` instead of `O(n + k log k)`), `gcode-editor.html:96,103` & `fast-log-indexer.html:96` (sorted insert into unbalanced BST), and `projects-catalog.js:2203,2331` (`factory-network` `O(1)` vs `O(deg log deg)`). | `spring/dsa/projects/{gcode-editor,fast-log-indexer}.html`, `projects-catalog.js` |
| **F-14** | `CONFIRMED PROBLEM` | Governance / Language | `spring/dsa/content.md` is stale Turkish contradicting active English HTML, and `index.html:336–361` elevates archived `web/Week_05_P1..P4` notebooks alongside the active 12-project hub. | `spring/dsa/content.md`, `spring/dsa/index.html:336–361` |
| **F-15** | `TECHNICAL BUG` | Broken Python Code | **CRITICAL:** `robot-scheduler` & `sensor-indexer` top-level `starterCode` in `projects-catalog.js` fail `ast.parse()` (`SyntaxError: unterminated triple-quoted string literal`) with 12 deleted lines caused by `<[^>]+>` eating unescaped `<=` through `->`. | `pyquest/packs/dsa/projects-catalog.js` (#01, #03) |
| **F-16** | `TECHNICAL BUG` | HTML Hygiene | 104 raw unescaped `<` characters inside `<pre><code>` blocks across 16 active `spring/dsa/` HTML files (root cause of F-15). | `spring/dsa/{w*,projects}/*.html` |
| **F-17** | `TECHNICAL BUG` | Broken Mission Contract | **CRITICAL:** `dsa-w04-chal-beat-pop0` prompt demands returning a `"FIFO sum"` (`checksum`), while starter returns `out` (a `list`). | `pyquest/packs/dsa/bank-w01-w04.js:3868–3880` |
| **F-18** | `TECHNICAL BUG` | PyQuest Engine | **HIGH:** `deck-mastery.js:279–304` `resolveItemFormat()` fails to recognize `build_structure`, `trace_structure`, `measure_ops`, collapsing them to `"code"` and breaking `minFormats: 2` mastery. | `pyquest/engine/deck-mastery.js:279–304` |
| **F-19** | `TECHNICAL BUG` | Manifest Metadata | Week 7 has `midterm: false` in `manifest.js:294`, contradicting W1–W7 midterm scope across the entire course. | `pyquest/packs/dsa/manifest.js:294` |
| **F-20** | `TECHNICAL BUG` | Page Metadata | Duplicate `<span class="sec-num">07</span>` in `w9/index.html:548`, `"Due before next class"` on Week 14 (`w14/index.html:562`), and false archived-page note on `index.html:365`. | `spring/dsa/{w9/index.html:548, w14/index.html:562, index.html:365}` |
| **F-21** | `TECHNICAL BUG` | Project Lab Engine | All 12 DSA `publicSample` values are raw CSV/text `str`, while step `starterCode` docstrings expect `dataset: dict` in Preview Mode. | `pyquest/packs/dsa/projects-catalog.js`, `pyquest/engine/project-lab.js:509–526` |
| **F-22** | `TECHNICAL BUG` | PyQuest UI / Engine | Prompt button-label drift (`"Click Measure"` vs `"Run & Measure"`, `"Click Trace"` vs `"Trace My Code"`); `TraceStructureTask` code-fix lacks draft save / `itemFailures` / `PQCoach`; `review-bridge.js:79` vs `manifest.js:43` `classes_primer` week mismatch; `coach.benchmark.example` single-call timing; `teacher-mode.js:319` `"coming_soon"` fallback. | `dsa-labs.js:1261–1294,1388`, `bank-w01-w04.js:4410`, `review-bridge.js:79`, `teacher-mode.js:319` |
| **F-23** | `TECHNICAL BUG` | Cost Model / Arena | `PQ_HARNESS` uninstrumented blind spots (`x in deque`, `del a[0]`, `a[1:]`, `sorted(gen)`, `set & set`), `BuildStructureTask` `instrument_ops=False`; `w1:389` hardcoded `set_ops = 1`, `w3:476,489` hardcoded op counts, `w14:357–392` pre-sorted logs omitting sort; Sorting Arena omits Merge Sort auxiliary writes; Hash Depot excludes tombstones from `alpha`; `dsa-w02-concept-amortized` hint `< n` vs `< 2n`. | `pyquest-core.js`, `algo-arena.js:1023,1426`, `w1/w3/w14`, `bank-w01-w04.js:1714` |
| **F-24** | `PEDAGOGICAL RISK` | Sequence / W9 | Week 9 Heaps uses 69 binary-tree terms (`complete binary tree`, `root`, `parent`, `child`, `leaf`, `height`, `subtrees`) one week before Week 10 defines trees. | `spring/dsa/w9/index.html`, `WEEKS_5_14_BLUEPRINT.md` |
| **F-25** | `PEDAGOGICAL RISK` | Cognitive Load / W1 | Week 1 injects formal $(c, n_0)$ Big-O (AA scope), log-log slopes, and $O(\log n)$/$O(n \log n)$ before binary search (W6) and merge sort (W7), while omitting `assert` tests entirely. | `spring/dsa/w1/index.html:195–285`, `dsa-w01-chk-v1-q1` |
| **F-26** | `PEDAGOGICAL RISK` | Mental Model / W2–W3 | Missing explicit object-reference diagram (`a -> [10]`, `a.next -> b`) bridging CP1 W6 list aliasing to W2 `DynamicArray` references and W3 `Node` chains. | `spring/dsa/{w2,w3}/index.html` |
| **F-27** | `PEDAGOGICAL RISK` | Hidden Syntax | Untaught Python constructs in core lessons/starters: `yield` (W13), `__slots__` & list-based `SimpleBST` (W11), `lambda` (W6/W7/W14), `setdefault` (W14), `__contains__` (W8 Ex 4), `import heapq` in W4 naive starters, undefined jargon (`amortized`, `dunder`, `Chebyshev`, `costmap`, `handshaking lemma`). | `spring/dsa/w5..w14/index.html`, `projects-catalog.js` |
| **F-28** | `PEDAGOGICAL RISK` | Projects P05 / P10 | Projects 05 (`vibration-spike`) and 10 (`welding-queue`) require monotonic deque / monotonic stack algorithms not taught in active Spring lessons. | `spring/dsa/projects/{vibration-spike,welding-queue}.html` |
| **F-29** | `PEDAGOGICAL RISK` | Refresher Routing | Zero CP1/CP2 refresher boxes in W2–W13; CP2 PyQuest W5–W14 are `coming_soon`, so W5–W11 CP2 refreshers must link active `spring/cp2/wN/` pages. | `spring/dsa/w2..w13/index.html`, `pyquest/packs/registry.js` |
| **F-30** | `PEDAGOGICAL RISK` | Sorting Arena Focus | Sorting Arena promotes Selection Sort and Bubble Sort equally with Insertion Sort and Merge Sort despite active W7 focusing on Insertion & Merge Sort. | `pyquest/packs/dsa/algo-arena.js` |
| **F-31** | `PEDAGOGICAL RISK` | Layout / Print | Wide `<pre>` ASCII diagrams (95–130 ch) scramble on `@media print` (`pre-wrap`); 5 weeks lack any visual diagram; tall `.py-cell` `break-inside: avoid` leaves blank PDF gaps. | `spring/dsa/w1..w14/index.html`, `projects/*.html`, `spring.css:1993–1995` |
| **F-32** | `INTENTIONAL DESIGN` | DSA ↔ AA Boundary | Week 5 stops cleanly at first-look `dict` memoization (`memo=None`) and Week 13 stops at unweighted 4-neighbor occupancy-grid BFS with explicit handoffs to Year 3 Algorithm Analysis (`aa/`) for Dijkstra, A*, topological sort, MST, DP, and P vs NP. | `spring/dsa/{w5,w13}/index.html`, `exam-prep/final.html`, `manifest.js` |
| **F-33** | `INTENTIONAL DESIGN` | Security & Gate | Minimal Entrance Gate loads 0 pack/engine scripts before authentication (enforced by `platform-smoke.mjs:946`); packs register via `pyquest/packs/registry.js` with zero public answer/solution leakage (`curriculum-validator.mjs`, `security-scan.mjs`). | `pyquest/dsa/index.html`, `pyquest/packs/registry.js` |
| **F-34** | `INTENTIONAL DESIGN` | Static Spring UI | Zero-build static HTML/CSS/JS architecture in `spring/dsa/` using shared `spring.css` (`data-course="dsa"` violet), `spring-pyodide.js`, `spring-opcount.js`, and print-safe `?print=1` mode; archived `spring/dsa/web/` preserved for legacy tests and `aa/tools/`. | `spring/assets/*`, `spring/dsa/web/*` |
| **F-35** | `OPTIONAL IMPROVEMENT` | 18-Section Template | Adopt the full 18-section weekly structure (Engineering Opening Problem, Why This Matters, compact `"Need a refresher?"` callouts, Trace-by-Hand boxes, explicit PyQuest CORE/PRACTICE/CHALLENGE links, Week Summary, conceptual Exit Question) using existing `spring.css` classes. | `spring/dsa/w1..w14/index.html` |
| **F-36** | `OPTIONAL IMPROVEMENT` | Navigation & Deep Links | Standardize topbars (`Home`, `Syllabus`, `Projects`, `Exam prep`, `PyQuest`, `Print`) and convert bare `/courses/pyquest/dsa/` links into deep links (`#world-wN`, `#structure-lab`, `#trace-it`, `#complexity-lab`, `#algo-arena`, `#graph-quest`, `#projects`, `#diagnostic`). | `spring/dsa/*.html` (all 33 active HTML pages) |
| **F-37** | `OPTIONAL IMPROVEMENT` | Companion Notebooks | Upgrade `notebooks/Week_01..14.ipynb` with `# TODO` student tasks, `assert` checks, `time.perf_counter()` timings, PyQuest links, Exit Questions, and expanded W10–W14 depth (10–12 cells). | `spring/dsa/notebooks/Week_01..14.ipynb` |
| **F-38** | `OPTIONAL IMPROVEMENT` | Trace/Complexity Presets | Extend `TRACE_TEMPLATES` and `COMPLEXITY_EXPERIMENTS` in `dsa-labs.js` to cover W5–W13 structures (using the existing SVG renderers) while preserving index `0` defaults for E2E compatibility. | `pyquest/engine/dsa-labs.js:1676–1801` |
