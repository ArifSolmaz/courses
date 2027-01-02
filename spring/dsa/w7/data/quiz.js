window.DSA_QUIZ_W7 = [
  {
    id: "w7-q1",
    week: 7,
    clo: "CLO1",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why MUST every recursive function define at least one base case?",
    options: [
      "So recursion stops cleanly instead of exhausting the call stack with RecursionError",
      "Because Python forbids if statements inside recursive functions",
      "To convert a list into a linked list automatically",
      "Because base cases turn O(n²) loops into O(1)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Recursive functions almost always begin with an if statement checking the base case.",
      "2": "Base cases control termination and return values, not structure types.",
      "3": "Recursion depth still consumes O(depth) stack frames; base cases prevent infinite calls."
    },
    hint: "What happens if a function calls itself unconditionally without a stopping rule?",
    explain: "Without a reachable base case, each call pushes a new stack frame until Python hits maximum recursion depth and raises RecursionError."
  },
  {
    id: "w7-q2",
    week: 7,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "What does this recursive step-down function print?",
    code: "def countdown(n):\n    if n <= 0:\n        print(0)\n        return 0\n    print(n)\n    return countdown(n - 1)\n\nres = countdown(3)",
    answer: "3\n2\n1\n0",
    verify: { mode: "stdout" },
    hint: "Notice print(n) executes BEFORE the recursive call countdown(n - 1).",
    explain: "countdown(3) prints 3, then countdown(2) prints 2, countdown(1) prints 1, and base case countdown(0) prints 0."
  },
  {
    id: "w7-q3",
    week: 7,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "Look carefully at WHERE print(n) sits relative to the recursive call! What does this print?",
    code: "def wind_up(n):\n    if n <= 0:\n        return 0\n    sub = wind_up(n - 1)\n    print(n)\n    return sub + n\n\nans = wind_up(3)\nprint(ans)",
    answer: "1\n2\n3\n6",
    verify: { mode: "stdout" },
    hint: "wind_up(3) pauses on line 4 until wind_up(2) finishes, which waits for wind_up(1), which waits for wind_up(0).",
    explain: "Unwinding prints smallest active frame first (1, then 2, then 3), then module prints ans = 6."
  },
  {
    id: "w7-q4",
    week: 7,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "In sum_slice(arr) using arr[1:], why does every frame on the call stack hold a DIFFERENT list object ID (unlike quick_sort(a, low, high))?",
    options: [
      "Slicing arr[1:] allocates a brand-new list copy each call, whereas index bounds pass an alias to the same list object",
      "Recursion always copies all global integers",
      "arr[1:] deletes elements from the caller's list in place",
      "quick_sort creates O(n) slices per frame"
    ],
    answer: 0,
    misconceptions: {
      "1": "Integers are immutable and slicing creates a shallow list copy, not copying unrelated variables.",
      "2": "Slicing never mutates the caller's original list.",
      "3": "quick_sort passes the original list reference with integer indices low and high (in place!)."
    },
    hint: "Remember Week 1 aliasing vs. copying: what does slice syntax a[low:high] create in memory?",
    explain: "List slicing allocates a fresh list object in memory, whereas passing the list plus low/high indices shares one aliased list across frames."
  },
  {
    id: "w7-q5",
    week: 7,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "At the deepest point while running factorial(4) recursively (factorial(4)->factorial(3)->factorial(2)->factorial(1)), how many factorial stack frames are simultaneously open (including factorial(1))?",
    code: "def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(4))",
    answer: 4,
    hint: "None of factorial(4), (3), (2) can return until factorial(1) hits the base case.",
    explain: "Frames for n = 4, 3, 2, 1 are all live on the LIFO call stack at once -> peak stack depth = 4."
  },
  {
    id: "w7-q6",
    week: 7,
    clo: "CLO1",
    difficulty: "bug",
    type: "bug",
    prompt: "Why does bad_count(5) crash with RecursionError instead of returning 5?",
    code: "def bad_count(n):\n    if n == 0:\n        return 0\n    return 1 + bad_count(n + 1)",
    options: [
      "Line 4 calls bad_count(n + 1), moving AWAY from the base case n == 0 instead of toward it",
      "Line 2 uses == instead of =",
      "1 + bad_count(...) cannot add integers",
      "Python forbids functions named bad_count"
    ],
    answer: 0,
    misconceptions: {
      "1": "== is the proper equality test inside conditions; = is assignment.",
      "2": "Adding 1 to a returned int works once the base case returns.",
      "3": "Any valid identifier is fine for a function name."
    },
    hint: "Trace bad_count(5) -> bad_count(6) -> bad_count(7)... does n ever reach 0?",
    explain: "Recursive progress must shrink toward the base case (n - 1 here, not n + 1)."
  },
  {
    id: "w7-q7",
    extra: true,
    week: 7,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Tower of Hanoi has minimal move recurrence T(n) = 2*T(n - 1) + 1 with T(1) = 1. Which closed form counts the exact moves for n calibration discs?",
    options: [
      "2ⁿ - 1 moves (exponential O(2ⁿ))",
      "n² moves (quadratic O(n²))",
      "n log₂ n moves",
      "2n moves (linear O(n))"
    ],
    answer: 0,
    misconceptions: {
      "1": "For n = 4, 2⁴ - 1 = 15 (near 16), whereas for n = 10, 2¹⁰ - 1 = 1023 vs n² = 100.",
      "2": "Halving problems give n log n; branching into TWO (n - 1) subcalls doubles work each level.",
      "3": "Moving the top (n - 1) discs TWICE per level grows exponentially, not linearly."
    },
    hint: "Check small values: n = 1 -> 1, n = 2 -> 3, n = 3 -> 7, n = 4 -> 15.",
    explain: "Doubling + 1 from 1 yields 1, 3, 7, 15, ... = 2ⁿ - 1, giving O(2ⁿ) complexity."
  },
  {
    id: "w7-q8",
    extra: true,
    week: 7,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "What does recursive fib(5) evaluate to? (fib(0)=0, fib(1)=1, fib(n)=fib(n-1)+fib(n-2))",
    code: "def fib(n):\n    if n <= 1:\n        return n\n    left = fib(n - 1)\n    right = fib(n - 2)\n    return left + right\n\nprint(fib(5))",
    answer: "5",
    verify: { mode: "stdout" },
    hint: "Compute bottom-up: fib(2)=1, fib(3)=2, fib(4)=3, fib(5)=fib(4)+fib(3).",
    explain: "fib values 0, 1, 1, 2, 3, 5 -> fib(5) returns and prints 5."
  },
  {
    id: "w7-q9",
    extra: true,
    week: 7,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why does naive recursive fib(n) run in exponential time (~O(2ⁿ))?",
    options: [
      "Each call spawns TWO subcalls fib(n - 1) and fib(n - 2), recomputing the same smaller subproblems many times",
      "Because addition left + right takes O(n) steps",
      "Because Python slices integers into binary lists",
      "Because base case n <= 1 returns twice"
    ],
    answer: 0,
    misconceptions: {
      "1": "Integer addition for small counts is O(1).",
      "2": "No lists are created in naive fib(n).",
      "3": "Each base call returns once in O(1), yet the binary recursion tree has exponentially many leaves."
    },
    hint: "Draw the recursion tree for fib(5): how many times does fib(2) appear?",
    explain: "Without storing previous answers, branching into two calls that shrink by 1–2 creates an exponential tree of duplicate calls."
  },
  {
    id: "w7-q10",
    week: 7,
    clo: "CLO1",
    difficulty: "easy",
    type: "trace",
    prompt: "Trace merging two sorted sensor timestamp lists: left = [12, 35, 50] and right = [18, 35, 42]. What is the printed merged list?",
    code: "left = [12, 35, 50]\nright = [18, 35, 42]\nout = []\ni = 0\nj = 0\nwhile i < len(left) and j < len(right):\n    if left[i] <= right[j]:\n        out.append(left[i])\n        i = i + 1\n    else:\n        out.append(right[j])\n        j = j + 1\nwhile i < len(left):\n    out.append(left[i])\n    i = i + 1\nwhile j < len(right):\n    out.append(right[j])\n    j = j + 1\nprint(out)",
    answer: "[12, 18, 35, 35, 42, 50]",
    verify: { mode: "stdout" },
    hint: "Compare left[i] and right[j] one pair at a time, taking the smaller item (and leftovers afterward).",
    explain: "Walk picks 12 (L), 18 (R), 35 (L, <= ties preserve stability), 35 (R), 42 (R), then appends leftover 50 -> [12, 18, 35, 35, 42, 50]."
  },
  {
    id: "w7-q11",
    week: 7,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why is Merge Sort O(n log n) in best, average, AND worst case?",
    options: [
      "It always splits the list into two halves (log₂ n tree levels), and merging each level visits all n elements once",
      "It cuts the list into one item and n - 1 items each time",
      "It runs Insertion Sort on every level from 1 to n",
      "Merging two sorted halves takes O(n²)"
    ],
    answer: 0,
    misconceptions: {
      "1": "That unbalanced split would give O(n²) levels; Merge Sort always cuts strictly at mid = len(arr) // 2.",
      "2": "Standard Merge Sort recurses down to length <= 1 and merges linearly.",
      "3": "Because left and right are already sorted, merging takes O(n) total per level."
    },
    hint: "Multiply (work per level in merge_lists) × (number of halving levels).",
    explain: "Halving by 2 gives O(log n) levels regardless of input order, and linear merging spends O(n) per level -> O(n log n) always."
  },
  {
    id: "w7-q12",
    week: 7,
    clo: "CLO4",
    difficulty: "medium",
    type: "mcq",
    prompt: "What are the extra-space and stability properties of standard array Merge Sort?",
    options: [
      "Not in-place (O(n) extra space for merged lists/slices), and STABLE (<= keeps equal-key left items first)",
      "In-place O(1) space, and unstable",
      "O(n²) extra space, and stable",
      "In-place O(1) space, and stable"
    ],
    answer: 0,
    misconceptions: {
      "1": "That describes Selection Sort (minus stability) or Heapsort, not array Merge Sort.",
      "2": "Active frames along ONE root-to-leaf path hold O(n) space total, not O(n²).",
      "3": "Standard array merge allocates output lists of total size O(n)."
    },
    hint: "Check line out = [] in merge_lists and left[i] <= right[j].",
    explain: "merge_lists builds a temporary combined list (O(n) space), and choosing left[i] on <= ties keeps Merge Sort stable."
  },
  {
    id: "w7-q13",
    extra: true,
    week: 7,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Trace Lomuto partition(a, 0, 4) with pivot = a[4] = 25 on a = [40, 15, 30, 10, 25]. What is a immediately after partition returns?",
    code: "a = [40, 15, 30, 10, 25]\npivot = a[4]\ni = -1\nfor j in range(0, 4):\n    if a[j] <= pivot:\n        i = i + 1\n        t = a[i]\n        a[i] = a[j]\n        a[j] = t\nt = a[i + 1]\na[i + 1] = a[4]\na[4] = t\nprint(a)",
    answer: "[15, 10, 25, 40, 30]",
    verify: { mode: "stdout" },
    hint: "Track i: j=0(40) skip; j=1(15<=25) i=0 swap(0,1); j=2(30) skip; j=3(10<=25) i=1 swap(1,3); finally swap(i+1=2, 4).",
    explain: "15 and 10 swap forward into indices 0..1; then pivot 25 swaps into index 2 with 30 -> [15, 10, 25, 40, 30]."
  },
  {
    id: "w7-q14",
    extra: true,
    week: 7,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Using Lomuto partition with the last element as pivot on a = [40, 15, 30, 10, 25], what index does partition(a, 0, 4) return (where pivot 25 lands)?",
    answer: 2,
    hint: "How many items in [40, 15, 30, 10] are <= 25?",
    explain: "Two elements (15 and 10) satisfy <= 25, filling indices 0 and 1, so pivot 25 swaps into index i + 1 = 2."
  },
  {
    id: "w7-q15",
    extra: true,
    week: 7,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "When does Lomuto Quicksort (picking last element a[high] as pivot) hit its O(n²) worst case?",
    options: [
      "When the input is already sorted (or reverse sorted), creating splits of size (n - 1) and 0 every step",
      "Only when all elements are distinct powers of 2",
      "On uniformly random sensor timestamps",
      "Never; Quicksort is always O(n log n)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Powers of 2 give balanced binary trees unless already sorted.",
      "2": "Random order produces roughly balanced partitions -> O(n log n) average.",
      "3": "Unlike Merge Sort, badly chosen pivots skew the tree into a length-n chain!"
    },
    hint: "Suppose a = [10, 20, 30, 40, 50] and pivot = a[high] = 50: how large are the two subproblems?",
    explain: "If every pivot is the extreme min or max, one side is empty and the other loses only 1 item -> n + (n-1) + ... = O(n²)."
  },
  {
    id: "w7-q16",
    week: 7,
    clo: "CLO1",
    difficulty: "order",
    type: "order",
    prompt: "Put the three stages of recursive divide-and-conquer sorting (Merge Sort) in execution order for a list longer than 1:",
    items: [
      "Split: find mid = len(arr) // 2 and slice left = arr[:mid], right = arr[mid:]",
      "Recurse: sort both halves via merge_sort(left) and merge_sort(right)",
      "Combine: merge the two sorted halves into one ordered list in O(n)"
    ],
    answer: [
      "Split: find mid = len(arr) // 2 and slice left = arr[:mid], right = arr[mid:]",
      "Recurse: sort both halves via merge_sort(left) and merge_sort(right)",
      "Combine: merge the two sorted halves into one ordered list in O(n)"
    ],
    hint: "Divide -> Solve smaller pieces -> Merge results.",
    explain: "Divide-and-conquer first splits at mid, recursively sorts left and right, and merges the sorted results."
  },
  {
    id: "w7-q17",
    extra: true,
    week: 7,
    clo: "CLO1",
    difficulty: "bug",
    type: "bug",
    prompt: "What happens if quick_sort recurses on the pivot index ITSELF (bad_qs(a, p, high)) instead of bad_qs(a, p + 1, high)?",
    code: "def partition(a, low, high):\n    return low\n\ndef bad_qs(a, low, high):\n    if low < high:\n        p = partition(a, low, high)\n        bad_qs(a, low, p - 1)\n        bad_qs(a, p, high)",
    options: [
      "If partition returns p == low (e.g. pivot was smallest), bad_qs(a, p, high) repeats the exact same range forever -> RecursionError",
      "It sorts twice as fast by checking p twice",
      "Python forbids calling bad_qs twice in one function",
      "It raises IndexError immediately on line 5"
    ],
    answer: 0,
    misconceptions: {
      "1": "The pivot is ALREADY in its final position after partition and must be excluded.",
      "2": "Two recursive calls are valid (just shrink BOTH subranges strictly).",
      "3": "Line 5 compares integers low < high cleanly; the bug is non-shrinking recursion."
    },
    hint: "Substitute low = 0, high = 3 when p returns 0 into bad_qs(a, p, high).",
    explain: "Including p when p == low fails to shrink [low, high], causing infinite recursion and RecursionError."
  },
  {
    id: "w7-q18",
    extra: true,
    week: 7,
    clo: "CLO4",
    difficulty: "medium",
    type: "mcq",
    prompt: "You need to sort 200,000 time-stamped robot telemetry events with a HARD real-time guarantee against worst-case O(n²) latency AND equal timestamps must keep their original sensor order. Which algorithm wins?",
    options: [
      "Merge Sort — guaranteed O(n log n) worst case and stable",
      "Insertion Sort — guaranteed O(n) worst case",
      "Lomuto Quicksort with a[high] pivot — guaranteed O(n log n) worst case",
      "Bubble Sort — lowest worst-case constant"
    ],
    answer: 0,
    misconceptions: {
      "1": "Insertion Sort degrades to O(n²) on random/reversed inputs (~4×10¹⁰ ops for 200k items!).",
      "2": "Lomuto Quicksort with fixed last pivot degrades to O(n²) on sorted/nearly sorted timestamps and is unstable.",
      "3": "Bubble Sort is O(n²) worst case."
    },
    hint: "Look for BOTH: worst-case O(n log n) AND stability.",
    explain: "Merge Sort guarantees O(n log n) worst case and preserves equal-timestamp ordering (stability)."
  },
  {
    id: "w7-q19",
    extra: true,
    week: 7,
    clo: "CLO1",
    difficulty: "output",
    type: "output",
    prompt: "What does this recursive power-divider function print?",
    code: "def trace_div(n):\n    if n <= 1:\n        return 1\n    return n + trace_div(n // 2)\n\nprint(trace_div(8))",
    answer: "15",
    verify: { mode: "stdout" },
    hint: "Unwind: trace_div(1)=1 -> trace_div(2)=2+1 -> trace_div(4)=4+3 -> trace_div(8)=8+7.",
    explain: "Sum is 8 + 4 + 2 + 1 = 15."
  },
  {
    id: "w7-q20",
    week: 7,
    clo: "CLO2",
    difficulty: "hard",
    type: "mcq",
    prompt: "In Python, suppose merge_sort creates two sub-slices arr[:mid] and arr[mid:] on every call. What is the PEAK memory held simultaneously on active slices during a single execution on an n-element list?",
    options: [
      "O(n) — slices finish left-branch first before right-branch slices are allocated",
      "O(log n) — slices hold zero copies",
      "O(n²) — slices never disappear",
      "O(1) — slicing only creates aliases"
    ],
    answer: 0,
    misconceptions: {
      "1": "Slicing copies half the array at the top level (n/2 + n/2), which is O(n), not O(log n).",
      "2": "n + n/2 + n/4 + ... sums to a geometric series <= 2n = O(n), not O(n²).",
      "3": "arr[:mid] allocates a brand-new list copy, unlike C pointer offsets."
    },
    hint: "Sum one active call path from root to leaf: n/2 + n/4 + n/8 + ... = ?",
    explain: "Because one depth-first branch finishes before the sibling slice runs, total live slice size along any path is bounded by n/2 + n/4 + ... < n -> O(n)."
  },
  {
    id: "w7-q21",
    week: 7,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Merge Sort splits an 8-element list down to length-1 lists. How many calls to merge_lists(...) execute in TOTAL while sorting 8 elements?",
    code: "calls = 0\ndef merge_lists(left, right):\n    out = []\n    i = 0\n    j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            out.append(left[i])\n            i = i + 1\n        else:\n            out.append(right[j])\n            j = j + 1\n    while i < len(left):\n        out.append(left[i])\n        i = i + 1\n    while j < len(right):\n        out.append(right[j])\n        j = j + 1\n    return out\n\ndef merge_sort_cnt(arr):\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    return merge_lists(merge_sort_cnt(arr[:mid]), merge_sort_cnt(arr[mid:]))\n\n# Internal nodes in an 8-leaf binary tree: 4 + 2 + 1\nprint(4 + 2 + 1)",
    answer: 7,
    hint: "Bottom level merges 4 pairs (sizes 1+1), middle level merges 2 pairs (2+2), top merges 1 pair (4+4).",
    explain: "Every merge combines two lists into one: 8 individual items need 4 + 2 + 1 = 7 merges total (always n - 1 merges!)."
  },
  {
    id: "w7-q22",
    extra: true,
    week: 7,
    clo: "CLO4",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why is Insertion Sort still sometimes faster than Merge Sort when n = 8 (tiny subarrays)?",
    options: [
      "Tiny inputs make recursion call-frame and slice allocation overhead larger than ~28 cheap shifts",
      "Insertion Sort is O(log n) for n <= 8",
      "Merge Sort becomes O(2ⁿ) on small arrays",
      "Python's for loop runs in O(1) when n < 10"
    ],
    answer: 0,
    misconceptions: {
      "1": "Big-O describes scaling as n grows; Insertion Sort is still O(n²), just with tiny constant overhead for n = 8.",
      "2": "Merge Sort stays O(n log n); its constant factor (recursive calls + slicing) dominates at n = 8.",
      "3": "A loop of n steps still takes n steps; the difference is constant-factor overhead."
    },
    hint: "Compare creating 15 recursive frames + list copies vs. shifting a handful of adjacent elements in place.",
    explain: "Big-O ignores constant factors, which matter for tiny arrays: Insertion Sort avoids function-call and list-allocation overhead when n is very small."
  },
  {
    id: "w7-q23",
    week: 7,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Consider data = [10, 20, 30, 40]. After slicing sub = data[1:3] and assigning sub[0] = 99, what does print(data, sub) output?",
    code: "data = [10, 20, 30, 40]\nsub = data[1:3]\nsub[0] = 99\nprint(data, sub)",
    answer: "[10, 20, 30, 40] [99, 30]",
    verify: { mode: "stdout" },
    hint: "Indices in data[1:3] include 1 and 2 (stop index 3 is excluded), and slicing creates a new list copy.",
    explain: "data[1:3] creates a separate copy [20, 30]; setting sub[0] = 99 modifies sub to [99, 30] while data stays [10, 20, 30, 40]."
  },
  {
    id: "w7-q24",
    extra: true,
    week: 7,
    clo: "CLO4",
    difficulty: "hard",
    type: "mcq",
    prompt: "At n = 100,000 sensor readings, roughly how much fewer operations does an O(n log₂ n) sort do compared to an O(n²) sort?",
    options: [
      "About 6,000× fewer operations (1.66 × 10⁶ vs. 10¹⁰)",
      "About 2× fewer operations",
      "About 10× fewer operations",
      "About 100,000× fewer operations"
    ],
    answer: 0,
    misconceptions: {
      "1": "That confuses a small constant speedup with asymptotic separation at n = 100,000.",
      "2": "n / log₂(n) at n = 100,000 is 100,000 / 16.6 ≈ 6,020, far larger than 10.",
      "3": "Dividing n² by n log₂ n cancels one n and leaves n / log₂ n ≈ 6,000 (not n)."
    },
    hint: "Compute the ratio n² / (n log₂ n) = n / log₂ n with log₂(100,000) ≈ 16.6.",
    explain: "n / log₂(100,000) ≈ 100,000 / 16.6 ≈ 6,020× fewer operations — the difference between milliseconds and minutes."
  }
];
