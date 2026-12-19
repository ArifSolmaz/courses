/* ==========================================================================
   DSA Week 3 — Practice Question Bank (24 questions: 14 core, 10 extra)
   Strict Week 3 Python only (adds list.insert / list.pop).
   Every wrong MCQ/bug/trace option has targeted misconception feedback;
   every numeric/output/order question has a hint and worked explanation.
   ========================================================================== */
window.DSA_QUIZ_W3 = [
  {
    id: "w3-q01",
    week: 3,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Why does reading calib[4500] from a 10,000-element Python list take O(1) time instead of O(n)?",
    options: [
      "Elements sit in contiguous memory, so address = base + i * slot_size jumps straight to slot 4500",
      "Python keeps a hidden binary search index for every list",
      "Python scans from the nearest end (-1 or 0)",
      "Reading slot 4500 only works on sorted lists"
    ],
    answer: 0,
    misconceptions: {
      "1": "No search is needed; a single multiplication + addition computes the exact address.",
      "2": "Lists do not walk slot-by-slot from either end on a[i].",
      "3": "Direct indexing works in O(1) regardless of order."
    },
    explain: "Contiguous layout allows constant-time address arithmetic: one arithmetic jump reaches any index."
  },
  {
    id: "w3-q02",
    week: 3,
    clo: "CLO3",
    difficulty: "Core",
    type: "output",
    prompt: "What does this list mutation print?",
    code: "vals = [10, 20, 30, 40]\nvals.insert(1, 99)\nvals.pop(2)\nprint(vals)",
    answer: "[10, 99, 30, 40]",
    verify: { mode: "stdout" },
    hint: "After insert(1, 99), the list is [10, 99, 20, 30, 40]. Which value sits at index 2?",
    explain: "insert(1, 99) shifts [20, 30, 40] right; pop(2) removes 20 and shifts [30, 40] back left."
  },
  {
    id: "w3-q03",
    week: 3,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "What is the worst-case time complexity of inserting at the front of an n-element Python list with a.insert(0, x)?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
    answer: 2,
    misconceptions: {
      "0": "Appending at the BACK is O(1) amortized, but inserting at index 0 must shift all n items right.",
      "1": "Shifting contiguous elements touches all n slots to the right of index 0, not log n.",
      "3": "A single insert shifts each of the n items once (O(n)), not n² times."
    },
    explain: "All n existing elements shift right by one slot, taking O(n) work."
  },
  {
    id: "w3-q04",
    extra: true,
    week: 3,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Why does Python double list capacity (e.g. 2 -> 4 -> 8 -> 16) instead of growing capacity by 1 on every .append(x)?",
    options: [
      "Doubling makes resizing rare, keeping .append(x) O(1) amortized instead of O(n) every time",
      "Python forbids odd-length lists in memory",
      "Doubling sorts the list automatically",
      "Growing by +1 cannot store floats"
    ],
    answer: 0,
    misconceptions: {
      "1": "Logical len(a) can be odd or even; underlying capacity reserves extra spare slots.",
      "2": "Capacity reallocation preserves existing order; it never sorts.",
      "3": "Types are independent of capacity growth."
    },
    explain: "If capacity grew by +1, every append would copy all existing elements (O(n²) for n appends). Doubling makes copies infrequent."
  },
  {
    id: "w3-q05",
    week: 3,
    clo: "CLO4",
    difficulty: "Core",
    type: "numeric",
    prompt: "In binary search on sorted_vals = [5, 12, 19, 25, 31, 44, 58], searching for target = 44 starts with low = 0, high = 6. What is mid on the first check?",
    answer: 3,
    hint: "mid = (low + high) // 2 = (0 + 6) // 2.",
    explain: "(0 + 6) // 2 = 3, which inspects sorted_vals[3] = 25."
  },
  {
    id: "w3-q06",
    extra: true,
    week: 3,
    clo: "CLO4",
    difficulty: "Stretch",
    type: "output",
    prompt: "What does this binary search trace print?",
    code: "vals = [5, 12, 19, 25, 31, 44, 58]\nlow = 0\nhigh = len(vals) - 1\nwhile low <= high:\n    mid = (low + high) // 2\n    print(mid)\n    if vals[mid] == 44:\n        low = high + 1\n    elif vals[mid] < 44:\n        low = mid + 1\n    else:\n        high = mid - 1",
    answer: "3\n5",
    verify: { mode: "stdout" },
    hint: "First mid = 3 (vals[3]=25 < 44 -> low becomes 4). Next mid = (4 + 6) // 2.",
    explain: "First probe checks index 3 (25 < 44), second checks index 5 (44 == 44) and stops."
  },
  {
    id: "w3-q07",
    week: 3,
    clo: "CLO4",
    difficulty: "Core",
    type: "mcq",
    prompt: "Which requirement MUST hold before binary search can be used safely on a list?",
    options: [
      "The list length must be a power of 2",
      "The elements must already be in sorted order",
      "All values must be positive integers",
      "No duplicates may appear anywhere"
    ],
    answer: 1,
    misconceptions: {
      "0": "Binary search works for any list length n >= 0.",
      "2": "Binary search works on negative numbers, floats, and strings as long as they are sorted.",
      "3": "Standard binary search works with duplicates (it returns one matching index)."
    },
    explain: "Discarding half of the list relies on values being sorted."
  },
  {
    id: "w3-q08",
    week: 3,
    clo: "CLO2",
    difficulty: "Core",
    type: "numeric",
    prompt: "A thermistor table has 1,000 sorted entries. At most roughly how many comparisons does binary search need when a value is missing?",
    answer: 10,
    hint: "Find the smallest k with 2**k > 1000 (since 2**10 = 1024).",
    explain: "Because 2**10 = 1024, halving 1,000 shrinks the search interval to empty in at most 10 checks."
  },
  {
    id: "w3-q09",
    week: 3,
    clo: "CLO4",
    difficulty: "Bug",
    type: "bug",
    prompt: "What happens if this buggy binary search looks for a MISSING item like 17 in [10, 20, 30]?",
    code: "def bad_bsearch(arr, target):\n    low = 0\n    high = len(arr) - 1\n    while low < high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid\n    return -1",
    options: [
      "When low == high == 1 (value 20 > 17), while low < high stops early OR misses single-slot match if low == high",
      "mid becomes negative on odd lengths",
      "arr[mid] raises IndexError immediately on step 1",
      "It always sorts arr before searching"
    ],
    answer: 0,
    misconceptions: {
      "1": "(low + high) // 2 stays within [0, len-1].",
      "2": "high starts at len(arr) - 1 so mid is always valid.",
      "3": "Binary search never modifies the input list."
    },
    explain: "With `while low < high:` and `high = mid - 1`, searching for arr[0] or arr[-1] can terminate with low == high BEFORE checking that final element! Always use `while low <= high:` and `high = mid - 1`."
  },
  {
    id: "w3-q10",
    week: 3,
    clo: "CLO4",
    difficulty: "Bug",
    type: "bug",
    prompt: "Why can writing `high = mid` and `low = mid` (forgetting + 1 / - 1) cause an infinite loop?",
    code: "low = 0\nhigh = 1\n# target > arr[1] while low <= high:\nmid = (low + high) // 2  # mid = 0\nlow = mid  # low stays 0 forever!",
    options: [
      "When low = 0 and high = 1, mid = 0, so setting low = mid leaves [low, high] stuck at [0, 1] forever",
      "Python forbids dividing 1 by 2",
      "high = mid raises ValueError",
      "mid skips index 0 completely"
    ],
    answer: 0,
    misconceptions: {
      "1": "(0 + 1) // 2 cleanly produces 0.",
      "2": "Assignment high = mid is valid syntax.",
      "3": "mid actually equals 0 here, and stays 0 forever because neither bound shrinks."
    },
    explain: "Since we already checked arr[mid] != target, `mid` cannot be the answer — shrink past it with `low = mid + 1` or `high = mid - 1`."
  },
  {
    id: "w3-q11",
    week: 3,
    clo: "CLO1",
    difficulty: "Core",
    type: "output",
    prompt: "What does this manual shift-left delete simulation print?",
    code: "a = [10, 20, 30, 40]\nidx = 1\nfor k in range(idx, len(a) - 1):\n    a[k] = a[k + 1]\na.pop()\nprint(a)",
    answer: "[10, 30, 40]",
    verify: { mode: "stdout" },
    hint: "Slot 1 gets 30, slot 2 gets 40, and pop() removes the trailing duplicate.",
    explain: "Deleting index 1 shifts indices 2 and 3 left by one, then pops the tail."
  },
  {
    id: "w3-q12",
    week: 3,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Which operation on a Python list of length n is O(1)?",
    options: [
      "a.insert(0, x)",
      "a.pop(0)",
      "a[5] = 99",
      "Checking `x in a` on an unsorted list"
    ],
    answer: 2,
    misconceptions: {
      "0": "insert(0, x) shifts all n elements right -> O(n).",
      "1": "pop(0) shifts the remaining n - 1 elements left -> O(n).",
      "3": "Membership test on an unsorted list scans linearly -> O(n)."
    },
    explain: "Direct index read/write a[5] uses base + offset arithmetic in O(1) time."
  },
  {
    id: "w3-q13",
    extra: true,
    week: 3,
    clo: "CLO4",
    difficulty: "Stretch",
    type: "order",
    prompt: "Put these binary search steps in exact execution order inside `while low <= high:`.",
    items: [
      "Compute mid = (low + high) // 2",
      "Compare arr[mid] == target (if equal, return mid)",
      "If arr[mid] < target, discard left half with low = mid + 1",
      "Otherwise discard right half with high = mid - 1"
    ],
    answer: [
      "Compute mid = (low + high) // 2",
      "Compare arr[mid] == target (if equal, return mid)",
      "If arr[mid] < target, discard left half with low = mid + 1",
      "Otherwise discard right half with high = mid - 1"
    ],
    hint: "First compute mid, then test equality, then narrow the appropriate half.",
    explain: "Each pass finds mid first, checks hit, then eliminates half of the remaining range."
  },
  {
    id: "w3-q14",
    week: 3,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "What are the best-case and worst-case time complexities of binary search on a sorted n-element list?",
    options: [
      "Best O(1), worst O(n)",
      "Best O(1), worst O(log n)",
      "Best O(log n), worst O(n)",
      "Best O(n), worst O(n)"
    ],
    answer: 1,
    misconceptions: {
      "0": "That is linear search! Binary search worst case is O(log n), not O(n).",
      "2": "If the very first `mid` equals target, binary search returns in O(1) (1 step).",
      "3": "Binary search never scans all n items."
    },
    explain: "Hit at first `mid` is O(1); halving down to an empty interval is O(log n)."
  },
  {
    id: "w3-q15",
    extra: true,
    week: 3,
    clo: "CLO7",
    difficulty: "Stretch",
    type: "mcq",
    prompt: "An unsorted CAN-bus buffer receives 50 readings, and you only search it ONCE. Which search is better overall?",
    options: [
      "Linear search (O(n)) — sorting first would cost more than one linear scan",
      "Binary search directly on the unsorted list",
      "Sort with O(n²) first and then run binary search for a single query",
      "pop(0) until found"
    ],
    answer: 0,
    misconceptions: {
      "1": "Binary search gives wrong answers on unsorted data!",
      "2": "Sorting takes at least O(n log n) or O(n²), more expensive than one O(n) scan.",
      "3": "Destroying the list with O(n) pop(0) per item takes O(n²)."
    },
    explain: "A single lookup on unsorted data is fastest via linear search; sorting pays off when many lookups reuse the sorted table."
  },
  {
    id: "w3-q16",
    extra: true,
    week: 3,
    clo: "CLO3",
    difficulty: "Core",
    type: "numeric",
    prompt: "If a list currently holds 6 items inside an internal buffer of capacity 8, how many items can be appended BEFORE the next capacity-doubling copy occurs?",
    answer: 2,
    hint: "Capacity is 8 and 6 slots are used.",
    explain: "Slots 6 and 7 are still empty (2 free appends); the 3rd append triggers resizing 8 -> 16."
  },
  {
    id: "w3-q17",
    extra: true,
    week: 3,
    clo: "CLO3",
    difficulty: "Stretch",
    type: "output",
    prompt: "What does this sequence of pops print?",
    code: "q = [10, 20, 30, 40]\nx = q.pop()\ny = q.pop(0)\nprint(x, y, q)",
    answer: "40 10 [20, 30]",
    verify: { mode: "stdout" },
    hint: "pop() with no argument removes the last item; pop(0) removes the first item.",
    explain: "pop() takes 40 (O(1)), then pop(0) takes 10 (O(n) shift), leaving [20, 30]."
  },
  {
    id: "w3-q18",
    extra: true,
    week: 3,
    clo: "CLO4",
    difficulty: "Challenge",
    type: "trace",
    prompt: "Searching target = 2 in [4, 8, 12, 16, 20] with binary search (`low=0, high=4`). What are `(low, high)` right BEFORE the loop stops with `low > high`?",
    options: [
      "low = 0, high = -1",
      "low = 1, high = 0",
      "low = 0, high = 0",
      "low = 2, high = 1"
    ],
    answer: 0,
    misconceptions: {
      "1": "Step 1: mid=2 (12>2 -> high=1). Step 2: mid=0 (4>2 -> high=-1), so low=0, high=-1.",
      "2": "At low=0, high=0, mid=0 is checked (4 > 2) and high becomes mid - 1 = -1.",
      "3": "Target 2 is smaller than all elements, so low stays 0 and high moves below 0."
    },
    explain: "mid=2 -> high=1; mid=0 -> high=-1. Now low=0 > high=-1 terminates the loop."
  },
  {
    id: "w3-q19",
    extra: true,
    week: 3,
    clo: "CLO4",
    difficulty: "Stretch",
    type: "mcq",
    prompt: "In an NTC thermistor calibration table sorted in DESCENDING resistance [10000, 8200, 6500, 5100], if `res[mid] > measured_r`, which half holds `measured_r`?",
    options: [
      "The RIGHT half (mid + 1 .. high), because values get smaller as index increases",
      "The LEFT half (low .. mid - 1)",
      "Binary search cannot work on descending lists",
      "Both halves must be searched"
    ],
    answer: 0,
    misconceptions: {
      "1": "On an ASCENDING list you go left when mid > target; on a DESCENDING list smaller values sit to the RIGHT!",
      "2": "Binary search works on descending sorted lists — just flip the `<` vs `>` direction.",
      "3": "Descending order still lets us discard one half each check."
    },
    explain: "Because values decrease rightward, values smaller than res[mid] live at indices > mid (low = mid + 1)."
  },
  {
    id: "w3-q20",
    week: 3,
    clo: "CLO2",
    difficulty: "Core",
    type: "numeric",
    prompt: "A sorted lookup table doubles in size from 1,000,000 to 2,000,000 entries. How many EXTRA binary-search comparisons does the worst case add?",
    answer: 1,
    hint: "Doubling n adds log2(2) = 1 halving step.",
    explain: "One initial mid comparison cuts 2,000,000 down to 1,000,000, so worst-case checks grow by just 1."
  },
  {
    id: "w3-q21",
    week: 3,
    clo: "CLO3",
    difficulty: "Core",
    type: "numeric",
    prompt: "How many element shifts occur when calling `arr.insert(2, 99)` on a 6-element list `[10, 20, 30, 40, 50, 60]`?",
    answer: 4,
    hint: "Elements at indices 2, 3, 4, and 5 must move right by 1 slot.",
    explain: "Indices [2, 3, 4, 5] (4 elements) shift right so slot 2 opens for 99."
  },
  {
    id: "w3-q22",
    week: 3,
    clo: "CLO3",
    difficulty: "Core",
    type: "numeric",
    prompt: "How many element shifts occur when calling `arr.pop(2)` on `[10, 20, 99, 30, 40, 50, 60]` (7 elements)?",
    answer: 4,
    hint: "Elements at indices 3, 4, 5, and 6 slide left to fill index 2.",
    explain: "The 4 elements after index 2 shift one slot left."
  },
  {
    id: "w3-q23",
    extra: true,
    week: 3,
    clo: "CLO7",
    difficulty: "Stretch",
    type: "mcq",
    prompt: "A motion controller inserts new waypoints at the BACK (`append`) 1000 times and reads random waypoints by index (`path[k]`) 1000 times. Why is a Python list ideal?",
    options: [
      "Back append is O(1) amortized and random index access path[k] is O(1)",
      "Insert at index 0 is O(1) in Python lists",
      "A Python list automatically stays sorted after append",
      "Lists never need more memory"
    ],
    answer: 0,
    misconceptions: {
      "1": "Front insert is O(n), not O(1).",
      "2": "append() adds to the back in whatever order you pass.",
      "3": "Lists allocate larger capacity blocks as they grow."
    },
    explain: "Python lists excel at tail appends and O(1) random indexing."
  },
  {
    id: "w3-q24",
    extra: true,
    week: 3,
    clo: "CLO4",
    difficulty: "Challenge",
    type: "output",
    prompt: "What does this loop-based search return on duplicates?",
    code: "def find_first(vals, t):\n    for i in range(len(vals)):\n        if vals[i] == t:\n            return i\n    return -1\nprint(find_first([4, 9, 9, 9, 12], 9))",
    answer: "1",
    verify: { mode: "stdout" },
    hint: "It scans left-to-right starting at index 0 and returns on the first match.",
    explain: "Index 1 is the first slot holding 9, so find_first returns 1 immediately."
  }
];
