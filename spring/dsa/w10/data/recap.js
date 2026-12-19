/* ==========================================================================
   DSA Week 10 — Week 9 Quick Recall Questions (3 Core Questions)
   Strict Week 1–9 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W10 = [
  {
    id: "w10-r1",
    week: 9,
    clo: "CLO1",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (BST In-Order): What order does In-Order traversal print for any valid BST?",
    options: [
      "Sorted ascending order",
      "Level by level from top to bottom",
      "Always root first",
      "Random hashed order"
    ],
    answer: 0,
    misconceptions: {
      "1": "Level-by-level is Level-Order traversal (using deque).",
      "2": "Visiting root first is not In-Order (In-Order visits the left subtree before the root).",
      "3": "Hash tables are unordered; BST In-Order is sorted."
    },
    explain: "In-Order visits Left, then Node, then Right, producing sorted ascending keys."
  },
  {
    id: "w10-r2",
    week: 9,
    clo: "CLO5",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Level-Order): Which Week 5 structure drives Level-Order traversal?",
    options: ["FIFO queue (collections.deque)", "LIFO stack", "Hash table", "Ring buffer"],
    answer: 0,
    misconceptions: {
      "1": "A LIFO stack dives deep first (DFS), not level by level.",
      "2": "Hash tables do not track tree levels.",
      "3": "A fixed-size ring buffer is not needed here."
    },
    explain: "A FIFO queue processes all nodes at depth d before depth d + 1."
  },
  {
    id: "w10-r3",
    week: 9,
    clo: "CLO1",
    difficulty: "Core",
    type: "numeric",
    prompt: "Recap (Height): What is the height (edge count) of a single-node tree?",
    answer: 0,
    hint: "There are zero edges leaving the root.",
    explain: "An empty tree has height -1, and a 1-node tree has height 0."
  }
];
