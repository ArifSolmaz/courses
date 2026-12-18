window.DSA_RECAP_W7 = [
  {
    id: "w7-r1",
    week: 6,
    clo: "CLO1",
    difficulty: "easy",
    type: "mcq",
    prompt: "To insert new_node after cur in a singly linked list without losing the tail, which statement MUST execute FIRST?",
    options: [
      "new_node.next = cur.next (save the tail link before overwriting cur.next)",
      "cur.next = new_node (attach the new node first, then reconnect cur.next)",
      "head = None (disconnect the start node while splicing)",
      "new_node.next = new_node (form a temporary self-loop)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Overwriting cur.next first erases our only reference to the rest of the chain and turns new_node.next = cur.next into a self-cycle!",
      "2": "Clearing head would drop access to everything from the front of the list.",
      "3": "Pointing a node to itself creates an infinite cycle, not a splice."
    },
    hint: "Save what cur.next points to BEFORE changing cur.next.",
    explain: "Always wire new_node.next = cur.next first, then update cur.next = new_node."
  },
  {
    id: "w7-r2",
    week: 6,
    clo: "CLO2",
    difficulty: "easy",
    type: "mcq",
    prompt: "On an n-node singly linked list holding BOTH head and tail pointers, deleting the last node still costs O(n) because:",
    options: [
      "We need the second-to-last node's .next pointer, and singly linked nodes lack a .prev link",
      "Deleting tail always copies every node into a Python list",
      "Setting prev.next = None scans the list again automatically",
      "head changes on every tail deletion"
    ],
    answer: 0,
    misconceptions: {
      "1": "Pointer updates never copy nodes into a contiguous array.",
      "2": "Assigning None to a pointer takes O(1); finding prev takes O(n).",
      "3": "Deleting the tail leaves head untouched (for length >= 2)."
    },
    hint: "Singly linked nodes only point forward; how do you reach the node right before tail?",
    explain: "Without .prev links, you must walk from head in O(n) to reach tail's predecessor."
  },
  {
    id: "w7-r3",
    week: 6,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "What does this 3-node waypoint traversal snippet print?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\n\nhead = Node(5, Node(15, Node(25)))\ncur = head\ntotal = 0\nwhile cur is not None:\n    total = total + cur.val\n    cur = cur.next\nprint(total)",
    answer: "45",
    verify: { mode: "stdout" },
    hint: "Add cur.val as cur moves across all three nodes (5, 15, 25) until None.",
    explain: "cur visits 5 -> 15 -> 25 -> None, accumulating 5 + 15 + 25 = 45."
  },
  {
    id: "w7-r4",
    week: 6,
    clo: "CLO1",
    difficulty: "bug",
    type: "bug",
    prompt: "Why does the loop below skip the last node's value (30)?",
    code: "class Node:\n    def __init__(self, val, next_node=None):\n        self.val = val\n        self.next = next_node\n\nhead = Node(10, Node(20, Node(30)))\ncur = head\ntotal = 0\nwhile cur.next is not None:\n    total = total + cur.val\n    cur = cur.next\nprint(total)",
    options: [
      "while cur.next is not None stops as soon as cur reaches the last node (whose .next is None)",
      "Node(30) raises AttributeError during creation",
      "cur = cur.next skips two nodes per step",
      "cur = head creates a copy of node 10"
    ],
    answer: 0,
    misconceptions: {
      "1": "With default next_node=None, Node(30) creates cleanly.",
      "2": "cur = cur.next moves 1 hop per iteration.",
      "3": "cur = head aliases the first node directly."
    },
    hint: "Check the loop guard when cur arrives at node 30 (whose next attribute is None).",
    explain: "When cur points to tail node 30, cur.next is None so the loop exits before adding 30; use while cur is not None."
  },
  {
    id: "w7-r5",
    week: 5,
    clo: "CLO3",
    difficulty: "easy",
    type: "mcq",
    prompt: "Think back to Week 5 Stacks: when nested function A calls function B, and B calls C, which call MUST finish and return FIRST?",
    options: [
      "C (last called, first finished — LIFO call stack)",
      "A (first called, first finished — FIFO)",
      "B always returns before C finishes",
      "All three finish in random order"
    ],
    answer: 0,
    misconceptions: {
      "1": "Function A stays suspended waiting for B, which is waiting for C.",
      "2": "B cannot resume past its call site until C returns.",
      "3": "Execution follows a strict deterministic LIFO call stack."
    },
    hint: "Each active function call pushes a frame onto Python's runtime call stack.",
    explain: "The most recently called function (top frame C) finishes first and pops back to its caller B (LIFO) — the foundation of recursion this week!"
  }
];
