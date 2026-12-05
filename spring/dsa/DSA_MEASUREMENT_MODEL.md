# DSA Measurement Model — Technical Audit & Student Guide

> **Scope:** Phase 1–2 audit of PyQuest's operation-counting engine (`PQ_HARNESS`, `dsa-labs.js`, `project-lab.js`, `algo-arena.js`, `bank-w01-w04.js`, `manifest.js`, `projects-catalog.js`, `WEEKS_5_14_BLUEPRINT.md`) and the Spring DSA course pages/notebooks (`spring/dsa/`).  
> **Repository branch:** `spring/dsa-course-overhaul` · **Status:** Read-only baseline audit (no course source files modified).

---

## Executive Summary

Across the DSA course and PyQuest platform, the identifier `count_ops` is currently used to mean **three incompatible things**, and UI/syllabus copy repeatedly labels PyQuest's measurement output as **"exact operation counts"** and claims benchmarks **"prove"** asymptotic complexity:

1. **PyQuest Complexity Lab & Project Lab (`PQ_HARNESS`):** There is **no** user-callable Python function named `count_ops`. Instead, `cmd_measure_ops` (and `cmd_run` for Project Lab `run_step`) computes a **hybrid educational cost metric** equal to **(CPython VM bytecode opcode events via `sys.settrace`) + (synthetic AST-rewritten cost bumps for a partial subset of built-in C operations)**.
2. **Spring DSA Weekly Notes & Notebooks (`spring/dsa/w1..w14/index.html`, `Week_01..14.ipynb`):** `count_ops(n)` is a hand-written Python function using **manual counter variables** (`ops += 1` on chosen dominant steps — though `w1/index.html:389` hardcodes `set_ops = 1` and `w14/index.html:370` hardcodes `indexed_ops += 1` for `dict.get`).
3. **PyQuest Algorithm Arena (`pyquest/packs/dsa/algo-arena.js`):** Pure **JavaScript simulation counters** (comparisons, writes, hash probes, BST comparisons) with no Python execution at all.

Because PyQuest's `meter.ops` mixes CPython-version-dependent bytecode opcodes with partial heuristic C-op formulas (and misses several `O(n)` / `O(n^2)` CPython operations such as `del a[0]`, slicing `a[1:]`, `x in deque`, `sorted(generator)`, and set intersections `a & b`), it must **never** be presented as exact CPU instructions, hardware cost, or mathematical proof. It is an **educational operation-cost model** designed to visualize scaling curves deterministically inside one fixed Pyodide runtime.

---

# Part A — Developer Technical Audit

## A.1 Exact Mechanics of PyQuest's Measurement Engine

### 1. Where the Engine Lives

| Layer | File & Lines | Role |
| :--- | :--- | :--- |
| Python runtime harness (embedded string) | `pyquest/engine/pyquest-core.js:182` (`PQ_HARNESS`, 2,330 Python lines) | Runs inside Pyodide Web Worker; defines `Meter`, `_OpInstrumentor`, `_make_op_helpers`, `_instrument_and_compile`, `cmd_run`, `cmd_run_harness`, `cmd_trace_structure`, `cmd_measure_ops`. |
| JS ↔ Pyodide bridge | `pyquest/engine/pyquest-core.js:1692–1806` | `Py.runHarness`, `Py.traceStructure`, `Py.measureOps`. |
| DSA visual lab views | `pyquest/engine/dsa-labs.js:594–2044` | `renderOpsChartSVG`, `BuildStructureTask`, `TraceStructureTask`, `MeasureOpsTask`, `renderComplexityLab` (`COMPLEXITY_EXPERIMENTS`). |
| Checkpoint grading client | `pyquest/engine/pyquest-core.js:8853–9099` | Runs `Py.measureOps` + `Py.runHarness` for checkpoint items and submits `{ points, max_n_ops, growth_class }` to server RPC. |
| Project Lab runner | `pyquest/engine/project-lab.js:222–265` | Calls `PQ.Py.run({ call_fn: "run_step", ops: true, op_budget: 4000000 })`, displaying `Ops` and `Lines run`. |
| Algorithm Arena labs | `pyquest/packs/dsa/algo-arena.js:940–1532` | Pure JS deterministic visual models for Sorting Arena, Stack/Queue Command Centre, Hash Depot, and BST Sandbox. |

### 2. Two Separate Mechanisms Summed into One Integer (`meter.ops`)

Inside `PQ_HARNESS`, `Meter` (`PQ_HARNESS` lines 308–358) and `_OpInstrumentor` / `_make_op_helpers` (`PQ_HARNESS` lines 2019–2144) add two completely different quantities into the same counter `meter.ops`:

#### Mechanism 1 — CPython Bytecode Opcode Tracing (`sys.settrace`)
- `Meter._global` checks `if frame.f_code.co_filename == "<student>"` and sets `frame.f_trace_opcodes = True`.
- `Meter._local` increments `self.ops += 1` (and `self.opcode_events += 1`) on every `"opcode"` event emitted by CPython's interpreter loop.
- **What is literally counted:** CPython virtual-machine bytecode instructions (`LOAD_FAST`, `STORE_FAST`, `RESUME`, `PUSH_NULL`, `CALL`, `BINARY_OP`, `FOR_ITER`, etc.) inside frames compiled with filename `"<student>"`.
- **What is NOT counted by `sys.settrace`:**
  - Any work executed inside C extensions / CPython built-ins (`list.insert`, `list.pop`, `sorted`, `in`, `deque`, `set`, `dict`, `heapq`, `bisect`, `str` methods, NumPy, etc.) — C frames emit **0** bytecode opcode events.
  - Frames compiled with filename `"<driver>"` (when `setup_src` is empty and `code` is non-empty in `cmd_measure_ops`).
  - Helper functions inside `PQ_HARNESS` itself (e.g., `_pq_in`, `_pq_method`, `_pq_builtin`).

#### Mechanism 2 — Synthetic AST-Rewritten Cost Bumps (`_OpInstrumentor` + `_make_op_helpers`)
To prevent C-implemented built-ins from appearing free (`O(1)`), `_instrument_and_compile` parses `<student>` source with `ast.parse`, transforms selected AST nodes via `_OpInstrumentor`, and injects runtime wrappers that call `_bump(delta)` (`meter.ops += int(delta)`):

| AST Pattern Rewritten | Runtime Helper | Exact Cost Formula Bumped into `meter.ops` | Literal Count vs Synthetic Estimate |
| :--- | :--- | :--- | :--- |
| Single-op `x in c` or `x not in c` (`len(node.ops) == 1`) | `__pq_in__` | `list`/`tuple`: loops in Python until match, bumps `max(1, steps)` | **Literal comparison count** (plus ~5 student wrapper opcodes) |
| Single-op `x in c` / `not in` on `str`, `bytes`, `bytearray` | `__pq_in__` | Unconditionally bumps `max(1, len(c))` | **Synthetic worst-case estimate** (ignores early match and `O(nm)` substring cost) |
| Single-op `x in c` / `not in` on `set`, `frozenset`, `dict` | `__pq_in__` | Hardcoded `_bump(1)` | **Synthetic constant assumption** (never observes hash probes or collisions) |
| Single-op `x in c` on any other type (e.g. `deque`, `range`, custom class) | `__pq_in__` | **No bump (`0`)** | **Uninstrumented blind spot** |
| `obj.insert(i, x)` where `isinstance(obj, list)` | `__pq_method__` | `_bump(max(1, n - clamped_idx))` | **Synthetic shift count** (accurate for shifts; ignores resize copy) |
| `obj.pop([i])` where `isinstance(obj, list)` | `__pq_method__` | `_bump(max(1, n - 1 - clamped_idx))` (`pop()` → `1`, `pop(0)` → `n - 1`) | **Synthetic shift count** |
| `obj.remove(x)`, `obj.index(x)`, `obj.count(x)`, `obj.copy()`, `obj.reverse()` on `list` | `__pq_method__` | Unconditionally `_bump(max(1, n))` | **Synthetic linear estimate** (`index(first)` billed `n` even when found at slot `0`) |
| `obj.sort(...)` on `list` | `__pq_method__` | `_bump(max(1, int(n * math.log2(max(2, n)))))` | **Synthetic formula** (ignores Timsort's `O(n)` run detection; `key=` adds opcodes on top) |
| `obj.extend(it)` on `list` | `__pq_method__` | `_bump(max(1, len(it)))`, or `_bump(1)` if `len(it)` fails | **Partial estimate** (generators/iterators billed `1`) |
| Builtin call `sorted(first, ...)` (by bare `ast.Name`) | `__pq_builtin__` | If `len(first)` succeeds & `> 0`: `_bump(max(1, int(n * math.log2(max(2, n)))))`; else **`0`** | **Synthetic formula** (completely skipped on generators!) |
| Builtin calls `sum`, `min`, `max`, `any`, `all`, `list`, `tuple`, `set`, `frozenset`, `dict` (by bare `ast.Name`) | `__pq_builtin__` | If `len(first)` succeeds & `> 0`: `_bump(n)`; else **`0`** | **Synthetic linear estimate** (ignores short-circuiting in `any`/`all`; skipped on generators) |

### 3. Inconsistent Instrumentation Across PyQuest Modes

Even inside PyQuest alone, the label **"Ops"** does **not** measure the same thing across different task types:

| PyQuest Entry Point | Command Dispatched | `count_ops` | `instrument_ops` | What `ops` Measures |
| :--- | :--- | :---: | :---: | :--- |
| Complexity Lab & `measure_ops` tasks (`dsa-labs.js:1489, 1539`) | `cmd_measure_ops` | `True` | **`True`** | Bytecode opcodes + synthetic AST bumps (with warmup pass). |
| Project Lab (`project-lab.js:229–238`) | `cmd_run` (`call_fn: "run_step"`) | `True` | **`True`** (`PQ_HARNESS:652`) | Bytecode opcodes + synthetic AST bumps (with lazy-trace recount fallback). |
| Structure Lab `BuildStructureTask` (`dsa-labs.js:993–998`) & Trace code-fix (`dsa-labs.js:1274`) | `cmd_run_harness` | `True` | **`False`** (`PQ_HARNESS:691–699`) | **Raw CPython bytecode opcodes ONLY** — `_OpInstrumentor` is NOT applied! |
| Checkpoint `code`/`build_structure` (`pyquest-core.js:9070`) & `measure_ops` behavioral tests (`pyquest-core.js:9048`) | `cmd_run_harness` | **`False`** | **`False`** | `ops` is `0` for `runHarness` (checkpoint `measure_ops` uses `mRes.max_n_ops` from `Py.measureOps`). |
| Algorithm Arena (`algo-arena.js`) | None (pure JS) | N/A | N/A | Manual JS counters (`comparisons`, `writes`, `probes`). |

### 4. Driver vs Setup Splitting & Warmup Mechanics in `cmd_measure_ops`

- `cmd_measure_ops` (`PQ_HARNESS:2182–2289`) splits `driver_template` on `# --- measure` if present.
- When **no** `# --- measure` divider is present (true for all current Week 1–4 items and `COMPLEXITY_EXPERIMENTS`), `setup_src` is empty and `measure_driver_also` is `False`, so the driver executes as `"<driver>"` (untraced) while calls into student functions execute as `"<student>"` (traced + instrumented).
- **Fallback quirk (`PQ_HARNESS:2241–2256`):** If `meter.ops == 0` (e.g., student wrote top-level code or called a built-in directly in driver), `cmd_measure_ops` re-runs with the **entire driver** instrumented as `"<student>"` — which suddenly includes setup work like `data = list(range(n))` in the count!
- **CPython 3.12+ lazy opcode tracing workaround (`PQ_HARNESS:2284–2288`):** `cmd_measure_ops` runs a discarded warmup `_run_once(sizes[0], is_warmup=True)` before measuring `sizes[0..k]` so CPython 3.12+ enables per-code-object opcode tracing uniformly. (If a branch or helper function is only entered at `sizes[1]` and never at `sizes[0]`, the first entry into that code object can still exhibit CPython 3.12+ lazy-tracing discrepancy.)

### 5. What `time.perf_counter()` Actually Measures in PyQuest vs Native Python

- `PQ_HARNESS` does **not** mock `time.perf_counter()` (unlike `time.sleep`, which is replaced by a no-op lambda on `PQ_HARNESS:30`).
- Inside PyQuest and the Spring DSA browser `py-cell` widgets, `time.perf_counter()` calls the browser's `performance.now()` through **Pyodide (CPython compiled to WebAssembly)**:
  1. **Browser timer coarsening (Spectre/Meltdown mitigation):** Non-cross-origin-isolated pages (including GitHub Pages!) clamp `performance.now()` to **~100 µs – 1 ms** resolution with jitter. Single-call timings like `bank-w01-w04.js:4410` (`t0 = time.perf_counter(); found = target in fault_set`) often print `0.0000 ms` or noisy spikes!
  2. **WASM interpreter overhead:** Pyodide runs CPython in WebAssembly (~3×–15× slower than native CPython and ~100×–1,000× slower than compiled C on a microcontroller) with browser event-loop and JS GC pauses.
  3. **Hardware non-comparability:** Wall-clock timings on a laptop browser say nothing deterministic about worst-case execution time (WCET) on an STM32, ESP32, or PLC scan cycle.

---

## A.2 Empirically Verified Edge Cases, Blind Spots, and Bugs in `PQ_HARNESS`

We extracted the verbatim `PQ_HARNESS` from `pyquest/engine/pyquest-core.js:182` and executed real test cases against `cmd_measure_ops` (Python 3.14.5; exact bytecode offsets vary across CPython 3.12/3.13/3.14, proving CPython-version dependence!).

### Table A.1 — Empirical `cmd_measure_ops` Edge Cases & Gaming/Distortion Vectors

| Test Case (Student Code) | True CPython Complexity | Measured `cmd_measure_ops` Points `(n, ops)` | Observed Curve in PyQuest | Root Cause in `PQ_HARNESS` |
| :--- | :--- | :--- | :--- | :--- |
| `target in list(range(n))` (last item) | `O(n)` | `(20,25), (40,45), (80,85), (160,165), (320,325)` | `O(n)` (`n + 5`) — matches | `_pq_in` loops over `list` + 5 wrapper opcodes |
| `target in set(range(n))` | `O(1)` expected / `O(n)` worst | `(20,6), (40,6), (80,6), (160,6), (320,6)` | Constant `6` (`1 + 5`) | `_pq_in` hardcodes `_bump(1)` — never sees collisions |
| **`target in deque(range(n))`** (last item) | **`O(n)` linear scan** | `(20,5), (40,5), (80,5), (160,5), (320,5)` | **Fake `O(1)` (even lower than `set`!)** | `deque` is omitted from `(list, tuple, str, bytes, bytearray)` in `_pq_in:2073` |
| **`while items: del items[0]`** | **`O(n^2)` front shifts** | `(20,267), (40,527), (80,1047), (160,2087)` | **Fake `O(n)` linear!** | `ast.Delete` is not instrumented by `_OpInstrumentor` |
| **`while items: items = items[1:]`** | **`O(n^2)` slice copies** | `(20,287), (40,567), (80,1127), (160,2247)` | **Fake `O(n)` linear!** | `ast.Slice` / subscript slicing is not instrumented |
| **`sorted(list(range(n)))`** (already sorted) | **`O(n)` in CPython Timsort** | `(20,92), (40,218), (80,511), (160,1177), (320,2669)` | **Fake `O(n log n)`** | `_pq_builtin:2132` hardcodes `int(n * log2(n))` |
| **`sorted(x for x in items)`** (generator) | **`O(n log n)`** | `(20,115), (40,215), (80,415), (160,815), (320,1615)` | **Fake `O(n)` linear!** | `len(generator)` raises `TypeError` → `_pq_builtin:2128` skips `n log n` bump |
| **`any([True] + [False]*(n-1))`** | **`O(1)` short-circuit** | `(20,26), (40,46), (80,86), (160,166), (320,326)` | **Fake `O(n)` linear!** | `_pq_builtin:2134` unconditionally bumps `len(first)` |
| **`f = sorted; f(items)`** (builtin alias) | **`O(n log n)`** | `(20,7), (40,7), (80,7), (160,7), (320,7)` | **Fake `O(1)`!** | `visit_Call:2053` only matches bare `ast.Name`, not aliases or `builtins.sorted` |
| **`target in items == items`** (chained compare) | **`O(n)`** | `(20,12), (40,12), (80,12), (160,12), (320,12)` | **Fake `O(1)`!** | `visit_Compare:2028` only rewrites `len(node.ops) == 1` |
| **`len(set_a & set_b)`** (set intersection) | **`O(min(|a|, |b|))` expected** | `(20,5), (40,5), (80,5), (160,5), (320,5)` | **Fake `O(1)`!** | Binary set/list ops (`&`, `|`, `-`, `+`, `*`), `heapq.*`, `bisect.*`, `str.*` uninstrumented |
| **`list.index(0)`** (match at index 0) | **`O(1)` best-case** | Billed `n` + opcodes | **Fake `O(n)`** | `_pq_method:2110` unconditionally bumps `max(1, n)` for `index` |
| **`list.append()` loop** | `O(1)` amortized / `O(n)` resize spikes | `(20,172), (40,332), (80,652), (160,1292)` (`8n + 12`) | Smooth `8n + 12` (no resize spikes) | `append` is not in `_SEQ_METHODS`; C resize copies are invisible |

### Additional Measurement Model Bugs Across Course & Engine

1. **Constant-factor distortion between built-ins and Python loops:** `set(items)` is billed `1 * n` (`_bump(n)`) whereas a Python `for` loop or comprehension over `n` items is billed `~8–12 * n` CPython opcodes. Comparing two `O(n)` algorithms (one using a built-in, one using a Python loop) shows an artificial ~10× gap that reflects opcode-vs-bump weighting, not actual CPU cost.
2. **CPython version dependence:** Bytecode counts depend on CPython's bytecode compiler (3.11 vs 3.12 vs 3.13 vs 3.14 emit different opcodes such as `RESUME`, `PUSH_NULL`, `COPY_FREE_VARS`, specialized inline caches). Claiming `count_ops` is universally deterministic across platforms is only true *for one pinned Pyodide CPython build*, not across arbitrary Python versions.
3. **Spring DSA Week 1 hardcoded `set_ops = 1` (`spring/dsa/w1/index.html:389` & `spring/dsa/notebooks/Week_01.ipynb` cell 5):** The manual `count_ops(n)` function runs `seen = set(data); _ = target in seen` and then assigns the literal `set_ops = 1`. It does not measure hash probes and hides the `O(n)` `set(data)` build cost inside the block.
4. **Spring DSA Week 14 `count_ops(n)` omits sort cost (`spring/dsa/w14/index.html:357–392`):** The prose (`L349`) says `"indexed_total (including upfront index build!) tracks n log n"`, yet `logs` is pre-sorted (`i * 10`), `count_ops` never sorts it (only builds the dict in `O(n)` + runs `n` binary searches), and `indexed_ops += 1` hardcodes cost `1` for `by_sensor.get(...)`.
5. **Algorithm Arena Sorting Arena uncounted auxiliary writes (`pyquest/packs/dsa/algo-arena.js:1023–1024`):** Merge Sort calls `a.slice(lo, mid + 1)` and `a.slice(mid + 1, hi + 1)` on every merge, performing `O(n log n)` auxiliary buffer writes that are excluded from its displayed `Writes` counter (only writes back into `a[k]` are counted).
6. **Algorithm Arena Hash Depot load factor omits tombstones (`pyquest/packs/dsa/algo-arena.js:1426`):** Displays `alpha = stored / m`, ignoring `tombstones` even though open-addressed probe length depends on `(stored + tombstones) / m`.
7. **Coach benchmark example contradicts its own pitfall (`pyquest/packs/dsa/bank-w01-w04.js:4410–4411`):** `coach.benchmark.mistake` warns against *"Timing tiny inputs once"*, yet `coach.benchmark.example` on the line directly above times a single `target in fault_set` lookup once!

---

## A.3 Complete Audit of Mislabeled UI/Doc Claims ("Exact" / "Real" / "Proves")

Every place below currently mislabels PyQuest's hybrid cost estimator as "exact"/"real" operations or overclaims that finite benchmarks "prove" Big-O complexity:

| Location | Current Wording | Issue | Recommended Replacement |
| :--- | :--- | :--- | :--- |
| `pyquest/engine/pyquest-core.js:182` (`PQ_HARNESS:2020, 2148`) | `"exact count_ops reflects true O(n)..."`, `"exact bytecode + sequence op counting"` | Sums CPython opcodes + synthetic AST formulas; misses `del a[0]`, `a[1:]`, `x in deque`, `sorted(gen)`. | `"estimated operation count (bytecode opcodes + synthetic built-in cost model)"` |
| `pyquest/engine/dsa-labs.js:591, 620, 1445, 1487, 1526, 1959, 1966, 1989, 2026` | `"Exact Operations vs Input Size (count_ops)"`, `"Count exact Python operations"`, `"Running exact count_ops comparison"`, `"Exact operation counts ready."` | Misleads students into thinking counts are exact algorithmic or CPU operations. | `"Estimated Operations vs Input Size (PyQuest Cost Model)"`, `"Measure estimated operation counts..."` |
| `pyquest/packs/dsa/manifest.js:24, 113, 117, 203, 281, 477, 483` | `"exact operation counts (count_ops)"`, `"Count real operations with count_ops"`, `"prove deque.popleft() beats list.pop(0)"`, `"Prove performance choices with measured count_ops and perf_counter() curves"` | Overclaims "exact"/"real" and conflates empirical evidence with mathematical proof. | `"estimated operation counts (PyQuest Complexity Lab)"`, `"demonstrate / provide empirical evidence that..."` |
| `pyquest/packs/dsa/bank-w01-w04.js:1298, 4404, 4409` | `"count_ops is deterministic across hardware"`, `"Measure exact count_ops"`, `"Use exact operation counting (count_ops)"` | `count_ops` depends on CPython version + synthetic cost rules; not exact hardware/algorithmic ops. | `"PyQuest's operation-cost model is deterministic within a fixed Python runtime (independent of CPU load)..."` |
| `pyquest/packs/dsa/WEEKS_5_14_BLUEPRINT.md:29, 215, 226` | `"measures exact operation counts (count_ops)"`, `"proving speedup"`, `"prove FastLogIndexer beats..."` | Overclaims "exact" and "prove". | `"estimates operation cost using PyQuest's cost model"`, `"demonstrate / support with measured evidence"` |
| `pyquest/packs/dsa/algo-arena.js:1743` | `"Compare exact comparisons and array writes."` | Merge Sort omits auxiliary slice copies from `Writes`. | `"Compare key comparisons and primary-array writes (note: Merge Sort also uses an O(n) auxiliary buffer)."` |
| `pyquest/packs/dsa/projects-catalog.js:1194, 1402, 3300, 3439` | `"prove O(R · C) vs O((R · C)²)"`, `"prove the O(n · W) cost"`, `"Prove why list.pop(0)..."`, `"prove the O(n²) cliff"` | Benchmarks test finite inputs; they confirm/illustrate scaling, not mathematical proof. | `"verify / demonstrate empirically"` |
| `spring/dsa/content.md:7, 10, 16, 25, 28, 31, 44, 45, 51, 88, 112, 132` | `"pick the right data structure and prove it"`, `"exact operation counting (count_ops)"` | Overclaims "prove" and "exact" (also mixes Turkish & English). | `"justify with analysis and measured evidence"`, `"dominant-operation counting"` / `"estimated operation counts"` |
| `spring/dsa/w1/index.html:80, 184`, `w2:49, 210`, `w4:49`, `w6:49`, `w7:80`, `w8:643`, `w9:80`, `w11:49, 634`, `w14:80, 81, 475, 565`, `print.html:131`, `projects/index.html:45, 65, 66, 278`, `projects/*.html` | `"prove your choice with numbers"`, `"prove experimentally"`, `"op-count proof"`, `"Proof Required"` | Benchmarks are empirical evidence on tested sizes/inputs, not formal Big-O proofs (which hold for all $n \ge n_0$). | `"verify empirically"`, `"Evidence Required"`, `"justify your choice with analysis and measurements"` |
| `spring/dsa/web/DSA_Course_Dashboard.html` & `DSA_Syllabus.html` (archived legacy pages) | `"exact operation counting (count_ops)"`, `"prove it"`, `"Engineering Proof Paragraph"` | Legacy archived copies with pervasive "exact"/"prove" overclaims. | Keep clearly archived or align wording if ever resurfaced. |

---

## A.4 Baseline Platform Test Results & Technical Code Audit Summary

All checks below were executed read-only against branch `spring/dsa-course-overhaul`:

### 1. Platform Test Suite Baseline

| Command | Result | Details |
| :--- | :--- | :--- |
| `node tools/platform-tests/curriculum-validator.mjs` | **76/79 PASS** (3 FAIL, 5 WARN) | **100% of DSA checks PASSED** (42 manifest items, 38 graded IDs, 12 projects / 60 steps, 0 leaks, strict 4-part rule on W1–W4). All 3 failures are exclusively CP1 vault checks expecting gitignored `pyquest/.private/platform-migration.sql` (absent in public clone). |
| `node tools/platform-tests/security-scan.mjs` | **179/181 PASS** (2 FAIL) | Failures: (1) missing gitignored `pyquest/.private/platform-migration.sql`; (2) `pyquest/config.js` holds live multi-course Supabase URL/publishable key (`zyplkmcsyuszichysxvf`) rather than empty placeholders. All DSA isolation, SQL RLS/RPC, and zero-leak checks PASS. |
| `NODE_PATH=... node tools/platform-tests/platform-smoke.mjs` | **47/50 PASS** (3 FAIL) | **All 28 Playwright E2E checks PASSED** (0 console/page/network errors across CP1, CP2, DSA, Teacher switching, all 7 DSA routes). Failures: (1–2) `pyquest/config.js` non-empty Supabase config triggers placeholder/prefix check; (3) legacy CP1 scan expects absent `.private/supabase-complete-migration.sql`. |
| `node tools/platform-tests/verify-pack-solutions.mjs --course dsa` | **SKIP (exit 0)** | Clean public-CI skip (`platform-migration.sql=false, solutionFiles=0`; `pyquest/.private/` absent). |
| `python3 tools/audit_links.py` | **0 DSA/PyQuest failures** | 1,181 local failures repo-wide are all in unrelated legacy/archived folders (`aa/`, `fall/cp1/`, `fall/phy101/`); **0 failures** in `spring/dsa/` or `pyquest/`. |

### 2. Python Syntax, AST & Engine Technical Bugs Discovered

1. **CRITICAL — `SyntaxError` (Unterminated Triple-Quoted String + 12 Deleted Lines) in 2 of 12 DSA Projects in `pyquest/packs/dsa/projects-catalog.js`:**
   - **Project #01 `robot-scheduler` (`starterCode` lines 53–55 / 112–114):** Unescaped `<=` in `spring/dsa/projects/robot-scheduler.html:274` (`"""Return completed tasks with t_start <= completion_tick <= t_end."""`) followed 12 lines later by `->` (`# Hash map: task_id -> RobotTask`) was stripped by a naive `<[^>]+>` regex during catalog generation. This **deleted** the closing `"""`, `NaiveTaskScheduler.__repr__`, the entire `class IndexedHeapScheduler:` header, `__init__`, and `self.tasks_by_id = {}`, leaving `"""Return completed tasks with t_start  RobotTask` → **`SyntaxError: unterminated triple-quoted string literal`**!
   - **Project #03 `sensor-indexer` (`starterCode` lines 59–61 / 112–114):** Identical bug from `spring/dsa/projects/sensor-indexer.html:281` (`t_start <= timestamp_ms <= t_end` → `# Hash map: event_id -> SensorEvent`). Deleted the closing `"""`, `NaiveSensorIndexer.__repr__`, `class FastSensorIndexer:`, `__init__`, and `self.by_id = {}` → **`SyntaxError: unterminated triple-quoted string literal`**!
   - **All other 10 project top-level `starterCode`s and all 60 step-level `starterCode`s** parse cleanly (`ast.parse` OK) and every step `starterCode` returns a dict matching its `outputKeys` schema.
   - **Underlying HTML hygiene issue:** 16 active HTML files under `spring/dsa/` contain **104 raw unescaped `<` characters** inside `<pre><code>` blocks (0 trigger HTML5 tag parsing because `<` is followed by space/digit, but they break naive regex extractors as happened above).
2. **CRITICAL — Prompt vs Starter Code Return-Type Contradiction in `dsa-w04-chal-beat-pop0` (`pyquest/packs/dsa/bank-w01-w04.js:3868–3880`):**
   - Prompt states: *"returns the exact FIFO **sum**"* (and `driverTemplate` binds `checksum = drain_sensor_queue(readings)`).
   - Starter code returns `out` (a **`list`** of all readings in FIFO order), NOT a sum! Students following the prompt will fail server tests expecting the list contract.
3. **HIGH — Mastery Format Collapse Bug in `pyquest/engine/deck-mastery.js:279–304`:**
   - `resolveItemFormat()` checks `raw === "trace"` and `raw === "measure"`, NOT `"trace_structure"`, `"measure_ops"`, or `"build_structure"`. Because none of the 42 items in `bank-w01-w04.js` define `format`, `build_structure`, `measure_ops`, and code-fix `trace_structure` all fall through to `"code"`, breaking `minFormats: 2` week mastery calculations.
4. **MEDIUM — Project Lab Preview `publicSample` Type Mismatch (`projects-catalog.js` vs `project-lab.js:509–526`):**
   - All 12 DSA projects store `publicSample` as a raw CSV/text **`str`**, whereas every step `starterCode` docstring specifies `Args: dataset: dict loaded by PyQuest for your fixed variant`. Running in Preview Mode passes a `str` instead of a `dict`.
5. **MEDIUM — UI/UX & Engine Wiring Gaps in `pyquest/engine/dsa-labs.js` & `bank-w01-w04.js`:**
   - Prompts in 6 `measure_ops` items say `"Click **Measure**"` while the button (`dsa-labs.js:1388`) is `"Run & Measure"`; 3 `trace_structure` items say `"Click **Trace**"` while the button (`dsa-labs.js:1262`) is `"Trace My Code"`.
   - `TraceStructureTask` code-fix mode (`dsa-labs.js:1261–1294`) does not persist drafts to `S.drafts`, does not track `S.itemFailures`, and does not mount `PQCoach`, `prereqReview`, or `self_missing` primer tips (unlike `BuildStructureTask`).
   - `manifest.js:43` assigns `classes_primer` to `week: 1`, while `review-bridge.js:79` assigns it `week: 2`. `teacher-mode.js:319` still has fallback `status: "coming_soon"` for CP2/DSA.
6. **ALL Spring DSA Code Cells Verified Clean:**
   - All 14 `opcount-widget` `data-preview` tables in `spring/dsa/w1..w14/index.html` match executing their `count_ops(n)` functions exactly (14/14 OK).
   - All 26 non-matplotlib `py-cell` labs in `spring/dsa/w1..w14/index.html` execute with 0 errors and passing `assert`s (26/26 OK).
   - All 78 code cells across all 18 notebooks (`Week_01..14.ipynb` + 4 `web/Week_05_P*.ipynb`) pass `ast.parse` with 0 syntax errors.
   - All 4 `SANDBOX_EXAMPLES` in `manifest.js` and all `TRACE_TEMPLATES` / `COMPLEXITY_EXPERIMENTS` in `dsa-labs.js` parse and run cleanly. (Note: `dsa-w04-prac-ring-edges` intentionally raises `IndexError` on its buggy starter before the student fixes it.)

---

# Part B — Student-Facing Explanation (Mechatronics Engineering)

## Four Different Ways to Think About Speed (Do Not Mix Them Up!)

When you build code for a robot, CNC machine, or sensor logger, people casually say "this code is fast" or "this is $O(1)$." In engineering, there are **four separate tools** for analyzing speed. Each one answers a different question — and each one has limits.

### 1. Analytical Complexity (Big-O) — *The Scaling Math*
- **What it is:** A mathematical description of how the number of steps grows as input size $n$ gets very large (for example: $O(1)$, $O(\log n)$, $O(n)$, $O(n \log n)$, $O(n^2)$).
- **What it tells you:** Whether doubling $n$ keeps work flat ($\times 1$), adds a tiny step ($+1$), doubles work ($\times 2$), or quadruples work ($\times 4$).
- **Watch the qualifier!** Always check *which case* a Big-O claim refers to:
  - **Worst-case** (guaranteed upper limit for every input of size $n$, e.g. binary search is $O(\log n)$ worst-case),
  - **Expected / average-case** (typical behavior assuming good hashing or random inputs, e.g. Python `set` and `dict` lookup is **$O(1)$ expected**, NOT always $O(1)$),
  - **Amortized** (average cost per operation across a long sequence even if occasional single operations are slow, e.g. `list.append()` is **$O(1)$ amortized**, with occasional $O(n)$ resize pauses).
- **What it does NOT tell you:** Actual milliseconds on a specific chip or laptop (because Big-O drops constant factors).

### 2. Educational Cost Model / Estimated Operation Cost (`self.ops` & PyQuest Complexity Lab) — *The Classroom Ruler*
- **What it is:**
  - In **lecture notebooks & projects**, you add manual counters (`ops += 1`) next to the dominant work (comparisons, array shifts, pointer hops) to see the scaling curve cleanly.
  - In **PyQuest Complexity Lab**, the platform runs your Python code in the browser and computes an **estimated operation count** by combining Python bytecode steps with built-in cost rules for common operations (`in`, `list.insert`, `list.pop`, `sorted`, etc.).
- **Why it is useful:** It gives repeatable numbers that do not bounce up and down when your laptop fan spins up or another browser tab runs. It is great for spotting an $O(n^2)$ mistake before your data grows huge.
- **What it is NOT:**
  - It is **not** exact CPU cycles or microcontroller clock ticks.
  - It is **not** a mathematical proof (testing $n = 20 \dots 320$ only gives **empirical evidence** on those inputs; another input order or larger $n$ can behave differently).
  - PyQuest's automatic estimator is an approximation — some Python idioms (like slicing `a[1:]` or `del a[0]`) are not weighted the same as `a.pop(0)`, so **always check your code with Big-O reasoning too**.

### 3. Measured Wall-Clock Time (`time.perf_counter()`) — *Real Elapsed Time in Python*
- **What it is:** A high-resolution, monotonic stopwatch built into Python (`t0 = time.perf_counter(); ...; elapsed = time.perf_counter() - t0`). Unlike `time.time()`, it never jumps backward when your computer syncs its clock.
- **What it tells you:** How many milliseconds your actual Python code took *on this machine, right now*, including Python interpreter overhead, memory copies, and built-in C speedups.
- **Important caveats:**
  - Never time a single tiny lookup once — repeat it hundreds or thousands of times so timer rounding does not hide the result.
  - Running Python inside a web browser (Pyodide/WebAssembly) adds extra overhead and coarser browser clock resolution (~0.1–1 ms) compared to native desktop Python.

### 4. Real Microcontroller & Embedded Real-Time Deadlines — *Hardware Timing*
- **What it is:** Hard timing budgets on physical hardware (e.g., an STM32, ESP32, or PLC running a 1 kHz motor-control loop with a strict **1 ms deadline**).
- **Why hardware timing is stricter than Python benchmarks:**
  - **Worst-case matters more than average-case:** A dynamic array resize (`O(n)` spike) or a Python garbage-collection pause might look fine in an average benchmark, yet miss a single safety-critical motor control deadline and crash a robot arm.
  - **Fixed memory & deterministic latency win:** That is why embedded engineers love fixed-capacity **Ring Buffers** (strict worst-case $O(1)$, zero dynamic allocation) and measure real hardware deadlines with **hardware timers, logic analyzers, oscilloscope GPIO toggles, or cycle counters (e.g., ARM DWT `CYCCNT`)** in compiled C/C++ — never browser Python timers.

| Tool | What It Measures | Depends on Hardware? | Can It Prove Big-O? | Use It For |
| :--- | :--- | :---: | :---: | :--- |
| **Big-O analysis** | Mathematical growth rate as $n \to \infty$ | No | **Yes** (by mathematical derivation) | Predicting scaling & checking worst-case traps |
| **Cost model (`self.ops` / PyQuest Complexity Lab)** | Dominant-step count or bytecode + built-in cost estimate | Fixed per Python runtime | No (gives clean empirical evidence) | Comparing algorithms without laptop-speed noise |
| **`time.perf_counter()`** | Real elapsed seconds in Python | Yes (CPU, OS, browser WASM) | No (empirical check on tested sizes) | Verifying real Python speedups & constant factors |
| **Embedded hardware timing** | Actual clock cycles / µs on MCU/PLC | Yes (exact chip, compiler, interrupts) | No (verifies real-time deadlines) | Certifying hard real-time control loops (WCET) |

---

## Ready-to-Embed Student Note (For Week 1 Notes & PyQuest Complexity Lab)

> ### How to Read Measurements in This Course
>
> In this course we combine **four distinct views of performance** — keep them separate:
>
> 1. **Big-O analysis** is the **math** of how work scales as input size $n$ grows (and always state whether a bound is *worst-case*, *expected/average-case*, or *amortized*).
> 2. **Operation counts (`self.ops` in notebooks, and PyQuest's Complexity Lab)** are an **educational cost model** — a repeatable estimate of work that filters out laptop-speed noise so you can *see* linear vs quadratic scaling clearly. They are **not** exact CPU instruction counts, and testing a few sizes gives **empirical evidence**, not a formal mathematical proof.
> 3. **`time.perf_counter()`** measures **real elapsed time in Python** on your current machine (and in a browser, WebAssembly and clock rounding add extra noise, so always time batches of queries rather than one tiny call).
> 4. **Embedded real-time deadlines** (like a 1 ms motor loop on an STM32 or PLC) depend on **worst-case hardware execution time** — where even one rare $O(n)$ resize or hash-collision spike can miss a deadline, which is why fixed-memory structures like `RingBuffer` matter in mechatronics.
