/* ==========================================================================
   DSA Week 7 — Week 6 Quick Recall Questions (3 Core Questions)
   Strict Week 1–6 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W7 = [
  {
    id: "w7-r1",
    week: 6,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Insert at head): When adding new_node before head, which step runs FIRST?",
    options: [
      "new_node.next = head",
      "head = new_node",
      "head.next = None",
      "head = head.next"
    ],
    answer: 0,
    misconceptions: {
      "1": "Moving head first loses the reference to the old list.",
      "2": "Setting head.next = None breaks the existing chain.",
      "3": "head = head.next deletes the head node instead of inserting."
    },
    explain: "Always point new_node.next = head first, then move head = new_node."
  },
  {
    id: "w7-r2",
    week: 6,
    clo: "CLO1",
    difficulty: "Core",
    type: "output",
    prompt: "Recap (Traverse): What does this linked-list sum print?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\nh = Node(4, Node(8, Node(12)))\ntotal = 0\ncur = h\nwhile cur is not None:\n    total = total + cur.val\n    cur = cur.next\nprint(total)",
    answer: "24",
    verify: { mode: "stdout" },
    hint: "Add every node's val until cur becomes None.",
    explain: "4 + 8 + 12 = 24."
  },
  {
    id: "w7-r3",
    week: 5,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Stack link): When function A calls function B, which function finishes and leaves the call stack FIRST?",
    options: [
      "Function B (LIFO — Last-In, First-Out)",
      "Function A (FIFO — First-In, First-Out)",
      "Both finish at the same instant",
      "Whichever has the shorter name"
    ],
    answer: 0,
    misconceptions: {
      "1": "Function A is waiting for B's return value, so B must finish first.",
      "2": "Calls pause on a LIFO stack until inner calls return.",
      "3": "Execution order depends on call order, not names."
    },
    explain: "The call stack is LIFO: the newest call (B) returns first."
  }
];
