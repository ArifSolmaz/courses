/* ==========================================================================
   DSA Week 3 — Week 2 Quick Recall Questions (3 Core Questions)
   Strict Week 1–2 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W3 = [
  {
    id: "w3-recap-1",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "numeric",
    prompt: "Recap (Nested loop count): How many times does ops = ops + 1 run when n = 4?",
    code: "n = 4\nops = 0\nfor i in range(n):\n    for j in range(n):\n        ops = ops + 1\nprint(ops)",
    answer: 16,
    verify: { mode: "stdout" },
    hint: "An n by n nested loop runs n * n steps.",
    explain: "4 * 4 = 16 steps."
  },
  {
    id: "w3-recap-2",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Big-O rules): Simplify 15 * n**2 + 400 * n + 8000 into Big-O notation.",
    options: ["O(n)", "O(n²)", "O(15 * n²)", "O(8000)"],
    answer: 1,
    misconceptions: {
      "0": "400 * n grows slower than 15 * n**2 as n gets large.",
      "2": "Rule 2 drops the constant multiplier 15.",
      "3": "8000 is a constant term and drops when n**2 is present."
    },
    explain: "Rule 1 keeps 15 * n**2; Rule 2 drops 15, leaving O(n²)."
  },
  {
    id: "w3-recap-3",
    week: 2,
    clo: "CLO2",
    difficulty: "Core",
    type: "output",
    prompt: "Recap (Halving): What does this O(log n) loop print?",
    code: "cur = 16\nsteps = 0\nwhile cur > 1:\n    cur = cur // 2\n    steps = steps + 1\nprint(steps)",
    answer: "4",
    verify: { mode: "stdout" },
    hint: "Count the divisions: 16 -> 8 -> 4 -> 2 -> 1.",
    explain: "16 halves 4 times to reach 1."
  }
];
