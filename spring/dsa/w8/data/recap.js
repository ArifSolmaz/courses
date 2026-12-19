/* ==========================================================================
   DSA Week 8 — Week 7 Quick Recall Questions (3 Core Questions)
   Strict Week 1–7 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W8 = [
  {
    id: "w8-r1",
    week: 7,
    clo: "CLO1",
    difficulty: "Core",
    type: "output",
    prompt: "Recap (Recursion): What does wind_rec(3) print?",
    code: "def wind_rec(n):\n    if n == 0:\n        return\n    print(n)\n    wind_rec(n - 1)\nwind_rec(3)",
    answer: "3\n2\n1",
    verify: { mode: "stdout" },
    hint: "print(n) runs BEFORE the recursive call.",
    explain: "It prints 3, calls wind_rec(2) which prints 2, then 1, then stops at 0."
  },
  {
    id: "w8-r2",
    week: 7,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Merge Sort): What is the worst-case time complexity of Merge Sort?",
    options: ["O(n log n)", "O(n²)", "O(n)", "O(1)"],
    answer: 0,
    misconceptions: {
      "1": "Merge Sort always splits in half, so it never degrades to O(n²).",
      "2": "There are log₂ n merge levels, each touching n items.",
      "3": "Sorting n items must read every item."
    },
    explain: "Balanced halves give log₂ n levels × O(n) merging = O(n log n)."
  },
  {
    id: "w8-r3",
    week: 7,
    clo: "CLO1",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Slicing): After running sub = arr[:2] and sub[0] = 99, does arr[0] change?",
    options: [
      "No — slicing creates a new list copy",
      "Yes — sub is an alias to arr",
      "Python raises IndexError",
      "arr becomes empty"
    ],
    answer: 0,
    misconceptions: {
      "1": "Simple assignment (sub = arr) aliases; slicing (arr[:2]) copies.",
      "2": "Slicing is valid and safe on lists.",
      "3": "Slicing never removes items from arr."
    },
    explain: "Slicing allocates a fresh list object, leaving arr untouched."
  }
];
