/* Midterm Review Pack — 12 Core-Only Questions (Weeks 1-6) */
window.DSA_MIDTERM_REVIEW = [
  {
    id: "mr-1",
    week: 1,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "What does this aliasing snippet print?",
    code: "a = [10, 20, 30]\nb = a\nc = a.copy()\nb[0] = 99\nc[2] = 5\nprint(a[0], a[2], c[0])",
    answer: "99 30 10",
    verify: { mode: "stdout" },
    hint: "`b` shares the same list as `a`; `c` is an independent copy.",
    explain: "Editing `b[0]` updates `a[0]` to `99`. Editing `c[2]` does not touch `a`, and `c[0]` stays `10`."
  },
  {
    id: "mr-2",
    week: 1,
    clo: "CLO1",
    difficulty: "easy",
    type: "mcq",
    prompt: "What value does a Python function return when it prints a result instead of using `return`?",
    options: ["None", "0", "False", "An empty list []"],
    answer: 0,
    misconceptions: {
      "1": "Python never automatically returns 0.",
      "2": "Python never automatically returns False.",
      "3": "Python never automatically returns an empty list."
    },
    hint: "Remember Week 1: printing shows text on screen, it does not send a value back.",
    explain: "A function without a `return` statement always returns `None`."
  },
  {
    id: "mr-3",
    week: 2,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "One `for i in range(n)` loop sits inside another `for j in range(n)` loop. What is the Big-O growth?",
    options: ["O(n²)", "O(n)", "O(log n)", "O(1)"],
    answer: 0,
    misconceptions: {
      "1": "A single loop is O(n); nested loops multiply n × n.",
      "2": "O(log n) comes from halving the input size each step.",
      "3": "O(1) means constant work regardless of n."
    },
    hint: "Count total inner steps when n = 10: 10 × 10 = 100.",
    explain: "Two full loops over n run n × n steps, which is O(n²)."
  },
  {
    id: "mr-4",
    week: 2,
    clo: "CLO2",
    difficulty: "medium",
    type: "numeric",
    prompt: "If a routine takes 50 µs per operation and executes n² operations, how many µs does it take for n = 4?",
    answer: 800,
    hint: "Compute 4² = 16, then multiply by 50 µs.",
    explain: "16 × 50 µs = 800 µs."
  },
  {
    id: "mr-5",
    week: 3,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which requirement MUST hold before you can run binary search on a list?",
    options: [
      "The list must be sorted",
      "The list length must be odd",
      "All numbers must be positive",
      "The list must contain no numbers above 100"
    ],
    answer: 0,
    misconceptions: {
      "1": "Binary search works for both even and odd lengths.",
      "2": "Negative values work fine as long as the list is sorted.",
      "3": "Any numeric range works if the list is sorted."
    },
    hint: "Binary search discards half the list by comparing target to `a[mid]`.",
    explain: "Throwing away the left or right half is only safe when the list is sorted."
  },
  {
    id: "mr-6",
    week: 3,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "What is the time cost of `a.insert(0, 99)` on an n-element Python list?",
    options: ["O(n)", "O(1)", "O(log n)", "O(n²)"],
    answer: 0,
    misconceptions: {
      "1": "Every existing item shifts right by one slot, so it cannot be O(1).",
      "2": "Inserting at index 0 touches all n items, not log n.",
      "3": "Each item moves once, so it is O(n), not O(n²)."
    },
    hint: "Count how many items move right when a new item arrives at index 0.",
    explain: "All n existing elements shift right by one position, taking O(n) time."
  },
  {
    id: "mr-7",
    week: 4,
    clo: "CLO4",
    difficulty: "medium",
    type: "trace",
    prompt: "After pass `i = 0` of Selection Sort on `[40, 10, 30, 20]`, what is the list? Write like `[1, 2, 3, 4]`.",
    answer: "[10, 40, 30, 20]",
    hint: "The minimum in indices 0..3 is `10` at index 1. Swap index 0 and index 1.",
    explain: "Selection Sort finds min `10` at index 1 and swaps it with `40` at index 0 -> `[10, 40, 30, 20]`."
  },
  {
    id: "mr-8",
    week: 4,
    clo: "CLO4",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which core sort shifts elements right to insert `key` into the sorted left part?",
    options: ["Insertion Sort", "Selection Sort", "Binary Search", "Linear Search"],
    answer: 0,
    misconceptions: {
      "1": "Selection Sort finds the minimum and swaps it into index `i`.",
      "2": "Binary Search finds an index; it does not sort.",
      "3": "Linear Search scans for a target; it does not sort."
    },
    hint: "Think of sorting playing cards in your hand one card at a time.",
    explain: "Insertion Sort picks `key = a[i]` and shifts larger items in the left part one slot right."
  },
  {
    id: "mr-9",
    week: 5,
    clo: "CLO3",
    difficulty: "easy",
    type: "output",
    prompt: "What does this `collections.deque` snippet print?",
    code: "from collections import deque\nq = deque([\"A\", \"B\"])\nq.append(\"C\")\nprint(q.popleft(), q.popleft())",
    answer: "A B",
    verify: { mode: "stdout" },
    hint: "A queue is FIFO: first in, first out.",
    explain: "`A` arrived first and `B` second, so two `popleft()` calls return `A` then `B`."
  },
  {
    id: "mr-10",
    week: 5,
    clo: "CLO1",
    difficulty: "medium",
    type: "mcq",
    prompt: "Which bracket string is balanced when checked with a stack?",
    options: ["([()])", "([)]", "(([]", "]["],
    answer: 0,
    misconceptions: {
      "1": "Closing `)` arrives while `[` is on top of the stack — mismatch.",
      "2": "Two `(` remain on the stack at the end — unclosed.",
      "3": "Closing `]` arrives when the stack is empty."
    },
    hint: "Push openers and pop only when the closer matches the TOP opener.",
    explain: "`([()])` matches innermost `()` first, then `[]`, then outer `()`, ending with an empty stack."
  },
  {
    id: "mr-11",
    week: 6,
    clo: "CLO3",
    difficulty: "easy",
    type: "order",
    prompt: "Put the steps to insert `new_node` at the HEAD of a singly linked list in the right order:",
    items: [
      "new_node = Node(val)",
      "new_node.next = head",
      "head = new_node"
    ],
    answer: [0, 1, 2],
    hint: "Link `new_node.next` to the existing list before moving `head`.",
    explain: "Pointing `new_node.next = head` first keeps the rest of the list attached when `head = new_node` runs."
  },
  {
    id: "mr-12",
    week: 6,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "On a singly linked list, what are the time costs of `insert` at head and `find(target)`?",
    options: [
      "insert at head: O(1) · find: O(n)",
      "insert at head: O(n) · find: O(1)",
      "Both are O(1)",
      "Both are O(log n)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Inserting at head only rewires 2 references (O(1)); finding a value walks from head (O(n)).",
      "2": "`find` may need to visit every node.",
      "3": "Linked lists cannot jump to the middle for binary search."
    },
    hint: "Does inserting at the front need a loop? Does searching for a value need a loop?",
    explain: "Head insert needs no loop -> O(1). Searching walks `.next` links one by one -> O(n)."
  }
];
