# CP2 Semester Projects — Difficulty, Fairness & Starter Code Audit

**Course:** Computer Programming II (CP2) — First-Year Mechatronics Engineering (Spring, 14 weeks, 5 h/week)  
**Scope:** All 12 randomly assigned CP2 semester projects (`spring/cp2/projects/*.html`, `spring/cp2/projects/index.html`, and `pyquest/packs/cp2/projects-catalog.js`), cross-checked against CP2 lecture & Colab notebook coverage (`spring/cp2/w1/`–`w14/`, `spring/cp2/notebooks/Week_01.ipynb`–`Week_14.ipynb`) and platform validation contracts (`tools/platform-tests/curriculum-validator.mjs`, `security-scan.mjs`, `generate-project-variants.mjs`, and `pyquest/engine/project-lab.js`).  
**Public-Repo Policy:** Audit and pedagogical normalization plan only — zero solutions, zero answer keys, zero variant expectations.

---

## Executive Summary

Because CP2 assigns semester projects by **random draw (1 of 12)** and ties **30% of the project grade to weekly PyQuest steps, 30% to random in-class live demos, and 40% (mandatory pass gate) to the midterm and Week 14 live presentations on unseen datasets**, large hidden differences in mathematical, domain, or parsing difficulty directly create grading unfairness.

Our empirical audit of all 12 projects found **four structural fairness issues**:

1. **Severe 2.07× Difficulty Spread Across Randomly Drawn Projects:** On a 7-dimension, 35-point rubric calibrated for first-year non-CS Mechatronics students, current projects range from **14 / 35** (Project 01: *Motor Current Anomaly Reporter*, mean 2.00) to **29 / 35** (Project 11: *PID Tuning Comparison*, mean 4.14) and **28 / 35** (Project 08: *IMU Vibration Report*, mean 4.00), with Project 03 (*CNC G-Code Statistics and Toolpath Plotter*) also disproportionately heavy at **24 / 35** (mean 3.43).
2. **Untaught Domain & NumPy Requirements in Outlier Projects:** Cross-scanning all 14 CP2 HTML lessons and 14 Colab notebooks confirms that `np.fft.rfft`, `np.fft.rfftfreq`, `np.hanning`, `np.linalg.norm`, `np.hypot`, trapezoidal integration, RMSE, `ax.set_aspect("equal")`, `argparse`, and topological sorting are **never taught in CP2 Colab notebooks** (and most never appear in CP2 HTML lessons at all). Yet randomly chosen students must master single-sided FFT spectra (Project 08), multi-metric PID step-response control theory (Project 11), or stateful multi-comment G-code parsing (Project 03).
3. **Intimidating Untaught Type Annotations & CLI Scope in All 12 Starter Skeletons:** Every single CP2 starter file opens with `from pathlib import Path` and `from typing import Any` (neither taught in CP1 or CP2) and embeds **53–67 type-annotation tokens** per file—including nested generics (`tuple[list[dict[str, Any]], dict[str, int]]`, `tuple[dict[str, np.ndarray], dict[str, int]]`) and Python 3.10+ union syntax (`dict[str, float | None]`)—plus untaught `argparse` CLI TODOs even though CP2 explicitly uses a `CONFIG` dictionary cell instead of a CLI. None of these annotations are required by Python runtime or PyQuest grading.
4. **Spec-vs-Grader Ambiguities & Week 3 (`w03_plan`) Misalignment:** Several project pages omit exact formulas or diverge subtly from PyQuest grading conventions (most critically: IMU severity `"NORMAL"` on HTML vs `"OK"` in PyQuest, PID steady-state error & composite score formulas, missing encoder kinematics formula in Line-Follower, unspecified FIFO call pairing in Elevator Log, and a literal `&approx;` HTML entity in `projects-catalog.js`). Systemically, all 12 projects require cycle detection and lexicographic topological sort (`has_cycle`, `topo_order`) in Week 3 (`w03_plan`) before students even study dictionaries in Week 4, and omit exact metric definitions for `w09_tests.boundary_metric` and `w10_modules.primary_metric`.

Applying the concrete normalization plan in Sections 3 and 4 compresses the **required graded core** of all 12 projects into a fair **13–18 / 35** band while keeping **100% backward compatibility** with existing PyQuest Project Lab contracts, `def run_step(dataset):`, `PQ_CP2_PROJECTS` schema checks, and Supabase variant keys.

---

## 1. Seven-Dimension Audit of All 12 CP2 Projects

### 1.1 Scoring Rubric (1–5 Scale, First-Year Non-CS Mechatronics Baseline)

Students enter CP2 with CP1 fundamentals (variables, loops, lists, simple functions, basic dicts, basic `try/except`) and learn CP2 core skills across Weeks 1–14 (refactoring, pure functions, decomposition, dicts/counting/lookups, CSV/JSON reading & schema validation, data cleaning & min-max scaling, basic 1D/2D NumPy arithmetic/masks/aggregations, standard 2-panel Matplotlib plots, `assert` tests, `time.perf_counter()` timing, and basic `.py` module organization). They have **not yet taken** Signals & Systems, Control Theory, Mechanical Vibrations, AC Power Systems, Psychrometrics, CNC Manufacturing, or Data Structures & Algorithms.

| Score | Python Difficulty | Math Difficulty | Engineering Domain | Dataset Complexity | NumPy Difficulty | Plotting Difficulty | Debugging Difficulty |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | Basic CP1 loops/if/lists | Arithmetic, counts, ratios, mean/min/max | Everyday physical intuition | Simple flat CSV (4–6 cols) | Basic 1D array, arithmetic, `mean`/`max` | Single basic line/bar plot | Obvious failures; row-local math |
| **2** | Standard CP2 CSV/JSON + dict grouping/counting | Simple stats or 2D/3D Euclidean distance | Familiar Year-1 lab hardware | Flat CSV (6–8 cols) with standard corrupt rows | CP2 W7 masks, `sum`/`mean`/`sqrt`/`exp`/`percentile` | Standard 2-panel subplots + labels/grid/legend | Standard threshold/casting/case edge cases |
| **3** | Stateful per-entity tracking or nested JSON checks | Nonlinear formulas (Tetens, RMSE), trapezoidal sum, z-score/IQR | Multi-step lab engineering (encoders, AC PF, VPD) | Wide CSV (8–11 cols) with relational rules OR 2-level JSON | `np.diff`, slicing/edge masks, `np.nan` handling, `np.hypot`, vectorized trapezoid | Shaded bands (`axhspan`/`axvspan`), multi-series markers, `set_aspect("equal")` | Silent bugs (state filter, `NaN`, `bool` as `int`, unit `/3600`, last-valid GPS) |
| **4** | Custom non-CSV text lexer & modal state machine | Multi-metric control response (rise/overshoot/settling/IAE/weighted score) | Upper-division domain (CNC G-code dialect; Li-ion electrochemistry) | Unstructured G-code text OR 3-level nested parallel-array JSON | Multi-condition index searches (last-exit settling), variable-`dt` integration | Equal-aspect dashed/solid 2D toolpath; multi-run overlay + grouped comparison bars | Stateful parser drift, EOF-open intervals, FIFO vs LIFO pairing |
| **5** | Advanced language machinery *(none in core logic)* | Frequency-domain DSP (Fourier transform, Nyquist bins, crest factor, windowing) | Junior/senior specialty (PID Control Systems; Vibrations/FFT DSP) | Multi-file binary/relational *(none)* | Untaught `np.fft.rfft`/`rfftfreq`, complex magnitude, DC-bin exclusion, `np.hanning` | Interactive/3D *(none)* | Compounding DSP/control traps + spec-vs-grader mismatches |

> **Baseline Starter-Code Overhead Note:** In addition to the logic scores below, **every single project (12/12)** currently carries an artificial syntax-intimidation barrier of **53–67 type-annotation tokens** (`Path`, `Any`, nested generics, `float | None`) and untaught `argparse` CLI references. That universal overhead is tracked separately in Section 2.4 and eliminated in Section 4.

### 1.2 Complete 12-Project Audit Table

| # | Project (`slug`) | Input | Python | Math | Domain | Dataset | NumPy | Plotting | Debug | Total (/35) | Mean | Fairness Tier | Key Concrete Rationale |
| :-: | :--- | :---: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :--- | :--- |
| **01** | **Motor Current Anomaly Reporter** (`motor-current`) | CSV | 2 | 2 | 2 | 2 | 2 | 2 | 2 | **14** | 2.00 | **Balanced (Baseline)** | Flat 7-col CSV; `P = V*I`, `mean`, `p95`, simple overload/stall/temp/sag thresholds. Only non-core extras are HTML-mentioned z-score (ungraded) and CLI flags. |
| **02** | **3D Printer Temp & Layer-Time** (`printer-3d`) | CSV | 2 | 3 | 2 | 3 | 2 | 3 | 3 | **18** | 2.57 | **Moderate** | 8-col CSV with 4 firmware states (`HEATUP`/`PRINT`/`PAUSE`/`COOLDOWN`). RMSE formula & pause-interval duration need explicit definitions; HTML mentions IQR slow-layer detection (ungraded; CP2 W6 moves IQR out of core). |
| **03** | **CNC G-Code Stats & Toolpath Plotter** (`cnc-gcode`) | G-Code text | 4 | 2 | 4 | 4 | 2 | 4 | 4 | **24** | 3.43 | **Disproportionately Heavy** | Only non-CSV/JSON project: custom text parser with `;...` AND `(...)` comments, letter+float lexing, modal `G0`/`G1`/`X`/`Y`/`Z`/`F` state machine, setup/aux/unsupported codes, equal-aspect rapid/cut 2D plot, `np.linalg.norm` mention. |
| **04** | **Line-Follower Robot Run Analyzer** (`line-follower`) | CSV | 2 | 3 | 3 | 3 | 3 | 3 | 3 | **20** | 2.86 | **Elevated** | Widest CSV (11 cols, 5 IR channels + 2 encoders). Weighted centroid with `NaN` line-loss frames (valid, not corrupt!). Wheel kinematics formula `2*pi*r*delta_ticks/(ticks_per_rev*dt)` is asked in demos but **never stated** on the page. |
| **05** | **Battery Discharge Test Report** (`battery-discharge`) | JSON | 2 | 3 | 4 | 3 | 3 | 3 | 3 | **21** | 3.00 | **Elevated** | Nested JSON (`pack_id`, `rated_ah`, `cutoff_v`, `samples[]`). Requires numerical trapezoidal integration for `Ah` and `Wh` (with `/3600` unit conversion and inclusive `cutoff_v` slicing), DC internal resistance `R_int`, `SoH %`, and 3-condition `PASS`/`REPLACE` policy. |
| **06** | **Conveyor Throughput & Jam Detector** (`conveyor-jam`) | CSV | 3 | 2 | 2 | 2 | 3 | 3 | 4 | **19** | 2.71 | **Moderate (Edge-Case Heavy)** | Clean 6-col CSV, but stateful multi-zone `0 -> 1` rising-edge counting (`prev=0` convention unstated), continuous jam-interval run tracking with EOF closure, endpoint-minus-start duration convention, and shaded rolling-throughput plot. |
| **07** | **Greenhouse Controller Log Analyzer** (`greenhouse-log`) | JSON | 2 | 3 | 3 | 3 | 2 | 3 | 3 | **19** | 2.71 | **Moderate** | 2-level JSON (`bay`, `setpoints`, `records[]`). Agronomic jargon (VPD, PAR, hysteresis chattering) and Tetens exponential formula (present in starter docstring, should be explained in Section 01); Python `isinstance(True, int)` trap on binary relays. |
| **08** | **IMU Vibration Report** (`imu-vibration`) | CSV | 2 | 5 | 5 | 2 | 5 | 4 | 5 | **28** | 4.00 | **Severely Heavy (Outlier)** | Requires junior-level DSP/Vibrations: DC gravity removal, RMS, crest factor, median-`dt` `fs` estimation, untaught `np.fft.rfft`/`rfftfreq`, DC-bin skip `[1:]` + index offset `+1`, plus Hann window & top-3 peaks in HTML. **Critical bug:** HTML says `"NORMAL"`, PyQuest grades `"OK"`; HTML implies resultant RMS, PyQuest grades `rms_ax`. |
| **09** | **Energy Meter Summary** (`energy-meter`) | CSV | 2 | 2 | 3 | 2 | 2 | 2 | 2 | **15** | 2.14 | **Balanced (Baseline)** | Clean 7-col CSV with `(timestamp, machine_id)` set deduplication, `P = V*I*pf/1000`, `E = P*(dt/60)`, tariff lookup dict, idle-load PF guard. Minor ambiguity: HTML discusses summed workshop demand while PyQuest `max_demand_kw` grades peak single-interval kW. |
| **10** | **Drone Flight Log Summarizer** (`drone-flight`) | CSV | 2 | 2 | 2 | 3 | 3 | 3 | 3 | **18** | 2.57 | **Moderate** | 8-col CSV; stateful GPS teleport glitch filter must compare against last *valid* point (silent bug if compared to raw previous row). Uses `np.diff`, `np.hypot` (untaught), 2D/3D path distances, equal-aspect XY track, and per-condition safety alert counting. |
| **11** | **PID Tuning Comparison** (`pid-tuning`) | JSON | 3 | 4 | 5 | 4 | 4 | 4 | 5 | **29** | 4.14 | **Severely Heavy (Outlier)** | 3-level nested parallel-array JSON (`runs[].{kp,ki,kd,t_s,y,u_pct}`). Requires junior-level Control Systems: rise time, % overshoot, last-exit settling time within `±2%` band, trapezoidal IAE, steady-state error, saturation %, weighted multi-objective ranking, and `None`-safe sorting. **Spec gaps:** composite score formula omitted; steady-state error wording diverges from grader (`|mean(tail)-sp|` vs MAE). |
| **12** | **Elevator Event Log Analyzer** (`elevator-log`) | CSV | 3 | 2 | 1 | 2 | 2 | 2 | 4 | **16** | 2.29 | **Baseline–Moderate (State Trap)** | Very intuitive domain and simple math (`mean`, `p95`, counts), but `pair_call_wait_times` requires a per-floor **FIFO queue** (`dict[int, list[float]]` with `.pop(0)`)—convention not explicitly specified in HTML—plus per-car floor travel tracking and ungraded door-dwell wording. |

### 1.3 Empirical Verification of Untaught Tools Across CP2 Lectures & Notebooks

Scanning all 14 CP2 HTML lessons (`spring/cp2/w1/`–`w14/`) and all 14 Colab notebooks (`spring/cp2/notebooks/Week_01.ipynb`–`Week_14.ipynb`) confirms a major gap between what CP2 teaches and what the project specs currently assume:

| Tool / Concept Used in CP2 Projects | In CP2 HTML Lessons? | In CP2 Colab Notebooks? | Projects Affected |
| :--- | :--- | :--- | :--- |
| `from pathlib import Path` | Only W11, W14 (briefly) | **Never** | **All 12 / 12** starter skeletons |
| `from typing import Any` / nested generics | Brief mention W3/W11/W14 | **Never** | **All 12 / 12** starter skeletons |
| `argparse` / CLI flags (`--overload-a`, etc.) | **Never** (`content.md` uses `CONFIG` instead of CLI) | **Never** | **All 12 / 12** HTML specs & starter `if __name__` |
| Cycle detection / Kahn's topological sort (`w03_plan`) | **Never** (taught in DSA W12!) | **Never** | **All 12 / 12** PyQuest `w03_plan` steps |
| `np.fft.rfft`, `np.fft.rfftfreq`, `np.hanning` | **Never** | **Never** | Project 08 (`imu-vibration`) |
| `np.linalg.norm` | **Never** | **Never** | Project 03 (`cnc-gcode`) |
| `np.hypot` | **Never** | **Never** | Project 10 (`drone-flight`) |
| Trapezoidal integration (`0.5*(y0+y1)*dt`) | **Never** | **Never** | Project 05 (`battery-discharge`), Project 11 (`pid-tuning`) |
| RMSE (`sqrt(mean((a - b)**2))`) | **Never** | **Never** | Project 02 (`printer-3d`), Project 04 (`line-follower`) |
| `ax.set_aspect("equal")` | **Never** | **Never** | Project 03 (`cnc-gcode`), Project 10 (`drone-flight`) |
| `axvspan` / `axhspan` shaded bands | **Never** | **Never** | Projects 02, 06, 07, 11 |
| `np.diff` | Brief mention W7 | **Never** | Projects 04, 06, 07, 08, 10 |
| `np.nanmean` / `np.nan` masking | W7 | **Never** | Project 04 (`line-follower`) |
| IQR / z-score outlier rules *(moving out of W6 CORE)* | W6 (being softened to extension) | W06, W12 | Project 01 (z-score), Project 02 (IQR) |

---

## 2. Random-Assignment Fairness Analysis

### 2.1 Quantitative Difficulty Spread

- **Baseline Cluster (14–16 / 35):** Projects **01 Motor Current (14)**, **09 Energy Meter (15)**, and **12 Elevator Log (16)**. All three use clean 7-column CSVs, standard CP2 NumPy arithmetic/percentiles, and simple 2-panel charts.
- **Moderate Cluster (18–19 / 35):** Projects **02 3D Printer (18)**, **10 Drone Flight (18)**, **06 Conveyor Jam (19)**, and **07 Greenhouse Log (19)**. Well aligned with CP2 once missing formulas, edge-case conventions, and ungraded extras (IQR, rolling window) are clarified.
- **Elevated Cluster (20–21 / 35):** Projects **04 Line-Follower (20)** and **05 Battery Discharge (21)**. Fair once the missing encoder kinematics formula, `NaN`-safe centroid recipe, and explicit trapezoidal integration + `R_int` formulas are documented directly on the page.
- **Disproportionately / Severely Heavy Outliers (24–29 / 35):**
  1. **Project 11 — PID Tuning Comparison (29 / 35, +107% above baseline):** Combines the deepest nested JSON schema (parallel arrays per run), 6 upper-division Control Systems metrics, subtle last-exit settling-time logic, trapezoidal integration, composite weighted scoring, and `None`-safe ranking—all with missing formulas and a steady-state error wording mismatch.
  2. **Project 08 — IMU Vibration Report (28 / 35, +100% above baseline):** The only project requiring Fourier analysis (`np.fft.rfft`/`rfftfreq`), sampling-rate estimation from median `dt`, DC offset removal, crest factor, Hann windowing, and top-3 peak finding, compounded by a hard spec-vs-grader string mismatch (`"NORMAL"` vs `"OK"`).
  3. **Project 03 — CNC G-Code Statistics and Toolpath Plotter (24 / 35, +71% above baseline):** The only project that bypasses `csv.DictReader` and `json.load` completely—requiring a stateful custom text lexer with dual comment syntaxes, token validation, modal coordinate/feed/G-mode state propagation, and equal-aspect rapid/cut 2D geometry plotting.

### 2.2 High-Impact Spec-vs-Grader Mismatches & Ambiguities

Left uncorrected, these hidden traps punish students who read the public HTML specification faithfully and pass all local tests, only to fail PyQuest auto-grading:

| Project | Public HTML / Catalog Spec Wording | Actual PyQuest Grader Contract | Fairness / Debugging Impact |
| :--- | :--- | :--- | :--- |
| **08 IMU Vibration** | `imu-vibration.html` L82 lists severity classes `NORMAL`, `WARNING`, `ALERT` and mentions resultant vibration RMS. | `w07_numpy_plot` / `w12_extend` grade `'OK'`, `'WARNING'`, `'ALERT'` based strictly on DC-removed **X-axis** `rms_ax_mps2` (`>= alert_rms_mps2`, `>= warning_rms_mps2`). | **Guaranteed auto-grader failure** if a student follows the HTML page (`"NORMAL"`). |
| **08 IMU Vibration** | `projects-catalog.js` L3700 contains raw HTML entities `rms &approx; A / sqrt(2) , crest_factor &approx; sqrt(2)`. | Rendered literally as `&approx;` in PyQuest Project Lab text UI. | Broken UI readability in PyQuest. |
| **11 PID Tuning** | `pid-tuning.html` L82 defines steady-state error as *"mean absolute error over final 10% of samples"* and omits the weighted ranking score formula; L234 says unsettled `settling_time_s = None`. | Grader computes `abs(mean(y[-tail_n:]) - setpoint)` with `tail_n = max(1, ceil(len(y) * steady_tail_frac))`, defaults settling time to `t[-1]` if unsettled, and ranks by `w_s*settling + w_o*overshoot + w_i*iae + w_e*steady_err` (lower is better). | Students cannot reproduce `best_score` without the exact formula and tail definition. |
| **04 Line-Follower** | `line-follower.html` asks about encoder-to-velocity math in demo Q3 (L369) but never prints the wheel kinematics formula. | Grader uses `meters_per_tick = 2 * pi * wheel_radius_m / ticks_per_rev`, `avg_ticks = (d_left + d_right) / 2`, `speed = (avg_ticks * meters_per_tick) / (dt_ms / 1000)`. | Students must derive differential-drive kinematics from scratch. |
| **06 Conveyor Jam** | `conveyor-jam.html` L372 asks *"What happens if row 0 starts with `entry_beam == 1`? Explain your design choice"* and does not define continuous run duration endpoints. | Grader assumes `prev = 0` before index 0 (so index 0 = `1` counts as a rising edge), flags `jammed = (entry_beam == 1) or (belt_mps <= stall_speed_mps and motor_load_pct >= stall_load_pct)`, and computes `dur = last_jammed_ts - first_jammed_ts`. | Ambiguous conventions cause off-by-one counts and duration mismatches. |
| **09 Energy Meter** | `energy-meter.html` L83/L376 describes peak demand as summing all machines at the same timestamp. | `w12_extend.max_demand_kw` grades the maximum single-row interval active power `max(V * I * pf / 1000)` across clean intervals. | Students summing across machines per timestamp get wrong `max_demand_kw`. |
| **10 Drone Flight** | `drone-flight.html` does not state whether a single row with low battery + high tilt + low GPS counts as 1 alert or 3 triggers. | `safety_alert_count` increments independently for each triggered condition (`batt_v < low_batt_warn_v`, `tilt_deg > max_safe_tilt_deg`, `gps_sats < min_gps_sats`). | Off-by-N alert count on multi-fault frames. |
| **12 Elevator Log** | `elevator-log.html` L379 asks how two `CALL`s on the same floor are handled without stating the rule. | Grader uses a **per-floor FIFO queue** (each `CALL` appends to `pending[floor]`; each `ARRIVE` pops the oldest pending call `pending[floor].pop(0)`). | LIFO or single-timestamp overwrite silently breaks `mean_wait_s` and `unmatched_calls`. |

### 2.3 Cross-Cutting PyQuest UX & Pedagogical Gaps (All 12 Projects)

1. **`w03_plan` Requires Graph Cycle Detection & Lexicographic Topological Sort in Week 3:** All 12 CP2 projects use identical `CP2_PLAN_KEYS` (`stage_count`, `leaf_stages`, `orchestrator`, `has_cycle`, `topo_order`). In Week 3, students have not even covered CP2 Week 4 dictionaries, let alone directed acyclic graphs or Kahn's algorithm (DSA Week 12). Without a plain-English iterative recipe inside the `w03_plan` prompt/starter comments, Week 3 becomes an untaught DSA exam.
2. **Opaque `w09_tests.boundary_metric` and `w10_modules.primary_metric`:** Across all 12 projects, `w09_tests` asks for `"Exact computed metric on the boundary test case (4dp)"` without naming *which* case in `dataset["cases"]` or *which* metric is expected, and `w10_modules` asks for `"Primary domain metric computed on the scaled log (4dp)"` without naming *which* metric! Clarifying those two `desc` strings (keeping the exact key names intact) eliminates pure guesswork.
3. **Undocumented `dataset` Payload Keys in Step Starter Code:** Step starter stubs (`w05_clean`, `w07_numpy_plot`, `w09_tests`, `w10_modules`, `w12_extend`) pass `dataset` into `run_step(dataset)` without a 1-line comment listing `dataset`'s top-level keys (`"csv_text"`, `"gcode_text"`, `"data"`, `"config"`, `"cases"`, `"modules"`).

### 2.4 Starter Code Type-Annotation & CLI Overhead (All 12 Projects)

Every CP2 project HTML skeleton (mirrored verbatim in `projects-catalog.js` top-level `starterCode`) currently includes:
- `from pathlib import Path` (12/12) and `from typing import Any` (12/12)
- `CONFIG: dict[str, Any] = { ... }` (12/12)
- 8 fully annotated function signatures per file (`53–67` annotation tokens per project; `700` total across the 12 files), including intimidating nested generics such as `-> tuple[dict[str, np.ndarray], dict[str, int]]` (P08), `-> dict[str, dict[str, float]]` (P01, P06), and Python 3.10+ union types `dict[str, float | None]` (P02, P05, P07, P11)
- `# TODO (Week 11): Parse CLI options...` (12/12) despite `argparse` never being taught in CP2.

---

## 3. Concrete Normalization Plan for Every Project (Projects 01–12)

### 3.1 Universal Normalization Rules Applied to All 12 Projects

1. **Zero Breaking Changes to PyQuest Grading:** Preserve all 12 slugs, numbers (`1..12`), 6 `step_id`s, `def run_step(dataset):`, exact `outputKeys`/`outputSchema` key names and types, and deep-frozen `PQ_CP2_PROJECTS`.
2. **Add an "Engineering Formula & Convention Card" to Section 01 / Section 03** of every project HTML page (and concise key formula summary in `projects-catalog.js`), written in plain English so **no upper-division engineering prerequisite is assumed**.
3. **Add an Explicit `REQUIRED CORE` vs `OPTIONAL EXTENSION` Split Box** to every project page and catalog step prompt:
   - `REQUIRED CORE`: Uses **only CP2-taught skills** + the exact formula card provided on the page + all PyQuest graded `outputKeys`. Every weekly check, random demo, and final live presentation pass gate stays strictly inside `REQUIRED CORE`.
   - `OPTIONAL EXTENSION`: Advanced domain extras (Hann windowing, top-3 FFT peaks, rise time, ITAE, IQR/z-score outliers, reactive power, door dwell, CO2, dual-run comparison) and software extras (`argparse` CLI flags, extra JSON/CSV exporters). Clearly marked *"ungraded / never required to pass."*
4. **Scaffold `w03_plan` (Week 3) Without Changing Its 5 Graded Keys:** Add a 4-step plain-English **Dependency-Order Recipe** in the `w03_plan` prompt and starter comments (count incoming arrows per stage → repeatedly pick the alphabetically smallest stage with 0 incoming arrows → remove its outgoing arrows → if fewer than all stages were placed, `has_cycle = True` and `topo_order = []`). Also soften Week 3 HTML phrasing from rigid *"7 small, pure functions"* / *"zero processing logic here"* to *"focused, testable pipeline stages"* / *"a thin `run_pipeline()` orchestrator"* (keeping the 7 stage names intact for `w03_plan`).
5. **Name `boundary_metric` (`w09_tests`), `primary_metric` (`w10_modules`), and `dataset` Keys** explicitly in `projects-catalog.js` `outputKeys`/`outputSchema` descriptions and step starter comments.

### 3.2 Per-Project Formulas, Core vs Extension Split, and Contract Alignment

#### Project 01 — Motor Current Anomaly Reporter (`motor-current`)
- **Formulas & Plain-English Interpretation to Add:**
  - Electrical power: `P_w = voltage_v * current_a` (watts = how hard the drive is working electrically).
  - 95th percentile (`np.percentile(currents, 95)`): value below which 95% of clean readings fall (high-load benchmark ignoring rare extreme spikes).
  - Min-max normalization: `(x - x_min) / (x_max - x_min)`, returning `0.0` for all items when `x_max == x_min`.
  - Exact flag rules: overload `current_a > overload_a`; stall `mode == "RUN" and current_a > overload_a and rpm <= stall_rpm_max`; thermal warning `temp_c >= warn_temp_c`; voltage sag `voltage_v < voltage_sag_v`.
- **`REQUIRED CORE`:** CSV header & row validation (per-motor monotonic `timestamp_s`, valid `mode`, range bounds), min-max scaling with zero-range guard, NumPy `P = V * I`, mean/`p95`/peak power, overload/stall/thermal/voltage-sag counts, 2-panel Matplotlib plot (`I(t)` + Power vs RPM), `assert` tests, `perf_counter()` timing, `src/` modules, `CONFIG` overrides.
- **`OPTIONAL EXTENSION`:** Statistical z-score anomaly detection (`zscore_limit`), consecutive-burst multi-sample anomaly filter, JSON report export, CLI flags (`--overload-a`, `--motor`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = power `V * I` on `boundary_overload` case; `w10_modules.primary_metric` = `peak_power_w`.

#### Project 02 — 3D Printer Temperature and Layer-Time Analyzer (`printer-3d`)
- **Formulas & Plain-English Interpretation to Add:**
  - Tracking error (during `state == "PRINT"` only): `e = actual_c - target_c` (positive = too hot, negative = too cold).
  - Root Mean Square Error (RMSE): `RMSE = sqrt(mean((actual_c - target_c) ** 2))` (average size of temperature error in °C, penalizing large swings).
  - Layer duration (for each `layer >= 1` in `PRINT` rows): `duration_s = max(elapsed_s) - min(elapsed_s)` (tie-break slowest layer by smallest layer ID).
  - Thermal fault: `PRINT` row where `abs(nozzle_c - nozzle_target_c) > max_nozzle_err_c` OR `abs(bed_c - bed_target_c) > max_bed_err_c`.
  - Pause duration (`w12_extend`): sum of `clean[i + 1]["elapsed_s"] - clean[i]["elapsed_s"]` over every index `i` where `clean[i]["state"] == "PAUSE"`.
- **`REQUIRED CORE`:** CSV cleaning (thermistor rail spikes, integer `layer >= 0`, `fan_pct` in `[0, 100]`, valid `state`, non-decreasing `elapsed_s`), `PRINT`-only NumPy RMSE for nozzle and bed, per-layer duration & slowest layer, thermal fault count, pause duration, 2-panel plot (temps vs targets; layer-duration bar chart), `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** IQR slow-layer outlier rule (`slow_layer_iqr_mult`), optional chamber-temperature column, fan-jump correlation check, shaded tolerance band (`axhspan`), CLI flags (`--tolerance-c`, `--out-dir`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = nozzle tracking error magnitude on `boundary_error` case; `w10_modules.primary_metric` = `nozzle_rmse_c`.

#### Project 03 — CNC G-Code Statistics and Toolpath Plotter (`cnc-gcode`)
- **Formulas & Plain-English Interpretation to Add:**
  - Plain-English **G-Code Primer & 4-Step Line-Parsing Recipe**:
    1. Detect comment if `";"` or `"("` appears; remove `(...)` blocks first, then strip everything from `";"` onward.
    2. Split remaining text on whitespace; each word is `letter = token[0].upper()` + `number = float(token[1:])` (reject malformed numbers or `F <= 0` as parse errors; treat `G20/G21/G90/G91` as setup and `M*` as auxiliary; treat other `G` codes like `G2`/`G3` or `T` as unsupported).
    3. **Modal memory rule:** `G0` (fast non-cutting travel) or `G1` (cutting move), target coordinates `(X, Y, Z)`, and feed rate `F` stay active on subsequent lines until changed; do **not** update modal state on rejected lines!
    4. If a `G1` move runs before any `F` was set, log a warning and fall back to `CONFIG["default_feed_mm_per_min"]`.
  - 3D segment length (Euclidean distance): `dist_mm = sqrt((x2 - x1)**2 + (y2 - y1)**2 + (z2 - z1)**2)`.
  - Segment travel time (seconds): `time_s = dist_mm / (feed_mm_per_min / 60.0)` (using `rapid_mm_per_min` for `G0` and active `F` for `G1`).
  - Safety checks: envelope violation if endpoint `(x2, y2, z2)` falls outside `x_limits_mm` / `y_limits_mm` / `z_limits_mm`; low-clearance rapid (`w12_extend`) if `G0` has `start_z < safe_z_mm` or `end_z < safe_z_mm`; `z_pass_count` = count of distinct negative cutting `end_z` values (rounded to 2 dp).
- **`REQUIRED CORE`:** Guided line cleaning & token parsing using basic string splits (`split()`), modal `(X, Y, Z, F, G0/G1)` segment building, envelope & low-rapid checks, NumPy 3D distance (`np.sqrt(dx**2 + dy**2 + dz**2)`) and time totals, 2-panel XY + Z-profile plot (giving explicit 1-line `ax.set_aspect("equal")` snippet), `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** `np.linalg.norm`, per-Z-depth breakdown report table, feed-rate color-coded segments, arc interpolation (`G2`/`G3`), JSON export, CLI flags (`--rapid-rate`, `--x-max`, `--y-max`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = 3D segment length on `triangle_345` case; `w10_modules.primary_metric` = `cut_distance_mm`.

#### Project 04 — Line-Follower Robot Run Analyzer (`line-follower`)
- **Formulas & Plain-English Interpretation to Add:**
  - Weighted line-center error (centroid across 5 IR sensors `s0..s4` with weights `[-2, -1, 0, +1, +2]`):  
    If `sum(s) < min_line_sum`: mark `line_lost = True` and `pos = np.nan` (valid row, robot left the black tape!).  
    Otherwise: `pos = sum(w_i * s_i) / sum(s_i)` (`0.0` = centered, negative = line to left, positive = line to right).
  - Wheel kinematics (encoder ticks → forward speed in m/s):  
    `meters_per_tick = (2 * pi * wheel_radius_m) / ticks_per_rev`  
    `avg_ticks = ((enc_left[i] - enc_left[i-1]) + (enc_right[i] - enc_right[i-1])) / 2.0`  
    `dt_s = (time_ms[i] - time_ms[i-1]) / 1000.0`  
    `speed_mps = (avg_ticks * meters_per_tick) / dt_s`
  - Lap duration: `max(time_ms in lap) - min(time_ms in lap)` (fastest lap = smallest duration, tie-break smallest lap ID).
  - Sharp turn (`w12_extend`): on-line sample where `abs(pos) > sharp_pos_limit`.
- **`REQUIRED CORE`:** 11-column CSV cleaning (ADC `0..1023`, PWM `-255..255`, strictly increasing `time_ms`, non-decreasing encoders), line-loss detection + weighted centroid with `NaN`-safe mean (`mean_abs_pos`), encoder wheel speed formula, lap summary, 2-panel plot (tracking error + wheel speed), `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** Per-lap RMS tracking error vs mean absolute error comparison, left-right yaw-rate asymmetry metric, side-by-side multi-run comparison, CLI flags (`--wheel-radius-mm`, `--lap`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = weighted line position on `right_edge` case; `w10_modules.primary_metric` = `mean_speed_mps`.

#### Project 05 — Battery Discharge Test Report (`battery-discharge`)
- **Formulas & Plain-English Interpretation to Add:**
  - Cutoff truncation: keep clean samples from index `0` up to **and including** the first sample where `voltage_v <= cutoff_v` (or all samples if voltage never reaches `cutoff_v`).
  - Trapezoidal numerical integration (area under curve between consecutive samples `i - 1` and `i`, with `dt_s = t_s[i] - t_s[i-1]`):  
    `Ah = sum(0.5 * (I[i-1] + I[i]) * dt_s / 3600.0)` *(divide by 3600 to convert amp-seconds to amp-hours)*  
    `Wh = sum(0.5 * (V[i-1]*I[i-1] + V[i]*I[i]) * dt_s / 3600.0)`
  - State of Health: `SoH_pct = 100.0 * delivered_ah / rated_ah`.
  - DC Internal Resistance (voltage drop when load turns on): `R_int = (V_rest - V_load) / I_load` from the rest sample (`I == 0`) to the first loaded sample (`I > 0`), returning `None` if no rest sample or `I_load == 0`.
  - Qualification verdict: `"PASS"` iff `soh_pct >= min_soh_pass_pct` AND `peak_temp_c <= max_temp_warn_c` AND `r_int_ohm <= max_rint_ohm`, otherwise `"REPLACE"`.
  - Extended metrics (`w12_extend`): `avg_power_w = delivered_wh / (duration_s / 3600.0)` and `temp_rise_c_per_min = (peak_temp_c - start_temp_c) / (duration_s / 60.0)`.
- **`REQUIRED CORE`:** JSON schema & sample validation (`null`, bounds, strictly increasing `t_s`), NumPy trapezoidal `Ah`/`Wh` integration using explicit formula above, `SoH %`, `R_int`, `PASS`/`REPLACE` verdict, `avg_power_w` & `temp_rise_c_per_min`, 2-panel discharge plot, `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** Multi-cycle capacity degradation CSV export, annotated cutoff marker callout on plot, CLI flags (`--cutoff-v`, `--min-soh-pct`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = `delivered_ah` on `const_2A_1800s` case; `w10_modules.primary_metric` = `delivered_ah`.

#### Project 06 — Conveyor Throughput and Jam Detector (`conveyor-jam`)
- **Formulas & Plain-English Interpretation to Add:**
  - Rising-edge parcel counting (per zone independently): a parcel is counted each time a beam transitions `0 -> 1` (assuming initial `prev = 0` before the first sample of the zone, so a beam starting at `1` counts as 1 rising edge). In NumPy: compare each sample with the previous sample after prepending `0`.
  - Jam sample condition: a row is jammed if `entry_beam == 1` OR (`belt_mps <= stall_speed_mps` AND `motor_load_pct >= stall_load_pct`).
  - Continuous jam interval duration: for each consecutive run of jammed rows within a zone (including any run still active at the final row!), `duration_s = last_jammed_timestamp_s - first_jammed_timestamp_s`; record as a jam event if `duration_s >= jam_block_s`.
  - Availability %: `total_span_s = sum(zone_last_ts - zone_first_ts)` over zones with `>= 2` rows; `availability_pct = max(0.0, 100.0 * (1.0 - total_downtime_s / total_span_s))` (or `100.0` if `total_span_s == 0`).
  - Extended metrics (`w12_extend`): `longest_jam_s = max(jam durations, default=0.0)` and `wip_discrepancy = entry_parcels - exit_parcels`.
- **`REQUIRED CORE`:** CSV cleaning (binary `0`/`1` beams, valid `zone`, speed/load bounds, per-zone strictly increasing `timestamp_s`), per-zone rising-edge parcel counts, jam interval detection with EOF closure, downtime & availability %, `longest_jam_s` & `wip_discrepancy`, 2-panel plot (belt speed & motor load + per-zone parcel/downtime summary), `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** Rolling 60-second throughput window plot with `axvspan` jam shading, optional parcel-weight column, per-zone WIP trap alert, CLI flags (`--jam-seconds`, `--zone`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = `availability_pct` on `zero_jam` case; `w10_modules.primary_metric` = `availability_pct`.

#### Project 07 — Greenhouse Controller Log Analyzer (`greenhouse-log`)
- **Formulas & Plain-English Interpretation to Add:**
  - Vapor Pressure Deficit (VPD, in kPa — plain English: *how "thirsty" the greenhouse air is; `0.0 kPa` at 100% humidity, higher when hot and dry*):  
    `es = 0.6108 * np.exp((17.27 * temp_c) / (temp_c + 237.3))`  
    `vpd_kpa = es * (1.0 - rh_pct / 100.0)`
  - Band compliance %: `100.0 * count(min_val <= x <= max_val) / len(clean_records)`.
  - Actuator conflict: count of clean records where `heater == 1 and fan == 1` simultaneously (keep row in clean data!).
  - Relay toggle count (chattering): sum of adjacent state changes `a[i] != a[i - 1]` across `fan`, `mist`, and `heater`.
  - Python type note for relays: explicitly check `type(val) is int and val in (0, 1)` (because in Python `isinstance(True, int)` is `True`!).
  - Day vs night VPD (`w12_extend`): mean VPD on `par > day_par_threshold` vs `par <= day_par_threshold`.
- **`REQUIRED CORE`:** JSON schema & record cleaning, NumPy Tetens VPD via formula card, temperature/RH compliance %, conflict count, relay toggle count, day/night VPD split, 2-panel plot (Temp/RH over time + actuator duty bar chart), `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** Shaded comfort band (`axhspan`), optional CO2 channel, consecutive low-soil drought flag, VPD stress overlay subplot, CLI flags (`--temp-min`, `--temp-max`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = `mean_vpd_kpa` on `vpd_100rh` case; `w10_modules.primary_metric` = `mean_vpd_kpa`.

#### Project 08 — IMU Vibration Report (`imu-vibration`) — *Major Normalization*
- **Critical Spec Fix:** Change HTML severity labels from `NORMAL` / `WARNING` / `ALERT` to **`OK` / `WARNING` / `ALERT`** (matching PyQuest grading!) and state explicitly that severity and primary spectral peak are evaluated on **DC-removed X-axis acceleration (`ax_ac`)**.
- **Formulas & Plain-English Interpretation Card to Add Directly on Page & Catalog:**
  - **Why DC removal?** Gravity adds a steady constant (~9.81 m/s²) depending on mounting angle. Subtracting the axis average (`ax_ac = ax - np.mean(ax)`) isolates pure back-and-forth vibration.
  - **Dropped packet gaps:** `dropped_samples = sum(max(0, sample_idx[i] - sample_idx[i-1] - 1))` across consecutive clean rows.
  - **RMS vibration (m/s² — average vibration strength):** `rms_ax = np.sqrt(np.mean(ax_ac ** 2))`.
  - **Severity classification:** `"ALERT"` if `rms_ax >= alert_rms_mps2`, else `"WARNING"` if `rms_ax >= warning_rms_mps2`, else `"OK"`.
  - **Dominant vibration frequency (Hz — 4-line NumPy recipe provided verbatim as a documented engineering tool):**  
    `dt = np.median(np.diff(t_s))` *(median time step ignores dropped-packet gaps!)*  
    `freqs = np.fft.rfftfreq(len(ax_ac), d=dt)`  
    `amps = np.abs(np.fft.rfft(ax_ac))`  
    `peak_freq_hz = freqs[1 + np.argmax(amps[1:])]` *(skip index 0 = 0 Hz DC bin; add `+1` back to index into `freqs`!)*
  - **Crest factor (`w12_extend` — spikiness ratio for bearing impacts):** `crest_factor = np.max(np.abs(ax_ac)) / rms_ax` (or `0.0` if `rms_ax == 0`).
  - **Bearing thermal warning (`w12_extend`):** count of clean rows with `bearing_temp_c >= bearing_warn_c`.
- **`REQUIRED CORE`:** CSV cleaning (`NaN`/`ERR`, `|a| <= accel_rail_mps2`, temp bounds, monotonic `sample_idx`/`t_s`), dropped-sample gap count, DC mean removal, X-axis RMS, severity (`OK`/`WARNING`/`ALERT`), dominant frequency using the provided 4-line `rfft` formula card, bearing temperature warnings & crest factor, 2-panel plot (`ax_ac` vs time + FFT amplitude vs Hz), `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** Hann windowing (`np.hanning`) & spectral leakage analysis, top-3 spectral peak finder, 3-axis resultant RMS (`sqrt(rms_x^2 + rms_y^2 + rms_z^2)`), peak-to-peak amplitude, CLI flags (`--fs-hz`, `--alert-rms`).
- **PyQuest Clarifications:** Fix `&approx;` → `≈` in `w09_tests` prompt; `w09_tests.boundary_metric` = `rms_ax_mps2` on `severity_boundary` case; `w10_modules.primary_metric` = `rms_ax_mps2`.

#### Project 09 — Energy Meter Summary (`energy-meter`)
- **Formulas & Plain-English Interpretation to Add:**
  - Real (active) power: `P_kw = (voltage_v * current_a * power_factor) / 1000.0` (useful power in kW).
  - Apparent power: `S_kva = (voltage_v * current_a) / 1000.0` (total supplied VA; power factor `pf = P / S` measures electrical efficiency).
  - Interval energy & cost: `energy_kwh = P_kw * (interval_min / 60.0)` and `cost = energy_kwh * tariff_rates_per_kwh[tariff]`.
  - Low power-factor penalty: clean row where `current_a >= min_pf_load_a` AND `power_factor < pf_penalty_limit` (ignores unloaded idle machines).
  - Top machine: `machine_id` with highest total kWh (tie-break alphabetically).
  - Extended metrics (`w12_extend`): `peak_cost_share_pct = 100.0 * peak_tariff_cost / total_cost` (or `0.0` if `total_cost == 0`) and `max_demand_kw = max(P_kw)` across clean intervals *(clarifying single-interval peak power vs multi-machine timestamp sum!)*.
- **`REQUIRED CORE`:** CSV cleaning + `(timestamp, machine_id)` set deduplication, NumPy power/energy/cost arrays, dict grouping by machine and tariff, PF penalty count, `peak_cost_share_pct` & `max_demand_kw`, 2-panel plot, conservation `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** Summed multi-machine simultaneous workshop demand curve, reactive power `Q = S * sqrt(1 - pf^2)` (kVAR), CO2 emissions estimator, JSON billing export, CLI flags (`--peak-rate`, `--pf-limit`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = `total_kwh` on `exact_1kwh` case; `w10_modules.primary_metric` = `total_kwh`.

#### Project 10 — Drone Flight Log Summarizer (`drone-flight`)
- **Formulas & Plain-English Interpretation to Add:**
  - Stateful GPS glitch filter (compare candidate row against the **last accepted valid row**, NOT the previous raw row!):  
    `step_speed_mps = sqrt((x - prev_x)**2 + (y - prev_y)**2) / (t - prev_t)` — reject as `"gps_glitch"` if `step_speed_mps > max_glitch_speed_mps`.
  - 2D & 3D path distance: `dx = np.diff(x)`, `dy = np.diff(y)`, `dz = np.diff(alt)` → `distance_2d_m = np.sum(np.sqrt(dx**2 + dy**2))` and `distance_3d_m = np.sum(np.sqrt(dx**2 + dy**2 + dz**2))` *(note: `np.sqrt(dx**2 + dy**2)` uses pure CP2 NumPy without requiring untaught `np.hypot`!)*.
  - Distance from home `(0, 0)`: `home_range_m = np.sqrt(x**2 + y**2)` → `max_home_range_m = np.max(home_range_m)`.
  - Safety alert count: increment independently for each triggered rule on every clean row (`batt_v < low_batt_warn_v`, `tilt_deg > max_safe_tilt_deg`, `gps_sats < min_gps_sats` — a single row can trigger up to 3 alerts).
  - Extended metrics (`w12_extend`): `geofence_violations = count(home_range_m > geofence_radius_m)` and `battery_sag_v = clean[0]["batt_v"] - min(batt_v)`.
- **`REQUIRED CORE`:** CSV cleaning + stateful last-valid GPS glitch filter, NumPy 2D/3D path distances & home range (`np.sqrt`), mode duration dict, safety alert count, geofence count & battery sag, 2-panel plot (XY track with explicit 1-line `ax.set_aspect("equal")` snippet; Alt/Batt vs time), `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** `np.hypot` shorthand, hard descent-rate (`dz/dt < -4.0`) detector, altitude-colored scatter colorbar, dashed geofence circle patch, clean waypoint CSV export, CLI flags (`--geofence-m`, `--min-batt-v`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = `distance_2d_m` on `square_10x10` case; `w10_modules.primary_metric` = `distance_3d_m`.

#### Project 11 — PID Tuning Comparison (`pid-tuning`) — *Major Normalization*
- **Critical Spec Alignment & Control Formula Card to Add Directly on Page & Catalog:**
  - **Plain-English Primer:** A PID test jumps a motor's target from `0` to `setpoint` (e.g., `100 RPM`) and records output `y(t)` and motor effort `u_pct(t)`. We compare candidate tunings using 5 explicit formulas—no Control Theory course required:
  - **Percent Overshoot (how far `y` jumps past `setpoint`):** `overshoot_pct = max(0.0, ((max(y) - setpoint) / setpoint) * 100.0)` (clamped at `0.0%` if `y` stays below `setpoint`).
  - **Settling Time (first time `t[i]` where `y` enters and STAYS inside `setpoint ± band` for all remaining samples `j >= i`):** `band = settle_band_frac * setpoint`. Scan `i = 0..N-1`; pick the first `i` where every `j >= i` has `abs(y[j] - setpoint) <= band`. If the run never settles by the end, use `t[-1]` for scoring/PyQuest (and display `"UNSETTLED"` in text reports).
  - **IAE (Integral of Absolute Error — total area between `y(t)` and `setpoint`, smaller is better):**  
    `e = np.abs(setpoint - y)` → `iae = np.sum(0.5 * (e[:-1] + e[1:]) * np.diff(t_s))`.
  - **Steady-State Error (final offset from target over last `steady_tail_frac` of samples):**  
    `tail_n = max(1, math.ceil(len(y) * steady_tail_frac))` → `steady_error = abs(np.mean(y[-tail_n:]) - setpoint)`. *(Replaces ambiguous "mean absolute error" wording to match grader exactly!)*
  - **Composite Ranking Score (lower is better; tie-break alphabetically by `run_id`):**  
    `score = w["settling_time_s"]*settling_time_s + w["overshoot_pct"]*overshoot_pct + w["iae"]*iae + w["steady_error"]*steady_error`.
  - **Extended metrics (`w12_extend`):** `compliant_run_count = count(overshoot_pct <= max_allowed_overshoot_pct)` and `saturation_rate_pct = 100.0 * count(abs(u_pct) >= saturation_pct) / len(u_pct)` for the winning run.
- **`REQUIRED CORE`:** Multi-run JSON validation (required keys, equal `t_s`/`y`/`u_pct` lengths, finite values, non-negative `kp`/`ki`/`kd`, strictly increasing `t_s`), the 5 Control Formula Card metrics above, composite score ranking, compliant count & saturation %, 2-panel plot (overlaid `y(t)` + setpoint line; bar chart of score/overshoot), `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** Rise time (`10% -> 90%` crossing with `None` handling), ITAE (`sum(t * |e| * dt)`), hard-constraint disqualification filter, `±2%` `axhspan` band + grouped multi-metric bar chart, CSV comparison table export, CLI flags (`--settle-band`, `--max-overshoot`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = `overshoot_pct` on `exact_10pct_os` case; `w10_modules.primary_metric` = `best_iae`.

#### Project 12 — Elevator Event Log Analyzer (`elevator-log`)
- **Formulas & Plain-English Interpretation to Add:**
  - **Per-Floor FIFO Call Pairing Rule:** Keep a dictionary mapping each floor to a list of pending `CALL` timestamps (`pending[floor] = []`). On `CALL`: append `timestamp_s`. On `ARRIVE`: if `pending[floor]` is non-empty, pop the **oldest** call (`pending[floor].pop(0)`) and record `wait_s = arrive_ts - call_ts`; if empty, ignore (normal drop-off arrival). Any timestamps left in `pending` at end-of-file count toward `unmatched_calls`.
  - Wait statistics (with empty-array guard): `mean_wait_s = np.mean(waits)`, `p95_wait_s = np.percentile(waits, 95)`.
  - Busiest floor: floor with most `ARRIVE` events (tie-break lowest floor number).
  - Overload count: clean events where `load_kg > rated_load_kg` (note: loads in `(rated_load_kg, 2000.0]` are valid overload events—keep them; only loads `< 0` or `> 2000.0` are corrupt sensor rows!).
  - Extended metrics (`w12_extend`): `floors_traveled_total = sum(abs(floor[k] - floor[k-1]))` across consecutive `ARRIVE` events tracked independently per `car_id`; `long_wait_pct = 100.0 * count(wait_s > long_wait_s) / len(waits)` (or `0.0` if empty).
- **`REQUIRED CORE`:** CSV cleaning (integer floor `0..10`, load `0..2000`, valid `event_type`, non-decreasing `timestamp_s`, empty `fault_code` → `"NONE"`), per-floor FIFO `CALL`→`ARRIVE` pairing, NumPy wait mean/`p95`, busiest floor & fault counts, overload count, floors traveled & long-wait %, 2-panel plot (wait histogram + floor arrivals bar chart), `assert` tests, timing, modules.
- **`OPTIONAL EXTENSION`:** Door dwell time (`DOOR_CLOSE - DOOR_OPEN` pairing), per-car utilization breakdown, single-car filtering / lobby exclusion, CLI flags (`--car`, `--overload-kg`).
- **PyQuest Clarifications:** `w09_tests.boundary_metric` = wait time on `exact_wait_15s` case; `w10_modules.primary_metric` = `mean_wait_s`.

### 3.3 Projected Post-Normalization Difficulty Spread (Required Core)

| # | Project | Before (/35) | After Core (/35) | Delta | Primary Normalization Levers |
| :-: | :--- | :-: | :-: | :-: | :--- |
| 01 | Motor Current Anomaly Reporter | 14 | **13** | −1 | Remove z-score/CLI from core; clarify `boundary_metric`/`primary_metric`; simplify starter. |
| 09 | Energy Meter Summary | 15 | **14** | −1 | Clarify `max_demand_kw` definition; move reactive power/CO2/CLI to optional; simplify starter. |
| 12 | Elevator Event Log Analyzer | 16 | **15** | −1 | Specify FIFO pairing rule explicitly; move door-dwell/CLI to optional; simplify starter. |
| 02 | 3D Printer Temp & Layer-Time | 18 | **15** | −3 | Provide RMSE & pause formulas; move IQR slow-layer/CLI to optional; simplify starter. |
| 10 | Drone Flight Log Summarizer | 18 | **16** | −2 | Provide last-valid GPS & `np.sqrt` 2D/3D formulas + alert counting rule; move `np.hypot`/CLI to optional. |
| 07 | Greenhouse Controller Log | 19 | **15** | −4 | Put Tetens VPD card & `type(v) is int` tip in Section 01; move shading/CO2/CLI to optional. |
| 06 | Conveyor Throughput & Jam | 19 | **16** | −3 | Fix `prev=0` rising-edge & inclusive jam duration rules; move rolling window/CLI to optional. |
| 04 | Line-Follower Robot Run | 20 | **16** | −4 | Add missing wheel-kinematics & `NaN`-safe centroid formulas; move multi-run/asymmetry/CLI to optional. |
| 05 | Battery Discharge Test Report | 21 | **17** | −4 | Add explicit trapezoidal `Ah`/`Wh`, cutoff slice, `R_int`, `PASS`/`REPLACE` card; move CLI to optional. |
| 03 | CNC G-Code Stats & Plotter | 24 | **18** | −6 | Add 4-step G-code parsing & modal-state recipe + 3D dist/time formulas; move `linalg.norm`/tables/CLI to optional. |
| 08 | IMU Vibration Report | 28 | **17** | −11 | Fix `"NORMAL"`→`"OK"` + `rms_ax`; add 4-line `rfft` & RMS card; move Hann/top-3/resultant/CLI to optional. |
| 11 | PID Tuning Comparison | 29 | **18** | −11 | Add Control Formula Card (exact `steady_error`, settling, IAE, score); move rise-time/ITAE/CLI to optional. |

**Result:** Required graded core difficulty compresses from **14–29 / 35 (15-point spread, 2.07× ratio)** down to **13–18 / 35 (5-point spread, 1.38× ratio)**, making random project draw substantively fair across all 12 projects.

---

## 4. Starter Code Simplification Plan (All 12 Projects)

### 4.1 Compatibility Verification Against Platform Validators

Auditing `tools/platform-tests/curriculum-validator.mjs`, `security-scan.mjs`, `e2e-platform.mjs`, `pyquest/engine/project-lab.js`, and `generate-project-variants.mjs` confirms:

- **Zero type annotations are required anywhere** in Python starter skeletons (`spring/cp2/projects/*.html` or `pyquest/packs/cp2/projects-catalog.js`).
- **Required invariants that MUST stay 100% intact:**
  1. `PQ_CP2_PROJECTS` remains deep-frozen and non-writable (`Object.defineProperty(globalThis, "PQ_CP2_PROJECTS", ...)`).
  2. Exact 12 projects (`number: 1..12`), exact `slug`s, exact 6 `step_id`s (`w03_plan`, `w05_clean`, `w07_numpy_plot`, `w09_tests`, `w10_modules`, `w12_extend`), exact `stages` arrays, and exact `outputSchema` / `outputKeys` key names and `"type"` strings.
  3. Every project's top-level `starterCode` and every step's `starterCode` MUST parse cleanly with Python `ast.parse()` and MUST define `def run_step(dataset):`.
  4. All 7 stage function names, parameter names, default arguments (e.g., `apply_hann=False`), `REQUIRED_*` constants, and `CONFIG` keys stay identical so existing Week 3 stage lists and Week 11 module walkthroughs stay 100% synced.
  5. Zero forbidden/solution keys (private expected-output, fault-summary, or answer-code fields) anywhere in public HTML or `projects-catalog.js`.

### 4.2 Universal Starter-Code Transformations (HTML + Catalog Top-Level `starterCode`)

| Current Intimidating Pattern (All 12 Projects) | Beginner-Friendly CP2 Replacement |
| :--- | :--- |
| `from pathlib import Path` | *(Remove — use plain filename strings `open(csv_path, encoding="utf-8")`; compatible with both `str` and `Path`!)* |
| `from typing import Any` | *(Remove — never taught in CP1 or CP2)* |
| `CONFIG: dict[str, Any] = {` | `CONFIG = {` |
| `def read_motor_csv(csv_path: Path) -> list[dict[str, str]]:` | `def read_motor_csv(csv_path):` |
| `def clean_imu_samples(raw_rows: list[dict[str, str]], config: dict[str, Any]) -> tuple[dict[str, np.ndarray], dict[str, int]]:` | `def clean_imu_samples(raw_rows, config):` |
| `def compute_thermal_errors(clean_rows: list[dict[str, Any]]) -> dict[str, float \| None]:` | `def compute_thermal_errors(clean_rows):` *(also eliminates Python 3.9 `TypeError` on `\|` union!)* |
| `def run_pipeline(csv_path: Path, output_png: Path, config: dict[str, Any]) -> str:` | `def run_pipeline(csv_path, output_png, config):` |
| `# TODO (Week 11): Parse CLI options and invoke run_pipeline().` | `# TODO (Week 11): Set input/output paths using CONFIG and call run_pipeline().` |
| *(PyQuest top-level & step footer)* `def run_step(dataset):` | **Keep `def run_step(dataset):` verbatim**, adding 1-line `# Dataset keys: ...` comment in step starters. |

### 4.3 Complete Function Signature Mapping Across All 12 Projects (96 Functions)

Every function below preserves its exact name, parameter names, and default values while stripping all untaught type annotations (moving plain-English input/return descriptions into 1–2 line docstrings):

1. **P01 `motor-current`:** `read_motor_csv(csv_path)`, `clean_motor_rows(raw_rows, config)`, `normalize_current(values)`, `compute_power_and_stats(clean_records, config)`, `detect_current_anomalies(clean_records, config)`, `plot_motor_diagnostics(clean_records, anomalies, config, output_png)`, `format_anomaly_report(stats, anomalies, rejected)`, `run_pipeline(csv_path, output_png, config)`
2. **P02 `printer-3d`:** `read_printer_csv(csv_path)`, `clean_telemetry_rows(raw_rows, config)`, `compute_layer_durations(clean_rows)`, `compute_thermal_errors(clean_rows)`, `detect_thermal_faults(clean_rows, config)`, `plot_printer_report(clean_rows, layer_durations, config, output_png)`, `export_print_summary(thermal_stats, layer_durations, faults, rejected)`, `run_pipeline(csv_path, output_png, config)`
3. **P03 `cnc-gcode`:** `read_gcode_lines(gcode_path)`, `parse_gcode_line(line, line_num)`, `build_toolpath_segments(parsed_lines, config)`, `check_envelope_limits(segments, config)`, `compute_toolpath_stats(segments, parsed_lines, config)`, `plot_toolpath_2d(segments, output_png)`, `write_machining_report(stats, envelope_violations, warnings)`, `run_pipeline(gcode_path, output_png, config)`
4. **P04 `line-follower`:** `read_run_csv(csv_path)`, `clean_run_rows(raw_rows, config)`, `compute_line_position(clean_rows, config)`, `compute_wheel_speeds(clean_rows, config)`, `summarize_laps(clean_rows, line_errors, line_lost, speeds)`, `plot_run_diagnostics(clean_rows, line_errors, line_lost, speeds, output_png)`, `format_run_report(lap_stats, rejected)`, `run_pipeline(csv_path, output_png, config)`
5. **P05 `battery-discharge`:** `read_discharge_json(json_path)`, `validate_and_clean_samples(raw_samples, config)`, `integrate_capacity_energy(clean_samples, cutoff_v)`, `estimate_internal_resistance(clean_samples)`, `compute_pack_health(meta, energy_stats, r_int_ohm, clean_samples, config)`, `plot_discharge_curves(clean_samples, energy_stats, cutoff_v, output_png)`, `write_battery_report(meta, health, rejected)`, `run_pipeline(json_path, output_png, config)`
6. **P06 `conveyor-jam`:** `read_conveyor_csv(csv_path)`, `clean_conveyor_rows(raw_rows, config)`, `count_beam_edges(clean_rows)`, `detect_jam_intervals(clean_rows, config)`, `compute_throughput_metrics(clean_rows, edge_counts, jams)`, `plot_conveyor_status(clean_rows, jams, config, output_png)`, `format_shift_report(metrics, jams, rejected)`, `run_pipeline(csv_path, output_png, config)`
7. **P07 `greenhouse-log`:** `read_greenhouse_json(json_path)`, `clean_climate_records(raw_records, config)`, `compute_vpd_series(clean_records)`, `compute_band_compliance(clean_records, setpoints, vpd_kpa)`, `analyze_actuator_duty(clean_records)`, `plot_climate_dashboard(clean_records, setpoints, actuator_stats, output_png)`, `write_greenhouse_report(bay, compliance, actuator_stats, rejected)`, `run_pipeline(json_path, output_png, config)`
8. **P08 `imu-vibration`:** `read_imu_csv(csv_path)`, `clean_imu_samples(raw_rows, config)`, `remove_dc_offset(arrays)`, `compute_time_domain_metrics(ac_arrays, config)`, `compute_fft_spectrum(t_s, signal, apply_hann=False)`, `plot_vibration_report(ac_arrays, fft_result, metrics, output_png)`, `format_vibration_summary(metrics, fft_result, audit)`, `run_pipeline(csv_path, output_png, config)`
9. **P09 `energy-meter`:** `read_meter_csv(csv_path)`, `clean_meter_rows(raw_rows, config)`, `compute_interval_energy(clean_rows, config)`, `aggregate_by_machine_and_tariff(clean_rows, energy_arrays)`, `detect_pf_penalties(clean_rows, config)`, `plot_energy_summary(aggregates, output_png)`, `write_billing_report(aggregates, pf_penalties, rejected)`, `run_pipeline(csv_path, output_png, config)`
10. **P10 `drone-flight`:** `read_flight_csv(csv_path)`, `clean_flight_rows(raw_rows, config)`, `compute_kinematics(clean_rows)`, `summarize_flight_modes(clean_rows)`, `detect_safety_events(clean_rows, config)`, `plot_flight_summary(clean_rows, output_png)`, `format_flight_debrief(kinematics, mode_times, alerts, rejected)`, `run_pipeline(csv_path, output_png, config)`
11. **P11 `pid-tuning`:** `read_pid_json(json_path)`, `validate_and_clean_runs(raw_runs)`, `compute_step_metrics(run, setpoint, config)`, `compute_iae_and_effort(run, setpoint, config)`, `rank_tunings(run_metrics, config)`, `plot_pid_comparison(clean_runs, ranked_metrics, setpoint, config, output_png)`, `write_tuning_report(plant, ranked_metrics, rejected)`, `run_pipeline(json_path, output_png, config)`
12. **P12 `elevator-log`:** `read_elevator_csv(csv_path)`, `clean_elevator_events(raw_rows, config)`, `pair_call_wait_times(clean_events)`, `compute_service_metrics(clean_events, wait_times_s, unmatched_calls, config)`, `summarize_floors_and_faults(clean_events)`, `plot_elevator_report(wait_times_s, floor_counts, metrics, output_png)`, `format_service_summary(metrics, floor_fault_summary, rejected)`, `run_pipeline(csv_path, output_png, config)`

### 4.4 Step-Level `projects-catalog.js` Starter Improvements

- **`w03_plan` (all 12 projects):** Add a concise 4-line plain-English comment explaining how to inspect `dataset["stages"]` and `dataset["edges"]` (count incoming edges per stage, repeatedly pick the alphabetically smallest 0-in-degree stage, decrement outgoing neighbors, detect cycle if placed count < stage count).
- **`w05_clean`, `w07_numpy_plot`, `w12_extend`:** Add a 1-line `# Dataset keys:` comment matching the project's input format (`dataset["csv_text"], dataset["config"]` for CSV; `dataset["gcode_text"], dataset["config"]` for P03; `dataset["data"], dataset["config"]` for JSON P05/P07/P11) plus key formula comments on domain-heavy steps (P03, P04, P05, P07, P08, P11).
- **`w09_tests`:** Add `# Dataset keys: dataset["cases"] (list of test dicts), dataset["config"]` and clarify the exact target definition of `boundary_metric` in `outputKeys` and `outputSchema`.
- **`w10_modules`:** Add `# Dataset keys: ..., dataset["modules"] (list of module names)` and clarify the exact target definition of `primary_metric` in `outputKeys` and `outputSchema`.

---

## 5. Summary of Next Implementation Actions

1. Update `spring/cp2/projects/index.html` with a brief **Fairness & Core vs Optional Extension Policy** callout confirming that all 12 random-draw projects provide full domain formula cards and keep graded requirements strictly within CP2 core skills.
2. Update all 12 `spring/cp2/projects/*.html` specifications: insert the **Engineering Formula & Convention Card** + **`REQUIRED CORE` vs `OPTIONAL EXTENSION`** split box, fix the `"NORMAL"` → `"OK"` & PID steady-state error mismatches, soften Week 3 & Week 11/12–14 CLI wording, and replace all 96 annotated starter signatures with clean beginner-friendly Python.
3. Update `pyquest/packs/cp2/projects-catalog.js` in sync with the 12 HTML pages: clean top-level `starterCode` (preserving `def run_step(dataset):`), fix `&approx;` in `imu-vibration.w09_tests`, add formula/convention clarifications and `REQUIRED CORE` / `OPTIONAL EXTENSION` scope to step prompts, clarify `boundary_metric` and `primary_metric` descriptions in both `outputSchema` and `steps[].outputKeys`, and add `dataset` key + `w03_plan` dependency-recipe comments in step starters.
4. Re-verify with `node --check pyquest/packs/cp2/projects-catalog.js`, Python `ast.parse()` across all 12 HTML skeletons + 12 catalog starters + 72 step starters, `node tools/platform-tests/curriculum-validator.mjs`, `node tools/platform-tests/security-scan.mjs`, and `python3 tools/audit_links.py`.
