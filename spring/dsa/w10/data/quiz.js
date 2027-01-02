window.DSA_QUIZ_W10 = [
  {
    id: "w10-q1",
    week: 10,
    clo: "CLO6",
    difficulty: "easy",
    type: "mcq",
    prompt: "In a 0-indexed binary min-heap stored in a Python list `h`, what TWO invariants MUST hold at every node?",
    options: [
      "The tree is complete (filled top-to-bottom, left-to-right), AND every parent satisfies `h[parent] <= h[child]`",
      "Every node satisfies `h[left] < h[parent] < h[right]` like a BST",
      "The list `h` must be completely sorted from index 0 to `len(h) - 1`",
      "Leaves must always hold smaller priorities than the root"
    ],
    answer: 0,
    misconceptions: {
      "1": "That left < parent < right rule belongs to Binary Search Trees (Week 9), not heaps!",
      "2": "Heaps only enforce parent <= children (`[10, 40, 15, 50]` is a valid min-heap even though `40 > 15`!).",
      "3": "In a min-heap, the minimum element sits at root `h[0]`, and descendants are larger or equal."
    },
    hint: "One rule controls the shape of the tree (so a flat list needs no None pointers); the other controls parent vs. child values.",
    explain: "A binary min-heap combines completeness (no gaps before the last index) with the heap-order property `h[parent] <= h[child]`."
  },
  {
    id: "w10-q2",
    week: 10,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "In a 0-indexed binary heap stored in list `h`, a node sits at index `i = 6`. What is the index of its PARENT?",
    answer: 2,
    hint: "Use 0-indexed parent formula `(i - 1) // 2`.",
    explain: "Parent index of i = 6 is `(6 - 1) // 2 = 5 // 2 = 2` (since node 2's children are `2*2+1 = 5` and `2*2+2 = 6`)."
  },
  {
    id: "w10-q3",
    week: 10,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "What exact line does this 0-indexed child-index calculation print for node index `i = 3`?",
    code: "i = 3\nleft = 2 * i + 1\nright = 2 * i + 2\nprint(left, right)",
    answer: "7 8",
    verify: { mode: "stdout" },
    hint: "Compute `2 * 3 + 1` and `2 * 3 + 2`.",
    explain: "For 0-indexed heap arrays, node 3 has left child `7` and right child `8`."
  },
  {
    id: "w10-q4",
    week: 10,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Insert keys `[30, 20, 40, 10]` one by one into an empty 0-indexed min-heap using sift-up. Write the resulting heap list (as `[a, b, c, d]`):",
    answer: "[10, 20, 40, 30]",
    hint: "After 30 -> [30]; 20 -> [20, 30]; 40 -> [20, 30, 40]; 10 appends at index 3 -> swaps with 30 (idx 1) -> swaps with 20 (idx 0).",
    explain: "10 sifts up from index 3 -> 1 -> 0, leaving [10, 20, 40, 30]."
  },
  {
    id: "w10-q5",
    week: 10,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Given valid min-heap `h = [10, 20, 15, 40, 30, 50]`, perform ONE `extract_min()` operation (pop root `10`, move last item `50` to index `0`, and sift down). Write the resulting 5-element heap list:",
    answer: "[15, 20, 50, 40, 30]",
    hint: "50 moves to index 0 -> compares children 20 (idx 1) and 15 (idx 2) -> swaps with smaller child 15 -> 50 at idx 2 stops cleanly (left child 50 out of range? Wait: len is 5, 2*2+1 = 5 >= 5).",
    explain: "15 rises to index 0 while 50 lands at leaf index 2 -> [15, 20, 50, 40, 30]."
  },
  {
    id: "w10-q6",
    week: 10,
    clo: "CLO6",
    difficulty: "medium",
    type: "mcq",
    prompt: "During `extract_min` sift-down, suppose parent `50` has two children `20` (left) and `12` (right). Why MUST `50` swap with `12` instead of `20`?",
    options: [
      "Swapping with the SMALLER child ensures the new parent (`12`) is `<=` BOTH children (`12 <= 20` and `12 <= 50`)",
      "Because swapping with the left child always breaks tree completeness",
      "Because Python forbids assigning to odd array indices",
      "Because `12` is guaranteed to be larger than `20`"
    ],
    answer: 0,
    misconceptions: {
      "1": "Both swaps keep the exact same array positions; the issue is the heap-order property (`20 > 12`), not completeness.",
      "2": "Python list indices allow assignments at any valid index.",
      "3": "We pick `12` precisely because `12 < 20` (the smaller child)."
    },
    hint: "Check what happens if you mistakenly promote `20` above `12`: is `20 <= 12` true?",
    explain: "Promoting the smaller child guarantees `new_parent <= other_child`, preserving min-heap order."
  },
  {
    id: "w10-q7",
    week: 10,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "What are the worst-case time complexities of `peek_min`, `insert` (push), and `extract_min` (pop) on an n-element binary min-heap?",
    options: [
      "`peek_min` is O(1); `insert` is O(log n); `extract_min` is O(log n)",
      "All three operations take O(log n)",
      "`insert` is O(1); `extract_min` is O(n)",
      "All three operations take O(1)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Reading `h[0]` touches index 0 directly without looping or sifting, so `peek_min` is O(1).",
      "2": "In a heap, `insert` may sift all the way to root in O(log n), while `extract_min` sifts down O(log n) — much faster than an unsorted list's O(n) pop!",
      "3": "Sift-up and sift-down climb/descend tree height log₂ n."
    },
    hint: "Remember completeness guarantees tree height is at most floor(log₂ n).",
    explain: "`h[0]` is O(1) to inspect, whereas sift-up and sift-down traverse at most tree height O(log n)."
  },
  {
    id: "w10-q8",
    week: 10,
    clo: "CLO3",
    difficulty: "easy",
    type: "output",
    prompt: "What does this Python `heapq` alarm-priority snippet print?",
    code: "import heapq\npq = []\nheapq.heappush(pq, (4, \"LOG\"))\nheapq.heappush(pq, (1, \"ESTOP\"))\nheapq.heappush(pq, (2, \"BRAKE\"))\nfirst = heapq.heappop(pq)\nsecond = heapq.heappop(pq)\nprint(first[1], second[1], pq[0][1])",
    answer: "ESTOP BRAKE LOG",
    verify: { mode: "stdout" },
    hint: "`heapq` is a min-heap comparing tuple index 0 first: `1 < 2 < 4`.",
    explain: "1 (ESTOP) pops first, 2 (BRAKE) pops second, and 4 (LOG) remains at `pq[0]`."
  },
  {
    id: "w10-q9",
    week: 10,
    clo: "CLO6",
    difficulty: "medium",
    type: "output",
    prompt: "When two alarms share the SAME priority `(2, ...)`, a FIFO tie-breaker integer `seq` prevents string comparison errors and preserves arrival order. What does this print?",
    code: "import heapq\npq = []\nheapq.heappush(pq, (2, 0, \"Z_MOTOR\"))\nheapq.heappush(pq, (2, 1, \"A_PUMP\"))\nprint(heapq.heappop(pq)[2])",
    answer: "Z_MOTOR",
    verify: { mode: "stdout" },
    hint: "Python compares tuples element-by-element left to right: priority `2 == 2`, so it compares `seq = 0 < 1`!",
    explain: "Tuple comparison checks index 0 (equal `2`), then index 1 (`0 < 1`), popping `\"Z_MOTOR\"` first in FIFO order."
  },
  {
    id: "w10-q10",
    week: 10,
    clo: "CLO6",
    difficulty: "medium",
    type: "mcq",
    prompt: "Which list CANNOT be a valid 0-indexed binary min-heap?",
    options: [
      "`[10, 25, 18, 30, 22, 40]`",
      "`[10, 18, 25, 40, 30, 28]`",
      "`[5, 5, 12, 9, 8]`",
      "`[1, 100, 2, 200]`"
    ],
    answer: 0,
    misconceptions: {
      "1": "Parent 18 <= (40, 30) and parent 25 <= 28 -> valid!",
      "2": "Equal parent/child `5 <= 5` is allowed in a min-heap.",
      "3": "Even `[1, 100, 2, 200]` satisfies `1 <= 100`, `1 <= 2`, and `100 <= 200`!"
    },
    hint: "Check index 1 and its right child `(2*1 + 2 = 4)` in option A: `25 <= 22`?!",
    explain: "In `[10, 25, 18, 30, 22, 40]`, parent `h[1] = 25` is greater than its right child `h[4] = 22`, violating min-heap order."
  },
  {
    id: "w10-q11",
    extra: true,
    week: 10,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "How does our course's Heapsort sort `[35, 12, 48, 20, 8]` in ascending order using `MinHeap`?",
    options: [
      "Push all n items into the MinHeap, then call `extract_min()` n times appending into a new ascending list `out` — total O(n log n)",
      "Move the minimum root to the last index inside a min-heap without extra space",
      "Read `h[0 .. n-1]` directly because a min-heap is already sorted",
      "Pop from the end `h.pop()` repeatedly until empty"
    ],
    answer: 0,
    misconceptions: {
      "1": "Moving the minimum to the tail of a min-heap would place smallest keys last (descending!), which is why in-place heapsort uses a max-heap instead.",
      "2": "Level-order array `h` only guarantees parent <= child, not total sorted order.",
      "3": "`h.pop()` removes bottom leaves arbitrarily without ordering."
    },
    hint: "n calls to `push` or `extract_min` each cost O(log n).",
    explain: "Building the min-heap and extracting the minimum n times produces ascending order in O(n log n) time."
  },
  {
    id: "w10-q12",
    extra: true,
    week: 10,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Suppose we run `heapq.heapify(arr)` in-place on `arr = [50, 30, 40, 10, 20]` and then call `heapq.heappop(arr)` twice. What is the NEW root `arr[0]` afterwards?",
    code: "import heapq\narr = [50, 30, 40, 10, 20]\nheapq.heapify(arr)\na = heapq.heappop(arr)\nb = heapq.heappop(arr)\nprint(arr[0])",
    answer: 30,
    verify: { mode: "stdout" },
    hint: "Two smallest values `10` and `20` are popped first, leaving the 3rd smallest (`30`) at `arr[0]`.",
    explain: "After popping 10 and 20, the smallest remaining value `30` sits at root `arr[0]`."
  },
  {
    id: "w10-q13",
    week: 10,
    clo: "CLO7",
    difficulty: "medium",
    type: "mcq",
    prompt: "An industrial controller processes 10,000 incoming sensor jobs, always needing to dispatch the highest-urgency (lowest priority number) waiting job immediately as new jobs keep arriving. Why is a Binary Min-Heap far better than re-sorting a list or keeping a sorted array?",
    options: [
      "Min-heap supports BOTH arriving jobs (`heappush`) and urgent dispatch (`heappop`) in O(log n), avoiding O(n) array shifts or O(n log n) re-sorts",
      "A min-heap uses O(1) memory total regardless of job count",
      "A min-heap lets you find arbitrary middle keys in O(1)",
      "Python's `list.insert(0, x)` is faster than a heap for 10,000 jobs"
    ],
    answer: 0,
    misconceptions: {
      "1": "A heap storing n pending jobs uses O(n) array memory.",
      "2": "Heaps give O(1) access ONLY to the root minimum; searching arbitrary values is O(n).",
      "3": "Inserting into the front of a sorted list shifts up to n items in O(n) per arrival."
    },
    hint: "Compare O(log n) push + O(log n) pop against O(n) shifting on every arrival.",
    explain: "When insertions and minimum-removals interleave dynamically, a heap maintains O(log n) cost on both ends."
  },
  {
    id: "w10-q14",
    extra: true,
    week: 10,
    clo: "CLO3",
    difficulty: "hard",
    type: "bug",
    prompt: "A student tries to inspect whether a node has a right child in `sift_down` and writes this bug. When `h` has length 4 (`indices 0, 1, 2, 3`) and `i = 1`, what error occurs?",
    code: "def bad_step(h, i):\n    left = 2 * i + 1\n    right = 2 * i + 2\n    if h[left] < h[i] or h[right] < h[i]:\n        return True\n    return False",
    options: [
      "IndexError when `left` or `right` `>= len(h)` (`right = 4` crashes on 4-element `h`!)",
      "`2 * i + 1` computes the grandparent instead of child",
      "Tuples cannot be compared with `<`",
      "It checks parent instead of children"
    ],
    answer: 0,
    misconceptions: {
      "1": "In a 0-indexed heap, `2 * i + 1` and `2 * i + 2` are indeed the left and right children.",
      "2": "Integers and comparable tuples both support `<`.",
      "3": "It checks children `left`/`right` against `i`, just without bounds guards."
    },
    hint: "Trace `i = 1`, `len(h) = 4`: `right = 2 * 1 + 2 = 4`, valid indices are `0..3`!",
    explain: "Sift-down must always guard `left < len(h)` and `right < len(h)` BEFORE indexing `h[left]` or `h[right]`."
  },
  {
    id: "w10-q15",
    extra: true,
    week: 10,
    clo: "CLO1",
    difficulty: "medium",
    type: "order",
    answer: [0, 1, 2, 3],
    prompt: "Put the 4 phases of `extract_min()` on a non-empty min-heap `h` in exact execution order.",
    items: [
      "Save the root minimum value `min_val = h[0]`",
      "Pop the rightmost bottom element `last = h.pop()`",
      "If `h` is still non-empty, place `h[0] = last` at the root",
      "Sift `h[0]` downward, repeatedly swapping with the SMALLER child until `parent <= children` or reaching a leaf"
    ],
    hint: "Never shift the entire array left with `pop(0)` (that costs O(n)!); replace index 0 with the bottom leaf first.",
    explain: "Moving the last leaf to root preserves completeness in O(1), then sifting down restores heap order in O(log n)."
  },
  {
    id: "w10-q16",
    extra: true,
    week: 10,
    clo: "CLO6",
    difficulty: "hard",
    type: "mcq",
    prompt: "Python's `heapq` provides only a **min-heap**, yet a controller also wants to track and pop the **LARGEST** voltage spike priority first (`[45, 92, 18]`). Using Weeks 1–10 Python cleanly, how do you get max-heap behavior with `heapq`?",
    options: [
      "Push negated values `-x` (e.g. `(-45, ...)`), then negate back `-heapq.heappop(pq)` on extraction",
      "Call `heapq.maxpush()` which Python includes for max-heaps",
      "Reverse the array `h[::-1]` after every `heappush`",
      "Pass a negative index to `heapq.heappop(pq, -1)`"
    ],
    answer: 0,
    misconceptions: {
      "1": "`heapq` has no `maxpush` function in Python's standard library.",
      "2": "Reversing destroys the heap invariant and costs O(n) every insert.",
      "3": "`heapq.heappop` takes only the heap list argument."
    },
    hint: "When `a > b`, notice `-a < -b`!",
    explain: "Negating numeric priorities flips comparison order so the largest positive priority sits as the smallest negative value at `pq[0]`."
  },
  {
    id: "w10-q17",
    week: 10,
    clo: "CLO2",
    difficulty: "easy",
    type: "numeric",
    prompt: "In a 12-element 0-indexed binary min-heap (`len(h) == 12`, indices `0..11`), what is the index of the LAST node that has at least one child (i.e. largest non-leaf index)?",
    answer: 5,
    hint: "The last element sits at index `11`. Compute its parent index `(11 - 1) // 2`!",
    explain: "Index 5 has left child `2*5+1 = 11` (inside array), while indices `6..11` have `2*i+1 >= 13 >= 12` (all leaves)."
  },
  {
    id: "w10-q18",
    week: 10,
    clo: "CLO3",
    difficulty: "medium",
    type: "output",
    prompt: "What does this Python tuple comparison snippet print?",
    code: "t1 = (2, 10, \"MOTOR\")\nt2 = (2, 3, \"VALVE\")\nprint(t1 < t2, t2[0], t2[2])",
    answer: "False 2 VALVE",
    verify: { mode: "stdout" },
    hint: "Tuples compare index 0 (`2 == 2`), then index 1 (`10 < 3` is False!).",
    explain: "Since first fields tie (`2 == 2`), `10 < 3` evaluates to `False`, followed by `2` and `\"VALVE\"`."
  },
  {
    id: "w10-q19",
    extra: true,
    week: 10,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Why does calling `h.pop(0)` instead of swapping `h[0] = h.pop()` + sift-down DESTROY `extract_min()`?",
    options: [
      "`h.pop(0)` shifts all elements left by 1, breaking parent-child completeness links (requiring O(n) rebuild) AND costing O(n) time!",
      "`h.pop(0)` always raises IndexError on lists longer than 2",
      "`h.pop(0)` removes the last element instead of the first",
      "`h.pop(0)` automatically converts the list into a BST"
    ],
    answer: 0,
    misconceptions: {
      "1": "`h.pop(0)` works on non-empty lists, it is just O(n) and scrambles heap indices.",
      "2": "`h.pop()` removes the last element; `h.pop(0)` removes index 0.",
      "3": "Python lists do not convert to BSTs."
    },
    hint: "Imagine what happens to indices 1, 2, 3, 4 when every element shifts left by 1 slot!",
    explain: "Shifting indices changes every parent-child relationship `(i-1)//2` and takes O(n) shifting, violating both correctness and O(log n) speed."
  },
  {
    id: "w10-q20",
    extra: true,
    week: 10,
    clo: "CLO6",
    difficulty: "hard",
    type: "numeric",
    prompt: "How many swaps occur while pushing `k = 5` into the valid 7-node min-heap `h = [10, 20, 15, 30, 25, 40, 50]`?",
    answer: 3,
    hint: "5 appends at index 7 -> parent idx 3 (30 -> swap #1) -> parent idx 1 (20 -> swap #2) -> parent idx 0 (10 -> swap #3).",
    explain: "5 rises from leaf index 7 -> 3 -> 1 -> root 0, making exactly 3 swaps (tree height = 3)."
  },
  {
    id: "w10-q21",
    week: 10,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "Unlike a Python `list` (`[10, 20]`), why does creating a tuple `(1, \"ESTOP\")` prevent accidental key mutation inside a priority queue?",
    options: [
      "Tuples are immutable once created (`t[0] = 99` raises TypeError), protecting fixed priority/ID pairs",
      "Tuples can grow infinitely with `.append()`",
      "Tuples use zero bytes in memory",
      "Tuples automatically sort themselves on creation"
    ],
    answer: 0,
    misconceptions: {
      "1": "Lists have `.append()`; tuples are fixed-length immutable records.",
      "2": "Tuples still store their elements in contiguous references (slightly smaller overhead than lists).",
      "3": "Tuple elements remain in the exact order written `(priority, name)`."
    },
    hint: "Remember immutable vs. mutable types from earlier weeks.",
    explain: "Tuples lock a `(priority, seq, label)` record against accidental edits while queued."
  },
  {
    id: "w10-q22",
    extra: true,
    week: 10,
    clo: "CLO7",
    difficulty: "medium",
    type: "mcq",
    prompt: "Suppose you have a static list of 1,000,000 telemetry readings and want the **4 smallest readings** in ascending order, using O(k) extra heap memory (`k = 4`) or minimal overhead. How does keeping a size-4 max-heap (via `-val` in `heapq`) or `heapify` work?",
    options: [
      "Scanning once while maintaining a bounded 4-item heap finds the top 4 in O(n log k) with only O(k) extra RAM, or `heapify` + 4 pops takes O(n + k log n)",
      "We must run O(n²) Bubble Sort across all 1,000,000 values",
      "A Python `set` pops the 4 smallest readings automatically",
      "Binary search directly returns the 4 smallest from an unsorted array"
    ],
    answer: 0,
    misconceptions: {
      "1": "Bubble Sort on 10⁶ items takes ~10¹² steps!",
      "2": "Hash sets store unordered buckets and cannot extract minimums in O(1)/O(log k).",
      "3": "Binary search requires an already-sorted array and finds one target."
    },
    hint: "Keeping a heap of bounded size `k = 4` keeps memory tiny even for millions of readings.",
    explain: "A bounded heap of size `k` handles streaming top-k selection in O(n log k) time and O(k) space."
  },
  {
    id: "w10-q23",
    extra: true,
    week: 10,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why does calling `heapq.heapify(nums)` once on an already-filled n-element list run faster (O(n) time) than calling `heappush` n times from scratch (O(n log n))?",
    options: [
      "Bottom-up `heapify` skips the n/2 leaves (0 steps each) and only sifts short distances near the bottom, summing to < 2n steps = O(n)",
      "Because `heapify` skips checking children at every node",
      "Because `heapify` sorts only the first 10 elements",
      "Because `heapify` uses a hash table internally"
    ],
    answer: 0,
    misconceptions: {
      "1": "`heapify` checks parent-child heap order via sift-down from `(n//2 - 1)` down to `0`.",
      "2": "`heapify` produces a valid heap across all n items.",
      "3": "`heapify` rearranges the flat Python list in place."
    },
    hint: "Over half the nodes in a complete binary tree are leaves requiring zero sift-down steps!",
    explain: "Bottom-up sift-down spends zero steps on leaves, 1 max swap on depth h-1, summing linearly to O(n)."
  },
  {
    id: "w10-q24",
    extra: true,
    week: 10,
    clo: "CLO6",
    difficulty: "hard",
    type: "output",
    prompt: "Trace `sift_up` manually on `h = [10, 30, 20, 40, 25]` when inserting `15` at the end. What does this code print?",
    code: "h = [10, 30, 20, 40, 25]\nh.append(15)\ni = len(h) - 1\nwhile i > 0 and h[i] < h[(i - 1) // 2]:\n    p = (i - 1) // 2\n    tmp = h[i]\n    h[i] = h[p]\n    h[p] = tmp\n    i = p\nprint(h)",
    answer: "[10, 30, 15, 40, 25, 20]",
    verify: { mode: "stdout" },
    hint: "15 appends at index 5 -> parent is `(5-1)//2 = 2` (20) -> swap -> new index 2 -> parent 0 (10 <= 15, stops!).",
    explain: "15 swaps once with h[2] = 20 and stops below root h[0] = 10 -> [10, 30, 15, 40, 25, 20]."
  }
];
