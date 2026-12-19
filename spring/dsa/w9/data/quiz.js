window.DSA_QUIZ_W9 = [
  {
    id: "w9-q1",
    week: 9,
    clo: "CLO5",
    difficulty: "easy",
    type: "mcq",
    prompt: "In a tree representing an articulated robot arm (`base` -> `arm` -> `wrist` -> `left_finger`, `right_finger`), what are the nodes with ZERO children called?",
    options: [
      "Leaf nodes",
      "Root nodes",
      "Internal ancestors",
      "In-order successors"
    ],
    answer: 0,
    misconceptions: {
      "1": "The root node sits at the top with zero parents; terminal nodes at the ends are leaves.",
      "2": "An internal node has at least one child.",
      "3": "An in-order successor is specifically the leftmost node in a node's right subtree."
    },
    hint: "Left and right fingers sit at the ends of branches with no further child links.",
    explain: "Any node whose left and right children are both None is a leaf (terminal) node."
  },
  {
    id: "w9-q2",
    week: 9,
    clo: "CLO1",
    difficulty: "easy",
    type: "numeric",
    prompt: "A single-node tree (`root = TreeNode(50)` with no children) has how many edges, and what is the height of this 1-node tree (root height = 0)? Answer the height integer:",
    answer: 0,
    hint: "Height counts the number of edges on the longest path downward from root to a leaf.",
    explain: "From a single root to itself there are 0 edges, so its height is 0 (and an empty None tree is conventionally height -1)."
  },
  {
    id: "w9-q3",
    week: 9,
    clo: "CLO5",
    difficulty: "easy",
    type: "mcq",
    prompt: "Which invariant MUST hold at EVERY node `x` in a valid Binary Search Tree (BST)?",
    options: [
      "Every key in x's entire left subtree is < x.val, and every key in x's entire right subtree is > x.val",
      "Only the immediate children satisfy x.left.val < x.val < x.right.val",
      "Every level of the tree must be completely filled before adding deeper nodes",
      "Parent keys must always be smaller than both child keys"
    ],
    answer: 0,
    misconceptions: {
      "1": "Checking only immediate children misses deep violations (such as a node 60 placed inside the right subtree of 30 when root is 50!).",
      "2": "Fullness/completeness is the heap shape rule (Week 10), not the BST invariant.",
      "3": "Parent < children is the min-heap property (Week 10), whereas BST places smaller left and larger right."
    },
    hint: "Does the BST rule apply only to direct children or to the WHOLE left and right subtrees?",
    explain: "The BST ordering property applies recursively to every descendant in the entire left and right subtrees."
  },
  {
    id: "w9-q4",
    extra: true,
    week: 9,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Insert keys [40, 20, 60, 10, 30] in order into an empty BST. Write the PRE-ORDER traversal output as a Python list such as [1, 2, 3]:",
    answer: "[40, 20, 10, 30, 60]",
    hint: "Pre-order visits Node first, then recursively Left subtree, then Right subtree.",
    explain: "Root 40 visits first -> left subtree (20, then 10, then 30) -> right child 60."
  },
  {
    id: "w9-q5",
    week: 9,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "What does running in-order traversal on this 5-node BST print?",
    code: "class TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\ndef inorder(node, out):\n    if node is None:\n        return\n    inorder(node.left, out)\n    out.append(node.val)\n    inorder(node.right, out)\n\nr = TreeNode(40, TreeNode(20, TreeNode(10), TreeNode(30)), TreeNode(60))\nres = []\ninorder(r, res)\nprint(res)",
    answer: "[10, 20, 30, 40, 60]",
    verify: { mode: "stdout" },
    hint: "In-order traversal on ANY valid BST visits keys in ascending sorted order!",
    explain: "In-order (Left -> Node -> Right) always yields keys in strictly ascending order: [10, 20, 30, 40, 60]."
  },
  {
    id: "w9-q6",
    extra: true,
    week: 9,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "What does POST-ORDER traversal print on the same BST (`root = 40`, left subtree `[20, 10, 30]`, right child `60`)?",
    code: "class TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\ndef postorder(node, out):\n    if node is None:\n        return\n    postorder(node.left, out)\n    postorder(node.right, out)\n    out.append(node.val)\n\nr = TreeNode(40, TreeNode(20, TreeNode(10), TreeNode(30)), TreeNode(60))\nres = []\npostorder(r, res)\nprint(res)",
    answer: "[10, 30, 20, 60, 40]",
    verify: { mode: "stdout" },
    hint: "Every parent appends AFTER both its left and right subtrees finish, so root 40 appears last.",
    explain: "Leaves of left subtree (10, 30) finish before 20; right subtree 60 finishes; finally root 40 appends."
  },
  {
    id: "w9-q7",
    week: 9,
    clo: "CLO1",
    difficulty: "medium",
    type: "trace",
    prompt: "Insert keys [50, 25, 75, 10, 35, 60] in order into an empty BST. What is its LEVEL-ORDER traversal list?",
    answer: "[50, 25, 75, 10, 35, 60]",
    hint: "Visit depth 0 left-to-right, then depth 1 left-to-right, then depth 2 left-to-right.",
    explain: "Depth 0: [50]; Depth 1: [25, 75]; Depth 2: [10, 35, 60] -> [50, 25, 75, 10, 35, 60]."
  },
  {
    id: "w9-q8",
    week: 9,
    clo: "CLO5",
    difficulty: "medium",
    type: "mcq",
    prompt: "When implementing level-order traversal of a binary tree in Python, which auxiliary structure ensures nodes are visited layer by layer in O(n) total time?",
    options: [
      "A FIFO queue (`collections.deque`) enqueuing children with `.append()` and popping with `.popleft()`",
      "A LIFO stack popping with `.pop()`",
      "A hash set iterating keys randomly",
      "Bubble Sort on node pointers"
    ],
    answer: 0,
    misconceptions: {
      "1": "Popping from a LIFO stack produces depth-first search (like Pre-order), not level-by-level breadth-first order.",
      "2": "Hash sets do not preserve depth ordering.",
      "3": "Sorting pointers does not walk tree edges."
    },
    hint: "Depth-1 nodes must all finish popping before depth-2 nodes added after them.",
    explain: "FIFO queue ordering processes nodes strictly in non-decreasing depth order in O(1) amortized per pop."
  },
  {
    id: "w9-q9",
    week: 9,
    clo: "CLO1",
    difficulty: "medium",
    type: "numeric",
    prompt: "Consider the 7-node balanced BST built from `[40, 20, 60, 10, 30, 50, 70]`. How many key comparisons (`target == cur.val` / `<`) occur while searching for `55` (missing key) before hitting `None`? Count 1 comparison per node visited:",
    answer: 3,
    hint: "Visit 40 (55 > 40 -> right), 60 (55 < 60 -> left), 50 (55 > 50 -> right is None).",
    explain: "Three nodes are inspected along the search path: 40 -> 60 -> 50 -> None."
  },
  {
    id: "w9-q10",
    extra: true,
    week: 9,
    clo: "CLO5",
    difficulty: "medium",
    type: "mcq",
    prompt: "You want to delete node `20` from a BST where `20` has ONLY ONE child (`10`, on its left; `20.right` is `None`). What happens in Case 2 deletion?",
    options: [
      "Bypass `20` by returning its single non-None child (`10`) directly to `20`'s parent",
      "Delete both `20` and its entire subtree `10`",
      "Find the in-order successor inside `20.right`",
      "Copy `40` from the root down into `20`"
    ],
    answer: 0,
    misconceptions: {
      "1": "Dropping `10` would delete valid remaining keys from the BST.",
      "2": "`20.right` is `None`, so there is no right subtree; Case 3 is only needed when BOTH children exist.",
      "3": "Moving the root down violates BST ordering with sibling subtrees."
    },
    hint: "Since `20` sits cleanly in one side of its parent and `10` was already valid under `20`, what can replace `20`'s link?",
    explain: "Splicing `20`'s parent directly to `20`'s sole child (`10`) preserves the BST invariant for every node."
  },
  {
    id: "w9-q11",
    extra: true,
    week: 9,
    clo: "CLO1",
    difficulty: "hard",
    type: "trace",
    prompt: "In a BST built from `[40, 20, 60, 10, 30, 50, 70]`, delete root `40` (Case 3: two children) by replacing it with its IN-ORDER SUCCESSOR (minimum in the right subtree). What is the PRE-ORDER traversal of the resulting 6-node BST?",
    answer: "[50, 20, 10, 30, 60, 70]",
    hint: "The in-order successor of 40 is 50 (leftmost node of 40.right = 60). 50 moves to the root and old leaf 50 is removed from 60.left.",
    explain: "Replacing 40 with 50 leaves root 50 -> left (20, 10, 30) -> right (60, right 70) -> [50, 20, 10, 30, 60, 70]."
  },
  {
    id: "w9-q12",
    extra: true,
    week: 9,
    clo: "CLO2",
    difficulty: "easy",
    type: "numeric",
    prompt: "Suppose we insert `[10, 20, 30, 40, 50, 60]` (already sorted ascending!) into an initially empty standard BST. What is the resulting tree height (number of edges on root-to-deepest-leaf path)?",
    answer: 5,
    hint: "Every new key is larger than all prior keys, forming a straight right-leaning chain of 6 nodes.",
    explain: "A degenerate stick of n = 6 nodes has n - 1 = 5 edges from root 10 down to leaf 60."
  },
  {
    id: "w9-q13",
    extra: true,
    week: 9,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "What are the AVERAGE-case (roughly balanced) and WORST-case (degenerate stick) time complexities for `bst_search` on a plain BST holding n keys?",
    options: [
      "O(log n) average; O(n) worst case",
      "O(1) average; O(log n) worst case",
      "O(n) average; O(n²) worst case",
      "O(log n) guaranteed worst case even on sorted inserts"
    ],
    answer: 0,
    misconceptions: {
      "1": "Each comparison eliminates half the balanced tree (O(log n)), not constant time O(1).",
      "2": "Even a completely unbalanced stick visits at most n nodes in O(n), never O(n²).",
      "3": "Only self-balancing BSTs (such as AVL or Red-Black trees) rebalance on sorted inserts to guarantee O(log n)."
    },
    hint: "Search time equals O(tree height + 1). Compare balanced height vs. stick height.",
    explain: "Search walks down one root-to-leaf path: height is ~log₂ n when balanced, or n - 1 on sorted input."
  },
  {
    id: "w9-q14",
    extra: true,
    week: 9,
    clo: "CLO5",
    difficulty: "hard",
    type: "bug",
    prompt: "A student tries to check whether a binary tree satisfies the BST invariant with this code. Which bug allows an INVALID tree (`root=50, root.left=30, root.left.right=60`) to falsely return `True`?",
    code: "def bad_is_bst(node):\n    if node is None:\n        return True\n    if node.left is not None and node.left.val >= node.val:\n        return False\n    if node.right is not None and node.right.val <= node.val:\n        return False\n    return bad_is_bst(node.left) and bad_is_bst(node.right)",
    options: [
      "It only checks direct children, ignoring ancestor bounds (60 > 30 passes locally yet violates 60 < 50 from root 50!)",
      "Returning True for None breaks every valid leaf",
      "It should return False whenever node.left is None",
      "Recursion cannot walk both subtrees"
    ],
    answer: 0,
    misconceptions: {
      "1": "An empty subtree is trivially a valid BST, so None returning True is correct.",
      "2": "Leaves and single-child nodes are completely legal in BSTs.",
      "3": "Post-order / recursive checking walks left and right cleanly once `(low, high)` bounds are passed down."
    },
    hint: "Trace bad_is_bst on root=50 with left child 30 whose right child is 60.",
    explain: "A valid BST validator must pass `(min_allowed, max_allowed)` ancestor bounds down every recursive call."
  },
  {
    id: "w9-q15",
    week: 9,
    clo: "CLO1",
    difficulty: "easy",
    type: "output",
    prompt: "What does this recursive `tree_sum` function print?",
    code: "class TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\ndef tree_sum(node):\n    if node is None:\n        return 0\n    return node.val + tree_sum(node.left) + tree_sum(node.right)\n\nr = TreeNode(10, TreeNode(5), TreeNode(20, None, TreeNode(8)))\nprint(tree_sum(r))",
    answer: "43",
    verify: { mode: "stdout" },
    hint: "Sum every node value in the tree: 10 + 5 + 20 + 8.",
    explain: "tree_sum adds left subtree (5), right subtree (20 + 8 = 28), and root (10) -> 43."
  },
  {
    id: "w9-q16",
    extra: true,
    week: 9,
    clo: "CLO1",
    difficulty: "medium",
    type: "order",
    prompt: "Put the 4 steps of BST Case 3 deletion (deleting node `target` that has BOTH left and right children) into the correct execution order.",
    items: [
      "Locate `target` by walking left/right down the BST",
      "Start at `succ = target.right` and walk left (`succ = succ.left`) until `succ.left is None`",
      "Overwrite `target.val = succ.val`",
      "Recursively delete `succ.val` from `target.right` (which has at most a right child)"
    ],
    hint: "You find the smallest value in the right subtree, copy its value up, then clean up the old copy below.",
    explain: "Copying the in-order successor preserves order, and the old successor node has no left child so removing it is Case 1 or 2."
  },
  {
    id: "w9-q17",
    extra: true,
    week: 9,
    clo: "CLO5",
    difficulty: "medium",
    type: "numeric",
    prompt: "What is the MAXIMUM number of nodes a binary tree of height h = 3 (root at depth 0, deepest leaves at depth 3) can contain?",
    answer: 15,
    hint: "Sum capacities of levels 0, 1, 2, 3: 1 + 2 + 4 + 8 (or 2^(h+1) - 1).",
    explain: "At depth d there are at most 2^d nodes, so heights 0..3 hold at most 1 + 2 + 4 + 8 = 15 nodes."
  },
  {
    id: "w9-q18",
    extra: true,
    week: 9,
    clo: "CLO5",
    difficulty: "medium",
    type: "mcq",
    prompt: "What guarantees that the in-order successor found via `succ = node.right; while succ.left is not None: succ = succ.left` can NEVER have two children itself?",
    options: [
      "Because if `succ.left` existed, `succ` would not be the leftmost node yet — so `succ.left` is guaranteed to be `None`!",
      "Because BST nodes at depth >= 2 never have right children",
      "Because the successor is always the global minimum of the left subtree",
      "Because deleting a node empties the entire right subtree"
    ],
    answer: 0,
    misconceptions: {
      "1": "The successor may still have a right child (`succ.right`), making its cleanup Case 2 (1 child) or Case 1 (leaf).",
      "2": "The successor sits in the right subtree, not the left subtree.",
      "3": "Only the single duplicate successor node is removed from the right subtree."
    },
    hint: "Remember when the `while succ.left is not None:` loop stops!",
    explain: "By stopping when `succ.left is None`, deleting `succ` is always Case 1 (leaf) or Case 2 (only right child)."
  },
  {
    id: "w9-q19",
    week: 9,
    clo: "CLO1",
    difficulty: "medium",
    type: "output",
    prompt: "Trace recursive node counting on a small robot-joint hierarchy. What does it print?",
    code: "class TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\ndef count_leaves(node):\n    if node is None:\n        return 0\n    if node.left is None and node.right is None:\n        return 1\n    return count_leaves(node.left) + count_leaves(node.right)\n\nwrist = TreeNode(\"wrist\", TreeNode(\"L_finger\"), TreeNode(\"R_finger\"))\nbase = TreeNode(\"base\", TreeNode(\"arm\", wrist, None), None)\nprint(count_leaves(base))",
    answer: "2",
    verify: { mode: "stdout" },
    hint: "Which nodes have BOTH left is None and right is None?",
    explain: "Only L_finger and R_finger have zero children, so count_leaves(base) prints 2."
  },
  {
    id: "w9-q20",
    week: 9,
    clo: "CLO5",
    difficulty: "medium",
    type: "mcq",
    prompt: "Why does `in-order` traversal of our robot link tree (`base` -> `arm` -> `wrist` -> fingers) NOT come out alphabetically sorted, whereas `in-order` on a BST of calibration numbers DOES come out sorted?",
    options: [
      "Because an ordinary binary tree organizes hierarchy without the BST `left < node < right` ordering invariant",
      "Because Python strings cannot be compared with `<`",
      "Because in-order only works on trees of depth 1",
      "Because level-order is the traversal that sorts BSTs"
    ],
    answer: 0,
    misconceptions: {
      "1": "Hierarchy trees simply link parent assemblies to child parts regardless of alphabetical string order.",
      "2": "In-order traversal recurses cleanly to arbitrary depth.",
      "3": "Level-order prints breadth-first layers; in-order (L-N-R) is what outputs a BST sorted."
    },
    hint: "Compare 'any binary tree' (hierarchy) vs 'Binary Search Tree' (ordered search property).",
    explain: "All BSTs are binary trees, but only binary trees maintaining `left < node < right` yield sorted in-order keys."
  },
  {
    id: "w9-q21",
    week: 9,
    clo: "CLO2",
    difficulty: "medium",
    type: "mcq",
    prompt: "What is the time complexity of visiting every node once in ANY traversal (Pre-order, In-order, Post-order, or Level-order) of an n-node binary tree?",
    options: [
      "O(n), because each node is visited once and each edge is crossed a constant number of times",
      "O(log n), because trees halve at each step",
      "O(n²), because each recursive call scans the whole tree",
      "O(1), because root holds references to all nodes"
    ],
    answer: 0,
    misconceptions: {
      "1": "Searching ONE path down a balanced BST is O(log n), but full traversal must touch ALL n nodes.",
      "2": "Each subtree call only visits its own nodes once, totaling n visits across the whole tree.",
      "3": "Root links only to its 2 direct children, not all n descendants directly."
    },
    hint: "Count how many times `order.append(node.val)` runs across an n-node tree.",
    explain: "Every node enters and exits the call stack (or queue) once, giving O(n) total time and O(h) stack / O(width) queue space."
  },
  {
    id: "w9-q22",
    week: 9,
    clo: "CLO1",
    difficulty: "hard",
    type: "bug",
    prompt: "A student writes iterative BST insertion without handling an empty tree carefully. Why does this function fail to update an initially EMPTY tree (`root = None`)?",
    code: "class TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\ndef bad_insert(root, key):\n    if root is None:\n        root = TreeNode(key)\n        return\n    cur = root\n    while cur is not None:\n        if key < cur.val:\n            if cur.left is None:\n                cur.left = TreeNode(key)\n                return\n            cur = cur.left\n        else:\n            if cur.right is None:\n                cur.right = TreeNode(key)\n                return\n            cur = cur.right",
    options: [
      "When `root` starts as `None`, reassigning local parameter `root = TreeNode(key)` does NOT change the caller's variable unless the function `return`s the new root!",
      "Because `cur.left = TreeNode(key)` mutates nothing",
      "Because `while cur is not None` never runs when `root` is non-None",
      "Because `TreeNode(key)` requires 3 arguments"
    ],
    answer: 0,
    misconceptions: {
      "1": "Mutating an existing object's attribute (`cur.left = ...`) DOES persist for callers; only rebinding `root = ...` on `None` is lost.",
      "2": "When `root` is non-None, the `while` loop enters cleanly.",
      "3": "`left=None, right=None` have default values so `TreeNode(key)` works with 1 argument."
    },
    hint: "Think back to Week 1 & Week 6: rebinding a local parameter variable vs. mutating an attribute on an aliased object!",
    explain: "Reassigning `root = TreeNode(key)` rebinds only the local name; `insert(root, key)` must `return root` so callers write `root = insert(root, key)`."
  },
  {
    id: "w9-q23",
    week: 9,
    clo: "CLO5",
    difficulty: "hard",
    type: "numeric",
    prompt: "What is the height of this non-empty tree returned by `height(r)` below (note empty child returns -1 so a leaf returns 0)?",
    code: "class TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\ndef height(node):\n    if node is None:\n        return -1\n    lh = height(node.left)\n    rh = height(node.right)\n    if lh >= rh:\n        return 1 + lh\n    return 1 + rh\n\nr = TreeNode(10, TreeNode(5, TreeNode(2, TreeNode(1))), TreeNode(20))\nprint(height(r))",
    answer: 3,
    verify: { mode: "stdout" },
    hint: "Trace from leaf 1 (height 0) -> node 2 (1) -> node 5 (2) -> root 10 (max(2, 0) + 1).",
    explain: "Longest root-to-leaf path 10 -> 5 -> 2 -> 1 has 3 edges, so height(r) prints 3."
  },
  {
    id: "w9-q24",
    extra: true,
    week: 9,
    clo: "CLO5",
    difficulty: "medium",
    type: "mcq",
    prompt: "In practice, real libraries use self-balancing BSTs (such as AVL trees or Red-Black trees) instead of plain unbalanced BSTs. What extra guarantee do self-balancing BSTs provide?",
    options: [
      "They automatically rebalance during insertions/deletions so height stays O(log n) even on sorted input",
      "They sort lists in O(1) time without comparisons",
      "They eliminate all pointers and replace nodes with Python dicts",
      "They forbid duplicate keys from existing anywhere in memory"
    ],
    answer: 0,
    misconceptions: {
      "1": "Comparison-based trees still take O(log n) per search/insert and O(n log n) to sort n items.",
      "2": "Balanced BSTs still use tree nodes and child/parent links with balance rotations.",
      "3": "Self-balancing addresses tree height, not just key uniqueness."
    },
    hint: "Why did `[10, 20, 30, 40, 50]` degrade a plain BST in animation 3?",
    explain: "Self-balancing trees prevent degenerate O(n) sticks by keeping tree height O(log n) across arbitrary insertion orders."
  }
];
