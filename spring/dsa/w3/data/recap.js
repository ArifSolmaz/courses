/* ==========================================================================
   DSA Week 3 — Week 2 Quick Recall Questions (5 Questions)
   Strict Week 2 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W3 = [
  {
    id: "w3-recap-1",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "numeric",
    prompt: "Recap (Operation count): How many pairs does this loop count when n = 5?",
    code: "n = 5\nops = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        ops = ops + 1\nprint(ops)",
    answer: 10,
    verify: { mode: "stdout" },
    hint: "Use n * (n - 1) // 2 with n = 5.",
    explain: "4 + 3 + 2 + 1 = 10 pairs, which is O(n²)."
  },
  {
    id: "w3-recap-2",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Big-O rules): Simplify 15 * n**2 + 400 * n + 8000 into Big-O notation.",
    options: ["O(n)", "O(n²)", "O(15 * n²)", "O(2ⁿ)"],
    answer: 1,
    misconceptions: {
      "0": "400*n is lower order than 15*n²; Rule 1 keeps only the fastest-growing term.",
      "2": "Rule 2 drops constant multipliers like 15.",
      "3": "There is no exponential 2ⁿ term here."
    },
    explain: "Rule 1 keeps 15*n²; Rule 2 drops 15 -> O(n²)."
  },
  {
    id: "w3-recap-3",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "output",
    prompt: "Recap (Halving): What does this O(log n) loop print?",
    code: "cur = 64\nsteps = 0\nwhile cur > 1:\n    cur = cur // 2\n    steps = steps + 1\nprint(steps)",
    answer: "6",
    verify: { mode: "stdout" },
    hint: "64 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1.",
    explain: "64 = 2**6, so integer halving runs 6 times."
  },
  {
    id: "w3-recap-4",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Best vs. worst case): A linear scan searches an n-element list for a target. When does it take only 1 comparison?",
    options: [
      "When the target is missing from the list",
      "When the target sits at index 0 (best case)",
      "Only when the list is sorted",
      "Never; linear scan always takes n comparisons"
    ],
    answer: 1,
    misconceptions: {
      "0": "A missing target forces scanning all n slots (worst case).",
      "2": "Linear scan works on unsorted lists too; index 0 hits first.",
      "3": "Linear scan returns immediately upon finding a match."
    },
    explain: "Index 0 is checked first, giving a best case of 1 step (O(1))."
  },
  {
    id: "w3-recap-5",
    week: 2,
    clo: "CLO7",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Timing): Why did tiny loops print 0.0 ms inside the browser timing cell?",
    options: [
      "Python skipped running the loop",
      "Browsers coarsen clock ticks to ~0.1–1 ms for security, so microsecond runs fall below one tick",
      "time.perf_counter() only measures nested loops",
      "Subtraction reverses sign on short loops"
    ],
    answer: 1,
    misconceptions: {
      "0": "The loop ran, just faster than the browser clock's step size.",
      "2": "perf_counter() measures any Python block, but coarse ticks quantize small times to 0.",
      "3": "t1 - t0 is always >= 0."
    },
    explain: "We use workloads taking tens of ms and keep the minimum of several runs to see clear scaling ratios."
  }
];
