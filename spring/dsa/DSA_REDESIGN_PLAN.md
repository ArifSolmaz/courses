# Data Structures & Algorithms (DSA) — Phase 3 Master Redesign & Implementation Plan

**Course:** Data Structures and Algorithms with Python for Mechatronics Engineering (`spring/dsa/`, `pyquest/dsa/`)  
**Repository / Branch:** `/Users/arf/.gemini/antigravity/scratch/courses` (`spring/dsa-course-overhaul`, base `main`: `99e411b427f558eb7f4ddd8da724db391241fd7c`)  
**Authority:** Exact build blueprint for Phase 4 (Week 1 Reference Redesign) through Phase 11 (Final Verification & Commit).  
**Governing Audits:** `DSA_AUDIT.md`, `DSA_PREREQUISITE_MATRIX.md`, `DSA_SPRING_PYQUEST_MAP.md`, `DSA_MEASUREMENT_MODEL.md`, `DSA_COMPLEXITY_AUDIT.md`.

---

## 0. Hard Guardrails (Non-Negotiable Across All Phases)

1. **Untouched Directories:** Zero bytes modified or added under `fall/`, `spring/cp2/`, `spring/phy102/`, or `aa/` (`git diff main -- fall/cp1/ aa/` MUST remain `0` bytes; verified by `platform-smoke.mjs:605–621`).
2. **Archived `spring/dsa/web/` Preserved:** Do **NOT** delete `spring/dsa/web/DSA_Course_Dashboard.html`, `DSA_Syllabus.html`, or `Week_05_P1..P4_*.ipynb` — they are actively tested by `platform-smoke.mjs:784–785` and `e2e-platform.mjs:5846–5920` and linked by `aa/tools/*`.
3. **Minimal Entrance Gate Preserved:** Do **NOT** add pack `<script>` tags to `pyquest/dsa/index.html`! All DSA pack scripts (`bank-w01-w04.js`, `bank-w05-w09.js`, `bank-w10-w14.js`, `algo-arena.js`, `projects-catalog.js`, `manifest.js`) MUST be declared exclusively in `pyquest/packs/registry.js` (`COURSES.dsa.scripts`) so zero pack JS loads before authentication (`platform-smoke.mjs:946`).
4. **Zero Public Answer Leakage:** Public JS files in `pyquest/packs/dsa/` MUST contain ZERO forbidden keys (`ans`, `answer`, `answers`, `solution`, `solutions`, `alt_solution`, `refSolution`, `reference`, `why`, `bugLine`, `bugLines`, `correct_order`, `correctOrder`, `correctIndex`, `answerIndex`, `hiddenTests`, `hidden_tests`, `expect`, `expected`, `clue`, `decoys`, `order`, `breaks`, `expected_growth_class`, `expectedGrowthClass`, `expected_output`, `expectedOutput`, `fault_summary`, `faultSummary`, `budget_mis`, `growth_mis`) or vault identifiers (`teacher_answer_keys`, `correct_option`, `bug_lines`), and MUST keep `PQ_DSA_PROJECTS`, `PQDsaLabs`, `PQDsaArena`, `PQCourseRegistry`, `PQPlatform` frozen (`Object.freeze`, non-writable, non-configurable).
5. **Exact Engine Status String:** Active weeks in `pyquest/packs/dsa/manifest.js` use `status: "ready"` (the exact string checked by `platform-shell.js`, `pyquest-core.js`, and `teacher-mode.js` — never `"live"`).
6. **Zero CSS Framework Rewrite:** All Spring DSA HTML pages reuse `spring/assets/spring.css`, `spring-ui.js`, `spring-pyodide.js`, and `spring-opcount.js` directly without rewriting shared CSS.
7. **DSA ↔ AA Boundary Locked:** DSA stops cleanly at intuitive empirical Big-O (no formal $(c, n_0)$ / $\Omega$/$\Theta$ proofs or Master theorem), first-look `dict` memoization in W5 (no DP tables/Bellman equations), and unweighted 4-neighbor occupancy-grid BFS in W13 (Dijkstra, A*, topological sort, MST, Grid DP, TSP/P vs NP belong to Year 3 `aa/`).

---

## 1. Master Change Groups (All 7 Required Fields per Group)

### CG-01 — 18-Section Pedagogical Template, Voice, Topbar, Deep Links & Print Hygiene
- **Current behavior:** Spring weekly lessons `w1`–`w14/index.html` use an 8-section skeleton lacking Engineering Opening Problems, `"Need a refresher?"` CP1/CP2 callouts (absent W2–W14), dedicated Trace-by-Hand boxes, PyQuest CORE/PRACTICE/CHALLENGE links, Week Summaries, and Exit Questions. Topbars omit `../projects/`, `../exam-prep/`, and `../print.html`; all 96 PyQuest links target bare `/courses/pyquest/dsa/`; `<pre>` blocks reach 95–130 ch (scrambling ASCII diagrams under `@media print` `white-space: pre-wrap`); 16 HTML files contain 104 raw unescaped `<` characters inside `<pre><code>`.
- **Problem:** Second-year returning students hit jargon without motivation or prerequisite refreshers, cannot see which PyQuest missions belong to the 1-hour in-class CORE vs outside-class study, and experience scrambled diagrams when printing. Unescaped `<` characters break downstream HTML extractors (causing the `projects-catalog.js` syntax crashes).
- **Proposed change:** Standardize all 14 weekly pages (`w1`–`w14/index.html`) on the 18-section template mapped cleanly onto existing `spring.css` classes (Section 2 below), cap all ASCII diagrams at ≤72 characters (or responsive inline SVG), add compact collapsible `"Need a refresher?"` callouts linking active CP1/CP2 web pages, deep-link PyQuest CTAs (`#world-wN`, `#structure-lab`, `#trace-it`, `#complexity-lab`, `#algo-arena`, `#graph-quest`, `#projects`, `#diagnostic`), standardize topbars, and escape all raw `<` inside `<pre><code>` as `&lt;`.
- **Reason:** Creates a predictable, beginner-respecting mechatronics workflow aligned to the `1 h lecture · 1 h PyQuest CORE · 1 h project studio` schedule while preserving existing `spring.css` design tokens, dark/light mode, Pyodide labs, and `?print=1` behavior.
- **Affected files:** `spring/dsa/w1/index.html` – `spring/dsa/w14/index.html`, `spring/dsa/projects/*.html`, `spring/dsa/index.html`, `spring/dsa/syllabus.html`, `spring/dsa/print.html`, `spring/dsa/exam-prep/*.html`.
- **Risk:** Medium — changing HTML structure could accidentally break `[data-py-cell]`, `[data-opcount]`, `[data-self-check]`, KaTeX auto-render, or `?print=1` preview if existing `data-*` attributes or classes are altered. Mitigated by strictly reusing verified `spring.css` / `spring-ui.js` selectors and validating every page in Playwright + Python AST checks.
- **Test method:** Programmatic HTML check (`0` unescaped `<` in `<pre><code>`, `0` ASCII diagram lines >72 ch, `0` broken local/anchor links via `python3 tools/audit_links.py`), execute all `[data-py-cell]` and `[data-opcount]` blocks in Python 3, verify 390px mobile + 1280px desktop + `?print=1` layout in Playwright with 0 console/page errors.

### CG-02 — Week 1 Reference Redesign (Zero OOP, `set` from Scratch, Gradual Big-O, ≤50m CORE)
- **Current behavior:** Spring `w1/index.html` (2,721 words, 0 `assert`s, 0 classes) injects formal $(c, n_0)$ Big-O and log-log slopes, treats `set` as 1 table row + unintroduced set comprehension, and hardcodes `set_ops = 1` in its opcount widget. Meanwhile PyQuest W1 (`bank-w01-w04.js`, `manifest.js`) demands 3 OOP CORE missions (`SensorReading`, `SensorLog`, `FaultRegistry` with `__len__` + `set.discard`), 2 OOP PRACTICE missions, and 3 OOP CHECKPOINT variants, totaling 75 min CORE + 15 min diagnostic = 90 min. `dsa-w01-chal-beat-duplicates` falsely classifies `sorted(dups)` as $O(n)$.
- **Problem:** Students with 0% CP1/CP2 OOP and 0% dedicated `set` training hit an immediate brick wall in Week 1 PyQuest, exceed the 60-minute class block by 30 minutes, absorb inaccurate Big-O habits (`O(n)` for sorted duplicates, unqualified `O(1)` for `set`), and see zero `assert` tests in W1 notes.
- **Proposed change:** Redesign `spring/dsa/w1/index.html` and PyQuest W1 (`bank-w01-w04.js`, `manifest.js`) as the course reference week (Section 3): ZERO Python `class`/OOP in W1; keep strong scanning mission (`linear_scan_count` early/middle/last/not-found); teach Python `set` from scratch from repeated device-ID membership; stage Big-O gradually (doubling intuition → $O(1)$, $O(n)$, $O(n^2)$ first, previewing $O(\log n)$/$O(n \log n)$ gently for W6–W7, removing $(c, n_0)$ and log-log slopes); embed the Student Measurement Note and honest `count_ops` (separating `set(data)` build from lookups); keep W1 CORE to 3 focused items (**45 min total** + 8-item ungraded diagnostic with zero `class`/`set` questions); fix `dsa-w01-chal-beat-duplicates` to return first-repeat order (`O(n)` expected) with an explicit note on `O(n + k log k)` if sorted.
- **Reason:** Eliminates the worst hidden-prerequisite clash in the course, restores W1 in-class feasibility (`≤ 50 min`), and establishes honest measurement & Big-O habits on Day 1.
- **Affected files:** `spring/dsa/w1/index.html`, `pyquest/packs/dsa/bank-w01-w04.js` (W1 + diagnostic + W1 coach), `pyquest/packs/dsa/manifest.js` (W1 metadata, skills `classes_primer` `week: 2`, badge predicates).
- **Risk:** High — moving `dsa-w01-classes-1` out of W1 affects `manifest.js:899` and `e2e-platform.mjs:5550–5595` (Suite 11A). Mitigated by preserving `dsa-w01-onboard`, `dsa-w01-measure-list-vs-set`, and 8-item `dsa-diag-warmup` IDs, updating `manifest.js:899`, and explicitly updating Suite 11A in CG-11.
- **Test method:** `node tools/platform-tests/curriculum-validator.mjs` (W1 strict 4-part rule, 3 CORE items, 3 randomized checkpoint variants, 0 leaks), Python execution of all W1 `py-cell` + `opcount` labs + `assert`s, Playwright verification of W1 web page and PyQuest `#world-w1` / `#play-measure-dsa-w01-measure-list-vs-set`.

### CG-03 — Week 2 Object Model Primer + `DynamicArray` Unification
- **Current behavior:** Spring `w2/index.html` introduces `JointState` briefly, omits `__getitem__`, `@property`, `!r` explanation, and object-reference diagrams, and names its array `GrowableArray` (`get`/`set`). PyQuest W2 requires `TelemetryBuffer` (`__getitem__`), `DynamicArray` (`@property def capacity`, `resizes`, `to_list`), runs 75 min CORE, and `dsa-w02-concept-amortized` hint contradicts its own answer (`< n` vs `< 2n`).
- **Problem:** Students returning after a semester gap never learn the minimal Python object-reference model needed for both `DynamicArray` and Week 3 `Node.next`, encounter untaught `@property`/`__getitem__` in graded checkpoints, and see conflicting class names between notes and PyQuest.
- **Proposed change:** Redesign `spring/dsa/w2/index.html` and PyQuest W2 in `bank-w01-w04.js` (Section 4): teach minimal Python OOP from scratch via `SensorReading` (`class`, `__init__`, `self`, attributes, methods, `__repr__` without unexplained `!r`), relocate `FaultRegistry` cleanly from W1 (`set`, `.add()`, `.discard()`, `__len__`), include a crisp ≤72-ch **Object References & Box-and-Arrow** diagram (`a -> [10]`, `b -> [20]`, `a.next -> b`) bridging CP1 W6 list aliasing directly to W3 `Node`, explicitly teach `__len__` and `__getitem__` right before `DynamicArray`, unify the class name as **`DynamicArray`** everywhere, eliminate `@property` (replace with plain `capacity()` method), cap W2 CORE at **4 items / 50 min**, and fix the `< 2n` amortized hint.
- **Reason:** Gives students a complete, zero-gap foundation in Python classes and object references right when custom data structures begin.
- **Affected files:** `spring/dsa/w2/index.html`, `pyquest/packs/dsa/bank-w01-w04.js` (W2 items + W2 coach), `pyquest/packs/dsa/manifest.js` (W2 metadata & `classes_primer` `week: 2`).
- **Risk:** Medium — changing `DynamicArray.capacity` from `@property` to `capacity()` method requires updating W2 starter/contract/checkpoints consistently (and noting private vault parity in CG-12).
- **Test method:** `curriculum-validator.mjs`, Python AST + execution of all W2 labs/starters, Playwright verification of `#world-w2`, `#play-build-dsa-w02-classes-1`, `#trace-it` (`TRACE_TEMPLATES[0]` `DynamicArray` resize badge preserved for `e2e-platform.mjs:5670`).

### CG-04 — Weeks 3–14 Spring Notes Overhaul & Canonical API Alignment
- **Current behavior:** Weeks 3–14 diverge from PyQuest/blueprint APIs (`w3` `tail`+`IndexError` vs no-tail+`None`+missing `delete_all`; `w4` `RingBuffer` raises vs `True`/`False`/`None`, missing `DualStackUndo` & `([)]` counter-trap; `w5` dict BOM vs blueprint `BOMPart` + premature tree jargon; `w9` 69 tree-term references before W10 + dup section `07`; `w11` untaught `__slots__` & list-node `SimpleBST`; `w13` untaught `yield`; `w14` pre-sorted opcount widget + `"Due before next class"` bug; `w3` hardcoded opcount formulas; untaught `lambda`/`__contains__`/`setdefault`).
- **Problem:** Students face silent syntax traps, API friction between lecture notes and PyQuest, sequence inversion in W9, and inaccurate operation-count demos.
- **Proposed change:** Update `spring/dsa/w3/index.html` – `w14/index.html` to adopt the 18-section template and enforce the exact shared Week 3–14 API contracts (Section 5), including: W3 unified `LinkedList` (`pop_head() -> None`, `delete_all()`) + real instrumented opcount; W4 `RingBuffer` non-throwing return convention + explicit `([)]` counter-trap + `DualStackUndo`; W5 dict-based `total_mass(part)` + jargon cleanup; W6 named key helper (no raw `lambda`) + formal $O(\log n)$ introduction; W7 Insertion/Merge focus + formal $O(n \log n)$ introduction; W8 conceptual 10-line hash snippet + `ord(ch)` + `__contains__`; W9 **5-min Complete Binary Tree & Array-Index Mini-Primer** + dup `07` → `08`; W10 `height(None) == -1` fixed; W11 drop `__slots__` & `SimpleBST`; W12 side-by-side graph/list/matrix diagram; W13 plain `list` return in `free_neighbors` (no `yield`) + plain gloss for Ex 3/5; W14 honest sort+index `count_ops`, capstone rubric, fixed final-week project box.
- **Reason:** Ensures 100% alignment between lecture notes, notebooks, and PyQuest missions across the entire 14-week semester with zero hidden syntax barriers.
- **Affected files:** `spring/dsa/w3/index.html` – `spring/dsa/w14/index.html`.
- **Risk:** Medium — large surface area (12 HTML files). Mitigated by splitting into two clean non-overlapping worker batches (`w3`–`w8` and `w9`–`w14`) working against the exact API contract in Section 5.
- **Test method:** Automated Python extraction & execution of every `[data-py-cell]` and `[data-opcount]` across `w3`–`w14`, `0` unescaped `<`, `0` >72-ch ASCII lines, `0` duplicate section numbers, `audit_links.py` 0 errors, Playwright smoke load of all 14 pages.

### CG-05 — PyQuest Engine Bug Fixes & Honest Measurement Labels
- **Current behavior:** `deck-mastery.js:279–304` collapses `build_structure`, `measure_ops`, and code-fix `trace_structure` to `"code"`. `dsa-labs.js` has 9 `"Exact Operations"` / `"exact count_ops"` labels, lacks a student measurement disclaimer, omits draft saving / `itemFailures` / `PQCoach` / `prereqReview` in `TraceStructureTask` code-fix mode (`L1261–1294`), and limits `TRACE_TEMPLATES` / `COMPLEXITY_EXPERIMENTS` to W1–W5. `project-lab.js:509–526` passes raw CSV `str` `publicSample` to Preview Mode where step starters expect `dataset: dict`. `teacher-mode.js:319` falls back to `"coming_soon"`.
- **Problem:** Mastery tracking miscounts format diversity (`minFormats: 2`), UI misleads students into treating PyQuest's hybrid bytecode+AST estimator as exact CPU operations, Trace code-fix loses drafts on reload, and Preview Mode fails on `dataset['...']` lookups.
- **Proposed change:** Fix `resolveItemFormat()` in `deck-mastery.js` to return distinct canonical formats (`"build_structure"`, `"trace"`, `"measure"`); relabel all `"Exact"` strings in `dsa-labs.js` to `"Estimated operation cost (PyQuest cost model)"` + add collapsible Student Measurement Note banner; bring `TraceStructureTask` code-fix mode to full parity with `BuildStructureTask` (drafts, `itemFailures`, `PQCoach`, `prereqReview`, `self_missing`); append W5–W13 presets to `TRACE_TEMPLATES` and `COMPLEXITY_EXPERIMENTS` (keeping index `0` unchanged!); add a lightweight CSV/text-to-dict preview parser in `project-lab.js` (or normalized preview helper) so Preview Mode hands `run_step(dataset)` a real `dict`; fix `teacher-mode.js:319` fallback; verify `review-bridge.js:79` aligns with W2 `classes_primer`.
- **Reason:** Repairs verified technical bugs affecting student UX, mastery credit, and measurement honesty without altering CP1 or CP2 functionality.
- **Affected files:** `pyquest/engine/deck-mastery.js`, `pyquest/engine/dsa-labs.js`, `pyquest/engine/project-lab.js`, `pyquest/engine/review-bridge.js`, `pyquest/engine/teacher-mode.js`.
- **Risk:** Medium — shared engine files also serve CP1 and CP2. Mitigated by making `deck-mastery.js` additions strictly additive for DSA activity types, preserving `PQDsaLabs` freeze & index `0` templates, and running full multi-course `platform-smoke.mjs` + `e2e-platform.mjs` across CP1, CP2, and DSA.
- **Test method:** `node --check` on all `pyquest/engine/*.js`, unit check on `PQMastery.resolveItemFormat`, full `platform-smoke.mjs` and `e2e-platform.mjs` (verifying CP1, CP2, DSA, Teacher Mode, `#trace-it`, `#complexity-lab`, `#projects` Preview Mode).

### CG-06 — PyQuest Live `#graph-quest` Interactive Workbench
- **Current behavior:** `renderGraphQuest(PQ)` in `pyquest/engine/dsa-labs.js:2083–2120` renders a static `"Opens in Week 12"` placeholder card, and `manifest.js:590` sets `tileSub: "Opens in Week 12"`.
- **Problem:** Weeks 12 and 13 have no interactive graph or occupancy-grid visual lab in PyQuest, contradicting active Spring W12–W13 CTAs.
- **Proposed change:** Replace `renderGraphQuest(PQ)` in `pyquest/engine/dsa-labs.js` with a pure-JS, zero-dependency, print-safe interactive **Graph Quest** workbench with two tabs (Section 6.2): (1) **Week 12 · Sensor Network (BFS vs DFS)** — interactive SVG graph with Adjacency List vs Matrix view toggle, Step / Play / Reset animation showing `queue`/`stack` frontier and `visited` set, connected components count, and an interactive `"Late visited bug"` toggle demonstrating duplicate queue flooding; (2) **Week 13 · Robot Occupancy Grid (Unweighted BFS)** — interactive 8×10 clickable obstacle grid with presets, Start/Goal placement, wave-by-wave distance ring animation, parent arrows, shortest-path highlight, quick links to W12–W13 missions, and an explicit unweighted-only / Year 3 AA handoff callout. Update `manifest.js:590` `tileSub` to `"Graphs & Grid BFS"`.
- **Reason:** Completes the DSA visual lab suite (`#algo-arena` + `#graph-quest`) for Weeks 12–13 while keeping the clean DSA ↔ AA scope boundary.
- **Affected files:** `pyquest/engine/dsa-labs.js` (`renderGraphQuest`), `pyquest/packs/dsa/manifest.js:590`.
- **Risk:** Low-Medium — breaks `e2e-platform.mjs:5738, 5760` which currently asserts `/Opens in Week 12/i`. Explicitly handled as an intentional test evolution in CG-11!
- **Test method:** Playwright interactive E2E test of `#graph-quest` (both Network BFS/DFS mode and 2D Occupancy Grid BFS mode: click Step, toggle wall, verify shortest path SVG/cells render with 0 console/page errors).

### CG-07 — PyQuest Weeks 5–14 Campaign Banks, Registry Wiring, Manifest Merge & Arena Polish
- **Current behavior:** Only `bank-w01-w04.js` exists; `manifest.js` marks W5–W14 `status: "coming_soon"` with 0 live missions and sets W7 `midterm: false`; `bank-w01-w04.js:3868–3880` (`dsa-w04-chal-beat-pop0`) has a sum-vs-list bug; 9 prompts have button-label drift; `coach.benchmark.example` times a single lookup; `algo-arena.js` gives Selection/Bubble equal prominence with Insertion/Merge, omits Merge Sort auxiliary writes note, and omits tombstones from Hash Depot `alpha`.
- **Problem:** 10 of 14 weeks have zero live PyQuest missions or coach lessons; W7 is excluded from midterm metadata; W4 challenge contradicts its own starter; Arena displays slightly misleading metrics.
- **Proposed change:** Author `pyquest/packs/dsa/bank-w05-w09.js` (W5–W9 full 4-part missions + W5–W9 coach) and `pyquest/packs/dsa/bank-w10-w14.js` (W10–W14 full 4-part missions + W10–W14 coach), register both in `pyquest/packs/registry.js` (`COURSES.dsa.scripts`, BEFORE `manifest.js`), merge all 3 banks in `manifest.js`, mark all 14 weeks `status: "ready"`, set W7 `midterm: true`, cap W1–W13 CORE at **45–50 min** (3–4 items) and W14 CORE at **30–35 min** (3 items), fix `dsa-w04-chal-beat-pop0` (align prompt & driver cleanly to return FIFO `list` matching starter `out`, or unify cleanly as specified in Section 5), fix all 9 prompt button labels (`"Run & Measure"` / `"Trace My Code"`), fix `coach.benchmark.example` (1,000-query batch loop), and polish `algo-arena.js` (Insertion & Merge primary defaults, Selection/Bubble marked `(Optional)`, Merge Sort auxiliary buffer note, Hash Depot showing both `stored / m` and effective `(stored + tombstones) / m`).
- **Reason:** Delivers a complete, consistent 14-week live PyQuest DSA campaign aligned 1-to-1 with Spring notes and the 1-hour in-class CORE budget.
- **Affected files:** `pyquest/packs/dsa/bank-w01-w04.js`, `pyquest/packs/dsa/bank-w05-w09.js` (NEW), `pyquest/packs/dsa/bank-w10-w14.js` (NEW), `pyquest/packs/dsa/manifest.js`, `pyquest/packs/dsa/algo-arena.js`, `pyquest/packs/registry.js`, `pyquest/packs/dsa/WEEKS_5_14_BLUEPRINT.md`.
- **Risk:** High — touches `registry.js`, `manifest.js`, and 10 new weeks of items (~100+ new public items). Must enforce strict zero-leakage, unique `dsa-*` IDs, valid `structureType`s (`"graph"` for W13 grid tasks unless `"grid_bfs"` is added to `curriculum-validator.mjs`), strict DAG prereqs, and `curriculum-validator.mjs:1150` update (CG-11).
- **Test method:** `node --check` on every new/modified `.js`, `node tools/platform-tests/curriculum-validator.mjs` (14/14 built weeks pass strict 4-part rule, 0 leaks, 0 collisions, valid DAG), `security-scan.mjs`, `platform-smoke.mjs`, `e2e-platform.mjs` (incl. checking W1–W14 worlds and `#algo-arena`).

### CG-08 — Project Catalog & 12 Project Specification Repairs
- **Current behavior:** `projects-catalog.js` fails `ast.parse()` with `SyntaxError` on `robot-scheduler` and `sensor-indexer` (12 deleted lines each); all 12 `w04_naive` starters include premature `import heapq`; `factory-network` claims `"Sorted neighbors of hub via O(1) adjacency list"`; `projects/gcode-editor.html` claims `"O(n) scan + sort"` (`L122`) and unbalanced BST `O(log n)` (`L96,103`); `projects/fast-log-indexer.html:96` claims `O(n log n)` naive sorted BST build; `vibration-spike.html` and `welding-queue.html` require untaught monotonic deque/stack; 8/12 project pages omit the AA handoff note; multiple project pages contain raw `<` inside `<pre><code>` and unqualified `O(1)` hash claims or `"Proof Required"` headings.
- **Problem:** Students copying Project #01 or #03 starter code from PyQuest immediately hit a broken `SyntaxError`; students memorize false complexity bounds; P05 and P10 introduce unintroduced monotonic-structure patterns without scaffolding.
- **Proposed change:** Restore exact syntax-valid starter code in `projects-catalog.js` for `robot-scheduler` & `sensor-indexer` (matching fixed HTML skeletons + `run_step` stub); strip premature `import heapq` from all 12 `w04_naive` starters; escape all raw `<` as `&lt;` in all 12 `spring/dsa/projects/*.html`; fix complexity tables in `gcode-editor.html`, `fast-log-indexer.html`, `warehouse-robot.html`, and `projects-catalog.js` (`factory-network` + expected `O(1)` qualifiers + `"Measured Evidence Required"`); add compact 10-line `"Pattern Hint: Monotonic Deque / Stack"` callouts directly inside `vibration-spike.html` and `welding-queue.html`; add uniform unweighted-only / AA handoff callouts to all 12 project pages.
- **Reason:** Eliminates critical runtime crashes and complexity inaccuracies across all 12 term projects while keeping 100% of `projects-catalog.js` Step 7 schema contracts intact.
- **Affected files:** `pyquest/packs/dsa/projects-catalog.js`, `spring/dsa/projects/{robot-scheduler,gcode-editor,sensor-indexer,warehouse-robot,vibration-spike,parts-inventory,fast-log-indexer,factory-network,elevator-controller,welding-queue,teach-pendant,parcel-conveyor}.html`.
- **Risk:** Medium — `projects-catalog.js` is validated strictly by `curriculum-validator.mjs:902–1078` (frozen `PQ_DSA_PROJECTS`, 12 projects × 5 step IDs, `outputKeys` matching `outputSchema`, `def run_step`). Mitigated by AST-parsing all 12 top-level + 60 step starters and running `curriculum-validator.mjs` + `e2e-platform.mjs` Suite 12C & 13C.
- **Test method:** Python `ast.parse()` across 12/12 top-level `starterCode`, 60/60 step `starterCode`, and 12/12 HTML skeletons; `curriculum-validator.mjs` Step 7 checks; `e2e-platform.mjs` Suites 12 & 13.

### CG-09 — Course Meta Pages, Exam-Prep & Governance Reconciliation
- **Current behavior:** `syllabus.html`, `index.html`, `projects/index.html`, `exam-prep/index.html`, and `content.md` contradict each other on grading weights and weekly vs 5-milestone project steps; `index.html:365` has a false historical blurb on `web/` and promotes archived `web/Week_05_P1..P4` cards alongside active projects; `content.md` is stale Turkish; `print.html` and `exam-prep/index.html` Master Big-O tables omit `amortized`, `expected`, `+ k`, and worst-case `O(n)` qualifiers; `print.html` mixes `<code>` and KaTeX math styles.
- **Problem:** Students receive conflicting grading policies, wrong milestone expectations, and incomplete complexity cheat sheets right before exams.
- **Proposed change:** Establish one clear unified assessment statement across `syllabus.html`, `index.html`, `projects/index.html`, `exam-prep/index.html`, and English `content.md` (Section 2.4); clarify the 5 PyQuest project milestones (`W4, W7–8, W9–11, W12–13, W14`) vs studio prep weeks; fix `index.html:365` blurb and move legacy `web/Week_05_P1..P4` cards into `.older-pages`; fix Master Big-O tables and KaTeX consistency in `print.html` and `exam-prep/{index,midterm,final}.html` (plus add deep links to PyQuest checkpoints & Arena); rewrite `spring/dsa/content.md` in clean English matching active `syllabus.html`.
- **Reason:** Single source of truth across all course entry points and exam study guides.
- **Affected files:** `spring/dsa/index.html`, `spring/dsa/syllabus.html`, `spring/dsa/print.html`, `spring/dsa/projects/index.html`, `spring/dsa/exam-prep/{index,midterm,final}.html`, `spring/dsa/content.md`.
- **Risk:** Low — meta pages are static HTML/MD with no JS engine coupling. Verify zero broken links and clean `?print=1` pagination.
- **Test method:** `python3 tools/audit_links.py`, language check (`0` Turkish characters in `content.md` and HTML), Playwright visual check of `index.html`, `syllabus.html`, `print.html`, `exam-prep/`, `projects/`.

### CG-10 — Companion Colab Notebooks Upgrade (`Week_01..14.ipynb`)
- **Current behavior:** All 14 notebooks (`spring/dsa/notebooks/Week_01.ipynb`–`Week_14.ipynb`) are pre-solved runnable demos with 0 `# TODO` student tasks, 0 PyQuest links, 0 Exit Questions, 9/14 missing `time.perf_counter()` timings, and W10–W14 shrunken to 6 bare cells. Class/function names match old Spring pages (`GrowableArray`, `yield`, hardcoded `set_ops = 1`).
- **Problem:** Students opening Colab can only press Shift+Enter passively and encounter outdated class names/API conventions compared to redesigned lessons and PyQuest.
- **Proposed change:** Upgrade all 14 notebooks to match the unified Section 5 API contracts (W1 zero OOP + `set` from scratch + `assert`s; W2 `SensorReading`/`FaultRegistry`/`DynamicArray`; W3–W14 exact signatures), add 2–3 guided `# TODO` + `assert` exercise cells per notebook, add multi-trial `time.perf_counter()` benchmarks alongside manual dominant-op counters, add direct PyQuest deep links and conceptual Exit Questions, and expand W10–W14 to 10–12 well-structured cells.
- **Reason:** Turns companion Colab notebooks into active, aligned coding labs consistent with the web lessons and PyQuest.
- **Affected files:** `spring/dsa/notebooks/Week_01.ipynb` – `spring/dsa/notebooks/Week_14.ipynb`.
- **Risk:** Low-Medium — JSON notebook syntax or Python runtime errors in demo cells. Mitigated by programmatic JSON validation and running non-TODO demo/benchmark cells in Python 3.
- **Test method:** Script validating valid `.ipynb` JSON schema, `ast.parse()` on all code cells, zero Turkish characters, executing every non-TODO code cell with 0 exceptions, and confirming class/method names match Section 5.

### CG-11 — Automated Platform Test Suite Intentional Evolutions
- **Current behavior:** `curriculum-validator.mjs:1150` hardcodes `builtWeeks === [1, 2, 3, 4]` for `dsa`; `e2e-platform.mjs:5550–5595` expects `dsa-w01-classes-1` inside `#world-w1`; `e2e-platform.mjs:5735–5762` asserts `#graph-quest` displays `"Opens in Week 12"`.
- **Problem:** Moving OOP cleanly from Week 1 to Week 2, making Weeks 5–14 live (`ready`), and launching interactive `#graph-quest` will fail those 3 outdated legacy assertions unless intentionally evolved alongside the product changes.
- **Proposed change:** Apply strictly scoped, documented updates to ONLY those 3 legacy assertions in `tools/platform-tests/curriculum-validator.mjs` (`L1146–1153`: `dsa` expects `[1..14]`, `cp2` keeps `[1..4]`) and `tools/platform-tests/e2e-platform.mjs` (`L5550–5595`: verify W1 has ZERO OOP + `dsa-w01-onboard` + `dsa-w01-measure-list-vs-set`, and W2 `#world-w2` / `#play-build-dsa-w02-classes-1` hosts Classes Primer; `L5735–5762`: verify live `#graph-quest` Network BFS/DFS & Robot Grid BFS interactive canvas instead of `"Opens in Week 12"`). Keep ALL security, zero-leak, Entrance Gate, CP1/CP2 isolation, diagnostic, Trace It, Complexity Lab, Algo Arena, and Project Lab assertions 100% intact!
- **Reason:** Keeps the test suite truthful to the redesigned 14-week course while preserving every safety and regression guarantee.
- **Affected files:** `tools/platform-tests/curriculum-validator.mjs`, `tools/platform-tests/e2e-platform.mjs`.
- **Risk:** Low — strictly additive/aligned test assertions with zero relaxation of security or schema checks.
- **Test method:** Run `node tools/platform-tests/curriculum-validator.mjs`, `node tools/platform-tests/security-scan.mjs`, `node tools/platform-tests/platform-smoke.mjs`, and `node tools/platform-tests/e2e-platform.mjs` — verify 100% of DSA & platform checks PASS (only known pre-existing `.private/` / `config.js` public-clone caveats unchanged).

### CG-12 — Private Vault Authoring Companion Contract (Out-of-Repo / Gitignored)
- **Current behavior:** `pyquest/.private/` (`platform-migration.sql`, `dsa-private-seed.sql`, `dsa-reference-solutions.json`) is gitignored and absent in this public workspace clone. `curriculum-validator.mjs:1453` checks `{ ak: 82, gc: 39 }` only when `platform-migration.sql` is present locally.
- **Problem:** Because public packs must contain zero answers or hidden tests, newly authored W5–W14 items and revised W1–W2 IDs will require matching server-side `teacher_answer_keys` and `grader_cases` rows when deployed to Supabase.
- **Proposed change:** Maintain a clean, public-safe **Item ID & Grader Contract Manifest** (zero answers/solutions!) in `WEEKS_5_14_BLUEPRINT.md` (and update `curriculum-validator.mjs:1453` comments/counts when private SQL is generated by the instructor outside git). Never commit any answer keys, reference solutions, or hidden test expectations into git.
- **Reason:** Preserves 100% public zero-leakage security while giving the instructor an exact 1-to-1 specification to seed Supabase for W1–W14.
- **Affected files:** `pyquest/packs/dsa/WEEKS_5_14_BLUEPRINT.md` (public contract manifest only; zero `.private/` files committed).
- **Risk:** Low — zero security risk as long as `curriculum-validator.mjs` and `security-scan.mjs` pass with 0 leaks.
- **Test method:** `curriculum-validator.mjs` (`no-leak (dsa): 0 leaks`) + `platform-smoke.mjs` (`0 answer keys/solutions`).

---

## 2. Pedagogical Voice, 18-Section Spring Weekly Template & Governance Rules

### 2.1 Pedagogical Voice & Writing Standards

- **Audience:** 2nd-year Mechatronics Engineering students returning to Python after a semester gap (CP1 + CP2 background; **0% OOP**, **0% prior `set` lesson**, **0% prior recursion**). Non-native English readers: favor clear, direct sentences (`12–22 words` avg), concrete robotics/CNC/sensor examples, and immediate plain-English glosses before any technical term (e.g., *"amortized — average cost per step over a long run"*).
- **Honest Complexity Discipline:**
  - Always qualify `set`/`dict`/hash-table operations as **`O(1)` expected (average-case)** (`O(n)` worst-case under collisions).
  - Always qualify dynamic-array `append` and `list`-backed `Stack.push` as **`O(1)` amortized** (`O(n)` worst-case resize).
  - Always qualify unbalanced BST operations as **`O(h)` (`O(\log n)` balanced, `O(n)` worst-case)**.
  - Preserve two-input bounds (**`O(m \cdot n)`** vs **`O(n + m)` expected**) and output-sensitive bounds (**`O(\log n + k)`**, **`O(n + k \log k)`**).
  - **Banned benchmark phrasing:** Never write *"exact operation counts"* for PyQuest's cost model or *"prove Big-O with a benchmark"*. Use **"estimated operation count (educational cost model)"**, **"verify empirically"**, **"measured evidence"**, and **"justify with analysis and measurements"**.
- **Diagram & Print Rules:**
  - Every week MUST have at least one **Visual Mental Model** (Sections 6 & 8).
  - Every ASCII `<pre>` diagram MUST be **≤ 72 characters wide per line** (so `@media print { pre { white-space: pre-wrap; } }` never wraps or scrambles arrows) OR use a clean responsive inline `<svg viewBox="...">` with `currentColor`/CSS variables for dark & light mode!
  - Escape ALL `<` characters inside `<pre><code>` blocks as `&lt;` (zero raw `<` in code blocks).
  - Keep `.py-cell` labs concise (ideally ≤ 65 lines) so `@media print` avoids half-page gaps.

### 2.2 Exact 18-Section Spring Weekly Template (Mapped to Existing `spring/assets/spring.css`)

**NO CSS rewrite.** Every single section below maps strictly to verified existing classes in `spring/assets/spring.css` (180 classes) and existing JS hooks in `spring-ui.js`, `spring-pyodide.js`, and `spring-opcount.js`:

| # | Target Template Section | Exact HTML / `spring.css` Mapping | Placement & Budget Notes |
| :-: | :--- | :--- | :--- |
| — | **Topbar & Hero** | `<header class="topbar">` (unified nav: `Home`, `Syllabus`, `Projects`, `Exam prep`, `PyQuest`, `Print view`, `Print`, `Dark mode`) + `<section class="hero">` (eyebrow, `<h1>`, `.lede`, `.meta-row` with 3-hour split chip `1h lecture · 50m PyQuest CORE · 1h studio`, `.btn-row` linking Colab + `/courses/pyquest/dsa/#world-wN`) + `.print-toolbar.no-print` | Standard across W1–W14. |
| **1** | **Engineering Opening Problem** | `<div class="callout callout-mech"><span class="callout-label">Engineering Opening Problem</span>...</div>` right under `.print-toolbar` (above `.objectives`) | Concrete 3–5 line robot/CNC/sensor bottleneck motivating the entire week before any abstraction. |
| **2** | **Why This Matters** | `<div class="core-skill-box"><span class="skill-label">Why this matters &mdash; ...</span><p>...</p></div>` | Connects the opening problem to real-time deadlines, memory limits, or scaling cliffs. |
| **3** | **Learning Outcomes** | `<div class="objectives"><span class="box-label">Learning Outcomes (Week NN)</span><ul>5–7 measurable bullets</ul></div>` | 5–7 concrete, testable action verbs (`Implement`, `Trace`, `Measure`, `Compare`, `Choose`). |
| **4** | **Prior Knowledge + *"Need a refresher?"*** | `<div class="callout callout-prereq"><span class="callout-label">Prior Knowledge &amp; Need a Refresher?</span><p>Assumed skills...</p><details class="solution-toggle"><summary>Need a refresher? Quick CP1/CP2 &amp; earlier DSA links</summary><ul>1–3 exact links from DSA_PREREQUISITE_MATRIX.md §5.2</ul></details></div>` | Compact, collapsible; links active `../../../fall/cp1/web/Week_NN.html`, `../../cp2/wN/`, or `../wK/`. Never bloats main flow! |
| — | **Table of Contents** | `<nav class="toc" aria-label="Lesson contents"><span class="box-label">On this page</span><ol>...</ol></nav>` | Clean anchor links for every numbered `<section>`. |
| **5** | **New Concepts** | `<section id="concepts"><h2 id="h-concepts"><span class="sec-num">01</span>...</h2>...` (with `.key-eq`, `.table-wrap`, `.callout-info`) | Builds each concept gently from the opening problem; zero hidden Python syntax! |
| **6** | **Visual Mental Model** | Dedicated `<div class="callout callout-info">` or `<figure>` inside Section 01/02 containing a **≤72-ch ASCII box-and-arrow diagram** OR clean inline `<svg>` | Mandatory in ALL 14 weeks (incl. W1, W6, W7, W12, W14). |
| **7** | **Small Python Example** | Compact 5–15 line `<pre><code>` snippet immediately below the mental model (before any 40+ line class!) | Bridges the picture to minimal working Python syntax. |
| **8** | **Trace by Hand** | `<section id="trace"><h2><span class="sec-num">02</span>Trace by Hand</h2>` using `.worked-example` + `.predict-first` prompt ("Predict each row before opening the steps") + `<details class="wex-steps">` with step-by-step state table (`.table-wrap`) | Students trace variables/pointers/indices on paper BEFORE coding. |
| **9** | **Implementation** | `<section id="implementation"><h2><span class="sec-num">03</span>Implementation &amp; Interactive Labs</h2>` with `[data-py-cell]` editable Pyodide cell(s) using the **exact Section 5 canonical API** | Every class/method matches PyQuest 1-to-1. |
| **10** | **Tests with `assert`** | Dedicated `assert` verification block inside the `[data-py-cell]` (clearly headed `# --- Tests with assert ---` testing normal, boundary, empty, and error cases; mandatory in W1 too!) | Reuses CP2 W9 `assert` mastery immediately from Week 1. |
| **11** | **Cost / Complexity** | `<section id="cost"><h2><span class="sec-num">04</span>Cost &amp; Empirical Scaling</h2>` with honest Big-O table (`.table-wrap` with worst/expected/amortized qualifiers) + `[data-opcount]` widget (`count_ops(n)` with real instrumented loops, never faked constants!) | Distinguishes analytical Big-O from educational cost model and `time.perf_counter()`. |
| **12** | **Engineering Example** | `<section id="engineering"><h2><span class="sec-num">05</span>Mechatronics Engineering Example</h2>` featuring a `.callout-mech` + applied `[data-py-cell]` lab (e.g., fault scanner, encoder buffer, CNC G-code, robot grid) | Grounds the ADT in real hardware constraints. |
| **13** | **PyQuest CORE Mapping** | Inside `<section id="pyquest"><h2><span class="sec-num">06</span>PyQuest Practice Path (In-Class &amp; Beyond)</h2>`: `.info-grid` / `.info-card` listing exact **CORE** mission titles, IDs, **45–50 min** in-class total, and deep link `/courses/pyquest/dsa/#world-wN` + tool links (`#trace-it`, `#complexity-lab`, `#algo-arena`, `#graph-quest`) | Tells students exactly what finishes in the 1-hour in-class PyQuest block. |
| **14** | **PRACTICE Mapping** | Companion card inside Section 06 listing outside-class **PRACTICE** edge-case missions (~25–30 min) + `.exercise-bank` (`Basic` & `Standard` levels with `details.solution-toggle`) | Clean separation from in-class CORE. |
| **15** | **CHALLENGE Mapping** | Companion card inside Section 06 listing optional **CHALLENGE** beat-the-reference missions (~25–30 min) + `.exercise-bank` (`Challenge` level) | Clear opt-in stretch work. |
| **16** | **Common Mistakes** | `<div class="callout callout-warn"><span class="callout-label">Common Mistakes to Avoid</span><ul>3–4 concrete traps matching manifest misconceptions</ul></div>` | Mandatory in ALL 14 weeks! |
| **17** | **Week Summary** | `<section id="summary"><h2><span class="sec-num">07</span>Week Summary</h2><div class="objectives"><span class="box-label">5 Key Takeaways</span><ul>≤5 crisp bullets</ul></div></section>` | High-signal review (also aligns with `print.html`). |
| **18** | **Exit Question + Self-Check & Project Box** | `<section id="exit-check"><h2><span class="sec-num">08</span>Exit Question &amp; Self-Check</h2>` containing: (a) **Exit Question** in `.callout-tip` (conceptual engineering question answerable in 2–3 sentences with NO Python syntax needed + collapsible `<details class="solution-toggle">` rubric); (b) interactive `.self-check` (`[data-self-check]` with `.sc-item`, `.sc-choices` MCQ & `.sc-input-row` numeric/fill items); (c) **Honest Project Box** (`.project-step-box` ONLY saying `"Milestone due in PyQuest"` on the 5 actual milestone weeks W4, W7–8, W9–11, W12–13, W14; on prep weeks W1–3, W5–6, W10 saying `"Project Studio (No PyQuest Submission This Week)"` with exact prep task); (d) `<nav class="week-nav">`. | Zero phantom project deadlines; metacognitive closure every week. |

> **Section Number Integrity Rule:** Always verify `<span class="sec-num">01</span>` through `08` strictly increment with zero duplicates (fixes W9 duplicate `07`).

### 2.3 Unified Topbar & PyQuest Deep-Link Convention

- **Weekly lesson topbar (`w1`–`w14/index.html`):**
  `Home (../)` · `Syllabus (../syllabus.html)` · `Projects (../projects/)` · `Exam prep (../exam-prep/)` · `PyQuest (/courses/pyquest/dsa/#world-wN)` · `Print view (?print=1)` · `Print` button · `Dark mode` button.
- **Hub pages (`index.html`, `syllabus.html`, `print.html`, `projects/index.html`, `exam-prep/index.html`):** Same 5 core links (`Home`, `Syllabus`, `Projects`, `Exam prep`, `Print packet` / `PyQuest`) so navigation never disappears on any page.
- **PyQuest deep links:**
  - Weekly pages → `/courses/pyquest/dsa/#world-wN`
  - Diagnostic links (W1) → `/courses/pyquest/dsa/#diagnostic`
  - Build / Structure Lab → `/courses/pyquest/dsa/#structure-lab`
  - Trace It → `/courses/pyquest/dsa/#trace-it`
  - Complexity Lab → `/courses/pyquest/dsa/#complexity-lab`
  - Algorithm Arena (W4, W7, W8, W11) → `/courses/pyquest/dsa/#algo-arena`
  - Graph Quest (W12, W13) → `/courses/pyquest/dsa/#graph-quest`
  - Project boxes & hub → `/courses/pyquest/dsa/#projects`

### 2.4 Unified Grading Policy & 5-Milestone Project Schedule (Single Source of Truth)

Applied identically across `syllabus.html`, `index.html`, `projects/index.html`, `exam-prep/index.html`, `content.md`, and `manifest.js`:

- **Weekly In-Class Structure (`3 h / week`):** `1 h lecture` · `1 h PyQuest CORE (45–50 min target)` · `1 h supervised project studio with 3–4 min random demos`. In Midterm week and Week 14: `~2 h live project presentations for everyone`.
- **Course Assessment Structure:**
  - **Written & Practical Exams:** **Midterm Exam (Weeks 1–7)** and **Final Exam (Weeks 1–14)** — weighted 50% Midterm / 50% Final within the course exam component (exact registrar exam-vs-project split is announced on the institutional syllabus/LMS each term).
  - **Semester Project (12 Random-Draw Projects):** Graded internally as **30% PyQuest milestone steps (5 milestones)** + **30% random weekly in-class demos** + **40% final live presentation**. **Mandatory Pass Rule:** Without passing the final live presentation (running your own code on an unseen dataset and completing one live modification), the project does not pass.
  - **Ungraded Study Tools:** Weekly web lessons, Colab notebooks, worked exercises, and the Week 1 CP1+CP2 Warm-Up Diagnostic are ungraded learning materials (`counts_toward_grade: false`).
- **Exact 5 PyQuest Project Milestones (aligned 1-to-1 with `projects-catalog.js`):**
  1. `w04_naive` — **Week 4** (Prep in W1–W3 studio: draw project, read CSV format, sketch baseline; **Submit in W4**).
  2. `w07_improve1` — **Weeks 7–8** (Prep in W5–W6 studio: trace bottlenecks & plan sorting/hashing; **Start W7, Submit due W8** + Midterm live demo).
  3. `w09_improve2` — **Weeks 9–11** (Work across W9–W10 studio; **Start W9, Submit due W11**).
  4. `w12_graph` — **Weeks 12–13** (**Start W12, Submit due W13**).
  5. `w14_bench` — **Week 14** (**Submit before/during Week 14 live presentation session** — NEVER `"Due before next class"`!).

---

## 3. Phase 4 Contract — Week 1 Reference Redesign (ZERO OOP in Week 1!)

> **Gate Requirement:** Phase 4 implements Week 1 (`spring/dsa/w1/index.html` + PyQuest W1 in `bank-w01-w04.js` + W1 metadata in `manifest.js`) FIRST as the reference benchmark before parallel Phase 5–8 workers proceed.

### 3.1 Non-Negotiable Week 1 Rules

1. **ZERO Python `class` / OOP anywhere in Week 1** — not in Spring `w1/index.html`, not in `Week_01.ipynb`, not in PyQuest W1 CORE, PRACTICE, CHALLENGE, CHECKPOINT, or Diagnostic! (`SensorReading`, `FaultRegistry`, `__init__`, `self`, `__repr__`, `__len__`, `__getitem__` ALL live in Week 2.)
2. **Teach Python `set` from Scratch (NEW DSA MATERIAL):** Motivate `set` directly from the Opening Problem (*"A factory controller checks 10,000 incoming sensor readings against 5,000 active fault codes inside a 50 ms scan cycle"*). Teach `seen_ids = set()` (vs `{}` dict!), `.add(x)`, `.discard(x)` vs `.remove(x)`, `x in seen_ids`, uniqueness, and why keys must be hashable (ints, strings, tuples — not lists). Replace set comprehensions (`{sid for ...}`) with clear `for` loops or `set(...)`.
3. **Gradual Big-O Progression (No AA Leakage):**
   - Start with concrete doubling experiments (`n = 50, 100, 200, 400`):
     - Stays roughly the same (`×1`) → **$O(1)$** (constant)
     - Roughly doubles (`×2`) → **$O(n)$** (linear)
     - Roughly quadruples (`×4`) → **$O(n^2)$** (quadratic)
   - Briefly **preview** $O(\log n)$ (*"adds ~1 step when $n$ doubles — you will build this in Week 6 Binary Search"*) and $O(n \log n)$ (*"a little more than doubles — you will build this in Week 7 Merge Sort"*) in one compact forward-looking note — do **NOT** test $\log_2 n$ or $n \log n$ algebra in W1 checkpoints, and **REMOVE** formal $T(n) \le c \cdot g(n)\ \forall n \ge n_0$ proofs and log-log power-law slopes from W1!
4. **Embed the 4-Tool Student Measurement Note (from `DSA_MEASUREMENT_MODEL.md` Part B):** Clearly distinguish (1) analytical Big-O (with worst/expected/amortized qualifiers), (2) educational cost model (manual `ops += 1` + PyQuest Complexity Lab estimated ops), (3) `time.perf_counter()` (noting batch loops & browser WASM coarsening), and (4) embedded MCU/PLC real-time worst-case deadlines.
5. **Fix `w1/index.html` Op-Count Widget Honesty:** Do NOT hardcode `set_ops = 1` hiding `set(data)`! Measure `m` queries against `n` items explicitly showing:
   - `list` repeated membership: `m` linear scans → **$O(m \cdot n)$ worst-case** ($O(n^2)$ when $m = n$), counting real loop comparisons.
   - `set` upfront build + `m` lookups: explicitly display `build_ops = n` + `lookup_ops = m * 1` (with an explicit code comment explaining `1` represents the expected `O(1)` hash-table lookup cost model, `O(n + m)` expected total, `O(n)` expected when $m = n$, plus a warning that `set` lookup can degrade to $O(n)$ worst-case under hash collisions!).
6. **Mandatory `assert` Tests in Week 1:** Include an explicit `# --- Tests with assert ---` block in Lab 1.1 (`linear_scan_count` testing early index 0, middle, last, not-found, empty list) and Lab 1.2 (`count_active_faults` verifying list and set implementations return identical answers on empty, no-match, all-match, and duplicate inputs).

### 3.2 Exact Week 1 PyQuest Specification (`bank-w01-w04.js`, `manifest.js`)

- **Diagnostic (`dsa-diag-warmup`, ungraded, `counts_toward_grade: false`, ≤8 min):**
  - Keep **8 items (`dsa-diag-01` .. `dsa-diag-08`)** so `e2e-platform.mjs:5647` (`dsaDiagCount === 8`) and weak-skill routing (`dsa-diag-04` `cp1:lists`, `dsa-diag-06` `cp2:adv_funcs`) pass 100% unchanged!
  - Confirm **ZERO `class` and ZERO `set` items** in `dsa-diag-01..08` (all 8 already test variables, conditionals, loops, list aliasing, dict `.get`, `None` sentinel default, decomposition, dict counter — verify wording stays crisp).
- **Week 1 CORE (3 items · 45 min total — fits comfortably in 60 min in-class slot + passes `curriculum-validator.mjs` `MIN_CORE_ITEMS = 3`!):**
  1. `dsa-w01-onboard` (`code`, `10 min`, skills: `["big_o", "benchmark"]`, prereqs: `[]`, review_prereqs: `["cp1:loops", "cp1:lists"]`): **Preserved ID!** Write `linear_scan_count(ids, target)` returning `(found_bool, steps_checked)` so students see early (`1`), middle (`~n/2`), last (`n`), and not-found (`n`) inspection counts firsthand.
  2. `dsa-w01-trace-scan` (`trace_structure`, quiz mode with `options`, `structureType: "array"`, `15 min`, skills: `["big_o"]`, prereqs: `["dsa-w01-onboard"]`): Watch It — real Python trace of `linear_scan(sensor_ids, target)` (pure function on a plain `list` — ZERO `class`!) inspecting indices `0..n-1`, then predicting what happens to step count when list size doubles.
  3. `dsa-w01-measure-list-vs-set` (`measure_ops`, `20 min`, skills: `["big_o", "benchmark"]`, prereqs: `["dsa-w01-onboard"]`, review_prereqs: `["cp1:lists"]`): **Preserved ID for `e2e-platform.mjs:5718`!** `count_active_faults(incoming_ids, known_faults)`: convert `known_faults` to a `set` once before the loop; explicitly state **`O(m · n)` worst-case** vs **`O(n + m)` expected** (testing the `m == n` driver case → **`O(n^2)` vs `O(n)` expected**), update prompt to `"Click **Run & Measure**"`, keep `[data-pq-growth-choice="O(n)"]` and budget line!
- **Week 1 PRACTICE (3 items · 30 min outside class):**
  1. `dsa-w01-prac-set-basics` (`code`, `10 min`, skills: `["benchmark"]`): Pure function `apply_fault_events(initial_codes, events)` teaching `set()`, `.add()`, `.discard()` (safe removal without `KeyError`), `in`, falsy ID `0` safety, and returning sorted active codes — ZERO `class`!
  2. `dsa-w01-prac-growth-classes` (`concept`, `10 min`, skills: `["big_o"]`): Match doubling behavior (`stays ~same`, `doubles`, `quadruples`) to `O(1)`, `O(n)`, `O(n^2)`.
  3. `dsa-w01-prac-measurement-tools` (`concept`, `10 min`, skills: `["benchmark"]`): Distinguish analytical Big-O, PyQuest's estimated operation-cost model, `time.perf_counter()` batch timing, and MCU real-time deadlines.
- **Week 1 CHALLENGE (2 items · 30 min outside class):**
  1. `dsa-w01-chal-beat-duplicates` (`measure_ops`, `15 min`, skills: `["big_o", "benchmark"]`): **HONESTLY FIXED!** Implement `find_duplicate_ids(ids)` returning unique repeated sensor IDs **in order of first repeat** (`list` using `seen = set()` + `recorded = set()`, **NO `sorted()` call!**) for genuine **`O(n)` expected** complexity! Prompt includes a crisp callout: *"Why no `sorted()`? Sorting `k` unique duplicates would add `O(k log k)` — making worst-case complexity `O(n log n)` when half the items repeat!"*
  2. `dsa-w01-chal-measure-nested` (`measure_ops`, `15 min`, skills: `["big_o", "benchmark"]`): Triangular pair loop `n(n-1)/2` → `O(n^2)` (update prompt to `"Click **Run & Measure**"`).
- **Week 1 CHECKPOINT (`dsa-w01-chk`, 3 randomized variants `v0`/`v1`/`v2`, 15 min, ZERO `class`/OOP):**
  - `v0`: `q1` (doubling table → `O(n^2)`), `q2` (`set` vs `list` expected `O(1)` membership & `set()` vs `{}`), `c1` (`code`, pure function `filter_allowed_ids(incoming, allowed)` using `set`).
  - `v1`: `q1` (two-input `m` queries over `n` items: `O(m·n)` vs `O(n+m)` expected), `q2` (best/worst case of linear scan), `c1` (`code`, pure function `count_unique_alerts(events)` using `set` with `.add()`/`.discard()`).
  - `v2`: `q1` (single-pass loop with expected `O(1)` set lookup → `O(n)` expected), `q2` (why PyQuest estimated ops & `perf_counter()` batching differ from `time.time()`), `c1` (`code`, pure function `first_over_threshold(readings, limit)` returning `(index, steps_checked)`).
- **Week 1 `manifest.js` updates:**
  - `SKILLS`: move `{ id: "classes_primer", name: "Python Classes", group: "Foundations", week: 2 }` to `week: 2` (matching `review-bridge.js:79`!).
  - `WEEKS[0]` (`dsa_w01_measure`): `skills: ["big_o", "benchmark"]` (remove `classes_primer` from W1!), update `intro` & `outcomes` to remove OOP and `"exact"`/`"prove"`, keep `status: "ready"`, `midterm: true`.

---

## 4. Phase 5 Contract — Week 2 Object Model Primer + `DynamicArray`

### 4.1 Spring `spring/dsa/w2/index.html` Blueprint (18-Section Template)

1. **Opening Problem:** A 6-axis robot arm streams encoder readings (`sensor_id`, `value`, `unit`), tracks active fault codes, and logs bursts of unknown length into a growable array — plain parallel lists (`ids`, `vals`, `units`) quickly go out of sync.
2. **Section 01 — Minimal Python Object Model (Taught from Scratch!):**
   - `class SensorReading`: `__init__(self, sensor_id, value, unit="deg")`, `self`, instance attributes, methods (`is_above(self, limit)`), `__repr__(self)` (using clear `f"SensorReading({self.sensor_id}, {self.value}, {self.unit})"` — or explicitly explaining `{x!r}` in 1 line if quoting strings!).
   - `class FaultRegistry` (**relocated cleanly from W1!**): `self._active = set(initial_codes)` (with `initial_codes=None` CP2 W2 guard!), `add(code)`, `clear(code)` (using `.discard()`), `has(code)` (`O(1)` expected), `all_sorted()`, and **`__len__(self)`** introduced right here!
   - **Visual Mental Model — Object References & Box-and-Arrow Diagram (≤72 ch):**
     ```
     Variables hold REFERENCES (arrows) to objects in memory:
       a = [10, 20]        b = a  (alias!)        r1 = SensorReading("J1", 45.0)
       a ──► [10, 20]      b ──┘                  r1 ──► [SensorReading: J1, 45.0]

     Preview of Week 3 (objects pointing to objects):
       n1 ──► [value: 10 | next: ──►] ──► [value: 20 | next: None]
     ```
   - **Dunder Methods Mini-Section (`__len__` & `__getitem__`):** Teach BOTH `len(obj) -> obj.__len__()` AND `obj[i] -> obj.__getitem__(i)` explicitly with a 12-line `TelemetryBuffer` example raising `IndexError` on out-of-range indices! **ZERO `@property` decorators** anywhere in W2 (use plain `capacity(self)` method).
3. **Section 02–05 — Contiguous Memory & `DynamicArray` (Unified Name!):**
   - Rename `GrowableArray` → **`DynamicArray`** everywhere in `w2/index.html`, `Week_02.ipynb`, and PyQuest W2!
   - Exact canonical `DynamicArray` API:
     - `__init__(self, initial_capacity=2)` → `self._data = [None] * initial_capacity`, `self._size = 0`, `self._capacity = initial_capacity`, `self.resizes = 0`, `self.copies = 0`
     - `__len__(self) -> int`
     - `capacity(self) -> int` (plain method — NO `@property`!)
     - `__getitem__(self, index) -> Any` (raises `IndexError` if `index < 0 or index >= self._size`)
     - `__setitem__(self, index, value) -> None` (or `set(self, index, value)` — support `__setitem__` AND `set` cleanly, or standardize on `__getitem__` + `set(index, value)`! Let's specify exact canonical methods below!)
     - `append(self, value) -> None` (doubles `_capacity` via `_resize(self._capacity * 2)` when full)
     - `pop(self) -> Any` (raises `IndexError` if empty; clears vacated slot to `None`)
     - `insert_at(self, index, value) -> int` (shifts right, returns number of shifts; raises `IndexError` if `index < 0 or index > self._size`)
     - `to_list(self) -> list`
   - Amortized doubling intuition: show exact copy sum (`1 + 2 + 4 + ... <= 2n - 2 < 2n`, average `< 2` copies per append → **`O(1)` amortized**, single resize **`O(n)` worst-case**), contrasting against `+1`/`+4` additive growth (`O(n^2)` total across `n` appends) and `list.insert(0, x)` (`O(n)` per call, `O(n^2)` total).

### 4.2 Exact Week 2 PyQuest Specification (`bank-w01-w04.js`, `manifest.js`)

- **CORE (4 items · 50 min total — ≤ 60 min in-class budget!):**
  1. `dsa-w02-classes-1` (`build_structure`, `structureType: "array"`, `className: "SensorReading"`, `10 min`, skills: `["classes_primer"]`): Relocated from W1! Build `SensorReading` (`__init__`, `is_above`, `__repr__`).
  2. `dsa-w02-build-dynarray` (`build_structure`, `structureType: "dynamic_array"`, `className: "DynamicArray"`, `15 min`, skills: `["classes_primer", "dynamic_array"]`): Build `DynamicArray` with `__init__(initial_capacity=2)`, `__len__`, `__getitem__`, `capacity()` (NO `@property`!), `append` (doubling `_resize`), `to_list`, `resizes`.
  3. `dsa-w02-trace-dynarray` (`trace_structure`, `structureType: "dynamic_array"`, `10 min`, skills: `["dynamic_array"]`): Watch It — trace `(size, capacity, total_copies)` across doubling resizes.
  4. `dsa-w02-measure-append-vs-insert0` (`measure_ops`, `15 min`, skills: `["dynamic_array", "benchmark"]`): Compare amortized `O(1)` `append()` vs `O(n)` `insert(0)` across `n` calls (`O(n)` vs `O(n^2)` total).
- **PRACTICE (4 items · 40 min outside class):**
  1. `dsa-w02-classes-2` (`build_structure`, `structureType: "array"`, `className: "FaultRegistry"`, `10 min`, skills: `["classes_primer"]`): Relocated from W1! Build `FaultRegistry` (`__init__(initial_codes=None)`, `add`, `clear` using `.discard()`, `has`, `__len__`, `all_sorted`).
  2. `dsa-w02-prac-dynarray-pop` (`build_structure`, `structureType: "dynamic_array"`, `className: "DynamicArray"`, `10 min`): Add `pop()` clearing vacated slot to `None` + `IndexError` guard.
  3. `dsa-w02-concept-amortized` (`concept`, `10 min`): Doubling copy math (FIX hint to `<= 2n - 2 < 2n`, matching `opt[0]`!).
  4. `dsa-w02-prac-trace-bounds` (`trace_structure` code-fix, `10 min`): Watch & Fix broken `_resize` copy loop.
- **CHALLENGE (2 items · 35 min outside class):**
  1. `dsa-w02-chal-beat-plus1` (`measure_ops`, `15 min`): Replace `+1` resize with `*2` doubling under op budget.
  2. `dsa-w02-chal-insert-at` (`build_structure`, `className: "DynamicArray"`, `20 min`): `insert_at(index, value)` & shift counter.
- **CHECKPOINT (`dsa-w02-chk`, 3 randomized variants `v0`/`v1`/`v2`, 15 min):**
  - All 3 variants test `DynamicArray` / `TelemetryBuffer` / `FaultRegistry` using `__init__`, `self`, `__len__`, `__getitem__`, `capacity()` (NO `@property`!), doubling cost, and `insert(0)` shift counts.
- **Badge predicate update (`manifest.js:899`):** `"classes-ready": (s) => Boolean(s && s.done && s.done["dsa-w02-classes-1"] && s.done["dsa-w02-classes-2"])`.

---

## 5. Phase 6 Contract — Weeks 3–14 Canonical Shared API Signatures (Zero Drift!)

Every class name, method name, parameter order, and return/error convention below is the **single canonical contract** shared verbatim by `spring/dsa/w3..w14/index.html`, `spring/dsa/notebooks/Week_03..14.ipynb`, and `pyquest/packs/dsa/bank-*.js`.

| Week | Canonical Class(es) / Function(s) | Exact Method Signatures & Return/Error Contract | Mandatory Pedagogical Fixes in Spring Notes & PyQuest |
| :---: | :--- | :--- | :--- |
| **W03** | `Node`, `LinkedList`, `RobotTrail` | • `Node(value, next_node=None)` (`self.value`, `self.next`)<br>• `LinkedList()`: `self.head = None`, `self._size = 0` (notes also show optional `self.tail` extension clearly!)<br>  - `prepend(value) -> None` (`O(1)`)<br>  - `append(value) -> None` (`O(n)` head-only; notes explain `O(1)` with `tail`)<br>  - `contains(value) -> bool` (`O(n)`)<br>  - `pop_head() -> Any \| None` (returns `None` on empty!)<br>  - `delete(value) -> bool` (removes first match)<br>  - `delete_all(value) -> int` (removes all matches, returns count)<br>  - `insert_after(target, value) -> bool`<br>  - `reverse() -> None` (in-place 3-pointer)<br>  - `to_list() -> list`, `__len__() -> int`<br>• `RobotTrail`: `record(pose)`, `undo() -> pose \| None`, `delete_waypoint(pose) -> bool`, `to_list() -> list` | • Unify `pop_head() -> None` (no `IndexError` drift).<br>• Explicitly teach `delete_all(value)` consecutive-head loop in W3.<br>• Replace hardcoded opcount formulas (`n+1`, `2`) with real instrumented loops.<br>• Bridge object references (`a.next -> b`) from W2.<br>• Mark Floyd's cycle check as Challenge. |
| **W04** | `Stack`, `validate_gcode_brackets`, `RingBuffer`, `JobQueue`, `DualStackUndo` | • `Stack()`: `push(x)`, `pop()` (raises `IndexError` on empty), `peek()` (raises `IndexError`), `is_empty() -> bool`, `__len__() -> int`<br>• `validate_gcode_brackets(line: str) -> bool`<br>• `RingBuffer(capacity)`: `enqueue(x) -> bool` (`False` when full — non-throwing embedded style!), `dequeue() -> Any \| None` (`None` when empty), `peek() -> Any \| None`, `is_empty() -> bool`, `is_full() -> bool`, `__len__() -> int`, `items_in_order() -> list`<br>• `JobQueue()` (`collections.deque`): `enqueue(job)`, `dequeue() -> job \| None`, `__len__() -> int`<br>• `DualStackUndo()`: `do(action)`, `undo() -> action \| None`, `redo() -> action \| None` (clears redo stack on `do`) | • Unify `RingBuffer` return convention (`True`/`False`/`None`) across Spring W4 & PyQuest W4 (explain embedded non-throwing rationale).<br>• Teach interleaved bracket counter-trap (`([)]`) AND `DualStackUndo` explicitly in Spring W4!<br>• Fix `dsa-w04-chal-beat-pop0` prompt/driver to match `return out` (`list` of FIFO readings; rename driver var `drained = drain_sensor_queue(readings)`).<br>• Replace archived `web/Week_05_P1..P2` inline links with active project hub links. |
| **W05** | `factorial`, `total_mass`, `fib_naive`, `fib_memo` | • `factorial(n: int) -> int`<br>• `total_mass(part: dict) -> float` where `part = {"name": str, "mass_g": float, "parts": list[dict]}` (unified nested dict BOM — zero extra class friction!)<br>• `fib_naive(n: int) -> int`<br>• `fib_memo(n: int, memo=None) -> int` (explicit `None` sentinel default!) | • Connect call-stack frames directly to W4 `Stack`.<br>• Remove premature tree jargon (`left spine`, `leaf`, `internal node`) and underived $O(\phi^n)$ (use "exponential $\approx 2^n$").<br>• Keep memoization strictly as a **first look** (AA owns DP). |
| **W06** | `linear_search`, `binary_search`, `lower_bound`, `SortedTelemetryIndex` | • `linear_search(items, target) -> int` (`-1` if missing)<br>• `binary_search(sorted_items, target) -> int` (`-1` if missing)<br>• `lower_bound(sorted_items, target) -> int` (first index `>= target`)<br>• `SortedTelemetryIndex(records)` (`records` = list of `(ts_ms, value)`): `find_exact(ts_ms) -> value \| None`, `query_window(t_lo, t_hi) -> list` (`O(\log n + k)`), `count_in_window(t_lo, t_hi) -> int` | • **Formally introduce $O(\log n)$ halving growth here!**<br>• Explicitly introduce `bisect_left`/`bisect_right`.<br>• Use named helper `def _get_ts(rec): return rec[0]` (or 3-line `lambda` callout) — no silent unexplained `lambda`.<br>• Qualify hash comparison row as `O(n + m)` expected. |
| **W07** | `insertion_sort`, `merge`, `merge_sort` | • `insertion_sort(items: list) -> list` (returns new sorted list or in-place clearly stated: **standardize on returning a sorted copy `arr = items[:]`** so tests stay pure & side-effect safe, plus `insertion_sort_ops(items) -> (sorted_list, comps, shifts)` for counting!)<br>• `merge(left: list, right: list) -> list` (uses `<=` for stability!)<br>• `merge_sort(items: list) -> list` | • **Formally introduce $O(n \log n)$ here!**<br>• Focus cleanly on **Insertion Sort & Merge Sort** (+ Timsort overview; zero Bubble/Selection clutter in core notes).<br>• Fix `manifest.js:294` **`midterm: true`** (W1–W7 Midterm boundary!).<br>• Replace unexplained `lambda` key in stability example with named `def get_priority(job)`. |
| **W08** | `stable_hash`, `ChainingHashTable`, `LinearProbingHashTable` | • `stable_hash(key: str, capacity: int) -> int` (explicitly explains `ord(ch)`!)<br>• `ChainingHashTable(capacity=8)`: `put(key, value)`, `get(key, default=None)`, `delete(key) -> bool`, `load_factor() -> float`, `__len__() -> int`, `__contains__(key) -> bool` (explicitly taught!)<br>• `LinearProbingHashTable(capacity=11)`: `_DELETED = object()` sentinel, `put(key, value)`, `get(key, default=None)`, `delete(key) -> bool`, `load_factor() -> float` (active `size / cap`), `effective_load() -> float` (`(size + tombstones) / cap`), `__len__() -> int`, `__contains__(key) -> bool` | • Bridge directly from CP1/CP2 `dict` ("opening the black box behind `dict` and `set`").<br>• Show a tiny 10-line direct-bucket snippet BEFORE full classes.<br>• Explicitly teach `ord(ch)` and `__contains__`.<br>• Standardize all hash-table bounds to **`O(1)` expected (`O(n)` worst-case)** and amortized expected for `put` with rehash. |
| **W09** | `MinHeap`, `WeldingTaskScheduler` | • `MinHeap()`: `push(item)`, `pop()` (raises `IndexError` on empty), `peek()` (raises `IndexError` on empty), `__len__() -> int`, `heapify(items: list) -> MinHeap` (class/factory or `build_heap(items)` — use `MinHeap.from_list(items)` or standalone `heapify_list(items)`!)<br>• `WeldingTaskScheduler()` (`heapq` with `(priority, seq, job_id)` FIFO tie-breaking): `add_job(priority, job_id)`, `next_job() -> str \| None`, `peek_job() -> str \| None`, `__len__() -> int` | • **CRITICAL:** Add a crisp 5-minute **"Complete Binary Tree & Array-Index Mini-Primer"** (`root`, `parent=(i-1)//2`, `left=2i+1`, `right=2i+2`, `leaf`, `level`, `height = floor(log2 n)`) with a ≤72-ch synchronized tree+array diagram BEFORE `MinHeap`!<br>• Explain lexicographic tuple tie-breaking `(priority, seq, job_id)` explicitly.<br>• Fix duplicate `<span class="sec-num">07</span>` → `08`.<br>• Remove forward reference to `TreeNode` left/right pointers. |
| **W10** | `TreeNode`, `preorder`, `inorder`, `postorder`, `level_order`, `tree_height`, `count_nodes`, `eval_expr` | • `TreeNode(value, left=None, right=None)`<br>• `preorder(root) -> list`, `inorder(root) -> list`, `postorder(root) -> list`<br>• `level_order(root) -> list` (using `collections.deque`)<br>• `tree_height(root) -> int` (**STRICT CONVENTION EVERYWHERE:** `tree_height(None) == -1`, single leaf `== 0`!)<br>• `count_nodes(root) -> int`<br>• `eval_expr(root) -> float` | • Unify height convention (`None -> -1`, leaf `-> 0`) across Spring W10, W11, PyQuest W10/W11, and Algorithm Arena BST Sandbox!<br>• Show 8-line `TreeNode` creation snippet before traversal functions. |
| **W11** | `BSTNode` (or `TreeNode`), `BST` | • Reuse `TreeNode(key, left=None, right=None)` (or `BSTNode(key, left=None, right=None)` — let's use `BSTNode` with `.value`/`.key`, wait: `dsa-labs.js:480` renders `node.value`! **CRITICAL ENGINE CHECK:** `PQ_HARNESS` inspects `.value` or `.key` — using `.key` or `.value`? Let's standardize on `BSTNode(key, left=None, right=None)` with `self.key = key` AND `self.value = key` OR `TreeNode(value, ...)` — actually let's specify `BSTNode(value, left=None, right=None)` so `node.value`, `node.left`, `node.right` works identically in W10 `TreeNode`, W11 `BST`, AND `dsa-labs.js` `renderHeapOrTreeSVG`!).<br>• `BST()`: `insert(value)`, `contains(value) -> bool`, `min_value() -> Any \| None`, `inorder() -> list`, `delete(value) -> bool` (0/1/2-child with in-order successor), `height() -> int` (`-1` empty, `0` leaf), `__len__() -> int`<br>• Helpers: `bst_from_sorted(sorted_vals) -> BST`, `is_valid_bst(root) -> bool`, `range_query(root, lo, hi) -> list` | • **Remove untaught `__slots__`** (`w11:379`) and **remove inconsistent list-based `SimpleBST`** from Lab 11.2 (reuse `BST`!).<br>• Headline every BST bound as **`O(h)` (`O(\log n)` balanced / `O(n)` worst-case degenerate chain)**.<br>• Briefly gloss self-balancing trees in 1 plain sentence (no AVL/Red-Black/treap jargon dump). |
| **W12** | `Graph` | • `Graph()`: `self.adj = {}` (dict mapping vertex → list of neighbors)<br>  - `add_vertex(u) -> None`<br>  - `add_edge(u, v, directed=False) -> None`<br>  - `neighbors(u) -> list`<br>  - `bfs(start) -> list` (`deque` + `visited = set()` marked on enqueue!)<br>  - `dfs(start) -> list` (explicit stack or recursion clearly traced)<br>  - `connected_components() -> list[list]` | • Add ≤72-ch side-by-side **Visual Mental Model** comparing a 5-node graph, its adjacency list, and its adjacency matrix.<br>• Highlight `bfs_visited_late` bug explicitly.<br>• Qualify `visited` set & edge-set lookups as `O(1)` expected.<br>• Gloss `handshaking lemma` / `bipartite` in plain English (optional Challenge). |
| **W13** | `RobotGrid`, `shortest_grid_path` | • `RobotGrid(grid: list[list[int]])` (`0` = free, `1` = obstacle):<br>  - `in_bounds(r, c) -> bool`<br>  - `is_free(r, c) -> bool`<br>  - `free_neighbors(r, c) -> list[tuple[int, int]]` (**PLAIN `list` RETURN — ZERO `yield`!**)<br>  - `shortest_path(start, goal) -> list[tuple[int, int]] \| None` (4-neighbor unweighted BFS + `parent` dict reconstruction)<br>  - `distance_to_nearest_dock(docks) -> dict` (multi-source BFS)<br>• Standalone wrapper `shortest_grid_path(grid, start, goal) -> list \| None` | • **Remove unintroduced `yield` generator** (`w13:108`) and set comprehension (`w13:224`)!<br>• Gloss Chebyshev distance & obstacle inflation in plain English in Ex 3/5.<br>• Preserve clean **Unweighted-Only ↔ Year 3 AA** boundary (Dijkstra/A* = AA W9–W10). |
| **W14** | `FastLogIndexer` | • `FastLogIndexer(records=None)` (`records` = `(ts_ms, sensor_id, level, temp_c)`):<br>  - `ingest(record) -> None` (or `build(records)`)<br>  - `by_sensor(sensor_id) -> list` (`O(1)` expected bucket lookup)<br>  - `in_time_range(t_lo, t_hi) -> list` (`O(\log n + k)` via `bisect`)<br>  - `top_k_hottest(k) -> list` (`O(n \log k)` via `heapq`) | • Replace untaught `setdefault` & `lambda` with clean `if sensor_id not in ...` and named helpers.<br>• Fix `count_ops(n)` widget so unsorted logs are genuinely sorted & counted (or explicitly separate upfront sort cost from query cost).<br>• Fix `.project-step-box` wording (NO `"Due before next class"`!).<br>• Fix BST row (`w14:222`) to `O(h): O(log n) balanced / O(n) worst` and all `dict` rows to `O(1) expected`.<br>• Align to active 12-project hub & justification rubric (demote `web/Week_05_P1..P4`). |

---

## 6. Phase 7 Contract — PyQuest Engine, Weeks 5–14 Campaign & Live Graph Quest

### 6.1 File Split, Lazy-Load Registration & 14-Week Manifest Merge

- **Public Pack Files under `pyquest/packs/dsa/`:**
  1. `pyquest/packs/dsa/bank-w01-w04.js` (REVISED): `diagnostic` (8 items), W1–W4 items (with OOP moved W1→W2, CORE capped at 45–50 min/wk, `dsa-w01-chal-beat-duplicates` & `dsa-w04-chal-beat-pop0` fixed, button labels fixed), W1–W4 coach topics (fixed `coach.benchmark.example`). Registers on `globalThis.__PQ_PACK_DATA__.dsa.bankW01W04`.
  2. `pyquest/packs/dsa/bank-w05-w09.js` (**NEW**): W5–W9 items (strict 4-part rule per week, CORE = **45–50 min** [3–4 items], PRACTICE = 3 items, CHALLENGE = 2 items, CHECKPOINT = 3 randomized variants `v0`/`v1`/`v2` each pairing hidden-test code/build + growth-class/concept check) + W5–W9 coach topics (`recursion`, `binary_search`, `sorting`, `hashing`, `heap_pq`). Registers on `globalThis.__PQ_PACK_DATA__.dsa.bankW05W09`.
  3. `pyquest/packs/dsa/bank-w10-w14.js` (**NEW**): W10–W14 items (strict 4-part rule per week; W10–W13 CORE = **45–50 min** [3–4 items]; **W14 CORE = 30–35 min [3 light synthesis items]** respecting 2 h live presentations!) + W10–W14 coach topics (`trees`, `bst`, `graphs`, `grid_bfs`, `capstone`). Note: for Week 13 `build_structure`/`trace_structure`, use `structureType: "graph"` (which is in `curriculum-validator.mjs:732–746` `validDsaStructureTypes` and renders cleanly in `renderGraphSVG`). Registers on `globalThis.__PQ_PACK_DATA__.dsa.bankW10W14`.
  4. `pyquest/packs/registry.js`: Update `COURSES.dsa.scripts` to:
     ```js
     scripts: [
       "packs/dsa/bank-w01-w04.js",
       "packs/dsa/bank-w05-w09.js",
       "packs/dsa/bank-w10-w14.js",
       "packs/dsa/algo-arena.js",
       "packs/dsa/projects-catalog.js",
       "packs/dsa/manifest.js"
     ]
     ```
     **NEVER add `<script>` tags to `pyquest/dsa/index.html`!**
  5. `pyquest/packs/dsa/manifest.js`:
     - Merge `bankW01W04`, `bankW05W09`, `bankW10W14` items and coach topics/week maps.
     - Set ALL 14 weeks (`W1`–`W14`) to **`status: "ready"`** (exact engine string!).
     - Set Week 7 **`midterm: true`**.
     - Update `VERSION` / `version` to `"2026-dsa-w01-w14"`, `identity.campaignEyebrow` to `"DSA · 14 weeks (Weeks 1–14 live)"`, `identity.footerLabel` to `"14 weeks · DSA Curriculum"`, `navigation` `graph-quest` `tileSub` to `"Graphs & Grid BFS"`.
     - Replace all `"exact"`/`"real"`/`"prove"` overclaims in `COURSE_OUTCOMES`, `MISCONCEPTIONS`, and `WEEKS[*].{intro,outcomes,engineeringFocus}` with accurate qualifiers (`expected O(1)`, `amortized O(1)`, `estimated operation counts`, `empirical evidence`).
     - Update `W14` `intro` to cite the 12-project hub & `FastLogIndexer` instead of legacy `Week_05_P1..P4`.

### 6.2 Exact Engine & Visual Lab Fixes

| Engine File | Exact Fix Specification |
| :--- | :--- |
| **`pyquest/engine/deck-mastery.js`** (`L279–304`) | In `resolveItemFormat(item)`: add explicit branches BEFORE generic `"code"` fallback:<br>• `if (raw === "build_structure" \|\| fam === "build_structure") return "build_structure";`<br>• `if (raw === "trace" \|\| raw === "trace_structure" \|\| fam === "trace_structure") return "trace";`<br>• `if (raw === "measure" \|\| raw === "measure_ops" \|\| fam === "measure_ops") return "measure";`<br>Zero impact on CP1/CP2 formats! |
| **`pyquest/engine/dsa-labs.js`** (`L591, 620, 1445, 1487, 1526, 1959, 1966, 1989, 2026`) | 1. Replace every `"Exact Operations..."` / `"Count exact Python operations"` / `"Exact operation counts ready"` string with **"Estimated Operation Cost (PyQuest Cost Model)"** / **"Measure estimated operation counts..."** / **"Estimated operation counts ready."**<br>2. Add a compact collapsible `<details class="pq-dsa-cost-note">` inside `#complexity-lab` and `MeasureOpsTask` embedding the 4-tool Student Measurement Note (`DSA_MEASUREMENT_MODEL.md` Part B) so students understand bytecode + synthetic AST estimates vs Big-O vs `perf_counter()` vs MCU WCET.<br>3. Fix `TraceStructureTask` code-fix mode (`L1261–1294`) to save/restore `S.drafts[opt.draftKey]`, increment `S.itemFailures`, and mount `PQCoach` / `prereqReview` / `self_missing` tips matching `BuildStructureTask`.<br>4. Append W5–W13 templates to `TRACE_TEMPLATES` (hash table with tombstone, min-heap, BST, graph BFS — **MUST keep `DynamicArray (resize)` at index `0`** for `e2e-platform.mjs:5670`!) and W5–W13 experiments to `COMPLEXITY_EXPERIMENTS` (linear vs binary search, insertion vs merge sort, balanced vs skewed BST — **MUST keep `list vs set lookup` at index `0`** for `e2e-platform.mjs:5701`!). |
| **`pyquest/engine/dsa-labs.js`** (`L2083–2120`, `renderGraphQuest`) | Replace the static `"Opens in Week 12"` placeholder with a **LIVE Interactive Graph Quest Workbench**:<br>• **Tab 1 — Week 12 Sensor Network (Graphs: BFS vs DFS):** Preset factory sensor graphs (Connected Relay Ring, Disconnected Zones, Cycle Trap); toggle **Adjacency List vs Adjacency Matrix** side-by-side display; algorithm toggle **BFS (FIFO `deque`) vs DFS (LIFO Stack)**; **"Late-visited bug" checkbox** demonstrating duplicate queue flooding when marking visited on pop; `Step`, `Play/Pause`, `Reset` buttons updating an interactive SVG graph (color-coded unvisited / frontier / visited) + live Queue/Stack & Visited readout + Connected Components count.<br>• **Tab 2 — Week 13 Robot Occupancy Grid (Unweighted BFS):** Interactive 8×10 grid canvas (click cells to toggle walls `0`/`1`, buttons for presets: Open Corridor, U-Trap, Unreachable Dock; set Start/Goal); `Step Wave`, `Run BFS`, `Reset` buttons animating wave-by-wave BFS distance rings, live `deque` frontier size, parent arrows, and final highlighted minimum-step path (or `"No path — goal unreachable"`). Includes a clean footer callout: *"Unweighted 4-neighbor BFS guarantees fewest steps. Need weighted terrain costs or heuristics? Continue with Dijkstra and A\* in Year 3 Algorithm Analysis (AA)."*<br>• Quick launch buttons to Week 12 & Week 13 PyQuest missions (`#world-w12`, `#world-w13`). |
| **`pyquest/packs/dsa/algo-arena.js`** | 1. **Sorting Arena:** Default selected racers to **Insertion Sort vs Merge Sort**; label Selection Sort and Bubble Sort clearly as `Selection Sort (Optional)` / `Bubble Sort (Optional)` so W7 focus stays crisp while preserving all UI controls and `e2e-platform.mjs:5815–5817`. Relabel `"Compare exact comparisons and array writes"` → `"Compare key comparisons and primary-array writes (note: Merge Sort also allocates an O(n) auxiliary buffer)."`<br>2. **Hash Depot (`m = 11`):** Keep `m = 11`, `DEL` tombstones, and `[aria-label^="Slot "]` intact (`e2e-platform.mjs:5795–5822`), and display BOTH active load factor `α = stored / m` AND effective probe occupancy `α_eff = (stored + tombstones) / m`. |
| **`pyquest/engine/project-lab.js`** (`L509–526`) | In Preview Mode (when loading a project's `publicSample` string locally without server `dataset`), parse CSV/text `publicSample` into a structured `dict` (or provide a lightweight `sampleToDatasetDict(project)` adapter returning `{ raw_text, lines, rows, ... }` matching each project's step contract) so clicking Run in Preview Mode never throws `TypeError: string indices must be integers`. |
| **`pyquest/engine/review-bridge.js`** & **`teacher-mode.js`** | Verify `review-bridge.js:79` (`classes_primer` `week: 2`) matches updated `manifest.js:43`; update `teacher-mode.js:319` fallback status from `"coming_soon"` to resolve from `PQCourseRegistry.get(cid)?.status \|\| "ready"`. |

### 6.3 Exact Platform-Test Compatibility & Intentional Evolution Contract

| Test File & Assertion | Current Constraint | Redesign Handling |
| :--- | :--- | :--- |
| `platform-smoke.mjs:605–621` | `git diff main -- fall/cp1/ aa/` == `0` bytes | **PRESERVED 100%** (strictly untouched). |
| `platform-smoke.mjs:784–785` & `e2e-platform.mjs:5846–5920` | Archived `spring/dsa/web/DSA_{Course_Dashboard,Syllabus}.html` exist, link `../../../pyquest/dsa/`, 14 non-empty weeks, 0 `time.time()`, 0 AA overlap, ISTUN footer | **PRESERVED 100%** (`spring/dsa/web/` untouched). |
| `platform-smoke.mjs:946` | Minimal Entrance Gate loads `0` `/packs/dsa/` scripts before auth | **PRESERVED 100%** (new banks registered in `registry.js`, NOT `<script>` in `pyquest/dsa/index.html`). |
| `platform-smoke.mjs:671–717` & `curriculum-validator.mjs:260–325, 880` | `0` leaked answers/solutions/hidden tests/vault identifiers anywhere in `pyquest/` | **PRESERVED 100%** across all revised & new banks. |
| `curriculum-validator.mjs:456, 1133` | Built weeks have `>= 3` CORE items OR `>= 60` min | **PRESERVED 100%** (every week W1–W14 has `3–4` CORE items totaling `30–50 min`, passing `byPart.core.length >= 3`!). |
| `curriculum-validator.mjs:732–746` | `validDsaStructureTypes` allowlist (`array`, `dynamic_array`, `linked_list`, `stack`, `queue`, `ring_buffer`, `hash_table`, `heap`, `bst`, `tree`, `graph`, `recursion`, `call_stack`) | **PRESERVED 100%** (W13 grid tasks use `structureType: "graph"`). |
| `curriculum-validator.mjs:902–1078` & `e2e-platform.mjs:6134–6205, 6438–6459` | 12 DSA projects × 5 step IDs (`w04_naive`, `w07_improve1`, `w09_improve2`, `w12_graph`, `w14_bench`), frozen `PQ_DSA_PROJECTS`, `3 h / week`, `outputKeys` == `outputSchema` | **PRESERVED 100%** (fixing #01 & #03 `SyntaxError` keeps full schema intact). |
| `e2e-platform.mjs:5647` | `dsa-diag-warmup` has `8` items (`dsa-diag-01..08`), `counts_toward_grade: false`, weak skills route to CP1 & CP2 | **PRESERVED 100%** (keep 8 items `01..08`, zero `class`/`set` items). |
| `e2e-platform.mjs:5670–5733` | `#trace-it` default (`DynamicArray` resize badge), `#complexity-lab` default (`list vs set`), `#play-measure-dsa-w01-measure-list-vs-set` (`O(n)` choice, budget line, `svg.pq-dsa-chart`, `>= 4` rows) | **PRESERVED 100%** (keep index `0` presets & `dsa-w01-measure-list-vs-set` ID & DOM attributes). |
| `e2e-platform.mjs:5765–5829` | `#algo-arena` mounts all 4 labs (`Insertion Sort`, `Merge Sort`, `Comparisons`, `Ring Buffer`, `LIFO`, `FIFO`, `m = 11`, `DEL`, `tombstone`, `Balanced order`, `Sorted order`, `>= 5` BST circles) | **PRESERVED 100%**. |
| **`curriculum-validator.mjs:1146–1153`** | Hardcodes `builtWeeks === [1, 2, 3, 4]` for `dsa` | **INTENTIONAL TEST EVOLUTION (CG-11):** Update `dsa` expected built weeks to `[1,2,3,4,5,6,7,8,9,10,11,12,13,14]` (keep `[1,2,3,4]` for `cp2`). |
| **`e2e-platform.mjs:5550–5595`** | Checks `dsa-w01-classes-1` inside `#world-w1` | **INTENTIONAL TEST EVOLUTION (CG-11):** Assert `#world-w1` has `dsa-w01-onboard` + `dsa-w01-measure-list-vs-set` (zero OOP in W1) and `#world-w2` / `#play-build-dsa-w02-classes-1` hosts Python Classes Primer + Watch My Object! |
| **`e2e-platform.mjs:5735–5762`** | Checks `#graph-quest` shows `"Opens in Week 12"` | **INTENTIONAL TEST EVOLUTION (CG-11):** Assert live `#graph-quest` renders interactive Network BFS/DFS SVG & Robot Occupancy Grid BFS canvas with working Step/Run controls! |

---

## 7. Phase 8 Contract — Projects, Meta Pages & Notebooks

1. **Projects (`pyquest/packs/dsa/projects-catalog.js` & `spring/dsa/projects/*.html`):**
   - Repair `robot-scheduler` and `sensor-indexer` top-level `starterCode` in `projects-catalog.js` (restore deleted closing `"""`, `__repr__`, `class IndexedHeapScheduler:` / `class FastSensorIndexer:`, `__init__`, first dict attribute — verify 12/12 top-level + 60/60 step starters pass `ast.parse()`).
   - Remove premature `import heapq` (and unused `deque`) from all 12 `w04_naive` step starters.
   - Escape all raw `<` inside `<pre><code>` as `&lt;` across all 12 project HTML pages.
   - Fix complexity errors: `gcode-editor.html:122` → `O(n + k log k)` (`O(n log n)` worst); `gcode-editor.html:96–97, 103–104` → `O(h)` (`O(log n)` balanced / `O(n)` worst on ascending lines); `fast-log-indexer.html:96–97` → `O(n log n)` sort + `O(n)` midpoint BST build (noting `O(n^2)` naive sorted insert); `projects-catalog.js:2203, 2331` (`factory-network`) → `O(1)` expected bucket lookup + `O(deg(u) log deg(u))` sort; qualify `O(1)` hash ops as `expected` everywhere; change `"Proof Required"` → `"Measured Evidence Required"`.
   - Add a crisp 10-line `"Pattern Hint"` box on `vibration-spike.html` (Monotonic Deque sliding-window max) and `welding-queue.html` (Monotonic Stack next-hotter) so students aren't blindsided in Step 2.
   - Add uniform unweighted-only / Year 3 AA handoff callouts to all 12 project pages.
2. **Meta & Exam-Prep Pages (`index.html`, `syllabus.html`, `print.html`, `projects/index.html`, `exam-prep/*.html`, `content.md`):**
   - Apply unified grading policy & 5-milestone schedule (Section 2.4).
   - Fix `index.html:365` archived-pages blurb (accurately describing the old ungraded-practice / 4-notebook policy) and move legacy `web/Week_05_P1..P4` cards cleanly into `.older-pages`.
   - Fix Master Big-O tables in `print.html` (unify KaTeX math notation, add `amortized`, `expected`, `+ k`, worst-case `O(n)`) and `exam-prep/index.html` (add `amortized` on Dynamic Array/Stack, `O(n)` worst on Hash insert/delete, add PyQuest checkpoint & Arena deep links).
   - Rewrite `spring/dsa/content.md` in 100% English aligned with active `syllabus.html` and the 12-project model.
3. **Companion Notebooks (`spring/dsa/notebooks/Week_01..14.ipynb`):**
   - Sync every class/function signature to Section 5 (`DynamicArray`, `RingBuffer` return convention, `total_mass` dict BOM, `BSTNode`/`BST`, plain-list `free_neighbors`, honest W1/W3/W14 op counts).
   - Add 2–3 `# TODO` + `assert` student exercises, multi-trial `time.perf_counter()` benchmarks, deep links to `/courses/pyquest/dsa/#world-wN`, and conceptual Exit Questions to all 14 notebooks; expand W10–W14 from 6 cells to 10–12 cells.

---

## 8. Parallel Execution Split for Phases 4–11 (Zero File Overlap!)

No two concurrent workers ever edit the same file. Dependencies flow cleanly in 4 waves:

```
Wave 1 (Phase 4 — Reference Gate):
  [W1-Ref Worker] ──► Week 1 Spring + W1 PyQuest baseline + manifest W1 check
                      (Coordinator verifies W1 before Wave 2 launches!)

Wave 2 (Phases 5–8 — Fully Parallel, Zero Shared Files):
  ├── [Spring W2-W8 Worker]      ──► spring/dsa/w2..w8/index.html
  ├── [Spring W9-W14 Worker]     ──► spring/dsa/w9..w14/index.html
  ├── [PyQuest Engine Worker]    ──► pyquest/engine/{deck-mastery,dsa-labs,project-lab,review-bridge,teacher-mode}.js
  │                                  (incl. Live #graph-quest!) + pyquest/packs/dsa/algo-arena.js
  ├── [PyQuest Banks Worker]     ──► pyquest/packs/dsa/{bank-w01-w04,bank-w05-w09,bank-w10-w14,manifest}.js
  │                                  + pyquest/packs/registry.js + pyquest/packs/dsa/WEEKS_5_14_BLUEPRINT.md
  └── [Projects & Meta Worker]   ──► pyquest/packs/dsa/projects-catalog.js + spring/dsa/projects/*.html
                                     + spring/dsa/{index,syllabus,print,content.md} + spring/dsa/exam-prep/*.html

Wave 3 (Phase 9 — Notebooks Sync):
  └── [Notebooks Worker]         ──► spring/dsa/notebooks/Week_01.ipynb .. Week_14.ipynb

Wave 4 (Phases 10–11 — Test Evolution & End-to-End QA Gate):
  └── [QA & Test-Sync Worker]    ──► tools/platform-tests/{curriculum-validator.mjs, e2e-platform.mjs}
                                     + Full verification run (curriculum-validator, security-scan,
                                     platform-smoke, e2e-platform, audit_links, Python AST/exec, Playwright)
```

### Exact Non-Overlapping File Ownership Table

| Phase / Wave | Worker Role | Exclusive Owned Files (No Overlap Permitted) |
| :---: | :--- | :--- |
| **Phase 4 (Wave 1)** | `w1-ref-worker` | `spring/dsa/w1/index.html`, plus W1 section of `pyquest/packs/dsa/bank-w01-w04.js` & `manifest.js` (completed & handed off BEFORE Wave 2 starts!) |
| **Phase 5–6A (Wave 2)** | `spring-w2-w8-worker` | `spring/dsa/w2/index.html`, `w3/index.html`, `w4/index.html`, `w5/index.html`, `w6/index.html`, `w7/index.html`, `w8/index.html` |
| **Phase 6B (Wave 2)** | `spring-w9-w14-worker` | `spring/dsa/w9/index.html`, `w10/index.html`, `w11/index.html`, `w12/index.html`, `w13/index.html`, `w14/index.html` |
| **Phase 7A (Wave 2)** | `pyquest-engine-worker` | `pyquest/engine/deck-mastery.js`, `pyquest/engine/dsa-labs.js` (incl. live `#graph-quest`), `pyquest/engine/project-lab.js`, `pyquest/engine/review-bridge.js`, `pyquest/engine/teacher-mode.js`, `pyquest/packs/dsa/algo-arena.js` |
| **Phase 7B (Wave 2)** | `pyquest-banks-worker` | `pyquest/packs/dsa/bank-w01-w04.js` (W2–W4 polish after W1 handoff), `pyquest/packs/dsa/bank-w05-w09.js` (NEW), `pyquest/packs/dsa/bank-w10-w14.js` (NEW), `pyquest/packs/dsa/manifest.js`, `pyquest/packs/registry.js`, `pyquest/packs/dsa/WEEKS_5_14_BLUEPRINT.md` |
| **Phase 8 (Wave 2)** | `projects-meta-worker` | `pyquest/packs/dsa/projects-catalog.js`, `spring/dsa/projects/index.html` + all 12 `spring/dsa/projects/*.html`, `spring/dsa/index.html`, `spring/dsa/syllabus.html`, `spring/dsa/print.html`, `spring/dsa/content.md`, `spring/dsa/exam-prep/{index,midterm,final}.html` |
| **Phase 9 (Wave 3)** | `notebooks-worker` | `spring/dsa/notebooks/Week_01.ipynb` – `Week_14.ipynb` |
| **Phase 10–11 (Wave 4)** | `qa-verifier-worker` | `tools/platform-tests/curriculum-validator.mjs`, `tools/platform-tests/e2e-platform.mjs` (3 scoped intentional test updates only) + full automated QA & visual/print audit report |
