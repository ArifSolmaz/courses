# DSA Pre-Production Manual Content & Repetition Review

- **Repository:** `courses` (branch: `spring/dsa-course-overhaul`)
- **Scope:** Sections 16 (Week 1 Deep Manual Review), 17 (Manual Deep Sample Review of Weeks 2, 3, 4, 8, 9, 12, 13, 14), and 18 (Cross-14-Week Template Artificial Repetition & Natural Flow Audit)
- **Review Mode:** Read-only manual inspection of actual HTML lessons (`spring/dsa/w1..w14/index.html`), PyQuest banks (`pyquest/packs/dsa/bank-w01-w04.js`, `bank-w05-w09.js`, `bank-w10-w14.js`), `pyquest/packs/dsa/manifest.js`, `spring/dsa/projects/index.html`, and `pyquest/packs/dsa/projects-catalog.js`, paired with programmatic verification of all 14 weeks' prose repetition, HTML-to-PyQuest ID/minute parity, runnable `data-py-cell` labs (23/23 executed and passed), and `data-opcount` previews (9/9 reviewed weeks exact match).
- **Overall Release Readiness Verdict:** **PASS (`Pre-Production Fixes Verified` — `CONTENT-B1`, `CONTENT-B2`, and high-value polish items CLOSED).** All 14 weeks are pedagogically coherent, factually aligned with PyQuest contracts, and release-ready.

---

## Section 1: Week 1 Deep Manual Review (Section 16)

**Files reviewed verbatim:** `spring/dsa/w1/index.html` (1,034 lines), `pyquest/packs/dsa/bank-w01-w04.js` (lines 1–1162: Warm-Up Diagnostic `dsa-diag-01..08`, all 8 W1 items, W1 Checkpoint `dsa-w01-chk` Variants A/B/C, plus W1 Coach topics `big_o` and `benchmark`), and `pyquest/packs/dsa/manifest.js` (W1 metadata).

### 1.1 Verification Checklist & Verbatim Evidence

| Criterion | Status | Verbatim Evidence & Concrete Verification |
|---|---|---|
| **1. Zero OOP prerequisite** | **PASS** | `w1/index.html:100`: *"You do **not** need Python classes or `set` yet — we teach `set` from scratch below and Python classes next week in Week 2."* `w1/index.html:81`: *"this week uses plain functions, lists, dictionaries, and Python's built-in `set`."* `bank-w01-w04.js:796` (`dsa-w01-chk`): *"a pure-function coding task graded on the server (no Python classes yet)."* Verified all 8 diagnostic items (`dsa-diag-01..08`), all 4 HTML labs (`Lab 1.1`–`Lab 1.4`), all 6 written exercises, all 6 self-check items, all 3 CORE missions, all 3 PRACTICE missions, both CHALLENGE missions, and all 3 Checkpoint coding tasks (`filter_allowed_ids`, `count_unique_alerts`, `first_over_threshold`): **zero `class` definitions, zero `self`, zero dunder methods**. |
| **2. `set` introduced from scratch** | **PASS** | `w1/index.html:219–290` (Section 1.3): introduces `set` conceptually as unique items in an internal hash table ("an array of buckets where Python computes a numeric fingerprint called a `hash` to jump directly to the right bucket"), provides a visual list-scan vs hash-set-jump ASCII diagram (`lines 225–231`), a 6-row syntax reference table (`set()` vs `{}` warning, `set(known)` upfront $O(n)$ expected build cost, `.add()`, `.discard()` vs `.remove()` `KeyError`, `in`, and hashable keys `int`/`str`/`tuple` vs mutable `list` `TypeError`), plus an 11-line plain-loop code example (`lines 279–290`). |
| **3. Big-O gradual ($O(1), O(n), O(n^2)$ first; gentle preview of $O(\log n) / O(n \log n)$)** | **PASS** | `w1/index.html:162–205`: doubling table covers **only** $O(1)$, $O(n)$, and $O(n^2)$ across $n = 50, 100, 200, 400$ ($\times 1$, $\times 2$, $\times 4$). `w1/index.html:214–217` (Forward Preview callout): *"Later in the semester you will build two intermediate curves between $O(1)$ and $O(n^2)$: **$O(\log n)$ (logarithmic)** adds only about $+1$ step when $n$ doubles (you will build Binary Search in **Week 6**), and **$O(n \log n)$ (linearithmic)** grows slightly more than $2\times$ when $n$ doubles (you will build Merge Sort in **Week 7**). You do not need $\log_2 n$ formulas this week — focus on spotting flat ($O(1)$), doubling ($O(n)$), and quadrupling ($O(n^2)$)."* In PyQuest W1 quizzes (`dsa-w01-trace-scan`, `dsa-w01-prac-growth-classes`, `dsa-w01-chk-v0-q1`, `v2-q1`) and Self-Check Q2, $O(\log n)$ and $O(n \log n)$ appear strictly as distractors, never as required calculations. |
| **4. Simple, clear English for international 2nd-year Mechatronics students** | **PASS** | Short, direct sentences; every CS term is glossed parenthetically on first use (e.g., `w1/index.html:131`: *"a **linear scan** (checking each slot in line until a match appears or the list ends)"*; `line 160`: *"**Big-O notation** (an upper-bound scaling shorthand)"*). Exit Question (`lines 927–934`) requires plain English with zero Python syntax. |
| **5. Genuine engineering motivation** | **PASS** | `w1/index.html:74–75`: *"A factory assembly controller runs a **50 ms scan cycle**. On every cycle, it receives **10,000 incoming sensor IDs** and must check each one against a registry of **5,000 active fault codes** to decide whether to halt the conveyor. Checking one ID inside a Python `list` can inspect up to 5,000 items. Repeating that 10,000 times requires up to **50,000,000 comparisons per cycle** — blowing straight past the 50 ms budget."* Section 05 (`lines 693–739`) extends this genuinely to double-firing/bouncing-switch detection (`find_duplicate_ids`) in $O(n)$ expected without `sorted()`. |
| **6. Honest operation-count terminology (no "prove" or "exact CPU" overclaims)** | **PASS** *(1 tiny polish title)* | `w1/index.html:638`: *"PyQuest's Complexity Lab computes an **estimated operation count** combining Python bytecode steps with built-in cost rules inside one fixed runtime. It removes laptop-speed noise so scaling curves look clear, but it is **not** exact CPU instructions and testing finite sizes gives **empirical evidence**, not a formal mathematical proof."* Section 4.4 (`lines 632–686`) explicitly separates 4 tools (Big-O analysis, educational cost model, batched `time.perf_counter()`, and embedded MCU/PLC hardware timing). Upfront `set` build cost is tracked explicitly in both the op-count widget (`set_build_only` + `set_build_plus_queries`) and Lab 1.3 (`set(ids_list)` inside the timed block). **Minor non-blocking polish:** `dsa-w01-prac-measurement-tools` (`bank-w01-w04.js:610`) has title `"Four Performance Tools: What Each One Proves"` even though the question's correct answer explicitly teaches that empirical runs do *not* prove Big-O. |
| **7. CORE realistic at ~35–50 minutes (45 min)** | **PASS** | CORE has 3 items totaling **45 min** (matching both `w1/index.html:53,749` and `bank-w01-w04.js`): (1) `dsa-w01-onboard` (`linear_scan_count`, 10 min — 6-line function already walked through in Section 1.1 & Lab 1.1), (2) `dsa-w01-trace-scan` (15 min — watch 4-element linear scan + 1 doubling MCQ), (3) `dsa-w01-measure-list-vs-set` (`count_active_faults`, 20 min — run slow starter, hoist `fault_set = set(known_faults)` before loop, classify growth). Realistic student completion time including Week 1 UI onboarding: **~35–45 min**. |
| **8. Zero hidden PRACTICE/CHALLENGE requirement in CORE or CHECKPOINT** | **PASS** *(minor note)* | Programmatically verified: zero CORE or CHECKPOINT items list any PRACTICE or CHALLENGE item in `prerequisites`. All concepts assessed in `dsa-w01-chk` Variants A/B/C (doubling growth table, `set()` / `.discard()` / `.add()`, `O(m*n)` vs `O(n+m)` expected, linear scan best/worst, batched `perf_counter` vs cost model, `filter_allowed_ids`, `count_unique_alerts`, `first_over_threshold`) are explicitly taught in `w1/index.html` Sections 1.1–1.3, 4.1–4.4, and Self-Check Q1–Q6. *(Note: CORE coding exercises only `set(known_faults)` and `in`, while `.add()`/`.discard()` are coded in PRACTICE `dsa-w01-prac-set-basics`; however, `.add()` and `.discard()` are taught directly in `w1/index.html` Section 1.3 + Self-Check Q5, and Checkpoint Variant B `dsa-w01-chk-v1-c1` explicitly instructs students to use `.add()` and `.discard()`, so there is no hidden prerequisite.)* |

### 1.2 Week 1 Verdict
**PASS.** Week 1 is cleanly scoped, genuinely motivated, free of OOP prerequisites, mathematically honest, and realistic for a 45-minute in-class CORE lab. All 4 runnable labs execute cleanly (`Lab 1.1`–`Lab 1.4`) and the `opcount-widget` preview matches `count_ops(n)` identically.

---

## Section 2: Sampled Later Weeks Deep Review (Section 17)

Every week below was reviewed directly from its actual `spring/dsa/wXX/index.html` and corresponding PyQuest items (CORE, PRACTICE, CHALLENGE, CHECKPOINT, and Coach topics). All runnable labs and `opcount-widget` previews in all 8 weeks executed cleanly with 100% preview match.

### Week 2 — Classes + `DynamicArray` (`w2/index.html` + `bank-w01-w04.js:1163–2262`)
- **Core question:** *Smooth transition from non-OOP Week 1?*
- **Strengths:**
  - Starts explicitly from zero OOP (`w2/index.html:51,100`), with a 7-row syntax guide (`class`, `__init__`, `self`, attributes, `__repr__`, `__len__`, `__getitem__`), an approachable 11-line `SensorReading` class, and a dedicated **Object References & Box-and-Arrow Mental Model** (`Section 1.2`, lines 194–215) connecting CP1 list aliasing directly to Week 3 node links.
  - CORE is well-paced at **4 items / 50 min**: `dsa-w02-classes-1` (`SensorReading`, 10m) $\to$ `dsa-w02-build-dynarray` (`DynamicArray`, 15m) $\to$ `dsa-w02-trace-dynarray` (10m) $\to$ `dsa-w02-measure-append-vs-insert0` (15m). `FaultRegistry` (`dsa-w02-classes-2`) and `pop()` are cleanly placed in PRACTICE.
  - Geometric doubling bound ($1 + 2 + 4 + \dots \le 2n - 2 < 2n$) vs $+k$ additive growth ($O(n^2)$) is clear, hand-traced (Worked Example 2.1), and empirically verified (`opcount-widget` exact match).
- **Concrete Defects Found:**
  1. **[RELEASE BLOCKER] `SensorReading.__repr__` contract mismatch between `w2/index.html` and PyQuest W2:**
     - `w2/index.html:185,192` and `Lab 2.1` (`lines 362,369`) write `self.value = float(value)` and `return f"SensorReading('{self.sensor_id}', {self.value}, '{self.unit}')"` (**with single quotes** around string fields).
     - PyQuest `dsa-w02-classes-1` (`bank-w01-w04.js:1177,1203,1237`), Checkpoint Variant B `dsa-w02-chk-v1-c1` (`line 2110`), and Coach `classes_primer` (`line 4253`) all require **no quotes**: `f"SensorReading({self.sensor_id}, {self.value}, {self.unit})"` (and store `self.value = value`).
     - **Impact:** A student following `w2/index.html` Lab 2.1 verbatim fails both `dsa-w02-classes-1` (CORE) and `dsa-w02-chk-v1-c1` (graded Checkpoint).
  2. **[NON-BLOCKING POLISH] `Lab 2.3` title claims `FaultRegistry` is used, but code uses raw `set()`:** `w2/index.html:689` is titled `"Lab 2.3: IMU Burst Logger combining SensorReading, DynamicArray & FaultRegistry"`, yet `IMUBurstLogger` (`line 739`) uses `self._shock_sensors = set()` and never defines or instantiates `FaultRegistry`.
  3. **[NON-BLOCKING POLISH] Internal redesign wording leaked to students:** `w2/index.html:89` (*"Relocate and wrap Week 1's `set` workflow..."*) and `line 356` (*"FaultRegistry (relocated from Week 1's pure-function `set`)"*).
  4. **[NON-BLOCKING POLISH] Missing Weekly Checkpoint reference in Section 06:** `w2/index.html` is the **only** week out of all 14 that does not mention its Weekly Checkpoint (`dsa-w02-chk`) in Section 06.
- **Verdict:** **CONDITIONAL PASS** (smooth transition from Week 1 overall; fix Blocker #1 before release).

### Week 3 — References + `Node` + `LinkedList` (`w3/index.html` + `bank-w01-w04.js:2264–3252`)
- **Core question:** *Object-reference preparation solid?*
- **Strengths:**
  - Directly extends Week 2 Section 1.2's box-and-arrow preview (`a -> [10 | *] -> [20 | None]`) into `Node(value, next_node=None)` and `LinkedList`.
  - Explicitly drills the #1 linked-list failure mode (overwriting `head`/`a.next` before linking `new_node.next`) across Section 1.1, `dsa-w03-trace-pointers` (Watch & Fix), `dsa-w03-predict-lost-pointer` (self-cycle trap), Common Mistakes, Self-Check Q1, and Checkpoint Variant A `dsa-w03-chk-v0-q2`.
  - `delete_all` consecutive-head stripping (`while self.head is not None and self.head.value == value`) and interior non-advancing pointer logic are hand-traced clearly (Worked Example 3.1), and 3-pointer in-place `reverse()` is hand-traced cleanly (Worked Example 3.2).
  - Non-throwing `pop_head() -> None` contract is consistent across HTML, CORE, PRACTICE, and CHECKPOINT. Optional `self.tail` extension is explained cleanly without overloading CORE (4 items / 50 min).
- **Minor Observation (Non-Blocking Polish):**
  - `w3/index.html` Lab 3.2 (`lines 673–692`) implements `RobotTrail` via composition (`self._chain = LinkedList()`), whereas PyQuest `dsa-w03-build-robot-trail` (`bank-w01-w04.js:2427`) and Checkpoint Variants B/C (`lines 3105,3221`) store `self.head` and `self._size` directly on `RobotTrail` (so Trace It can visualize `trail` directly). Public methods match 100% and PyQuest starters provide `__init__` and `record()`, so students are not blocked.
  - Also contains the highest concentration of the word `"canonical"` (7 times).
- **Verdict:** **PASS.**

### Week 4 — Stack + Queue + Ring Buffer (`w4/index.html` + `bank-w01-w04.js:3254–4229`)
- **Core question:** *Cognitive load manageable?*
- **Strengths:**
  - Behavior-first framing cleanly motivates three distinct access patterns from three concrete factory-cell failures: CNC interleaved brackets `([)]` (LIFO `Stack`), `list.pop(0)` $O(n^2)$ stall (FIFO `collections.deque`), and fixed-RAM ISR sensor stream (`RingBuffer` with modulo wrap-around and `_size`).
  - **CORE cognitive load is well controlled** at 4 items / 50 min: coding is limited to just two structures (`Stack` + `validate_gcode_brackets` [15m], `RingBuffer` [15m]) plus Trace `RingBuffer` [10m] and 1 conceptual MCQ on `list.pop(0)` [10m]. `JobQueue` (`collections.deque`) is placed in PRACTICE, and `DualStackUndo` is placed in CHALLENGE — keeping in-class load manageable even during Project Milestone 1 (`w04_naive`) due week.
  - Section 1.3 explicitly contrasts Python-style `Stack` (`IndexError` on empty) against embedded non-throwing `RingBuffer` (`bool` / `item | None`), preventing contract confusion.
- **Concrete Polish Observations (Non-Blocking):**
  1. **`RingBuffer` internal attribute name differs between HTML and PyQuest:** `w4/index.html` (`lines 144,244,347,775`) names the backing array `self._data` (and raises `ValueError` for `capacity < 1`), whereas PyQuest `dsa-w04-build-ringbuffer`, `dsa-w04-trace-ringbuffer`, `dsa-w04-prac-ring-edges`, `dsa-w04-chk-v1-c1`, and `manifest.js` SANDBOX_EXAMPLES all name it `self._buf` (with `max(1, capacity)`). Because PyQuest starters pre-populate `self._buf`, students writing inside the starter are fine, but copy-pasting method bodies from Lab 4.2 into PyQuest would raise `AttributeError` on `_data`. Aligning `w4/index.html` to `self._buf` is an easy win.
  2. **Imprecise wording in `dsa-w04-chk` prompt (`bank-w01-w04.js:3864`):** states *"a hidden-test class implementation from Week 4 CORE"*, while Variant C (`dsa-w04-chk-v2-c1`) asks for `JobQueue` (`collections.deque`), which is practiced in PRACTICE (`dsa-w04-prac-deque-queue`) rather than CORE. Since `JobQueue` is a tiny 10-line wrapper explicitly taught in `w4/index.html` Section 1.4 + Lab 4.3 + Self-Check Q4 and its starter imports `deque` and sets `self._q = deque()`, it is fair as a checkpoint item — only the banner phrase *"from Week 4 CORE"* is slightly inaccurate.
- **Verdict:** **PASS** (cognitive load well-managed by CORE/PRACTICE/CHALLENGE scoping; minor non-blocking polish on `_data` vs `_buf` and checkpoint prompt wording).

### Week 8 — Hash Table (`w8/index.html` + `bank-w05-w09.js:2541–3483`)
- **Core question:** *Dictionary $\to$ hashing bridge clear & natural?*
- **Strengths:**
  - Opening Problem (`w8/index.html:74`) opens directly from students' existing CP1/CP2 habit (*"You already write `device_data[device_id]` in Python... How can Python jump straight to that key without scanning every stored key one by one?"*).
  - Section 1.1 ("The 10-Line Direct-Bucket Idea (Before Full Classes!)") introduces `ord(ch)` from scratch and shows `stable_hash` + `buckets = [[] for _ in range(8)]` in 10 lines before building full classes — an exceptionally natural bridge from `dict` to hash-table internals.
  - Teaches `__contains__` explicitly (including why checking `self.get(key) is not None` fails when a stored value is `None`), distinguishes `load_factor()` ($\alpha = n/m$) from `effective_load()` ($\alpha_{\text{eff}} = (n+t)/m$), and keeps all complexity qualifiers strictly honest ($O(1)$ expected, $O(n)$ worst-case, $O(1)$ amortized expected for `put` with rehash, $O(n+m)$ for range queries).
  - CORE (4 items / 50 min) builds `stable_hash` $\to$ `ChainingHashTable` $\to$ watches linear-probing tombstones $\to$ measures list scan vs hash lookup; coding `LinearProbingHashTable` is cleanly staged in PRACTICE (`dsa-w08-prac-linear-probing`).
- **Concrete Defects Found:**
  1. **[RELEASE BLOCKER] Factual contradiction in `w8/index.html` Section 05 (`Applied Scenario` vs `Lab 8.3`):**
     - `w8/index.html:569` (Applied Scenario callout): *"Technicians occasionally retire a faulty sensor and register its replacement — showing both $O(1)$ expected lookup **and safe tombstone handling** when sensors are hot-swapped."*
     - `w8/index.html:580–662` (`Lab 8.3`): implements and runs **`ChainingHashTable`**, whose `delete()` calls `bucket.pop(i)` (`line 628`) and has **zero tombstones** (tombstones exist exclusively in open addressing / `LinearProbingHashTable`).
     - **Impact:** Directly contradicts Section 1.2 and undermines a core misconception explicitly tested in `dsa-w08-prac-concept-loadfactor` (`bank-w05-w09.js:2942`, distractor: *"Tombstones are only counted in chaining tables, never in linear probing"*). Fixable in 1 line (`line 569` wording, or switching `Lab 8.3` to `LinearProbingHashTable`).
  2. **[NON-BLOCKING POLISH] Internal storage layout differs between HTML and PyQuest for `LinearProbingHashTable`:** `w8/index.html` Lab 8.2 uses parallel arrays `self._keys` / `self._vals` and module-level `_DELETED`, while PyQuest `dsa-w08-prac-linear-probing` and `dsa-w08-trace-tombstone` use a single tuple array `self._slots` and class attribute `self._DELETED`. Public API matches 100% and PyQuest starters provide `__init__`. *(Also note in `Lab 8.2:437–441`, updating existing `"S5"` triggers `_rehash(22)` because `(size + tombstones + 1)/11 > 0.5` is checked before key lookup, printing `alpha=0.18 | effective_load=0.18` right after asserting `effective_load() > load_factor()` — harmless, as rehashing clears tombstones, though slightly surprising output for a reader.)*
- **Verdict:** **CONDITIONAL PASS** (excellent `dict` $\to$ hashing bridge; fix Blocker #2 in `w8/index.html:569` before release).

### Week 9 — Heap (`w9/index.html` + `bank-w05-w09.js:3485–4387`)
- **Core question:** *Complete-binary-tree & array-index preparation sufficient before W10?*
- **Strengths:**
  - **Exemplary pre-W10 preparation:** Prior Knowledge (`w9/index.html:100`) reassures students (*"You do **not** need formal tree pointer classes yet — the 5-minute mini-primer right below teaches all tree vocabulary needed for array-backed heaps, and Week 10 introduces linked trees"*).
  - Section 1.1 ("5-Minute Mini-Primer: Complete Binary Tree & Array-Index Arithmetic", `lines 129–179`) teaches all 6 foundational tree terms from scratch (`root`, `parent & children`, `leaf` vs `internal`, `level`, `complete binary tree`, `height` $h = \lfloor \log_2 n \rfloor$), displays a synchronized tree + 0-indexed flat list visual diagram, gives the exact index formulas (`(i-1)//2`, `2*i+1`, `2*i+2`, leaves at `i >= n//2`), and follows with an 11-line `is_min_heap` check.
  - PyQuest CORE starts with `dsa-w09-predict-heap-indices` (10m dedicated index-formula warm-up) *before* asking students to build `MinHeap` (15m), trace sift-up/sift-down (10m), and measure list scan vs `heapq` (15m) = 50m total.
  - 100% contract alignment between `w9/index.html` and PyQuest across `MinHeap`, `heapify_list(items)` (non-mutating plain list), and `WeldingTaskScheduler` (`(priority, seq, job_id)` FIFO tie-breaking). Zero hidden prerequisites in CORE or CHECKPOINT.
- **Verdict:** **PASS** (model week; zero blockers or structural defects).

### Week 12 — Graph + BFS/DFS (`w12/index.html` + `bank-w10-w14.js:1919–2873`)
- **Core question:** *Representation clarity (adjacency list vs matrix) strong?*
- **Strengths:**
  - Exceptional representation clarity: Section 1.1 (`lines 131–149`) shows a 5-node sensor graph, its adjacency list (`2E = 10` entries), and its $5 \times 5$ adjacency matrix (`25` cells) **side by side**, followed by an 11-line plain-dict builder.
  - Section 4.1 (`lines 354–391`) compares memory, edge check, neighbor iteration, full BFS/DFS/components, and sparse vs dense fit with honest `$O(1)$ expected` qualifiers on `visited = set()`.
  - Section 4.2 (`opcount-widget`) and CORE `dsa-w12-measure-adj-list-vs-matrix` empirically contrast sparse adjacency-list BFS ($O(V + E)$) against matrix BFS ($O(V^2)$) directly on real graphs.
  - Explicitly drills the `bfs_visited_late` (mark on enqueue vs pop) bug across Section 1.2, Worked Example 12.2 (diamond graph), Lab 12.2 (`16` vs `25` enqueues on a 4x4 mesh), CORE `dsa-w12-trace-bfs-late-visited`, Self-Check Q3, and Checkpoint Variant A.
  - Explicit Year 3 AA scope note (`w12/index.html:155`) defers weighted shortest paths, topological sort, and MSTs cleanly.
  - 100% method contract match between `w12/index.html` `Graph` and PyQuest W12 CORE/CHECKPOINT.
- **Verdict:** **PASS** (strong representation clarity and zero blockers).

### Week 13 — Robot-Grid BFS (`w13/index.html` + `bank-w10-w14.js:2875–3772`)
- **Core question:** *BFS shortest-path claims strictly unweighted & AA boundary clear?*
- **Strengths:**
  - **Strict unweighted scope & crystal-clear AA boundary throughout:**
    - `w13/index.html:161–165` (Section 1.4 callout): *"Week 13 focuses strictly on **unweighted 4-neighbor occupancy grids** where every move costs $1$ step — guaranteeing that plain BFS finds the fewest moves. When terrain cells have different costs (e.g., smooth concrete = $1\text{ s}$, narrow doorway = $3\text{ s}$, steep ramp = $6\text{ s}$)... Weighted shortest paths and heuristics belong to third-year Algorithm Analysis (AA): **Dijkstra's algorithm**... and **A* search**."*
    - Reinforced with a concrete $2 \times 3$ weighted-mud counterexample in Exercise 6 (`lines 624–630`), Exit Question (`lines 667–671`), Self-Check Q4 (`lines 713–721`), CORE `dsa-w13-trace-grid-wave` (`bank-w10-w14.js:3056`), PRACTICE `dsa-w13-prac-unweighted-boundary` (`lines 3141–3183`), and Checkpoint Variant A `dsa-w13-chk-v0-q2` (`lines 3470–3491`). **Zero unweighted-vs-weighted overclaims anywhere in HTML or PyQuest.**
  - Clean implicit-graph presentation (`0` = free, `1` = obstacle, plain-`list` `free_neighbors`, `parent = {start: None}` double-duty visited + back-pointer map, explicit negative-index bounds guard warning).
  - CORE is focused at **3 items / 45 min** (`RobotGrid`, `shortest_path` + `shortest_grid_path`, Trace wave expansion).
- **Minor Observations (Non-Blocking Polish):**
  - `dsa-w13-chk-v2-q1` (`bank-w10-w14.js:3668`) asks a conceptual MCQ on multi-source dock BFS complexity ($O(R \cdot C)$). Multi-source BFS is taught explicitly in `w13/index.html` Section 1.3, Lab 13.1, Table 4.1, and Summary #4, though its coding exercise is in CHALLENGE (`dsa-w13-chal-multi-dock`); acceptable as a lecture-taught conceptual check, with zero coding dependency on CHALLENGE.
  - `Lab 13.2` (`w13/index.html:425–505`) repeats the full 55-line `RobotGrid` implementation already built in `Lab 13.1` just to print a 3x5 ASCII distance grid (mild code duplication due to independent Pyodide cells).
- **Verdict:** **PASS.**

### Week 14 — Project Integration (`w14/index.html` + `bank-w10-w14.js:3774–4627` + `projects/index.html` + `projects-catalog.js`)
- **Core question:** *Do students justify choices rather than merely using many structures?*
- **Strengths:**
  - **Strongly justification-driven — NOT structure-stuffing:**
    - `w14/index.html:238–250` and `spring/dsa/projects/index.html:107–122` center project evaluation on the **8 Engineering Justification Questions**: (1) What data/sizes? (2) Most frequent hot-path ops? (3) Exact structure chosen? (4) Honest Big-O with qualifiers? (5) Concrete alternative considered? (6) Exact reason that alternative was rejected? (7) `assert` edge-case verification? (8) Measured before-vs-after `ops` + batched `perf_counter()` evidence **including upfront build break-even**.
    - Worked Example 14.1 (`lines 259–277`) computes the exact break-even threshold ($m \gtrsim 20$ queries) for sorting + indexing 100,000 unsorted logs, and the Exit Question (`lines 777–783`) explicitly asks students to explain why plain linear scans **beat** `FastLogIndexer` when running only 2 queries!
    - Worked Example 14.2 (`lines 281–295`) dissects a weak claim (*"My plot proves my indexer is $O(1)$ fast"*) and models a rubric-aligned defense.
    - Section 4.2 (`opcount-widget`) genuinely shuffles timestamps, counts real merge-sort comparisons + dict build ops (`indexed_build_and_sort`), and adds them to `indexed_queries` inside `indexed_total`.
    - PyQuest W14 CORE is deliberately lighter (**3 items / 35 min**) to protect the 2-hour live presentation session, and explicitly tests workload-to-structure justification (`dsa-w14-concept-ds-selection`), honest upfront build measurement (`dsa-w14-measure-indexer-vs-scan`), and honest capstone claims (`dsa-w14-prac-honest-benchmark`, `dsa-w14-chk-v0-q2`, `dsa-w14-chk-v2-q2`).
    - Verified `projects/index.html` & `projects-catalog.js`: every project starts from a Week 4 naive list baseline (`w04_naive`) and upgrades only the measured bottlenecks across milestones (`w07_improve1`, `w09_improve2`, `w12_graph`, `w14_bench`), culminating in a mandatory live presentation with unseen data and live code modification.
- **Minor Observations (Non-Blocking Polish):**
  - Overuse of the word `"honest"` (**15 times** in `w14/index.html` alone — see Section 3).
  - `w14/index.html:236` mentions `"four archived legacy notebooks in web/Week_05_P1..P4"` (internal repo-migration note that can be omitted or shortened for students).
  - Minor internal attribute naming difference in `FastLogIndexer`: `w14/index.html` Lab 14.1 uses `self._ordered` / `self._times`, while PyQuest `dsa-w14-build-log-indexer` starter uses `self._by_ts` / `self._ts_keys` (public methods match 100% and starter implements `_ensure_sorted`).
- **Verdict:** **PASS.**

---

## Section 3: Cross-14-Week Repetition & Natural Flow Audit (Section 18)

All 14 lesson files (`spring/dsa/w1/index.html` through `spring/dsa/w14/index.html`, totaling ~45,750 prose words / ~2,744 prose sentences) were inspected both programmatically and by eye.

### 3.1 Exact Repeated-Sentence Metrics Across All 14 Weeks

- **Total prose volume per week:** 2,775–4,343 words (mean: 3,268 words; balanced across all 14 weeks; zero stub or padded-empty weeks).
- **Consistent pedagogical rhythm:** Every week has all 8 numbered sections (`#concepts`, `#trace`, `#implementation`, `#cost`, `#engineering`, `#pyquest`, `#summary`, `#exit-check`), exactly 2 Worked Examples, 2–4 runnable Pyodide cells, 1 real instrumented `opcount-widget`, 6 leveled written exercises, 4 Common Mistakes, 5 Key Takeaways, 1 plain-English Exit Question, 6 Self-Check items, and 1 Project Studio / Milestone box.
- **Exact repeated `<p>` paragraphs across $\ge 2$ weeks:** **Only 5 total** — and **all 5 are functional UI widget instructions or course-policy footers (zero copy-pasted teaching prose!)**:

| Exact Repeated Paragraph / UI Line | Weeks Present | Count | Classification |
|---|---|---|---|
| `Answer each question and click Check (or Check all at the bottom) to reveal the worked explanation.` | W01–W08 | 8 | UI widget instruction (expected) |
| `Answer each question and click Check (or Check all) to reveal the worked explanation.` | W09–W14 | 6 | UI widget instruction (minor W1–8 vs W9–14 split) |
| `Filter by difficulty while studying. All difficulty levels appear automatically when you print this page.` | W01–W08 | 8 | UI filter instruction (expected) |
| `Filter by difficulty while studying. All exercises appear automatically in print view.` | W09–W13 | 5 | UI filter instruction (minor W1–8 vs W9–14 split) |
| `Semester project milestones are submitted in PyQuest across 5 checkpoints (Weeks 4, 8, 11, 13, and 14), alongside random 3–4 minute studio demos and your Week 14 live presentation.` | W01–W08 | 8 | Course policy footer (fine; W9–14 customize per milestone) |

- **Near-duplicate non-identical prose sentences (Jaccard word similarity $\ge 0.62$, $\ge 8$ unique tokens, cross-week):** **64 pairs total**, ALL falling into just 4 predictable navigation/chrome categories:
  1. Phase eyebrow subtitles (`Week 12/13/14 · Phase 5: Graphs, Robot Grids & Capstone`)
  2. Section 06 PyQuest lane intros (`Complete/Finish CORE during the 1-hour in-class lab (45/50 minutes total), then ... PRACTICE and CHALLENGE outside class.`) — appears in 11/14 weeks
  3. Project Studio box intros (`Use this week's 1-hour supervised project studio to...`, `Complete and submit Milestone N ... in PyQuest this week:`) — appears in 8/14 weeks
  4. Exit Question prompt frame (`In 2–3 plain sentences, explain...`) — appears in 14/14 weeks (intentional consistent rubric cue for international students)
- **HTML-to-PyQuest Parity across all 14 weeks:** **14/14 weeks** match CORE item counts and CORE minutes identically (`45m` W1/W5/W6/W13, `50m` W2/W3/W4/W7/W8/W9/W10/W11/W12, `35m` W14); **0** nonexistent PyQuest IDs in any HTML file; **0** CORE or CHECKPOINT items with hidden PRACTICE/CHALLENGE prerequisites.

### 3.2 Subtle Template Repetition & Author-Jargon Leakage Found

While instructional prose is genuinely original per week and free of AI-slop filler paragraphs, our cross-14-week keyword & structural audit surfaced three concrete stylistic patterns worth noting:

1. **Overhaul/author meta-vocabulary echoing into student text (Non-Blocking Polish):**
   - **`canonical`:** **30 occurrences across W02–W14** (`W02:2, W03:7, W04:3, W05:3, W06:1, W07:2, W08:1, W09:1, W10:1, W11:2, W12:3, W13:2, W14:2`), appearing in **16 of 35 lab titles** (e.g., `"Canonical Node & LinkedList"`, `"Canonical MinHeap"`, `"Canonical RobotGrid"`) and 4 `"Below is our canonical..."` Section 03 openings (W09, W12, W13, W14). To students, "canonical" reads like internal curriculum-spec terminology rather than plain English.
   - **`honest`:** **33 occurrences across 13 of 14 weeks**, peaking at **15 occurrences in W14 alone** (`"Honest Upfront-Sort Scaling"`, `"Honest Cost Breakdown"`, `"Honest Operation-Counting Experiment"`, `"Honest Complexity Qualifiers"`, `"Honest Complexity Bounds"`). Great engineering principle, slightly repetitive adjective when repeated 15 times on one page.
   - **Migration/checklist artifacts:** `relocated` (`w2/index.html:89,356`), `unifies` / `unified` (`w3/index.html:952`, `w4/index.html:273`), `(no lambda)` in a lab title (`w6/index.html` Lab 6.2), and `archived legacy notebooks in web/Week_05_P1..P4` (`w14/index.html:236`).
2. **Engineering scenarios check (noun-swapping vs structural motivation):**
   - **PASS across all 14 weeks.** Every week's Opening Problem and Section 05 Applied Scenario is structurally coupled to the exact algorithmic trade-off being taught — not noun-swapped boilerplate:
     - W01: 50 ms scan cycle / 10k $\times$ 5k fault checks & bouncing-switch duplicate burst (`list` vs `set`)
     - W02: 6-axis encoder parallel-list bug & 1 kHz IMU newest-first shift explosion (`class` + `DynamicArray`)
     - W03: 6-DOF teach-pendant front undo trail & waypoint unlinking (`LinkedList` + `RobotTrail`)
     - W04: CNC interleaved brackets `([)]`, `list.pop(0)` stall, fixed-RAM vibration ISR (`Stack`, `deque`, `RingBuffer`)
     - W05: Arbitrary-depth robot arm Bill of Materials (BOM) mass sum (recursion + call stack)
     - W06: 500k timestamped motor-drive endurance log range replay (`bisect` / $O(\log n + k)$)
     - W07: Nearly-sorted CAN-bus jitter vs unsorted calibration log + stable multi-key job sort (Insertion vs Merge Sort)
     - W08: 64-sensor string tag calibration directory & hot-swap deletion (`stable_hash`, chaining, linear probing) *(modulo the Section 05 tombstone-vs-chaining mismatch flagged as Blocker #2)*
     - W09: Multi-station welding cell priority preemption with FIFO tie-breaking (`MinHeap` / `heapq`)
     - W10: Mobile manipulator power-up (pre-order) / power-down (post-order) sequencing & CNC expression trees
     - W11: Dynamic voltage setpoint range monitor & sorted-PLC-export degenerate-chain trap (BST $O(h)$)
     - W12: 1,000-node sparse factory relay mesh, cut-cable component audit & 4x4 mesh `bfs_visited_late` queue flooding
     - W13: $40 \times 40$ warehouse AGV occupancy grid & multi-dock distance map (unweighted BFS vs AA weighted terrain)
     - W14: 500k unsorted PLC overcurrent replay balancing upfront sort + dict build vs repeated queries (`FastLogIndexer`)
3. **Zero-value / redundant sections check:**
   - **No section across W01–W14 adds zero value.** All 8 sections serve distinct pedagogical roles (concept $\to$ trace $\to$ code+assert $\to$ complexity+opcount $\to$ applied scenario $\to$ PyQuest+exercises $\to$ summary $\to$ exit+self-check+project).
   - The **single mildest redundancy** across all 14 weeks is **`w13/index.html` Lab 13.2** (Section 05), which re-pastes the exact same 55-line `RobotGrid` class from Lab 13.1 (Section 03) solely to print a 3x5 ASCII dock-distance grid (and similarly `w8/index.html` Lab 8.3 re-pastes 58 lines of `ChainingHashTable` to wrap a 6-line `calibrate_reading` function). Because Pyodide cells execute in isolated namespaces, re-defining classes in Section 05 is a technical necessity rather than a structural flaw, so no section needs removal.

### 3.3 Cross-14-Week Repetition Verdict
**PASS.** Each of the 14 weeks flows naturally with genuine, structurally motivated engineering problems and zero copied teaching boilerplate. Only light non-blocking copy polish is suggested (trimming author jargon like `canonical`/`relocated` and repeating `honest` in W14).

---

## Section 4: Concrete Actionable Findings (`RELEASE BLOCKER` vs `NON-BLOCKING POLISH`)

### RELEASE BLOCKERS (Must Fix Before Production Release — 2 Concrete Items)

1. **[BLOCKER-1] `SensorReading.__repr__` & `self.value` mismatch between `w2/index.html` and PyQuest Week 2 (`dsa-w02-classes-1`, `dsa-w02-chk-v1-c1`)**
   - **Location:** `spring/dsa/w2/index.html` lines 185, 192 (Section 1.1) and lines 362, 369, 412 (`Lab 2.1`); vs `pyquest/packs/dsa/bank-w01-w04.js` lines 1177, 1203, 1237 (`dsa-w02-classes-1`), line 2110 (`dsa-w02-chk-v1-c1`), and line 4253 (`coach.topics.classes_primer`).
   - **Defect:** `w2/index.html` teaches `return f"SensorReading('{self.sensor_id}', {self.value}, '{self.unit}')"` (with single quotes) and casts `self.value = float(value)`, whereas PyQuest CORE, Checkpoint Variant B, and Coach all grade against unquoted `f"SensorReading({self.sensor_id}, {self.value}, {self.unit})"` and uncast `self.value = value`. A student who follows the official lecture code verbatim fails both Week 2 CORE and Checkpoint Variant B.
   - **Action:** Update `w2/index.html` lines 185, 192, 362, 369 to store `self.value = value` and return `f"SensorReading({self.sensor_id}, {self.value}, {self.unit})"` (matching PyQuest CORE, Checkpoint, and Coach verbatim).

2. **[BLOCKER-2] Factual contradiction in `w8/index.html` Section 05 (`ChainingHashTable` described as showing "safe tombstone handling")**
   - **Location:** `spring/dsa/w8/index.html` line 569 (`Applied Scenario` callout) vs lines 580–662 (`Lab 8.3: Calibration Directory with ChainingHashTable`).
   - **Defect:** Line 569 states that the hot-swap example demonstrates *"both $O(1)$ expected lookup **and safe tombstone handling** when sensors are hot-swapped"*, but Lab 8.3 uses **`ChainingHashTable`** (which removes items with `bucket.pop(i)` and has **zero tombstones**). Tombstones apply only to open addressing (`LinearProbingHashTable`), and PyQuest `dsa-w08-prac-concept-loadfactor` (`bank-w05-w09.js:2942`) explicitly tests students against the misconception that chaining tables use tombstones.
   - **Action:** Either update line 569 to say *"and safe deletion and re-insertion when sensors are hot-swapped (or `_DELETED` tombstone handling if backed by `LinearProbingHashTable`)"*, OR swap Lab 8.3 to use `LinearProbingHashTable` so it actually demonstrates tombstones.

---

### NON-BLOCKING POLISH (Safe to Release Without, Recommended Cleanups — 6 Concrete Items)

1. **[POLISH-1] `w2/index.html` `Lab 2.3` title falsely mentions `FaultRegistry`:**
   - `spring/dsa/w2/index.html:689` (`data-title="Lab 2.3: IMU Burst Logger combining SensorReading, DynamicArray &amp; FaultRegistry"`): `IMUBurstLogger` (`line 739`) uses a raw `set()`, not `FaultRegistry`. Rename title to `... &amp; set` (or use `FaultRegistry`).
2. **[POLISH-2] Add missing Weekly Checkpoint line to `w2/index.html` (and ID to `w1/index.html`):**
   - `spring/dsa/w2/index.html` Section 06 is the only week out of 14 that omits `dsa-w02-chk`. Add `<p><strong>Weekly Checkpoint:</strong> <code>dsa-w02-chk</code> &mdash; Week 2 Checkpoint &middot; Python Classes &amp; DynamicArray (15 min).</p>` matching W03–W14 (and optionally include `<code>dsa-w01-chk</code>` in `w1/index.html:781`).
3. **[POLISH-3] Align minor internal attribute names between HTML labs and PyQuest starters (priority: W4 `RingBuffer`):**
   - `w4/index.html` (`lines 144,244,347,775`): `self._data` vs PyQuest W4 + `manifest.js` `self._buf` (highest polish value, since students often inspect Lab 4.2 while coding `dsa-w04-build-ringbuffer`).
   - Secondary (lower impact because PyQuest starters scaffold `__init__`): W3 `RobotTrail` (`self._chain` vs `self.head`), W8 `LinearProbingHashTable` (`_keys`/`_vals` vs `_slots`), W14 `FastLogIndexer` (`_ordered`/`_times` vs `_by_ts`/`_ts_keys`).
4. **[POLISH-4] Remove leaked internal overhaul/author jargon from student-facing text:**
   - `w2/index.html:89,356`: remove `"Relocate and "` and `"(relocated from Week 1's pure-function set)"`.
   - `w3/index.html:952` (`"unifies"`), `w4/index.html:273` (`"unified"`), `w6/index.html` Lab 6.2 title (`"(no lambda)"`), `w14/index.html:236` (`"four archived legacy notebooks in web/Week_05_P1..P4"`).
   - Trim repeated `"canonical"` (30 occurrences across W02–W14, 7 in W03, 16 lab titles) and vary `"honest"` in `w14/index.html` (15 occurrences on one page).
5. **[POLISH-5] Minor PyQuest prompt/title accuracy tweaks:**
   - `pyquest/packs/dsa/bank-w01-w04.js:610` (`dsa-w01-prac-measurement-tools`): rename title `"Four Performance Tools: What Each One Proves"` $\to$ `"Four Performance Tools: What Each One Measures (and Does Not Prove)"`.
   - `pyquest/packs/dsa/bank-w01-w04.js:3864` (`dsa-w04-chk` prompt): replace *"a hidden-test class implementation from Week 4 CORE"* with *"a hidden-test Week 4 class implementation"* (since Variant C `JobQueue` is in Week 4 PRACTICE / HTML Lab 4.3 rather than CORE).
6. **[POLISH-6] Standardize W01–W08 vs W09–W14 UI microcopy (optional):**
   - Harmonize `"Check (or Check all at the bottom)"` (W01–W08) vs `"Check (or Check all)"` (W09–W14), and `"All difficulty levels appear automatically when you print this page."` (W01–W08) vs `"All exercises appear automatically in print view."` (W09–W14).

---

## Pre-Production Fixes Verified

- **`CONTENT-B1` (CLOSED):** Updated `SensorReading` in `spring/dsa/w2/index.html` (Section 1.1 table/snippet, Lab 2.1, Lab 2.3) to store `self.value = value` and return unquoted `f"SensorReading({self.sensor_id}, {self.value}, {self.unit})"` with exact `assert repr(r) == "SensorReading(J1, 92.5, deg)"`, matching PyQuest `dsa-w02-classes-1`, `dsa-w02-chk-v1-c1`, and Coach `classes_primer` 1-to-1.
- **`CONTENT-B2` (CLOSED):** Updated `spring/dsa/w8/index.html` Section 05 Applied Scenario wording to state accurately that Lab 8.3 uses `ChainingHashTable` (`bucket.pop(i)` with **zero tombstones**), clearly contrasted with `LinearProbingHashTable` in Lab 8.2 (`_DELETED` tombstones).
- **High-Value Polish (CLOSED):** Cited `dsa-w01-chk` in `w1/index.html` Section 06; added `dsa-w02-chk`, aligned Lab 2.3 title (`& set`), and removed leaked `relocated` wording in `w2/index.html`; aligned `RingBuffer` backing list `self._data` → `self._buf` across `w4/index.html`; trimmed `(no lambda)` from Lab 6.2 title in `w6/index.html`; removed archived `web/Week_05_P1..P4` note from `w14/index.html`; updated `dsa-w01-prac-measurement-tools` title (`"What Each One Shows"`) and `dsa-w04-chk` prompt (`"from Week 4"`) in `pyquest/packs/dsa/bank-w01-w04.js`.
- **Cross-Audit Blockers (`DIFF-B1`, `XP-B1`, `XP-H1`, `XP-H2`):** Also **CLOSED** and re-verified across all runnable `[data-py-cell]` labs and `[data-opcount]` previews.
