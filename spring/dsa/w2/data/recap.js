/* ==========================================================================
   DSA Week 2 — Week 1 Quick Recall Questions (3 Core Questions)
   Strict Week 1 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W2 = [
  {
    id: "w2-recap-1",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "output",
    prompt: "Recap (Aliasing): What does this Week 1 snippet print?",
    code: "p = [5, 10, 15]\nq = p\np[0] = 99\nprint(q)",
    answer: "[99, 10, 15]",
    verify: { mode: "stdout" },
    hint: "q = p binds q to the exact same list object as p.",
    explain: "Because q aliases p's list object, writing p[0] = 99 updates the list seen through q."
  },
  {
    id: "w2-recap-2",
    week: 1,
    clo: "CLO1",
    difficulty: "Core",
    type: "numeric",
    prompt: "Recap (Negative indexing): Given readings = [12, 18, 24, 30], what value is readings[-2]?",
    answer: 24,
    hint: "Index -1 is the last item (30); step one more slot left.",
    explain: "Index -1 is 30 and -2 is 24."
  },
  {
    id: "w2-recap-3",
    week: 1,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Loop): Why must best_max start at temps[0] instead of 0 for a cold-room sensor?",
    options: [
      "temps[0] ensures negative readings like [-15, -8, -11] do not return a fake max of 0",
      "0 cannot be stored in a Python variable used inside a for loop",
      "temps[0] automatically skips duplicates",
      "Starting at 0 raises IndexError on empty lists while temps[0] does not"
    ],
    answer: 0,
    misconceptions: {
      "1": "0 is a valid integer inside any loop; the bug is wrong answers on negative logs.",
      "2": "Initializing from temps[0] does not filter duplicates.",
      "3": "temps[0] assumes a non-empty list; its advantage is handling negative temperatures."
    },
    explain: "Starting at an actual reading prevents 0 from falsely beating all negative values."
  }
];
