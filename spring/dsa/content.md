# Data Structures & Algorithms (Python, Colab + PyQuest)
**Kurum / Bölüm:** İstanbul Sağlık ve Teknoloji Üniversitesi (İSTÜN) — Mekatronik Mühendisliği
**Dönem:** Spring 2026-27 · **Süre:** 14 hafta — **3 saat/hafta**
**Format:** Google Colab notebook'ları (`notebooks/Week_01.ipynb`–`Week_14.ipynb`) + **PyQuest Arena** (`pyquest/dsa/`)
**Ön Koşul, Tanı Testi & Tekrar Erişimi:** CP1 ve CP2 (Python temelleri, fonksiyonlar, `list`/`dict`). Hafta 1'de PyQuest Arena tanıtımı (onboarding) ve **notlandırılmayan CP1+CP2 ön bilgi tanı testi (warm-up diagnostic)** uygulanır; eksik görülen CP1/CP2 becerileri için PyQuest içinde doğrudan **CP1 ve CP2 Review Mode** erişimi sunulur.

## 🎯 CORE MASTERY: "I can pick the right data structure and prove it"
> **Empirical Complexity Reasoning — measure, don't guess.** Given a performance
> problem, the student can identify the bottleneck, choose the right data
> structure or algorithm, implement it cleanly in Python, and *prove* the choice
> with operation counts (`count_ops`) and `time.perf_counter()` benchmarks.
>
> Every week teaches a new *data structure or algorithm* through the
> **BUILD → WATCH → MEASURE** loop in service of this ONE skill. The weekly
> question is always:
> **"When should I reach for this structure, and how do I prove it was the right choice?"**

## Haftalık çalışma seti (standart — notlandırılmayan pratik)
Her hafta 1 Colab notebook + interaktif tarayıcı pratiği:
- `notebooks/Week_XX.ipynb` (≈3 saat): teori + çalışan örnekler + uygulama + benchmark/plot
- **PyQuest Arena (`pyquest/dsa/`):** Haftalık 4 parçalı ilerleme (`CORE`, `PRACTICE`, `CHALLENGE`, `CHECKPOINT`), **Structure Lab (BUILD)**, **Trace It (WATCH)**, **Complexity Lab (`count_ops` MEASURE)**, **Algorithm Arena**, **Graph Quest** (Hafta 12'den itibaren) ve **CP1/CP2 Review Mode**
- **Değerlendirme:** Yalnızca **Vize (%50 — Hafta 1–7)** ve **Final (%50 — Hafta 1–14)**. Haftalık notebook'lar, PyQuest alıştırmaları, Hafta 1 CP1+CP2 tanı testi ve projeler notlandırılmayan pratik amaçlıdır; haftalık teslim veya son teslim tarihi yoktur (bkz. `web/DSA_Syllabus.html`).

## DSA hedefleri
- Big-O sezgisi ve kesin işlem sayımı (`count_ops`) + `time.perf_counter()` ile ölçerek kanıtlama — **THE core method**
- Python sınıfları (`class`, `__init__`, `self`, `__len__`, `__getitem__`) ile temel veri yapılarını sıfırdan kurma — **build it**
- İşaretçi, çağrı yığını, hash probu, ağaç gezintisi ve graf sınırlarını adım adım izleme (`Trace It`) — **watch it**
- Veri yapısı seçimini mekatronik mühendisliği bağlamında (robotik, CNC G-code, sensör akışları, görev zamanlama) ölçümle gerekçelendirme — **prove it**

## Ölçüm & Colab benchmark standardı
- **PyQuest Complexity Lab:** Kesin işlem sayımı (`count_ops`) ile cihaz hızından bağımsız deterministik büyüme karşılaştırması
- **Colab Notebook Benchmarks:** Aynı veri boyutlarında (`n = 1e3, 1e4, 1e5…`) yüksek çözünürlüklü `time.perf_counter()` (monotonik zamanlayıcı) ile ölçüm
- Sonuçları `matplotlib` ile çizdir (başlık, eksen etiketleri, lejant)
- 5–8 satırlık kısa yorum: *"Bu eğri neden bu şekilde büyüdü ve seçtiğim veri yapısı neden doğru?"*

---

## 14 Haftalık Konu Planı (DSA)

### PHASE 1: Measuring Cost & Growable Arrays (Weeks 1–2)
*"Before you choose a data structure, learn to measure cost and build Python classes cleanly"*

#### Week 01 — Measuring Cost, `list` vs `set` Lookup & Python Classes Primer (Part 1)
**Core mastery link:** Predict scaling with Big-O, then verify empirically using exact operation counting (`count_ops`) and `time.perf_counter()`. Your first real data structure proof: `list` `O(n)` vs `set` `O(1)` lookup.
- Measuring cost: exact operation counting (`count_ops`), plotting growth curves (`matplotlib`), timing with `time.perf_counter()`
- `list` vs `set` membership lookup (`in`) benchmark (`O(n)` vs `O(1)`)
- PyQuest Arena onboarding (`pyquest/dsa/`) + ungraded CP1+CP2 warm-up diagnostic (with CP1/CP2 review access)
- Python Classes Primer (Part 1): `class`, `__init__`, `self`, instance attributes, methods, `__repr__`

#### Week 02 — Arrays & Python Built-in Costs: `DynamicArray` & Classes Primer (Part 2)
**Core mastery link:** Understand how Python lists work under the hood by building your own growable `DynamicArray` and proving why `append` is amortized `O(1)` while `insert(0)` is `O(n)`.
- Growable array (`DynamicArray`): backing buffer, capacity doubling vs `+1` growth, amortized `O(1)` cost
- Python built-in `list` costs: cheap `append` vs expensive `insert(0)` measured with `count_ops` and `time.perf_counter()`
- Python Classes Primer (Part 2): `__len__`, `__getitem__`, state encapsulation, and class invariants

### PHASE 2: Linear Data Structures (Weeks 3–4)
*"Pointer chains, queues, and circular buffers for real-time mechatronics streams"*

#### Week 03 — Linked Lists: `Node` Class, Insert/Delete & Robot Undo Trail
**Core mastery link:** Contrast contiguous arrays with node chains. Pointer updates make front insertion `O(1)` without shifting, while tracing every link prevents lost nodes or broken chains.
- `Node` class (`value`, `next`) and singly `LinkedList`: `prepend`, `append`, `find`, `delete`, `__len__`
- Pointer rewiring traced live in **Trace It** (`head` and `.next` updates)
- Mechatronics application: robot undo trail; `O(1)` prepend vs array `insert(0)`

#### Week 04 — Stack, Queue & Deque: `RingBuffer` & G-Code Bracket Checker
**Core mastery link:** Match the linear ADT to the access pattern — LIFO stack for nested brackets, `deque` or fixed-capacity `RingBuffer` for `O(1)` FIFO streams instead of `O(n)` `list.pop(0)`.
- Stack (LIFO), Queue (FIFO), and `collections.deque` (`popleft()` `O(1)` vs `list.pop(0)` `O(n)`)
- Fixed-capacity circular ring buffer (`RingBuffer`) for a continuous sensor stream (`head`/`tail` wrap-around)
- Application: CNC G-code bracket checker using a stack

### PHASE 3: Recursion, Searching & Sorting (Weeks 5–7)
*"Call stacks, logarithmic search, and comparing sorting operation counts"*

#### Week 05 — Recursion: Call Stack in Trace It & Memoization (First Look)
**Core mastery link:** Every recursive call pushes a frame onto the call stack. Trace frames step by step, then see memoization strictly as a first look at caching repeated recursive calls.
- Recursion fundamentals: base case, recursive step, and live call-stack tracing in **Trace It**
- Memoization only as a first look: caching repeated recursive results with a `dict` or `functools.lru_cache`
- Operation-count comparison (`count_ops`): naive vs memoized recursion

#### Week 06 — Searching: Linear vs Binary Search
**Core mastery link:** Binary search cuts the search space in half (`O(log n)` vs `O(n)`), but only on sorted data — measure the break-even trade-off of *"sort once, search many times."*
- Linear search `O(n)` vs iterative binary search `O(log n)` (`lo`, `mid`, `hi` invariants and `bisect`)
- Break-even trade-off: *"sort once, search many times"* verified with `count_ops` and `time.perf_counter()`

#### Week 07 — Sorting: Insertion Sort & Merge Sort (Operation Counts Compared)
**Core mastery link:** No single sort wins on every input shape. Count comparisons and writes/shifts for insertion sort and merge sort on random, nearly-sorted, and reversed data.
- Insertion sort (`O(n^2)` worst, `O(n)` nearly sorted) vs merge sort (guaranteed `O(n log n)`)
- Exact operation counts compared across input distributions (and **Algorithm Arena** sorting race); Python's built-in `sorted()` (Timsort)

### PHASE 4: Hashing & Priority Queues (Weeks 8–9)
*"Average O(1) lookup tables and priority-ordered scheduling"*

#### Week 08 — Hash Tables: Chaining & Linear Probing
**Core mastery link:** See how `dict` and `set` achieve average `O(1)` lookup by implementing collision resolution both ways and measuring how load factor affects probe length.
- Hash functions (`hash(key) % m`), collisions, and load factor
- Separate chaining (bucket lists) vs open addressing with linear probing (including tombstone markers for deletion)

#### Week 09 — Heap & Priority Queue: Binary Heap & Welding Task Scheduler
**Core mastery link:** When you repeatedly need the highest-priority item, a binary heap gives `O(log n)` insert/extract and `O(1)` peek — beating repeated full sorting.
- Array-backed binary heap (`sift_up`, `sift_down`) and Python's `heapq` module
- Application: welding task scheduler + top-k benchmark (`heapq.nsmallest` vs `sorted()`)

### PHASE 5: Trees & Binary Search Trees (Weeks 10–11)
*"Hierarchical data and why tree shape determines search speed"*

#### Week 10 — Trees & Traversals
**Core mastery link:** Trees represent hierarchical systems cleanly; choosing pre-order, in-order, post-order, or level-order traversal depends on the question you need to answer.
- Tree terminology (`root`, `node`, `leaf`, `depth`, `height`) and `TreeNode` class
- Pre-order, in-order, post-order (recursive) and level-order (queue-based) traversals

#### Week 11 — Binary Search Trees: Insert, Search, Delete & Shape
**Core mastery link:** BSTs keep ordered data searchable in `O(log n)` when balanced — but sorted insertion order turns a BST into a degenerate `O(n)` chain. Measure the height and prove it.
- BST invariant (`left < node < right`): `insert`, `search`, and `delete` (0, 1, and 2 children)
- Balanced vs degenerate trees driven by insertion order; height and comparison-count benchmarks

### PHASE 6: Graphs & Robot Grid Paths (Weeks 12–13)
*"Networks, traversals, and shortest obstacle-free robot navigation"*

#### Week 12 — Graphs: Adjacency List vs Matrix, BFS & DFS (Graph Quest Opens)
**Core mastery link:** Choose adjacency lists for sparse networks and matrices for dense edge checks; use BFS for level-by-level reachability and DFS for deep exploration.
- Directed and undirected graphs: adjacency list vs adjacency matrix (memory and edge-query trade-offs)
- BFS (queue) and DFS (stack/recursion) with a `visited` set; connected components
- **Graph Quest** opens in PyQuest Arena (`pyquest/dsa/`)

#### Week 13 — Grid Paths for a Robot: BFS Shortest Path
**Core mastery link:** Model a 2D robot obstacle map as an implicit unweighted graph and guarantee minimum-step collision-free paths with BFS and parent-pointer reconstruction.
- 2D occupancy grid: 4-neighbor moves, obstacle & boundary checks, `visited` on enqueue
- BFS shortest path and parent-pointer path reconstruction for a mobile robot
- **Next-course pointer:** Weighted paths (varying edge/terrain costs) and advanced graph/optimization algorithms are covered in third-year **Algorithm Analysis (AA)** (`aa/`).

### PHASE 7: Capstone Project (Week 14)
*"Choose, build, measure, and prove — the complete empirical cycle"*

#### Week 14 — Project: Fast Log Indexer or Expanded Mechatronics Project
**Core mastery link:** Demonstrate full DSA mastery on a realistic engineering problem: select appropriate data structures, implement cleanly, benchmark against a naive baseline using `count_ops` / `time.perf_counter()`, plot growth curves, and justify why your choice was right.
- **Option A — Fast Log Indexer (`notebooks/Week_14.ipynb`):** Index sensor/system logs with `dict`/`set` and sorted lookup structures for ID, threshold, and time-range queries; benchmark indexed vs brute-force scan and plot growth curves.
- **Option B — Expand one of the four project notebooks already in `spring/dsa/web/`:**
  - CNC G-Code Validator (`spring/dsa/web/Week_05_P1_GCodeValidator.ipynb`)
  - Vibration Spike Detector (`spring/dsa/web/Week_05_P2_VibrationSpikeDetector.ipynb`)
  - Robotic Arm Undo / Redo (`spring/dsa/web/Week_05_P3_RoboticArmUndoRedo.ipynb`)
  - Welding Task Scheduler (`spring/dsa/web/Week_05_P4_WeldingTaskScheduler.ipynb`)
- Deliverable (ungraded synthesis practice): working implementation, benchmark plot (`time.perf_counter()` / `count_ops`), and a short engineering justification: *"Why was my data structure choice right?"*
