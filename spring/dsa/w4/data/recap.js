window.DSA_RECAP_W4 = [
  {
    id: "w4-recap-1",
    week: 4,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why does reading temps[950] in a 1,000-element Python list take O(1) time instead of O(n)?",
    options: [
      "The CPU jumps directly to base_address + 950 * slot_bytes in one calculation",
      "Python caches the last 1,000 indices inside a separate dictionary",
      "Contiguous arrays keep a binary tree hidden above the list",
      "Python scans from the nearer end of the list, which halves the steps"
    ],
    answer: 0,
    misconceptions: {
      "1": "Lists are stored contiguously in RAM — no auxiliary dictionary is needed for integer indexing.",
      "2": "Arrays/lists use flat contiguous slots, not a tree structure.",
      "3": "Even scanning from the nearer end would still be O(n); contiguous memory computes the address directly in O(1)."
    },
    hint: "Recall the Week 3 contiguous memory block diagram starting at address 1000.",
    explain: "Because every array slot has the same width and sits back-to-back in memory, base_address + index * slot_size reaches any index in one jump: O(1)."
  },
  {
    id: "w4-recap-2",
    week: 4,
    clo: "CLO2",
    difficulty: "medium",
    type: "numeric",
    prompt: "A calibration list holds 12 items: [0..11]. How many elements must be shifted left if you call vals.pop(3)?",
    answer: 8,
    hint: "Items at indices 4, 5, 6, 7, 8, 9, 10, and 11 all move left by one slot.",
    explain: "Removing index i = 3 from length n = 12 shifts n - i - 1 = 12 - 3 - 1 = 8 elements one slot to the left."
  },
  {
    id: "w4-recap-3",
    week: 4,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "What does this binary search trace print?",
    code: "vals = [10, 22, 35, 48, 60, 75, 90]\nlow = 0\nhigh = 6\nwhile low <= high:\n    mid = (low + high) // 2\n    print(mid)\n    if vals[mid] == 60:\n        low = high + 1\n    elif vals[mid] < 60:\n        low = mid + 1\n    else:\n        high = mid - 1",
    answer: "3\n5\n4",
    verify: { mode: "stdout" },
    hint: "First mid = (0 + 6) // 2 = 3 (vals[3] = 48 < 60 -> low = 4). Next mid = (4 + 6) // 2 = 5 (vals[5] = 75 > 60 -> high = 4).",
    explain: "The midpoint sequence is 3 -> 5 -> 4, hitting 60 at index 4 on the third inspection."
  },
  {
    id: "w4-recap-4",
    week: 4,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "Starting with an empty dynamic array of capacity 2 that doubles whenever full, how many element COPIES happen during appends 1 through 5?",
    options: [
      "6 copies (2 copies at the 3rd append, then 4 copies at the 5th append)",
      "5 copies (1 copy on every single append)",
      "4 copies (only at the 5th append)",
      "2 copies (capacity doubles without copying old elements)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Appends into free slots perform 0 resizing copies.",
      "2": "Appends 1 and 2 fill capacity 2, so append 3 already triggers a resize from cap=2 to cap=4 (2 copies), before append 5 triggers cap=4 to cap=8 (4 copies).",
      "3": "Doubling allocates a new larger contiguous block and copies all existing items into it."
    },
    hint: "Trace cap=2 -> full after 2 items -> resize to cap=4 on 3rd -> full after 4 -> resize to cap=8 on 5th.",
    explain: "Appends 1 and 2 fit in capacity 2. Append 3 copies 2 items (cap becomes 4). Append 4 fits. Append 5 copies 4 items (cap becomes 8). Total copies = 2 + 4 = 6."
  },
  {
    id: "w4-recap-5",
    week: 4,
    clo: "CLO7",
    difficulty: "easy",
    type: "bug",
    prompt: "This search stops one step too early and returns -1 when the target sits in the last surviving 1-element slice. Which line has the bug?",
    code: "def binary_search(a, target):\n    low = 0\n    high = len(a) - 1\n    while low < high:\n        mid = (low + high) // 2\n        if a[mid] == target:\n            return mid\n        elif a[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1",
    options: [
      "Line 4: while low < high: skips checking when low == high",
      "Line 5: (low + high) // 2 rounds down instead of up",
      "Line 9: low = mid + 1 skips valid neighbors",
      "Line 12: should return 0 instead of -1"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "Integer floor division (low + high) // 2 is standard and works when bounds advance properly.",
      "2": "Advancing low = mid + 1 is necessary because a[mid] was already tested and excluded.",
      "3": "Returning -1 is the standard sentinel for not found."
    },
    hint: "What happens when the search narrows down to low == high == 4 and target == a[4]?",
    explain: "With while low < high:, the loop exits as soon as low == high without inspecting that single remaining slot. Always use while low <= high:."
  }
];
