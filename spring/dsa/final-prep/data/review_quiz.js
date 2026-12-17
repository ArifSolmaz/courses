window.DSA_FINAL_REVIEW = [
  {
    id: "fin-rev-1",
    week: 1,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "Week 1 · List Aliasing vs. Copy: What exact line does this snippet print?",
    code: "a = [10, 20, 30]\nb = a\nc = a.copy()\nb[2] = 88\nc[0] = 5\nprint(a[0], a[2])",
    answer: "10 88",
    verify: { mode: "stdout" },
    hint: "Remember `b = a` creates an alias to the same list; `a.copy()` makes a fresh list.",
    explain: "`b[2] = 88` mutates the list shared with `a`, while `c[0] = 5` touches only the clone. Prints `10 88`."
  },
  {
    id: "fin-rev-2",
    week: 3,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Week 3 · Arrays vs. Binary Search: Storing `10,000` sorted calibration entries in a Python `list`, what are the Big-O costs of reading `table[500]` and running `binary_search(table, key)`?",
    options: [
      "`table[500]`: O(1) — `binary_search`: O(log n)",
      "`table[500]`: O(log n) — `binary_search`: O(1)",
      "Both cost O(n)",
      "`table[500]`: O(1) — `binary_search`: O(n)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Direct array indexing computes address `base + 500 * stride` in O(1); binary search halves repeatedly in O(log n).",
      "2": "Neither contiguous read nor sorted binary search scans all `n` elements.",
      "3": "Linear search is O(n); binary search on sorted data is O(log n)."
    },
    hint: "Contiguous indexing takes constant arithmetic time; binary search cuts the search window in half per probe.",
    explain: "Random access `table[i]` is O(1) and binary search is O(log n)."
  },
  {
    id: "fin-rev-3",
    week: 4,
    clo: "CLO4",
    difficulty: "medium",
    type: "mcq",
    prompt: "Week 4 · Sorting Choice: A microcontroller receives a 500-reading log where only the last 3 values are slightly out of order (almost completely sorted). Which sort runs fastest (O(n)) cleanly in place without recursion overhead?",
    options: [
      "Insertion Sort",
      "Selection Sort",
      "Standard Quicksort with last element as pivot",
      "Ascending Heapsort via `extract_min`"
    ],
    answer: 0,
    misconceptions: {
      "1": "Selection Sort still performs O(n²) comparisons even on already-sorted input.",
      "2": "Last-element Quicksort hits its O(n²) worst case on nearly-sorted or sorted arrays!",
      "3": "Heapsort always takes Theta(n log n) even when input is nearly sorted."
    },
    hint: "Which Week 4 sort stops shifting immediately whenever `a[j] <= key`?",
    explain: "Insertion Sort checks one neighbor per element on nearly sorted data, achieving O(n) time and O(1) space."
  },
  {
    id: "fin-rev-4",
    week: 5,
    clo: "CLO3",
    difficulty: "medium",
    type: "numeric",
    prompt: "Week 5 · Circular Ring Buffer: A fixed-capacity (`cap = 6`) ring buffer has `head = 4`, `tail = 4`, `count = 0`. You call `enqueue(11)`, `enqueue(22)`, `enqueue(33)`. What is the NEW value of `tail`?",
    answer: 1,
    hint: "Advance `tail = (tail + 1) % 6` three times starting from `tail = 4`: 4 -> 5 -> 0 -> ...",
    explain: "4 -> 5 -> 0 -> 1 (`(4 + 3) % 6 = 1`)."
  },
  {
    id: "fin-rev-5",
    week: 6,
    clo: "CLO7",
    difficulty: "medium",
    type: "mcq",
    prompt: "Week 6 · Pointer Rewiring Trap: To insert `new_node` right after `cur` in a singly linked list (`head -> [10] -> [20] -> [30]`), why MUST `new_node.next = cur.next` execute BEFORE `cur.next = new_node`?",
    options: [
      "If `cur.next = new_node` runs first, the only reference to `[20] -> [30]` is overwritten and `new_node.next` points to itself",
      "Python forbids creating two `.next` attributes on different nodes",
      "Otherwise `cur.next` becomes O(n) instead of O(1)",
      "Swapping the two lines deletes `head`"
    ],
    answer: 0,
    misconceptions: {
      "1": "Each `Node` instance holds its own `.next` field freely.",
      "2": "Both assignment orders take O(1); the wrong order corrupts the links!",
      "3": "`head` stays pointing to `[10]`, while nodes after `cur` are orphaned."
    },
    hint: "Ask: once `cur.next` changes to `new_node`, which variable still points to `[20]`?",
    explain: "Rewiring `cur.next` early destroys the only link to the rest of the list and turns `new_node.next = cur.next` into a self-loop."
  },
  {
    id: "fin-rev-6",
    week: 7,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "Week 7 · Recursion Call Stack: What exact line does this recursive countdown/sum function print?",
    code: "def rec_acc(n):\n    if n <= 1:\n        return 1\n    return n + rec_acc(n - 2)\n\nprint(rec_acc(6))",
    answer: "13",
    verify: { mode: "stdout" },
    hint: "Unroll: `rec_acc(6) = 6 + rec_acc(4)`, `rec_acc(4) = 4 + rec_acc(2)`, `rec_acc(2) = 2 + rec_acc(0)`, `rec_acc(0) = 1`.",
    explain: "`6 + 4 + 2 + 1 = 13` (watch the base case condition `n <= 1` returning `1` when `n = 0`!)."
  },
  {
    id: "fin-rev-7",
    week: 7,
    clo: "CLO4",
    difficulty: "medium",
    type: "mcq",
    prompt: "Week 7 · Merge Sort vs. Quicksort: Which combination accurately describes Merge Sort and standard last-pivot Quicksort on an array of `n` sensor readings?",
    options: [
      "Merge Sort: O(n log n) worst case, O(n) extra space, stable — Quicksort: O(n²) worst case on sorted input, O(log n) avg stack",
      "Merge Sort: O(n²) worst case — Quicksort: O(n log n) worst case always",
      "Both sorts require O(1) extra space and are stable",
      "Merge Sort takes O(n) on reverse-sorted arrays"
    ],
    answer: 0,
    misconceptions: {
      "1": "That swaps their worst-case bounds!",
      "2": "Merge Sort allocates O(n) temporary merge slices, and standard Lomuto Quicksort is unstable.",
      "3": "Merge Sort always divides to depth log2(n) and merges n items per level: Theta(n log n)."
    },
    hint: "Merge Sort splits blindly in half every time; last-pivot Quicksort can pick extreme min/max pivots.",
    explain: "Merge Sort guarantees O(n log n) worst-case stability with O(n) temp storage; Quicksort averages O(n log n) with small stack unless sorted input triggers O(n²)."
  },
  {
    id: "fin-rev-8",
    week: 8,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Week 8 · Linear Probing: A hash table of size `m = 5` uses `h(k) = k % 5` with linear probing. Insert `12`, then `17`, then `22` into `[None, None, None, None, None]`. Write the final 5-slot list (using `None` for empties):",
    answer: "[None, None, 12, 17, 22]",
    hint: "12 % 5 = 2 -> slot 2. 17 % 5 = 2 (full!) -> probe 3. 22 % 5 = 2 (full!), 3 (full!) -> probe 4.",
    explain: "12 lands at index 2, 17 probes to index 3, and 22 probes to index 4 -> `[None, None, 12, 17, 22]`."
  },
  {
    id: "fin-rev-9",
    week: 8,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Week 8 · Load Factor & Rehashing: Why must a dynamic hash table resize and rehash its keys when `load_factor = n / m` crosses ~0.7?",
    options: [
      "As buckets fill up, collisions and probe chains lengthen, degrading lookup from O(1) average toward O(n)",
      "Python dictionaries raise `MemoryError` if `len(d) == m`",
      "Because `hash(k) % m` stops returning integers above `0.7`",
      "Rehashing eliminates the need to store keys inside nodes"
    ],
    answer: 0,
    misconceptions: {
      "1": "Dictionaries resize internally well before exhaustion to preserve O(1) performance.",
      "2": "`%` works for any positive table capacity `m`.",
      "3": "Keys are still stored to check exact equality (`k1 == k2`) on collisions."
    },
    hint: "Think about what happens to average chain length (or linear-probe cluster size) when `n` approaches `m`.",
    explain: "Doubling bucket count `m` and reinserting keys under the new modulo keeps chains/clusters short so average lookup remains O(1)."
  },
  {
    id: "fin-rev-10",
    week: 9,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Week 9 · BST In-Order Traversal: A Binary Search Tree is built by inserting keys `[40, 20, 60, 10, 30, 50]` in order. Write its **in-order** traversal output list `[a, b, ...]`: ",
    answer: "[10, 20, 30, 40, 50, 60]",
    hint: "In-order traversal visits Left subtree -> Root -> Right subtree.",
    explain: "Because every left key < node < right key in a BST, in-order traversal always visits keys in sorted ascending order!"
  },
  {
    id: "fin-rev-11",
    week: 9,
    clo: "CLO5",
    difficulty: "hard",
    type: "mcq",
    prompt: "Week 9 · BST Two-Child Deletion: To delete node `40` from a BST when `40` has BOTH left and right children, which replacement keeps the BST property intact without rebuilding the tree?",
    options: [
      "Copy the **in-order successor** (smallest key in `40.right`) into `40`, then delete that successor node (which has at most a right child)",
      "Always replace `40` with its immediate right child regardless of `40.right.left`",
      "Replace `40` with the root of the entire tree",
      "Set `40` to `None` directly and discard its subtrees"
    ],
    answer: 0,
    misconceptions: {
      "1": "If `40.right` has a left child, promoting `40.right` directly leaves no clean slot for `40.left` + `40.right.left` without rewiring.",
      "2": "If `40` IS the root, replacing it with itself accomplishes nothing.",
      "3": "Setting it to `None` drops both subtrees and loses data!"
    },
    hint: "Pick the value immediately larger than `40` (leftmost node of right subtree): it has NO left child, so deleting its original node is trivial.",
    explain: "Replacing with the in-order successor (or in-order predecessor) preserves `left < node < right` everywhere cleanly."
  },
  {
    id: "fin-rev-12",
    week: 10,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "Week 10 · Binary Heap Index Arithmetic: In a 0-indexed min-heap list `h = [5, 14, 9, 22, 18, 12, 15]`, node `14` sits at index `1`. What is the index of its RIGHT child?",
    answer: 4,
    hint: "Right child of index `i` is `2 * i + 2`.",
    explain: "For `i = 1`, `right = 2 * 1 + 2 = 4` (`h[4] = 18`)."
  },
  {
    id: "fin-rev-13",
    week: 10,
    clo: "CLO3",
    difficulty: "medium",
    type: "output",
    prompt: "Week 10 · Priority Queue Tie-Breaking With Tuples: What exact line does this `heapq` script print?",
    code: "import heapq\npq = []\nheapq.heappush(pq, (2, 1, 'VALVE'))\nheapq.heappush(pq, (1, 2, 'ESTOP'))\nheapq.heappush(pq, (2, 0, 'PUMP'))\nfirst = heapq.heappop(pq)[2]\nsecond = heapq.heappop(pq)[2]\nprint(first, second)",
    answer: "ESTOP PUMP",
    verify: { mode: "stdout" },
    hint: "Tuple `(prio, seq, name)` compares element 0 (`prio`), then element 1 (`seq`) on ties.",
    explain: "`(1, 2, 'ESTOP')` has smallest priority `1`; next, `(2, 0, 'PUMP')` beats `(2, 1, 'VALVE')` because `seq 0 < seq 1` -> `ESTOP PUMP`."
  },
  {
    id: "fin-rev-14",
    week: 11,
    clo: "CLO6",
    difficulty: "medium",
    type: "mcq",
    prompt: "Week 11 · Graph Algorithm Selection: An AGV navigates a warehouse where corridors take different travel times (`1s`..`15s`). Which data-structure + algorithm pair finds the MINIMUM-TIME path?",
    options: [
      "Dijkstra's algorithm backed by a `heapq` min-heap",
      "BFS backed by a `collections.deque`",
      "DFS backed by a LIFO `list` stack",
      "Linear search on the unsorted edge list"
    ],
    answer: 0,
    misconceptions: {
      "1": "BFS counts minimum edge hops, ignoring unequal edge weights.",
      "2": "DFS finds some reachable path without minimizing hops or weight.",
      "3": "Linear scanning cannot assemble multi-hop route sums."
    },
    hint: "Unequal non-negative edge weights need a priority queue expanding lowest cumulative cost next.",
    explain: "Dijkstra with `heapq` handles non-negative weighted graphs in `O((V + E) log V)`."
  },
  {
    id: "fin-rev-15",
    week: 11,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Week 11 · Weighted Shortest Path Cost: Directed graph from `0`: `0->1 (3)`, `0->2 (9)`, `1->2 (2)`, `1->3 (10)`, `2->3 (4)`. What is Dijkstra's shortest cost `dist[3]`?",
    answer: 9,
    hint: "Pop `(0,0)` -> `dist[1]=3, dist[2]=9`. Pop `(3,1)` -> `2` relaxes to `3+2=5`. Pop `(5,2)` -> `3` relaxes to `5+4=9`!",
    explain: "Path `0 -> 1 -> 2 -> 3` costs `3 + 2 + 4 = 9`, beating `0 -> 2 -> 3` (13) and `0 -> 1 -> 3` (13)."
  },
  {
    id: "fin-rev-16",
    week: 11,
    clo: "CLO7",
    difficulty: "hard",
    type: "bug",
    prompt: "Week 11 · BFS Cycle Bug: Why does this BFS loop keep re-visiting vertices forever on cyclic graph `0-1-2-0`?\n```python\nq = deque([0])\nwhile len(q) > 0:\n    u = q.popleft()\n    for v in adj[u]:\n        q.append(v)\n```",
    options: [
      "Missing `visited` set (`if v not in visited: visited.add(v)`), so neighbors cycle back into `q` endlessly",
      "`deque` only works on trees, never graphs",
      "`popleft()` removes the rightmost element instead of the front",
      "`len(q) > 0` should use `len(q) >= 0`"
    ],
    answer: 0,
    misconceptions: {
      "1": "`deque` works cleanly on cyclic graphs as soon as a `visited` set blocks repeats.",
      "2": "`popleft()` always pops the front (`O(1)`).",
      "3": "`len(q) >= 0` is always true and would hang even with `visited`!"
    },
    hint: "Every undirected edge `(0, 1)` appears in both `adj[0]` and `adj[1]`.",
    explain: "Graphs contain cycles, so both BFS and DFS require a `visited` set to record discovered vertices."
  }
];
