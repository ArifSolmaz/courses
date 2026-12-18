window.DSA_RECAP_W8 = [
  {
    id: "w8-r1",
    week: 7,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "Look at the recursion stack order: what does wind_rec(3) print?",
    code: "def wind_rec(n):\n    if n <= 0:\n        return\n    wind_rec(n - 1)\n    print(n)\n\nwind_rec(3)",
    answer: "1\n2\n3",
    verify: { mode: "stdout" },
    hint: "wind_rec(3) waits on wind_rec(2), which waits on wind_rec(1), before printing as frames pop.",
    explain: "Because print(n) follows the recursive call, frames unwind LIFO from smallest (1) to largest (3)."
  },
  {
    id: "w8-r2",
    week: 7,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which O(n log n) sorting algorithm guarantees O(n log n) even in the worst case and preserves equal-key relative order (stable)?",
    options: [
      "Merge Sort",
      "Lomuto Quicksort with last-element pivot a[high]",
      "Selection Sort",
      "Insertion Sort"
    ],
    answer: 0,
    misconceptions: {
      "1": "Picking a[high] degrades to O(n²) on already-sorted input and is unstable.",
      "2": "Selection Sort is O(n²) and unstable.",
      "3": "Insertion Sort is O(n²) worst case on reversed input."
    },
    hint: "Dividing strictly at mid = len(arr) // 2 prevents unbalanced splits.",
    explain: "Merge Sort always has log₂ n balanced levels of O(n) merges and breaks ties with <=, giving O(n log n) worst case and stability."
  },
  {
    id: "w8-r3",
    week: 7,
    clo: "CLO1",
    difficulty: "medium",
    type: "mcq",
    prompt: "In Python, calling a[:mid] allocates a brand-new slice copy (O(mid) space), whereas passing (a, low, high) to quick_sort shares:",
    options: [
      "A reference (alias) to the exact same list object in place",
      "A sorted copy of the entire list",
      "Only the first and last numbers",
      "A new slice of length n - 1 on every swap"
    ],
    answer: 0,
    misconceptions: {
      "1": "Quicksort sorts in place without allocating full copies.",
      "2": "It passes the whole list reference plus integer boundaries low and high.",
      "3": "Swapping moves integers inside the same list object."
    },
    hint: "Think back to Week 7's call-stack diagram where every quick_sort frame showed obj1.",
    explain: "Passing (a, low, high) shares one aliased list object across all stack frames without copying elements."
  },
  {
    id: "w8-r4",
    week: 7,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Trace Lomuto partition(a, 0, 4) with pivot = a[4] = 20 on a = [35, 10, 40, 15, 20]. At what index does pivot 20 land?",
    code: "a = [35, 10, 40, 15, 20]\npivot = a[4]\ni = -1\nfor j in range(0, 4):\n    if a[j] <= pivot:\n        i = i + 1\n        t = a[i]\n        a[i] = a[j]\n        a[j] = t\nprint(i + 1)",
    answer: 2,
    hint: "Count how many items before index 4 are <= 20.",
    explain: "Only 10 and 15 satisfy <= 20, filling indices 0 and 1, so pivot 20 swaps into i + 1 = 2."
  },
  {
    id: "w8-r5",
    week: 3,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Binary search achieves O(log n) lookup ONLY when the list is sorted. What if we want O(1) average lookup by arbitrary sensor/CAN message ID without keeping entries sorted?",
    options: [
      "Hash tables (such as Python's dict and set), which map keys directly to bucket indices",
      "Bubble sort followed by linear search",
      "Singly linked list sequential hopping",
      "Recursion trees of depth n"
    ],
    answer: 0,
    misconceptions: {
      "1": "That would cost O(n²) + O(n) per lookup cycle.",
      "2": "Singly linked list search takes O(n).",
      "3": "Walking depth n takes O(n), not O(1)."
    },
    hint: "Remember Week 3's O(1) address jump vs today's key-to-bucket function.",
    explain: "A hash function maps a key straight to a bucket index in O(1) expected time — that is today's Week 8 core idea!"
  }
];
