# CP2 & DSA Pedagogical Alignment & Simplification Changelog

**Branch:** `spring/cp2-dsa-pedagogical-alignment`  
**Audience:** First- and second-year Mechatronics Engineering students (non-CS background) at Istanbul Health and Technology University (ISTUN).  
**Protected Paths Preserved Unchanged:** `fall/` (CP1 read-only baseline), `spring/phy102/`, `aa/`, `spring/cp2/web/`, `spring/dsa/web/`, `pyquest/cp2/index.html`, and `pyquest/dsa/index.html`.  
**Backward Compatibility Guarantee:** Zero existing PyQuest item IDs renamed across CP2 Weeks 1–4 (`45` manifest + `36` checkpoint sub-items + `8` diagnostic) and DSA Weeks 1–14 (`261/261` IDs preserved verbatim); zero Supabase `outputSchema` / `run_step(dataset)` contract breaks across all 24 CP2 and DSA projects.

---

## 1. CP2 Weekly Curriculum Simplifications (Weeks 1–14, Notebooks, Hub & Exam Prep)

### Shared Visual & Recovery System (`spring/assets/spring.css` + All 14 CP2 Weeks)
- Added shared responsive light/dark/mobile/print CSS components (`.min-route-box`, `.min-route-tiers`, `.min-route-tier`, `.stuck-box`, `.tier-tag`, `.tier-core`, `.tier-practice`, `.tier-challenge`) used uniformly across all 28 CP2 and DSA week pages.
- Added a top-of-page **Minimum Route — Do This First** checklist (with explicit `CORE` / `PRACTICE` / `CHALLENGE` scope tiers) and an **If You Are Stuck** recovery box (with concrete CP1/CP2 review links) to all 14 CP2 HTML lessons (`spring/cp2/w1/index.html`–`w14/index.html`) and all 14 Google Colab notebooks (`spring/cp2/notebooks/Week_01.ipynb`–`Week_14.ipynb`).
- Re-aligned all 14 Colab notebook roadmaps to match the actual 5 h/wk class split (`~2 h guided lecture · 1.5 h PyQuest CP2 · 1.5 h assigned semester project`) instead of conflicting standalone 5-hour notebook schedules.

### Course-Level & Exam-Prep Alignment
- **Files updated:** `spring/cp2/index.html`, `spring/cp2/syllabus.html`, `spring/cp2/content.md`, `spring/cp2/print.html`, `spring/cp2/exam-prep/index.html`, `spring/cp2/exam-prep/midterm.html`, `spring/cp2/exam-prep/final.html`.
- **Grading contradiction fixed:** Aligned `spring/cp2/content.md` with `index.html` and `syllabus.html` (Midterm + Final + Graded Semester Project: 30% weekly PyQuest steps, 30% random 3–4 min in-class live demos, 40% mandatory final live presentation).
- **Consistent CP2 identity:** Reframed CP2 around *"building a clean, understandable, testable engineering Python program"*, marking PyQuest CP2 Weeks 1–14 live (`CORE + Weekly Checkpoint` fit inside the 1.5 h PyQuest block; `PRACTICE` and `CHALLENGE` optional).
- **Exam guides synced to CORE:** Replaced IQR fence question in `exam-prep/midterm.html` (Q6) with CORE min-max scaling; replaced formal Big-O question in `exam-prep/final.html` (Q4) with empirical measured speedup ratio; removed formal Big-O, `sys.path`, and circular imports from Final CORE scope.

### Targeted Per-Week CP2 Simplifications
- **Week 01 (`w1`, `Week_01.ipynb`):** Linked ungraded PyQuest CP1 Placement Check + CP1 Review Mode + `fall/cp1/web/CP1_Course_Dashboard.html`; clarified list comprehensions vs. plain `for` loops; removed premature `OOP` mention from `Week_01.ipynb` Cell 2.
- **Week 02 (`w2`, `Week_02.ipynb`):** Simplified CORE docstrings to *"what the function receives, does, and returns (with physical units)"*; moved full 4-section Google-style docstrings (`Args`/`Returns`/`Raises`/`Example`) and Python 3.10+ type-union notation (`list[tuple[float, float]] | None`) into an explicit **Optional Style Guide**.
- **Week 03 (`w3`, `Week_03.ipynb`):** Softened rigid `"6–8 functions"` → *"a small set of focused helper functions (often 4–7; never split artificially to hit a count)"* and `"zero-logic main()"` → *"thin orchestration `main()`"*; simplified Cell 3.3 nested generator comprehension; replaced premature `z_score` in `Week_03.ipynb` EX12 with `celsius_to_kelvin` / `clamp_reading`.
- **Week 04 (`w4`, `Week_04.ipynb`):** Removed premature `O(1)` dict complexity claims across HTML, syllabus, print packet, and notebook (deferring hash tables & Big-O to DSA Week 8); replaced untaught `lambda` and `dict.setdefault()` in CORE cells/exercises with plain named helpers and explicit `if key not in d:`; updated `Week_04.ipynb` Checkpoint 4 from `O(1)` to safe `.get()`.
- **Week 05 (`w5`, `Week_05.ipynb`):** Added concise beginner notes explaining `set` and `io.StringIO` vs. `open(...)`, clearly separating core CSV/JSON read + simple row validation from optional nested JSON batch schemas.
- **Week 06 (`w6`, `Week_06.ipynb` — De-Overloaded from `OVERLOADED` → `MODERATE LOAD`):** Kept missing tokens/`NaN`/hardware sentinels (`-999.0`), physical datasheet bounds (`[lo, hi]` drop/clip/flag), pure non-mutating `forward_fill`, unit conversion, and zero-range-guarded min-max scaling in **CORE**; reclassified **IQR, z-score outliers/standardization, and linear gap interpolation** strictly as **Optional Challenge** across HTML, Worked Example 6.1, Self-Check Q3/Q5/Q6, and `Week_06.ipynb`.
- **Week 07 (`w7`, `Week_07.ipynb`):** Added two accessible light/dark/print-safe inline **SVG visual diagrams** to `w7/index.html` (with matching ASCII diagrams in `Week_07.ipynb`):
  - **Figure 7.1:** Scalar (0D, `shape=()`) vs. 1D array (`shape=(5,)`) vs. 2D matrix (`time samples × sensors`, `shape=(4, 3)`).
  - **Figure 7.2:** `axis=0` (collapse down rows → per sensor) vs. `axis=1` (collapse across columns → per timestamp) illustrating *"the axis you reduce is the dimension that disappears"*.
  - Badged 2D broadcasting, `np.convolve` moving windows, and `np.percentile` as optional practice/challenge; updated W7 Self-Check Q4 to `axis=1`; upgraded `time.time()` → `time.perf_counter()` in `Week_07.ipynb`.
- **Week 08 (`w8`, `Week_08.ipynb`):** Reframed around *"clear engineering figures"* (never *"publication-ready"*); standardized 100% of `Week_08.ipynb` plotting examples and hints from global `plt.plot()` to `fig, ax = plt.subplots()` + `ax.*`; added a `plt.* → ax.*` quick translation table; simplified HTML Cell 8.1 and Cell 8.3 (removing `np.pad`/`np.convolve`/IQR distractions); marked `np.polyfit`, `ax.annotate`, and raw PNG byte checks as optional challenge.
- **Week 09 (`w9`, `Week_09.ipynb`):** Presented plain 5-line `try / except ValueError` exception testing FIRST in CORE (moving `*args, **kwargs` `assert_raises` to an optional helper); translated all remaining Turkish function/variable identifiers across `Week_09.ipynb` (20+ identifiers) to English mechatronics pipeline names; removed untaught `class` usage from EX15; fixed stale bridge text to point to W10 Performance Profiling.
- **Week 10 (`w10`, `Week_10.ipynb`):** Kept CP2 performance strictly **empirical** (`time.perf_counter()`, repeated trials, per-stage profiling, comparing two implementations while preserving correctness, intuitive doubling checks); moved formal Big-O notation (`O(n^2)`, `O(n log n)`, `O(2^n)`), `lru_cache`, and log-log `polyfit` out of CORE into an explicit **Preview of DSA (Optional)** box; replaced `lambda` in EX7 and `time.time()` + leftover Turkish variable prefixes in `Week_10.ipynb`.
- **Week 11 (`w11`, `Week_11.ipynb` — De-Overloaded from `OVERLOADED` → `MODERATE LOAD`):** Kept CORE strictly focused on plain `.py` modules, explicit imports, stdlib filename shadowing avoidance, `main.py`, and `if __name__ == "__main__":`; moved `sys.path`, `sys.modules`, `importlib.reload()`, `__init__.py` package exports, and circular imports to **Optional Challenge / Reference Only**; deleted the premature recursive DFS `has_cycle()` cell (Cell 11.4) from `w11/index.html` and updated EX4 and Self-Check Q3/Q5/Q6 to CORE module questions.
- **Weeks 12–14 (`w12`–`w14`, `Week_12`–`Week_14.ipynb`):** Resolved dual-project ambiguity by reframing *"Mini Project v2 / v2.1: Sensor Log Analyzer"* everywhere as **Guided Synthesis Case Study: Sensor Log Analyzer** with an explicit **"One Graded Semester Project Only"** notice; replaced mandatory IQR in W12–W14 notebooks with physical bounds; added a Week 4 lookup-table bridge before W13 `SMOOTHERS` dispatch; replaced untaught `re.findall` regex in W14 Cell 14.2 and notebook with plain `.splitlines()` + `.strip().startswith("except:")`.

---

## 2. CP2 PyQuest Weeks 5–14 Completion & Full 14-Week Pack Wiring

### New Public Banks & Pack Integration
- **Created:** `pyquest/packs/cp2/bank-w05-w09.js` (Weeks 5–9) and `pyquest/packs/cp2/bank-w10-w14.js` (Weeks 10–14), exporting frozen `globalThis.__PQ_PACK_DATA__.cp2.bankW05W09` and `bankW10W14` with **zero** embedded answers, reference solutions, hidden tests, or mutant code.
- **Frozen Stable ID Coverage (W5–W14):** **10 weeks × 11 manifest items = 110 top-level items** (`5 CORE + 3 PRACTICE + 2 CHALLENGE + 1 CHECKPOINT` per week) + **90 checkpoint variant sub-items** (`3 randomized variants × 3 sub-items` per week) = **200 frozen IDs** (0 duplicates, 0 W1–W4 collisions, 0 prerequisite DAG errors).
- **Weekly Time Budget Alignment:** Each week's `CORE` (`65–70 min`) + `CHECKPOINT` (`15 min`) totals **80–85 min**, fitting cleanly inside the 1.5 h weekly PyQuest block (`PRACTICE` and `CHALLENGE` remain optional).
- **Server-Side Grader & Vault Parity:** Prepared and execution-verified against Python `PQ_HARNESS` (`csv`, `json`, `io`, `numpy`, headless `matplotlib` `Agg`) and throwaway PostgreSQL RPC tests: **190** new answer keys (`95` W5–W9 + `95` W10–W14 → **275** total CP2) and **111** new grader cases (`57` W5–W9 + `54` W10–W14 → **153** total CP2).
- **Learning Coach Completed:** Added **7** new Learning Coach topics (`csv_json`, `data_clean`, `numpy_vec`, `matplotlib`, `profiling`, `modules`, `sensor_pipeline`), mapping all **14/14 CP2 weeks** across all **15** canonical skills.
- **Pack & Test Wiring Updated:**
  - `pyquest/packs/registry.js`: registered `bank-w05-w09.js` and `bank-w10-w14.js` in `COURSES.cp2.scripts`.
  - `pyquest/packs/cp2/manifest.js`: merged all 3 banks (`bankW01W04`, `bankW05W09`, `bankW10W14`), flipped Weeks 5–14 `status` from `"coming_soon"` to `"ready"`, aligned `COURSE_OUTCOMES` / weekly metadata / `inClassSchedule`, added 4 W5–W14 milestone badges while preserving all 3 existing badges and `examWeight == 100`.
  - `pyquest/packs/cp2/bank-w01-w04.js`: light wording-only cleanup matching W2–W4 refinements with **100% locked-field parity** across all 89 existing objects (0 IDs renamed, 0 graded fields altered).
  - `tools/platform-tests/curriculum-validator.mjs` (and security/smoke test config): updated CP2 expected built weeks to `[1..14]`, expected vault totals to `{ ak: 275, gc: 153 }`, and added 14-week CP2 Learning Coach verification.

---

## 3. CP2 & DSA Project Fairness Normalizations (All 24 Projects)

### CP2 Projects (`spring/cp2/projects/index.html`, all 12 `*.html`, `pyquest/packs/cp2/projects-catalog.js`)
- **Difficulty Spread Normalized:** Reduced effective core workload spread across the 12 random-draw projects from **14–29 / 35 (2.07×)** to **13–18 / 35 (1.38×)** without altering any `slug`, `step_id`, `run_step(dataset)`, or `outputSchema` contract.
- **Starter Code Simplified (12/12 projects):** Removed `from pathlib import Path`, `from typing import Any`, `CONFIG: dict[str, Any]`, all **700 type-annotation tokens** across 96 functions (including Python 3.10+ union syntax `float | None`), and untaught `argparse` CLI TODOs while preserving 100% of function names, parameter names, default values, and `html == catalog` parity.
- **Formula Cards & `REQUIRED CORE` vs. `OPTIONAL EXTENSION` Split (12/12 projects):** Added plain-English Engineering Formula & Convention cards and explicit CORE vs. OPTIONAL boundaries on every project page and catalog summary (reclassifying ungraded/untaught Hann window, top-3 peaks, resultant RMS, rise time, ITAE, z-score, IQR, `np.linalg.norm`, reactive power, door dwell, and CLI flags to `OPTIONAL EXTENSION`).
- **Critical Spec-vs-Grader Fixes:**
  - **P08 `imu-vibration`:** Fixed `"NORMAL"` → `"OK"` and X-axis `rms_ax_mps2` severity mismatch, provided a 4-line `np.fft.rfft` recipe, and fixed literal `&approx;` leak in `projects-catalog.js`.
  - **P11 `pid-tuning`:** Provided exact Control Formula Card (`steady_error`, unsettled `settling_time_s` fallback `t_s[-1]`, trapezoidal IAE, and weighted `score` formula) matching the PyQuest grader.
  - **P03–P07, P09–P10, P12:** Documented previously unstated edge rules (CNC modal state, Line-Follower wheel kinematics, Battery cutoff slice, Conveyor `prev=0` rising edge & inclusive EOF duration, Greenhouse Tetens VPD & `bool`-is-`int` guard, Energy single-interval `max_demand_kw`, Drone independent alert triggers, Elevator per-floor FIFO pairing).
- **Systemic PyQuest Step Scaffolding:** Added a plain-English 4-step iterative dependency-order recipe to all 12 `w03_plan` starters, `# Dataset keys:` hints to step starters, and explicit target definitions for `w09_tests.boundary_metric` and `w10_modules.primary_metric`.

### DSA Projects (`spring/dsa/projects/index.html`, all 12 `*.html`, `pyquest/packs/dsa/projects-catalog.js`)
- **Explicit `REQUIRED CORE` vs. `OPTIONAL DISTINCTION / BONUS EXTENSION` Framing (12/12 projects):** Reclassified untaught/disproportionately heavy structures across the 7 heavy/elevated projects while keeping 100% of JSON output schemas and Supabase `project_step_variants` intact:
  - **P02 `gcode-editor`:** CORE BFS-from-neighbors cycle check & insert-only BST; 3-color DFS, 3-case BST delete, Expression Tree, and MinHeap warnings → BONUS.
  - **P05 `vibration-spike`:** CORE `deque` window scan; Monotonic Deque → BONUS.
  - **P06 `parts-inventory`:** CORE insert + `bst_height` + hash-filtered in-order walk; 3-case BST delete, prefix upper-bound pruning, BOM cycle → BONUS.
  - **P08 `factory-network`:** CORE BFS component loop + `E_comp >= V_comp` cycle check; parent-tracking DFS & Adjacency Matrix → BONUS.
  - **P09 `elevator-controller`:** CORE single `emerg_heap` + hash/sorted directional sweep; Dual/Triple heaps & Floor BST → BONUS.
  - **P10 `welding-queue`:** CORE nested scan; Monotonic Stack → BONUS — **AND fixed critical spec-vs-grader bug** in `next_hotter_indices` so HTML, starter docstrings, hints, and `projects-catalog.js` all consistently specify wait distance (`j - i` / `0`) matching the PyQuest grader.
  - **P11 `teach-pendant`:** CORE Two-Stack + active-trail min scan; auxiliary `min_stack` & `PoseNode` → BONUS.
- **Cross-Project `bst_height` Trap Fixed (10 projects: P01–P03, P05–P08, P10–P12):** Explicitly documented across HTML pages and 30 synced catalog locations that `w09_improve2` `bst_height` uses **node-count height (`empty = 0`, single node = `1`)**, eliminating a silent off-by-1 failure against W10–11 edge-count height (`None -> -1`).

---

## 4. Targeted DSA Weekly Simplifications (Weeks 1–14, Hub, Syllabus & PyQuest)

- **Files updated:** `spring/dsa/index.html`, `spring/dsa/syllabus.html`, `spring/dsa/w1/index.html`–`w14/index.html`, `pyquest/packs/dsa/manifest.js`, `bank-w01-w04.js`, `bank-w05-w09.js`, `bank-w10-w14.js`.
- **Top-of-Page Navigation & Unified Checkpoint Policy (All 14 Weeks):**
  - Added `.min-route-box` and `.stuck-box` (with concrete CP1/CP2/DSA prerequisite links) to every DSA week W1–W14.
  - Unified Weekly Checkpoint (`~15 min`) timing policy across hub, syllabus, `manifest.js` (`3 h / week: 1 h lecture · 1 h PyQuest [~35–50 m CORE + start 15 m Weekly Checkpoint; finish before next class if needed] · 1 h project studio with random demos`), hero chips, and Section 06; renamed all project `.project-step-note` *"5 checkpoints"* → *"5 milestones"*.
- **Key Weekly Refinements:**
  - **W02:** Added explicit **Bridge from CP2: Pure Functions → Controlled Object State** callout; reframed `__repr__`/`__len__`/`__getitem__` as implementation helpers; fixed misleading `insert(0, x)` $O(n^2)$ phrasing across `w2/index.html`, `manifest.js`, and `bank-w01-w04.js` (clarifying single $O(n)$ call vs. $n$ repeated calls $O(n^2)$ total).
  - **W05:** Retitled hero to *Recursion & the Call Stack*; moved memoization out of CORE into Practice/Extension and promoted simple linear recursion & base-case tracing into CORE.
  - **W08:** Staged hashing cleanly into **CORE** (hash idea, buckets, collisions, separate chaining, expected lookup) → **PRACTICE** (linear probing) → **CHALLENGE** (`_DELETED` tombstones, rehashing, effective load factor).
  - **W10:** Prioritized pre-order, in-order (W11 bridge), and level-order intuition in CORE (lighter post-order; `eval_expr` in CHALLENGE).
  - **W11:** Focused CORE on BST invariant, `insert`, `contains`, `min_value`, `inorder`, `height`, and balanced vs. skewed $O(h)$ shape; moved complex 3-case 2-child BST deletion out of CORE into CHALLENGE.
  - **W12:** Focused CORE on adjacency list/matrix representation, BFS (mark-on-enqueue), and DFS intuition; moved connected components into PRACTICE and kept cycles/bipartite in CHALLENGE.
  - **W03/W04/W09/W13/W14:** Added light `PRACTICE`/`CHALLENGE` badges on non-core sections; fixed W14 hero chip to fit within 3 hours and replaced W14 Self-Check Q2's CHALLENGE-only `monotonic deque` leak with a CORE `RingBuffer + MinHeap` question.
- **13 ID-Preserving PyQuest DSA Tier Adjustments (`261/261` IDs Preserved Verbatim):**
  - **W05 (`bank-w05-w09.js`):** `dsa-w05-measure-fib-memo` (`CORE → PRACTICE`), `dsa-w05-prac-factorial` (`PRACTICE → CORE`), `dsa-w05-prac-trace-basecase` (`PRACTICE → CORE`).
  - **W08 (`bank-w05-w09.js`):** `dsa-w08-trace-tombstone` (`CORE → PRACTICE`), `dsa-w08-prac-trace-fix-tombstone` (`PRACTICE → CHALLENGE`), `dsa-w08-prac-concept-loadfactor` (`PRACTICE → CHALLENGE`).
  - **W10 (`bank-w10-w14.js`):** `dsa-w10-trace-traversals` (`CORE → PRACTICE`), `dsa-w10-prac-traversal-uses` (`PRACTICE → CORE`, updated prereqs), `dsa-w10-prac-eval-expr` (`PRACTICE → CHALLENGE`).
  - **W11 (`bank-w10-w14.js`):** `dsa-w11-build-bst-delete` (`CORE → CHALLENGE`), `dsa-w11-prac-delete-root` (`PRACTICE → CHALLENGE`).
  - **W12 (`bank-w10-w14.js`):** `dsa-w12-build-dfs-components` (`CORE → PRACTICE`), `dsa-w12-prac-bfs-vs-dfs-order` (`PRACTICE → CORE`, updated prereqs along with `dsa-w12-measure-adj-list-vs-matrix`).

---

## 5. Cross-Course Audit & Transition Deliverables Added

1. `spring/CP2_DSA_NONCS_STUDENT_AUDIT.md` — Full 28-week Non-CS Mechatronics student simulation (CP2 W1–W14 + DSA W1–W14, all 10 audit questions per week, pre- vs. post-simplification load ratings, zero remaining `OVERLOADED` weeks).
2. `spring/CP2_DSA_TRANSITION_MATRIX.md` — Explicit skill-by-skill CP1 → CP2 → DSA → Year 3 AA progression contract verifying zero hidden prerequisites and zero premature theory bleed.
3. `spring/cp2/CP2_PROJECT_DIFFICULTY_AUDIT.md` — 7-dimension fairness, starter-code, and spec-vs-grader audit across all 12 CP2 projects.
4. `spring/dsa/DSA_PROJECT_DIFFICULTY_AUDIT.md` — OOP/Algorithm/Debugging fairness and CORE-vs-BONUS normalization audit across all 12 DSA projects.
5. `spring/CP2_DSA_PEDAGOGICAL_CHANGELOG.md` — This consolidated changelog summarizing every alignment update across CP2, DSA, PyQuest, and all 24 projects.
