/* ==========================================================================
   DSA Week 5 — Week 4 Quick Recall Questions (3 Core Questions)
   Strict Week 1–4 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W5 = [
  {
    id: "w5-recap-1",
    week: 4,
    clo: "CLO1",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Selection Sort): What is the list after pass i = 1 of ascending Selection Sort on [40, 15, 30, 10, 25]?",
    options: [
      "[10, 15, 30, 40, 25]",
      "[10, 15, 25, 30, 40]",
      "[15, 40, 10, 30, 25]",
      "[10, 40, 15, 30, 25]"
    ],
    answer: 0,
    misconceptions: {
      "1": "That is the fully sorted list after all passes, not after pass i = 1.",
      "2": "Pass i = 0 puts the smallest item (10) at index 0.",
      "3": "Pass i = 0 swaps 40 and 10; pass i = 1 keeps 15 at index 1."
    },
    explain: "Pass i=0 swaps 40 and 10 -> [10, 15, 30, 40, 25]; pass i=1 leaves 15 at index 1."
  },
  {
    id: "w5-recap-2",
    week: 4,
    clo: "CLO2",
    difficulty: "Core",
    type: "numeric",
    prompt: "Recap (Insertion Sort): On reversed input [50, 40, 30, 20, 10], how many right shifts does Insertion Sort do?",
    answer: 10,
    hint: "Add 1 + 2 + 3 + 4.",
    explain: "Each item shifts past all items before it: 1 + 2 + 3 + 4 = 10."
  },
  {
    id: "w5-recap-3",
    week: 4,
    clo: "CLO4",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Median filter): Why pick the median of a 5-sample distance window instead of the mean?",
    options: [
      "One wild spike (like 890 cm) ruins the mean but does not change the middle sorted value",
      "The median never needs sorting",
      "The mean cannot be calculated on integers",
      "The median always equals the first reading"
    ],
    answer: 0,
    misconceptions: {
      "1": "We sort the small 5-sample window to read the middle value.",
      "2": "Python computes the mean on ints and floats easily.",
      "3": "The median is the middle value after sorting, not index 0."
    },
    explain: "Sorting puts an extreme spike at the end, so the middle value stays close to the true distance."
  }
];
