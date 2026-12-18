window.DSA_RECAP_W6 = [
  {
    id: "w6-recap-1",
    week: 6,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "Why does deleting index 0 from a 10,000-element Python list take O(n), whereas collections.deque.popleft() takes O(1)?",
    options: [
      "list.pop(0) shifts all remaining 9,999 elements left by one contiguous slot; deque pops from the front link in O(1)",
      "list.pop(0) scans backward from the end first",
      "deque stores everything in sorted binary order",
      "list.pop(0) reallocates double capacity on every pop"
    ],
    answer: 0,
    misconceptions: {
      "1": "Contiguous arrays shift indices 1..n-1 downward when slot 0 is removed; no scan is needed.",
      "2": "deque is a FIFO/double-ended linked sequence of blocks, not sorted.",
      "3": "Removing elements does not trigger growth doubling; shifting is the O(n) cost."
    },
    hint: "Connect Week 3 contiguous arrays with Week 5 FIFO queues.",
    explain: "Shifting 9,999 contiguous items costs O(n) per dequeue, while deque unlinks/advances its front reference in O(1)."
  },
  {
    id: "w6-recap-2",
    week: 6,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "A ring buffer has cap = 5, head = 2, tail = 4, count = 2. After 3 more enqueues (without overflow), what does tail equal?",
    answer: 2,
    hint: "Step modulo 5: (4 + 3) % 5.",
    explain: "Tail wraps through 0 -> 1 -> 2: (4 + 3) % 5 = 2."
  },
  {
    id: "w6-recap-3",
    week: 6,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "What does this Stack + postfix RPN snippet print?",
    code: "st = []\nfor tok in [\"8\", \"2\", \"-\", \"5\", \"*\"]:\n    if tok == \"-\":\n        b = st.pop()\n        a = st.pop()\n        st.append(a - b)\n    elif tok == \"*\":\n        b = st.pop()\n        a = st.pop()\n        st.append(a * b)\n    else:\n        st.append(int(tok))\nprint(st.pop())",
    answer: "30",
    verify: { mode: "stdout" },
    hint: "8 - 2 = 6 (NOT 2 - 8!), then 6 * 5 = 30.",
    explain: "The deeper operand a = 8 sits left of b = 2, so 8 - 2 = 6 and 6 * 5 = 30."
  },
  {
    id: "w6-recap-4",
    week: 6,
    clo: "CLO7",
    difficulty: "easy",
    type: "mcq",
    prompt: "You allocate self.buf = [0] * 4 for a moving-average ring filter. After ONLY ONE sample 20.0 arrives, why is sum(self.buf) / 4 wrong?",
    options: [
      "The 3 unused slots hold 0s, pulling the mean down to 5.0 instead of averaging only the count = 1 active slot (20.0)",
      "[0] * 4 refuses floats",
      "count is always 4 from initialization",
      "Modulo % only works when all 4 slots are full"
    ],
    answer: 0,
    misconceptions: {
      "1": "Python lists store floats cleanly inside any slot.",
      "2": "self.count begins at 0 and counts active entries up to cap.",
      "3": "Modulo wrap-around works at every count."
    },
    hint: "Compare dividing 20.0 by count (= 1) vs cap (= 4).",
    explain: "Unused backing slots hold initial 0 placeholders, so moving averages must sum only self.count active items and divide by self.count."
  },
  {
    id: "w6-recap-5",
    week: 6,
    clo: "CLO3",
    difficulty: "medium",
    type: "mcq",
    prompt: "With input rail wagons 1, 2, 3 and ONE LIFO siding stack, which output order is IMPOSSIBLE?",
    options: [
      "3, 1, 2",
      "1, 2, 3",
      "2, 1, 3",
      "3, 2, 1"
    ],
    answer: 0,
    misconceptions: {
      "1": "Send 1, 2, 3 direct -> [1, 2, 3].",
      "2": "Push 1, send 2, pop 1, send 3 -> [2, 1, 3].",
      "3": "Push 1, 2, 3 then pop all -> [3, 2, 1]."
    },
    hint: "To emit 3 first, both 1 and 2 wait on the siding with 2 above 1.",
    explain: "Since 2 sits atop 1 on the LIFO siding when 3 passes, 2 must pop before 1 — making 3, 1, 2 impossible."
  }
];
