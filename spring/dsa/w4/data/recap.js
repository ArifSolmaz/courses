/* ==========================================================================
   DSA Week 4 — Week 3 Quick Recall Questions (3 Core Questions)
   Strict Week 1–3 Python only. Loaded externally for file:// compatibility.
   ========================================================================== */
window.DSA_RECAP_W4 = [
  {
    id: "w4-recap-1",
    week: 3,
    clo: "CLO2",
    difficulty: "Core",
    type: "mcq",
    prompt: "Recap (Indexing): Why does reading temps[950] in a 1,000-item Python list take O(1) time?",
    options: [
      "Python jumps directly to slot 950 in one step",
      "Python scans from index 0 to 950",
      "Python keeps the list sorted automatically",
      "Python uses binary search for indexing"
    ],
    answer: 0,
    misconceptions: {
      "1": "Lists sit side by side in memory, so no loop is needed to read slot 950.",
      "2": "Lists keep whatever order you put items in.",
      "3": "Binary search finds a value, not an index slot."
    },
    explain: "Array items sit side by side, so Python calculates the address of slot 950 in one step."
  },
  {
    id: "w4-recap-2",
    week: 3,
    clo: "CLO3",
    difficulty: "Core",
    type: "numeric",
    prompt: "Recap (Shifting): A list holds 12 items ([0..11]). How many items shift left when you call pop(4)?",
    answer: 7,
    hint: "Items at indices 5, 6, 7, 8, 9, 10, 11 must shift left.",
    explain: "There are 12 - 4 - 1 = 7 items after index 4."
  },
  {
    id: "w4-recap-3",
    week: 3,
    clo: "CLO1",
    difficulty: "Core",
    type: "output",
    prompt: "Recap (Binary search): What does this search print?",
    code: "vals = [10, 20, 30, 40, 50]\nlow = 0\nhigh = len(vals) - 1\nans = -1\nwhile low <= high:\n    mid = (low + high) // 2\n    if vals[mid] == 40:\n        ans = mid\n        low = high + 1\n    elif vals[mid] < 40:\n        low = mid + 1\n    else:\n        high = mid - 1\nprint(ans)",
    answer: "3",
    verify: { mode: "stdout" },
    hint: "First mid = 2 (30 < 40), so low becomes 3.",
    explain: "mid=2 gives 30 < 40 -> low=3; mid=(3+4)//2=3 gives 40 == 40 -> ans=3."
  }
];
