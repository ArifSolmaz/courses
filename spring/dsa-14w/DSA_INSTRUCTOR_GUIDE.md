# Data Structures & Algorithms (DSA) — Instructor Teaching Guide

**Course:** Data Structures and Algorithms with Python for Mechatronics Engineering (ISTUN, Year 2 Spring, 14 Weeks)  
**Weekly Schedule:** `3 h / week` (`1 h lecture & hand-tracing` · `50 m PyQuest CORE` · `1 h supervised project studio + random 3–4 min demos`)  
**Canonical Surfaces:** Interactive Web Lessons (`spring/dsa/w1/`–`w14/`), Companion Colab Notebooks (`spring/dsa/notebooks/Week_01.ipynb`–`Week_14.ipynb`), 12 Semester Projects (`spring/dsa/projects/`), Exam Prep (`spring/dsa/exam-prep/`), Full-Course Print Packet (`spring/dsa/print.html`), and **PyQuest DSA** (`/courses/pyquest/dsa/`, Weeks 1–14 live).

---

## 1. Course Architecture & Curriculum Narrative (`CP1 -> CP2 -> DSA -> AA`)

Returning Year 2 Spring students arrive after at least a full Fall semester gap since Year 1 Spring CP2. Respecting what CP1 and CP2 actually teach prevents Day-1 attrition:

| Stage | Course | What Students Already Know (`ASSUME` / `QUICK REFRESH`) | Hard Boundary (Do **NOT** Assume or Pull In) |
| :--- | :--- | :--- | :--- |
| **Year 1 Fall** | **CP1** (`fall/cp1/`) | Variables, `if`/`elif`/`else`, `for`/`while`, `list` indexing/slicing/aliasing (`W6`), `dict` & `tuple` (`W7`), strings (`W8`), `def`/`return`/scope (`W9–10`), `try`/`except`/`raise` (`W11`), CSV/files (`W12`), basic 2D lists/NumPy/Matplotlib (`W13`). | **0% Python `class`/OOP**, **0% dedicated `set` lesson**, **0% recursion**, **0% `perf_counter()`**, **0% Big-O**. |
| **Year 1 Spring** | **CP2** (`spring/cp2/`) | Pure functions, `None` mutable-default sentinel (`W2`), 6-step decomposition (`W3`), `dict` counters (`W4`), CSV/JSON schemas (`W5`), cleaning (`W6`), NumPy (`W7`), Matplotlib `fig, ax` (`W8`), dedicated **`assert` unit testing** (`W9`), `time.perf_counter()` & informal $O(n)$ vs $O(n^2)$ doubling (`W10`), `src/` modules (`W11`). | **0% Python `class`/OOP**, **0% dedicated `set` lesson**, **0% recursion**, **0% `deque`/`bisect`/`heapq`/`yield`/`@property`**. |
| **Year 2 Spring** | **DSA** (`spring/dsa/`, `pyquest/dsa/`) | **This course:** `set` from scratch (W1, **zero OOP**); minimal Python object model from scratch (W2); `DynamicArray`, `LinkedList`, `Stack`, `Queue`/`deque`, `RingBuffer`, recursion & first-look `dict` memoization, binary search & `bisect`, Insertion & Merge Sort, hash tables, `MinHeap`/`heapq`, `TreeNode`, `BST`, unweighted `Graph` BFS/DFS, 2D `RobotGrid` BFS, `FastLogIndexer`. | No formal $(c, n_0)$/$\Omega$/$\Theta$ proofs or Master theorem; no DP tables/Bellman equations; no weighted shortest paths (Dijkstra, A*), MSTs, topological sort, or NP-completeness. |
| **Year 3 Fall** | **AA** (`aa/`) | Engineering time/memory-budget analysis, then **W9 Dijkstra**, **W10 A\***, **W11 DFS cycles & topological sort**, **W12 Kruskal/MST**, **W13 Grid DP & Bellman**, **W14 TSP & P vs NP** (+ formal asymptotics in `aa/reference/`). | Hand off cleanly at W5 (memoization) and W13 (unweighted 4-neighbor grid BFS). |

---

## 2. Semester Rhythm & In-Class Operational Playbook

### 2.1 Standard Weekly 3-Hour Block (Weeks 1–6, 8–13)

| Block | Duration | Instructor Routine |
| :--- | :---: | :--- |
| **Hour 1 — Lecture & Hand-Tracing** | `55–60 min` | 1. **5 min:** Engineering Opening Problem (real robot/CNC/sensor bottleneck).<br>2. **15 min:** Draw the Visual Mental Model on the board (use the ≤72-ch diagrams below) and explain **only** genuinely new concepts.<br>3. **15 min:** Trace by Hand *before* coding (students predict rows on paper before revealing `.wex-steps`).<br>4. **15 min:** Live-code the canonical class/function + `# --- Tests with assert ---` block.<br>5. **5–10 min:** Inspect the honest `[data-opcount]` curve & pose the conceptual Exit Question. |
| **Hour 2 — PyQuest CORE Block** | `50–60 min` | Every week's PyQuest **CORE** deck is capped at **35–50 minutes** (3–4 items) so students finish inside class without overflow. Walk the room, watch for students stuck on Trace It / Measure It, and point struggling students to the built-in Learning Coach or CP1/CP2 Review Mode. |
| **Hour 3 — Supervised Project Studio & Random Demos** | `55–60 min` | First **15–20 min:** Draw **4–5 students at random** for **3–4 minute live demos** (show code, trace one method, answer 1 complexity/measurement question). Remaining **40 min:** Circulate while students work on their current project studio prep or milestone (`w04_naive`, `w07_improve1`, `w09_improve2`, `w12_graph`, `w14_bench`). |

### 2.2 Midterm Week (Week 7 / 8) & Final Week (Week 14)

- **Midterm Scope:** Covers **Weeks 1–7** (`syllabus.html`, `exam-prep/midterm.html`, `manifest.js` Week 7 `midterm: true`).
- **Midterm Presentations & Week 14 Live Presentations (`~2 h` for all students):**
  - Every student runs their own random-draw project **live on an unseen dataset given on the spot** and completes **one live code modification** (e.g., changing a tie-breaker, adding a counter, adjusting a range bound, or reporting a new summary field).
  - **Week 14 CORE is deliberately light (`35 min`, 3 items)** so lecture synthesis + CORE never collides with the 2-hour live presentation block.
- **Unified Assessment Policy (consistent across `syllabus.html`, `index.html`, `projects/index.html`, `exam-prep/index.html`, `content.md`):**
  - **Written & Practical Exams:** **50% Midterm (W1–W7)** + **50% Final (W1–W14)** within the exam component (exact institutional exam-vs-project split is published on the LMS each term).
  - **Semester Project:** **30%** PyQuest milestones (5 milestones) + **30%** random weekly 3–4 min demos + **40%** final live presentation. **Mandatory Pass Rule:** without passing the final live presentation, the project does not pass.
  - **Ungraded Study Tools:** Weekly web lessons, Colab notebooks, worked exercises, and the Week 1 CP1+CP2 Warm-Up Diagnostic (`counts_toward_grade: false`).

---

## 3. Using the 4-Tool Measurement Model Honestly in Class

Never tell students that PyQuest's `count_ops` measures *"exact CPU operations"* or that a finite benchmark *"proves"* Big-O. Consistently reinforce the four separate tools from `DSA_MEASUREMENT_MODEL.md` (embedded directly in Week 1 and PyQuest's Complexity Lab note):

1. **Analytical Big-O (The Math):** Proves asymptotic scaling for all $n \ge n_0$. Always insist on the qualifier on the board and in demos:
   - `set` / `dict` / hash tables → **`O(1)` expected** (`O(n)` worst-case under hash collisions; `O(1)` amortized expected on insert with rehash).
   - `DynamicArray.append` / `list`-backed `Stack.push` → **`O(1)` amortized** (`O(n)` worst-case on a resize copy).
   - Unbalanced `BST` → **`O(h)`** (`O(log n)` balanced / `O(n)` worst-case degenerate chain).
   - Two-input & output-sensitive bounds → **`O(m · n)`** vs **`O(n + m)` expected**, **`O(log n + k)`**, **`O(n + k log k)`**.
2. **Educational Operation-Cost Model (`self.ops` & PyQuest Complexity Lab):** Manual `ops += 1` counters in notebooks/projects and PyQuest's hybrid estimator (**CPython bytecode opcodes via `sys.settrace` + synthetic AST cost bumps for common built-ins**). Great for noise-free empirical verification inside a fixed runtime, **not** exact CPU cycles and **not** mathematical proof. Warn students about known estimator blind spots (`del a[0]`, slicing `a[1:]`, `x in deque`, `sorted(gen)` are uninstrumented in PyQuest's AST rewriter — always pair measurements with Big-O reasoning!).
3. **Batched Wall-Clock Timing (`time.perf_counter()`):** Real elapsed seconds on the student's machine. Always batch lookups (`for _ in range(1000): ...`) because browser Pyodide/WASM coarsens `performance.now()` to ~0.1–1 ms; never use `time.time()`.
4. **Embedded Real-Time Deadlines (MCU / PLC WCET):** On a 1 kHz STM32/ESP32 motor loop (1 ms deadline), **worst-case latency matters more than average-case**. One $O(n)$ resize or GC pause can crash hardware — motivating fixed-RAM worst-case $O(1)$ `RingBuffer`s.

---

## 4. Diagnostic, Refresher Routing & Running the 12-Project Track

### 4.1 Week 1 CP1+CP2 Warm-Up Diagnostic & Weekly `"Need a refresher?"` Callouts
- **First 10 minutes of Week 1 Hour 2:** Have every student complete `#diagnostic` (`dsa-diag-warmup`, 8 ungraded MCQ items: `dsa-diag-01..08` covering CP1 variables, conditionals, loops, list aliasing vs slice copy, dict `.get()`, CP2 `None` sentinel default, pure decomposition, dict tally pipeline). **Zero `class` or `set` questions** appear in the diagnostic because both are taught from scratch in DSA.
- **How to act on diagnostic results:** Students missing CP1 W1–W14 or CP2 W1–W4 items click straight into PyQuest **Review Mode** (`review-bridge.js`). For CP2 W5–W11 topics (`csv/json`, `matplotlib`, `assert`, `perf_counter`, `modules`), PyQuest CP2 W5–W14 are not yet live — direct students to the active web refresher links inside every weekly page's collapsible **"Need a refresher?"** box (`spring/cp2/w5/`–`w11/`).

### 4.2 12-Project Random Draw, 5 Milestones & 8-Question Justification Rubric
- **Random Draw (Week 1 Studio):** Assign each student 1 of the 12 specs in `spring/dsa/projects/` (`robot-scheduler`, `gcode-editor`, `sensor-indexer`, `warehouse-robot`, `vibration-spike`, `parts-inventory`, `fast-log-indexer`, `factory-network`, `elevator-controller`, `welding-queue`, `teach-pendant`, `parcel-conveyor`). Remind students that website samples are **public practice samples**; PyQuest grades on each student's **fixed private dataset** (no solutions are posted).
- **5 Actual PyQuest Milestones (do NOT create phantom deadlines in prep weeks):**
  - **W1–W3 Studio Prep:** Draw project, parse CSV/grid format, design class skeleton & starter `assert`s (no PyQuest submission).
  - **Milestone 1 (`w04_naive`, Due W4):** Working naive Python `list` baseline + op-count table across 3+ sizes $n$.
  - **W5–W6 Studio Prep:** Trace Milestone 1 bottlenecks, sketch sorting/binary-search/hash upgrade (no PyQuest submission).
  - **Milestone 2 (`w07_improve1`, Start W7 / Due W8 + Midterm live demo):** Sorting + binary search or hash-table upgrade. *(Point P05 `vibration-spike` and P10 `welding-queue` students directly to the 10-line Monotonic Deque / Monotonic Stack Pattern Hint callouts built into their project specs!)*
  - **Milestone 3 (`w09_improve2`, Start W9 / W10 prep / Due W11):** Min-Heap and/or BST upgrade.
  - **Milestone 4 (`w12_graph`, Start W12 / Due W13):** Unweighted BFS/DFS graph or 2D grid routing integration.
  - **Milestone 5 (`w14_bench`, Submit before/during W14 session):** Final before-vs-after benchmark curves + live presentation on unseen data.
- **The 8 Engineering Justification Questions (use verbatim in random demos & W14 rubric):**
  1. *What data are you storing?* (fields, key types, input sizes $n, m, V, E, R \times C$)
  2. *Which operations run most frequently?* (the hot path)
  3. *Which data structure or algorithm did you choose?*
  4. *Why does it fit those operations?* (honest qualified Big-O: expected, amortized, $O(h)$)
  5. *What alternative structure did you consider?*
  6. *Why did you reject that alternative?* (scaling cliff, shifts, memory, dynamic updates)
  7. *How did you verify correctness with `assert` tests?* (empty, single, duplicates, ties, missing, blocked)
  8. *What measured evidence supports your choice?* (`self.ops` curves + batched `time.perf_counter()`, including upfront build break-even)

---

## 5. Week-by-Week Teaching Playbook (Weeks 1–14)

---

### Week 01 — Measuring Cost, Growth & Python `set` (Zero OOP)

> **Golden Rule for Week 1:** Write **ZERO `class` definitions** on the board, in live code, or in student exercises. OOP starts cleanly in Week 2.

#### 1. Minimum Learning Outcome
Every passing student must count linear-scan inspections across best/average/worst/empty cases, match empirical doubling behavior ($\times 1, \times 2, \times 4$) to $O(1), O(n), O(n^2)$, use Python's `set` (`set()`, `.add()`, `.discard()`, `in`) to replace an $O(m \cdot n)$ repeated list search with an $O(n + m)$ expected lookup, and verify pure functions with `assert`.

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 loops, `list` indexing, `dict`, `def`/`return`, CP2 `assert` (`spring/cp2/w9/`).
- **QUICK REFRESH:** `time.perf_counter()` batch timing (`spring/cp2/w10/`), Matplotlib `fig, ax` (`spring/cp2/w8/`), list aliasing (`fall/cp1/web/Week_06.html`). Run ungraded `#diagnostic` (`dsa-diag-01..08`, ≤8 min) at the start of Hour 2.

#### 3. New Concepts
- Dominant-operation counting (`steps += 1`) vs wall-clock timing (`time.perf_counter()`) vs analytical Big-O vs MCU WCET (4-tool Measurement Model).
- Gradual doubling intuition: flat ($\times 1$) $\to O(1)$, doubles ($\times 2$) $\to O(n)$, quadruples ($\times 4$) $\to O(n^2)$ (brief non-assessed preview of $O(\log n)$ for W6 and $O(n \log n)$ for W7).
- **Python `set` taught from scratch:** `set()` vs `{}`, `.add()`, `.discard()` vs `.remove()`, uniqueness, hashability (ints/strings/tuples OK; lists not hashable), upfront $O(n)$ expected build cost + $O(1)$ expected lookup ($O(n)$ worst-case under collisions).

#### 4. What to Draw on the Board
```text
50 ms Factory Fault Scan: m incoming IDs vs n known fault codes
--------------------------------------------------------------------
1) Plain list scan:  for x in incoming:  if x in known_list: ...
   known_list = [F10, F14, F22, ..., F99]   <- scans up to n slots!
   Total work = m * n checks  ->  O(m * n)  (O(n^2) when m ~= n)

2) Build set ONCE, then look up m times:
   known_set = set(known_list)              <- upfront build: O(n) exp
   for x in incoming:  if x in known_set:   <- each check:   O(1) exp
   Total work = n + m steps   ->  O(n + m) expected (O(n) when m ~= n)

Doubling Rule (2x input size n -> 2n):
   O(1): ~1x   |   O(n): ~2x   |   O(n^2): ~4x
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
def linear_scan_count(ids, target):
    steps = 0
    for item in ids:
        steps += 1
        if item == target:
            return True, steps
    return False, steps

def count_active_faults_set(incoming_ids, known_faults):
    fault_set = set(known_faults)  # Build ONCE: O(n) expected
    hits = 0
    for code in incoming_ids:      # m checks * O(1) expected
        if code in fault_set:
            hits += 1
    return hits

# --- Tests with assert ---
assert linear_scan_count(["S1", "S2", "S3"], "S1") == (True, 1)
assert linear_scan_count(["S1", "S2", "S3"], "S3") == (True, 3)
assert linear_scan_count(["S1", "S2", "S3"], "S9") == (False, 3)
assert linear_scan_count([], "S1") == (False, 0)
assert count_active_faults_set(["F1", "OK", "F2", "F1"], ["F1", "F2"]) == 3
assert count_active_faults_set([], ["F1"]) == 0
```

#### 6. Common Misconceptions
- **Trap:** Writing `{}` for an empty set or calling `.remove(code)` when `code` may be missing.  
  *Say in class:* `"{} is always an empty dict in Python. Write set() for an empty set, and use .discard(code) when an ID might already be cleared so you don't crash with KeyError."`
- **Trap:** Putting `set(known_faults)` *inside* the `for code in incoming_ids:` loop.  
  *Say in class:* `"Rebuilding set(known) inside the loop pays O(n) on every iteration — you just wrote O(m * n) with extra overhead! Build the set once before the loop."`
- **Trap:** Saying *"set lookup is always O(1)"* or *"our plot proves O(n)"*.  
  *Say in class:* `"Say O(1) expected — hash collisions can degrade a lookup to O(n) worst-case. And our plot gives empirical evidence on tested sizes; Big-O analysis is the math."`

#### 7. Optional Material (Skip If Tight)
- Matplotlib plot customization in Lab 1.2 (keep the pre-built `[data-opcount]` widget instead) and set comprehensions (explicitly avoided in W1). Never introduce formal $(c, n_0)$ inequalities or log-log slopes here (belongs to Year 3 AA).

#### 8. PyQuest CORE Workload (`45 min` total + `≤8 min` ungraded diagnostic)
- Ungraded warm-up: `#diagnostic` (`dsa-diag-01`..`dsa-diag-08`, 8 MCQ items, 0 `class`/0 `set`).
- `dsa-w01-onboard` (`code`, `10m`): `linear_scan_count` step counter.
- `dsa-w01-trace-scan` (`trace_structure`, `15m`, `st:array`): Watch It trace of pure-function linear scan on a list.
- `dsa-w01-measure-list-vs-set` (`measure_ops`, `20m`): `count_active_faults` (`O(m·n)` vs `O(n+m)` expected, tested at $m = n$).
- Standalone visual lab: `#complexity-lab` Preset 1 (`list vs set lookup`).

#### 9. Expected Checkpoint (`dsa-w01-chk`, 15 min, 3 randomized variants — ZERO OOP)
- **v0:** `q1` Growth class from op table · `q2` Safe `set()` & `.discard()` · `c1` (`code`) `Filter Allowed Sensor IDs with a Set`.
- **v1:** `q1` Two-input cost `O(m·n)` vs `O(n+m)` expected · `q2` Linear scan best vs worst case · `c1` (`code`) `Count Active Unique Alerts with a Set`.
- **v2:** `q1` Single-pass expected `O(1)` set lookup growth · `q2` 4 measurement tools distinction · `c1` (`code`) `First Reading Over Threshold`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (30m):** `dsa-w01-prac-set-basics`, `dsa-w01-prac-growth-classes`, `dsa-w01-prac-measurement-tools`.
- **CHALLENGE (30m):** `dsa-w01-chal-beat-duplicates` (first-repeat order in genuine $O(n)$ expected — ask them why adding `sorted(dups)` raises worst-case to $O(n + k \log k)$!), `dsa-w01-chal-measure-nested` (triangular $n(n-1)/2 = O(n^2)$).
- **AA Preview:** Mention that formal $(c, n_0)$ proofs and $\Theta$/$\Omega$ tight bounds are covered in Year 3 AA (`aa/reference/`).

---

### Week 02 — Python Object Model & `DynamicArray`

#### 1. Minimum Learning Outcome
Every passing student must write a Python class from scratch (`class`, `__init__`, `self`, instance attributes, methods, `__repr__`, `__len__`, `__getitem__`), draw box-and-arrow object-reference diagrams, build `DynamicArray` with capacity doubling and a plain `capacity()` method (no `@property`), and explain why doubling yields $O(1)$ amortized `append` vs $O(n^2)$ total for `+1` growth or repeated `insert(0)`.

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 functions/exceptions (`raise IndexError`), CP2 `None` mutable-default sentinel (`spring/cp2/w2/`) & `assert` (`spring/cp2/w9/`), DSA W1 `set` & doubling rules.
- **QUICK REFRESH:** CP1 W6 list aliasing (`alias = raw` vs `raw[:]`) — directly bridged into object references on the board.

#### 3. New Concepts
- **Minimal Python Object Model (100% NEW):** `class`, `__init__`, `self`, attributes, methods, `__repr__`, `__len__`, `__getitem__` with `IndexError` bounds guard (no `@property`, no unexplained `!r`).
- Box-and-arrow object-reference mental model (bridging list aliasing to Week 3 `Node.next`).
- Contiguous array slots (`[None] * cap`), logical `_size` vs physical `_capacity`, capacity doubling (`_resize(self._capacity * 2)`), total copies $\le 2n - 2 < 2n \implies O(1)$ amortized `append` ($O(n)$ worst-case resize), vs $O(n)$ shift on `insert(0)`.

#### 4. What to Draw on the Board
```text
1) Object References (Bridge from CP1 aliasing -> W3 Node):
   r1 = SensorReading("J1", 45.0)
   r1 ──► [SensorReading | sensor_id="J1", value=45.0, unit="deg"]
   alias = r1   (both arrows point to the SAME object!)

2) DynamicArray Doubling (initial_capacity=2, append 10, 20, 30):
   Start:  _size=0, _capacity=2   [ None | None ]
   +10,20: _size=2, _capacity=2   [  10  |  20  ]  <- FULL!
   +30:    allocate 2*2=4 slots, copy 2 items (copies=2, resizes=1):
           _size=3, _capacity=4   [  10  |  20  |  30  | None ]
   Valid indices: 0 .. _size-1  (index 3 raises IndexError!)
   Total copies after n appends <= 2n - 2 < 2n  ->  O(1) amortized!
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
class DynamicArray:
    def __init__(self, initial_capacity=2):
        self._data = [None] * initial_capacity
        self._size = 0
        self._capacity = initial_capacity
        self.resizes = 0
        self.copies = 0

    def __len__(self):
        return self._size

    def capacity(self):
        return self._capacity

    def __getitem__(self, index):
        if index < 0 or index >= self._size:
            raise IndexError("index out of range")
        return self._data[index]

    def _resize(self, new_capacity):
        new_data = [None] * new_capacity
        for i in range(self._size):
            new_data[i] = self._data[i]
            self.copies += 1
        self._data = new_data
        self._capacity = new_capacity
        self.resizes += 1

    def append(self, value):
        if self._size == self._capacity:
            self._resize(self._capacity * 2)
        self._data[self._size] = value
        self._size += 1

    def to_list(self):
        return [self._data[i] for i in range(self._size)]

# --- Tests with assert ---
arr = DynamicArray(2)
for v in [10, 20, 30, 40, 50]:
    arr.append(v)
assert len(arr) == 5 and arr.capacity() == 8
assert arr[0] == 10 and arr[4] == 50
assert arr.resizes == 2 and arr.copies == 6  # 2 + 4
assert arr.to_list() == [10, 20, 30, 40, 50]
```

#### 6. Common Misconceptions
- **Trap:** Omitting `self` in method parameters (`def append(value):`) or writing `_size += 1` without `self.`.  
  *Say in class:* `"Python automatically passes the object as the first argument — that's self. Without self., you are creating a local variable that disappears when the method ends."`
- **Trap:** Writing `def __init__(self, initial_codes=set()):` in `FaultRegistry`.  
  *Say in class:* `"Remember CP2 Week 2! Default mutable containers are created ONCE and shared across every robot instance. Always default to None and create a fresh set() inside __init__."`
- **Trap:** Confusing `len(arr)` (`_size`) with `arr.capacity()` (`_capacity`) or saying `append` is worst-case $O(1)$.  
  *Say in class:* `"Slot 3 may exist in _data as None, but if _size is 3, index 3 MUST raise IndexError. And append is O(1) amortized — one resize still costs O(n), which matters on a 1 kHz motor controller!"`

#### 7. Optional Material (Skip If Tight)
- Shrinking at 1/4 capacity (Exercise 5 thrashing analysis) and `IMUBurstLogger` plotting demo if `DynamicArray` live-coding runs long. Never introduce `@property` or inheritance.

#### 8. PyQuest CORE Workload (`50 min` total)
- `dsa-w02-classes-1` (`build_structure`, `10m`, `cls:SensorReading`): First class from scratch.
- `dsa-w02-build-dynarray` (`build_structure`, `15m`, `cls:DynamicArray`): Capacity doubling, `__len__`, `__getitem__`, `capacity()`, `to_list()`.
- `dsa-w02-trace-dynarray` (`trace_structure`, `10m`, `st:dynamic_array`): Watch It cell doubling trace.
- `dsa-w02-measure-append-vs-insert0` (`measure_ops`, `15m`): Amortized `append()` vs `insert(0)` shifts.
- Standalone visual labs: `#trace-it` Preset 1 (`DynamicArray (resize)`) & `#complexity-lab` Preset 2 (`append() vs insert(0)`).

#### 9. Expected Checkpoint (`dsa-w02-chk`, 15 min, 3 randomized variants — ZERO `@property`)
- **v0:** `q1` Cost of `list.insert(0, x)` · `q2` Doubling capacity prediction · `c1` (`build_structure`) `Build DynamicArray Core`.
- **v1:** `q1` Doubling copy total (`< 2n`) across $n$ appends · `q2` Purpose of `self` · `c1` (`build_structure`) `Build SensorReading Class`.
- **v2:** `q1` Indexed array read complexity · `q2` Dunder `__len__` & `__getitem__` trace · `c1` (`build_structure`) `Build DynamicArray with Resizes & to_list`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (40m):** `dsa-w02-classes-2` (`FaultRegistry` relocated from W1), `dsa-w02-prac-dynarray-pop` (clearing vacated slot to `None`), `dsa-w02-concept-amortized`, `dsa-w02-prac-trace-bounds`.
- **CHALLENGE (35m):** `dsa-w02-chal-beat-plus1` (`*2` vs `+1` growth), `dsa-w02-chal-insert-at` (shift counter).
- **AA Preview:** Formal accounting & potential-function amortized proofs belong to Year 3 AA.

---

### Week 03 — Linked Lists & Pointer Rewiring

#### 1. Minimum Learning Outcome
Every passing student must build `Node(value, next_node=None)` and singly `LinkedList` (`prepend`, `append`, `contains`, `pop_head() -> None`, `delete`, `delete_all`, `insert_after`, `to_list`, `__len__`), rewire pointers in safe order without creating a self-loop, and explain the $O(1)$ front-insert vs $O(n)$ random-index trade-off against `DynamicArray`.

#### 2. Prerequisite Assumptions
- **ASSUME:** W2 minimal Python classes & box-and-arrow object references, CP1 `while` loops (`fall/cp1/web/Week_05.html`), CP2 `assert`.
- **QUICK REFRESH:** CP1 W6 aliasing — draw `cur = self.head` explicitly as copying an arrow, not copying a node.

#### 3. New Concepts
- Chained node objects (`Node(value, next_node=None)`) scattered in memory rather than contiguous slots.
- Pointer rewiring discipline: always connect the *outgoing* arrow (`new_node.next = self.head`) **before** overwriting `self.head`.
- `prev`/`cur` traversal for `delete(value)` and consecutive-head `while` loop for `delete_all(value)`.
- Optional `self.tail` pointer extension (`append` drops from $O(n)$ to $O(1)$ worst-case, while `delete_last` stays $O(n)$).

#### 4. What to Draw on the Board
```text
Safe Prepend (insert 5 before [10 -> 20 -> None]):
  BEFORE:  head ──► [10 | •]──►[20 | None]
           new  ──► [ 5 | None]

  STEP 1:  new.next = self.head        (link outgoing arrow FIRST!)
           new  ──► [ 5 | •]──►[10 | •]──►[20 | None]
  STEP 2:  self.head = new             (now move head safely)
           head ──► [ 5 | •]──►[10 | •]──►[20 | None]

BUG if reversed (self.head = new; new.next = self.head):
           head ──► [ 5 | •]──┐   (SELF-CYCLE! [10 -> 20] LOST!)
                       ▲──────┘
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
class Node:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node

class LinkedList:
    def __init__(self):
        self.head = None
        self._size = 0

    def __len__(self):
        return self._size

    def prepend(self, value):
        new_node = Node(value, self.head)  # Step 1: link outgoing first
        self.head = new_node               # Step 2: move head
        self._size += 1

    def pop_head(self):
        if self.head is None:
            return None
        val = self.head.value
        self.head = self.head.next
        self._size -= 1
        return val

    def delete_all(self, value):
        removed = 0
        while self.head is not None and self.head.value == value:
            self.head = self.head.next
            self._size -= 1
            removed += 1
        cur = self.head
        while cur is not None and cur.next is not None:
            if cur.next.value == value:
                cur.next = cur.next.next
                self._size -= 1
                removed += 1
            else:
                cur = cur.next
        return removed

    def to_list(self):
        out, cur = [], self.head
        while cur is not None:
            out.append(cur.value)
            cur = cur.next
        return out

# --- Tests with assert ---
ll = LinkedList()
assert ll.pop_head() is None
for x in [7, 20, 7, 10, 7]:
    ll.prepend(x)                 # [7, 10, 7, 20, 7]
assert ll.delete_all(7) == 3
assert ll.to_list() == [10, 20] and len(ll) == 2
assert ll.pop_head() == 10 and ll.to_list() == [20]
```

#### 6. Common Misconceptions
- **Trap:** Writing `self.head = new_node; new_node.next = self.head`.  
  *Say in class:* `"Draw both lines on paper! As soon as you move self.head, the right-hand side points to new_node itself — you just created an infinite loop and dropped the entire old list."`
- **Trap:** Using `if` instead of `while` for matching head nodes in `delete_all`, or advancing `cur = cur.next` even after deleting `cur.next`.  
  *Say in class:* `"Test on [7, 7, 10] and [10, 7, 7]! Only advance cur when you did NOT delete cur.next, otherwise you skip over the second 7."`
- **Trap:** Assuming linked lists are always faster than arrays in real code.  
  *Say in class:* `"Linked lists beat arrays at O(1) front insertion without shifts, but lose on O(n) indexing and cache locality because nodes live scattered in heap memory."`

#### 7. Optional Material (Skip If Tight)
- In-place 3-pointer `reverse()` (covered in CHALLENGE `dsa-w03-chal-reverse-inplace`), `self.tail` edge-case updates, and Floyd's slow/fast cycle detection (strictly optional challenge — never core).

#### 8. PyQuest CORE Workload (`50 min` total)
- `dsa-w03-build-linked-list` (`build_structure`, `15m`, `cls:LinkedList`): `Node` + core `LinkedList`.
- `dsa-w03-trace-pointers` (`trace_structure`, `10m`, `st:linked_list`): Watch & Fix broken head pointer rewire.
- `dsa-w03-build-robot-trail` (`build_structure`, `15m`, `cls:RobotTrail`): `record`, `undo`, `delete_waypoint`, `to_list`.
- `dsa-w03-predict-lost-pointer` (`predict`, `10m`): Self-cycle vs clean splice trace.
- Standalone visual lab: `#trace-it` Preset 2 (`LinkedList (pointers)`).

#### 9. Expected Checkpoint (`dsa-w03-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` Prepend complexity · `q2` Safe pointer splice order · `c1` (`build_structure`) `LinkedList` (`prepend` & `contains`).
- **v1:** `q1` Indexed access cost · `q2` Head pointer advance trace · `c1` (`build_structure`) `RobotTrail` (`record` & `undo`).
- **v2:** `q1` Search cost · `q2` Array vs linked list trade-off · `c1` (`build_structure`) `RobotTrail` with `delete_waypoint`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (35m):** `dsa-w03-prac-edge-delete` (`delete` & `delete_all`), `dsa-w03-prac-insert-after`, `dsa-w03-prac-trace-delete-head`.
- **CHALLENGE (35m):** `dsa-w03-chal-beat-prepend` (`O(1)` prepend vs `list.insert(0)`), `dsa-w03-chal-reverse-inplace` (3-pointer in-place reversal).
- **Project Studio Note:** Last prep week before Milestone 1 (`w04_naive`) — verify every student's project starter parses cleanly and has starter `assert`s.

---

### Week 04 — Stack, Queue, Deque & Ring Buffer *(Milestone 1 `w04_naive` Due)*

#### 1. Minimum Learning Outcome
Every passing student must match engineering workflows to LIFO `Stack`, FIFO `Queue` (`collections.deque`), and fixed-RAM circular `RingBuffer`, explain why bracket counters fail on `"([)]"` and why `list.pop(0)` causes $O(n^2)$ drains, and implement `Stack`, `validate_gcode_brackets`, `DualStackUndo`, `JobQueue`, and non-throwing `RingBuffer`.

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 `%` modulo (`fall/cp1/web/Week_02.html`), strings (`Week_08.html`), W2 `DynamicArray` shift cost, CP2 `assert`.
- **QUICK REFRESH:** Modulo wrap-around `(3 + 1) % 4 == 0` on the board before coding `RingBuffer`.

#### 3. New Concepts
- Behavior-first ADT design (interface vs backing structure): LIFO `Stack` (`push` $O(1)$ amortized on `list`, `pop`/`peek` raising `IndexError` on empty), `validate_gcode_brackets` + interleaved `"([)]"` counter-trap, and `DualStackUndo` (clearing `_redo` on every new `do()`).
- FIFO `JobQueue` using `collections.deque` (`append`, `popleft` $O(1)$ worst-case) vs `list.pop(0)` ($O(n)$ per pop $\to O(n^2)$ total).
- Non-throwing embedded-style fixed-capacity `RingBuffer(capacity)`: `enqueue(x) -> bool`, `dequeue() -> item | None`, `peek() -> item | None`, `items_in_order() -> list`, tracking `_head`, `_tail`, `_size` in fixed $O(C)$ RAM with worst-case $O(1)$ operations.

#### 4. What to Draw on the Board
```text
1) Why a counter fails on "([)]":
   Counters: '('+1, '['+1, ')'-1, ']'-1 -> 0 (FALSE PASS!)
   Stack:    push '(' -> push '[' -> see ')' != '[' -> REJECT!

2) RingBuffer(capacity=4) Wrap-Around:
   Enqueue A,B,C,D -> _head=0, _tail=0, _size=4:  [ A | B | C | D ]
   Dequeue A,B     -> _head=2, _tail=0, _size=2:  [ . | . | C | D ]
   Enqueue E       -> write at _tail=0, _tail=(0+1)%4=1, _size=3:
                      [ E | . | C | D ]
                        ^tail   ^head
   Notice: _head == _tail when empty (_size=0) AND when full (_size=cap)
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
class RingBuffer:
    def __init__(self, capacity):
        self._data = [None] * capacity
        self._capacity = capacity
        self._head = 0
        self._tail = 0
        self._size = 0

    def __len__(self): return self._size
    def is_empty(self): return self._size == 0
    def is_full(self): return self._size == self._capacity

    def enqueue(self, item):
        if self.is_full():
            return False
        self._data[self._tail] = item
        self._tail = (self._tail + 1) % self._capacity
        self._size += 1
        return True

    def dequeue(self):
        if self.is_empty():
            return None
        item = self._data[self._head]
        self._data[self._head] = None
        self._head = (self._head + 1) % self._capacity
        self._size -= 1
        return item

    def peek(self):
        return None if self.is_empty() else self._data[self._head]

    def items_in_order(self):
        return [self._data[(self._head + k) % self._capacity] for k in range(self._size)]

# --- Tests with assert ---
rb = RingBuffer(3)
assert rb.dequeue() is None
assert rb.enqueue("A") and rb.enqueue("B") and rb.enqueue("C")
assert rb.enqueue("D") is False
assert rb.dequeue() == "A" and rb.enqueue("D") is True
assert rb.items_in_order() == ["B", "C", "D"] and rb.peek() == "B"
```

#### 6. Common Misconceptions
- **Trap:** Testing `self._head == self._tail` to check whether a `RingBuffer` is empty.  
  *Say in class:* `"When you fill all 4 slots, _tail wraps back to 0 and equals _head again! That is why we store _size explicitly."`
- **Trap:** Forgetting to clear `self._redo` inside `DualStackUndo.do(action)`.  
  *Say in class:* `"Once you undo two robot jogs and then command a brand-new move, you started a new timeline — old redo commands would jump the arm into the wrong pose."`
- **Trap:** Using `list.pop(0)` for a queue because *"it's only one line of Python"*.  
  *Say in class:* `"One line of Python can hide an O(n) memory shift. Draining n sensor packets with pop(0) is O(n^2); use deque.popleft() or RingBuffer for worst-case O(1)."`

#### 7. Optional Material (Skip If Tight)
- Two-stack queue simulation (Exercise 5) and monotonic deque preview (save for P05 `vibration-spike` Pattern Hint / W14 challenge).

#### 8. PyQuest CORE Workload (`50 min` total)
- `dsa-w04-build-stack-gcode` (`build_structure`, `15m`, `cls:Stack`): LIFO `Stack` + `validate_gcode_brackets`.
- `dsa-w04-build-ringbuffer` (`build_structure`, `15m`, `cls:RingBuffer`): Non-throwing fixed-capacity ring buffer.
- `dsa-w04-trace-ringbuffer` (`trace_structure`, `10m`, `st:ring_buffer`): Watch It wrap-around trace.
- `dsa-w04-concept-pop0-trap` (`concept`, `10m`): `list.pop(0)` vs `deque.popleft()`.
- Standalone visual labs: `#trace-it` Preset 3 (`RingBuffer (wrap-around)`), `#complexity-lab` Preset 3 (`list.pop(0) vs deque.popleft()`), `#algo-arena` (`Stack & Queue Command Centre`).

#### 9. Expected Checkpoint (`dsa-w04-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` `deque.popleft()` complexity · `q2` LIFO vs FIFO trace · `c1` (`build_structure`) `Stack & G-Code Validator`.
- **v1:** `q1` Draining list with `pop(0)` · `q2` RingBuffer modulo wrap index · `c1` (`build_structure`) `Fixed-Capacity RingBuffer`.
- **v2:** `q1` RingBuffer complexity · `q2` Why bracket counters fail (`([)]`) · `c1` (`build_structure`) `FIFO JobQueue with deque`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (35m):** `dsa-w04-prac-gcode-edges`, `dsa-w04-prac-ring-edges`, `dsa-w04-prac-deque-queue`.
- **CHALLENGE (35m):** `dsa-w04-chal-beat-pop0` (FIFO `list` drain using `deque.popleft()`), `dsa-w04-chal-arm-undo-redo` (`DualStackUndo`).
- **Project Milestone 1 (`w04_naive`):** Due this week in `#projects` — confirm every student runs Preview Mode and submits their naive `list` baseline!

---

### Week 05 — Recursion, the Call Stack & First-Look Memoization

#### 1. Minimum Learning Outcome
Every passing student must identify the base case and strictly shrinking recursive step, trace push/pop call frames on Python's LIFO call stack (connecting directly to Week 4 `Stack`), write `factorial(n)` and nested-dict BOM `total_mass(part)`, and explain how `fib_memo(n, memo=None)` replaces exponential recomputation ($\approx 2^n$) with $O(n)$ calls using a safe `None` sentinel cache.

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 function scope (`Week_10.html`), nested dicts (`Week_07.html`), CP2 mutable default trap (`memo=None`, `spring/cp2/w2/`), DSA W4 LIFO `Stack`.
- **QUICK REFRESH:** Briefly re-verify why `def f(x, memo={}):` leaks state across calls before writing `fib_memo`.

#### 3. New Concepts
- Recursive problem decomposition: base case + strictly shrinking step toward base case.
- **Call-stack frames** as a real LIFO stack (`O(d)` stack-depth space cost, `RecursionError` on missing base case).
- Recursive nested-dictionary traversal (`total_mass(part)` where `part = {"name": str, "mass_g": float, "parts": [...]}`).
- **First-look memoization (`fib_memo(n, memo=None)`):** caching overlapping subproblems in a `dict` (`O(n)` calls + `O(1)` expected cache hits). Keep strictly as a first look — avoid tree jargon (`left spine`, `leaf`) and avoid underived $\phi^n$.

#### 4. What to Draw on the Board
```text
Call Stack for factorial(3) (LIFO — same as W4 Stack!):
  Push frames down:                 Pop return values back up:
  | factorial(1) -> base: 1  |      returns 1
  | factorial(2) -> 2 * ?    |  ->  2 * 1 = 2
  | factorial(3) -> 3 * ?    |  ->  3 * 2 = 6   (Peak depth = 3)
  +--------------------------+

Overlapping calls in fib_naive(4):  With memo dict (each computed ONCE):
         fib(4)                     memo = {0:0, 1:1, 2:1, 3:2, 4:3}
        /      \                    Calls drop from ~2^n to 2n-1 = O(n)
    fib(3)    fib(2)  <- REPEATED!
    /    \    /    \
  f(2)  f(1) f(1) f(0)
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
def total_mass(part):
    mass = part["mass_g"]
    for sub in part["parts"]:
        mass += total_mass(sub)
    return mass

def fib_memo(n, memo=None):
    if memo is None:
        memo = {}
    if n <= 1:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]

# --- Tests with assert ---
gripper = {"name": "gripper", "mass_g": 120, "parts": [
    {"name": "jaw_L", "mass_g": 45, "parts": []},
    {"name": "jaw_R", "mass_g": 45, "parts": []},
]}
arm = {"name": "arm", "mass_g": 500, "parts": [gripper]}
assert total_mass(gripper) == 210
assert total_mass(arm) == 710
assert fib_memo(0) == 0 and fib_memo(1) == 1 and fib_memo(10) == 55
assert fib_memo(35) == 9227465
```

#### 6. Common Misconceptions
- **Trap:** Writing `fib_memo(n - 1)` without passing `memo` down into recursive calls.  
  *Say in class:* `"If you forget to pass memo into the recursive calls, every call creates a brand-new empty dict and you silently fall right back into exponential time!"`
- **Trap:** Slicing a list inside recursion (`rec_sum(arr[1:])`).  
  *Say in class:* `"Slicing arr[1:] copies n-1 items on every frame, turning an O(n) sum into O(n^2) time and space. Pass an index idx + 1 instead."`
- **Trap:** Writing `def fib_memo(n, memo={}):`.  
  *Say in class:* `"Use memo=None and initialize memo = {} inside the body so calls stay isolated."`

#### 7. Optional Material (Skip If Tight)
- Fast exponentiation `fast_pow` and `max_bom_depth` (covered in Challenge `dsa-w05-chal-bom-deepest`). Never teach bottom-up DP tables or Bellman optimality (Year 3 AA W13).

#### 8. PyQuest CORE Workload (`45 min` total)
- `dsa-w05-trace-callstack` (`trace_structure`, `15m`, `st:call_stack`): Trace recursive frames on the stack.
- `dsa-w05-code-bom-mass` (`code`, `15m`): Recursive BOM `total_mass(part)`.
- `dsa-w05-measure-fib-memo` (`measure_ops`, `15m`): Naive recursion vs first-look `fib_memo`.
- Standalone visual lab: `#trace-it` Preset 4 (`Recursion Call Stack`).

#### 9. Expected Checkpoint (`dsa-w05-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` Peak call-stack depth for `factorial(5)` · `q2` Naive vs memoized Fibonacci growth · `c1` (`code`) `Recursive BOM Total Mass`.
- **v1:** `q1` Two rules for terminating recursion · `q2` Call stack LIFO discipline · `c1` (`code`) `Memoized fib_memo(n, memo=None)`.
- **v2:** `q1` Trace recursive return value · `q2` Space complexity of linear recursion · `c1` (`code`) `Count Total Parts in Nested BOM`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (30m):** `dsa-w05-prac-factorial`, `dsa-w05-prac-trace-basecase`, `dsa-w05-prac-concept-memo-trap`.
- **CHALLENGE (30m):** `dsa-w05-chal-beat-steps` (memoized actuator step sequences), `dsa-w05-chal-bom-deepest`.
- **AA Preview:** Full Dynamic Programming (state tables, recurrences, Bellman optimality) is taught in Year 3 **AA Week 13** (`aa/w13/`).

---

### Week 06 — Searching: Linear vs Binary & Formal $O(\log n)$

#### 1. Minimum Learning Outcome
Every passing student must formally derive and explain **$O(\log n)$ halving growth** (doubling $n$ adds only $+1$ comparison; $\lfloor \log_2 n \rfloor + 1$ max steps), write bug-free iterative `binary_search` and `lower_bound` with explicit loop invariants, use `bisect_left`/`bisect_right`, and evaluate the *"sort once, search many times"* break-even trade-off.

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 `while` loops (`Week_05.html`), tuple records (`Week_07.html`), DSA W2 contiguous $O(1)$ indexing vs W3 linked-list $O(n)$ indexing.
- **QUICK REFRESH:** Integer floor division `(lo + hi) // 2` and named key helpers (`def _get_ts(rec): return rec[0]` — do not rely on untaught `lambda`).

#### 3. New Concepts
- **Formal introduction of $O(\log n)$:** halving the search window each step ($n \to n/2 \to \dots \to 1 \implies \lfloor \log_2 n \rfloor + 1$ checks; $n = 1{,}000{,}000 \implies \le 20$ checks!).
- Closed-interval invariant (`hi = len(arr) - 1`, `while lo <= hi:`) for `binary_search` vs half-open invariant (`hi = len(arr)`, `while lo < hi:`) for `lower_bound`.
- Python's `bisect` module (`bisect_left`, `bisect_right`) and output-sensitive range queries **`O(log n + k)`** in `SortedTelemetryIndex`.
- Sort-once, search-many break-even: $m$ linear scans $O(m \cdot n)$ vs sort + $m$ binary searches $O((n + m)\log n)$ vs hash lookup $O(n + m)$ expected (exact match only, no ranges!).

#### 4. What to Draw on the Board
```text
Binary Search on sorted array (n = 8, target = 23):
  idx:   0    1    2    3    4    5    6    7
  val: [ 4 |  9 | 12 | 17 | 23 | 31 | 40 | 55 ]

  Step 1: lo=0, hi=7 -> mid=3 (17 < 23) -> discard [0..3], lo=4
  Step 2: lo=4, hi=7 -> mid=5 (31 > 23) -> discard [5..7], hi=4
  Step 3: lo=4, hi=4 -> mid=4 (23 == 23) -> FOUND at index 4!

  Halving rule: 1024 -> 512 -> 256 -> ... -> 1  (<= 11 checks!)
  Doubling n adds ONLY +1 comparison  ==>  O(log n) worst-case.
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
def binary_search(sorted_items, target):
    lo = 0
    hi = len(sorted_items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if sorted_items[mid] == target:
            return mid
        if sorted_items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

def lower_bound(sorted_items, target):
    lo, hi = 0, len(sorted_items)
    while lo < hi:
        mid = (lo + hi) // 2
        if sorted_items[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo

# --- Tests with assert ---
data = [4, 9, 12, 12, 17, 23, 31]
assert binary_search(data, 23) == 5
assert binary_search(data, 4) == 0 and binary_search(data, 31) == 6
assert binary_search(data, 15) == -1 and binary_search([], 5) == -1
assert lower_bound(data, 12) == 2 and lower_bound(data, 100) == 7
```

#### 6. Common Misconceptions
- **Trap:** Writing `lo = mid` or `hi = mid` inside `while lo <= hi:`, causing an infinite loop when `lo == hi`.  
  *Say in class:* `"We already checked sorted_items[mid] and it wasn't target! Moving to mid + 1 or mid - 1 strictly shrinks the window on every step so the loop MUST terminate."`
- **Trap:** Running binary search on an unsorted list or a linked list.  
  *Say in class:* `"Binary search never checks if the input is sorted — it silently throws away the wrong half! And on a linked list, jumping to mid costs O(n), destroying the O(log n) speedup."`
- **Trap:** Calling `query_window(t_lo, t_hi)` $O(\log n)$ instead of $O(\log n + k)$.  
  *Say in class:* `"Finding the two boundary indices is O(log n), but copying k matching records into the returned list costs O(k) — always write O(log n + k)."`

#### 7. Optional Material (Skip If Tight)
- Monotonic binary search on answer space (Challenge `dsa-w06-chal-threshold-bound`) and custom-object `bisect` `key=` parameter (introduce named helper `_get_ts` in `SortedTelemetryIndex` instead).

#### 8. PyQuest CORE Workload (`45 min` total)
- `dsa-w06-code-binary-search` (`code`, `15m`): Iterative `binary_search` & `lower_bound`.
- `dsa-w06-trace-bsearch` (`trace_structure`, `15m`, `st:array`): Watch It halving search window ($O(\log n)$).
- `dsa-w06-measure-linear-vs-binary` (`measure_ops`, `15m`): Linear scan vs binary search.
- Standalone visual lab: `#complexity-lab` Preset 4 (`Linear vs Binary Search`).

#### 9. Expected Checkpoint (`dsa-w06-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` Binary search growth class · `q2` Sorted precondition · `c1` (`code`) `Iterative binary_search`.
- **v1:** `q1` Steps on $n = 1{,}024$ · `q2` Linear vs binary on 1 unsorted query · `c1` (`code`) `Iterative lower_bound`.
- **v2:** `q1` Why `lo = mid + 1` and `hi = mid - 1` · `q2` Linear vs binary complexity · `c1` (`code`) `linear_search & binary_search`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (35m):** `dsa-w06-prac-telemetry-index` (`SortedTelemetryIndex`), `dsa-w06-prac-trace-inf-loop`, `dsa-w06-prac-sort-once-tradeoff`.
- **CHALLENGE (30m):** `dsa-w06-chal-beat-window`, `dsa-w06-chal-threshold-bound`.
- **Project Studio Note:** Final prep week before Milestone 2 (`w07_improve1`) starts in Week 7 — verify every student has mapped their Milestone 1 bottleneck to sorting/binary search or hashing.

---

### Week 07 — Sorting: Insertion Sort, Merge Sort & Formal $O(n \log n)$ *(Midterm Boundary: W1–W7 · Milestone 2 Starts)*

#### 1. Minimum Learning Outcome
Every passing student must implement pure non-mutating `insertion_sort(items)`, stable `merge(left, right)` (using `<=`), and recursive `merge_sort(items)`, derive **$O(n \log n)$** from Merge Sort's $\lceil \log_2 n \rceil$ levels $\times$ $O(n)$ merge work per level, and explain why Insertion Sort shines ($O(n)$) on nearly-sorted telemetry while Merge Sort guarantees $O(n \log n)$ at the cost of $O(n)$ auxiliary space.

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 nested loops & list slicing (`Week_04`, `Week_06`), CP2 modular decomposition (`spring/cp2/w3/`), DSA W5 recursion, DSA W6 $O(\log n)$.
- **QUICK REFRESH:** List copy idiom `arr = items[:]` so sorting benchmarks do not hand the second algorithm an already-sorted list!

#### 3. New Concepts
- **Focus cleanly on Insertion Sort & Merge Sort** (+ 2-minute Timsort overview; skip Bubble & Selection Sort in core lecture!).
- **Formal introduction of $O(n \log n)$:** splitting in half creates $\approx \log_2 n$ levels; merging across each level visits all $n$ elements $\implies O(n \log n)$ best, average, and worst case.
- **Sorting stability:** preserving input order of equal keys (`left[i] <= right[j]` in `merge`, `arr[j] > key` in `insertion_sort`).
- Input-shape sensitivity: Insertion Sort is $O(n)$ best-case on sorted/nearly-sorted streams vs $O(n^2)$ worst-case on reversed data.

#### 4. What to Draw on the Board
```text
Merge Sort Divide-and-Conquer Work Tree (n = 8):
  Level 0:  [8 items]                       -> merge work:  8
  Level 1:  [4]         [4]                 -> merge work: 4+4 = 8
  Level 2:  [2]   [2]   [2]   [2]           -> merge work: 2*4 = 8
  Level 3:  [1][1][1][1][1][1][1][1]        -> base cases (len <= 1)

  Number of levels = log2(n)     Work per level = O(n)
  Total work = O(n) * log2(n) = O(n log n)  |  Extra space = O(n)

Stability check on (priority, job_id):
  Left: (1, "A")   Right: (1, "B")
  Use <=  -> picks (1, "A") first  (STABLE!)
  Use <   -> picks (1, "B") first  (BROKEN STABILITY!)
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
def insertion_sort(items):
    arr = items[:]  # Pure copy: never mutate caller's list
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:  # strict > keeps stability
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:  # <= preserves stability
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out

def merge_sort(items):
    if len(items) <= 1:
        return items[:]
    mid = len(items) // 2
    return merge(merge_sort(items[:mid]), merge_sort(items[mid:]))

# --- Tests with assert ---
raw = [5, 2, 4, 2, 1]
assert insertion_sort(raw) == [1, 2, 2, 4, 5] and raw == [5, 2, 4, 2, 1]
assert merge_sort(raw) == [1, 2, 2, 4, 5]
assert merge_sort([]) == [] and merge_sort([9]) == [9]
```

#### 6. Common Misconceptions
- **Trap:** Writing `if left[i] < right[j]:` inside `merge()` or `arr[j] >= key` in `insertion_sort()`.  
  *Say in class:* `"Both look harmless on plain integers, and both silently corrupt multi-key stability when two robot jobs share the same priority!"`
- **Trap:** Mutating `items` in place during a benchmark comparing Insertion Sort and Merge Sort.  
  *Say in class:* `"If insertion_sort mutates the list in place, merge_sort receives an already-sorted input — always copy arr = items[:] at the top."`
- **Trap:** Claiming Merge Sort uses $O(1)$ space.  
  *Say in class:* `"Each merge builds a new output list — standard Merge Sort guarantees O(n log n) time by paying O(n) auxiliary memory."`

#### 7. Optional Material (Skip If Tight)
- Selection Sort and Bubble Sort (marked `(Optional)` in `#algo-arena` Sorting Arena — skip in lecture) and hybrid Insertion+Merge threshold tuning (Challenge `dsa-w07-chal-hybrid-sort`).

#### 8. PyQuest CORE Workload (`50 min` total)
- `dsa-w07-code-insertion-sort` (`code`, `15m`): Pure non-mutating `insertion_sort`.
- `dsa-w07-code-merge-sort` (`code`, `20m`): Stable `merge()` + recursive `merge_sort()`.
- `dsa-w07-measure-ins-vs-merge` (`measure_ops`, `15m`): Reversed Insertion Sort ($O(n^2)$) vs Merge Sort ($O(n \log n)$).
- Standalone visual labs: `#complexity-lab` Preset 5 (`Insertion vs Merge Sort`) & `#algo-arena` (`Sorting Arena`, Insertion vs Merge defaults).

#### 9. Expected Checkpoint (`dsa-w07-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` Merge Sort worst-case complexity · `q2` Preserving stability (`<=`) · `c1` (`code`) `Implement Stable merge(left, right)`.
- **v1:** `q1` Insertion Sort worst-case · `q2` Insertion Sort best-case · `c1` (`code`) `Implement insertion_sort(items)`.
- **v2:** `q1` Merge Sort auxiliary space · `q2` Recognizing $O(n \log n)$ scaling · `c1` (`code`) `Implement merge_sort(items)`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (35m):** `dsa-w07-prac-trace-insertion`, `dsa-w07-prac-stability`, `dsa-w07-prac-concept-sort-choice`.
- **CHALLENGE (35m):** `dsa-w07-chal-beat-reversed`, `dsa-w07-chal-hybrid-sort` (Timsort hybrid intuition).
- **Midterm & AA Preview:** Point students to `spring/dsa/exam-prep/midterm.html` (W1–W7). Note that Quicksort average-case proofs and $\Omega(n \log n)$ decision-tree lower bounds live in Year 3 AA (`aa/reference/`).

---

### Week 08 — Hash Tables: Chaining & Linear Probing *(Milestone 2 `w07_improve1` Due + Midterm Live Demo)*

#### 1. Minimum Learning Outcome
Every passing student must open the black box behind Python's `dict` and `set`: write `stable_hash(key, capacity)` using `ord(ch)`, implement `ChainingHashTable` (`put`, `get`, `delete`, `load_factor`, `__len__`, `__contains__`), explain why `LinearProbingHashTable` requires `_DELETED = object()` tombstones and tracks both active `load_factor()` and `effective_load()`, and state **`O(1)` expected (`O(1)` amortized expected with rehash) vs `O(n)` worst-case** accurately.

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 `dict` (`Week_07.html`), strings (`Week_08.html`), `%` operator (`Week_02.html`), CP2 dict pipelines (`spring/cp2/w4/`), DSA W2 capacity doubling.
- **QUICK REFRESH:** Show a 10-line direct-bucket array snippet *before* full classes; explicitly explain `ord(ch)` (character code) and `__contains__(self, key)` (what Python calls when you write `key in table`).

#### 3. New Concepts
- Deterministic polynomial string hashing `stable_hash(key, capacity)` + `% capacity` compression.
- Collision resolution #1: **Separate Chaining** (`buckets = [[] for _ in range(capacity)]`, automatic $2\times$ rehash when $\alpha = n/m > 0.75$).
- Collision resolution #2: **Open Addressing / Linear Probing** (`(idx + 1) % cap`), **tombstones (`_DELETED = object()`)** so deletions never sever probe chains, primary clustering, and **effective occupancy** $\alpha_{\text{eff}} = (n + \text{tombstones}) / m$.
- Why keys must be immutable/hashable and why hash tables cannot answer range queries without scanning all $O(n + m)$ slots.

#### 4. What to Draw on the Board
```text
1) Separate Chaining (m = 4, buckets hold lists of (k, v) pairs):
   slot 0: [("ENC_1", 12)] -> [("ENC_5", 99)]    <- collision chain
   slot 1: []
   slot 2: [("TEMP", 42)]
   slot 3: []     alpha = n / m = 3 / 4 = 0.75

2) Linear Probing Tombstone Trap (m = 5, hash(A)=hash(B)=1):
   Insert A, B:   [ . |  A  |  B  | . | . ]
   WRONG delete A -> None: [ . | None | B | . | . ]
     get(B) starts at 1, sees None, STOPS -> FALSE MISS!
   RIGHT delete A -> DEL:  [ . | DEL  | B | . | . ]
     get(B) steps over DEL -> finds B at slot 2!
   alpha = stored / m   |   alpha_eff = (stored + DEL) / m
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
def stable_hash(key, capacity):
    h = 0
    for ch in str(key):
        h = (h * 31 + ord(ch)) % capacity
    return h

class ChainingHashTable:
    def __init__(self, capacity=8):
        self._buckets = [[] for _ in range(capacity)]
        self._size = 0

    def __len__(self): return self._size
    def load_factor(self): return self._size / len(self._buckets)

    def put(self, key, value):
        bucket = self._buckets[stable_hash(key, len(self._buckets))]
        for i, (k, _) in enumerate(bucket):
            if k == key:
                bucket[i] = (key, value)
                return
        bucket.append((key, value))
        self._size += 1

    def get(self, key, default=None):
        bucket = self._buckets[stable_hash(key, len(self._buckets))]
        for k, v in bucket:
            if k == key:
                return v
        return default

    def __contains__(self, key):
        bucket = self._buckets[stable_hash(key, len(self._buckets))]
        return any(k == key for k, _ in bucket)

    def delete(self, key):
        bucket = self._buckets[stable_hash(key, len(self._buckets))]
        for i, (k, _) in enumerate(bucket):
            if k == key:
                bucket.pop(i)
                self._size -= 1
                return True
        return False

# --- Tests with assert ---
ht = ChainingHashTable(4)
ht.put("J1", 0.0)
ht.put("J2", None)
assert "J1" in ht and "J2" in ht and "J9" not in ht
assert ht.get("J1") == 0.0 and ht.get("J9", -1) == -1
ht.put("J1", 1.5)
assert ht.get("J1") == 1.5 and len(ht) == 2
assert ht.delete("J1") is True and "J1" not in ht
```

#### 6. Common Misconceptions
- **Trap:** Overwriting a deleted slot with `None` in `LinearProbingHashTable`, or inserting into the *first* `_DELETED` slot inside `put()` without checking the rest of the probe chain.  
  *Say in class:* `"Setting a deleted slot to None cuts the probe chain in half and makes later colliding keys invisible! And in put(), remember the first DEL slot, keep probing until None to check for an existing duplicate key, and only then write into the saved DEL slot."`
- **Trap:** Testing `ht.get(k) is not None` for membership instead of `__contains__`.  
  *Say in class:* `"What if a sensor intentionally stores None or 0.0 as its calibrated value? Implement __contains__ to check key presence directly."`
- **Trap:** Claiming hash tables are $O(1)$ worst-case.  
  *Say in class:* `"Every hash lookup is O(1) expected — if a bad hash sends all n keys to slot 0, every lookup degrades to O(n) worst-case!"`

#### 7. Optional Material (Skip If Tight)
- Automatic $2\times$ rehash inside `ChainingHashTable` (covered in Challenge `dsa-w08-chal-chaining-rehash`) and quadratic probing/double hashing (briefly mention as collision alternatives without coding).

#### 8. PyQuest CORE Workload (`50 min` total)
- `dsa-w08-code-stable-hash` (`code`, `10m`): Deterministic `stable_hash(key, capacity)` using `ord(ch)`.
- `dsa-w08-build-chaining` (`build_structure`, `15m`, `cls:ChainingHashTable`): `put`, `get`, `delete`, `__contains__`.
- `dsa-w08-trace-tombstone` (`trace_structure`, `10m`, `st:hash_table`): Linear probing collisions & `DEL` tombstones.
- `dsa-w08-measure-list-vs-hash` (`measure_ops`, `15m`): List scan vs hash lookup (`O(1)` expected).
- Standalone visual labs: `#trace-it` Preset 5 (`Hash Table (Linear Probing + DEL)`) & `#algo-arena` (`Hash Depot`, `m = 11` displaying both $\alpha$ and $\alpha_{\text{eff}}$).

#### 9. Expected Checkpoint (`dsa-w08-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` Expected vs worst-case lookup · `q2` Why tombstones are needed · `c1` (`build_structure`) `ChainingHashTable` (`put`, `get`, `__contains__`).
- **v1:** `q1` Computing load factor · `q2` Degradation under all-collisions · `c1` (`code`) `stable_hash(key, capacity)`.
- **v2:** `q1` Updating an existing key · `q2` Batch lookups list vs hash · `c1` (`build_structure`) `ChainingHashTable` (`put`, `delete`, `load_factor`).

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (35m):** `dsa-w08-prac-linear-probing`, `dsa-w08-prac-trace-fix-tombstone`, `dsa-w08-prac-concept-loadfactor`.
- **CHALLENGE (35m):** `dsa-w08-chal-beat-collision` (fixing a bad-hash collision storm), `dsa-w08-chal-chaining-rehash`.
- **Project Milestone 2 (`w07_improve1`):** Due this week + Midterm live demos!

---

### Week 09 — Heap & Priority Queue *(Milestone 3 `w09_improve2` Starts)*

> **Critical Sequence Note:** Week 9 teaches Heaps one week *before* Week 10 formalizes general Trees. Start lecture with the **5-minute Complete Binary Tree & Array-Index Mini-Primer** and do **NOT** mention `TreeNode` left/right pointers!

#### 1. Minimum Learning Outcome
Every passing student must map between a complete binary tree picture and 0-indexed array formulas (`parent = (i - 1) // 2`, `left = 2*i + 1`, `right = 2*i + 2`), implement an array-backed `MinHeap` (`push` via `_sift_up`, `pop` via `_sift_down`, `peek`, `__len__`) with $O(1)$ `peek` and $O(\log n)$ `push`/`pop`, and use `heapq` with `(priority, seq, job_id)` FIFO tie-breaking in `WeldingTaskScheduler`.

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 integer floor division `//` (`Week_02.html`), tuples (`Week_07.html`), DSA W2 contiguous array indexing (`DynamicArray`).
- **QUICK REFRESH:** Explain lexicographic tuple comparison `(1, 0, "W1") < (1, 1, "W2")` explicitly right before `WeldingTaskScheduler`.

#### 3. New Concepts
- **5-min Complete Binary Tree & Array-Index Mini-Primer:** `root` (index `0`), `parent`, `left/right child`, `leaf`, `level`, `complete binary tree` (filled top-to-bottom, left-to-right with zero gaps), height $\lfloor \log_2 n \rfloor$ — stored compactly in a plain Python `list` with zero pointer objects!
- Min-heap invariant: `heap[parent] <= heap[child]` (only `heap[0]` is guaranteed global minimum — *not* fully sorted!).
- `_sift_up` (bubble inserted leaf up) vs `_sift_down` (move last item to index `0`, swap with the **smaller** child).
- Bottom-up Floyd `heapify_list(items) -> list` (returns a plain min-heap `list` in $O(n)$ vs $n$ pushes $O(n \log n)$), optional plain helper `build_min_heap(items) -> MinHeap` (zero `@classmethod`), and Python's `heapq` (`heappush`, `heappop`, `heapify`).

#### 4. What to Draw on the Board
```text
Complete Binary Tree <-> 0-Indexed Array (NO Node objects needed!):
          [0] 5              Array:  idx:  0   1   2   3   4   5
         /     \                     val: [5 | 9 | 7 | 14| 12| 10]
      [1] 9   [2] 7
      /   \    /             Formulas for node at index i:
  [3]14 [4]12 [5]10            parent(i) = (i - 1) // 2
                               left(i)   = 2 * i + 1
  Min-heap invariant:          right(i)  = 2 * i + 2
    heap[parent] <= heap[child]  (Height = floor(log2 n) -> O(log n))

Pop min (5): move last (10) to [0], sift down with SMALLER child:
  [10, 9, 7, 14, 12] -> smaller child is 7 ([2]) -> [7, 9, 10, 14, 12]
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
class MinHeap:
    def __init__(self):
        self._data = []

    def __len__(self): return len(self._data)

    def peek(self):
        if not self._data:
            raise IndexError("peek from empty MinHeap")
        return self._data[0]

    def push(self, item):
        self._data.append(item)
        self._sift_up(len(self._data) - 1)

    def _sift_up(self, i):
        while i > 0:
            p = (i - 1) // 2
            if self._data[i] < self._data[p]:
                self._data[i], self._data[p] = self._data[p], self._data[i]
                i = p
            else:
                break

    def pop(self):
        if not self._data:
            raise IndexError("pop from empty MinHeap")
        top = self._data[0]
        last = self._data.pop()
        if self._data:
            self._data[0] = last
            self._sift_down(0)
        return top

    def _sift_down(self, i):
        n = len(self._data)
        while True:
            left, right, smallest = 2 * i + 1, 2 * i + 2, i
            if left < n and self._data[left] < self._data[smallest]:
                smallest = left
            if right < n and self._data[right] < self._data[smallest]:
                smallest = right
            if smallest == i:
                break
            self._data[i], self._data[smallest] = self._data[smallest], self._data[i]
            i = smallest

# --- Tests with assert ---
h = MinHeap()
for x in [14, 5, 12, 9, 7]:
    h.push(x)
assert h.peek() == 5 and len(h) == 5
assert [h.pop() for _ in range(5)] == [5, 7, 9, 12, 14]
```

#### 6. Common Misconceptions
- **Trap:** Swapping with the *first* smaller child in `_sift_down` rather than the **smaller of the two children**.  
  *Say in class:* `"If parent is 10 and children are 9 and 7, swapping with 9 leaves 9 above 7 — breaking the heap rule! Always compare left and right first and swap with the minimum child."`
- **Trap:** Believing a min-heap array is sorted (`heap[1] <= heap[2]` or `heap[-1]` is the max).  
  *Say in class:* `"A heap ONLY guarantees parent <= child — siblings have zero order between them, and searching for an arbitrary key still takes O(n)."`
- **Trap:** Pushing `(priority, task_dict)` into `heapq` without a sequence counter `seq`.  
  *Say in class:* `"When two welding jobs share priority 1, Python tries to compare the second tuple element and crashes with TypeError on dicts! Putting (priority, seq, job_id) guarantees FIFO tie-breaking and zero crashes."`

#### 7. Optional Material (Skip If Tight)
- Mathematical proof of why bottom-up `heapify` is $O(n)$ (show the intuition: half the nodes are leaves doing 0 swaps, a quarter sift at most 1 step; leave full coding to Challenge `dsa-w09-chal-build-heap`) and max-heap negation trick.

#### 8. PyQuest CORE Workload (`50 min` total)
- `dsa-w09-predict-heap-indices` (`predict`, `10m`): 0-indexed heap array-index warm-up.
- `dsa-w09-build-minheap` (`build_structure`, `15m`, `cls:MinHeap`): `push`, `pop`, `peek`, `_sift_up`, `_sift_down`.
- `dsa-w09-trace-heap` (`trace_structure`, `10m`, `st:heap`): Watch It sift-up & sift-down trace.
- `dsa-w09-measure-list-vs-heap` (`measure_ops`, `15m`): Unsorted list min-scan vs min-heap priority extraction.
- Standalone visual lab: `#trace-it` Preset 6 (`MinHeap (push/pop)`).

#### 9. Expected Checkpoint (`dsa-w09-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` `push`/`pop` complexity · `q2` Children index formulas · `c1` (`build_structure`) `MinHeap` (`push`, `peek`, `__len__`).
- **v1:** `q1` `peek` complexity · `q2` Parent index formula · `c1` (`build_structure`) `MinHeap` (`push` & `pop`).
- **v2:** `q1` Draining $n$ jobs: list vs heap · `q2` Min-heap invariant rule · `c1` (`code`) `Drain Priorities with heapq`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (35m):** `dsa-w09-prac-welding-scheduler`, `dsa-w09-prac-trace-siftdown`, `dsa-w09-prac-concept-heap-ops`.
- **CHALLENGE (35m):** `dsa-w09-chal-beat-topk` (priority stream vs repeated sort), `dsa-w09-chal-build-heap` ($O(n)$ bottom-up `heapify_list(items) -> list`).
- **AA Preview:** Priority queues power Dijkstra's shortest paths (AA W9) and A\* search (AA W10).

---

### Week 10 — Trees & Traversals *(Milestone 3 Studio In Progress)*

#### 1. Minimum Learning Outcome
Every passing student must build binary trees using `TreeNode(value, left=None, right=None)`, enforce the course-wide height convention (**`tree_height(None) == -1`, single leaf `== 0`**), implement and trace all four traversals (`preorder`, `inorder`, `postorder` via recursion; `level_order` via `collections.deque`), and analyze traversal time $O(n)$ vs DFS stack space $O(h)$ and BFS queue space $O(w)$.

#### 2. Prerequisite Assumptions
- **ASSUME:** DSA W3 pointer links, DSA W4 `collections.deque`, DSA W5 recursion & call-stack frames, DSA W9 complete-tree mini-primer vocabulary, CP2 `assert`.
- **QUICK REFRESH:** Remind students never to write mutable default lists like `def preorder(root, out=[]):` (CP2 W2).

#### 3. New Concepts
- Explicit pointer-linked binary trees (`TreeNode(value, left=None, right=None)`) for arbitrary (non-complete) hierarchies.
- Complete tree terminology: `root`, `parent`, `child`, `leaf`, `internal node`, `depth` (edges from root), `height` (longest edges down to a leaf; empty tree `-1`, single leaf `0`).
- **Four Traversals:** Pre-order (`Root -> L -> R`, cloning/serializing), In-order (`L -> Root -> R`, sorted order on BSTs next week), Post-order (`L -> R -> Root`, safe bottom-up subsystem shutdown & `eval_expr`), Level-order BFS (`deque`, layer-by-layer inspection).

#### 4. What to Draw on the Board
```text
Binary Expression / Subsystem Tree (height: empty = -1, leaf = 0):
            (*)        <- root, depth=0, height=2
           /   \
         (+)    4      <- 4 is a leaf: depth=1, height=0
        /   \
       2     3         <- leaves: depth=2, height=0

Four Traversals on this tree (all visit every node ONCE -> O(n) time):
  Pre-order  (Root, L, R):  ['*', '+', 2, 3, 4]   (prefix / copy)
  In-order   (L, Root, R):  [2, '+', 3, '*', 4]   (infix; sorted in BST)
  Post-order (L, R, Root):  [2, 3, '+', 4, '*']   (eval_expr / shutdown)
  Level-order (BFS deque):  ['*', '+', 4, 2, 3]   (layer by layer)
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
from collections import deque

class TreeNode:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right

def tree_height(root):
    if root is None:
        return -1
    return 1 + max(tree_height(root.left), tree_height(root.right))

def postorder(root):
    out = []
    def _walk(node):
        if node is not None:
            _walk(node.left)
            _walk(node.right)
            out.append(node.value)
    _walk(root)
    return out

def level_order(root):
    if root is None:
        return []
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        out.append(node.value)
        if node.left is not None:
            q.append(node.left)
        if node.right is not None:
            q.append(node.right)
    return out

# --- Tests with assert ---
t = TreeNode("*", TreeNode("+", TreeNode(2), TreeNode(3)), TreeNode(4))
assert tree_height(None) == -1
assert tree_height(TreeNode(4)) == 0
assert tree_height(t) == 2
assert postorder(t) == [2, 3, "+", 4, "*"]
assert level_order(t) == ["*", "+", 4, 2, 3]
```

#### 6. Common Misconceptions
- **Trap:** Returning `0` for `tree_height(None)`.  
  *Say in class:* `"If empty returns 0, then 1 + max(0, 0) gives a single leaf height 1 instead of 0 edges! Remember our course standard across W10, W11, and PyQuest: None -> -1, single leaf -> 0."`
- **Trap:** Using `list.pop(0)` instead of `deque.popleft()` in `level_order`.  
  *Say in class:* `"A complete tree's bottom layer holds n/2 nodes — pop(0) shifts the whole queue and degrades level-order traversal from O(n) to O(n^2)!"`
- **Trap:** Calling `tree_height` repeatedly inside another recursion (e.g., naive balanced check or diameter).  
  *Say in class:* `"Recomputing height at every node turns O(n) tree work into O(n^2) on skewed chains — return (height, answer) together in one post-order pass!"`

#### 7. Optional Material (Skip If Tight)
- Expression tree evaluation `eval_expr(root)` (covered in Practice `dsa-w10-prac-eval-expr`) and single-pass $O(n)$ diameter (Challenge `dsa-w10-chal-measure-diameter`).

#### 8. PyQuest CORE Workload (`50 min` total)
- `dsa-w10-build-treenode` (`build_structure`, `15m`, `cls:TreeNode`, `st:tree`): `TreeNode`, `count_nodes`, `tree_height` (`-1`/`0`).
- `dsa-w10-code-dfs-traversals` (`code`, `15m`): `preorder`, `inorder`, `postorder`.
- `dsa-w10-code-level-order` (`code`, `10m`): `deque`-backed BFS `level_order`.
- `dsa-w10-trace-traversals` (`trace_structure`, `10m`, `st:tree`): Watch It post-order shutdown trace.

#### 9. Expected Checkpoint (`dsa-w10-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` Full traversal complexity · `q2` Canonical height (`-1`/`0`) · `c1` (`code`) `count_nodes & tree_height`.
- **v1:** `q1` Level-order queue complexity · `q2` Predict in-order output · `c1` (`code`) `postorder(root)`.
- **v2:** `q1` DFS `O(h)` call-stack space vs BFS `O(w)` queue space · `q2` Predict expression tree result · `c1` (`code`) `level_order(root)`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (35m):** `dsa-w10-prac-edge-height`, `dsa-w10-prac-traversal-uses`, `dsa-w10-prac-eval-expr`.
- **CHALLENGE (30m):** `dsa-w10-chal-measure-diameter` ($O(n)$ single-pass diameter), `dsa-w10-chal-level-groups`.
- **Project Studio Note:** Mid-sprint check on Milestone 3 (`w09_improve2`, due Week 11) — ensure heap/tree pieces are passing unit `assert`s.

---

### Week 11 — Binary Search Trees *(Milestone 3 `w09_improve2` Due)*

#### 1. Minimum Learning Outcome
Every passing student must state the **global** BST invariant (validated with shrinking `(lo, hi)` bounds), implement `BSTNode(value, left=None, right=None)` and `BST` (`insert`, `contains`, `min_value`, `inorder`, 3-case `delete` via in-order successor, `height`, `__len__`) without `__slots__`, build balanced trees from sorted arrays (`bst_from_sorted`), and headline every plain-BST operation as **`O(h)` (`O(log n)` balanced / `O(n)` worst-case degenerate chain)**.

#### 2. Prerequisite Assumptions
- **ASSUME:** DSA W6 binary search halving, DSA W10 `TreeNode`, recursion, `inorder`, and height convention (`-1`/`0`), CP2 contracts/invariants.
- **QUICK REFRESH:** Re-emphasize that `inorder(bst.root)` always yields sorted keys!

#### 3. New Concepts
- Global BST ordering invariant: *every* node in `left` `< node.value <` *every* node in `right` (why local parent-child checks fail!).
- **3-Case `delete(value)`:** Case 1 (0 children: unlink), Case 2 (1 child: splice child up), Case 3 (2 children: copy smallest value in right subtree — the **in-order successor** — then delete that successor from the right subtree).
- Balanced ($h \approx \log_2 n$) vs degenerate sorted-input chain ($h = n - 1$, $O(n^2)$ build!).
- `bst_from_sorted(sorted_vals)` ($O(n)$ midpoint build) and pruned `range_query(root, lo, hi)` ($O(h + k)$). Give a 1-sentence gloss on self-balancing trees (rebalancing via rotations) without dumping AVL/Red-Black/treap implementation details.

#### 4. What to Draw on the Board
```text
Balanced Insert [50,30,70,20,40]:    Sorted Insert [20,30,40,50,70]:
          50        h = 2              20         h = 4 = n - 1
         /  \       O(log n)             \        (linked list!)
       30    70                           30      O(n) per search!
      /  \                                  \
    20    40                                 40 -> 50 -> 70

Case 3 Delete (2 children — delete 50):
  1. Find in-order successor = leftmost node of RIGHT subtree (e.g., 60)
  2. Copy 60 into node 50
  3. Delete original 60 from right subtree (guaranteed <= 1 child!)

ALWAYS write: BST ops = O(h)  [O(log n) balanced | O(n) worst-case]
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
class BSTNode:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right

class BST:
    def __init__(self):
        self.root = None
        self._size = 0

    def __len__(self): return self._size

    def insert(self, value):
        if self.root is None:
            self.root = BSTNode(value)
            self._size += 1
            return
        cur = self.root
        while True:
            if value == cur.value:
                return  # ignore duplicate
            if value < cur.value:
                if cur.left is None:
                    cur.left = BSTNode(value); self._size += 1; return
                cur = cur.left
            else:
                if cur.right is None:
                    cur.right = BSTNode(value); self._size += 1; return
                cur = cur.right

    def contains(self, value):
        cur = self.root
        while cur is not None:
            if value == cur.value: return True
            cur = cur.left if value < cur.value else cur.right
        return False

def is_valid_bst(root, lo=float("-inf"), hi=float("inf")):
    if root is None:
        return True
    if not (lo < root.value < hi):
        return False
    return (is_valid_bst(root.left, lo, root.value)
            and is_valid_bst(root.right, root.value, hi))

# --- Tests with assert ---
b = BST()
for v in [50, 30, 70, 20, 40]:
    b.insert(v)
assert len(b) == 5 and b.contains(40) and not b.contains(99)
assert is_valid_bst(b.root) is True
bad = BSTNode(10, BSTNode(5, None, BSTNode(12)), BSTNode(15))
assert is_valid_bst(bad) is False  # 12 > root 10!
```

#### 6. Common Misconceptions
- **Trap:** Memorizing *"BST search is $O(\log n)$"*.  
  *Say in class:* `"Never write bare O(log n) for an unbalanced BST! If timestamps arrive in ascending order (100, 200, 300...), you just built a linked list of height n - 1. Always say O(h): O(log n) balanced, O(n) worst-case."`
- **Trap:** Checking only `node.left.value < node.value < node.right.value` in `is_valid_bst`.  
  *Say in class:* `"Draw root 10 with left child 5 and 5's right child 12! Every parent-child pair looks fine locally, yet 12 is in the left subtree of 10. You MUST pass shrinking (lo, hi) bounds."`
- **Trap:** Copying `succ.value` in 2-child `delete` and forgetting to delete the original successor node.  
  *Say in class:* `"Step 2 copies the value; Step 3 removes the duplicate successor node from the right subtree!"`

#### 7. Optional Material (Skip If Tight)
- Full recursive implementation of `range_query` (Practice/Challenge `dsa-w11-chal-range-query`) and live height benchmark plot (demonstrate quickly via `#algo-arena` BST Sandbox: click `Balanced order` vs `Sorted order`!). Never introduce `__slots__`, list-node `SimpleBST`, or AVL rotation code.

#### 8. PyQuest CORE Workload (`50 min` total)
- `dsa-w11-build-bst-core` (`build_structure`, `15m`, `cls:BST`, `st:bst`): `BSTNode` + `insert`, `contains`, `min_value`, `inorder`.
- `dsa-w11-build-bst-delete` (`build_structure`, `15m`, `cls:BST`, `st:bst`): 3-case `delete(value)`.
- `dsa-w11-trace-bst-skew` (`trace_structure`, `10m`, `st:bst`): Watch It balanced vs degenerate chain.
- `dsa-w11-measure-bst-order` (`measure_ops`, `10m`): Balanced vs sorted-input BST build & lookup.
- Standalone visual labs: `#trace-it` Preset 7 (`BST Insert & Skewed Chain`), `#complexity-lab` Preset 6 (`Balanced vs Skewed BST`), `#algo-arena` (`BST Sandbox`).

#### 9. Expected Checkpoint (`dsa-w11-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` BST search complexity by shape (`O(h)`) · `q2` In-order output & height · `c1` (`build_structure`) `Build BST Core Operations`.
- **v1:** `q1` Sorted-key insert cost ($O(n^2)$) · `q2` 2-child deletion replacement · `c1` (`code`) `is_valid_bst(root)`.
- **v2:** `q1` Balanced BST heights · `q2` Midpoint split for sorted input · `c1` (`code`) `bst_from_sorted(sorted_vals)`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (35m):** `dsa-w11-prac-valid-bst`, `dsa-w11-prac-delete-root`, `dsa-w11-prac-bst-height-cost`.
- **CHALLENGE (30m):** `dsa-w11-chal-measure-lookup`, `dsa-w11-chal-range-query`.
- **Project Milestone 3 (`w09_improve2`):** Due this week in `#projects`!

---

### Week 12 — Graphs: Representations, BFS & DFS *(Milestone 4 `w12_graph` Starts)*

#### 1. Minimum Learning Outcome
Every passing student must compare adjacency lists ($O(V + E)$ space & traversal) vs adjacency matrices ($O(V^2)$ space & traversal, $O(1)$ edge check), implement canonical `Graph` (`self.adj = {}`, `add_vertex`, `add_edge(u, v, directed=False)`, `neighbors`, `bfs`, `dfs`, `connected_components`), and explain why BFS **MUST mark `visited = set()` ($O(1)$ expected lookup) ON ENQUEUE** rather than on pop (`bfs_visited_late` bug).

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 dict-of-lists (`Week_07.html`) & 2D lists (`Week_13.html`), DSA W1 `set`, DSA W4 `collections.deque` & `Stack`, DSA W10 BFS/DFS tree traversals.
- **QUICK REFRESH:** Contrast tree traversal (no cycles, no `visited` needed) with general graphs (cycles exist $\implies$ `visited = set()` is mandatory to avoid infinite loops!).

#### 3. New Concepts
- Graph model $G = (V, E)$, directed vs undirected edges, degree $\deg(u)$, sparse vs dense networks.
- Side-by-side **Adjacency List** (`dict` of lists: $O(V + E)$) vs **Adjacency Matrix** (2D array: $O(V^2)$).
- **Unweighted BFS** (`deque`, wave-by-wave discovery, mark `visited` **on enqueue**) vs **DFS** (stack/recursion, deep-first exploration).
- Finding all **connected components** by looping over every vertex in `self.adj`.

#### 4. What to Draw on the Board
```text
Graph G (5 nodes, 4 edges)   Adjacency List O(V+E)    Adj Matrix O(V^2)
    A --- B                  A: [B, C]                   A B C D E
    |     |                  B: [A, D]                A [0 1 1 0 0]
    C --- D    E (isolated)  C: [A, D]                B [1 0 0 1 0]
                             D: [B, C]                C [1 0 0 1 0]
                             E: []                    D [0 1 1 0 0]
                                                      E [0 0 0 0 0]
CRITICAL BFS RULE — Mark visited ON ENQUEUE (not on pop!):
  Diamond A->{B,C}->D:
   - On enqueue: B enqueues & marks D visited -> C skips D! (1 copy)
   - Mark on pop BUG: B enqueues D, C ALSO enqueues D -> queue explodes!
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
from collections import deque

class Graph:
    def __init__(self):
        self.adj = {}

    def add_vertex(self, u):
        if u not in self.adj:
            self.adj[u] = []

    def add_edge(self, u, v, directed=False):
        self.add_vertex(u)
        self.add_vertex(v)
        if v not in self.adj[u]:
            self.adj[u].append(v)
        if not directed and u not in self.adj[v]:
            self.adj[v].append(u)

    def neighbors(self, u):
        return list(self.adj.get(u, []))

    def bfs(self, start):
        if start not in self.adj:
            return []
        visited = {start}          # Mark ON ENQUEUE! (O(1) expected)
        q = deque([start])
        order = []
        while q:
            u = q.popleft()
            order.append(u)
            for nb in self.adj[u]:
                if nb not in visited:
                    visited.add(nb)
                    q.append(nb)
        return order

    def connected_components(self):
        seen, comps = set(), []
        for v in self.adj:
            if v not in seen:
                comp = self.bfs(v)
                seen.update(comp)
                comps.append(comp)
        return comps

# --- Tests with assert ---
g = Graph()
for u, v in [("A", "B"), ("A", "C"), ("B", "D"), ("C", "D")]:
    g.add_edge(u, v)
g.add_vertex("E")
assert g.bfs("A") == ["A", "B", "C", "D"]
assert len(g.connected_components()) == 2
```

#### 6. Common Misconceptions
- **Trap:** Marking `visited.add(u)` *after* `u = q.popleft()` (`bfs_visited_late`).  
  *Say in class:* `"Demo this live in Graph Quest! Click 'Late-visited bug' on the sensor mesh and watch the queue fill with duplicate nodes before they're even popped!"`
- **Trap:** Storing `visited = []` (a Python `list`) instead of `set()`.  
  *Say in class:* `"Checking nb not in visited_list scans O(V) entries on every edge, turning O(V + E) BFS into O(V * E)! Always use visited = set()."`
- **Trap:** Running `bfs(start)` once and assuming every vertex was visited.  
  *Say in class:* `"Disconnected islands like sensor E never get reached from A — loop over all keys in self.adj to find every connected component."`

#### 7. Optional Material (Skip If Tight)
- Handshaking lemma ($\sum \deg(u) = 2|E|$) and 2-coloring bipartite test (Exercises 1 & 6). Never teach DFS edge classification or topological sort here (Year 3 AA W11).

#### 8. PyQuest CORE Workload (`50 min` total)
- `dsa-w12-build-graph-bfs` (`build_structure`, `15m`, `cls:Graph`, `st:graph`): Adjacency-list `Graph` & `bfs`.
- `dsa-w12-build-dfs-components` (`build_structure`, `15m`, `cls:Graph`, `st:graph`): `dfs` & `connected_components`.
- `dsa-w12-trace-bfs-late-visited` (`trace_structure`, `10m`, `st:graph`): Watch & Fix late visited queue flooding.
- `dsa-w12-measure-adj-list-vs-matrix` (`measure_ops`, `10m`): Sparse BFS adjacency list $O(V + E)$ vs matrix $O(V^2)$.
- Standalone visual labs: `#trace-it` Preset 8 (`Graph BFS Frontier`) & **LIVE `#graph-quest` Tab 1** (`Sensor Network: BFS vs DFS` with side-by-side Adjacency List/Matrix & Late-visited bug toggle!).

#### 9. Expected Checkpoint (`dsa-w12-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` Adjacency-list BFS complexity · `q2` Why mark visited on enqueue · `c1` (`build_structure`) `Graph.bfs(start)`.
- **v1:** `q1` Matrix vs list memory · `q2` Count connected components · `c1` (`build_structure`) `Graph.connected_components()`.
- **v2:** `q1` Visited set vs visited list · `q2` BFS vs DFS frontier · `c1` (`code`) `has_path(graph, start, goal)`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (30m):** `dsa-w12-prac-cycles-isolated`, `dsa-w12-prac-list-vs-matrix-concept`, `dsa-w12-prac-bfs-vs-dfs-order`.
- **CHALLENGE (30m):** `dsa-w12-chal-beat-visited-list`, `dsa-w12-chal-shortest-hops`.
- **AA Preview:** Directed cycles, DFS edge classification, and topological sort live in **AA W11** (`aa/w11/`); Kruskal/MST lives in **AA W12** (`aa/w12/`).

---

### Week 13 — Grid Paths for a Robot: Unweighted BFS *(Milestone 4 `w12_graph` Due)*

#### 1. Minimum Learning Outcome
Every passing student must treat an $R \times C$ binary occupancy grid (`0` free, `1` obstacle) as an **implicit graph**, write `RobotGrid` (`in_bounds`, `is_free`, `free_neighbors` returning a plain `list` — **zero `yield`**!), find minimum-step collision-free paths in **$O(R \cdot C)$** time and space via BFS + `parent` dictionary reconstruction, handle blocked/equal/unreachable edge cases cleanly, and state why weighted terrain belongs to Year 3 AA.

#### 2. Prerequisite Assumptions
- **ASSUME:** CP1 2D list indexing `grid[r][c]` (`Week_13.html`), tuple `(r, c)` dict/set keys (`Week_07.html`), DSA W12 `Graph` BFS & `deque`.
- **QUICK REFRESH:** Remind students why Python accepts negative indices (`grid[-1][0]` silently wraps to the bottom row!) — always check `0 <= r < rows and 0 <= c < cols` FIRST!

#### 3. New Concepts
- **Implicit graph on a 2D grid:** $V = R \cdot C$ cells, $E \le 2 R C$ undirected 4-neighbor moves (`(-1,0), (1,0), (0,-1), (0,1)`) — no explicit adjacency dict needed!
- **`parent` dictionary as dual-purpose visited map + breadcrumb trail:** `parent[start] = None`; on enqueueing `nb`, set `parent[nb] = cur`; walk backward from `goal` to `start` and reverse.
- **Unweighted shortest-path guarantee:** BFS explores cells in non-decreasing hop distance (`dist = 0, 1, 2, ...`), so the first time `goal` is reached is guaranteed minimum steps.
- Multi-source BFS (`distance_to_nearest_dock(docks)`): seed `deque` with *all* docks at distance `0` simultaneously ($O(R \cdot C)$ total, instead of running one BFS per dock).
- **Hard DSA ↔ AA Scope Boundary:** All steps cost `1`. Uneven terrain weights $\implies$ **Dijkstra (AA W9)** and **A\* (AA W10)**.

#### 4. What to Draw on the Board
```text
3x4 Occupancy Grid (0=free, 1=wall)    BFS Distance Waves from S=(0,0):
  c: 0  1  2  3                         c: 0  1  2  3
r=0 [S][0][1][G]  <- goal (0,3)       r=0 [0][1][#][7]  <- goal at d=7!
r=1 [0][0][1][0]                      r=1 [1][2][#][6]
r=2 [1][0][0][0]                      r=2 [#][3][4][5]

Parent Breadcrumbs (walk goal -> start, then reverse):
  (0,0)=0 -> (0,1)=1 -> (1,1)=2 -> (2,1)=3 -> (2,2)=4
          -> (2,3)=5 -> (1,3)=6 -> (0,3)=7  (7 moves, fewest possible!)
  Total cells V = R*C, edges E <= 2RC  ==>  O(R * C) time & space.
```

#### 5. Recommended Live-Code Example (10–15 min)
```python
from collections import deque

class RobotGrid:
    DIRS = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    def __init__(self, grid):
        self.grid = grid
        self.rows = len(grid)
        self.cols = len(grid[0]) if grid else 0

    def in_bounds(self, r, c):
        return 0 <= r < self.rows and 0 <= c < self.cols

    def is_free(self, r, c):
        return self.in_bounds(r, c) and self.grid[r][c] == 0

    def free_neighbors(self, r, c):
        out = []  # Plain list — NO yield generator!
        for dr, dc in self.DIRS:
            nr, nc = r + dr, c + dc
            if self.is_free(nr, nc):
                out.append((nr, nc))
        return out

    def shortest_path(self, start, goal):
        if not self.is_free(*start) or not self.is_free(*goal):
            return None
        parent = {start: None}  # Dual-purpose visited + breadcrumbs
        q = deque([start])
        while q:
            cur = q.popleft()
            if cur == goal:
                path = []
                while cur is not None:
                    path.append(cur)
                    cur = parent[cur]
                path.reverse()
                return path
            for nb in self.free_neighbors(*cur):
                if nb not in parent:
                    parent[nb] = cur
                    q.append(nb)
        return None

# --- Tests with assert ---
rg = RobotGrid([[0, 0, 1, 0], [0, 0, 1, 0], [1, 0, 0, 0]])
p = rg.shortest_path((0, 0), (0, 3))
assert p[0] == (0, 0) and p[-1] == (0, 3) and len(p) - 1 == 7
assert rg.shortest_path((0, 0), (0, 0)) == [(0, 0)]
assert rg.shortest_path((0, 0), (0, 2)) is None  # wall
```

#### 6. Common Misconceptions
- **Trap:** Writing `if grid[nr][nc] == 0:` before `in_bounds(nr, nc)`.  
  *Say in class:* `"In Python, grid[-1][0] does NOT raise IndexError — it silently teleports your robot from the north wall to the south edge of the warehouse! Always check 0 <= r < rows and 0 <= c < cols first."`
- **Trap:** Applying BFS to a warehouse map with different floor costs (e.g., ramp cost 5 vs flat tile cost 1).  
  *Say in class:* `"BFS counts steps, not terrain cost! When step weights differ, fewest hops is not cheapest path — that is exactly where Dijkstra (AA Week 9) and A* (AA Week 10) take over."`
- **Trap:** Forgetting blocked start/goal or `start == goal`.  
  *Say in class:* `"Always check is_free on BOTH start and goal upfront; if start == goal (and free), return [start] (0 moves)."`

#### 7. Optional Material (Skip If Tight)
- 8-neighbor Chebyshev distance (Ex 3) and obstacle inflation / safety buffer (Ex 5 — keep plain-English glosses if mentioned). Multi-source BFS `distance_to_nearest_dock` is reinforced in Challenge `dsa-w13-chal-multi-dock`.

#### 8. PyQuest CORE Workload (`45 min` total)
- `dsa-w13-build-robot-grid` (`build_structure`, `15m`, `cls:RobotGrid`, `st:graph`): `in_bounds`, `is_free`, plain-list `free_neighbors`.
- `dsa-w13-build-shortest-path` (`build_structure`, `20m`, `cls:RobotGrid`, `st:graph`): Unweighted Grid BFS `shortest_path` & reconstruction.
- `dsa-w13-trace-grid-wave` (`trace_structure`, `10m`, `st:graph`): Watch It BFS wave expansion & shortest-path guarantee.
- Standalone visual lab: **LIVE `#graph-quest` Tab 2** (`8x10 Robot Occupancy Grid Unweighted BFS` — click walls, run Open Corridor / U-Trap / Unreachable Dock presets, step waves!).

#### 9. Expected Checkpoint (`dsa-w13-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` 4-neighbor grid BFS complexity · `q2` Unweighted BFS vs Year 3 AA · `c1` (`code`) `free_neighbors(grid, r, c)`.
- **v1:** `q1` List visited penalty on grids · `q2` Min moves on 3×3 obstacle grid · `c1` (`code`) `shortest_grid_path(grid, start, goal)`.
- **v2:** `q1` Multi-source dock BFS complexity · `q2` Edge-case return values · `c1` (`code`) `reconstruct_path(parent, start, goal)`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (30m):** `dsa-w13-prac-edge-cases`, `dsa-w13-prac-unweighted-boundary`, `dsa-w13-prac-parent-reconstruct`.
- **CHALLENGE (30m):** `dsa-w13-chal-beat-grid-bfs` (`deque`+`dict` vs `list.pop(0)`+`list`), `dsa-w13-chal-multi-dock`.
- **Project Milestone 4 (`w12_graph`):** Due this week in `#projects`!
- **AA Preview:** Weighted terrain **Dijkstra (AA W9)** and **A\* Search (AA W10)** pick up directly from `RobotGrid`.

---

### Week 14 — Capstone Synthesis & Final Live Presentations *(Milestone 5 `w14_bench` Due in Session)*

> **Schedule Collision Guard:** Reserve **~2 full hours** of Week 14 for every student's live project presentation (unseen dataset + 1 live code modification + 8 Justification Questions). Keep lecture synthesis to **20–25 min** and PyQuest CORE to **35 min** (or open for self-paced completion before the Final Exam).

#### 1. Minimum Learning Outcome
Every passing student must combine multiple structures cleanly inside `FastLogIndexer` (`dict` for $O(1)$ expected sensor bucket lookup + $O(k)$ copy, sorted timestamps + `bisect` for $O(\log n + k)$ time windows, size-$k$ min-heap via `heapq` for $O(n \log k)$ top-$k$ anomalies), separate upfront sort/build cost from query cost honestly on genuinely unsorted logs, and defend their own semester project using the **8 Engineering Justification Questions** + live modification on an unseen dataset.

#### 2. Prerequisite Assumptions
- **ASSUME:** All DSA W1–W13 structures + CP2 CSV/JSON (`w5`), Matplotlib (`w8`), `perf_counter()` (`w10`), modules (`w11`).
- **QUICK REFRESH:** Show the 14-week Master Big-O Selection Sheet (`spring/dsa/print.html`) with every required qualifier (`expected`, `amortized`, `O(h)`, `+ k`).

#### 3. New Concepts
- **Multi-index system design:** No single data structure wins every query — engineers pair complementary indexes (`dict` + sorted `bisect` + `heapq`) and track the upfront build break-even honestly.
- **Clean Python without hidden idioms:** explicit `if sid not in self._by_sensor:` bucket creation (no unexplained `setdefault`) and named key helpers (`_get_ts`, `_get_temp` — no raw `lambda`).
- **Capstone Defense & Honest Benchmark Reporting:** separating `indexed_build_and_sort` ($O(n \log n)$) from `indexed_queries` ($O(m \log n)$) on genuinely unsorted input, plus full 4-tool Measurement Model compliance.

#### 4. What to Draw on the Board
```text
Multi-Index Architecture (FastLogIndexer):
  Unsorted logs via ingest(): (ts_ms, sensor_id, level, temp_c)
      |
      +--> dict: _by_sensor[sid] -> list   | by_sensor(): O(1) exp
      |    (upfront build: O(n) exp)       | bucket + O(k) copy
      |                                    |
      +--> _ensure_sorted() + bisect       | in_time_range():
      |    (upfront sort: O(n log n)!)     | O(log n + k)
      |                                    |
      +--> heapq size-k min-heap           | top_k_hottest():
                                           | O(n log k), O(k) RAM

Upfront Cost Rule: NEVER benchmark pre-sorted logs and call build O(n)!
```

#### 5. Recommended Live-Code Example (10 min walkthrough)
```python
from bisect import bisect_left, bisect_right
import heapq

def _get_ts(rec): return rec[0]

class FastLogIndexer:
    def __init__(self, records=None):
        self._records = []
        self._by_sensor = {}
        self._by_ts = []
        self._ts_keys = []
        self._dirty = False
        if records is not None:
            for rec in records:
                self.ingest(rec)
            self._ensure_sorted()

    def ingest(self, record):
        self._records.append(record)
        sid = record[1]
        if sid not in self._by_sensor:
            self._by_sensor[sid] = []
        self._by_sensor[sid].append(record)
        self._dirty = True

    def _ensure_sorted(self):
        if self._dirty:
            self._by_ts = sorted(self._records, key=_get_ts)  # Upfront O(n log n)
            self._ts_keys = [r[0] for r in self._by_ts]
            self._dirty = False

    def by_sensor(self, sensor_id):
        # O(1) expected bucket lookup + O(k) list copy
        return list(self._by_sensor.get(sensor_id, []))

    def in_time_range(self, t_lo, t_hi):                      # O(log n + k)
        self._ensure_sorted()
        if t_lo > t_hi:
            return []
        lo = bisect_left(self._ts_keys, t_lo)
        hi = bisect_right(self._ts_keys, t_hi)
        return self._by_ts[lo:hi]

    def top_k_hottest(self, k):                               # O(n log k)
        if k <= 0:
            return []
        heap = []
        for idx, rec in enumerate(self._records):
            entry = (rec[3], idx, rec)  # temp_c, tie-breaker idx, record
            if len(heap) < k:
                heapq.heappush(heap, entry)
            elif entry[0] > heap[0][0]:
                heapq.heapreplace(heap, entry)
        return [item[2] for item in sorted(heap, reverse=True)]

# --- Tests with assert ---
logs = [(30, "S2", "WARN", 78.0), (10, "S1", "OK", 42.0), (20, "S1", "ERR", 95.0)]
ix = FastLogIndexer(logs)
ix.ingest((15, "S2", "WARN", 88.0))  # out-of-order ingest triggers _ensure_sorted()
assert len(ix.by_sensor("S1")) == 2 and ix.by_sensor("NOPE") == []
assert [r[0] for r in ix.in_time_range(10, 25)] == [10, 15, 20]
assert [r[3] for r in ix.top_k_hottest(2)] == [95.0, 88.0]
```

#### 6. Common Misconceptions
- **Trap:** Generating already-sorted test logs `(i * 10, ...)` and omitting `sorted()` from the upfront benchmark cost.  
  *Say in class:* `"If your factory logs arrive out of order across multiple buses, you MUST pay O(n log n) to sort before using bisect — always show upfront build + sort separately from query cost so your break-even point is honest."`
- **Trap:** Claiming *"My graph proves my project is O(n log n)"* during the live presentation.  
  *Say in class:* `"Say: our mathematical analysis gives O(n log n), and our self.ops curve plus batched perf_counter() timings empirically confirm that scaling across n = 100 to 5,000."`
- **Trap:** Trying to answer a time-range query `[t_lo, t_hi]` with a hash table.  
  *Say in class:* `"Hash tables destroy key order — pair a dict for exact sensor IDs with bisect or a balanced BST for ordered ranges."`

#### 7. Optional Material (Skip If Tight)
- Full live-coding of `FastLogIndexer` (walk through the architecture diagram in 10 min so full time stays available for the ~2 h student live presentations).

#### 8. PyQuest CORE Workload (`35 min` total — deliberately light for 2 h presentations!)
- `dsa-w14-concept-ds-selection` (`concept`, `10m`): Choosing data structures for mixed workloads.
- `dsa-w14-build-log-indexer` (`build_structure`, `15m`, `cls:FastLogIndexer`, `st:hash_table`): `dict` + `bisect` + `heapq`.
- `dsa-w14-measure-indexer-vs-scan` (`measure_ops`, `10m`): Indexed sensor lookups vs linear log scans.

#### 9. Expected Checkpoint (`dsa-w14-chk`, 15 min, 3 randomized variants)
- **v0:** `q1` `FastLogIndexer` query complexities · `q2` Honest upfront indexing cost · `c1` (`code`) `index_by_sensor(records)`.
- **v1:** `q1` Selecting ADTs for mechatronics workloads · `q2` Output-sensitive `O(log n + k)` bound · `c1` (`code`) `records_in_time_range`.
- **v2:** `q1` Size-$k$ heap vs full sort · `q2` Four measurement tools in capstone report · `c1` (`code`) `top_k_hottest(records, k)`.

#### 10. Extension Ideas for Stronger Students
- **PRACTICE (30m):** `dsa-w14-prac-indexer-edges`, `dsa-w14-prac-honest-benchmark`, `dsa-w14-prac-structure-match`.
- **CHALLENGE (30m):** `dsa-w14-chal-beat-log-workload`, `dsa-w14-chal-sliding-window-max` (Monotonic Deque $O(n)$ window max).
- **Final Exam & AA Handoff:** Point students to `spring/dsa/exam-prep/final.html` (10-question mock quiz + 4 worked problems) and `spring/dsa/print.html`. Close the semester by previewing Year 3 **Algorithm Analysis (`aa/`)**: Dijkstra (W9), A\* (W10), Topological Sort (W11), Kruskal/MST (W12), Grid DP (W13), and TSP / P vs NP (W14).
