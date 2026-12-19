window.DSA_RECAP_W11 = [
  {
    id: "w11-r1",
    week: 11,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "In a 0-indexed binary min-heap stored in Python list `h`, what is the parent index of node `i = 7`?",
    answer: 3,
    hint: "Compute `(i - 1) // 2`.",
    explain: "`(7 - 1) // 2 = 6 // 2 = 3`."
  },
  {
    id: "w11-r3",
    week: 11,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "On an n-element `heapq` min-heap, what are the worst-case time costs of `pq[0]` (peek), `heapq.heappush`, and `heapq.heappop`?",
    options: [
      "O(1), O(log n), O(log n)",
      "O(log n), O(log n), O(log n)",
      "O(1), O(1), O(n)",
      "O(n), O(n log n), O(n)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Reading the minimum root `pq[0]` needs no loop or swaps -> O(1).",
      "2": "`heappush` and `heappop` sift at most tree height O(log n).",
      "3": "Heap height stays log₂ n because the tree is complete."
    },
    hint: "Inspecting root is direct indexing; pushing and popping travel tree height.",
    explain: "`pq[0]` is O(1); `heappush` and `heappop` sift up/down in O(log n)."
  },
  {
    id: "w11-r4",
    week: 11,
    clo: "CLO3",
    difficulty: "medium",
    type: "output",
    prompt: "What does this Week 10 `heapq` controller snippet print?",
    code: "import heapq\npq = []\nheapq.heappush(pq, (3, \"MOTOR\"))\nheapq.heappush(pq, (1, \"ESTOP\"))\nheapq.heappush(pq, (2, \"VALVE\"))\nprint(heapq.heappop(pq)[1], pq[0][0])",
    answer: "ESTOP 2",
    verify: { mode: "stdout" },
    hint: "Priority `1` pops first (`\"ESTOP\"`), leaving `(2, \"VALVE\")` at `pq[0]`.",
    explain: "`heappop` removes `(1, \"ESTOP\")`, promoting `2` to root `pq[0]`."
  }
];
