# CP2 & DSA — Non-CS Mechatronics Student Cognitive-Load Audit (All 28 Weeks)

**Scope:** Complete 28-week Non-CS Mechatronics Engineering student simulation covering:
- **CP1 Prerequisite Baseline (Read-Only):** `fall/cp1/web/CP1_Course_Dashboard.html` and `fall/cp1/notebooks/Week_01.ipynb`–`Week_14.ipynb`
- **CP2 (Computer Programming II, Year 1 Spring, 5 h/wk):** `spring/cp2/index.html`, `syllabus.html`, `content.md`, `print.html`, `exam-prep/{index,midterm,final}.html`, `w1/index.html`–`w14/index.html`, `notebooks/Week_01.ipynb`–`Week_14.ipynb`, and `pyquest/packs/cp2/`
- **DSA (Data Structures & Algorithms, Year 2 Spring, 3 h/wk):** `spring/dsa/index.html`, `syllabus.html`, `print.html`, `exam-prep/`, `w1/index.html`–`w14/index.html`, and `pyquest/packs/dsa/`

**Student Persona Simulated:**
- **CP2 (Year 1 Spring):** First-year Mechatronics Engineering student (non-CS major, ~25 students/class) entering straight from Fall CP1. Has **not** taken DSA, Software Engineering, or Probability & Statistics yet. Weekly budget: **5 h/wk** (`~2 h lecture · 1.5 h PyQuest · 1.5 h project`, with random 3–4 min demos).
- **DSA (Year 2 Spring):** Second-year Mechatronics Engineering student arriving from ISTUN CP1 + CP2 (comfortable with loops, lists, dicts, pure functions, `assert`, NumPy/Matplotlib, and empirical `time.perf_counter()`, **zero prior OOP**, **zero prior `set` mastery**, non-CS background). Weekly budget: **3 h/wk** (`1 h lecture · 1 h PyQuest · 1 h project studio`, with random 3–4 min demos).

**The 10 Non-CS Audit Questions Applied to Every Week (28/28):**
1. What **new Python syntax** is introduced or silently assumed?
2. What **new programming / CS concept(s)** are introduced?
3. What **new mathematics** is required?
4. What **new engineering domain(s)** appear?
5. Are **more than 2 new axes** introduced simultaneously?
6. Is the **minimum required task (CORE)** immediately visible from the top of the page?
7. Is there a **worked example before coding**?
8. Is there a **simple warm-up exercise before full implementation**?
9. Are there **PyQuest untaught prerequisites, missing weeks, or tier misalignments**?
10. Is there a **concrete missing-week / stuck-student recovery path**?

---

## 1. Executive Summary & 28-Week Load Overview

### Aggregate Rating Distribution (Before → After Simplification)

| Course | Pre-Audit Distribution (14 Weeks) | Post-Simplification Target Distribution (14 Weeks) | Primary Structural Fixes Applied |
| :--- | :--- | :--- | :--- |
| **CP2 (W01–W14)** | **0 LOW · 6 MODERATE · 6 HIGH · 2 OVERLOADED** (`W06`, `W11`) | **0 LOW · 10 MODERATE · 4 HIGH · 0 OVERLOADED** | Top-of-page **Minimum Route** + **If You Are Stuck** on all 14 weeks; `content.md` grading aligned; W2 docstrings simplified; W3 `"6–8 functions"` & `"zero-logic main()"` softened; W4 `O(1)` removed; **W6 IQR/z-score/interpolation moved out of CORE**; **W7 SVG visual diagrams (`0D/1D/2D`, `.shape`, `axis=0/1`) added**; W8 `plt.* → ax.*` aligned; W10 kept strictly empirical (separate from DSA Big-O); **W11 circular imports/DFS/`sys.path`/`importlib`/`__init__.py` moved out of CORE**; W12–W14 reframed as **Guided Synthesis Case Study**; **PyQuest CP2 W05–W14 built**. |
| **DSA (W01–W14)** | **1 LOW · 3 MODERATE · 5 HIGH · 5 OVERLOADED** (`W02`, `W05`, `W08`, `W11`, `W12`) | **1 LOW · 4 MODERATE · 7 MODERATE–HIGH · 2 HIGH · 0 OVERLOADED** | Top-of-page **Minimum Route** + **If You Are Stuck** on all 14 weeks; consistent **Weekly Checkpoint (~15 m) timing policy** & `"5 checkpoints" → "5 milestones"`; **W2 `insert(0, x)` $O(n)$ vs $O(n^2)$ fixed**, dunders reframed as helpers, CP2→DSA state bridge added; **13 ID-preserving PyQuest tier adjustments** across W05 (memoization out of CORE), W08 (chaining CORE, probing PRACTICE, tombstones/rehash CHALLENGE), W10 (preorder/inorder/level-order priority), W11 (3-case BST delete → CHALLENGE), W12 (components → PRACTICE); W14 Self-Check Q2 & timing chip fixed. |

### Master 28-Week Load Rating Table

| Week | CP2 Topic | CP2 Pre-Audit | CP2 Post-Edit | DSA Topic | DSA Pre-Audit | DSA Post-Edit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **W01** | From Working to Clean Code | **MODERATE LOAD** | MODERATE LOAD | Measuring Cost, Growth & Python Sets | **MODERATE LOAD** | MODERATE LOAD |
| **W02** | Functions in Depth | **MODERATE LOAD** | MODERATE LOAD | Python Object Model & DynamicArray | **OVERLOADED** | HIGH LOAD |
| **W03** | The Decomposition Recipe | **HIGH LOAD** | MODERATE LOAD | Linked Lists & Pointer Rewiring | **HIGH LOAD** | MODERATE–HIGH LOAD |
| **W04** | `dict` as a Pipeline Tool | **MODERATE LOAD** | MODERATE LOAD | Stack, Queue, Deque & Ring Buffer | **HIGH LOAD** | MODERATE–HIGH LOAD |
| **W05** | Reading Data: CSV & JSON | **HIGH LOAD** | HIGH LOAD | Recursion & the Call Stack | **OVERLOADED** | MODERATE–HIGH LOAD |
| **W06** | Cleaning & Normalising Data | **OVERLOADED** | MODERATE LOAD | Searching: Linear vs Binary & $O(\log n)$ | **MODERATE LOAD** | MODERATE LOAD |
| **W07** | `numpy` for Efficient Computation | **HIGH LOAD** | MODERATE LOAD | Sorting: Insertion & Merge Sort | **HIGH LOAD** | HIGH LOAD |
| **W08** | `matplotlib` for Pipeline Output | **MODERATE LOAD** | MODERATE LOAD | Hash Tables: Chaining & Probing | **OVERLOADED** | MODERATE–HIGH LOAD |
| **W09** | Testing the Pipeline with `assert` | **MODERATE LOAD** | MODERATE LOAD | Heap & Priority Queue | **HIGH LOAD** | MODERATE–HIGH LOAD |
| **W10** | Measuring Performance (Empirical) | **HIGH LOAD** | MODERATE LOAD | Trees & Traversals | **HIGH LOAD** | MODERATE LOAD |
| **W11** | Organising a Project: Modules | **OVERLOADED** | MODERATE LOAD | Binary Search Trees | **OVERLOADED** | MODERATE–HIGH LOAD |
| **W12** | Guided Case Study: Sensor Log Analyzer (Build) | **HIGH LOAD** | HIGH LOAD | Graphs: Representations, BFS & DFS | **OVERLOADED** | MODERATE–HIGH LOAD |
| **W13** | Guided Case Study: Extend & Harden | **HIGH LOAD** | HIGH LOAD | Grid Paths for a Robot | **MODERATE LOAD** | MODERATE LOAD |
| **W14** | Final: Demo & Reflection | **MODERATE LOAD** | MODERATE LOAD | Capstone Project & Synthesis | **LOW LOAD** | LOW LOAD |

---

## 2. CP1 Prerequisite Baseline (What Entering CP2 Students Actually Know)

Derived from `fall/cp1/web/CP1_Course_Dashboard.html` and `fall/cp1/notebooks/Week_01.ipynb`–`Week_14.ipynb`:

| Area | Solidly Taught in CP1 (Safe w/ Light Refresh) | Lightly Touched in CP1 (Needs Explicit Scaffolding) | NOT Taught in CP1 (Must Teach Before Using) |
| :--- | :--- | :--- | :--- |
| **Core Python** | Variables (`int`, `float`, `str`, `bool`), operators, f-strings, casts, `if/elif/else`, `for`/`range`/`while`/`break`/`continue` | `enumerate()` (W6), list comprehensions (W6), `sorted()` | `lambda`, `*args`/`**kwargs`, `set`, `dict.setdefault()`, dict comprehensions, `re` regex, function-dispatch dicts |
| **Containers & State** | Lists (indexing, slicing, `append`, aliasing vs copy), Dicts (`{}`, `d[k]`, `.get()`, `.keys()`/`.values()`/`.items()`, grouping), Tuples | Nested dicts (W7 optional EX09) | Shallow-copying list-of-dicts (`[dict(r) for r in rows]`), mutable default argument trap (`def f(x, buf=[])`) |
| **Functions & Errors** | `def`, parameters, `return` vs `print`, local vs global scope (W10), `try/except ValueError`/`ZeroDivisionError`, `raise ValueError` (W11) | Simple default parameters (W9), brief docstrings (W9), basic `assert` (W12/W14) | Keyword-argument call conventions, `None` sentinel pattern, multi-section docstrings, 6-step decomposition, dependency graphs, `math.isclose()` |
| **Files & Scientific** | `with open(...)`, basic text/CSV reading & writing (W12), intro 1D/2D NumPy & `axis=` (W13), basic `plt.plot` (W13), Sensor Log Summary script (W14) | `csv` module (CP1 W12 mostly manual CSV), `subplots` (W14 bonus) | `csv.DictReader`/`DictWriter`, `io.StringIO`, `json` & `JSONDecodeError`, schema checks, `math.isnan`/`float("nan")`, `np.clip`/`np.where`/`np.convolve`/`np.allclose`, OOP Matplotlib (`fig, ax = plt.subplots()`, `fig.savefig` order) |
| **Math / CS / Systems** | Basic algebra, Ohm's law, kinematics, mean, min/max, 3-sample loop moving average (W6) | Standard deviation / z-score (CP1 W13 optional EX09 ONLY — not core) | IQR & linear-interpolated percentiles, z-score outlier fences, linear gap interpolation, Big-O asymptotic notation, `time.perf_counter()`, `.py` modules, `sys.path`/`importlib`/`__init__.py`/`__main__`, DFS cycle detection |

---

## 3. Part A — CP2 Non-CS Mechatronics Student Simulation (Weeks 1–14)

### Course-Wide CP2 Structural Findings
1. **Grading Contradiction (`content.md` vs `index.html` / `syllabus.html`):** `spring/cp2/content.md` previously claimed Midterm 50% + Final 50% with ungraded projects/demos, directly contradicting the graded Semester Project policy (30% weekly PyQuest steps, 30% random 3–4 min demos, 40% mandatory final live presentation) on `index.html` and `syllabus.html`.
2. **Minimum-Task Visibility & Time-Budget Mismatch:** Zero of the 14 CP2 week pages had a top-of-page **Minimum Route** or **If You Are Stuck** box, and all 14 Colab notebooks ran 97–121 cells / 15 exercises claiming a 5-hour standalone budget instead of aligning with the `~2 h lecture · 1.5 h PyQuest · 1.5 h project` split.
3. **Missing PyQuest Weeks 5–14:** `pyquest/packs/cp2/manifest.js` previously left Weeks 5–14 as `status: "coming_soon"` (0 drills and 0 checkpoints for 71% of the semester).
4. **Premature DSA & Advanced-Python Bleed:** `O(1)` dict lookup in W4, IQR/z-score/interpolation in W6 CORE, formal Big-O/`O(n^2)`/`O(n log n)`/`O(2^n)`/`lru_cache` in W10, `sys.path`/`importlib`/`__init__.py`/recursive DFS cycle detection in W11 CORE, and untaught `lambda`/`*args`/`setdefault`/`re.findall`/`class` in exercises and notebooks.
5. **Dual-Project Conflict (W12–W14):** Calling Weeks 12–14 *"Mini Project v2 / v2.1: Sensor Log Analyzer"* directly above each student's randomly drawn Semester Project step created confusion that students had two competing graded projects. Reframing Sensor Log Analyzer as a **Guided Synthesis Case Study** resolves this cleanly.

---

### CP2 Week 01 — From Working to Clean Code (`w1/index.html`, `Week_01.ipynb`, `bank-w01-w04.js`)
**Load Rating: MODERATE LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** None truly new, though list comprehensions, generator expressions inside `sum(...)`, and `enumerate()` are assumed fluent despite light CP1 W6 exposure.
2. **New concept(s):** Refactoring (behavior-preserving cleanup), 5 code smells (magic numbers, cryptic names, long flat script, duplicated logic, print-inside-logic), the Four Refactoring Moves (Rename, Extract, Simplify, Document), top-level `CONFIG` dict, and `assert` as a refactor safety net.
3. **New math:** None (basic algebra: Ohm's law, 10-bit ADC linear scaling, encoder RPM, servo PWM).
4. **New engineering domain(s):** Thermocouples, DC motor current, PLC alarms, accelerometer, shaft encoder, LiPo battery, CNC spindle, servo PWM, hydraulic pressure, conveyor weights (broad micro-contexts, formulas provided).
5. **>2 new simultaneously?** **No** — mostly CP1 review + clean-code habits + `CONFIG`.
6. **Minimum task visibility:** **Poor (pre-edit).** 9 exercises, 4 live cells, 6 self-checks, and a project step with no upfront Minimum Route; `Week_01.ipynb` had 121 cells / 15 exercises targeting 5 hours alone.
7. **Worked example before coding?** **Yes** — Cells 1.1–1.3 and Worked Examples 1.1–1.2 precede Cell 1.4 and Exercises.
8. **Simple exercise before full impl?** **Yes** — Basic EX1–3 ramp cleanly into Standard EX4–6 and Challenge EX7–9.
9. **PyQuest untaught prerequisites:** Full 4-part W1 coverage + 8-item ungraded CP1 Placement Diagnostic (`cp2-diag-cp1`). Minor friction: `cp2-w01-assert-intro` introduces float-tolerance `assert` early (hints are clear).
10. **Missing-week recovery:** Pre-edit `w1/index.html` did not link to PyQuest's ungraded CP1 Placement Diagnostic or CP1 Review Mode.

*Targeted Edits:* Add top Minimum Route + If You Are Stuck boxes (linking to CP1 Placement Diagnostic, CP1 Review Mode, and `fall/cp1/web/CP1_Course_Dashboard.html`), add a 3-line list-comprehension refresher note, fix `content.md` grading contradiction, and align `Week_01.ipynb` roadmap to the ~2 h lecture companion scope.

---

### CP2 Week 02 — Functions in Depth (`w2/index.html`, `Week_02.ipynb`, `bank-w01-w04.js`)
**Load Rating: MODERATE LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** Default-argument ordering rules, keyword calls, `None` sentinel + conditional expression, `is`/`is not`, dynamic f-string precision `f"{value:.{decimals}f}"`, `raise ValueError`, `func.__doc__`/`help()`, and unexplained Python 3.10+ type-union syntax (`list[tuple[float, float]] | None`) inside Worked Example 2.1's docstring.
2. **New concept(s):** Definition-time default evaluation (mutable default trap `=[]`/`={}`), pure functions, zero-range guards (`max == min`), formal multi-section Google-style docstrings, cohesive helper library.
3. **New math:** Min-max linear scaling, RPM→rad/s (`2*pi/60`), linear calibration `gain * raw + offset`.
4. **New engineering domain(s):** PWM motor duty cycle, robot joint fault logs, pressure saturation, CNC waypoints, ADC scaling, torque, thermistor conversion.
5. **>2 new simultaneously?** **Borderline** — formal 4-section Google docstring boilerplate + advanced type notation adds avoidable ceremony onto default args, mutable default memory, and purity.
6. **Minimum task visibility:** **Poor (pre-edit).** Unclear whether full 4-section Google docstrings are strictly required on every 2-line helper.
7. **Worked example before coding?** **Yes** — Cells 2.1–2.4 and Worked Examples 2.1–2.2 precede Exercises.
8. **Simple exercise before full impl?** **Yes** — Basic EX1–3 precede Standard EX4–6 and Challenge EX7–9.
9. **PyQuest untaught prerequisites:** Full W2 coverage. Code grader already checks only `len(func.__doc__.strip()) >= 10`, whereas lesson/coach prose over-emphasized rigid Google-style formatting.
10. **Missing-week recovery:** Pre-edit lacked recovery links back to W1 and CP1 W9–W10 functions.

*Targeted Edits:* Simplify CORE docstrings to a clear one-line summary + inputs/outputs with units; move full 4-section Google style (`Args`/`Returns`/`Raises`/`Example`) and complex type notation to an explicit **Optional Style Guide**; replace `list[tuple[float, float]] | None` with plain English; add Minimum Route + If You Are Stuck boxes.

---

### CP2 Week 03 — The Decomposition Recipe (`w3/index.html`, `Week_03.ipynb`, `bank-w01-w04.js`)
**Load Rating: HIGH LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** Nested generator-inside-comprehension in Cell 3.3, `str.split(";", 1)`, `all(isinstance(...))`; `Week_03.ipynb` EX2 uses untaught higher-order function parameter `validator`.
2. **New concept(s):** Single Responsibility Principle, 6-step decomposition recipe (Read → Decompose → Name → Contract → Draw → Code), I/O contracts, dependency graphs & leaf functions, bottom-up testing, global-state audit, thin `main()`.
3. **New math:** RMS, 3D vector magnitude, and premature `z_score` in `Week_03.ipynb` EX12.
4. **New engineering domain(s):** Motor winding thermal monitor, 6-DOF robot arm torque, CNC coolant flow, solar panel energy, conveyor weights, G-code comments, accelerometer shock.
5. **>2 new simultaneously?** **Yes** — 6-step design methodology + contracts + dependency graph + leaf-first build + global-state audit + rigid `"6–8 functions"` and `"zero-logic main()"` rules push beginners into artificial splitting.
6. **Minimum task visibility:** **Poor (pre-edit).** Students saw a 7-function pipeline and assumed fewer than 6 functions or any `if` in `main()` was wrong.
7. **Worked example before coding?** **Yes** — SVG dependency graph (§3.3), Cells 3.1–3.2, Worked Examples 3.1–3.2.
8. **Simple exercise before full impl?** **Yes** — Basic EX1–3 precede EX4–9.
9. **PyQuest untaught prerequisites:** Full W3 coverage; prompt/coach wording rigidly repeated `"6–8 functions"` and `"zero-logic main()"`; minor `lambda` in visible test expressions.
10. **Missing-week recovery:** Strong dependency on W2 purity & defaults; pre-edit lacked W2 recovery links.

*Targeted Edits:* Soften `"6–8 functions"` → `"a small set of focused helper functions (often 4–7)"` and `"zero-logic main()"` → `"keep main() thin and focused on orchestration"` everywhere; replace Cell 3.3 nested generator expression with a readable loop; remove premature `z_score` from `Week_03.ipynb` EX12; add Minimum Route + If You Are Stuck boxes.

---

### CP2 Week 04 — `dict` as a Pipeline Tool (`w4/index.html`, `Week_04.ipynb`, `bank-w01-w04.js`)
**Load Rating: MODERATE LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** Dict comprehensions (new, appropriate); **untaught `lambda`** sorting (`key=lambda pair: (-pair[1], pair[0])`) in Cell 4.1, EX6, `Week_04.ipynb`, and W4 PyQuest hint; **untaught `dict.setdefault()`** in EX7 and `Week_04.ipynb`.
2. **New concept(s):** Counter, Histogram (half-open `[lo, hi)` bins), Lookup Table, count-conservation invariant, nested dicts, plus **premature `O(1)` hash-table complexity**.
3. **New math:** Half-open intervals `[lo, hi)`, ISO 10816 vibration bands (given).
4. **New engineering domain(s):** PLC fault codes, motor thermal bands, load-cell calibration, CNC G-code decoder, vibration velocity, servo alarms.
5. **>2 new simultaneously?** **Borderline** — builds cleanly on CP1 W7 dicts except for premature `O(1)` complexity + untaught `lambda`/`setdefault`.
6. **Minimum task visibility:** **Poor (pre-edit).** No Minimum Route box.
7. **Worked example before coding?** **Yes** — Cells 4.1–4.4 and Worked Examples 4.1–4.2.
8. **Simple exercise before full impl?** **Yes** — EX1–3 ramp smoothly to EX4–9.
9. **PyQuest untaught prerequisites:** Full W4 coverage, but premature `O(1)` complexity jargon appeared in titles/stories/coach/manifest, and `cp2-w04-code-top-fault` hint used `lambda`.
10. **Missing-week recovery:** Pre-edit lacked links back to CP1 W7 dicts and W3 decomposition.

*Targeted Edits:* Replace premature `O(1)` dict complexity claims across W4 HTML, `Week_04.ipynb` (incl. Checkpoint 4), syllabus/print, and manifest/PyQuest with *"designed for fast key-based lookup (without scanning every item); hash tables and Big-O are covered formally in DSA Week 8"*; replace `lambda`/`setdefault` in CORE examples with plain named helpers / `if k not in d:`; add Minimum Route + If You Are Stuck boxes.

---

### CP2 Week 05 — Reading Data: CSV and JSON (`w5/index.html`, `Week_05.ipynb`)
**Load Rating: HIGH LOAD** *(Post-edit: HIGH LOAD — stabilized by Minimum Route + PyQuest W5)*

1. **New Python syntax:** `csv.DictReader`/`DictWriter`, `io.StringIO`, `json.loads`/`dumps`/`load`/`dump`, `json.JSONDecodeError`, `set` literals, `isinstance(val, (int, float)) and not isinstance(val, bool)`, `enumerate(..., start=1)`.
2. **New concept(s):** Untyped text CSV (`str` values) vs typed nested JSON, in-memory `StringIO` vs disk `open(..., newline="")`, declarative schema checks, `(valid, rejected)` partitioning with row conservation.
3. **New math:** None (range checks & row-conservation addition).
4. **New engineering domain(s):** Sensor CSV logs, actuator calibration JSON manifest, CNC axis position logs, encoder ticks.
5. **>2 new simultaneously?** **Yes** — two serialization APIs + `StringIO` + schema validation + `set` + `bool`-is-`int` gotcha.
6. **Minimum task visibility:** **Poor (pre-edit).** No Minimum Route separating core CSV/JSON read + simple row validation from nested JSON batch validation (EX8–9).
7. **Worked example before coding?** **Yes** — Cells 5.1–5.4 and Worked Examples 5.1–5.2.
8. **Simple exercise before full impl?** **Yes** — Basic EX1–3 precede EX4–9.
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W5 items (`coming_soon`). Resolved by building `bank-w05-w09.js` W5 items.
10. **Missing-week recovery:** Pre-edit lacked links to CP1 W11 (`try/except`), CP1 W12 (files), and CP2 W4 (dicts).

*Targeted Edits:* Add Minimum Route + If You Are Stuck boxes, add 2-line Python notes introducing `set` and contrasting `open(path)` vs `io.StringIO(text)`, mark nested multi-format schema merges (EX8–9) as optional challenge, align `Week_05.ipynb` roadmap/framing, and deliver PyQuest W5.

---

### CP2 Week 06 — Cleaning and Normalising Data (`w6/index.html`, `Week_06.ipynb`)
**Load Rating: OVERLOADED** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** `float("nan")`, `math.isnan(x)`, `math.isinf(x)`, shallow-copying row dicts (`dict(row)`), `math.floor`/`ceil`, reverse loops (EX4), nested `while` gap scanner (EX7).
2. **New concept(s):** Missing tokens & hardware sentinels (`-999.0`), drop vs simple fill vs pure non-mutating `forward_fill`, physical bounds, unit conversion, min-max scaling with zero-range guard, **PLUS heavy statistical methods placed in CORE: IQR with linear-interpolated percentiles, z-score outlier fences & z-score standardization, and linear gap interpolation**.
3. **New math:** Heavy Year-2 statistics (`percentile_linear`, `Q1`/`Q3`/`IQR = Q3 - Q1`, `1.5*IQR` fences, population standard deviation, z-score standardization, piecewise linear interpolation) dropped on freshmen before Probability & Statistics.
4. **New engineering domain(s):** Thermocouple dropouts, hardware sentinels, EMI spikes, hydraulic pressure, mixed temperature units.
5. **>2 new simultaneously?** **YES — Severe Overload (4+ simultaneous axes):** IEEE `NaN`/sentinels + non-mutating dict-list copies + three statistical algorithms + multi-stage cleaning composition.
6. **Minimum task visibility:** **Poor (pre-edit).** IQR and z-score appeared in §§6.3–6.5, Worked Example 6.1, Standard EX6, Self-Check Q3/Q5/Q6, `index.html`, `syllabus.html`, and `exam-prep/midterm.html` as if mandatory CORE.
7. **Worked example before coding?** **Yes, but misallocated** — Worked Example 6.1 spent prime space hand-calculating IQR linear interpolation instead of physical-bounds cleaning.
8. **Simple exercise before full impl?** **Partial** — Basic EX1–3 were clean, then EX6–7 jumped straight into z-score and multi-gap interpolation (`Week_06.ipynb` put IQR in Core EX6–EX7).
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W6 items (`coming_soon`). Resolved by building W6 in `bank-w05-w09.js` with IQR/z-score strictly in `CHALLENGE`.
10. **Missing-week recovery:** Pre-edit lacked links back to W2 (purity/zero-range) and W5 (schema validation).

*Targeted Edits:* Keep missing/`NaN`/hardware sentinels, pure `forward_fill`/drop/simple fill, physical-bounds outlier clipping/flagging, unit conversion, and guarded min-max scaling in **CORE**; clearly reclassify **IQR, z-score, and linear gap interpolation** as **PRACTICE / OPTIONAL CHALLENGE** across `w6/index.html`, `Week_06.ipynb`, `index.html`, `syllabus.html`, `print.html`, `exam-prep/midterm.html`, and PyQuest W6; replace CORE Worked Example 6.1 and Self-Check Q3/Q5/Q6 with CORE cleaning checks; add Minimum Route + If You Are Stuck boxes.

---

### CP2 Week 07 — `numpy` for Efficient Computation (`w7/index.html`, `Week_07.ipynb`)
**Load Rating: HIGH LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** `np.asarray(..., dtype=float)`, `.shape`, `.ndim`, `.dtype`, `np.linspace`/`arange`/`ones`, element-wise `& | ~` masks with mandatory parentheses, `np.clip`, `np.where`, 2D slicing, `axis=0`/`axis=1`, `np.convolve`, `np.allclose`, plus `np.percentile`, `np.diff`, `np.nanmean`, `time.perf_counter()`.
2. **New concept(s):** Homogeneous array memory vs Python lists, vectorization, boolean masks, **2D `(timestamps, sensors)` layout & axis-collapse semantics**, 2D broadcasting, discrete convolution moving average, `np.allclose` equivalence checks.
3. **New math:** 2D matrix reductions, broadcasting alignment, 1D convolution length `N - w + 1`, finite differences, 3D Euclidean norm.
4. **New engineering domain(s):** 10-bit ADC calibration, vibration clipping, 4-axis SCARA thermal matrix, strain gauges, 3-axis accelerometer, encoder velocity.
5. **>2 new simultaneously?** **Yes (3+)** — 1D/2D arrays + bitwise masks + `axis=0/1` mental rotation + broadcasting + `np.convolve` + timing preview, all **with ZERO visual diagrams**.
6. **Minimum task visibility:** **Poor (pre-edit).** Unclear whether broadcasting, `np.convolve`, `np.percentile`, and `np.diff` were CORE or optional.
7. **Worked example before coding?** **Partial** — Text-only Worked Examples 7.1–7.2 lacked any visual diagram for scalar vs 1D vs 2D, `.shape`, or `axis=0` vs `axis=1`.
8. **Simple exercise before full impl?** **Yes** — Basic EX1–3 precede 2D/mask EX4–6 and Challenge EX7–9.
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W7 items (`coming_soon`). Resolved by building W7 in `bank-w05-w09.js`.
10. **Missing-week recovery:** Pre-edit lacked links to CP1 W13 NumPy intro and CP2 W6 cleaning.

*Targeted Edits:* Add clean inline **SVG visual diagrams** showing **scalar (0D) vs 1D array vs 2D matrix (`time samples × sensors`)**, **`.shape`**, and **`axis=0` (down rows) vs `axis=1` (across columns)** (*"the axis you reduce is the dimension that disappears"*); keep broadcasting, `np.convolve` moving windows, and `np.percentile` clearly badged as **PRACTICE / OPTIONAL CHALLENGE** (not CORE); add Minimum Route + If You Are Stuck boxes; sync `Week_07.ipynb`.

---

### CP2 Week 08 — `matplotlib` for Pipeline Output (`w8/index.html`, `Week_08.ipynb`)
**Load Rating: MODERATE LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** OOP Matplotlib (`fig, ax = plt.subplots()`, `ax.plot`/`scatter`/`bar`/`hist`, `ax.axhline`, `ax.set_title`/`set_xlabel`/`set_ylabel`, `fig.tight_layout()`, `fig.savefig(...)`), plus distracting extras (`np.pad`/`convolve`, `np.polyfit`, `ax.annotate`, `io.BytesIO` raw PNG bytes).
2. **New concept(s):** Chart-type selection, 5 mandatory elements for clear engineering figures, explicit `fig, ax` handles vs global `plt.*`, calling `fig.savefig()` before `plt.show()`, isolating Output from Clean/Process.
3. **New math:** Linear fit `np.polyfit` (Cell 8.2 / EX7), exponential warm-up curve (synthetic data), IQR repeated in Cell 8.3.
4. **New engineering domain(s):** Motor warm-up trace, load-cell calibration, RMS vibration audit, multi-joint dashboard, PLC fault Pareto bars.
5. **>2 new simultaneously?** **Borderline** — plotting is intuitive, but `np.pad`, `np.polyfit`, and IQR clutter the cells.
6. **Minimum task visibility:** **Poor (pre-edit).** No Minimum Route separating core clear engineering figures from subplots, histograms, `np.polyfit`, and reusable dashboards.
7. **Worked example before coding?** **Yes** — Live Pyodide plots (Cells 8.1–8.4) and Worked Examples 8.1–8.2.
8. **Simple exercise before full impl?** **Yes** — Basic EX1–3 precede EX4–9.
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W8 items (`coming_soon`). Resolved by building W8 in `bank-w05-w09.js` using headless `Agg` `Axes` checks.
10. **Missing-week recovery:** Pre-edit lacked a CP1 `plt.*` → CP2 `ax.*` quick translation table, and `Week_08.ipynb` still used global `plt.plot()`.

*Targeted Edits:* Focus CORE on **"clear engineering figures"** (line, scatter, labels + units, title, legend, threshold line — never "publication-ready"); mark subplots/histograms as PRACTICE and reusable dashboard/`np.polyfit`/raw PNG bytes as CHALLENGE; add `plt.* → ax.*` bridge table; align `Week_08.ipynb` to `fig, ax = plt.subplots()`; add Minimum Route + If You Are Stuck boxes.

---

### CP2 Week 09 — Testing the Pipeline with `assert` (`w9/index.html`, `Week_09.ipynb`)
**Load Rating: MODERATE LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** `assert cond, "msg"`, `math.isclose()`, untaught `*args, **kwargs` in Cell 9.1 `assert_raises`, function lists `[test_a, test_b]` in Cell 9.4, `zip()`. `Week_09.ipynb` EX15 mentioned an untaught `class`.
2. **New concept(s):** Automated unit testing, float tolerance, explicit exception testing (zero bare `except:`), 5-point edge-case checklist, pipeline invariants (conservation & purity), structured test runners.
3. **New math:** Floating-point relative/absolute tolerance, voltage divider formula (given).
4. **New engineering domain(s):** Voltage divider, weld-cell logs, sensor pipeline, pressure histogram, moving average regression.
5. **>2 new simultaneously?** **No** — consolidates `assert` already seen in W1–W8; only `*args, **kwargs` was unannounced.
6. **Minimum task visibility:** **Poor (pre-edit).** No Minimum Route separating core tests (normal, boundary, bad input, float tolerance, explicit exceptions) from immutability/stage suites (PRACTICE) and structured runners (CHALLENGE).
7. **Worked example before coding?** **Yes** — Cells 9.1–9.4 and Worked Examples 9.1–9.2.
8. **Simple exercise before full impl?** **Yes** — Basic EX1–3 precede EX4–9.
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W9 items (`coming_soon`). Resolved by building W9 in `bank-w05-w09.js` with `write_tests` mutant-catching drills.
10. **Missing-week recovery:** Pre-edit lacked links back to W2 purity and W5–W6 validation.

*Targeted Edits:* Show plain 5-line `try/except ValueError` testing FIRST in CORE (marking `*args, **kwargs` `assert_raises` and test runners as optional/challenge); remove/reclassify untaught `class` in `Week_09.ipynb` EX15; add Minimum Route + If You Are Stuck boxes.

---

### CP2 Week 10 — Measuring Performance (`w10/index.html`, `Week_10.ipynb`)
**Load Rating: HIGH LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** `time.perf_counter()`, untaught `*args` in `benchmark`, `set()` membership, `lambda` in EX7, `np.pad`/`convolve`; `Week_10.ipynb` added `functools.lru_cache`, `sys.getsizeof`, log-log `np.polyfit`, and recursive Fibonacci.
2. **New concept(s):** Monotonic timing, repeated trials, stage-level profiling, equivalence verification before speedup, **PLUS premature DSA asymptotic complexity theory (`O(1)`, `O(n)`, `O(n^2)`, `O(n log n)`, `O(2^n)`, memoization)**.
3. **New math:** Doubling ratios, speedup ratios, Amdahl arithmetic, log-log power-law slope fitting (notebook).
4. **New engineering domain(s):** Vibration logger profiling, sensor allow-list filtering, pairwise node distances, sliding-window smoothing.
5. **>2 new simultaneously?** **Yes (3)** — empirical profiling + benchmark wrappers + formal Big-O growth theory belonging to DSA Week 1.
6. **Minimum task visibility:** **Poor (pre-edit).** Big-O `O(n)` vs `O(n^2)` appeared in hero chip, Goals, §10.3, Worked Example 10.1, EX2–3, Self-Check Q2/Q4, and `exam-prep/final.html`.
7. **Worked example before coding?** **Yes** — Cells 10.1–10.4 and Worked Examples 10.1–10.2.
8. **Simple exercise before full impl?** **Yes**, though EX2–3 prematurely demanded Big-O labels.
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W10 items (`coming_soon`). Resolved by building strictly empirical W10 drills in `bank-w10-w14.js`.
10. **Missing-week recovery:** Pre-edit lacked links to W7 NumPy and W9 `assert`.

*Targeted Edits:* Keep CP2 W10 **strictly empirical** (`"Where is my program slow?"` → `time.perf_counter()`, repeated trials, stage timing, compare two implementations, preserve correctness, intuitive doubling checks); move formal Big-O notation, `lru_cache`, and log-log `polyfit` out of CORE into an explicitly optional *"Preview of DSA"* / Challenge box; align `print.html`, `exam-prep/final.html`, `Week_10.ipynb`, and PyQuest W10; add Minimum Route + If You Are Stuck boxes.

---

### CP2 Week 11 — Organising a Project: Modules and Structure (`w11/index.html`, `Week_11.ipynb`)
**Load Rating: OVERLOADED** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** `import mod`, `from mod import fn`, `if __name__ == "__main__":`, **PLUS heavy systems/packaging barrage in CORE:** `sys.path`, `sys.modules`, `importlib.import_module`/`reload`/`invalidate_caches`, `tempfile`, `pathlib`, `__init__.py` relative re-exports, **recursive 3-color DFS `has_cycle()` in Cell 11.4**, and `urllib`/`dir`/`getattr`/`inspect` in `Week_11.ipynb`.
2. **New concept(s):** `.py` modules, explicit imports, stdlib shadowing avoidance, `__main__` guard, clean folder layout, **PLUS Python import-path/cache internals, package re-exports, and directed-graph cycle detection**.
3. **New math / CS theory:** Recursive graph DFS cycle detection (DSA Week 12 Challenge topic) dropped cold in Cell 11.4.
4. **New engineering domain(s):** Shared motor-rig calibration helpers, multi-module sensor pipeline.
5. **>2 new simultaneously?** **YES — Extreme Overload (5 simultaneous dimensions).**
6. **Minimum task visibility:** **Poor (pre-edit).** `sys.path`, `importlib.reload`, `tempfile`, `__init__.py`, and circular imports sat directly in Goals, Cells 11.1–11.4, Standard EX4/EX6, Self-Check Q3/Q5/Q6, and `exam-prep/final.html`.
7. **Worked example before coding?** **Weak for beginners (pre-edit)** — 18 lines of `tempfile`/`sys.modules.pop`/`importlib` boilerplate hid a 1-line `import`.
8. **Simple exercise before full impl?** **Partial** — Basic EX1–3 were clean, then EX4–9 spiked sharply into `sys.path`, circular imports, and package internals.
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W11 items (`coming_soon`). Resolved by building W11 in `bank-w10-w14.js` with `sys.path`/circular imports/`__init__.py` strictly in `CHALLENGE`.
10. **Missing-week recovery:** Pre-edit lacked links to W3 decomposition and W9 tests.

*Targeted Edits:* Keep CORE focused on one `.py` module, clean imports (no `import *`, no stdlib shadowing), `main.py`, `if __name__ == "__main__":`, and simple project folder layout; move circular imports (deleting recursive DFS `has_cycle` from CORE), `sys.path`/`sys.modules`, `importlib`, `__init__.py` package re-exports, and `inspect` into an explicitly optional **Challenge / Reference Only** section; update Self-Check, `print.html`, `exam-prep/final.html`, and `Week_11.ipynb`; add Minimum Route + If You Are Stuck boxes.

---

### CP2 Week 12 — Guided Synthesis Case Study: Sensor Log Analyzer (Build) (`w12/index.html`, `Week_12.ipynb`)
**Load Rating: HIGH LOAD** *(Post-edit: HIGH LOAD — dual-project confusion eliminated)*

1. **New Python syntax:** Untaught `dict.setdefault()` in Cells 12.2–12.3; set comprehension in EX1.
2. **New concept(s):** End-to-end integration of Weeks 1–11 (Read → Validate → Clean → Per-sensor normalize → Summarize → Export → Smoke tests), per-sensor vs global normalization, CSV round-trip check. **Dual-project ambiguity** when previously titled *"Mini Project v2: Sensor Log Analyzer"*.
3. **New math:** Per-sensor `std`, median; `Week_12.ipynb` still mandated IQR & z-score.
4. **New engineering domain(s):** Multi-sensor spindle & gearbox bench (unified, familiar).
5. **>2 new simultaneously?** **Borderline** — synthesis week, made heavy by dual-project confusion and 6+ interacting stages.
6. **Minimum task visibility:** **Poor (pre-edit).** Unclear whether Sensor Log Analyzer was a second graded project or a guided classroom example.
7. **Worked example before coding?** **Yes** — Cells 12.1–12.3 build the pipeline incrementally.
8. **Simple exercise before full impl?** **Yes** — EX1–3 precede EX4–9.
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W12 items (`coming_soon`). Resolved by building W12 in `bank-w10-w14.js`.
10. **Missing-week recovery:** Pre-edit lacked a stage-to-week recovery map (`Read → W5`, `Clean → W6`, `Dicts → W4`, `Tests → W9`, `Modules → W11`).

*Targeted Edits:* Reframe across all files as **Guided Synthesis Case Study: Sensor Log Analyzer** (explicitly clarifying that the student's sole graded project is their own assigned semester project); replace `setdefault` with plain `if k not in d:`; remove mandatory IQR/z-score from `Week_12.ipynb`; add Minimum Route + stage-mapped If You Are Stuck box.

---

### CP2 Week 13 — Guided Synthesis Case Study: Extend & Harden (`w13/index.html`, `Week_13.ipynb`)
**Load Rating: HIGH LOAD** *(Post-edit: HIGH LOAD — scoped clearly into CORE vs Optional)*

1. **New Python syntax:** Function-reference dispatch dict (`SMOOTHERS = {"mean": moving_average, "median": median_filter}`), `np.where(resid > thresh)[0]`, slice step, `lambda`/`setdefault` in EX5/EX8.
2. **New concept(s):** Extending a pipeline via `CONFIG` without breaking earlier stages, moving average vs median filter (spike resistance), residual alerts, 2-panel dashboard, regression tests.
3. **New math:** Moving average, sliding median, `k_sigma` residual threshold, EMA (EX4), linear interpolation (`Week_13.ipynb` EX7).
4. **New engineering domain(s):** Thermistor EMI spikes, spindle dashboard.
5. **>2 new simultaneously?** **Yes** — two filters + function-reference dict + `k_sigma` alerts + 2-panel plot + regression suite alongside student's own project extension.
6. **Minimum task visibility:** **Poor (pre-edit).** Dual-project ambiguity + no clear CORE vs Optional split.
7. **Worked example before coding?** **Yes** — Cells 13.1–13.3 and Worked Examples 13.1–13.2.
8. **Simple exercise before full impl?** **Yes** — Basic EX1–3 precede EX4–9.
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W13 items (`coming_soon`). Resolved by building W13 in `bank-w10-w14.js`.
10. **Missing-week recovery:** Pre-edit lacked links to W4 lookup dicts, W8 plotting, W9 testing, and W12 case study.

*Targeted Edits:* Reframe as **Guided Synthesis Case Study**; explain `SMOOTHERS` dict as a Week 4 lookup table (showing plain `if/elif` first); badge `k_sigma`/EMA/snapshot wrapper as Optional/Challenge; move `Week_13.ipynb` EX7 linear interpolation to Optional; add Minimum Route + If You Are Stuck boxes.

---

### CP2 Week 14 — Final: Demo & Reflection (`w14/index.html`, `Week_14.ipynb`)
**Load Rating: MODERATE LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** Untaught regex `re.findall(...)` in Cell 14.2; `pathlib`/`tempfile` (EX7), `lambda` (EX8), set union (EX6).
2. **New concept(s):** Fresh-data acceptance demo, automated quality self-audit (docstrings, no bare `except:`), test summary, live demo & code-change readiness, Week 1 vs Week 14 reflection.
3. **New math:** None.
4. **New engineering domain(s):** Factory acceptance test on unseen shift log, battery cell balancing (EX9).
5. **>2 new simultaneously?** **No** — synthesis & demo-readiness week.
6. **Minimum task visibility:** **Moderate** — §14.4 Live Demo Checklist was strong, but lacked top Minimum Route and Case-Study vs Own-Project clarification.
7. **Worked example before coding?** **Yes** — Cells 14.1–14.3 and Worked Examples 14.1–14.2.
8. **Simple exercise before full impl?** **Yes** — EX1–3 precede EX4–9.
9. **PyQuest untaught prerequisites:** **Critical gap (pre-edit):** 0 PyQuest W14 items (`coming_soon`). Resolved by building W14 synthesis & final-readiness bank in `bank-w10-w14.js`.
10. **Missing-week recovery:** Pre-edit linked to `exam-prep/final.html` but lacked a 14-week topic-to-week quick review map.

*Targeted Edits:* Clearly distinguish the Sensor Log Analyzer worked walkthrough from the student's mandatory Week 14 Final Live Presentation (40% of Semester Project grade); replace untaught `re.findall` in Cell 14.2 with plain `.splitlines()` + `.strip().startswith("except:")`; remove mandatory IQR from `Week_14.ipynb` checklist; add Minimum Route + 14-week quick review map.

---

## 4. Part B — DSA Non-CS Mechatronics Student Simulation (Weeks 1–14)

### Course-Wide DSA Structural Findings
1. **Zero Top-of-Page Minimum Route & Recovery Path:** All 14 weekly DSA pages (740–1,072 lines) previously buried PyQuest CORE/PRACTICE/CHALLENGE staging in Section 06 (around lines 500–800) with no top-of-page Minimum Route or stuck-student recovery block.
2. **Weekly Checkpoint Timing Policy & Label Collision:** `index.html`, `syllabus.html`, `manifest.js`, and `w1..w14` needed one consistent timing statement for the ~15 m Weekly Checkpoint (`1 h lecture · 1 h PyQuest [~35–50 m CORE + start 15 m checkpoint; finish before next class if needed] · 1 h studio`), renaming project `.project-step-note` *"5 checkpoints"* → *"5 milestones"*, and fixing W14's hero chip (`3h 35m` → `<= 3h`).
3. **Six Targeted Overload Clusters (W02, W05, W08, W10, W11, W12):** Resolved cleanly via **13 ID-preserving PyQuest `part` / `prerequisites` adjustments** (zero IDs renamed, zero Supabase breakage) plus matching HTML/manifest staging and fixing W2's misleading `insert(0, x)` $O(n^2)$ phrasing and W14 Self-Check Q2's monotonic-deque leak.

---

### DSA Week 01 — Measuring Cost, Growth & Python Sets (`spring/dsa/w1/index.html`)
**Load Rating: MODERATE LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** `set()`, `set(iterable)`, `.add()`, `.discard()` (vs `.remove()`), `x in a_set`. Zero OOP.
2. **New concept(s):** Linear scan best/avg/worst step counting; intuitive Big-O doubling classes (`O(1)`, `O(n)`, `O(n^2)`); hash-bucket mental model for `set`; two-input complexity `O(m*n)` vs `O(n+m)` expected + upfront build cost; 4-tool measurement model (Big-O, educational op-cost model, batched `perf_counter`, embedded WCET).
3. **New math:** Doubling multipliers ($\times 1, \times 2, \times 4$), dropping constants/lower terms, unordered pairs $n(n-1)/2$ (Self-Check Q1 & Challenge).
4. **New engineering domain:** Factory conveyor 50 ms scan cycle, fault-code triage, double-fired switch triggers (familiar from CP2).
5. **>2 new simultaneously?** **Borderline (2.5 axes):** `set` syntax + Big-O / 4-tool taxonomy + mild ratio math, cushioned by zero OOP and familiar CP2 functions.
6. **Minimum task visibility:** **Poor (pre-edit)** — Minimum Route buried in Section 06 (line 745).
7. **Worked example before coding?** **Yes** — Ex 1.1 (`linear_scan_count`) and Ex 1.2 ($m=400, n=5000$ list vs set) precede Labs 1.1–1.2.
8. **Simple exercise before full impl?** **Partial** — `dsa-w01-onboard` (10m) and `dsa-w01-trace-scan` (15m) precede `measure-list-vs-set` (20m); pure `set` warmup `dsa-w01-prac-set-basics` sits in PRACTICE.
9. **PyQuest untaught prerequisites?** **None** — all CORE, PRACTICE, CHALLENGE, and 3 checkpoint variants use pure functions and `set` taught in W1.
10. **Missing-week recovery:** Good collapsible CP1/CP2 refresher + ungraded `#diagnostic`; strengthened with top **If You Are Stuck** box linking `set`-hesitant students to `dsa-w01-prac-set-basics` first.

---

### DSA Week 02 — Python Object Model & Dynamic Arrays (`spring/dsa/w2/index.html`)
**Load Rating: OVERLOADED** *(Post-edit: HIGH LOAD)*

1. **New Python syntax:** `class`, `__init__`, `self`, instance attributes, `_private` underscore, `__repr__`, `__len__`, `__getitem__`, `raise IndexError`, `[None] * capacity`. First OOP in the entire curriculum.
2. **New concept(s):** Paradigm shift from CP2 pure functions to stateful objects (previously 1 sentence); object references & aliasing arrows; contiguous RAM address model; logical `_size` vs `_capacity`; capacity doubling; amortized $O(1)$ vs worst-case $O(n)$ resize vs $O(n^2)$ total front shifts.
3. **New math:** Direct address formula `base + i * w`, geometric copy sum $\le 2n - 2$, arithmetic shift sum $n(n-1)/2$.
4. **New engineering domain:** 6-DOF robot arm encoder readings, fault registry, 1 kHz IMU shock logger.
5. **>2 new simultaneously?** **YES (4 major axes simultaneously):** brand-new OOP syntax + 3 dunder methods framed as core outcomes + pure-to-stateful paradigm shift + reference aliasing + amortized geometric-series `DynamicArray`.
6. **Minimum task visibility:** **Poor (pre-edit)** — 4 custom classes appeared before Section 06 clarified `FaultRegistry`/`pop()` as PRACTICE and `insert_at()` as CHALLENGE.
7. **Worked example before coding?** **Yes** — Ex 2.1 (9 appends with doubling) and Ex 2.2 (1,000 front inserts vs append+reverse).
8. **Simple exercise before full impl?** **Yes** (`SensorReading` precedes `DynamicArray` in PyQuest), though Lab 2.1 bundled 3 classes.
9. **PyQuest untaught prerequisites & wording bugs:** No untaught syntax, **but misleading Big-O phrasing** (`"insert(0, x) scales as O(n^2)"` instead of single $O(n)$ vs $n$ repeated calls $O(n^2)$ total) appeared in `w2/index.html:51`, `manifest.js:148`, and `bank-w01-w04.js:1460,2790`.
10. **Missing-week recovery:** Strengthened with **If You Are Stuck** box + explicit **Bridge from CP2: Pure Functions → Controlled Object State** callout + reframing `__repr__`/`__len__`/`__getitem__` as copy-from-template implementation helpers.

---

### DSA Week 03 — Linked Lists & Pointer Rewiring (`spring/dsa/w3/index.html`)
**Load Rating: HIGH LOAD** *(Post-edit: MODERATE–HIGH LOAD)*

1. **New Python syntax:** Minimal (`Node(value, next_node=None)`, `curr.next`, `while curr is not None`).
2. **New concept(s):** Non-contiguous node chains, pointer rewiring order (lost-tail & self-cycle bugs), non-throwing `pop_head() -> None`, `delete_all` consecutive-head loop, 3-pointer in-place `reverse()`, optional `self.tail`.
3. **New math:** Minimal ($O(1)$ pointer writes vs $O(n)$ shifts).
4. **New engineering domain:** Teach-pendant waypoint undo trail (`RobotTrail`).
5. **>2 new simultaneously?** **No** (1 deep axis: pointer indirection), but immediately follows first-ever OOP and previously mixed PRACTICE (`delete_all`) and CHALLENGE (`reverse()`) into main lecture flow without tier badges.
6. **Minimum task visibility:** **Poor (pre-edit)** — tier boundaries deferred to line 723.
7. **Worked example before coding?** **Yes** (Ex 3.1 `delete_all`, Ex 3.2 `reverse`).
8. **Simple exercise before full impl?** **Yes in PyQuest** (`build-linked-list` → `trace-pointers` → `build-robot-trail`); badging `delete_all` `[PRACTICE]` and `reverse()` `[CHALLENGE]` simplifies Lab 3.1.
9. **PyQuest untaught prerequisites?** **None** — `dsa-w03-chk` strictly tests CORE (`prepend`, `contains`, `RobotTrail`).
10. **Missing-week recovery:** Strengthened with top **If You Are Stuck** box pointing to W02 box-and-arrow references + `#trace-it` broken-head animation.

---

### DSA Week 04 — Stack, Queue, Deque & Ring Buffer (`spring/dsa/w4/index.html`)
**Load Rating: HIGH LOAD** *(Post-edit: MODERATE–HIGH LOAD)*

1. **New Python syntax:** `from collections import deque`, `.popleft()`, `deque(maxlen=...)`.
2. **New concept(s):** ADT behavior vs backing structure, LIFO `Stack` & interleaved bracket trap `([)]`, `DualStackUndo`, FIFO `JobQueue`, circular fixed-RAM `RingBuffer` with non-throwing returns.
3. **New math:** Modulo wrap-around `(idx + 1) % capacity` and `_size` full-vs-empty disambiguation.
4. **New engineering domain:** CNC G-code brackets, vibration ISR fixed RAM, robotic arm undo/redo, workcell queue — **plus Milestone 1 (`w04_naive`) due**.
5. **>2 new simultaneously?** **YES (3 axes + Milestone 1).**
6. **Minimum task visibility:** **Poor (pre-edit)** — `JobQueue` (PRACTICE) and `DualStackUndo` (CHALLENGE) occupied Section 05 without upfront tier badges.
7. **Worked example before coding?** **Yes** — Ex 4.1 (G-code brackets) and Ex 4.2 (`RingBuffer(4)` wrap-around).
8. **Simple exercise before full impl?** **Good** — Lab 4.1 (`Stack`) precedes Lab 4.2 (`RingBuffer`).
9. **PyQuest untaught prerequisites?** Minor wording precision on `w4/index.html:51` (`list.pop(0)` $O(n)$ per call vs $O(n^2)$ draining $n$ items); `JobQueue` badged `[PRACTICE]` and `DualStackUndo` `[CHALLENGE]`.
10. **Missing-week recovery:** Added **If You Are Stuck** link to CP1 `%` operator + Algorithm Arena Stack/Queue Command Centre.

---

### DSA Week 05 — Recursion & the Call Stack (`spring/dsa/w5/index.html`)
**Load Rating: OVERLOADED** *(Post-edit: MODERATE–HIGH LOAD)*

1. **New Python syntax:** Recursive self-calls; passing mutable `memo=None` cache across frames.
2. **New concept(s):** Recursive decomposition (base case + smaller subproblem), LIFO call-stack frames & `RecursionError` / $O(d)$ stack space, nested-dict BOM recursion, **plus overlapping subproblems, $2^n$ blowup, and top-down memoization previously placed inside CORE**.
3. **New math:** Recurrence $C(n) = 1 + C(n-1) + C(n-2)$, $2^n$ vs $2n - 1$ calls.
4. **New engineering domain:** Hierarchical robotic arm BOM + stepper-motor notch sequences.
5. **>2 new simultaneously?** **YES (3+ heavy axes in CORE)** — brand-new recursion + nested-dict BOM + exponential blowup & memoization.
6. **Minimum task visibility:** **Poor (pre-edit)** — title, outcomes, Section 1.3, Ex 5.2, Lab 5.1, and PyQuest CORE treated memoization as mandatory core.
7. **Worked example before coding?** **Yes**, improved by adding a crisp linear recursion trace (`factorial(4)`) before BOM and badging `fib_memo` as `[PRACTICE / EXTENSION]`.
8. **Simple exercise before full impl?** **Inverted in PyQuest (pre-edit)** — `dsa-w05-prac-factorial` (d1, 10m) and `dsa-w05-prac-trace-basecase` (d2, 10m) sat in PRACTICE while CORE jumped straight into BOM and `fib_memo`!
9. **PyQuest alignment fix (0 IDs renamed):** Swapped `dsa-w05-measure-fib-memo` (`CORE → PRACTICE`), `dsa-w05-prac-factorial` (`PRACTICE → CORE`), and `dsa-w05-prac-trace-basecase` (`PRACTICE → CORE`), yielding a clean 4-item / 50m CORE sequence.
10. **Missing-week recovery:** Added **If You Are Stuck** path: trace `factorial(4)` in `#trace-it` → `dsa-w05-prac-factorial` → `dsa-w05-prac-trace-basecase` before BOM.

---

### DSA Week 06 — Searching: Linear vs Binary & $O(\log n)$ (`spring/dsa/w6/index.html`)
**Load Rating: MODERATE LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** `import bisect`, `bisect_left`/`bisect_right`, named sort-key helper `sorted(records, key=_get_ts)`.
2. **New concept(s):** `[lo, hi]` vs `[lo, hi)` binary-search invariants, `lower_bound`, range queries $O(\log n + k)$, sort-once-search-many break-even analysis.
3. **New math:** Base-2 logarithm $\lfloor \log_2 n \rfloor + 1$ halving bound, break-even inequality.
4. **New engineering domain:** Motor-drive 500,000-sample timestamp replay (familiar).
5. **>2 new simultaneously?** **Borderline (2.5 axes)** — well-buffered because PyQuest already isolates `bisect` (`SortedTelemetryIndex`) in PRACTICE and keeps CORE focused on `binary_search`, `lower_bound`, trace, and measurement (45m).
6. **Minimum task visibility:** **Poor (pre-edit)** — fixed via top Minimum Route box.
7. **Worked example before coding?** **Yes** — Ex 6.1 (missing target `29`) and Ex 6.2 (break-even).
8. **Simple exercise before full impl?** **Yes** (`linear_search` + `binary_search` before `SortedTelemetryIndex`).
9. **PyQuest untaught prerequisites?** **None** — `dsa-w06-chk` strictly tests CORE.
10. **Missing-week recovery:** Added **If You Are Stuck** link to `dsa-w06-trace-bsearch` and `dsa-w06-prac-trace-inf-loop`.

---

### DSA Week 07 — Sorting: Insertion Sort, Merge Sort & $O(n \log n)$ (`spring/dsa/w7/index.html`)
**Load Rating: HIGH LOAD** *(Post-edit: HIGH LOAD — Midterm + M2 Start week, clarified via Minimum Route)*

1. **New Python syntax:** Passing `key_fn` parameter (`merge_sort_by_key`), `out.extend(left[i:])`, slice copying `items[:]`.
2. **New concept(s):** Insertion Sort sorted-prefix invariant ($O(n)$ best vs $O(n^2)$ worst), recursive Merge Sort + $O(n)$ auxiliary memory, stability (`<=` vs `<`), Timsort hybrid.
3. **New math:** $O(n \log n)$ recursion-tree levels, worst-case $n(n-1)/2$ shifts.
4. **New engineering domain:** CAN-bus nearly-sorted telemetry vs scrambled welding batch.
5. **>2 new simultaneously?** **Yes** — iterative Insertion Sort + recursive Merge Sort + stability + Midterm Exam boundary + Milestone 2 Start (well-scoped to just 2 sorts).
6. **Minimum task visibility:** **Poor (pre-edit)** — fixed via top Minimum Route separating CORE (`insertion_sort`, `merge`, `merge_sort`, op-count) from PRACTICE/CHALLENGE (`merge_sort_by_key`, `hybrid_merge_sort`) + link to `exam-prep/midterm.html`.
7. **Worked example before coding?** **Yes** — Ex 7.1 (Insertion Sort) and Ex 7.2 (`merge()`).
8. **Simple exercise before full impl?** **Good** — Insertion Sort precedes Merge Sort; **If You Are Stuck** points to `dsa-w07-prac-trace-insertion` (10m) and Algorithm Arena Sorting Arena.
9. **PyQuest untaught prerequisites?** **None** — `dsa-w07-chk` strictly tests CORE.
10. **Missing-week recovery:** Added **If You Are Stuck** link to W05 recursion base cases + Sorting Arena visualizer.

---

### DSA Week 08 — Hash Tables: Chaining & Linear Probing (`spring/dsa/w8/index.html`)
**Load Rating: OVERLOADED** *(Post-edit: MODERATE–HIGH LOAD)*

1. **New Python syntax:** `ord(ch)`, unique sentinel `_DELETED = object()` with `is`/`is not`, `__contains__(self, key)`.
2. **New concept(s):** Polynomial hashing, collisions, separate chaining, **open addressing / linear probing, primary clustering, `_DELETED` tombstones, active $\alpha$ vs effective occupancy $\alpha_{\text{eff}}$, automatic doubling rehash**.
3. **New math:** `(h * 31 + ord(ch)) % capacity`, $\alpha = n/m$, $\alpha_{\text{eff}} = (n + t)/m$.
4. **New engineering domain:** 64-sensor calibration table hot-swap — **plus Milestone 2 Due**.
5. **>2 new simultaneously?** **YES — Severely Overloaded (5+ interlocking mechanisms in 1h lecture + Milestone 2 Due).**
6. **Minimum task visibility:** **Poor (pre-edit)** — Lab 8.1 and Lab 8.2 bundled chaining, linear probing, tombstones, and rehashing with zero tier labels.
7. **Worked example before coding?** **Inverted (pre-edit)** — Ex 8.1 jumped straight to linear probing + tombstones with no hand-traced chaining bucket example first.
8. **Simple exercise before full impl?** **Good in PyQuest** (`stable_hash` → `ChainingHashTable`), undermined by probing/tombstones in CORE.
9. **PyQuest alignment fix (0 IDs renamed):** Moved `dsa-w08-trace-tombstone` (`CORE → PRACTICE`), `dsa-w08-prac-trace-fix-tombstone` (`PRACTICE → CHALLENGE`), and `dsa-w08-prac-concept-loadfactor` (`PRACTICE → CHALLENGE`) — leaving CORE strictly at 3 items / 40m (hash idea, chaining, expected fast lookup).
10. **Missing-week recovery:** Added 3-stage HTML badges (Stage 1 CORE Chaining, Stage 2 PRACTICE Linear Probing, Stage 3 CHALLENGE Tombstones & Rehashing) + chaining worked trace + **If You Are Stuck** box.

---

### DSA Week 09 — Heap & Priority Queue (`spring/dsa/w9/index.html`)
**Load Rating: HIGH LOAD** *(Post-edit: MODERATE–HIGH LOAD)*

1. **New Python syntax:** `import heapq`, `heappush`, `heappop`, `heapify`, `nsmallest`/`nlargest`, 3-tuple tie-breaking `(priority, seq, job_id)`.
2. **New concept(s):** First binary-tree vocabulary (root, parent, child, leaf, complete tree, height), flat-array tree storage, Priority Queue ADT, heap-order invariant, sift-up/sift-down, bottom-up $O(n)$ `heapify`.
3. **New math:** 0-indexed formulas `(i-1)//2`, `2*i+1`, `2*i+2`, leaves at $i \ge n//2$, height $\lfloor \log_2 n \rfloor$.
4. **New engineering domain:** Robotic welding cell priority scheduler + Milestone 3 Start.
5. **>2 new simultaneously?** **Yes**, well-cushioned by Section 1.1 Complete Binary Tree Mini-Primer and PyQuest's staging (CORE = indices + `MinHeap` + trace + measure; PRACTICE = `WeldingTaskScheduler`; CHALLENGE = `heapify_list`).
6. **Minimum task visibility:** **Poor (pre-edit)** — fixed via top Minimum Route and badging `WeldingTaskScheduler` `[PRACTICE]` and `heapify_list` `[CHALLENGE]`.
7. **Worked example before coding?** **Yes** — Ex 9.1 (`push`/`pop`) and Ex 9.2 (`heapify_list` `[CHALLENGE]`).
8. **Simple exercise before full impl?** **Yes** (`dsa-w09-predict-heap-indices` precedes `MinHeap`).
9. **PyQuest untaught prerequisites?** **None** — `dsa-w09-chk` strictly tests CORE.
10. **Missing-week recovery:** Added **If You Are Stuck** pointer to Section 1.1 tree-to-list diagram + `#trace-it` MinHeap swaps.

---

### DSA Week 10 — Trees & Traversals (`spring/dsa/w10/index.html`)
**Load Rating: HIGH LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** `TreeNode(value, left=None, right=None)`, inner recursive closure `_walk(node)`.
2. **New concept(s):** Pointer-linked uneven binary trees, edge-based height (`None -> -1`, leaf `-> 0`), four traversals (`preorder`, `inorder`, `postorder`, `level_order`), DFS $O(h)$ vs BFS $O(w)$ space, CNC expression trees (`eval_expr`).
3. **New math:** $n - 1$ edges, $h + 1 \le n \le 2^{h+1} - 1$.
4. **New engineering domain:** Mobile manipulator power hierarchy + CNC expression AST.
5. **>2 new simultaneously?** **Yes (3 axes)** — pointer-linked 2-child recursion + `-1` empty height + 4 traversals + `eval_expr`.
6. **Minimum task visibility:** **Poor (pre-edit)** — all 4 traversals + `eval_expr` presented at equal core weight.
7. **Worked example before coding?** **Yes** — Ex 10.1 (traversals) and Ex 10.2 (`tree_height`).
8. **Simple exercise before full impl?** **Good** (`TreeNode`, `count_nodes`, `tree_height` precede traversals).
9. **PyQuest alignment fix (0 IDs renamed):** Moved `dsa-w10-trace-traversals` (post-order shutdown) `CORE → PRACTICE`, promoted `dsa-w10-prac-traversal-uses` (different traversal orders answer different questions) `PRACTICE → CORE`, and moved `dsa-w10-prac-eval-expr` `PRACTICE → CHALLENGE`. Emphasized preorder, inorder (W11 bridge), and level-order in CORE.
10. **Missing-week recovery:** Added **If You Are Stuck** link to W03 `Node`, W04 `deque`, and W05 base cases.

---

### DSA Week 11 — Binary Search Trees (`spring/dsa/w11/index.html`)
**Load Rating: OVERLOADED** *(Post-edit: MODERATE–HIGH LOAD)*

1. **New Python syntax:** Recursive `_del(node, target)` returning `(new_root, removed_bool)`, `float("-inf")`/`float("inf")`, iterative DFS stack height helper.
2. **New concept(s):** Global BST ordering invariant, `insert`/`contains`/`min_value`/`inorder`/`height`, **full 3-case 2-child `delete` via in-order successor**, $O(h)$ balanced vs skewed chain cliff, `bst_from_sorted`, pruned `range_query`.
3. **New math:** Balanced height $\lfloor \log_2 n \rfloor$ vs skewed height $n - 1$, triangular sum $n(n+1)/2$.
4. **New engineering domain:** PLC calibration voltage setpoint monitor — **plus Milestone 3 Due**.
5. **>2 new simultaneously?** **YES — Severely Overloaded:** `dsa-w11-build-bst-delete` was the **only `diff: 3` item in CORE across all 14 weeks of DSA**, stacked onto Milestone 3 due week!
6. **Minimum task visibility:** **Poor (pre-edit)** — hero, outcomes, Section 1.2, Ex 11.1, and Lab 11.1 centered on 3-case delete.
7. **Worked example before coding?** **Inverted (pre-edit)** — Ex 11.1 led with 2-child root deletion before basic insert/search/shape trace; reordered so insert/search/shape leads as `[CORE]` and 2-child delete is `[CHALLENGE]`.
8. **Simple exercise before full impl?** **No for deletion (pre-edit)** — fixed by splitting 0/1-child deletion (`[PRACTICE]`) from 2-child successor deletion (`[CHALLENGE]`).
9. **PyQuest alignment fix (0 IDs renamed):** Moved `dsa-w11-build-bst-delete` (`CORE → CHALLENGE`) and `dsa-w11-prac-delete-root` (`PRACTICE → CHALLENGE`), leaving a crisp 3-item / 35m CORE (`build-bst-core`, `trace-bst-skew`, `measure-bst-order`). None of the 3 checkpoint coding variants require 3-case delete!
10. **Missing-week recovery:** Added **If You Are Stuck** link to W06 binary search + W10 `TreeNode`/`inorder` + Algorithm Arena BST Sandbox.

---

### DSA Week 12 — Graphs: Representations, BFS & DFS (`spring/dsa/w12/index.html`)
**Load Rating: OVERLOADED** *(Post-edit: MODERATE–HIGH LOAD)*

1. **New Python syntax:** Adjacency dict-of-lists `self.adj = {}`, 2D list-comprehension matrix, `directed=False`.
2. **New concept(s):** General graphs $G=(V, E)$, adjacency list vs matrix, BFS (FIFO `deque` + mark-on-enqueue vs `bfs_visited_late`), DFS, **connected components**, plus cycle detection & bipartite 2-colorability.
3. **New math:** Dual-variable $O(V + E)$ vs $O(V^2)$, handshaking sum $\sum \deg(v) = 2E$.
4. **New engineering domain:** Factory floor sensor/relay Ethernet mesh — **plus Milestone 4 Start**.
5. **>2 new simultaneously?** **YES — Overloaded (4+ leaps in CORE):** two representations + $O(V+E)$ vs $O(V^2)$ + BFS + DFS + connected components all packed into CORE.
6. **Minimum task visibility:** **Poor (pre-edit)** — `connected_components` sat in CORE and cycle/bipartite exercises lacked upfront CHALLENGE guardrails.
7. **Worked example before coding?** **Yes** — Ex 12.1 (BFS vs DFS) and Ex 12.2 (`bfs_visited_late`).
8. **Simple exercise before full impl?** **Inverted in PyQuest (pre-edit)** — `dsa-w12-prac-bfs-vs-dfs-order` (10m intuition check) sat in PRACTICE while CORE forced coding `dfs` + `connected_components` immediately after `bfs`.
9. **PyQuest alignment fix (0 IDs renamed):** Swapped `dsa-w12-build-dfs-components` (`CORE → PRACTICE`) with `dsa-w12-prac-bfs-vs-dfs-order` (`PRACTICE → CORE`) and updated `prerequisites` on `prac-bfs-vs-dfs-order` and `measure-adj-list-vs-matrix` to `["dsa-w12-build-graph-bfs"]`.
10. **Missing-week recovery:** Added **If You Are Stuck** path: live `#graph-quest` → W01 `set` + W04 `deque` → `Graph` + `bfs` before `connected_components`.

---

### DSA Week 13 — Grid Paths for a Robot (`spring/dsa/w13/index.html`)
**Load Rating: MODERATE LOAD** *(Post-edit: MODERATE LOAD)*

1. **New Python syntax:** `DIRS = [(-1,0),(1,0),(0,-1),(0,1)]`, `(r, c)` tuple keys in `parent` dict, explicit `0 <= r < rows` bounds check.
2. **New concept(s):** 2D occupancy grid as implicit graph, BFS wavefront + `parent` path reconstruction, multi-source BFS (`[CHALLENGE]`), strict unweighted DSA vs weighted Year 3 AA boundary.
3. **New math:** Grid area $O(R \cdot C)$, Manhattan distance.
4. **New engineering domain:** Warehouse AGV obstacle avoidance & charging dock distance map (high motivation; Milestone 4 Due).
5. **>2 new simultaneously?** **No** — reuses W12 BFS + W04 `deque` + W08 `dict` + CP1 2D lists; PyQuest CORE is a clean 45m sequence.
6. **Minimum task visibility:** **Fair-to-Poor (pre-edit)** — fixed via top Minimum Route and badging Section 1.3 Multi-Source BFS as `[CHALLENGE / EXTENSION]`.
7. **Worked example before coding?** **Yes** — Ex 13.1 (4×5 wavefront) and Ex 13.2 (blocked doorway).
8. **Simple exercise before full impl?** **Yes** (`free_neighbors` precedes `shortest_path`).
9. **PyQuest untaught prerequisites?** **None** — `dsa-w13-chk` strictly matches W13.
10. **Missing-week recovery:** Added **If You Are Stuck** link to W12 mark-on-enqueue + Live `#graph-quest` Robot Grid tab.

---

### DSA Week 14 — Capstone Project & Synthesis (`spring/dsa/w14/index.html`)
**Load Rating: LOW LOAD** *(Post-edit: LOW LOAD)*

1. **New Python syntax:** None (reuses `dict`, `bisect`, `heapq`, named key helpers).
2. **New concept(s):** Combining complementary indexes (`FastLogIndexer`), lazy `_dirty` re-sort guard, 8-Question Engineering Justification Rubric, upfront-build vs query-cost honesty.
3. **New math:** Mixed-workload break-even arithmetic (reused from W01/W06).
4. **New engineering domain:** Shop-floor overcurrent PLC replay + student's own capstone.
5. **>2 new simultaneously?** **No** — intentionally light 35m CORE for Milestone 5 & ~2 h live presentations.
6. **Minimum task visibility:** **Fair (pre-edit)** — hero chip previously summed to `3h 35m`; fixed to fit cleanly within 3 hours (`~25m wrap-up · 35m PyQuest CORE · 2h live presentations`).
7. **Worked example before coding?** **Yes** — Ex 14.1 (break-even) and Ex 14.2 (8-question justification).
8. **Simple exercise before full impl?** **Yes** (`concept-ds-selection` precedes `FastLogIndexer`).
9. **PyQuest / Self-Check alignment bug:** PyQuest CORE/CHECKPOINT were clean, but **`w14/index.html` Self-Check Q2** previously asked students to pick `RingBuffer + monotonic deque` (leaking a CHALLENGE-only structure into the main self-check); replaced with a CORE multi-structure question.
10. **Missing-week recovery:** Added **If You Are Stuck Before Final Presentations** box linking to the 14-week selection table, `exam-prep/final.html`, and `projects/#justification`.

---

## 5. Post-Simplification Summary & Cross-Course Coherence

After executing the targeted simplifications across CP2, DSA, and both 12-project suites:
- **Zero `OVERLOADED` weeks remain across all 28 weeks** (CP2 W06 & W11 and DSA W02, W05, W08, W11, W12 are all cleanly staged into `CORE` / `PRACTICE` / `CHALLENGE`).
- **Every single week page (28/28)** opens with an explicit, scannable **Minimum Route — Do This First** box and an **If You Are Stuck** prerequisite recovery box using shared CSS styling (`.min-route-box`, `.stuck-box`, `.tier-tag`).
- **Clean CP1 → CP2 → DSA → Year 3 AA progression:**
  - **CP1:** Loops, lists, dicts, basic functions, intro files/NumPy/plots.
  - **CP2:** Clean, readable, testable modular Python pipelines (simple docstrings, focused helper functions, CSV/JSON schemas, pure data cleaning without mandatory heavy stats, visual NumPy, clear engineering Matplotlib figures, `assert` testing, **empirical `perf_counter()` timing only**, clean `.py` modules, and a Guided Synthesis Case Study supporting each student's single assigned Semester Project).
  - **DSA:** First-ever OOP (with explicit CP2-pure → DSA-stateful bridge), `set`, Big-O & operation-counted growth analysis, linked lists, stacks/queues/ring buffers, core recursion, binary search, Insertion & Merge Sort, chaining hash tables, heaps, binary trees/BSTs, graphs/BFS/DFS, and unweighted robot grid paths (leaving weighted shortest paths, balanced trees, DP, and NP-completeness cleanly for Year 3 AA).
- **100% Backward Compatibility:** Zero existing PyQuest item IDs renamed across CP2 W1–W4 and DSA W1–W14; full CP2 PyQuest W5–W14 added with frozen IDs matching the W1–W4 schema; zero `fall/` files modified.
