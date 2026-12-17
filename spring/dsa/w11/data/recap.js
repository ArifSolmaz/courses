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
    id: "w11-r2",
    week: 11,
    clo: "CLO6",
    difficulty: "easy",
    type: "mcq",
    prompt: "When `extract_min()` removes root `h[0]` from a non-empty min-heap, which item temporarily moves to index `0` before sifting down?",
    options: [
      "The rightmost bottom leaf popped from the end `h.pop()`",
      "The current element at `h[1]` shifted left with `h.pop(0)`",
      "The largest child of the root",
      "A placeholder `None` value"
    ],
    answer: 0,
    misconceptions: {
      "1": "`h.pop(0)` shifts indices in O(n) and scrambles parent-child math.",
      "2": "You preserve completeness by removing the very last element in the array first.",
      "3": "Heaps contain zero `None` gaps."
    },
    hint: "Preserve complete tree shape in O(1) first, then restore order by sifting down.",
    explain: "Popping the last element and placing it at `h[0]` maintains completeness before sifting down in O(log n)."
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
  },
  {
    id: "w11-r5",
    week: 11,
    clo: "CLO6",
    difficulty: "medium",
    type: "mcq",
    prompt: "Suppose `import heapq` is storing `(dist, node_id)` tuples for weighted graph pathfinding this week. Which popped item comes out FIRST?",
    options: [
      "The `(dist, node_id)` tuple with the SMALLEST current distance `dist`",
      "The `(dist, node_id)` tuple pushed most recently",
      "The `(dist, node_id)` tuple with the LARGEST distance `dist`",
      "Whichever node has the largest `node_id` regardless of `dist`"
    ],
    answer: 0,
    misconceptions: {
      "1": "That would be a LIFO stack (`pop()`), not a min-heap priority queue.",
      "2": "`heapq` is a min-heap, popping smallest index-0 value first.",
      "3": "Tuples compare field 0 (`dist`) first, using `node_id` only to break distance ties."
    },
    hint: "Recall Dijkstra relies on extracting the minimum tentative distance first!",
    explain: "Because tuples compare index 0 (`dist`) first, `heapq` automatically gives us the closest unvisited vertex in O(log V)."
  }
];
