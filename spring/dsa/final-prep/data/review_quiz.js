/* Final Review Pack — 16 Core-Only Questions (Weeks 1-11) */
window.DSA_FINAL_REVIEW = [
  {
    id: "fr-1",
    week: 1,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "What does this Week 1 aliasing snippet print?",
    code: "a = [3, 6, 9]\nb = a\nb[0] = 30\nprint(a[0], b[0])",
    answer: "30 30",
    verify: { mode: "stdout" },
    hint: "`b = a` points both names at the same list object.",
    explain: "Changing `b[0]` also changes `a[0]` to `30`."
  },
  {
    id: "fr-2",
    week: 2,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "Two nested loops each iterate `n` times. What is the Big-O cost?",
    options: ["O(n²)", "O(n)", "O(log n)", "O(1)"],
    answer: 0,
    misconceptions: {
      "1": "One loop is O(n); nested loops multiply to n².",
      "2": "Halving gives O(log n).",
      "3": "O(1) does not depend on n."
    },
    hint: "Multiply outer iterations by inner iterations.",
    explain: "n × n inner steps scale as O(n²)."
  },
  {
    id: "fr-3",
    week: 3,
    clo: "CLO4",
    difficulty: "easy",
    type: "mcq",
    prompt: "What is the time cost of binary search on a sorted list of `n` items?",
    options: ["O(log n)", "O(n)", "O(1)", "O(n²)"],
    answer: 0,
    misconceptions: {
      "1": "Linear search is O(n); binary search halves the range each step.",
      "2": "Reading one index is O(1); binary search repeats log₂ n times.",
      "3": "Binary search never uses nested loops."
    },
    hint: "Every comparison throws away half of the remaining list.",
    explain: "Halving repeatedly takes O(log n) steps."
  },
  {
    id: "fr-4",
    week: 4,
    clo: "CLO4",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which core sort makes at most `n - 1` swaps on a list of length `n`?",
    options: ["Selection Sort", "Insertion Sort", "Both", "Neither"],
    answer: 0,
    misconceptions: {
      "1": "Insertion Sort can shift many items per pass.",
      "2": "Only Selection Sort picks the minimum and swaps once per pass.",
      "3": "Selection Sort clearly bounds swaps to n - 1."
    },
    hint: "How many swaps happen in one pass of Selection Sort?",
    explain: "Selection Sort performs at most 1 swap per pass (at most `n - 1` total)."
  },
  {
    id: "fr-5",
    week: 5,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which `collections.deque` method removes the oldest item in O(1)?",
    options: ["popleft()", "pop()", "append()", "insert(0, x)"],
    answer: 0,
    misconceptions: {
      "1": "`pop()` removes the newest item from the right end.",
      "2": "`append()` adds to the right end.",
      "3": "`insert(0, x)` adds at the left end."
    },
    hint: "FIFO removes from the front (left) of the queue.",
    explain: "`popleft()` removes the front element in O(1)."
  },
  {
    id: "fr-6",
    week: 6,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "In a singly linked list, what is the cost of `insert` at `head`?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
    answer: 0,
    misconceptions: {
      "1": "Finding an element walks the list in O(n), but head insert rewires 2 references.",
      "2": "No halving occurs.",
      "3": "No nested loops occur."
    },
    hint: "Does inserting at `head` need a loop?",
    explain: "Linking `new_node.next = head` and `head = new_node` takes O(1)."
  },
  {
    id: "fr-7",
    week: 7,
    clo: "CLO1",
    difficulty: "easy",
    type: "mcq",
    prompt: "What MUST every recursive function include so it does not run forever?",
    options: ["A base case", "A dict", "A deque", "A for loop"],
    answer: 0,
    misconceptions: {
      "1": "Dictionaries store key-value pairs; they do not stop recursion.",
      "2": "Queues are not required for recursion.",
      "3": "Recursion uses function calls, not necessarily loops."
    },
    hint: "Think about what tells `factorial(n)` when to stop calling itself.",
    explain: "A base case returns directly without making another recursive call."
  },
  {
    id: "fr-8",
    week: 7,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "What is the time cost of Merge Sort on `n` sensor readings?",
    options: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"],
    answer: 0,
    misconceptions: {
      "1": "Selection and Insertion Sort are O(n²); Merge Sort is faster.",
      "2": "Each of the log₂ n levels merges all n items.",
      "3": "Merge Sort must touch every element."
    },
    hint: "Multiply log₂ n split levels by O(n) merge work per level.",
    explain: "Merge Sort always runs in O(n log n) time."
  },
  {
    id: "fr-9",
    week: 8,
    clo: "CLO1",
    difficulty: "easy",
    type: "trace",
    prompt: "In a 5-bucket chaining table (`h(k) = k % 5`), insert `[12, 17, 25]`. Write bucket `2` as a Python list:",
    answer: "[12, 17]",
    hint: "`12 % 5 = 2`, `17 % 5 = 2`, `25 % 5 = 0`.",
    explain: "Keys `12` and `17` collide at bucket `2` -> `[12, 17]`."
  },
  {
    id: "fr-10",
    week: 8,
    clo: "CLO5",
    difficulty: "easy",
    type: "output",
    prompt: "What does this `dict` snippet print?",
    code: "d = {\"E1\": 2}\nd[\"E1\"] = d.get(\"E1\", 0) + 1\nprint(d[\"E1\"], d.get(\"E9\", 0))",
    answer: "3 0",
    verify: { mode: "stdout" },
    hint: "`d.get('E1', 0)` is `2`; `d.get('E9', 0)` returns default `0`.",
    explain: "`d['E1']` becomes `3`, and missing key `'E9'` returns `0`."
  },
  {
    id: "fr-11",
    week: 9,
    clo: "CLO5",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which data structure drives **level-order** traversal of a binary tree?",
    options: ["FIFO queue (collections.deque)", "LIFO stack", "Python set", "Sorted list"],
    answer: 0,
    misconceptions: {
      "1": "A stack dives deep down one branch first.",
      "2": "A set has no level order.",
      "3": "Sorting loses parent-child depth levels."
    },
    hint: "Nodes at depth 1 must leave before their depth-2 children.",
    explain: "A FIFO `deque` visits a binary tree layer by layer in O(n)."
  },
  {
    id: "fr-12",
    week: 9,
    clo: "CLO5",
    difficulty: "easy",
    type: "mcq",
    prompt: "What order does **in-order** traversal of a valid BST produce?",
    options: ["Sorted ascending order", "Root first", "Right to left", "Level by level"],
    answer: 0,
    misconceptions: {
      "1": "In-order visits the entire left subtree before the root.",
      "2": "In-order goes Left -> Node -> Right, which is ascending.",
      "3": "Level-order uses a queue to go level by level."
    },
    hint: "All keys in the left subtree are smaller than the root.",
    explain: "Left -> Node -> Right always visits BST keys from smallest to largest."
  },
  {
    id: "fr-13",
    week: 10,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "In a 0-indexed binary min-heap list `h`, what is the parent index of node `i = 6`?",
    answer: 2,
    hint: "Use `(i - 1) // 2`.",
    explain: "`(6 - 1) // 2 = 5 // 2 = 2`."
  },
  {
    id: "fr-14",
    week: 10,
    clo: "CLO6",
    difficulty: "easy",
    type: "output",
    prompt: "What does this `heapq` snippet print?",
    code: "import heapq\npq = []\nheapq.heappush(pq, 30)\nheapq.heappush(pq, 10)\nheapq.heappush(pq, 20)\nprint(heapq.heappop(pq), pq[0])",
    answer: "10 20",
    verify: { mode: "stdout" },
    hint: "`heapq` is a min-heap: smallest value pops first.",
    explain: "`heappop` returns `10`, leaving `20` as the new minimum at `pq[0]`."
  },
  {
    id: "fr-15",
    week: 11,
    clo: "CLO6",
    difficulty: "easy",
    type: "numeric",
    prompt: "An undirected graph has `V = 5` vertices and `E = 4` edges. How many total entries appear across all lists in its adjacency list `adj`?",
    answer: 8,
    hint: "Each undirected edge is stored twice (`adj[u]` and `adj[v]`).",
    explain: "`2 × E = 2 × 4 = 8`."
  },
  {
    id: "fr-16",
    week: 11,
    clo: "CLO6",
    difficulty: "easy",
    type: "mcq",
    prompt: "In BFS, when must you add neighbor `v` to the `visited` set?",
    options: [
      "Right when you enqueue v into the deque",
      "Only after all nodes are popped",
      "Only when v is the goal node",
      "Never, if the graph has cycles"
    ],
    answer: 0,
    misconceptions: {
      "1": "Waiting lets two parents enqueue the same node twice.",
      "2": "Unmarked nodes would be visited repeatedly.",
      "3": "Without `visited`, cycles cause infinite loops."
    },
    hint: "Prevent two neighbors from pushing the same vertex into `q`.",
    explain: "Marking `visited.add(v)` at enqueue time stops duplicate queue entries."
  }
];
