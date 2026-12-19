/* ==========================================================================
   DSA Week 9 — Week 8 Quick Recall Questions (3 Core Questions)
   Strict Week 1–8 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W9 = [
  {
    id: "w9-r1",
    week: 8,
    clo: "CLO1",
    difficulty: "Core",
    type: "numeric",
    prompt: "Recap (Hash bucket): With m = 5 and h(k) = k % 5, which bucket does key 23 go into?",
    answer: 3,
    hint: "Compute the remainder when 23 is divided by 5.",
    explain: "23 % 5 = 3."
  },
  {
    id: "w9-r2",
    week: 8,
    clo: "CLO5",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Chaining): When two keys map to the same bucket in separate chaining, what happens?",
    options: [
      "Both keys are stored in that bucket's list (chain)",
      "The second key deletes the first key",
      "Python crashes with IndexError",
      "The table stops accepting keys"
    ],
    answer: 0,
    misconceptions: {
      "1": "Chaining keeps both colliding keys in the same bucket list.",
      "2": "Collisions are normal and handled safely by chaining.",
      "3": "Chaining can store multiple keys per bucket."
    },
    explain: "Each bucket holds a list so colliding keys sit together safely."
  },
  {
    id: "w9-r3",
    week: 8,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Lookup cost): What is the average lookup time of a Python dict or set?",
    options: ["O(1)", "O(n)", "O(n²)", "O(log n)"],
    answer: 0,
    misconceptions: {
      "1": "O(n) is the worst case when all keys collide, not the average.",
      "2": "Hash lookup does not run nested loops.",
      "3": "O(log n) is binary search on sorted arrays or balanced BSTs."
    },
    explain: "Hashing jumps straight to the bucket in O(1) average time."
  }
];
