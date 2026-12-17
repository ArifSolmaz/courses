window.DSA_RECAP_W10 = [
  {
    id: "w10-r1",
    week: 10,
    clo: "CLO5",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which binary tree traversal on ANY valid Binary Search Tree (BST) always visits keys in strictly ascending sorted order?",
    options: [
      "In-Order (Left -> Node -> Right)",
      "Pre-Order (Node -> Left -> Right)",
      "Post-Order (Left -> Right -> Node)",
      "Level-Order (breadth-first deque)"
    ],
    answer: 0,
    misconceptions: {
      "1": "Pre-Order puts the root first, even though keys smaller than root sit in left.",
      "2": "Post-Order visits both subtrees first and prints root last.",
      "3": "Level-Order prints depth by depth, mixing small right-level nodes ahead of larger left leaves."
    },
    hint: "Left subtree keys are < Node < Right subtree keys.",
    explain: "In-Order recursively finishes all smaller keys in left before visiting node and larger keys in right."
  },
  {
    id: "w10-r2",
    week: 10,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "When keys arrive already sorted (`[10, 20, 30, 40, 50]`), what does a standard unbalanced BST build, and what is its search complexity?",
    options: [
      "A degenerate right-leaning stick of height n - 1, giving O(n) worst-case search",
      "A balanced tree of height log₂ n, giving O(log n) search",
      "A circular linked list of O(1) search",
      "An O(n²) search tree"
    ],
    answer: 0,
    misconceptions: {
      "1": "Only self-balancing trees (AVL / Red-Black) maintain O(log n) height on sorted input.",
      "2": "BSTs never form parent-child cycles.",
      "3": "Even a linear stick searches through at most n nodes, so worst-case search is O(n)."
    },
    hint: "Each larger key attaches as the right child of the previous key.",
    explain: "Sorted insertion creates a chain of length n with worst-case O(n) search."
  },
  {
    id: "w10-r3",
    week: 10,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "What does `count_nodes(r)` print for this small tree?",
    code: "class TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\ndef count_nodes(node):\n    if node is None:\n        return 0\n    return 1 + count_nodes(node.left) + count_nodes(node.right)\n\nr = TreeNode(30, TreeNode(10, None, TreeNode(20)), TreeNode(50))\nprint(count_nodes(r))",
    answer: "4",
    verify: { mode: "stdout" },
    hint: "Count root 30 plus nodes 10, 20, 50.",
    explain: "Each non-None node contributes 1, totaling 4 nodes."
  },
  {
    id: "w10-r4",
    week: 10,
    clo: "CLO5",
    difficulty: "medium",
    type: "mcq",
    prompt: "In BST Case 3 deletion (node has TWO children), why is replacing the deleted node's value with the leftmost node of its right subtree (`in-order successor`) valid?",
    options: [
      "The successor is larger than every node in left and smaller than every remaining node in right, and it has no left child",
      "The successor is always a leaf with two children",
      "The successor is smaller than every node in the left subtree",
      "Because it avoids modifying any child pointers"
    ],
    answer: 0,
    misconceptions: {
      "1": "A node with two children cannot be a leaf; the successor simply has left == None.",
      "2": "Keys in right subtree are strictly larger than everything in left subtree.",
      "3": "Deleting the duplicate successor from node.right still splices a leaf or single right child."
    },
    hint: "Think about the relative order of Left < DeletedNode < Successor <= RestOfRight.",
    explain: "Copying the in-order successor preserves global BST order, and its old spot has at most one right child."
  },
  {
    id: "w10-r5",
    week: 10,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "Suppose a binary tree has root at depth 0, and its deepest leaf sits 3 edges down from the root. What is the height of this tree?",
    answer: 3,
    hint: "Height of a tree equals the maximum depth among all its nodes.",
    explain: "Deepest edge path length from root is 3, so height = 3."
  }
];
