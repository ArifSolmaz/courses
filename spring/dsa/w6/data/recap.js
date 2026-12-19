/* ==========================================================================
   DSA Week 6 — Week 5 Quick Recall Questions (3 Core Questions)
   Strict Week 1–5 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W6 = [
  {
    id: "w6-recap-1",
    week: 5,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Queue): Why is collections.deque.popleft() faster than list.pop(0)?",
    options: [
      "deque.popleft() is O(1), while list.pop(0) shifts all other items in O(n)",
      "list.pop(0) sorts the list first",
      "deque can only hold 10 items",
      "list.pop(0) removes from the back"
    ],
    answer: 0,
    misconceptions: {
      "1": "list.pop(0) never sorts; it shifts every remaining slot left.",
      "2": "deque can hold as many items as memory allows.",
      "3": "list.pop() with no argument removes from the back; pop(0) removes index 0."
    },
    explain: "deque removes from the front link in O(1) without shifting."
  },
  {
    id: "w6-recap-2",
    week: 5,
    clo: "CLO1",
    difficulty: "Core",
    type: "output",
    prompt: "Recap (Stack): What does this snippet print?",
    code: "st = []\nst.append(10)\nst.append(20)\nst.append(30)\nprint(st.pop(), st.pop())",
    answer: "30 20",
    verify: { mode: "stdout" },
    hint: "LIFO: the last item pushed leaves first.",
    explain: "30 was pushed last so it pops first, followed by 20."
  },
  {
    id: "w6-recap-3",
    week: 5,
    clo: "CLO3",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (LIFO): Input wagons arrive 1, 2, 3. With one LIFO siding stack, which output is impossible?",
    options: ["[3, 1, 2]", "[3, 2, 1]", "[1, 2, 3]", "[2, 1, 3]"],
    answer: 0,
    misconceptions: {
      "1": "Push 1, 2, 3 then pop all three gives [3, 2, 1].",
      "2": "Send each wagon straight to output gives [1, 2, 3].",
      "3": "Push 1, pass 2, pop 1, pass 3 gives [2, 1, 3]."
    },
    explain: "To output 3 first, 1 and 2 must sit on the siding with 2 on top, so 2 must exit before 1."
  }
];
