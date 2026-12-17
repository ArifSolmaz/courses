window.DSA_RECAP_W5 = [
  {
    id: "w5-recap-1",
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "What is the list state after pass i = 1 of ascending Selection Sort on [48, 19, 35, 11, 27]?",
    code: "a = [48, 19, 35, 11, 27]\nfor i in range(2):\n    m = i\n    for j in range(i + 1, len(a)):\n        if a[j] < a[m]:\n            m = j\n    t = a[i]\n    a[i] = a[m]\n    a[m] = t\nprint(a)",
    answer: "[11, 19, 35, 48, 27]",
    verify: { mode: "stdout" },
    hint: "i = 0 swaps 48 (0) and 11 (3). On i = 1, 19 is already smallest in [1..4].",
    explain: "After pass 0: [11, 19, 35, 48, 27]. Pass 1 confirms 19 stays at index 1, leaving [11, 19, 35, 48, 27]."
  },
  {
    id: "w5-recap-2",
    week: 5,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which Week 4 sorting algorithm keeps duplicate values in original order AND drops down to O(n) operations on nearly sorted input?",
    options: [
      "Insertion Sort (with strict a[j] > key)",
      "Selection Sort",
      "Both Selection Sort and Insertion Sort",
      "Unmodified Bubble Sort without an early-exit flag"
    ],
    answer: 0,
    misconceptions: {
      "1": "Selection Sort is always O(n²) and standard swap-based Selection Sort is not stable.",
      "2": "Selection Sort still runs O(n²) comparisons on nearly sorted lists.",
      "3": "Without an early-exit flag, Bubble Sort runs all n - 1 passes in O(n²)."
    },
    hint: "Think of inserting one new reading into an almost-ordered buffer.",
    explain: "Insertion Sort using strict > preserves ties (stable) and finishes in O(n) when inputs have only a small number of inversions."
  },
  {
    id: "w5-recap-3",
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Using ascending Insertion Sort on reversed input [50, 40, 30, 20, 10], how many element shifts (a[j + 1] = a[j]) occur in total?",
    answer: 10,
    hint: "Shifts per step i = 1..4 are 1 + 2 + 3 + 4.",
    explain: "Each new key shifts past every earlier element: 1 + 2 + 3 + 4 = 10 total shifts."
  },
  {
    id: "w5-recap-4",
    week: 5,
    clo: "CLO4",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why do controllers compute the median of a 5-sample window rather than its arithmetic mean when ultrasonic spikes occur?",
    options: [
      "One huge spike sits at the extreme end of the sorted copy and never alters the middle value",
      "The median can be computed without ever comparing numbers",
      "Taking a median removes the oldest reading permanently from history",
      "Sorting always runs in O(1) time regardless of window size"
    ],
    answer: 0,
    misconceptions: {
      "1": "Finding the median requires ordering or selecting from the window values.",
      "2": "You sort a copy of the window, leaving the original chronological log untouched.",
      "3": "Sorting a k-element window takes O(k²) with Insertion Sort (constant only when k is fixed)."
    },
    hint: "In [102, 103, 104, 105, 890], where does 890 sit?",
    explain: "An isolated outlier lands at the first or last slot of the sorted copy, leaving the middle slot [len // 2] clean."
  },
  {
    id: "w5-recap-5",
    week: 5,
    clo: "CLO4",
    difficulty: "medium",
    type: "bug",
    prompt: "Why does replacing a[j] > key with a[j] >= key inside Insertion Sort cause a bug?",
    code: "def bad_ins(a):\n    for i in range(1, len(a)):\n        key = a[i]\n        j = i - 1\n        while j >= 0 and a[j] >= key:\n            a[j + 1] = a[j]\n            j = j - 1\n        a[j + 1] = key\n    return a",
    options: [
      "It destroys stability by shifting an earlier equal key past the newly inserted one",
      "It raises an IndexError on index 0",
      "It makes the algorithm sort descending instead of ascending",
      "It skips checking i = 1"
    ],
    answer: 0,
    verify: { mode: "line_count" },
    misconceptions: {
      "1": "The guard j >= 0 prevents negative indexing regardless of > vs >=.",
      "2": "Smaller values still end up on the left, so numeric order remains ascending.",
      "3": "range(1, len(a)) always starts at 1."
    },
    hint: "Trace [32_A, 32_B] when i = 1 has key = 32_B and a[0] = 32_A.",
    explain: "With >=, a[0] (32_A) shifts right to index 1 and 32_B drops into index 0, flipping duplicate order."
  }
];
