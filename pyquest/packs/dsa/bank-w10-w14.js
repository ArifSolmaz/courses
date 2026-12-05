// PyQuest Platform — Data Structures and Algorithms (DSA) Weeks 10–14 Public Bank & Coach Lessons
// PUBLIC REPOSITORY FILE: ZERO answers, reference solutions, hidden tests, or op-budget secrets.
(() => {
  "use strict";

  const deepFreeze = (obj) => {
    if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const k of Object.keys(obj)) deepFreeze(obj[k]);
    }
    return obj;
  };

  const DATA = {
  "items": [
    {
      "id": "dsa-w10-build-treenode",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: TreeNode, count_nodes & tree_height",
      "prompt": "Model a mechatronics machine hierarchy (e.g., `ROBOT -> ARM / BASE -> WRIST / GRIPPER`) with binary tree nodes.\n\nImplement:\n- `TreeNode(value, left=None, right=None)` storing `self.value`, `self.left`, and `self.right`.\n- `count_nodes(root) -> int`: return the total number of nodes in the tree (`0` if `root is None`).\n- `tree_height(root) -> int`: return the **number of edges** on the longest path from `root` to a leaf:\n  - **Strict height convention:** `tree_height(None) == -1`, and a single leaf node has `tree_height(leaf) == 0`.\n\nClick **Watch My Object** to inspect your `TreeNode` hierarchy diagram live!",
      "task": "Model a mechatronics machine hierarchy (e.g., `ROBOT -> ARM / BASE -> WRIST / GRIPPER`) with binary tree nodes.\n\nImplement:\n- `TreeNode(value, left=None, right=None)` storing `self.value`, `self.left`, and `self.right`.\n- `count_nodes(root) -> int`: return the total number of nodes in the tree (`0` if `root is None`).\n- `tree_height(root) -> int`: return the **number of edges** on the longest path from `root` to a leaf:\n  - **Strict height convention:** `tree_height(None) == -1`, and a single leaf node has `tree_height(leaf) == 0`.\n\nClick **Watch My Object** to inspect your `TreeNode` hierarchy diagram live!",
      "skills": [
        "trees",
        "recursion"
      ],
      "prerequisites": [],
      "review_prerequisites": [
        "cp1:lists",
        "cp2:decomposition"
      ],
      "starter": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef count_nodes(root):\n    # Return 0 for None; otherwise 1 + left count + right count.\n    pass\n\n\ndef tree_height(root):\n    # Strict convention: None -> -1, single leaf -> 0.\n    pass\n",
      "starter_code": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef count_nodes(root):\n    # Return 0 for None; otherwise 1 + left count + right count.\n    pass\n\n\ndef tree_height(root):\n    # Strict convention: None -> -1, single leaf -> 0.\n    pass\n",
      "tests": [
        {
          "name": "Empty tree and single leaf height convention",
          "expr": "[count_nodes(None), tree_height(None), count_nodes(TreeNode('GRIP')), tree_height(TreeNode('GRIP'))]"
        },
        {
          "name": "5-node robot subsystem hierarchy",
          "expr": "[count_nodes(TreeNode('ROBOT', TreeNode('ARM', TreeNode('WRIST'), TreeNode('GRIP')), TreeNode('BASE'))), tree_height(TreeNode('ROBOT', TreeNode('ARM', TreeNode('WRIST'), TreeNode('GRIP')), TreeNode('BASE')))]"
        }
      ],
      "hints": [
        "For `tree_height(root)`, return `-1` when `root is None`; then `1 + max(tree_height(root.left), tree_height(root.right))` gives `0` for any leaf automatically!",
        "For `count_nodes(root)`, return `0` when `root is None`, else `1 + count_nodes(root.left) + count_nodes(root.right)`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Empty tree and single leaf height convention",
            "expr": "[count_nodes(None), tree_height(None), count_nodes(TreeNode('GRIP')), tree_height(TreeNode('GRIP'))]"
          },
          {
            "name": "5-node robot subsystem hierarchy",
            "expr": "[count_nodes(TreeNode('ROBOT', TreeNode('ARM', TreeNode('WRIST'), TreeNode('GRIP')), TreeNode('BASE'))), tree_height(TreeNode('ROBOT', TreeNode('ARM', TreeNode('WRIST'), TreeNode('GRIP')), TreeNode('BASE')))]"
          }
        ]
      },
      "structureType": "tree",
      "classContract": {
        "className": "TreeNode",
        "methods": [
          {
            "sig": "__init__(self, value, left=None, right=None)",
            "summary": "Store node value and left/right child pointers."
          },
          {
            "sig": "count_nodes(root) -> int",
            "summary": "Count total reachable nodes (0 for empty tree)."
          },
          {
            "sig": "tree_height(root) -> int",
            "summary": "Longest root-to-leaf edge count (-1 empty, 0 leaf)."
          }
        ],
        "invariants": [
          "tree_height(None) == -1 and tree_height(TreeNode(x)) == 0.",
          "Every node is visited once: O(n) time."
        ]
      },
      "watchDriver": "wrist = TreeNode('WRIST')\ngrip = TreeNode('GRIP')\narm = TreeNode('ARM', wrist, grip)\nbase = TreeNode('BASE')\nroot = TreeNode('ROBOT', arm, base)\ntotal = count_nodes(root)\nh = tree_height(root)\n",
      "watchVar": "root"
    },
    {
      "id": "dsa-w10-code-dfs-traversals",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "DFS Traversals: preorder, inorder & postorder",
      "prompt": "Different mechatronics workflows visit a machine hierarchy in different orders:\n- **Pre-order** (`Root -> Left -> Right`): top-down config export or cloning.\n- **In-order** (`Left -> Root -> Right`): readable infix order (and sorted keys on BSTs next week!).\n- **Post-order** (`Left -> Right -> Root`): bottom-up mass rollup or safe child-before-parent shutdown.\n\nImplement `preorder(root)`, `inorder(root)`, and `postorder(root)`. Each must return a fresh Python `list` of node values (`[]` when `root is None`).",
      "task": "Different mechatronics workflows visit a machine hierarchy in different orders:\n- **Pre-order** (`Root -> Left -> Right`): top-down config export or cloning.\n- **In-order** (`Left -> Root -> Right`): readable infix order (and sorted keys on BSTs next week!).\n- **Post-order** (`Left -> Right -> Root`): bottom-up mass rollup or safe child-before-parent shutdown.\n\nImplement `preorder(root)`, `inorder(root)`, and `postorder(root)`. Each must return a fresh Python `list` of node values (`[]` when `root is None`).",
      "skills": [
        "trees",
        "recursion"
      ],
      "prerequisites": [
        "dsa-w10-build-treenode"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "starter": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef preorder(root):\n    # Return values in Root -> Left -> Right order.\n    pass\n\n\ndef inorder(root):\n    # Return values in Left -> Root -> Right order.\n    pass\n\n\ndef postorder(root):\n    # Return values in Left -> Right -> Root order.\n    pass\n",
      "starter_code": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef preorder(root):\n    # Return values in Root -> Left -> Right order.\n    pass\n\n\ndef inorder(root):\n    # Return values in Left -> Root -> Right order.\n    pass\n\n\ndef postorder(root):\n    # Return values in Left -> Right -> Root order.\n    pass\n",
      "tests": [
        {
          "name": "All three DFS orders on a 5-node robot tree",
          "expr": "[preorder(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE'))), inorder(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE'))), postorder(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE')))]"
        },
        {
          "name": "Empty tree returns empty lists",
          "expr": "[preorder(None), inorder(None), postorder(None)]"
        }
      ],
      "hints": [
        "Avoid mutable default list arguments (`out=[]`); build `out = []` inside each function and append inside a small inner helper `_walk(node)`.",
        "The only difference among the three functions is where `out.append(node.value)` sits relative to `_walk(node.left)` and `_walk(node.right)`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "All three DFS orders on a 5-node robot tree",
            "expr": "[preorder(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE'))), inorder(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE'))), postorder(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE')))]"
          },
          {
            "name": "Empty tree returns empty lists",
            "expr": "[preorder(None), inorder(None), postorder(None)]"
          }
        ]
      },
      "fn": "preorder"
    },
    {
      "id": "dsa-w10-code-level-order",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "BFS Level-Order Traversal with deque",
      "prompt": "To inspect a factory machine tree one depth layer at a time (controller layer first, then subsystems, then leaf actuators), use **level-order (breadth-first)** traversal.\n\nImplement `level_order(root) -> list` using `collections.deque` (O(1) `popleft()`, never `list.pop(0)`):\n- If `root is None`, return `[]`.\n- Start with `queue = deque([root])`, pop from the left, record `node.value`, and enqueue `node.left` then `node.right` whenever present.",
      "task": "To inspect a factory machine tree one depth layer at a time (controller layer first, then subsystems, then leaf actuators), use **level-order (breadth-first)** traversal.\n\nImplement `level_order(root) -> list` using `collections.deque` (O(1) `popleft()`, never `list.pop(0)`):\n- If `root is None`, return `[]`.\n- Start with `queue = deque([root])`, pop from the left, record `node.value`, and enqueue `node.left` then `node.right` whenever present.",
      "skills": [
        "trees",
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w10-build-treenode"
      ],
      "review_prerequisites": [
        "cp1:loops"
      ],
      "starter": "from collections import deque\n\n\nclass TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef level_order(root):\n    # Visit nodes layer by layer using collections.deque.\n    pass\n",
      "starter_code": "from collections import deque\n\n\nclass TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef level_order(root):\n    # Visit nodes layer by layer using collections.deque.\n    pass\n",
      "tests": [
        {
          "name": "Visits controller, then ARM/BASE, then ELBOW/GRIP",
          "expr": "level_order(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE')))"
        },
        {
          "name": "Empty root returns []",
          "expr": "level_order(None)"
        }
      ],
      "hints": [
        "Check `if root is None: return []` before creating `deque([root])`.",
        "Only append a child to the deque when `node.left is not None` (and likewise for `node.right`)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Visits controller, then ARM/BASE, then ELBOW/GRIP",
            "expr": "level_order(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE')))"
          },
          {
            "name": "Empty root returns []",
            "expr": "level_order(None)"
          }
        ]
      },
      "fn": "level_order"
    },
    {
      "id": "dsa-w10-trace-traversals",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: Tracing Tree Structure & Post-Order Shutdown",
      "q": "Step through Trace It to watch the 5-node robot subsystem tree get wired together (`CTRL -> ARM / BASE`, and `ARM -> ELBOW / GRIP`).\n\nTo power down child actuators **strictly before** their parent subsystem, the controller calls `postorder(root)`. What exact list does `postorder(root)` return?",
      "prompt": "Step through Trace It to watch the 5-node robot subsystem tree get wired together (`CTRL -> ARM / BASE`, and `ARM -> ELBOW / GRIP`).\n\nTo power down child actuators **strictly before** their parent subsystem, the controller calls `postorder(root)`. What exact list does `postorder(root)` return?",
      "code": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef postorder(root):\n    out = []\n    def _walk(node):\n        if node is None:\n            return\n        _walk(node.left)\n        _walk(node.right)\n        out.append(node.value)\n    _walk(root)\n    return out\n",
      "starter_code": "",
      "options": [
        "['CTRL', 'ARM', 'ELBOW', 'GRIP', 'BASE']",
        "['ELBOW', 'GRIP', 'ARM', 'BASE', 'CTRL']",
        "['ELBOW', 'ARM', 'GRIP', 'CTRL', 'BASE']",
        "['CTRL', 'ARM', 'BASE', 'ELBOW', 'GRIP']"
      ],
      "skills": [
        "trees",
        "recursion"
      ],
      "prerequisites": [
        "dsa-w10-code-dfs-traversals",
        "dsa-w10-code-level-order"
      ],
      "review_prerequisites": [],
      "hints": [
        "Post-order visits Left subtree completely, then Right subtree completely, and records the parent node LAST.",
        "Inside `ARM`, both `'ELBOW'` and `'GRIP'` finish before `'ARM'`, and `'BASE'` finishes before `'CTRL'`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "tree",
      "driver": "root = TreeNode('CTRL')\nroot.left = TreeNode('ARM')\nroot.right = TreeNode('BASE')\nroot.left.left = TreeNode('ELBOW')\nroot.left.right = TreeNode('GRIP')\nshutdown_seq = postorder(root)\n",
      "watchDriver": "root = TreeNode('CTRL')\nroot.left = TreeNode('ARM')\nroot.right = TreeNode('BASE')\nroot.left.left = TreeNode('ELBOW')\nroot.left.right = TreeNode('GRIP')\nshutdown_seq = postorder(root)\n",
      "watchVar": "root",
      "maxSteps": 30
    },
    {
      "id": "dsa-w10-prac-edge-height",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "PRACTICE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Tree Edge Cases: Empty Root, Single Leaf & Leaf Count",
      "prompt": "Practice tree boundary cases cleanly.\n\nWrite `tree_stats(root)` returning a 3-tuple `(nodes, height, leaves)`:\n- `nodes`: total node count (`0` for `None`)\n- `height`: edge-based tree height (**`-1` for `None`**, **`0` for a single leaf**)\n- `leaves`: number of leaf nodes (nodes with `left is None and right is None`; `0` for `None`)",
      "task": "Practice tree boundary cases cleanly.\n\nWrite `tree_stats(root)` returning a 3-tuple `(nodes, height, leaves)`:\n- `nodes`: total node count (`0` for `None`)\n- `height`: edge-based tree height (**`-1` for `None`**, **`0` for a single leaf**)\n- `leaves`: number of leaf nodes (nodes with `left is None and right is None`; `0` for `None`)",
      "skills": [
        "trees",
        "recursion"
      ],
      "prerequisites": [
        "dsa-w10-build-treenode"
      ],
      "review_prerequisites": [],
      "starter": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef tree_stats(root):\n    # Return (node_count, tree_height, leaf_count).\n    pass\n",
      "starter_code": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef tree_stats(root):\n    # Return (node_count, tree_height, leaf_count).\n    pass\n",
      "tests": [
        {
          "name": "Empty tree returns (0, -1, 0)",
          "expr": "tree_stats(None)"
        },
        {
          "name": "Single leaf returns (1, 0, 1)",
          "expr": "tree_stats(TreeNode('S1'))"
        },
        {
          "name": "Skewed 3-node chain has height 2 and 1 leaf",
          "expr": "tree_stats(TreeNode('A', TreeNode('B', TreeNode('C'))))"
        }
      ],
      "hints": [
        "Check `if node.left is None and node.right is None:` to detect a leaf node.",
        "Remember a single node with one child is NOT a leaf — only nodes with zero children count as leaves."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Empty tree returns (0, -1, 0)",
            "expr": "tree_stats(None)"
          },
          {
            "name": "Single leaf returns (1, 0, 1)",
            "expr": "tree_stats(TreeNode('S1'))"
          },
          {
            "name": "Skewed 3-node chain has height 2 and 1 leaf",
            "expr": "tree_stats(TreeNode('A', TreeNode('B', TreeNode('C'))))"
          }
        ]
      },
      "fn": "tree_stats"
    },
    {
      "id": "dsa-w10-prac-traversal-uses",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Match Traversal Order to Engineering Task",
      "q": "A robot assembly tree stores component mass on every node. You want to compute each subsystem's total mass bottom-up so both child totals are already finished before combining them at the parent. Which traversal order matches this workflow?",
      "prompt": "A robot assembly tree stores component mass on every node. You want to compute each subsystem's total mass bottom-up so both child totals are already finished before combining them at the parent. Which traversal order matches this workflow?",
      "code": "",
      "starter_code": "",
      "options": [
        "Pre-order (Root -> Left -> Right)",
        "Level-order (Breadth-First with a deque)",
        "Post-order (Left -> Right -> Root)",
        "In-order (Left -> Root -> Right)"
      ],
      "skills": [
        "trees"
      ],
      "prerequisites": [
        "dsa-w10-code-dfs-traversals",
        "dsa-w10-code-level-order"
      ],
      "review_prerequisites": [],
      "hints": [
        "Ask yourself: should the parent be processed FIRST, BETWEEN children, or LAST?",
        "Bottom-up rollups and safe dependency shutdowns process children first and parent last."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w10-prac-eval-expr",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "CHALLENGE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Expression Tree Evaluator: eval_expr(root)",
      "prompt": "A PLC motion formula can be stored as an expression tree of `TreeNode` objects:\n- Leaf nodes hold numbers (`int` or `float`), e.g. `TreeNode(3.0)`.\n- Internal nodes hold one operator string: `'+'`, `'-'`, `'*'`, or `'/'`.\n\nImplement `eval_expr(root) -> float` using post-order recursion: evaluate `left` and `right` subtrees first, then apply the operator at `root.value` (return `float(root.value)` on a leaf).",
      "task": "A PLC motion formula can be stored as an expression tree of `TreeNode` objects:\n- Leaf nodes hold numbers (`int` or `float`), e.g. `TreeNode(3.0)`.\n- Internal nodes hold one operator string: `'+'`, `'-'`, `'*'`, or `'/'`.\n\nImplement `eval_expr(root) -> float` using post-order recursion: evaluate `left` and `right` subtrees first, then apply the operator at `root.value` (return `float(root.value)` on a leaf).",
      "skills": [
        "trees",
        "recursion"
      ],
      "prerequisites": [
        "dsa-w10-code-dfs-traversals"
      ],
      "review_prerequisites": [],
      "starter": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef eval_expr(root):\n    # Evaluate a numeric expression tree and return a float.\n    pass\n",
      "starter_code": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef eval_expr(root):\n    # Evaluate a numeric expression tree and return a float.\n    pass\n",
      "tests": [
        {
          "name": "(3 + 4) * 2 == 14.0",
          "expr": "eval_expr(TreeNode('*', TreeNode('+', TreeNode(3), TreeNode(4)), TreeNode(2)))"
        },
        {
          "name": "(20 - 5) / 3 == 5.0",
          "expr": "eval_expr(TreeNode('/', TreeNode('-', TreeNode(20), TreeNode(5)), TreeNode(3)))"
        },
        {
          "name": "Single numeric leaf returns float",
          "expr": "eval_expr(TreeNode(7))"
        }
      ],
      "hints": [
        "Base case: when `root.left is None and root.right is None`, return `float(root.value)`.",
        "Recursive case: compute `left_val = eval_expr(root.left)` and `right_val = eval_expr(root.right)` before combining with `'+'`, `'-'`, `'*'`, or `'/'`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "(3 + 4) * 2 == 14.0",
            "expr": "eval_expr(TreeNode('*', TreeNode('+', TreeNode(3), TreeNode(4)), TreeNode(2)))"
          },
          {
            "name": "(20 - 5) / 3 == 5.0",
            "expr": "eval_expr(TreeNode('/', TreeNode('-', TreeNode(20), TreeNode(5)), TreeNode(3)))"
          },
          {
            "name": "Single numeric leaf returns float",
            "expr": "eval_expr(TreeNode(7))"
          }
        ]
      },
      "fn": "eval_expr"
    },
    {
      "id": "dsa-w10-chal-measure-diameter",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: O(n) Single-Pass Tree Diameter",
      "prompt": "The **diameter** of a binary tree is the longest path (in **edges**) between any two nodes — useful for finding the maximum signal-hop span in a machine hierarchy (`0` for an empty tree or a single leaf).\n\nThe starter `tree_diameter(root)` calls `tree_height()` from scratch at every node — taking **O(n^2)** worst-case on skewed chains!\n\n1. Click **Run & Measure** first to see the quadratic **O(n^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `tree_diameter(root)` using a single bottom-up post-order helper that returns `(diameter, height)` (with `None -> (0, -1)`) so every node is visited **once** (**O(n)**) under the op budget at `n = 160`.\n3. Select the Big-O growth class of your fast single-pass implementation.",
      "task": "The **diameter** of a binary tree is the longest path (in **edges**) between any two nodes — useful for finding the maximum signal-hop span in a machine hierarchy (`0` for an empty tree or a single leaf).\n\nThe starter `tree_diameter(root)` calls `tree_height()` from scratch at every node — taking **O(n^2)** worst-case on skewed chains!\n\n1. Click **Run & Measure** first to see the quadratic **O(n^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `tree_diameter(root)` using a single bottom-up post-order helper that returns `(diameter, height)` (with `None -> (0, -1)`) so every node is visited **once** (**O(n)**) under the op budget at `n = 160`.\n3. Select the Big-O growth class of your fast single-pass implementation.",
      "skills": [
        "trees",
        "big_o",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w10-code-dfs-traversals"
      ],
      "review_prerequisites": [],
      "starter": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef tree_height(root):\n    if root is None:\n        return -1\n    return 1 + max(tree_height(root.left), tree_height(root.right))\n\n\ndef tree_diameter(root):\n    # Slow O(n^2) baseline: recomputes tree_height at every node!\n    if root is None:\n        return 0\n    through_root = tree_height(root.left) + tree_height(root.right) + 2\n    return max(through_root, tree_diameter(root.left), tree_diameter(root.right))\n",
      "starter_code": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef tree_height(root):\n    if root is None:\n        return -1\n    return 1 + max(tree_height(root.left), tree_height(root.right))\n\n\ndef tree_diameter(root):\n    # Slow O(n^2) baseline: recomputes tree_height at every node!\n    if root is None:\n        return 0\n    through_root = tree_height(root.left) + tree_height(root.right) + 2\n    return max(through_root, tree_diameter(root.left), tree_diameter(root.right))\n",
      "readOnlyCode": false,
      "sizes": [
        20,
        40,
        80,
        160
      ],
      "driverTemplate": "root = TreeNode(0)\ncur = root\nfor i in range(1, n):\n    cur.left = TreeNode(i)\n    cur = cur.left\n# --- measure ---\ndiam = tree_diameter(root)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Empty tree and single leaf have diameter 0",
          "expr": "[tree_diameter(None), tree_diameter(TreeNode('A'))]"
        },
        {
          "name": "Longest path through root and longest path inside left subtree",
          "expr": "[tree_diameter(TreeNode('R', TreeNode('A', TreeNode('L1')), TreeNode('B'))), tree_diameter(TreeNode('R', TreeNode('A', TreeNode('L1', TreeNode('L2')), TreeNode('R1', None, TreeNode('R2'))), None))]"
        }
      ],
      "hints": [
        "Write a helper `_walk(node)` returning `(best_diam, height)`: for `None`, return `(0, -1)`.",
        "Combine once per node: `through = lh + rh + 2`, `best = max(ld, rd, through)`, and return `(best, 1 + max(lh, rh))`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Empty tree and single leaf have diameter 0",
            "expr": "[tree_diameter(None), tree_diameter(TreeNode('A'))]"
          },
          {
            "name": "Longest path through root and longest path inside left subtree",
            "expr": "[tree_diameter(TreeNode('R', TreeNode('A', TreeNode('L1')), TreeNode('B'))), tree_diameter(TreeNode('R', TreeNode('A', TreeNode('L1', TreeNode('L2')), TreeNode('R1', None, TreeNode('R2'))), None))]"
          }
        ]
      },
      "opBudget": {
        "n": 160,
        "maxOps": 16000,
        "label": "O(n) single-pass tree_diameter budget at n=160"
      },
      "compareSeries": {
        "label": "Repeated tree_height() O(n^2)",
        "code": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef tree_height(root):\n    if root is None:\n        return -1\n    return 1 + max(tree_height(root.left), tree_height(root.right))\n\ndef tree_diameter(root):\n    if root is None:\n        return 0\n    through_root = tree_height(root.left) + tree_height(root.right) + 2\n    return max(through_root, tree_diameter(root.left), tree_diameter(root.right))\n",
        "driverTemplate": "root = TreeNode(0)\ncur = root\nfor i in range(1, n):\n    cur.left = TreeNode(i)\n    cur = cur.left\n# --- measure ---\ndiam = tree_diameter(root)\n"
      }
    },
    {
      "id": "dsa-w10-chal-level-groups",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Group Subsystem Tree by Depth Layer",
      "prompt": "Extend BFS level-order traversal so a diagnostic UI can render each depth layer on its own row.\n\nImplement `levels_by_depth(root) -> list[list]` using `collections.deque`:\n- If `root is None`, return `[]`.\n- At the start of each level, capture `level_size = len(queue)` and pop exactly `level_size` nodes into that layer's list before moving to the next depth.",
      "task": "Extend BFS level-order traversal so a diagnostic UI can render each depth layer on its own row.\n\nImplement `levels_by_depth(root) -> list[list]` using `collections.deque`:\n- If `root is None`, return `[]`.\n- At the start of each level, capture `level_size = len(queue)` and pop exactly `level_size` nodes into that layer's list before moving to the next depth.",
      "skills": [
        "trees",
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w10-code-level-order"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\n\nclass TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef levels_by_depth(root):\n    # Return a list of lists, one list per depth level.\n    pass\n",
      "starter_code": "from collections import deque\n\n\nclass TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef levels_by_depth(root):\n    # Return a list of lists, one list per depth level.\n    pass\n",
      "tests": [
        {
          "name": "3 depth layers on 5-node robot tree",
          "expr": "levels_by_depth(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE')))"
        },
        {
          "name": "Empty root returns []",
          "expr": "levels_by_depth(None)"
        }
      ],
      "hints": [
        "Inside `while queue:`, record `count = len(queue)` and run `for _ in range(count):` to drain exactly one depth level.",
        "Append each popped node's non-None children to `queue` for the next depth iteration."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "3 depth layers on 5-node robot tree",
            "expr": "levels_by_depth(TreeNode('CTRL', TreeNode('ARM', TreeNode('ELBOW'), TreeNode('GRIP')), TreeNode('BASE')))"
          },
          {
            "name": "Empty root returns []",
            "expr": "levels_by_depth(None)"
          }
        ]
      },
      "fn": "levels_by_depth"
    },
    {
      "id": "dsa-w10-chk",
      "course_id": "dsa",
      "week": 10,
      "w": 10,
      "topic": "dsa_w10_trees",
      "topicId": "dsa_w10_trees",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 10 Checkpoint · Trees & Traversals",
      "prompt": "Complete Week 10 Checkpoint. Each variant pairs tree traversal and height questions with a coding implementation graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "trees",
        "recursion"
      ],
      "prerequisites": [],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w10-chk-v0-q1",
              "course_id": "dsa",
              "week": 10,
              "w": 10,
              "topic": "dsa_w10_trees",
              "topicId": "dsa_w10_trees",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Full Tree Traversal Complexity",
              "q": "What is the time complexity of `preorder(root)`, `inorder(root)`, `postorder(root)`, or `level_order(root)` (using `deque`) on a binary tree with `n` nodes?",
              "prompt": "What is the time complexity of `preorder(root)`, `inorder(root)`, `postorder(root)`, or `level_order(root)` (using `deque`) on a binary tree with `n` nodes?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n) — every node is visited once",
                "O(log n)",
                "O(n^2)",
                "O(1)"
              ],
              "skills": [
                "trees",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w10-chk-v0-q2",
              "course_id": "dsa",
              "week": 10,
              "w": 10,
              "topic": "dsa_w10_trees",
              "topicId": "dsa_w10_trees",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Canonical Tree Height Convention",
              "q": "Using the canonical edge-count convention (`tree_height(None) == -1`, single leaf `== 0`), what does this snippet print?",
              "prompt": "Using the canonical edge-count convention (`tree_height(None) == -1`, single leaf `== 0`), what does this snippet print?",
              "code": "t = TreeNode('R', TreeNode('A', TreeNode('X')), TreeNode('B'))\nprint(tree_height(None), tree_height(TreeNode('L')), tree_height(t))\n",
              "starter_code": "",
              "options": [
                "-1 0 2",
                "0 1 3",
                "-1 1 2",
                "0 0 2"
              ],
              "skills": [
                "trees"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w10-chk-v0-c1",
              "course_id": "dsa",
              "week": 10,
              "w": 10,
              "topic": "dsa_w10_trees",
              "topicId": "dsa_w10_trees",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement count_nodes & tree_height",
              "prompt": "Implement `count_nodes(root)` (`0` for `None`) and `tree_height(root)` (`-1` for `None`, `0` for a single leaf).",
              "task": "Implement `count_nodes(root)` (`0` for `None`) and `tree_height(root)` (`-1` for `None`, `0` for a single leaf).",
              "skills": [
                "trees",
                "recursion"
              ],
              "starter": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef count_nodes(root):\n    pass\n\ndef tree_height(root):\n    pass\n",
              "starter_code": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef count_nodes(root):\n    pass\n\ndef tree_height(root):\n    pass\n",
              "tests": [
                {
                  "name": "Empty, leaf, and 4-node tree",
                  "expr": "[count_nodes(None), tree_height(None), tree_height(TreeNode(1)), count_nodes(TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3))), tree_height(TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3)))]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Empty, leaf, and 4-node tree",
                    "expr": "[count_nodes(None), tree_height(None), tree_height(TreeNode(1)), count_nodes(TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3))), tree_height(TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3)))]"
                  }
                ]
              },
              "fn": "tree_height"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w10-chk-v1-q1",
              "course_id": "dsa",
              "week": 10,
              "w": 10,
              "topic": "dsa_w10_trees",
              "topicId": "dsa_w10_trees",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Level-Order Queue Complexity",
              "q": "Why should `level_order(root)` use `collections.deque.popleft()` instead of `list.pop(0)`?",
              "prompt": "Why should `level_order(root)` use `collections.deque.popleft()` instead of `list.pop(0)`?",
              "code": "",
              "starter_code": "",
              "options": [
                "list.pop(0) only removes from the right end of a list",
                "deque.popleft() is O(1) so traversal stays O(n), whereas list.pop(0) shifts items in O(n) and can degrade wide trees toward O(n^2)",
                "deque automatically sorts tree nodes alphabetically",
                "list.pop(0) cannot store TreeNode objects"
              ],
              "skills": [
                "trees",
                "stack_queue",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w10-chk-v1-q2",
              "course_id": "dsa",
              "week": 10,
              "w": 10,
              "topic": "dsa_w10_trees",
              "topicId": "dsa_w10_trees",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Predict In-Order Output",
              "q": "What list does `inorder(root)` return for `root = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(5))`?",
              "prompt": "What list does `inorder(root)` return for `root = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(5))`?",
              "code": "root = TreeNode(4, TreeNode(2, TreeNode(1), TreeNode(3)), TreeNode(5))\nprint(inorder(root))\n",
              "starter_code": "",
              "options": [
                "[4, 2, 1, 3, 5]",
                "[1, 3, 2, 5, 4]",
                "[1, 2, 3, 4, 5]",
                "[4, 2, 5, 1, 3]"
              ],
              "skills": [
                "trees"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w10-chk-v1-c1",
              "course_id": "dsa",
              "week": 10,
              "w": 10,
              "topic": "dsa_w10_trees",
              "topicId": "dsa_w10_trees",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement postorder(root)",
              "prompt": "Implement `postorder(root) -> list` returning values in Left -> Right -> Root order (`[]` for `None`).",
              "task": "Implement `postorder(root) -> list` returning values in Left -> Right -> Root order (`[]` for `None`).",
              "skills": [
                "trees",
                "recursion"
              ],
              "starter": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef postorder(root):\n    pass\n",
              "starter_code": "class TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef postorder(root):\n    pass\n",
              "tests": [
                {
                  "name": "Post-order on 4-node tree and None",
                  "expr": "[postorder(TreeNode('R', TreeNode('A', TreeNode('X')), TreeNode('B'))), postorder(None)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Post-order on 4-node tree and None",
                    "expr": "[postorder(TreeNode('R', TreeNode('A', TreeNode('X')), TreeNode('B'))), postorder(None)]"
                  }
                ]
              },
              "fn": "postorder"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w10-chk-v2-q1",
              "course_id": "dsa",
              "week": 10,
              "w": 10,
              "topic": "dsa_w10_trees",
              "topicId": "dsa_w10_trees",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "DFS Call-Stack Space vs BFS Queue Space",
              "q": "How does extra working memory compare between recursive DFS (`preorder`, `inorder`, `postorder`) and `deque`-backed BFS (`level_order`) on a binary tree with `n` nodes, height `h`, and maximum level width `w`?",
              "prompt": "How does extra working memory compare between recursive DFS (`preorder`, `inorder`, `postorder`) and `deque`-backed BFS (`level_order`) on a binary tree with `n` nodes, height `h`, and maximum level width `w`?",
              "code": "",
              "starter_code": "",
              "options": [
                "Both recursive DFS and BFS always use O(1) extra space regardless of tree shape",
                "Recursive DFS uses O(h) call-stack space (O(log n) balanced, O(n) skewed), whereas BFS uses O(w) queue space (up to ~n/2 = O(n) on a wide complete tree)",
                "Recursive DFS always uses O(n^2) call-stack space, whereas BFS always uses O(log n) queue space",
                "BFS uses O(h) space because deque stores only one node per level, whereas DFS stores every level at once"
              ],
              "skills": [
                "trees",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w10-chk-v2-q2",
              "course_id": "dsa",
              "week": 10,
              "w": 10,
              "topic": "dsa_w10_trees",
              "topicId": "dsa_w10_trees",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Predict Expression Tree Result",
              "q": "What float does `eval_expr(root)` return for this expression tree?",
              "prompt": "What float does `eval_expr(root)` return for this expression tree?",
              "code": "root = TreeNode('*', TreeNode('+', TreeNode(3), TreeNode(4)), TreeNode(2))\nprint(eval_expr(root))\n",
              "starter_code": "",
              "options": [
                "10.0",
                "14.0",
                "11.0",
                "24.0"
              ],
              "skills": [
                "trees",
                "recursion"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w10-chk-v2-c1",
              "course_id": "dsa",
              "week": 10,
              "w": 10,
              "topic": "dsa_w10_trees",
              "topicId": "dsa_w10_trees",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement level_order(root)",
              "prompt": "Implement `level_order(root) -> list` using `collections.deque` (`[]` when `root is None`).",
              "task": "Implement `level_order(root) -> list` using `collections.deque` (`[]` when `root is None`).",
              "skills": [
                "trees",
                "stack_queue"
              ],
              "starter": "from collections import deque\n\nclass TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef level_order(root):\n    pass\n",
              "starter_code": "from collections import deque\n\nclass TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef level_order(root):\n    pass\n",
              "tests": [
                {
                  "name": "Level-order on 4-node tree and None",
                  "expr": "[level_order(TreeNode('R', TreeNode('A', TreeNode('X')), TreeNode('B'))), level_order(None)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Level-order on 4-node tree and None",
                    "expr": "[level_order(TreeNode('R', TreeNode('A', TreeNode('X')), TreeNode('B'))), level_order(None)]"
                  }
                ]
              },
              "fn": "level_order"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    },
    {
      "id": "dsa-w11-build-bst-core",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: BSTNode & BST (insert, contains, min_value, inorder)",
      "prompt": "A calibration controller maintains dynamic voltage thresholds in a **Binary Search Tree (`BST`)** so in-order traversal always stays sorted.\n\nImplement plain Python classes `BSTNode(value, left=None, right=None)` and `BST()` (with `self.root = None`, `self._size = 0`):\n- `insert(self, value)`: insert `value` maintaining `left < node.value < right` (ignore duplicates so `self._size` counts distinct keys).\n- `contains(self, value) -> bool`: return `True` if `value` is in the tree, else `False` (**O(h)**: `O(log n)` balanced / `O(n)` worst-case degenerate chain).\n- `min_value(self)`: return the smallest value by walking `.left`, or `None` if empty.\n- `inorder(self) -> list`: return keys in sorted ascending order.\n- `height(self) -> int`: strict convention (`-1` empty, `0` single leaf).\n- `__len__(self) -> int`: return `self._size`.\n\nClick **Watch My Object** to see your BST structure live!",
      "task": "A calibration controller maintains dynamic voltage thresholds in a **Binary Search Tree (`BST`)** so in-order traversal always stays sorted.\n\nImplement plain Python classes `BSTNode(value, left=None, right=None)` and `BST()` (with `self.root = None`, `self._size = 0`):\n- `insert(self, value)`: insert `value` maintaining `left < node.value < right` (ignore duplicates so `self._size` counts distinct keys).\n- `contains(self, value) -> bool`: return `True` if `value` is in the tree, else `False` (**O(h)**: `O(log n)` balanced / `O(n)` worst-case degenerate chain).\n- `min_value(self)`: return the smallest value by walking `.left`, or `None` if empty.\n- `inorder(self) -> list`: return keys in sorted ascending order.\n- `height(self) -> int`: strict convention (`-1` empty, `0` single leaf).\n- `__len__(self) -> int`: return `self._size`.\n\nClick **Watch My Object** to see your BST structure live!",
      "skills": [
        "bst",
        "classes_primer"
      ],
      "prerequisites": [],
      "review_prerequisites": [
        "cp2:contracts"
      ],
      "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def insert(self, value):\n        pass\n\n    def contains(self, value):\n        pass\n\n    def min_value(self):\n        pass\n\n    def inorder(self):\n        pass\n\n    def height(self):\n        # Strict convention: -1 when empty, 0 for single leaf.\n        pass\n",
      "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def insert(self, value):\n        pass\n\n    def contains(self, value):\n        pass\n\n    def min_value(self):\n        pass\n\n    def inorder(self):\n        pass\n\n    def height(self):\n        # Strict convention: -1 when empty, 0 for single leaf.\n        pass\n",
      "tests": [
        {
          "name": "Insert, duplicate ignore, contains, min_value, inorder, height",
          "expr": "(lambda t: ([t.insert(v) for v in [50, 30, 70, 20, 40, 30]], [len(t), t.contains(40), t.contains(99), t.min_value(), t.inorder(), t.height()])[-1])(BST())"
        },
        {
          "name": "Empty BST conventions",
          "expr": "(lambda t: [len(t), t.contains(10), t.min_value(), t.inorder(), t.height()])(BST())"
        }
      ],
      "hints": [
        "In `insert`, walk `cur = self.root`: go left when `value < cur.value`, right when `value > cur.value`, and return early on `value == cur.value` (do not increment `self._size` on duplicates).",
        "In `height`, use a small helper `_h(node)` returning `-1` when `node is None`, else `1 + max(_h(node.left), _h(node.right))`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Insert, duplicate ignore, contains, min_value, inorder, height",
            "expr": "(lambda t: ([t.insert(v) for v in [50, 30, 70, 20, 40, 30]], [len(t), t.contains(40), t.contains(99), t.min_value(), t.inorder(), t.height()])[-1])(BST())"
          },
          {
            "name": "Empty BST conventions",
            "expr": "(lambda t: [len(t), t.contains(10), t.min_value(), t.inorder(), t.height()])(BST())"
          }
        ]
      },
      "structureType": "bst",
      "classContract": {
        "className": "BST",
        "methods": [
          {
            "sig": "insert(self, value)",
            "summary": "Insert distinct key preserving BST invariant (O(h))."
          },
          {
            "sig": "contains(self, value) -> bool",
            "summary": "Search down one root-to-leaf path (O(h))."
          },
          {
            "sig": "min_value(self)",
            "summary": "Walk .left to smallest key, or None if empty."
          },
          {
            "sig": "inorder(self) -> list / height(self) -> int / __len__(self)",
            "summary": "Sorted traversal, edge-based height (-1 empty, 0 leaf), and size."
          }
        ],
        "invariants": [
          "All keys in node.left < node.value < all keys in node.right.",
          "height() returns -1 for empty tree and 0 for a 1-node tree."
        ]
      },
      "watchDriver": "tree = BST()\ntree.insert(50)\ntree.insert(30)\ntree.insert(70)\ntree.insert(20)\ntree.insert(40)\n",
      "watchVar": "tree"
    },
    {
      "id": "dsa-w11-build-bst-delete",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: BST 3-Case delete(value)",
      "prompt": "Complete `BST` by implementing `delete(self, value) -> bool` handling all three structural cases in **O(h)** (`O(log n)` balanced / `O(n)` worst-case):\n1. **0 children (leaf):** unlink the node (`return None`).\n2. **1 child:** splice the single non-None child into the deleted node's spot.\n3. **2 children:** find the **in-order successor** (smallest node in `node.right`), copy its value into `node.value`, and recursively delete that successor value from `node.right`.\n\nReturn `True` (and decrement `self._size` once) if `value` was removed, or `False` if `value` was not present.",
      "task": "Complete `BST` by implementing `delete(self, value) -> bool` handling all three structural cases in **O(h)** (`O(log n)` balanced / `O(n)` worst-case):\n1. **0 children (leaf):** unlink the node (`return None`).\n2. **1 child:** splice the single non-None child into the deleted node's spot.\n3. **2 children:** find the **in-order successor** (smallest node in `node.right`), copy its value into `node.value`, and recursively delete that successor value from `node.right`.\n\nReturn `True` (and decrement `self._size` once) if `value` was removed, or `False` if `value` was not present.",
      "skills": [
        "bst"
      ],
      "prerequisites": [
        "dsa-w11-build-bst-core"
      ],
      "review_prerequisites": [],
      "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            self._size += 1\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.right\n            else:\n                return\n\n    def inorder(self):\n        out = []\n        def _walk(node):\n            if node is None:\n                return\n            _walk(node.left)\n            out.append(node.value)\n            _walk(node.right)\n        _walk(self.root)\n        return out\n\n    def delete(self, value):\n        # TODO: handle 0-child, 1-child, and 2-child (in-order successor) cases.\n        pass\n",
      "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            self._size += 1\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.right\n            else:\n                return\n\n    def inorder(self):\n        out = []\n        def _walk(node):\n            if node is None:\n                return\n            _walk(node.left)\n            out.append(node.value)\n            _walk(node.right)\n        _walk(self.root)\n        return out\n\n    def delete(self, value):\n        # TODO: handle 0-child, 1-child, and 2-child (in-order successor) cases.\n        pass\n",
      "tests": [
        {
          "name": "Delete leaf, 1-child, 2-child root, and missing key",
          "expr": "(lambda t: ([t.insert(v) for v in [50, 30, 70, 20, 40, 60, 80]], [t.delete(20), t.delete(30), t.delete(50), t.delete(999), len(t), t.inorder()])[-1])(BST())"
        },
        {
          "name": "Delete single root node leaves empty tree",
          "expr": "(lambda t: (t.insert(10), [t.delete(10), len(t), t.inorder()])[-1])(BST())"
        }
      ],
      "hints": [
        "Use a recursive helper `_del(node, target)` returning `(new_subtree_root, deleted_bool)` so `self._size` only decrements once even in the 2-child case.",
        "In the 2-child case, find `succ = node.right`; while `succ.left is not None: succ = succ.left`; copy `node.value = succ.value`; then `node.right, _ = _del(node.right, succ.value)`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Delete leaf, 1-child, 2-child root, and missing key",
            "expr": "(lambda t: ([t.insert(v) for v in [50, 30, 70, 20, 40, 60, 80]], [t.delete(20), t.delete(30), t.delete(50), t.delete(999), len(t), t.inorder()])[-1])(BST())"
          },
          {
            "name": "Delete single root node leaves empty tree",
            "expr": "(lambda t: (t.insert(10), [t.delete(10), len(t), t.inorder()])[-1])(BST())"
          }
        ]
      },
      "structureType": "bst",
      "classContract": {
        "className": "BST",
        "methods": [
          {
            "sig": "delete(self, value) -> bool",
            "summary": "Remove key (0/1/2-child cases) preserving BST order; return True if removed."
          },
          {
            "sig": "inorder(self) -> list / __len__(self)",
            "summary": "Verify sorted keys and exact size after deletion."
          }
        ],
        "invariants": [
          "BST ordering holds after every 0-, 1-, or 2-child deletion.",
          "self._size decreases by exactly 1 when a key is removed, and stays unchanged if missing."
        ]
      },
      "watchDriver": "tree = BST()\nfor v in [50, 30, 70, 20, 40, 60, 80]:\n    tree.insert(v)\ntree.delete(20)\ntree.delete(50)\n",
      "watchVar": "tree"
    },
    {
      "id": "dsa-w11-trace-bst-skew",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: Balanced vs Degenerate BST Shape",
      "q": "Step through Trace It as the sorted ascending sensor keys `[10, 20, 30, 40, 50]` are inserted one by one into an unbalanced `BST`.\n\nWhat shape forms, and what are the tree's height (`None -> -1`, leaf `-> 0`) and worst-case `contains()` complexity for `n` sorted keys?",
      "prompt": "Step through Trace It as the sorted ascending sensor keys `[10, 20, 30, 40, 50]` are inserted one by one into an unbalanced `BST`.\n\nWhat shape forms, and what are the tree's height (`None -> -1`, leaf `-> 0`) and worst-case `contains()` complexity for `n` sorted keys?",
      "code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\nclass BST:\n    def __init__(self):\n        self.root = None\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    return\n                cur = cur.right\n            else:\n                return\n",
      "starter_code": "",
      "options": [
        "A balanced tree of height 2; contains() is always O(log n)",
        "A right-leaning degenerate chain of height 4 (n - 1); contains() degrades to O(h) = O(n) worst-case",
        "A full binary tree of height 5; contains() is O(1) expected",
        "A left-leaning chain of height 0; contains() is O(n log n)"
      ],
      "skills": [
        "bst",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w11-build-bst-core"
      ],
      "review_prerequisites": [],
      "hints": [
        "Every new key is larger than every previous key, so every insertion attaches to `.right`.",
        "A 5-node single-path chain has 4 edges (height `n - 1`), turning search into a linear scan!"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "bst",
      "driver": "tree = BST()\ntree.insert(10)\ntree.insert(20)\ntree.insert(30)\ntree.insert(40)\ntree.insert(50)\n",
      "watchDriver": "tree = BST()\ntree.insert(10)\ntree.insert(20)\ntree.insert(30)\ntree.insert(40)\ntree.insert(50)\n",
      "watchVar": "tree",
      "maxSteps": 30
    },
    {
      "id": "dsa-w11-measure-bst-order",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: Balanced vs Sorted-Input BST Build & Lookup",
      "prompt": "The starter `bst_from_sorted(sorted_vals)` inserts sorted keys in ascending order — creating a degenerate chain with **O(n^2)** build cost and **O(n)** per lookup!\n\n1. Click **Run & Measure** first to see the quadratic **O(n^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `bst_from_sorted(sorted_vals)` to insert the middle element `mid = (lo + hi) // 2` first, then recursively insert the left half `[lo..mid-1]` and right half `[mid+1..hi]`, keeping height **O(log n)** (`O(log n)` per lookup and **O(n log n)** total for building + querying `n` keys) under the op budget at `n = 255`.\n3. Select the Big-O growth class of the balanced build + lookup workload.",
      "task": "The starter `bst_from_sorted(sorted_vals)` inserts sorted keys in ascending order — creating a degenerate chain with **O(n^2)** build cost and **O(n)** per lookup!\n\n1. Click **Run & Measure** first to see the quadratic **O(n^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `bst_from_sorted(sorted_vals)` to insert the middle element `mid = (lo + hi) // 2` first, then recursively insert the left half `[lo..mid-1]` and right half `[mid+1..hi]`, keeping height **O(log n)** (`O(log n)` per lookup and **O(n log n)** total for building + querying `n` keys) under the op budget at `n = 255`.\n3. Select the Big-O growth class of the balanced build + lookup workload.",
      "skills": [
        "bst",
        "benchmark",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w11-trace-bst-skew"
      ],
      "review_prerequisites": [],
      "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            self._size += 1\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.right\n            else:\n                return\n\n    def contains(self, value):\n        cur = self.root\n        while cur is not None:\n            if value == cur.value:\n                return True\n            cur = cur.left if value < cur.value else cur.right\n        return False\n\n    def height(self):\n        def _h(node):\n            if node is None:\n                return -1\n            return 1 + max(_h(node.left), _h(node.right))\n        return _h(self.root)\n\n\ndef bst_from_sorted(sorted_vals):\n    # Slow O(n^2) baseline: inserting sorted order builds a degenerate chain!\n    tree = BST()\n    for v in sorted_vals:\n        tree.insert(v)\n    return tree\n",
      "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            self._size += 1\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.right\n            else:\n                return\n\n    def contains(self, value):\n        cur = self.root\n        while cur is not None:\n            if value == cur.value:\n                return True\n            cur = cur.left if value < cur.value else cur.right\n        return False\n\n    def height(self):\n        def _h(node):\n            if node is None:\n                return -1\n            return 1 + max(_h(node.left), _h(node.right))\n        return _h(self.root)\n\n\ndef bst_from_sorted(sorted_vals):\n    # Slow O(n^2) baseline: inserting sorted order builds a degenerate chain!\n    tree = BST()\n    for v in sorted_vals:\n        tree.insert(v)\n    return tree\n",
      "readOnlyCode": false,
      "sizes": [
        15,
        31,
        63,
        127,
        255
      ],
      "driverTemplate": "vals = list(range(n))\n# --- measure ---\ntree = bst_from_sorted(vals)\nhits = 0\nfor q in range(0, n, 2):\n    if tree.contains(q):\n        hits += 1\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Balanced height <= 2 for 7 sorted keys",
          "expr": "(lambda t: [len(t), t.height(), t.contains(0), t.contains(6), t.contains(99)])(bst_from_sorted([0, 1, 2, 3, 4, 5, 6]))"
        },
        {
          "name": "Empty sorted list gives empty BST (height -1)",
          "expr": "(lambda t: [len(t), t.height()])(bst_from_sorted([]))"
        }
      ],
      "hints": [
        "Write an inner recursive helper `_fill(lo, hi)` that returns when `lo > hi`, inserts `sorted_vals[mid]`, and recurses on `(lo, mid - 1)` and `(mid + 1, hi)`.",
        "Avoiding list slices (`sorted_vals[:mid]`) by passing index bounds `(lo, hi)` prevents extra O(n) slice copies!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Balanced height <= 2 for 7 sorted keys",
            "expr": "(lambda t: [len(t), t.height(), t.contains(0), t.contains(6), t.contains(99)])(bst_from_sorted([0, 1, 2, 3, 4, 5, 6]))"
          },
          {
            "name": "Empty sorted list gives empty BST (height -1)",
            "expr": "(lambda t: [len(t), t.height()])(bst_from_sorted([]))"
          }
        ]
      },
      "opBudget": {
        "n": 255,
        "maxOps": 150000,
        "label": "Balanced BST O(n log n) build + lookup budget at n=255"
      },
      "compareSeries": {
        "label": "Sorted-order degenerate BST O(n^2)",
        "code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            self._size += 1\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.right\n            else:\n                return\n    def contains(self, value):\n        cur = self.root\n        while cur is not None:\n            if value == cur.value:\n                return True\n            cur = cur.left if value < cur.value else cur.right\n        return False\n\ndef bst_from_sorted(sorted_vals):\n    tree = BST()\n    for v in sorted_vals:\n        tree.insert(v)\n    return tree\n",
        "driverTemplate": "vals = list(range(n))\n# --- measure ---\ntree = bst_from_sorted(vals)\nhits = 0\nfor q in range(0, n, 2):\n    if tree.contains(q):\n        hits += 1\n"
      }
    },
    {
      "id": "dsa-w11-prac-valid-bst",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Validate BST Invariant: Global Bounds Trap",
      "prompt": "A common bug is checking only `node.left.value < node.value < node.right.value`. That misses violations deeper in a subtree — for example, `root=10`, `right=15`, `right.left=8` puts `8` inside the right subtree of `10`!\n\nImplement `is_valid_bst(root) -> bool` using strict global `(low, high)` bounds (initially `None, None` or `-inf, +inf`) so every descendant satisfies `low < node.value < high`. An empty tree (`None`) is a valid BST (`True`).",
      "task": "A common bug is checking only `node.left.value < node.value < node.right.value`. That misses violations deeper in a subtree — for example, `root=10`, `right=15`, `right.left=8` puts `8` inside the right subtree of `10`!\n\nImplement `is_valid_bst(root) -> bool` using strict global `(low, high)` bounds (initially `None, None` or `-inf, +inf`) so every descendant satisfies `low < node.value < high`. An empty tree (`None`) is a valid BST (`True`).",
      "skills": [
        "bst",
        "recursion"
      ],
      "prerequisites": [
        "dsa-w11-build-bst-core"
      ],
      "review_prerequisites": [],
      "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef is_valid_bst(root):\n    # Validate strict global (low, high) BST bounds.\n    pass\n",
      "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef is_valid_bst(root):\n    # Validate strict global (low, high) BST bounds.\n    pass\n",
      "tests": [
        {
          "name": "Valid BST returns True",
          "expr": "is_valid_bst(BSTNode(10, BSTNode(5, BSTNode(2), BSTNode(7)), BSTNode(15, BSTNode(12), BSTNode(20))))"
        },
        {
          "name": "Deep descendant violation (8 inside right subtree of 10) returns False",
          "expr": "is_valid_bst(BSTNode(10, BSTNode(5), BSTNode(15, BSTNode(8), BSTNode(20))))"
        },
        {
          "name": "Empty tree returns True",
          "expr": "is_valid_bst(None)"
        }
      ],
      "hints": [
        "Pass `(low, high)` down a helper `_ok(node, low, high)`: going left tightens `high` to `node.value`; going right tightens `low` to `node.value`.",
        "Remember `0` is falsy — check `if low is not None and node.value <= low:` instead of `if low:`!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Valid BST returns True",
            "expr": "is_valid_bst(BSTNode(10, BSTNode(5, BSTNode(2), BSTNode(7)), BSTNode(15, BSTNode(12), BSTNode(20))))"
          },
          {
            "name": "Deep descendant violation (8 inside right subtree of 10) returns False",
            "expr": "is_valid_bst(BSTNode(10, BSTNode(5), BSTNode(15, BSTNode(8), BSTNode(20))))"
          },
          {
            "name": "Empty tree returns True",
            "expr": "is_valid_bst(None)"
          }
        ]
      },
      "fn": "is_valid_bst"
    },
    {
      "id": "dsa-w11-prac-delete-root",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "CHALLENGE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Broken 2-Child BST Root Deletion",
      "prompt": "Click **Trace My Code** to watch `tree.delete(50)` run on a 2-child root whose right child `70` has a left child `60`.\n\nThe buggy code replaces `50` with `node.right.value` (`70`) instead of the **in-order successor** (`60`) — breaking the BST invariant (`60` ends up in the right subtree of `70`!).\n\nFix the 2-child branch of `BST.delete()` so it finds the leftmost node in `node.right` (the in-order successor), copies its value, and removes it cleanly from `node.right`.",
      "task": "Click **Trace My Code** to watch `tree.delete(50)` run on a 2-child root whose right child `70` has a left child `60`.\n\nThe buggy code replaces `50` with `node.right.value` (`70`) instead of the **in-order successor** (`60`) — breaking the BST invariant (`60` ends up in the right subtree of `70`!).\n\nFix the 2-child branch of `BST.delete()` so it finds the leftmost node in `node.right` (the in-order successor), copies its value, and removes it cleanly from `node.right`.",
      "structureType": "bst",
      "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            self._size += 1\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.right\n            else:\n                return\n\n    def inorder(self):\n        out = []\n        def _walk(n):\n            if n is None:\n                return\n            _walk(n.left)\n            out.append(n.value)\n            _walk(n.right)\n        _walk(self.root)\n        return out\n\n    def delete(self, value):\n        def _del(node, target):\n            if node is None:\n                return None, False\n            if target < node.value:\n                node.left, ok = _del(node.left, target)\n                return node, ok\n            if target > node.value:\n                node.right, ok = _del(node.right, target)\n                return node, ok\n            if node.left is None:\n                return node.right, True\n            if node.right is None:\n                return node.left, True\n            # BUG: uses immediate right child instead of in-order successor!\n            node.value = node.right.value\n            node.right = node.right.right\n            return node, True\n        self.root, removed = _del(self.root, value)\n        if removed:\n            self._size -= 1\n        return removed\n",
      "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            self._size += 1\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.right\n            else:\n                return\n\n    def inorder(self):\n        out = []\n        def _walk(n):\n            if n is None:\n                return\n            _walk(n.left)\n            out.append(n.value)\n            _walk(n.right)\n        _walk(self.root)\n        return out\n\n    def delete(self, value):\n        def _del(node, target):\n            if node is None:\n                return None, False\n            if target < node.value:\n                node.left, ok = _del(node.left, target)\n                return node, ok\n            if target > node.value:\n                node.right, ok = _del(node.right, target)\n                return node, ok\n            if node.left is None:\n                return node.right, True\n            if node.right is None:\n                return node.left, True\n            # BUG: uses immediate right child instead of in-order successor!\n            node.value = node.right.value\n            node.right = node.right.right\n            return node, True\n        self.root, removed = _del(self.root, value)\n        if removed:\n            self._size -= 1\n        return removed\n",
      "driver": "tree = BST()\nfor v in [50, 30, 70, 60, 80]:\n    tree.insert(v)\ntree.delete(50)\nvals = tree.inorder()\n",
      "watchDriver": "tree = BST()\nfor v in [50, 30, 70, 60, 80]:\n    tree.insert(v)\ntree.delete(50)\nvals = tree.inorder()\n",
      "watchVar": "tree",
      "maxSteps": 40,
      "skills": [
        "bst"
      ],
      "prerequisites": [
        "dsa-w11-build-bst-delete"
      ],
      "review_prerequisites": [],
      "tests": [
        {
          "name": "Deleting root 50 promotes successor 60 and keeps sorted order",
          "expr": "(lambda t: ([t.insert(v) for v in [50, 30, 70, 60, 80]], [t.delete(50), t.root.value, t.inorder()])[-1])(BST())"
        }
      ],
      "hints": [
        "Walk `succ = node.right` leftward with `while succ.left is not None: succ = succ.left`.",
        "Set `node.value = succ.value` and then delete `succ.value` recursively from `node.right` via `node.right, _ = _del(node.right, succ.value)`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Deleting root 50 promotes successor 60 and keeps sorted order",
            "expr": "(lambda t: ([t.insert(v) for v in [50, 30, 70, 60, 80]], [t.delete(50), t.root.value, t.inorder()])[-1])(BST())"
          }
        ]
      }
    },
    {
      "id": "dsa-w11-prac-bst-height-cost",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Why BST Bounds Always Say O(h)",
      "q": "Why should an engineer always state the lookup and insert complexity of an unbalanced `BST` as **O(h)** (`O(log n)` balanced / `O(n)` worst-case) rather than unconditionally writing `O(log n)`?",
      "prompt": "Why should an engineer always state the lookup and insert complexity of an unbalanced `BST` as **O(h)** (`O(log n)` balanced / `O(n)` worst-case) rather than unconditionally writing `O(log n)`?",
      "code": "",
      "starter_code": "",
      "options": [
        "Because BST lookup always scans every node regardless of tree shape",
        "Because Python recursion adds an O(n) factor to every tree operation",
        "Because an unbalanced BST's height h depends on insertion order: balanced keys give h = O(log n), whereas sorted keys form a chain of height h = n - 1 -> O(n)",
        "Because BST keys must be hashed into buckets before comparing"
      ],
      "skills": [
        "bst",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w11-trace-bst-skew"
      ],
      "review_prerequisites": [],
      "hints": [
        "Each comparison moves down one edge from root toward a leaf, so worst-case comparisons equal `h + 1`.",
        "Self-balancing trees keep `h = O(log n)` automatically, but a plain unbalanced BST can degenerate to `h = n - 1`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w11-chal-measure-lookup",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Complexity Lab: Single BST Lookup (Balanced O(log n) vs Skewed O(n))",
      "prompt": "Here we isolate **lookup cost only** (building each tree once during setup before measuring `25` worst-case `contains(n)` lookups across `n = [31, 63, 127, 255, 511]`).\n\nClick **Run & Measure** to compare PyQuest's estimated operation counts on:\n- **Your code (balanced midpoint BST):** notice doubling `n` adds only ~1 tree level!\n- **Baseline (sorted-input degenerate BST):** notice doubling `n` doubles the search ops!\n\nSelect the Big-O growth class of lookup on the **balanced** BST.",
      "task": "Here we isolate **lookup cost only** (building each tree once during setup before measuring `25` worst-case `contains(n)` lookups across `n = [31, 63, 127, 255, 511]`).\n\nClick **Run & Measure** to compare PyQuest's estimated operation counts on:\n- **Your code (balanced midpoint BST):** notice doubling `n` adds only ~1 tree level!\n- **Baseline (sorted-input degenerate BST):** notice doubling `n` doubles the search ops!\n\nSelect the Big-O growth class of lookup on the **balanced** BST.",
      "skills": [
        "bst",
        "benchmark",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w11-measure-bst-order"
      ],
      "review_prerequisites": [],
      "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef build_balanced(lo, hi):\n    if lo > hi:\n        return None\n    mid = (lo + hi) // 2\n    return BSTNode(mid, build_balanced(lo, mid - 1), build_balanced(mid + 1, hi))\n\n\ndef bst_contains(root, target):\n    cur = root\n    while cur is not None:\n        if target == cur.value:\n            return True\n        cur = cur.left if target < cur.value else cur.right\n    return False\n",
      "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef build_balanced(lo, hi):\n    if lo > hi:\n        return None\n    mid = (lo + hi) // 2\n    return BSTNode(mid, build_balanced(lo, mid - 1), build_balanced(mid + 1, hi))\n\n\ndef bst_contains(root, target):\n    cur = root\n    while cur is not None:\n        if target == cur.value:\n            return True\n        cur = cur.left if target < cur.value else cur.right\n    return False\n",
      "readOnlyCode": true,
      "sizes": [
        31,
        63,
        127,
        255,
        511
      ],
      "driverTemplate": "root = build_balanced(0, n - 1)\n# --- measure ---\nmisses = 0\nfor _ in range(25):\n    if not bst_contains(root, n):\n        misses += 1\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Finds present key and rejects missing key",
          "expr": "[bst_contains(build_balanced(0, 14), 7), bst_contains(build_balanced(0, 14), 15)]"
        }
      ],
      "hints": [
        "Look at the ratio column when `n` doubles from `127 -> 255 -> 511`: ops grow by a small additive step (~1.1x), NOT `2x`!",
        "Each doubling of `n` adds just one extra edge to the height of a balanced BST: O(log n)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Finds present key and rejects missing key",
            "expr": "[bst_contains(build_balanced(0, 14), 7), bst_contains(build_balanced(0, 14), 15)]"
          }
        ]
      },
      "compareSeries": {
        "label": "Degenerate skewed chain O(n)",
        "code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef build_skewed(n):\n    root = BSTNode(0)\n    cur = root\n    for v in range(1, n):\n        cur.right = BSTNode(v)\n        cur = cur.right\n    return root\n\ndef bst_contains(root, target):\n    cur = root\n    while cur is not None:\n        if target == cur.value:\n            return True\n        cur = cur.left if target < cur.value else cur.right\n    return False\n",
        "driverTemplate": "root = build_skewed(n)\n# --- measure ---\nmisses = 0\nfor _ in range(25):\n    if not bst_contains(root, n):\n        misses += 1\n"
      }
    },
    {
      "id": "dsa-w11-chal-range-query",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Pruned BST Calibration Range Query",
      "prompt": "A sensor calibration table is stored in a `BST`. Implement `range_query(root, lo, hi) -> list` returning all values `v` with `lo <= v <= hi` in **ascending sorted order**.\n\nUse the BST ordering invariant to **prune** branches that cannot contain matches (`O(h + k)` rather than scanning all `n` nodes):\n- Only visit `node.left` when `node.value > lo`.\n- Append `node.value` when `lo <= node.value <= hi`.\n- Only visit `node.right` when `node.value < hi`.",
      "task": "A sensor calibration table is stored in a `BST`. Implement `range_query(root, lo, hi) -> list` returning all values `v` with `lo <= v <= hi` in **ascending sorted order**.\n\nUse the BST ordering invariant to **prune** branches that cannot contain matches (`O(h + k)` rather than scanning all `n` nodes):\n- Only visit `node.left` when `node.value > lo`.\n- Append `node.value` when `lo <= node.value <= hi`.\n- Only visit `node.right` when `node.value < hi`.",
      "skills": [
        "bst",
        "recursion"
      ],
      "prerequisites": [
        "dsa-w11-build-bst-core"
      ],
      "review_prerequisites": [],
      "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef range_query(root, lo, hi):\n    # Return sorted values in [lo, hi], pruning out-of-range subtrees.\n    pass\n",
      "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\n\ndef range_query(root, lo, hi):\n    # Return sorted values in [lo, hi], pruning out-of-range subtrees.\n    pass\n",
      "tests": [
        {
          "name": "Selects inclusive range [25, 65] in sorted order",
          "expr": "range_query(BSTNode(50, BSTNode(30, BSTNode(20), BSTNode(40)), BSTNode(70, BSTNode(60), BSTNode(80))), 25, 65)"
        },
        {
          "name": "Empty range or None root returns []",
          "expr": "[range_query(None, 10, 20), range_query(BSTNode(50, BSTNode(30), BSTNode(70)), 80, 90)]"
        }
      ],
      "hints": [
        "Use an in-order recursive helper `_walk(node)` so values are appended in ascending order without calling `sorted()`.",
        "Skip `node.left` whenever `node.value <= lo` (every key in `node.left` is `< node.value <= lo`), and skip `node.right` whenever `node.value >= hi`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Selects inclusive range [25, 65] in sorted order",
            "expr": "range_query(BSTNode(50, BSTNode(30, BSTNode(20), BSTNode(40)), BSTNode(70, BSTNode(60), BSTNode(80))), 25, 65)"
          },
          {
            "name": "Empty range or None root returns []",
            "expr": "[range_query(None, 10, 20), range_query(BSTNode(50, BSTNode(30), BSTNode(70)), 80, 90)]"
          }
        ]
      },
      "fn": "range_query"
    },
    {
      "id": "dsa-w11-chk",
      "course_id": "dsa",
      "week": 11,
      "w": 11,
      "topic": "dsa_w11_bst",
      "topicId": "dsa_w11_bst",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 11 Checkpoint · Binary Search Trees",
      "prompt": "Complete Week 11 Checkpoint. Each variant pairs BST shape/complexity questions with a BST implementation graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "bst",
        "benchmark"
      ],
      "prerequisites": [],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w11-chk-v0-q1",
              "course_id": "dsa",
              "week": 11,
              "w": 11,
              "topic": "dsa_w11_bst",
              "topicId": "dsa_w11_bst",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "BST Search Complexity by Shape",
              "q": "What is the time complexity of `BST.contains(key)` on an unbalanced BST of `n` nodes?",
              "prompt": "What is the time complexity of `BST.contains(key)` on an unbalanced BST of `n` nodes?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(1) expected, O(log n) worst-case",
                "O(h): O(log n) when balanced, O(n) worst-case on a degenerate chain",
                "Always O(log n) regardless of insertion order",
                "Always O(n log n)"
              ],
              "skills": [
                "bst",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w11-chk-v0-q2",
              "course_id": "dsa",
              "week": 11,
              "w": 11,
              "topic": "dsa_w11_bst",
              "topicId": "dsa_w11_bst",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "In-Order Output & Height",
              "q": "After inserting `[40, 20, 60, 10, 30]` into an empty `BST`, what are `(tree.inorder(), tree.height())` (using `-1` empty, `0` leaf)?",
              "prompt": "After inserting `[40, 20, 60, 10, 30]` into an empty `BST`, what are `(tree.inorder(), tree.height())` (using `-1` empty, `0` leaf)?",
              "code": "tree = BST()\nfor v in [40, 20, 60, 10, 30]:\n    tree.insert(v)\nprint(tree.inorder(), tree.height())\n",
              "starter_code": "",
              "options": [
                "([10, 20, 30, 40, 60], 2)",
                "([40, 20, 10, 30, 60], 2)",
                "([10, 20, 30, 40, 60], 3)",
                "([10, 30, 20, 60, 40], 4)"
              ],
              "skills": [
                "bst"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w11-chk-v0-c1",
              "course_id": "dsa",
              "week": 11,
              "w": 11,
              "topic": "dsa_w11_bst",
              "topicId": "dsa_w11_bst",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build BST Core Operations",
              "prompt": "Implement `BST` (`insert`, `contains`, `min_value`, `inorder`, `__len__`) using `BSTNode(value, left=None, right=None)` (ignore duplicates).",
              "task": "Implement `BST` (`insert`, `contains`, `min_value`, `inorder`, `__len__`) using `BSTNode(value, left=None, right=None)` (ignore duplicates).",
              "skills": [
                "bst"
              ],
              "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def insert(self, value):\n        pass\n    def contains(self, value):\n        pass\n    def min_value(self):\n        pass\n    def inorder(self):\n        pass\n",
              "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def insert(self, value):\n        pass\n    def contains(self, value):\n        pass\n    def min_value(self):\n        pass\n    def inorder(self):\n        pass\n",
              "tests": [
                {
                  "name": "Insert, duplicate ignore, contains, min, inorder",
                  "expr": "(lambda t: ([t.insert(v) for v in [40, 20, 60, 10, 20]], [len(t), t.contains(60), t.contains(99), t.min_value(), t.inorder()])[-1])(BST())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Insert, duplicate ignore, contains, min, inorder",
                    "expr": "(lambda t: ([t.insert(v) for v in [40, 20, 60, 10, 20]], [len(t), t.contains(60), t.contains(99), t.min_value(), t.inorder()])[-1])(BST())"
                  }
                ]
              },
              "structureType": "bst"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w11-chk-v1-q1",
              "course_id": "dsa",
              "week": 11,
              "w": 11,
              "topic": "dsa_w11_bst",
              "topicId": "dsa_w11_bst",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Cost of Inserting Sorted Keys into Unbalanced BST",
              "q": "What is the total time complexity of inserting `n` already-sorted ascending keys `[1, 2, ..., n]` one by one into an unbalanced `BST`?",
              "prompt": "What is the total time complexity of inserting `n` already-sorted ascending keys `[1, 2, ..., n]` one by one into an unbalanced `BST`?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n)",
                "O(n log n)",
                "O(n^2)",
                "O(log n)"
              ],
              "skills": [
                "bst",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w11-chk-v1-q2",
              "course_id": "dsa",
              "week": 11,
              "w": 11,
              "topic": "dsa_w11_bst",
              "topicId": "dsa_w11_bst",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "2-Child BST Deletion Replacement",
              "q": "When deleting a BST node that has BOTH a left child and a right child, which node is used as its **in-order successor**?",
              "prompt": "When deleting a BST node that has BOTH a left child and a right child, which node is used as its **in-order successor**?",
              "code": "",
              "starter_code": "",
              "options": [
                "The immediate right child regardless of its left subtree",
                "The smallest (leftmost) node in the right subtree",
                "The smallest (leftmost) node in the entire tree",
                "The largest (rightmost) node in the right subtree"
              ],
              "skills": [
                "bst"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w11-chk-v1-c1",
              "course_id": "dsa",
              "week": 11,
              "w": 11,
              "topic": "dsa_w11_bst",
              "topicId": "dsa_w11_bst",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement is_valid_bst(root)",
              "prompt": "Implement `is_valid_bst(root) -> bool` checking strict global `(low, high)` BST bounds across all descendants (`None -> True`).",
              "task": "Implement `is_valid_bst(root) -> bool` checking strict global `(low, high)` BST bounds across all descendants (`None -> True`).",
              "skills": [
                "bst",
                "recursion"
              ],
              "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef is_valid_bst(root):\n    pass\n",
              "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef is_valid_bst(root):\n    pass\n",
              "tests": [
                {
                  "name": "Valid BST vs deep right-subtree violation",
                  "expr": "[is_valid_bst(BSTNode(10, BSTNode(5), BSTNode(15, BSTNode(12)))), is_valid_bst(BSTNode(10, BSTNode(5), BSTNode(15, BSTNode(9)))), is_valid_bst(None)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Valid BST vs deep right-subtree violation",
                    "expr": "[is_valid_bst(BSTNode(10, BSTNode(5), BSTNode(15, BSTNode(12)))), is_valid_bst(BSTNode(10, BSTNode(5), BSTNode(15, BSTNode(9)))), is_valid_bst(None)]"
                  }
                ]
              },
              "fn": "is_valid_bst"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w11-chk-v2-q1",
              "course_id": "dsa",
              "week": 11,
              "w": 11,
              "topic": "dsa_w11_bst",
              "topicId": "dsa_w11_bst",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Balanced BST Heights",
              "q": "Under the canonical convention (`None -> -1`, leaf `-> 0`), what are the heights of (a) an empty BST, (b) a 1-node BST, and (c) a perfectly balanced 7-node BST?",
              "prompt": "Under the canonical convention (`None -> -1`, leaf `-> 0`), what are the heights of (a) an empty BST, (b) a 1-node BST, and (c) a perfectly balanced 7-node BST?",
              "code": "",
              "starter_code": "",
              "options": [
                "(-1, 0, 2)",
                "(0, 1, 3)",
                "(-1, 1, 3)",
                "(0, 0, 2)"
              ],
              "skills": [
                "bst",
                "trees"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w11-chk-v2-q2",
              "course_id": "dsa",
              "week": 11,
              "w": 11,
              "topic": "dsa_w11_bst",
              "topicId": "dsa_w11_bst",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Midpoint Split for Sorted Input",
              "q": "Why does `bst_from_sorted(sorted_vals)` pick the middle index `mid = (lo + hi) // 2` as each subtree root?",
              "prompt": "Why does `bst_from_sorted(sorted_vals)` pick the middle index `mid = (lo + hi) // 2` as each subtree root?",
              "code": "",
              "starter_code": "",
              "options": [
                "Because Python dicts require midpoint keys",
                "Because splitting equally at every level keeps height O(log n) instead of creating an O(n) degenerate chain",
                "Because midpoint insertion eliminates the need for left pointers",
                "Because sorted inputs cannot be inserted without reversing them first"
              ],
              "skills": [
                "bst",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w11-chk-v2-c1",
              "course_id": "dsa",
              "week": 11,
              "w": 11,
              "topic": "dsa_w11_bst",
              "topicId": "dsa_w11_bst",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement bst_from_sorted(sorted_vals)",
              "prompt": "Implement `bst_from_sorted(sorted_vals) -> BST` returning a balanced `BST` using recursive midpoint insertion (empty list -> empty `BST`).",
              "task": "Implement `bst_from_sorted(sorted_vals) -> BST` returning a balanced `BST` using recursive midpoint insertion (empty list -> empty `BST`).",
              "skills": [
                "bst",
                "benchmark"
              ],
              "starter": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            self._size += 1\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.right\n            else:\n                return\n    def height(self):\n        def _h(n):\n            if n is None:\n                return -1\n            return 1 + max(_h(n.left), _h(n.right))\n        return _h(self.root)\n\ndef bst_from_sorted(sorted_vals):\n    pass\n",
              "starter_code": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\nclass BST:\n    def __init__(self):\n        self.root = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def insert(self, value):\n        if self.root is None:\n            self.root = BSTNode(value)\n            self._size += 1\n            return\n        cur = self.root\n        while True:\n            if value < cur.value:\n                if cur.left is None:\n                    cur.left = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.left\n            elif value > cur.value:\n                if cur.right is None:\n                    cur.right = BSTNode(value)\n                    self._size += 1\n                    return\n                cur = cur.right\n            else:\n                return\n    def height(self):\n        def _h(n):\n            if n is None:\n                return -1\n            return 1 + max(_h(n.left), _h(n.right))\n        return _h(self.root)\n\ndef bst_from_sorted(sorted_vals):\n    pass\n",
              "tests": [
                {
                  "name": "Balanced 7-key BST has height 2",
                  "expr": "(lambda t: [len(t), t.height()])(bst_from_sorted([10, 20, 30, 40, 50, 60, 70]))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Balanced 7-key BST has height 2",
                    "expr": "(lambda t: [len(t), t.height()])(bst_from_sorted([10, 20, 30, 40, 50, 60, 70]))"
                  }
                ]
              },
              "fn": "bst_from_sorted"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    },
    {
      "id": "dsa-w12-build-graph-bfs",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: Adjacency-List Graph & BFS",
      "prompt": "Model a factory sensor and relay network using an **adjacency-list `Graph`** (`self.adj = {}`).\n\nImplement:\n- `add_vertex(self, u)`: add `u` to `self.adj` with an empty list `[]` if not already present.\n- `add_edge(self, u, v, directed=False)`: ensure both `u` and `v` exist in `self.adj`; append `v` to `self.adj[u]` (avoiding duplicates), and if `not directed`, append `u` to `self.adj[v]`.\n- `neighbors(self, u) -> list`: return a copy `list(self.adj.get(u, []))`.\n- `bfs(self, start) -> list`: if `start not in self.adj`, return `[]`; traverse using `collections.deque([start])` and a `visited = {start}` set (**O(1) expected** membership, marked **ON ENQUEUE**!) for **O(V + E)** total time.\n\nClick **Watch My Object** to see your sensor network graph!",
      "task": "Model a factory sensor and relay network using an **adjacency-list `Graph`** (`self.adj = {}`).\n\nImplement:\n- `add_vertex(self, u)`: add `u` to `self.adj` with an empty list `[]` if not already present.\n- `add_edge(self, u, v, directed=False)`: ensure both `u` and `v` exist in `self.adj`; append `v` to `self.adj[u]` (avoiding duplicates), and if `not directed`, append `u` to `self.adj[v]`.\n- `neighbors(self, u) -> list`: return a copy `list(self.adj.get(u, []))`.\n- `bfs(self, start) -> list`: if `start not in self.adj`, return `[]`; traverse using `collections.deque([start])` and a `visited = {start}` set (**O(1) expected** membership, marked **ON ENQUEUE**!) for **O(V + E)** total time.\n\nClick **Watch My Object** to see your sensor network graph!",
      "skills": [
        "graphs",
        "stack_queue"
      ],
      "prerequisites": [],
      "review_prerequisites": [
        "cp1:dicts",
        "cp2:dict_pipeline"
      ],
      "starter": "from collections import deque\n\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n\n    def add_vertex(self, u):\n        pass\n\n    def add_edge(self, u, v, directed=False):\n        pass\n\n    def neighbors(self, u):\n        pass\n\n    def bfs(self, start):\n        # Use deque + visited set marked ON ENQUEUE (O(V + E)).\n        pass\n",
      "starter_code": "from collections import deque\n\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n\n    def add_vertex(self, u):\n        pass\n\n    def add_edge(self, u, v, directed=False):\n        pass\n\n    def neighbors(self, u):\n        pass\n\n    def bfs(self, start):\n        # Use deque + visited set marked ON ENQUEUE (O(V + E)).\n        pass\n",
      "tests": [
        {
          "name": "Undirected sensor network BFS wave order",
          "expr": "(lambda g: (g.add_edge('PLC', 'S1'), g.add_edge('PLC', 'S2'), g.add_edge('S1', 'S3'), g.add_edge('S2', 'S3'), g.add_edge('S3', 'S4'), [g.neighbors('PLC'), g.bfs('PLC'), g.bfs('MISSING')])[-1])(Graph())"
        },
        {
          "name": "Directed edge adds only one direction",
          "expr": "(lambda g: (g.add_edge('A', 'B', directed=True), [g.neighbors('A'), g.neighbors('B')])[-1])(Graph())"
        }
      ],
      "hints": [
        "Mark `visited.add(nbr)` immediately BEFORE `queue.append(nbr)` so a shared neighbor like `'S3'` is never enqueued twice.",
        "In `add_edge`, call `self.add_vertex(u)` and `self.add_vertex(v)` first so isolated targets still appear in `self.adj`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Undirected sensor network BFS wave order",
            "expr": "(lambda g: (g.add_edge('PLC', 'S1'), g.add_edge('PLC', 'S2'), g.add_edge('S1', 'S3'), g.add_edge('S2', 'S3'), g.add_edge('S3', 'S4'), [g.neighbors('PLC'), g.bfs('PLC'), g.bfs('MISSING')])[-1])(Graph())"
          },
          {
            "name": "Directed edge adds only one direction",
            "expr": "(lambda g: (g.add_edge('A', 'B', directed=True), [g.neighbors('A'), g.neighbors('B')])[-1])(Graph())"
          }
        ]
      },
      "structureType": "graph",
      "classContract": {
        "className": "Graph",
        "methods": [
          {
            "sig": "add_vertex(self, u)",
            "summary": "Ensure vertex u exists in self.adj."
          },
          {
            "sig": "add_edge(self, u, v, directed=False)",
            "summary": "Connect u -> v (and v -> u when undirected)."
          },
          {
            "sig": "neighbors(self, u) -> list",
            "summary": "Return neighbor list for vertex u."
          },
          {
            "sig": "bfs(self, start) -> list",
            "summary": "Breadth-first traversal in O(V + E) using deque and visited set marked on enqueue."
          }
        ],
        "invariants": [
          "self.adj maps every vertex to its neighbor list.",
          "Every reachable vertex is enqueued at most once during bfs()."
        ]
      },
      "watchDriver": "g = Graph()\ng.add_edge('PLC', 'S1')\ng.add_edge('PLC', 'S2')\ng.add_edge('S1', 'S3')\ng.add_edge('S2', 'S3')\ng.add_edge('S3', 'S4')\nvisited = g.bfs('PLC')\n",
      "watchVar": "g"
    },
    {
      "id": "dsa-w12-build-dfs-components",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: DFS & Connected Components on Sensor Networks",
      "prompt": "Extend `Graph` to explore deep branches and detect disconnected factory relay islands in **O(V + E)** time:\n- `dfs(self, start) -> list`: return `[]` if `start not in self.adj`; otherwise visit reachable nodes depth-first in `self.adj[u]` neighbor order using a `visited = set()` (`O(1)` expected lookups) so cycles never cause infinite loops.\n- `connected_components(self) -> list[list]`: iterate over all vertices in `self.adj`; whenever a vertex is unvisited, collect its full reachable component (via BFS or DFS) and append that list to the result.",
      "task": "Extend `Graph` to explore deep branches and detect disconnected factory relay islands in **O(V + E)** time:\n- `dfs(self, start) -> list`: return `[]` if `start not in self.adj`; otherwise visit reachable nodes depth-first in `self.adj[u]` neighbor order using a `visited = set()` (`O(1)` expected lookups) so cycles never cause infinite loops.\n- `connected_components(self) -> list[list]`: iterate over all vertices in `self.adj`; whenever a vertex is unvisited, collect its full reachable component (via BFS or DFS) and append that list to the result.",
      "skills": [
        "graphs"
      ],
      "prerequisites": [
        "dsa-w12-build-graph-bfs"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n\n    def bfs(self, start):\n        if start not in self.adj:\n            return []\n        visited = {start}\n        queue = deque([start])\n        out = []\n        while queue:\n            u = queue.popleft()\n            out.append(u)\n            for nbr in self.adj[u]:\n                if nbr not in visited:\n                    visited.add(nbr)\n                    queue.append(nbr)\n        return out\n\n    def dfs(self, start):\n        # TODO: depth-first traversal with visited set.\n        pass\n\n    def connected_components(self):\n        # TODO: return list of connected component lists across all vertices.\n        pass\n",
      "starter_code": "from collections import deque\n\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n\n    def bfs(self, start):\n        if start not in self.adj:\n            return []\n        visited = {start}\n        queue = deque([start])\n        out = []\n        while queue:\n            u = queue.popleft()\n            out.append(u)\n            for nbr in self.adj[u]:\n                if nbr not in visited:\n                    visited.add(nbr)\n                    queue.append(nbr)\n        return out\n\n    def dfs(self, start):\n        # TODO: depth-first traversal with visited set.\n        pass\n\n    def connected_components(self):\n        # TODO: return list of connected component lists across all vertices.\n        pass\n",
      "tests": [
        {
          "name": "DFS on cyclic graph + 3 connected components (incl. isolated vertex)",
          "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('B', 'C'), g.add_edge('C', 'A'), g.add_edge('D', 'E'), g.add_vertex('F'), [g.dfs('A'), len(g.connected_components()), [sorted(c) for c in g.connected_components()]])[-1])(Graph())"
        },
        {
          "name": "Empty graph has 0 components and [] DFS",
          "expr": "(lambda g: [g.dfs('A'), g.connected_components()])(Graph())"
        }
      ],
      "hints": [
        "For recursive `dfs`, mark `visited.add(u)` and `out.append(u)` on entry, then recurse on each `nbr in self.adj[u]` not yet in `visited`.",
        "In `connected_components`, maintain one outer `seen = set()` across all vertices in `self.adj` so each vertex is explored only once (O(V + E) total)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "DFS on cyclic graph + 3 connected components (incl. isolated vertex)",
            "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('B', 'C'), g.add_edge('C', 'A'), g.add_edge('D', 'E'), g.add_vertex('F'), [g.dfs('A'), len(g.connected_components()), [sorted(c) for c in g.connected_components()]])[-1])(Graph())"
          },
          {
            "name": "Empty graph has 0 components and [] DFS",
            "expr": "(lambda g: [g.dfs('A'), g.connected_components()])(Graph())"
          }
        ]
      },
      "structureType": "graph",
      "classContract": {
        "className": "Graph",
        "methods": [
          {
            "sig": "dfs(self, start) -> list",
            "summary": "Depth-first traversal safe on cycles (O(V + E))."
          },
          {
            "sig": "connected_components(self) -> list[list]",
            "summary": "Partition all vertices into connected components in O(V + E)."
          }
        ],
        "invariants": [
          "Cycles terminate cleanly via O(1) expected visited set.",
          "Isolated vertices appear as single-element components."
        ]
      },
      "watchDriver": "g = Graph()\ng.add_edge('A', 'B')\ng.add_edge('B', 'C')\ng.add_edge('D', 'E')\ng.add_vertex('F')\ncomps = g.connected_components()\n",
      "watchVar": "g"
    },
    {
      "id": "dsa-w12-trace-bfs-late-visited",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Late Visited Marking (Duplicate Queue Flooding)",
      "prompt": "Click **Trace My Code** to watch BFS run on a diamond factory sensor mesh (`A-B, A-C, B-C, B-D, C-D`).\n\nNotice the classic **`bfs_visited_late` bug**: the starter marks `visited.add(u)` ONLY AFTER `queue.popleft()` instead of **ON ENQUEUE**! As a result, `'C'` and `'D'` get enqueued multiple times (`total_enqueues > len(visited)`), flooding the queue on dense meshes.\n\nFix `bfs_with_enqueue_count(adj, start)` so it marks `visited.add(start)` before the loop and `visited.add(nbr)` immediately when enqueuing `nbr`, returning `(visit_order, total_enqueues)` where every reachable node is enqueued **exactly once**.",
      "task": "Click **Trace My Code** to watch BFS run on a diamond factory sensor mesh (`A-B, A-C, B-C, B-D, C-D`).\n\nNotice the classic **`bfs_visited_late` bug**: the starter marks `visited.add(u)` ONLY AFTER `queue.popleft()` instead of **ON ENQUEUE**! As a result, `'C'` and `'D'` get enqueued multiple times (`total_enqueues > len(visited)`), flooding the queue on dense meshes.\n\nFix `bfs_with_enqueue_count(adj, start)` so it marks `visited.add(start)` before the loop and `visited.add(nbr)` immediately when enqueuing `nbr`, returning `(visit_order, total_enqueues)` where every reachable node is enqueued **exactly once**.",
      "structureType": "graph",
      "starter": "from collections import deque\n\n\ndef bfs_with_enqueue_count(adj, start):\n    if start not in adj:\n        return [], 0\n    visited = set()\n    queue = deque([start])\n    enqueues = 1\n    out = []\n    while queue:\n        u = queue.popleft()\n        # BUG: marking visited on pop allows duplicate entries in queue!\n        if u in visited:\n            continue\n        visited.add(u)\n        out.append(u)\n        for nbr in adj[u]:\n            if nbr not in visited:\n                queue.append(nbr)\n                enqueues += 1\n    return out, enqueues\n",
      "starter_code": "from collections import deque\n\n\ndef bfs_with_enqueue_count(adj, start):\n    if start not in adj:\n        return [], 0\n    visited = set()\n    queue = deque([start])\n    enqueues = 1\n    out = []\n    while queue:\n        u = queue.popleft()\n        # BUG: marking visited on pop allows duplicate entries in queue!\n        if u in visited:\n            continue\n        visited.add(u)\n        out.append(u)\n        for nbr in adj[u]:\n            if nbr not in visited:\n                queue.append(nbr)\n                enqueues += 1\n    return out, enqueues\n",
      "driver": "adj = {\n    'A': ['B', 'C'],\n    'B': ['A', 'C', 'D'],\n    'C': ['A', 'B', 'D'],\n    'D': ['B', 'C'],\n}\nvisited = {'A'}\nqueue = ['A']\nout, enqueues = bfs_with_enqueue_count(adj, 'A')\nvisited = set(out)\nqueue = []\n",
      "watchDriver": "adj = {\n    'A': ['B', 'C'],\n    'B': ['A', 'C', 'D'],\n    'C': ['A', 'B', 'D'],\n    'D': ['B', 'C'],\n}\nvisited = {'A'}\nqueue = ['A']\nout, enqueues = bfs_with_enqueue_count(adj, 'A')\nvisited = set(out)\nqueue = []\n",
      "watchVar": "adj",
      "maxSteps": 30,
      "skills": [
        "graphs",
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w12-build-graph-bfs"
      ],
      "review_prerequisites": [],
      "tests": [
        {
          "name": "Diamond mesh enqueues each of 4 nodes exactly once",
          "expr": "bfs_with_enqueue_count({'A': ['B', 'C'], 'B': ['A', 'C', 'D'], 'C': ['A', 'B', 'D'], 'D': ['B', 'C']}, 'A')"
        },
        {
          "name": "Missing start node returns ([], 0)",
          "expr": "bfs_with_enqueue_count({'A': []}, 'Z')"
        }
      ],
      "hints": [
        "Initialize `visited = {start}` right when creating `queue = deque([start])`.",
        "Inside `for nbr in adj[u]:`, call `visited.add(nbr)` immediately alongside `queue.append(nbr)`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Diamond mesh enqueues each of 4 nodes exactly once",
            "expr": "bfs_with_enqueue_count({'A': ['B', 'C'], 'B': ['A', 'C', 'D'], 'C': ['A', 'B', 'D'], 'D': ['B', 'C']}, 'A')"
          },
          {
            "name": "Missing start node returns ([], 0)",
            "expr": "bfs_with_enqueue_count({'A': []}, 'Z')"
          }
        ]
      }
    },
    {
      "id": "dsa-w12-measure-adj-list-vs-matrix",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: Sparse Graph BFS — Adjacency List O(V+E) vs Matrix O(V^2)",
      "prompt": "Factory sensor networks are typically **sparse** (`E ≈ 2V` links for `V` nodes). The starter `count_reachable(adj_matrix, adj_list, start)` scans the entire `V`-column row of `adj_matrix` for every visited node — taking **O(V^2)** time!\n\n1. Click **Run & Measure** first to see the quadratic **O(V^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `count_reachable` to traverse `adj_list` with `collections.deque` and a `visited = set()` (`O(1)` expected membership, marked on enqueue) so it runs in **O(V + E)** — which scales **linearly O(V)** on sparse `E = 2V` graphs — under the op budget at `n = 160`.\n3. Select the Big-O growth class of your sparse adjacency-list BFS (with `n = V` and `E ≈ 2V`).",
      "task": "Factory sensor networks are typically **sparse** (`E ≈ 2V` links for `V` nodes). The starter `count_reachable(adj_matrix, adj_list, start)` scans the entire `V`-column row of `adj_matrix` for every visited node — taking **O(V^2)** time!\n\n1. Click **Run & Measure** first to see the quadratic **O(V^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `count_reachable` to traverse `adj_list` with `collections.deque` and a `visited = set()` (`O(1)` expected membership, marked on enqueue) so it runs in **O(V + E)** — which scales **linearly O(V)** on sparse `E = 2V` graphs — under the op budget at `n = 160`.\n3. Select the Big-O growth class of your sparse adjacency-list BFS (with `n = V` and `E ≈ 2V`).",
      "skills": [
        "graphs",
        "benchmark",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w12-build-graph-bfs"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\n\ndef count_reachable(adj_matrix, adj_list, start):\n    # Slow O(V^2) baseline: scans every column in adj_matrix for each node!\n    n_verts = len(adj_matrix)\n    visited = {start}\n    queue = deque([start])\n    while queue:\n        u = queue.popleft()\n        for v in range(n_verts):\n            if adj_matrix[u][v] == 1 and v not in visited:\n                visited.add(v)\n                queue.append(v)\n    return len(visited)\n",
      "starter_code": "from collections import deque\n\n\ndef count_reachable(adj_matrix, adj_list, start):\n    # Slow O(V^2) baseline: scans every column in adj_matrix for each node!\n    n_verts = len(adj_matrix)\n    visited = {start}\n    queue = deque([start])\n    while queue:\n        u = queue.popleft()\n        for v in range(n_verts):\n            if adj_matrix[u][v] == 1 and v not in visited:\n                visited.add(v)\n                queue.append(v)\n    return len(visited)\n",
      "readOnlyCode": false,
      "sizes": [
        20,
        40,
        80,
        160
      ],
      "driverTemplate": "adj_list = {i: [] for i in range(n)}\nadj_matrix = [[0] * n for _ in range(n)]\nfor i in range(n):\n    for step in (1, 2):\n        j = (i + step) % n\n        adj_list[i].append(j)\n        adj_matrix[i][j] = 1\n# --- measure ---\nreached = count_reachable(adj_matrix, adj_list, 0)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Counts reachable component size accurately",
          "expr": "count_reachable([[0,1,0,0],[1,0,1,0],[0,1,0,0],[0,0,0,0]], {0:[1],1:[0,2],2:[1],3:[]}, 0)"
        }
      ],
      "hints": [
        "Loop directly over `for v in adj_list[u]:` instead of `for v in range(len(adj_matrix)):`.",
        "On a sparse graph where each node has ~2 neighbors (`E = 2V`), `O(V + E) = O(3V) = O(V)` (linear in `n = V`)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Counts reachable component size accurately",
            "expr": "count_reachable([[0,1,0,0],[1,0,1,0],[0,1,0,0],[0,0,0,0]], {0:[1],1:[0,2],2:[1],3:[]}, 0)"
          }
        ]
      },
      "opBudget": {
        "n": 160,
        "maxOps": 16000,
        "label": "Sparse adjacency-list BFS O(V + E) budget at V=160"
      },
      "compareSeries": {
        "label": "Adjacency-matrix BFS O(V^2)",
        "code": "from collections import deque\ndef count_reachable(adj_matrix, adj_list, start):\n    n_verts = len(adj_matrix)\n    visited = {start}\n    queue = deque([start])\n    while queue:\n        u = queue.popleft()\n        for v in range(n_verts):\n            if adj_matrix[u][v] == 1 and v not in visited:\n                visited.add(v)\n                queue.append(v)\n    return len(visited)\n",
        "driverTemplate": "adj_list = {i: [] for i in range(n)}\nadj_matrix = [[0] * n for _ in range(n)]\nfor i in range(n):\n    for step in (1, 2):\n        j = (i + step) % n\n        adj_list[i].append(j)\n        adj_matrix[i][j] = 1\n# --- measure ---\nreached = count_reachable(adj_matrix, adj_list, 0)\n"
      }
    },
    {
      "id": "dsa-w12-prac-cycles-isolated",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Connectivity Check: Cycles & Isolated Sensor Nodes",
      "prompt": "A safety monitor must confirm that every sensor node in an undirected factory network `graph` (`graph.adj`) can reach every other node.\n\nImplement `is_fully_connected(graph) -> bool`:\n- If `graph.adj` has `0` or `1` vertex, return `True`.\n- Otherwise start BFS from one vertex and return `True` iff the number of visited vertices equals `len(graph.adj)` (must handle cycles and isolated vertices safely!).",
      "task": "A safety monitor must confirm that every sensor node in an undirected factory network `graph` (`graph.adj`) can reach every other node.\n\nImplement `is_fully_connected(graph) -> bool`:\n- If `graph.adj` has `0` or `1` vertex, return `True`.\n- Otherwise start BFS from one vertex and return `True` iff the number of visited vertices equals `len(graph.adj)` (must handle cycles and isolated vertices safely!).",
      "skills": [
        "graphs"
      ],
      "prerequisites": [
        "dsa-w12-build-dfs-components"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n\n\ndef is_fully_connected(graph):\n    # Return True iff all vertices in graph.adj form one connected component.\n    pass\n",
      "starter_code": "from collections import deque\n\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n\n\ndef is_fully_connected(graph):\n    # Return True iff all vertices in graph.adj form one connected component.\n    pass\n",
      "tests": [
        {
          "name": "Connected cycle returns True",
          "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('B', 'C'), g.add_edge('C', 'A'), is_fully_connected(g))[-1])(Graph())"
        },
        {
          "name": "Isolated node makes network disconnected (False)",
          "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_vertex('Z'), is_fully_connected(g))[-1])(Graph())"
        },
        {
          "name": "Empty and single-vertex graphs return True",
          "expr": "[is_fully_connected(Graph()), (lambda g: (g.add_vertex('A'), is_fully_connected(g))[-1])(Graph())]"
        }
      ],
      "hints": [
        "Grab one starting vertex via `start = next(iter(graph.adj))` after checking `if len(graph.adj) <= 1: return True`.",
        "Compare `len(visited) == len(graph.adj)` after running BFS with a `set` marked on enqueue."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Connected cycle returns True",
            "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('B', 'C'), g.add_edge('C', 'A'), is_fully_connected(g))[-1])(Graph())"
          },
          {
            "name": "Isolated node makes network disconnected (False)",
            "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_vertex('Z'), is_fully_connected(g))[-1])(Graph())"
          },
          {
            "name": "Empty and single-vertex graphs return True",
            "expr": "[is_fully_connected(Graph()), (lambda g: (g.add_vertex('A'), is_fully_connected(g))[-1])(Graph())]"
          }
        ]
      },
      "fn": "is_fully_connected"
    },
    {
      "id": "dsa-w12-prac-list-vs-matrix-concept",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Choose Representation: Adjacency List vs Matrix",
      "q": "A warehouse relay network has `V = 5,000` sensor nodes, and each node links to at most `4` neighbors (`E ≈ 10,000`). Why is an adjacency list strongly preferred over an adjacency matrix for storing and traversing this network?",
      "prompt": "A warehouse relay network has `V = 5,000` sensor nodes, and each node links to at most `4` neighbors (`E ≈ 10,000`). Why is an adjacency list strongly preferred over an adjacency matrix for storing and traversing this network?",
      "code": "",
      "starter_code": "",
      "options": [
        "An adjacency matrix cannot represent undirected edges",
        "An adjacency list uses O(V + E) memory and O(V + E) BFS time, whereas a matrix needs O(V^2) (25 million entries) and O(V^2) BFS time",
        "An adjacency list always checks whether an arbitrary edge (u, v) exists in O(1) worst-case",
        "BFS works only on adjacency lists and fails on adjacency matrices"
      ],
      "skills": [
        "graphs",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w12-measure-adj-list-vs-matrix"
      ],
      "review_prerequisites": [],
      "hints": [
        "Compare `V + 2E ≈ 25,000` entries against `V^2 = 25,000,000` entries.",
        "A matrix is convenient for dense graphs or O(1) direct edge lookup, while sparse graphs favor adjacency lists."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w12-prac-bfs-vs-dfs-order",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "predict",
      "activity_family": "quiz",
      "kind": "predict",
      "title": "Predict BFS Wave Order vs DFS Deep Order",
      "q": "On this small directed graph, neighbors are visited in listed order. What `(bfs('A'), dfs('A'))` pair is produced?",
      "prompt": "On this small directed graph, neighbors are visited in listed order. What `(bfs('A'), dfs('A'))` pair is produced?",
      "code": "adj = {\n    'A': ['B', 'C'],\n    'B': ['D', 'E'],\n    'C': [],\n    'D': [],\n    'E': [],\n}\n",
      "starter_code": "",
      "options": [
        "(['A', 'B', 'D', 'E', 'C'], ['A', 'B', 'C', 'D', 'E'])",
        "(['A', 'B', 'C', 'D', 'E'], ['A', 'B', 'C', 'D', 'E'])",
        "(['A', 'B', 'C', 'D', 'E'], ['A', 'B', 'D', 'E', 'C'])",
        "(['A', 'C', 'B', 'E', 'D'], ['A', 'B', 'D', 'E', 'C'])"
      ],
      "skills": [
        "graphs",
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w12-build-graph-bfs"
      ],
      "review_prerequisites": [],
      "hints": [
        "BFS finishes all distance-1 neighbors (`B`, `C`) before visiting distance-2 nodes (`D`, `E`).",
        "DFS follows `A -> B -> D`, backtracks to `E`, and only then visits `C`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w12-chal-beat-visited-list",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: O(V + E) Reachability (Set + Deque vs List + pop(0))",
      "prompt": "The starter `bfs_visit_order(adj, start)` uses a Python `list` for both `queue` (`queue.pop(0)`) and `visited` (`nbr not in visited`), turning sparse-graph BFS into **O(V^2)**!\n\n1. Click **Run & Measure** first to see the quadratic **O(V^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `bfs_visit_order` using `collections.deque` (`O(1)` `popleft()`) and a `visited = {start}` `set` (`O(1)` expected lookup, marked on enqueue) so it achieves **O(V + E)** (**O(V)** linear on sparse `E = 2V` graphs) under the op budget at `n = 240`.\n3. Select the Big-O growth class of your fast implementation (with `n = V`, `E ≈ 2V`).",
      "task": "The starter `bfs_visit_order(adj, start)` uses a Python `list` for both `queue` (`queue.pop(0)`) and `visited` (`nbr not in visited`), turning sparse-graph BFS into **O(V^2)**!\n\n1. Click **Run & Measure** first to see the quadratic **O(V^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `bfs_visit_order` using `collections.deque` (`O(1)` `popleft()`) and a `visited = {start}` `set` (`O(1)` expected lookup, marked on enqueue) so it achieves **O(V + E)** (**O(V)** linear on sparse `E = 2V` graphs) under the op budget at `n = 240`.\n3. Select the Big-O growth class of your fast implementation (with `n = V`, `E ≈ 2V`).",
      "skills": [
        "graphs",
        "hashing",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w12-measure-adj-list-vs-matrix"
      ],
      "review_prerequisites": [],
      "starter": "def bfs_visit_order(adj, start):\n    # Slow O(V^2) baseline: list.pop(0) + linear `in visited` list scans!\n    if start not in adj:\n        return []\n    visited = [start]\n    queue = [start]\n    out = []\n    while queue:\n        u = queue.pop(0)\n        out.append(u)\n        for nbr in adj[u]:\n            if nbr not in visited:\n                visited.append(nbr)\n                queue.append(nbr)\n    return out\n",
      "starter_code": "def bfs_visit_order(adj, start):\n    # Slow O(V^2) baseline: list.pop(0) + linear `in visited` list scans!\n    if start not in adj:\n        return []\n    visited = [start]\n    queue = [start]\n    out = []\n    while queue:\n        u = queue.pop(0)\n        out.append(u)\n        for nbr in adj[u]:\n            if nbr not in visited:\n                visited.append(nbr)\n                queue.append(nbr)\n    return out\n",
      "readOnlyCode": false,
      "sizes": [
        30,
        60,
        120,
        240
      ],
      "driverTemplate": "adj = {i: [(i + 1) % n, (i + 2) % n] for i in range(n)}\n# --- measure ---\nseq = bfs_visit_order(adj, 0)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Preserves exact BFS order on small relay ring",
          "expr": "bfs_visit_order({0: [1, 2], 1: [2, 3], 2: [3], 3: []}, 0)"
        }
      ],
      "hints": [
        "Import `from collections import deque`, set `visited = {start}`, and pop with `queue.popleft()`.",
        "Keep `out = []` as a plain list for preserving visit order while using `visited` (`set`) for O(1) expected membership checks."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Preserves exact BFS order on small relay ring",
            "expr": "bfs_visit_order({0: [1, 2], 1: [2, 3], 2: [3], 3: []}, 0)"
          }
        ]
      },
      "opBudget": {
        "n": 240,
        "maxOps": 28000,
        "label": "O(V + E) deque + set BFS budget at V=240"
      },
      "compareSeries": {
        "label": "list.pop(0) + list visited O(V^2)",
        "code": "def bfs_visit_order(adj, start):\n    if start not in adj:\n        return []\n    visited = [start]\n    queue = [start]\n    out = []\n    while queue:\n        u = queue.pop(0)\n        out.append(u)\n        for nbr in adj[u]:\n            if nbr not in visited:\n                visited.append(nbr)\n                queue.append(nbr)\n    return out\n",
        "driverTemplate": "adj = {i: [(i + 1) % n, (i + 2) % n] for i in range(n)}\n# --- measure ---\nseq = bfs_visit_order(adj, 0)\n"
      }
    },
    {
      "id": "dsa-w12-chal-shortest-hops",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Unweighted Relay Hop-Distance Map",
      "prompt": "Compute the minimum number of relay hops from a controller node `start` to every reachable node in an unweighted `Graph`.\n\nImplement `shortest_hops(graph, start) -> dict`:\n- If `start not in graph.adj`, return `{}`.\n- Initialize `dist = {start: 0}` (a dict gives `O(1)` expected visited checks AND stores hop distances!) and `queue = deque([start])`.\n- For each unvisited neighbor `nbr`, set `dist[nbr] = dist[u] + 1` on enqueue. Unreachable vertices should NOT appear in `dist`.",
      "task": "Compute the minimum number of relay hops from a controller node `start` to every reachable node in an unweighted `Graph`.\n\nImplement `shortest_hops(graph, start) -> dict`:\n- If `start not in graph.adj`, return `{}`.\n- Initialize `dist = {start: 0}` (a dict gives `O(1)` expected visited checks AND stores hop distances!) and `queue = deque([start])`.\n- For each unvisited neighbor `nbr`, set `dist[nbr] = dist[u] + 1` on enqueue. Unreachable vertices should NOT appear in `dist`.",
      "skills": [
        "graphs",
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w12-build-graph-bfs"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n\n\ndef shortest_hops(graph, start):\n    # Return {vertex: min_hops} for all vertices reachable from start.\n    pass\n",
      "starter_code": "from collections import deque\n\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n\n\ndef shortest_hops(graph, start):\n    # Return {vertex: min_hops} for all vertices reachable from start.\n    pass\n",
      "tests": [
        {
          "name": "Computes min hops and omits isolated node",
          "expr": "(lambda g: (g.add_edge('PLC', 'R1'), g.add_edge('R1', 'R2'), g.add_edge('PLC', 'R3'), g.add_edge('R3', 'R2'), g.add_edge('R2', 'S9'), g.add_vertex('OFFLINE'), shortest_hops(g, 'PLC'))[-1])(Graph())"
        },
        {
          "name": "Missing start returns {}",
          "expr": "shortest_hops(Graph(), 'PLC')"
        }
      ],
      "hints": [
        "Checking `if nbr not in dist:` replaces a separate `visited` set and prevents overwriting a shorter distance.",
        "Because BFS visits vertices in non-decreasing hop order, the first time `nbr` is enqueued is guaranteed to be its shortest hop count."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Computes min hops and omits isolated node",
            "expr": "(lambda g: (g.add_edge('PLC', 'R1'), g.add_edge('R1', 'R2'), g.add_edge('PLC', 'R3'), g.add_edge('R3', 'R2'), g.add_edge('R2', 'S9'), g.add_vertex('OFFLINE'), shortest_hops(g, 'PLC'))[-1])(Graph())"
          },
          {
            "name": "Missing start returns {}",
            "expr": "shortest_hops(Graph(), 'PLC')"
          }
        ]
      },
      "fn": "shortest_hops"
    },
    {
      "id": "dsa-w12-chk",
      "course_id": "dsa",
      "week": 12,
      "w": 12,
      "topic": "dsa_w12_graphs",
      "topicId": "dsa_w12_graphs",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 12 Checkpoint · Graphs, BFS & DFS",
      "prompt": "Complete Week 12 Checkpoint. Each variant pairs graph representation/complexity checks with a graph traversal task graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "graphs",
        "stack_queue"
      ],
      "prerequisites": [],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w12-chk-v0-q1",
              "course_id": "dsa",
              "week": 12,
              "w": 12,
              "topic": "dsa_w12_graphs",
              "topicId": "dsa_w12_graphs",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Adjacency-List BFS Time Complexity",
              "q": "What is the time complexity of BFS on an adjacency-list graph with `V` vertices and `E` edges using `collections.deque` and a `set` for `visited`?",
              "prompt": "What is the time complexity of BFS on an adjacency-list graph with `V` vertices and `E` edges using `collections.deque` and a `set` for `visited`?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(V^2)",
                "O(V + E) expected",
                "O(V * E)",
                "O(log V)"
              ],
              "skills": [
                "graphs",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w12-chk-v0-q2",
              "course_id": "dsa",
              "week": 12,
              "w": 12,
              "topic": "dsa_w12_graphs",
              "topicId": "dsa_w12_graphs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Why Mark Visited on Enqueue",
              "q": "What bug occurs if BFS marks a vertex visited only AFTER popping it from the queue instead of when enqueuing it?",
              "prompt": "What bug occurs if BFS marks a vertex visited only AFTER popping it from the queue instead of when enqueuing it?",
              "code": "",
              "starter_code": "",
              "options": [
                "The same vertex can be enqueued multiple times by different neighbors, flooding the queue",
                "BFS turns into binary search",
                "Python raises a KeyError on undirected edges",
                "Isolated vertices are visited twice"
              ],
              "skills": [
                "graphs",
                "stack_queue"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w12-chk-v0-c1",
              "course_id": "dsa",
              "week": 12,
              "w": 12,
              "topic": "dsa_w12_graphs",
              "topicId": "dsa_w12_graphs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Implement Graph.bfs(start)",
              "prompt": "Implement `Graph.bfs(self, start) -> list` using `collections.deque` and a `visited` set marked on enqueue (`[]` if `start` not in `self.adj`).",
              "task": "Implement `Graph.bfs(self, start) -> list` using `collections.deque` and a `visited` set marked on enqueue (`[]` if `start` not in `self.adj`).",
              "skills": [
                "graphs",
                "stack_queue"
              ],
              "starter": "from collections import deque\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n    def bfs(self, start):\n        pass\n",
              "starter_code": "from collections import deque\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n    def bfs(self, start):\n        pass\n",
              "tests": [
                {
                  "name": "BFS order on cyclic graph and missing start",
                  "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('A', 'C'), g.add_edge('B', 'D'), g.add_edge('C', 'D'), [g.bfs('A'), g.bfs('Z')])[-1])(Graph())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "BFS order on cyclic graph and missing start",
                    "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('A', 'C'), g.add_edge('B', 'D'), g.add_edge('C', 'D'), [g.bfs('A'), g.bfs('Z')])[-1])(Graph())"
                  }
                ]
              },
              "structureType": "graph"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w12-chk-v1-q1",
              "course_id": "dsa",
              "week": 12,
              "w": 12,
              "topic": "dsa_w12_graphs",
              "topicId": "dsa_w12_graphs",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Adjacency Matrix vs List Memory",
              "q": "What are the space complexities of an adjacency matrix vs an adjacency list for a graph with `V` vertices and `E` edges?",
              "prompt": "What are the space complexities of an adjacency matrix vs an adjacency list for a graph with `V` vertices and `E` edges?",
              "code": "",
              "starter_code": "",
              "options": [
                "Matrix: O(V + E); List: O(V^2)",
                "Matrix: O(V^2); List: O(V + E)",
                "Both are O(V + E)",
                "Matrix: O(E); List: O(V)"
              ],
              "skills": [
                "graphs",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w12-chk-v1-q2",
              "course_id": "dsa",
              "week": 12,
              "w": 12,
              "topic": "dsa_w12_graphs",
              "topicId": "dsa_w12_graphs",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Count Connected Components",
              "q": "An undirected sensor graph has 6 vertices `{A, B, C, D, E, F}` and 3 edges: `(A, B)`, `(B, C)`, and `(D, E)`. How many connected components does it have?",
              "prompt": "An undirected sensor graph has 6 vertices `{A, B, C, D, E, F}` and 3 edges: `(A, B)`, `(B, C)`, and `(D, E)`. How many connected components does it have?",
              "code": "# Vertices: A, B, C, D, E, F\n# Edges: (A, B), (B, C), (D, E)\n",
              "starter_code": "",
              "options": [
                "1",
                "2",
                "3",
                "4"
              ],
              "skills": [
                "graphs"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w12-chk-v1-c1",
              "course_id": "dsa",
              "week": 12,
              "w": 12,
              "topic": "dsa_w12_graphs",
              "topicId": "dsa_w12_graphs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Implement Graph.connected_components()",
              "prompt": "Implement `Graph.connected_components(self) -> list[list]` returning one list of vertices per connected component.",
              "task": "Implement `Graph.connected_components(self) -> list[list]` returning one list of vertices per connected component.",
              "skills": [
                "graphs"
              ],
              "starter": "from collections import deque\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n    def connected_components(self):\n        pass\n",
              "starter_code": "from collections import deque\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n    def connected_components(self):\n        pass\n",
              "tests": [
                {
                  "name": "Finds 3 components including isolated F",
                  "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('B', 'C'), g.add_edge('D', 'E'), g.add_vertex('F'), sorted([sorted(c) for c in g.connected_components()]))[-1])(Graph())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Finds 3 components including isolated F",
                    "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('B', 'C'), g.add_edge('D', 'E'), g.add_vertex('F'), sorted([sorted(c) for c in g.connected_components()]))[-1])(Graph())"
                  }
                ]
              },
              "structureType": "graph"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w12-chk-v2-q1",
              "course_id": "dsa",
              "week": 12,
              "w": 12,
              "topic": "dsa_w12_graphs",
              "topicId": "dsa_w12_graphs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Visited Set vs Visited List in Graph Search",
              "q": "Why should `visited` in BFS/DFS be a Python `set` instead of a `list`?",
              "prompt": "Why should `visited` in BFS/DFS be a Python `set` instead of a `list`?",
              "code": "",
              "starter_code": "",
              "options": [
                "Because sets keep vertices in alphabetical order",
                "Because `v in visited` is O(1) expected on a set, keeping BFS O(V + E), whereas scanning a list is O(V) per edge check and degrades toward O(V^2)",
                "Because Python lists cannot hold string vertex names",
                "Because sets automatically detect shortest weighted paths"
              ],
              "skills": [
                "graphs",
                "hashing",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w12-chk-v2-q2",
              "course_id": "dsa",
              "week": 12,
              "w": 12,
              "topic": "dsa_w12_graphs",
              "topicId": "dsa_w12_graphs",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "BFS Frontier vs DFS Frontier",
              "q": "Which frontier data structures drive BFS and DFS?",
              "prompt": "Which frontier data structures drive BFS and DFS?",
              "code": "",
              "starter_code": "",
              "options": [
                "BFS uses a LIFO stack; DFS uses a FIFO deque",
                "BFS uses a FIFO queue (deque); DFS uses a LIFO stack (or recursion call stack)",
                "Both use a min-heap priority queue",
                "Both use binary search on a sorted list"
              ],
              "skills": [
                "graphs",
                "stack_queue"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w12-chk-v2-c1",
              "course_id": "dsa",
              "week": 12,
              "w": 12,
              "topic": "dsa_w12_graphs",
              "topicId": "dsa_w12_graphs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement has_path(graph, start, goal)",
              "prompt": "Implement `has_path(graph, start, goal) -> bool` returning `True` if `goal` is reachable from `start` in `graph` (`graph.adj`), handling cycles and missing vertices cleanly.",
              "task": "Implement `has_path(graph, start, goal) -> bool` returning `True` if `goal` is reachable from `start` in `graph` (`graph.adj`), handling cycles and missing vertices cleanly.",
              "skills": [
                "graphs"
              ],
              "starter": "from collections import deque\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n\ndef has_path(graph, start, goal):\n    pass\n",
              "starter_code": "from collections import deque\n\nclass Graph:\n    def __init__(self):\n        self.adj = {}\n    def add_vertex(self, u):\n        if u not in self.adj:\n            self.adj[u] = []\n    def add_edge(self, u, v, directed=False):\n        self.add_vertex(u)\n        self.add_vertex(v)\n        if v not in self.adj[u]:\n            self.adj[u].append(v)\n        if not directed and u not in self.adj[v]:\n            self.adj[v].append(u)\n\ndef has_path(graph, start, goal):\n    pass\n",
              "tests": [
                {
                  "name": "Reachable vs unreachable across disconnected components",
                  "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('B', 'C'), g.add_edge('C', 'A'), g.add_vertex('Z'), [has_path(g, 'A', 'C'), has_path(g, 'A', 'Z'), has_path(g, 'X', 'A')])[-1])(Graph())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Reachable vs unreachable across disconnected components",
                    "expr": "(lambda g: (g.add_edge('A', 'B'), g.add_edge('B', 'C'), g.add_edge('C', 'A'), g.add_vertex('Z'), [has_path(g, 'A', 'C'), has_path(g, 'A', 'Z'), has_path(g, 'X', 'A')])[-1])(Graph())"
                  }
                ]
              },
              "fn": "has_path"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    },
    {
      "id": "dsa-w13-build-robot-grid",
      "course_id": "dsa",
      "week": 13,
      "w": 13,
      "topic": "dsa_w13_grid_bfs",
      "topicId": "dsa_w13_grid_bfs",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: RobotGrid Bounds & 4-Neighbor List",
      "prompt": "A mobile robot navigates a 2D warehouse occupancy grid (`0` = free floor cell, `1` = obstacle wall) where each cell connects to up to 4 orthogonal neighbors (Up, Down, Left, Right).\n\nImplement `RobotGrid(grid)`:\n- Store `self.grid = grid`, `self.rows = len(grid)`, and `self.cols = len(grid[0]) if grid else 0`.\n- `in_bounds(self, r, c) -> bool`: return `True` iff `0 <= r < self.rows and 0 <= c < self.cols`.\n- `is_free(self, r, c) -> bool`: return `True` iff `(r, c)` is in bounds AND `self.grid[r][c] == 0`.\n- `free_neighbors(self, r, c) -> list`: return a **plain Python `list`** of free `(nr, nc)` tuples checking directions `[(-1, 0), (1, 0), (0, -1), (0, 1)]` in order (no `yield` needed!).",
      "task": "A mobile robot navigates a 2D warehouse occupancy grid (`0` = free floor cell, `1` = obstacle wall) where each cell connects to up to 4 orthogonal neighbors (Up, Down, Left, Right).\n\nImplement `RobotGrid(grid)`:\n- Store `self.grid = grid`, `self.rows = len(grid)`, and `self.cols = len(grid[0]) if grid else 0`.\n- `in_bounds(self, r, c) -> bool`: return `True` iff `0 <= r < self.rows and 0 <= c < self.cols`.\n- `is_free(self, r, c) -> bool`: return `True` iff `(r, c)` is in bounds AND `self.grid[r][c] == 0`.\n- `free_neighbors(self, r, c) -> list`: return a **plain Python `list`** of free `(nr, nc)` tuples checking directions `[(-1, 0), (1, 0), (0, -1), (0, 1)]` in order (no `yield` needed!).",
      "skills": [
        "grid_bfs",
        "graphs"
      ],
      "prerequisites": [],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "starter": "class RobotGrid:\n    def __init__(self, grid):\n        self.grid = grid\n        self.rows = len(grid)\n        self.cols = len(grid[0]) if grid else 0\n\n    def in_bounds(self, r, c):\n        pass\n\n    def is_free(self, r, c):\n        pass\n\n    def free_neighbors(self, r, c):\n        # Return a plain list of free 4-neighbors in Up, Down, Left, Right order.\n        pass\n",
      "starter_code": "class RobotGrid:\n    def __init__(self, grid):\n        self.grid = grid\n        self.rows = len(grid)\n        self.cols = len(grid[0]) if grid else 0\n\n    def in_bounds(self, r, c):\n        pass\n\n    def is_free(self, r, c):\n        pass\n\n    def free_neighbors(self, r, c):\n        # Return a plain list of free 4-neighbors in Up, Down, Left, Right order.\n        pass\n",
      "tests": [
        {
          "name": "Bounds, obstacle check, and 4-neighbor list on 3x3 grid",
          "expr": "(lambda rg: [rg.in_bounds(0, 0), rg.in_bounds(-1, 0), rg.is_free(0, 1), rg.is_free(1, 0), rg.free_neighbors(0, 0), rg.free_neighbors(1, 1)])(RobotGrid([[0, 1, 0], [0, 0, 0], [1, 0, 0]]))"
        },
        {
          "name": "Empty grid bounds returns False cleanly",
          "expr": "(lambda rg: [rg.in_bounds(0, 0), rg.is_free(0, 0), rg.free_neighbors(0, 0)])(RobotGrid([]))"
        }
      ],
      "hints": [
        "Build `result = []`, loop `for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:`, and append `(r + dr, c + dc)` whenever `self.is_free(r + dr, c + dc)`.",
        "Check `self.in_bounds(r, c)` BEFORE indexing `self.grid[r][c]` so negative indices never wrap around in Python!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Bounds, obstacle check, and 4-neighbor list on 3x3 grid",
            "expr": "(lambda rg: [rg.in_bounds(0, 0), rg.in_bounds(-1, 0), rg.is_free(0, 1), rg.is_free(1, 0), rg.free_neighbors(0, 0), rg.free_neighbors(1, 1)])(RobotGrid([[0, 1, 0], [0, 0, 0], [1, 0, 0]]))"
          },
          {
            "name": "Empty grid bounds returns False cleanly",
            "expr": "(lambda rg: [rg.in_bounds(0, 0), rg.is_free(0, 0), rg.free_neighbors(0, 0)])(RobotGrid([]))"
          }
        ]
      },
      "structureType": "graph",
      "classContract": {
        "className": "RobotGrid",
        "methods": [
          {
            "sig": "in_bounds(self, r, c) -> bool",
            "summary": "Verify 0 <= r < rows and 0 <= c < cols."
          },
          {
            "sig": "is_free(self, r, c) -> bool",
            "summary": "Verify cell is in bounds and equals 0 (free)."
          },
          {
            "sig": "free_neighbors(self, r, c) -> list",
            "summary": "Return plain list of free 4-neighbor (nr, nc) coordinates."
          }
        ],
        "invariants": [
          "0 represents free space and 1 represents an obstacle.",
          "free_neighbors returns a plain list (never a generator) with zero out-of-bounds or blocked cells."
        ]
      },
      "watchDriver": "rg = RobotGrid([[0, 1, 0], [0, 0, 0], [1, 0, 0]])\ngrid_graph = {}\nfor r in range(rg.rows):\n    for c in range(rg.cols):\n        if rg.is_free(r, c):\n            grid_graph[f'{r},{c}'] = [f'{nr},{nc}' for nr, nc in rg.free_neighbors(r, c)]\n",
      "watchVar": "grid_graph"
    },
    {
      "id": "dsa-w13-build-shortest-path",
      "course_id": "dsa",
      "week": 13,
      "w": 13,
      "topic": "dsa_w13_grid_bfs",
      "topicId": "dsa_w13_grid_bfs",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: Unweighted Grid BFS shortest_path & Reconstruction",
      "prompt": "Implement unweighted 4-neighbor shortest-path planning on `RobotGrid` (every step costs 1 move; weighted terrain costs such as Dijkstra and A* are covered in Year 3 Algorithm Analysis).\n\nImplement:\n- `RobotGrid.shortest_path(self, start, goal) -> list | None`:\n  - Return `None` if `start` or `goal` is out of bounds or blocked (`not self.is_free(...)`).\n  - Return `[start]` if `start == goal`.\n  - Run BFS with `collections.deque([start])` and `parent = {start: None}` (marking cells visited **ON ENQUEUE** in `O(1)` expected).\n  - When `goal` is reached, reconstruct `[start, ..., goal]` by walking `parent` backward and reversing; return `None` if unreachable.\n- Standalone wrapper `shortest_grid_path(grid, start, goal) -> list | None` calling `RobotGrid(grid).shortest_path(start, goal)`.",
      "task": "Implement unweighted 4-neighbor shortest-path planning on `RobotGrid` (every step costs 1 move; weighted terrain costs such as Dijkstra and A* are covered in Year 3 Algorithm Analysis).\n\nImplement:\n- `RobotGrid.shortest_path(self, start, goal) -> list | None`:\n  - Return `None` if `start` or `goal` is out of bounds or blocked (`not self.is_free(...)`).\n  - Return `[start]` if `start == goal`.\n  - Run BFS with `collections.deque([start])` and `parent = {start: None}` (marking cells visited **ON ENQUEUE** in `O(1)` expected).\n  - When `goal` is reached, reconstruct `[start, ..., goal]` by walking `parent` backward and reversing; return `None` if unreachable.\n- Standalone wrapper `shortest_grid_path(grid, start, goal) -> list | None` calling `RobotGrid(grid).shortest_path(start, goal)`.",
      "skills": [
        "grid_bfs",
        "graphs",
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w13-build-robot-grid"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\n\nclass RobotGrid:\n    def __init__(self, grid):\n        self.grid = grid\n        self.rows = len(grid)\n        self.cols = len(grid[0]) if grid else 0\n\n    def in_bounds(self, r, c):\n        return 0 <= r < self.rows and 0 <= c < self.cols\n\n    def is_free(self, r, c):\n        return self.in_bounds(r, c) and self.grid[r][c] == 0\n\n    def free_neighbors(self, r, c):\n        out = []\n        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n            nr, nc = r + dr, c + dc\n            if self.is_free(nr, nc):\n                out.append((nr, nc))\n        return out\n\n    def shortest_path(self, start, goal):\n        # TODO: 4-neighbor unweighted BFS with parent dict reconstruction.\n        pass\n\n\ndef shortest_grid_path(grid, start, goal):\n    return RobotGrid(grid).shortest_path(start, goal)\n",
      "starter_code": "from collections import deque\n\n\nclass RobotGrid:\n    def __init__(self, grid):\n        self.grid = grid\n        self.rows = len(grid)\n        self.cols = len(grid[0]) if grid else 0\n\n    def in_bounds(self, r, c):\n        return 0 <= r < self.rows and 0 <= c < self.cols\n\n    def is_free(self, r, c):\n        return self.in_bounds(r, c) and self.grid[r][c] == 0\n\n    def free_neighbors(self, r, c):\n        out = []\n        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n            nr, nc = r + dr, c + dc\n            if self.is_free(nr, nc):\n                out.append((nr, nc))\n        return out\n\n    def shortest_path(self, start, goal):\n        # TODO: 4-neighbor unweighted BFS with parent dict reconstruction.\n        pass\n\n\ndef shortest_grid_path(grid, start, goal):\n    return RobotGrid(grid).shortest_path(start, goal)\n",
      "tests": [
        {
          "name": "Navigates around U-wall in minimum moves",
          "expr": "len(shortest_grid_path([[0, 1, 0], [0, 1, 0], [0, 0, 0]], (0, 0), (0, 2)))"
        },
        {
          "name": "Start == goal returns [start]; blocked wall returns None",
          "expr": "[shortest_grid_path([[0, 1], [1, 0]], (0, 0), (0, 0)), shortest_grid_path([[0, 1], [1, 0]], (0, 0), (1, 1))]"
        }
      ],
      "hints": [
        "Use `parent = {start: None}` as BOTH your visited check (`if nxt not in parent:`) and your path back-pointer map (`parent[nxt] = cur`).",
        "Reconstruct the path with `cur = goal`, `while cur is not None: path.append(cur); cur = parent[cur]`, then `path.reverse()`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Navigates around U-wall in minimum moves",
            "expr": "len(shortest_grid_path([[0, 1, 0], [0, 1, 0], [0, 0, 0]], (0, 0), (0, 2)))"
          },
          {
            "name": "Start == goal returns [start]; blocked wall returns None",
            "expr": "[shortest_grid_path([[0, 1], [1, 0]], (0, 0), (0, 0)), shortest_grid_path([[0, 1], [1, 0]], (0, 0), (1, 1))]"
          }
        ]
      },
      "structureType": "graph",
      "classContract": {
        "className": "RobotGrid",
        "methods": [
          {
            "sig": "shortest_path(self, start, goal) -> list | None",
            "summary": "Find minimum-move unweighted path using 4-neighbor BFS and parent reconstruction."
          },
          {
            "sig": "shortest_grid_path(grid, start, goal) -> list | None",
            "summary": "Convenience wrapper over RobotGrid.shortest_path."
          }
        ],
        "invariants": [
          "Each visited cell is enqueued at most once: O(R * C) time.",
          "Returned path begins at start, ends at goal, and steps only between adjacent free cells."
        ]
      },
      "watchDriver": "rg = RobotGrid([[0, 1, 0], [0, 1, 0], [0, 0, 0]])\npath = rg.shortest_path((0, 0), (0, 2))\ngrid_graph = {}\nfor r in range(rg.rows):\n    for c in range(rg.cols):\n        if rg.is_free(r, c):\n            grid_graph[f'{r},{c}'] = [f'{nr},{nc}' for nr, nc in rg.free_neighbors(r, c)]\nvisited = [f'{r},{c}' for r, c in (path or [])]\n",
      "watchVar": "grid_graph"
    },
    {
      "id": "dsa-w13-trace-grid-wave",
      "course_id": "dsa",
      "week": 13,
      "w": 13,
      "topic": "dsa_w13_grid_bfs",
      "topicId": "dsa_w13_grid_bfs",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: BFS Wave Expansion & Unweighted Shortest-Path Guarantee",
      "q": "Step through Trace It to watch BFS expand wave by wave across the free cells of a 3×3 occupancy grid with an obstacle wall at `(0, 1)` and `(1, 1)`, going from `(0, 0)` to `(0, 2)`.\n\nHow many **moves** (edges) are in the shortest path from `(0, 0)` to `(0, 2)`, and when does BFS guarantee an optimal route?",
      "prompt": "Step through Trace It to watch BFS expand wave by wave across the free cells of a 3×3 occupancy grid with an obstacle wall at `(0, 1)` and `(1, 1)`, going from `(0, 0)` to `(0, 2)`.\n\nHow many **moves** (edges) are in the shortest path from `(0, 0)` to `(0, 2)`, and when does BFS guarantee an optimal route?",
      "code": "from collections import deque\n\n\ndef grid_adj(grid):\n    rows, cols = len(grid), len(grid[0])\n    adj = {}\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == 0:\n                nbrs = []\n                for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n                    nr, nc = r + dr, c + dc\n                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:\n                        nbrs.append(f'{nr},{nc}')\n                adj[f'{r},{c}'] = nbrs\n    return adj\n",
      "starter_code": "",
      "options": [
        "2 moves; BFS always finds the cheapest route even on uneven weighted terrain",
        "6 moves; BFS guarantees the fewest moves only when every step has equal (unweighted) cost — weighted terrain costs use Dijkstra/A* in Year 3 AA",
        "7 moves; DFS always finds the shortest grid path faster than BFS",
        "4 moves; BFS automatically cuts diagonally across obstacles"
      ],
      "skills": [
        "grid_bfs",
        "graphs"
      ],
      "prerequisites": [
        "dsa-w13-build-shortest-path"
      ],
      "review_prerequisites": [],
      "hints": [
        "Trace the path around the wall: `(0,0) -> (1,0) -> (2,0) -> (2,1) -> (2,2) -> (1,2) -> (0,2)` — count the arrows (moves), not the 7 cells!",
        "Because BFS visits distance-`d` cells before distance-`(d+1)` cells, it guarantees fewest moves on unweighted grids; weighted costs belong to Year 3 AA."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "graph",
      "driver": "grid = [[0, 1, 0], [0, 1, 0], [0, 0, 0]]\ngrid_graph = grid_adj(grid)\nvisited = {'0,0'}\nqueue = deque(['0,0'])\nwhile queue:\n    cur = queue.popleft()\n    if cur == '0,2':\n        break\n    for nxt in grid_graph[cur]:\n        if nxt not in visited:\n            visited.add(nxt)\n            queue.append(nxt)\n",
      "watchDriver": "grid = [[0, 1, 0], [0, 1, 0], [0, 0, 0]]\ngrid_graph = grid_adj(grid)\nvisited = {'0,0'}\nqueue = deque(['0,0'])\nwhile queue:\n    cur = queue.popleft()\n    if cur == '0,2':\n        break\n    for nxt in grid_graph[cur]:\n        if nxt not in visited:\n            visited.add(nxt)\n            queue.append(nxt)\n",
      "watchVar": "grid_graph",
      "maxSteps": 45
    },
    {
      "id": "dsa-w13-prac-edge-cases",
      "course_id": "dsa",
      "week": 13,
      "w": 13,
      "topic": "dsa_w13_grid_bfs",
      "topicId": "dsa_w13_grid_bfs",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Grid Edge Cases: Start == Goal, Blocked Goal & Walled-Off Room",
      "prompt": "Write `safe_path_length(grid, start, goal) -> int` using unweighted 4-neighbor BFS:\n- If `grid` is empty, or `start`/`goal` is out of bounds or blocked (`1`), return `-1`.\n- If `start == goal` (and free), return `0` moves.\n- If `goal` is completely walled off from `start`, return `-1`.\n- Otherwise return the minimum number of moves (`len(path) - 1`).",
      "task": "Write `safe_path_length(grid, start, goal) -> int` using unweighted 4-neighbor BFS:\n- If `grid` is empty, or `start`/`goal` is out of bounds or blocked (`1`), return `-1`.\n- If `start == goal` (and free), return `0` moves.\n- If `goal` is completely walled off from `start`, return `-1`.\n- Otherwise return the minimum number of moves (`len(path) - 1`).",
      "skills": [
        "grid_bfs"
      ],
      "prerequisites": [
        "dsa-w13-build-shortest-path"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\n\ndef safe_path_length(grid, start, goal):\n    # Return min move count (0 if start == goal), or -1 if invalid/unreachable.\n    pass\n",
      "starter_code": "from collections import deque\n\n\ndef safe_path_length(grid, start, goal):\n    # Return min move count (0 if start == goal), or -1 if invalid/unreachable.\n    pass\n",
      "tests": [
        {
          "name": "Start==goal, blocked goal, and walled-off room",
          "expr": "[safe_path_length([[0, 0], [0, 0]], (0, 0), (0, 0)), safe_path_length([[0, 1], [0, 0]], (0, 0), (0, 1)), safe_path_length([[0, 1, 0], [0, 1, 0]], (0, 0), (0, 2)), safe_path_length([[0, 0, 0], [1, 1, 0]], (0, 0), (1, 2))]"
        },
        {
          "name": "Empty grid returns -1",
          "expr": "safe_path_length([], (0, 0), (0, 0))"
        }
      ],
      "hints": [
        "Store `dist = {start: 0}` so when you reach `goal`, `dist[goal]` is directly the move count.",
        "Remember to validate `start` is free even when `start == goal`!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Start==goal, blocked goal, and walled-off room",
            "expr": "[safe_path_length([[0, 0], [0, 0]], (0, 0), (0, 0)), safe_path_length([[0, 1], [0, 0]], (0, 0), (0, 1)), safe_path_length([[0, 1, 0], [0, 1, 0]], (0, 0), (0, 2)), safe_path_length([[0, 0, 0], [1, 1, 0]], (0, 0), (1, 2))]"
          },
          {
            "name": "Empty grid returns -1",
            "expr": "safe_path_length([], (0, 0), (0, 0))"
          }
        ]
      },
      "fn": "safe_path_length"
    },
    {
      "id": "dsa-w13-prac-unweighted-boundary",
      "course_id": "dsa",
      "week": 13,
      "w": 13,
      "topic": "dsa_w13_grid_bfs",
      "topicId": "dsa_w13_grid_bfs",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Unweighted BFS vs Weighted Terrain (DSA -> AA Boundary)",
      "q": "A warehouse mobile robot drives across two floor types: dry concrete (`1 s` per cell) and wet ramp tiles (`5 s` per cell). Does standard unweighted 4-neighbor grid BFS guarantee the **fastest** (minimum-second) route?",
      "prompt": "A warehouse mobile robot drives across two floor types: dry concrete (`1 s` per cell) and wet ramp tiles (`5 s` per cell). Does standard unweighted 4-neighbor grid BFS guarantee the **fastest** (minimum-second) route?",
      "code": "",
      "starter_code": "",
      "options": [
        "Yes — BFS always minimizes weighted travel time whenever visited is a set",
        "Yes — switching from a deque to a stack handles unequal cell weights",
        "No — unweighted BFS minimizes move count (equal-cost hops), not unequal travel costs; weighted shortest paths (Dijkstra and A*) are covered in Year 3 Algorithm Analysis (AA)",
        "No — BFS only works on 1D arrays and cannot run on 2D grids"
      ],
      "skills": [
        "grid_bfs",
        "graphs"
      ],
      "prerequisites": [
        "dsa-w13-trace-grid-wave"
      ],
      "review_prerequisites": [],
      "hints": [
        "Unweighted BFS expands by hop count `0, 1, 2, ...` assuming every step costs the same `1` unit.",
        "A 2-cell route through a 5-second ramp (`10 s`) has fewer hops than a 4-cell concrete detour (`4 s`) — unweighted BFS would pick the slower 2-hop path!"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w13-prac-parent-reconstruct",
      "course_id": "dsa",
      "week": 13,
      "w": 13,
      "topic": "dsa_w13_grid_bfs",
      "topicId": "dsa_w13_grid_bfs",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Reconstruct Robot Path from Parent Dictionary",
      "prompt": "During grid BFS, recording `parent[nxt] = cur` builds a compact tree of back-pointers from every reached cell back to `start` (where `parent[start] = None`).\n\nImplement pure helper `reconstruct_path(parent, start, goal) -> list | None`:\n- If `goal not in parent` or `start not in parent`, return `None`.\n- Follow `cur = parent[cur]` backward from `goal` until `cur is None`, reverse the list, and verify the path begins at `start` (returning `None` if disconnected).",
      "task": "During grid BFS, recording `parent[nxt] = cur` builds a compact tree of back-pointers from every reached cell back to `start` (where `parent[start] = None`).\n\nImplement pure helper `reconstruct_path(parent, start, goal) -> list | None`:\n- If `goal not in parent` or `start not in parent`, return `None`.\n- Follow `cur = parent[cur]` backward from `goal` until `cur is None`, reverse the list, and verify the path begins at `start` (returning `None` if disconnected).",
      "skills": [
        "grid_bfs"
      ],
      "prerequisites": [
        "dsa-w13-build-shortest-path"
      ],
      "review_prerequisites": [],
      "starter": "def reconstruct_path(parent, start, goal):\n    # Walk parent pointers backward from goal to start, then reverse.\n    pass\n",
      "starter_code": "def reconstruct_path(parent, start, goal):\n    # Walk parent pointers backward from goal to start, then reverse.\n    pass\n",
      "tests": [
        {
          "name": "Reconstructs 4-cell path from parent dict",
          "expr": "reconstruct_path({(0, 0): None, (1, 0): (0, 0), (1, 1): (1, 0), (1, 2): (1, 1)}, (0, 0), (1, 2))"
        },
        {
          "name": "Unreachable goal returns None; start == goal returns [start]",
          "expr": "[reconstruct_path({(0, 0): None}, (0, 0), (2, 2)), reconstruct_path({(0, 0): None}, (0, 0), (0, 0))]"
        }
      ],
      "hints": [
        "Loop `cur = goal` while `cur is not None`: append `cur` and update `cur = parent.get(cur)`.",
        "Call `path.reverse()` and check `if not path or path[0] != start: return None`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Reconstructs 4-cell path from parent dict",
            "expr": "reconstruct_path({(0, 0): None, (1, 0): (0, 0), (1, 1): (1, 0), (1, 2): (1, 1)}, (0, 0), (1, 2))"
          },
          {
            "name": "Unreachable goal returns None; start == goal returns [start]",
            "expr": "[reconstruct_path({(0, 0): None}, (0, 0), (2, 2)), reconstruct_path({(0, 0): None}, (0, 0), (0, 0))]"
          }
        ]
      },
      "fn": "reconstruct_path"
    },
    {
      "id": "dsa-w13-chal-beat-grid-bfs",
      "course_id": "dsa",
      "week": 13,
      "w": 13,
      "topic": "dsa_w13_grid_bfs",
      "topicId": "dsa_w13_grid_bfs",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: O(R * C) Grid BFS (deque + dict vs list.pop(0) + list)",
      "prompt": "The starter `shortest_grid_path(grid, start, goal)` uses `queue.pop(0)` on a `list` and scans a `visited` `list` (`nxt not in visited`) — exploding quadratically as **O(N^2)** in total cell count `N = R * C`!\n\n1. Click **Run & Measure** first across square grids of `n = [36, 64, 100, 196, 324]` total cells (`6x6` to `18x18`) to observe the quadratic curve in PyQuest's estimated operation cost model.\n2. Rewrite `shortest_grid_path` using `collections.deque` (`O(1)` `popleft()`) and a `parent = {start: None}` dict (`O(1)` expected lookup, marked on enqueue) so estimated operation counts scale **linearly O(n)** in cell count `n = R * C` under the op budget at `n = 324`.\n3. Select the Big-O growth class of your fast grid BFS (as a function of total cells `n = R * C`).",
      "task": "The starter `shortest_grid_path(grid, start, goal)` uses `queue.pop(0)` on a `list` and scans a `visited` `list` (`nxt not in visited`) — exploding quadratically as **O(N^2)** in total cell count `N = R * C`!\n\n1. Click **Run & Measure** first across square grids of `n = [36, 64, 100, 196, 324]` total cells (`6x6` to `18x18`) to observe the quadratic curve in PyQuest's estimated operation cost model.\n2. Rewrite `shortest_grid_path` using `collections.deque` (`O(1)` `popleft()`) and a `parent = {start: None}` dict (`O(1)` expected lookup, marked on enqueue) so estimated operation counts scale **linearly O(n)** in cell count `n = R * C` under the op budget at `n = 324`.\n3. Select the Big-O growth class of your fast grid BFS (as a function of total cells `n = R * C`).",
      "skills": [
        "grid_bfs",
        "benchmark",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w13-build-shortest-path"
      ],
      "review_prerequisites": [],
      "starter": "def shortest_grid_path(grid, start, goal):\n    # Slow O((R*C)^2) baseline: list.pop(0) + linear visited list!\n    if not grid or not grid[0]:\n        return None\n    rows, cols = len(grid), len(grid[0])\n    sr, sc = start\n    gr, gc = goal\n    if not (0 <= sr < rows and 0 <= sc < cols and grid[sr][sc] == 0):\n        return None\n    if not (0 <= gr < rows and 0 <= gc < cols and grid[gr][gc] == 0):\n        return None\n    queue = [start]\n    visited = [start]\n    parent = {start: None}\n    while queue:\n        r, c = queue.pop(0)\n        if (r, c) == goal:\n            path = []\n            cur = goal\n            while cur is not None:\n                path.append(cur)\n                cur = parent[cur]\n            path.reverse()\n            return path\n        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:\n                nxt = (nr, nc)\n                if nxt not in visited:\n                    visited.append(nxt)\n                    parent[nxt] = (r, c)\n                    queue.append(nxt)\n    return None\n",
      "starter_code": "def shortest_grid_path(grid, start, goal):\n    # Slow O((R*C)^2) baseline: list.pop(0) + linear visited list!\n    if not grid or not grid[0]:\n        return None\n    rows, cols = len(grid), len(grid[0])\n    sr, sc = start\n    gr, gc = goal\n    if not (0 <= sr < rows and 0 <= sc < cols and grid[sr][sc] == 0):\n        return None\n    if not (0 <= gr < rows and 0 <= gc < cols and grid[gr][gc] == 0):\n        return None\n    queue = [start]\n    visited = [start]\n    parent = {start: None}\n    while queue:\n        r, c = queue.pop(0)\n        if (r, c) == goal:\n            path = []\n            cur = goal\n            while cur is not None:\n                path.append(cur)\n                cur = parent[cur]\n            path.reverse()\n            return path\n        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:\n                nxt = (nr, nc)\n                if nxt not in visited:\n                    visited.append(nxt)\n                    parent[nxt] = (r, c)\n                    queue.append(nxt)\n    return None\n",
      "readOnlyCode": false,
      "sizes": [
        36,
        64,
        100,
        196,
        324
      ],
      "driverTemplate": "side = int(n ** 0.5)\ngrid = [[0] * side for _ in range(side)]\n# --- measure ---\npath = shortest_grid_path(grid, (0, 0), (side - 1, side - 1))\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Shortest path across open 3x3 grid has 5 cells (4 moves)",
          "expr": "len(shortest_grid_path([[0, 0, 0], [0, 0, 0], [0, 0, 0]], (0, 0), (2, 2)))"
        },
        {
          "name": "Blocked path returns None",
          "expr": "shortest_grid_path([[0, 1, 0], [0, 1, 0], [0, 1, 0]], (0, 0), (2, 2))"
        }
      ],
      "hints": [
        "Replace `queue = [start]` / `queue.pop(0)` with `from collections import deque` and `queue.popleft()`.",
        "Remove the `visited` list altogether — `if nxt not in parent:` is an O(1) expected dict lookup!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Shortest path across open 3x3 grid has 5 cells (4 moves)",
            "expr": "len(shortest_grid_path([[0, 0, 0], [0, 0, 0], [0, 0, 0]], (0, 0), (2, 2)))"
          },
          {
            "name": "Blocked path returns None",
            "expr": "shortest_grid_path([[0, 1, 0], [0, 1, 0], [0, 1, 0]], (0, 0), (2, 2))"
          }
        ]
      },
      "opBudget": {
        "n": 324,
        "maxOps": 160000,
        "label": "O(R * C) grid BFS budget at 324 cells (18x18)"
      },
      "compareSeries": {
        "label": "list.pop(0) + list visited O(N^2)",
        "code": "def shortest_grid_path(grid, start, goal):\n    if not grid or not grid[0]:\n        return None\n    rows, cols = len(grid), len(grid[0])\n    sr, sc = start\n    gr, gc = goal\n    if not (0 <= sr < rows and 0 <= sc < cols and grid[sr][sc] == 0):\n        return None\n    if not (0 <= gr < rows and 0 <= gc < cols and grid[gr][gc] == 0):\n        return None\n    queue = [start]\n    visited = [start]\n    parent = {start: None}\n    while queue:\n        r, c = queue.pop(0)\n        if (r, c) == goal:\n            path = []\n            cur = goal\n            while cur is not None:\n                path.append(cur)\n                cur = parent[cur]\n            path.reverse()\n            return path\n        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:\n                nxt = (nr, nc)\n                if nxt not in visited:\n                    visited.append(nxt)\n                    parent[nxt] = (r, c)\n                    queue.append(nxt)\n    return None\n",
        "driverTemplate": "side = int(n ** 0.5)\ngrid = [[0] * side for _ in range(side)]\n# --- measure ---\npath = shortest_grid_path(grid, (0, 0), (side - 1, side - 1))\n"
      }
    },
    {
      "id": "dsa-w13-chal-multi-dock",
      "course_id": "dsa",
      "week": 13,
      "w": 13,
      "topic": "dsa_w13_grid_bfs",
      "topicId": "dsa_w13_grid_bfs",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Multi-Source BFS: Distance to Nearest Charging Dock",
      "prompt": "A factory floor has multiple charging docks `docks = [(r1, c1), (r2, c2), ...]`. Instead of running a separate BFS from every cell, run **one multi-source BFS** in **O(R * C)** total time!\n\nImplement `RobotGrid.distance_to_nearest_dock(self, docks) -> dict`:\n- Enqueue every valid free dock cell `(r, c)` into one `deque` simultaneously with `dist[(r, c)] = 0` (skip out-of-bounds, obstacle, or duplicate docks).\n- Expand waves via `self.free_neighbors(r, c)`, setting `dist[nxt] = dist[(r, c)] + 1` on first discovery.\n- Return `dist` mapping every reachable free cell to its minimum moves to the nearest charging dock.",
      "task": "A factory floor has multiple charging docks `docks = [(r1, c1), (r2, c2), ...]`. Instead of running a separate BFS from every cell, run **one multi-source BFS** in **O(R * C)** total time!\n\nImplement `RobotGrid.distance_to_nearest_dock(self, docks) -> dict`:\n- Enqueue every valid free dock cell `(r, c)` into one `deque` simultaneously with `dist[(r, c)] = 0` (skip out-of-bounds, obstacle, or duplicate docks).\n- Expand waves via `self.free_neighbors(r, c)`, setting `dist[nxt] = dist[(r, c)] + 1` on first discovery.\n- Return `dist` mapping every reachable free cell to its minimum moves to the nearest charging dock.",
      "skills": [
        "grid_bfs",
        "graphs"
      ],
      "prerequisites": [
        "dsa-w13-build-shortest-path"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\n\nclass RobotGrid:\n    def __init__(self, grid):\n        self.grid = grid\n        self.rows = len(grid)\n        self.cols = len(grid[0]) if grid else 0\n\n    def in_bounds(self, r, c):\n        return 0 <= r < self.rows and 0 <= c < self.cols\n\n    def is_free(self, r, c):\n        return self.in_bounds(r, c) and self.grid[r][c] == 0\n\n    def free_neighbors(self, r, c):\n        out = []\n        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n            nr, nc = r + dr, c + dc\n            if self.is_free(nr, nc):\n                out.append((nr, nc))\n        return out\n\n    def distance_to_nearest_dock(self, docks):\n        # TODO: single multi-source BFS starting from all valid free docks at dist 0.\n        pass\n",
      "starter_code": "from collections import deque\n\n\nclass RobotGrid:\n    def __init__(self, grid):\n        self.grid = grid\n        self.rows = len(grid)\n        self.cols = len(grid[0]) if grid else 0\n\n    def in_bounds(self, r, c):\n        return 0 <= r < self.rows and 0 <= c < self.cols\n\n    def is_free(self, r, c):\n        return self.in_bounds(r, c) and self.grid[r][c] == 0\n\n    def free_neighbors(self, r, c):\n        out = []\n        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n            nr, nc = r + dr, c + dc\n            if self.is_free(nr, nc):\n                out.append((nr, nc))\n        return out\n\n    def distance_to_nearest_dock(self, docks):\n        # TODO: single multi-source BFS starting from all valid free docks at dist 0.\n        pass\n",
      "tests": [
        {
          "name": "Two corner docks on 3x3 grid with center obstacle",
          "expr": "(lambda d: [d[(0, 0)], d[(2, 2)], d[(0, 2)], (1, 1) in d])(RobotGrid([[0, 0, 0], [0, 1, 0], [0, 0, 0]]).distance_to_nearest_dock([(0, 0), (2, 2)]))"
        },
        {
          "name": "Ignores blocked dock and handles empty dock list",
          "expr": "RobotGrid([[0, 1], [0, 0]]).distance_to_nearest_dock([(0, 1)])"
        }
      ],
      "hints": [
        "Seed `queue = deque()` and `dist = {}`: for each `(r, c)` in `docks`, if `self.is_free(r, c)` and `(r, c) not in dist`, set `dist[(r, c)] = 0` and append `(r, c)` to `queue`.",
        "The BFS loop is identical to single-source BFS — the nearest dock's wave automatically reaches every cell first!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Two corner docks on 3x3 grid with center obstacle",
            "expr": "(lambda d: [d[(0, 0)], d[(2, 2)], d[(0, 2)], (1, 1) in d])(RobotGrid([[0, 0, 0], [0, 1, 0], [0, 0, 0]]).distance_to_nearest_dock([(0, 0), (2, 2)]))"
          },
          {
            "name": "Ignores blocked dock and handles empty dock list",
            "expr": "RobotGrid([[0, 1], [0, 0]]).distance_to_nearest_dock([(0, 1)])"
          }
        ]
      },
      "structureType": "graph",
      "classContract": {
        "className": "RobotGrid",
        "methods": [
          {
            "sig": "distance_to_nearest_dock(self, docks) -> dict",
            "summary": "Multi-source BFS computing min distance to nearest valid dock in O(R * C)."
          }
        ],
        "invariants": [
          "Every valid free dock starts at distance 0 in a single shared BFS queue.",
          "Blocked or unreachable cells are excluded from the returned dictionary."
        ]
      },
      "watchDriver": "rg = RobotGrid([[0, 0, 0], [0, 1, 0], [0, 0, 0]])\ndists = rg.distance_to_nearest_dock([(0, 0), (2, 2)])\ngrid_graph = {}\nfor r in range(rg.rows):\n    for c in range(rg.cols):\n        if rg.is_free(r, c):\n            grid_graph[f'{r},{c}'] = [f'{nr},{nc}' for nr, nc in rg.free_neighbors(r, c)]\nvisited = [f'{r},{c}' for r, c in dists]\n",
      "watchVar": "grid_graph"
    },
    {
      "id": "dsa-w13-chk",
      "course_id": "dsa",
      "week": 13,
      "w": 13,
      "topic": "dsa_w13_grid_bfs",
      "topicId": "dsa_w13_grid_bfs",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 13 Checkpoint · Robot Grid BFS",
      "prompt": "Complete Week 13 Checkpoint. Each variant pairs grid-BFS complexity and scope checks with an occupancy-grid coding task graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "grid_bfs",
        "graphs"
      ],
      "prerequisites": [],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w13-chk-v0-q1",
              "course_id": "dsa",
              "week": 13,
              "w": 13,
              "topic": "dsa_w13_grid_bfs",
              "topicId": "dsa_w13_grid_bfs",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "4-Neighbor Grid BFS Time Complexity",
              "q": "What is the time complexity of unweighted 4-neighbor BFS on an `R x C` grid using `collections.deque` and a `parent` dict?",
              "prompt": "What is the time complexity of unweighted 4-neighbor BFS on an `R x C` grid using `collections.deque` and a `parent` dict?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(R + C)",
                "O(R * C) expected",
                "O((R * C)^2)",
                "O(log(R * C))"
              ],
              "skills": [
                "grid_bfs",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w13-chk-v0-q2",
              "course_id": "dsa",
              "week": 13,
              "w": 13,
              "topic": "dsa_w13_grid_bfs",
              "topicId": "dsa_w13_grid_bfs",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "DSA Unweighted Grid BFS vs Year 3 AA",
              "q": "Which pathfinding problem does unweighted grid BFS solve optimally, and where do weighted terrain costs belong?",
              "prompt": "Which pathfinding problem does unweighted grid BFS solve optimally, and where do weighted terrain costs belong?",
              "code": "",
              "starter_code": "",
              "options": [
                "BFS solves weighted mud/slope costs; unweighted grids belong to Year 3 AA",
                "BFS guarantees fewest moves on unweighted grids; weighted terrain costs (Dijkstra and A*) belong to Year 3 Algorithm Analysis (AA)",
                "BFS solves neither — only DFS finds shortest grid paths",
                "BFS works only on grids with zero obstacles"
              ],
              "skills": [
                "grid_bfs",
                "graphs"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w13-chk-v0-c1",
              "course_id": "dsa",
              "week": 13,
              "w": 13,
              "topic": "dsa_w13_grid_bfs",
              "topicId": "dsa_w13_grid_bfs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement free_neighbors(grid, r, c)",
              "prompt": "Implement `free_neighbors(grid, r, c) -> list` returning a **plain `list`** (no `yield`) of in-bounds free (`0`) 4-neighbors in Up/Down/Left/Right order `[(-1, 0), (1, 0), (0, -1), (0, 1)]`.",
              "task": "Implement `free_neighbors(grid, r, c) -> list` returning a **plain `list`** (no `yield`) of in-bounds free (`0`) 4-neighbors in Up/Down/Left/Right order `[(-1, 0), (1, 0), (0, -1), (0, 1)]`.",
              "skills": [
                "grid_bfs"
              ],
              "starter": "def free_neighbors(grid, r, c):\n    pass\n",
              "starter_code": "def free_neighbors(grid, r, c):\n    pass\n",
              "tests": [
                {
                  "name": "Corner and center cell free neighbors",
                  "expr": "[free_neighbors([[0, 1, 0], [0, 0, 0], [1, 0, 0]], 0, 0), free_neighbors([[0, 1, 0], [0, 0, 0], [1, 0, 0]], 1, 1)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Corner and center cell free neighbors",
                    "expr": "[free_neighbors([[0, 1, 0], [0, 0, 0], [1, 0, 0]], 0, 0), free_neighbors([[0, 1, 0], [0, 0, 0], [1, 0, 0]], 1, 1)]"
                  }
                ]
              },
              "fn": "free_neighbors"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w13-chk-v1-q1",
              "course_id": "dsa",
              "week": 13,
              "w": 13,
              "topic": "dsa_w13_grid_bfs",
              "topicId": "dsa_w13_grid_bfs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "List Visited Penalty on Grids",
              "q": "On an `N`-cell grid (`N = R * C`), how does replacing a `set`/`dict` with a `list` for `visited` affect worst-case grid BFS complexity?",
              "prompt": "On an `N`-cell grid (`N = R * C`), how does replacing a `set`/`dict` with a `list` for `visited` affect worst-case grid BFS complexity?",
              "code": "",
              "starter_code": "",
              "options": [
                "It stays O(N) because grids only have 4 neighbors per cell",
                "It degrades from O(N) expected to O(N^2) because each `nxt not in visited` check linearly scans the list",
                "It improves to O(log N)",
                "It reduces memory to O(1)"
              ],
              "skills": [
                "grid_bfs",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w13-chk-v1-q2",
              "course_id": "dsa",
              "week": 13,
              "w": 13,
              "topic": "dsa_w13_grid_bfs",
              "topicId": "dsa_w13_grid_bfs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Minimum Moves on 3x3 Obstacle Grid",
              "q": "What is the minimum number of orthogonal moves from `(0, 0)` to `(2, 2)` on `[[0, 0, 1], [1, 0, 1], [1, 0, 0]]`?",
              "prompt": "What is the minimum number of orthogonal moves from `(0, 0)` to `(2, 2)` on `[[0, 0, 1], [1, 0, 1], [1, 0, 0]]`?",
              "code": "grid = [\n    [0, 0, 1],\n    [1, 0, 1],\n    [1, 0, 0],\n]\n# start = (0, 0), goal = (2, 2)\n",
              "starter_code": "",
              "options": [
                "2 moves",
                "3 moves",
                "4 moves",
                "5 moves"
              ],
              "skills": [
                "grid_bfs"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w13-chk-v1-c1",
              "course_id": "dsa",
              "week": 13,
              "w": 13,
              "topic": "dsa_w13_grid_bfs",
              "topicId": "dsa_w13_grid_bfs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement shortest_grid_path(grid, start, goal)",
              "prompt": "Implement `shortest_grid_path(grid, start, goal) -> list | None` using 4-neighbor BFS with `collections.deque` and a `parent` dict (`None` if invalid or unreachable).",
              "task": "Implement `shortest_grid_path(grid, start, goal) -> list | None` using 4-neighbor BFS with `collections.deque` and a `parent` dict (`None` if invalid or unreachable).",
              "skills": [
                "grid_bfs",
                "stack_queue"
              ],
              "starter": "from collections import deque\n\ndef shortest_grid_path(grid, start, goal):\n    pass\n",
              "starter_code": "from collections import deque\n\ndef shortest_grid_path(grid, start, goal):\n    pass\n",
              "tests": [
                {
                  "name": "Valid path length and blocked goal None",
                  "expr": "[len(shortest_grid_path([[0, 0, 1], [1, 0, 1], [1, 0, 0]], (0, 0), (2, 2))), shortest_grid_path([[0, 1], [1, 0]], (0, 0), (1, 1))]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Valid path length and blocked goal None",
                    "expr": "[len(shortest_grid_path([[0, 0, 1], [1, 0, 1], [1, 0, 0]], (0, 0), (2, 2))), shortest_grid_path([[0, 1], [1, 0]], (0, 0), (1, 1))]"
                  }
                ]
              },
              "fn": "shortest_grid_path"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w13-chk-v2-q1",
              "course_id": "dsa",
              "week": 13,
              "w": 13,
              "topic": "dsa_w13_grid_bfs",
              "topicId": "dsa_w13_grid_bfs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Multi-Source Dock BFS Complexity",
              "q": "If a warehouse grid has `R * C` cells and `k` charging docks, what is the time complexity of finding every cell's distance to its nearest dock via one multi-source BFS?",
              "prompt": "If a warehouse grid has `R * C` cells and `k` charging docks, what is the time complexity of finding every cell's distance to its nearest dock via one multi-source BFS?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(k * R * C)",
                "O(R * C) expected — all k docks start in one shared queue at distance 0",
                "O(k^2)",
                "O((R * C)^2)"
              ],
              "skills": [
                "grid_bfs",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w13-chk-v2-q2",
              "course_id": "dsa",
              "week": 13,
              "w": 13,
              "topic": "dsa_w13_grid_bfs",
              "topicId": "dsa_w13_grid_bfs",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Grid BFS Edge-Case Return Values",
              "q": "In `shortest_grid_path(grid, start, goal)`, what should be returned (a) when `start == goal` on a free cell vs (b) when `goal` is an obstacle `1`?",
              "prompt": "In `shortest_grid_path(grid, start, goal)`, what should be returned (a) when `start == goal` on a free cell vs (b) when `goal` is an obstacle `1`?",
              "code": "",
              "starter_code": "",
              "options": [
                "(a) [start], (b) None",
                "(a) [], (b) []",
                "(a) None, (b) [goal]",
                "(a) [start, goal], (b) -1"
              ],
              "skills": [
                "grid_bfs"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w13-chk-v2-c1",
              "course_id": "dsa",
              "week": 13,
              "w": 13,
              "topic": "dsa_w13_grid_bfs",
              "topicId": "dsa_w13_grid_bfs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement reconstruct_path(parent, start, goal)",
              "prompt": "Implement `reconstruct_path(parent, start, goal) -> list | None` walking back-pointers from `goal` to `start` (where `parent[start] = None`), returning `None` if `goal` is absent.",
              "task": "Implement `reconstruct_path(parent, start, goal) -> list | None` walking back-pointers from `goal` to `start` (where `parent[start] = None`), returning `None` if `goal` is absent.",
              "skills": [
                "grid_bfs"
              ],
              "starter": "def reconstruct_path(parent, start, goal):\n    pass\n",
              "starter_code": "def reconstruct_path(parent, start, goal):\n    pass\n",
              "tests": [
                {
                  "name": "Reconstructs 3-cell path and returns None when missing",
                  "expr": "[reconstruct_path({(0, 0): None, (0, 1): (0, 0), (1, 1): (0, 1)}, (0, 0), (1, 1)), reconstruct_path({(0, 0): None}, (0, 0), (1, 1))]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Reconstructs 3-cell path and returns None when missing",
                    "expr": "[reconstruct_path({(0, 0): None, (0, 1): (0, 0), (1, 1): (0, 1)}, (0, 0), (1, 1)), reconstruct_path({(0, 0): None}, (0, 0), (1, 1))]"
                  }
                ]
              },
              "fn": "reconstruct_path"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    },
    {
      "id": "dsa-w14-concept-ds-selection",
      "course_id": "dsa",
      "week": 14,
      "w": 14,
      "topic": "dsa_w14_capstone",
      "topicId": "dsa_w14_capstone",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Engineering Design: Choosing Data Structures for Mixed Workloads",
      "q": "A factory telemetry subsystem stores `n = 100,000` records `(ts_ms, sensor_id, level, temp_c)` and must answer three frequent queries:\n1. All records for one `sensor_id`.\n2. All records inside a timestamp window `[t_lo, t_hi]`.\n3. The `k = 5` highest-temperature records.\n\nWhich combination of data structures best fits all three access patterns?",
      "prompt": "A factory telemetry subsystem stores `n = 100,000` records `(ts_ms, sensor_id, level, temp_c)` and must answer three frequent queries:\n1. All records for one `sensor_id`.\n2. All records inside a timestamp window `[t_lo, t_hi]`.\n3. The `k = 5` highest-temperature records.\n\nWhich combination of data structures best fits all three access patterns?",
      "code": "",
      "starter_code": "",
      "options": [
        "One unsorted Python list scanned linearly for every query (O(n) each)",
        "A dict bucket index by sensor_id (O(1) expected) + a timestamp-sorted list queried via bisect (O(log n + k)) + a size-k heapq min-heap (O(n log k))",
        "One singly linked list for all three queries because prepend is O(1)",
        "An unbalanced BST built by inserting timestamps in chronological order (guaranteed O(log n))"
      ],
      "skills": [
        "benchmark",
        "big_o",
        "hashing",
        "heap_pq"
      ],
      "prerequisites": [],
      "review_prerequisites": [
        "cp2:decomposition"
      ],
      "hints": [
        "Match each query pattern to its strength: exact ID lookup -> dict, sorted range -> binary search / bisect, top-k extremes -> heap.",
        "Remember inserting chronological (already-sorted) timestamps into an unbalanced BST degrades to an O(n) chain!"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w14-build-log-indexer",
      "course_id": "dsa",
      "week": 14,
      "w": 14,
      "topic": "dsa_w14_capstone",
      "topicId": "dsa_w14_capstone",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: FastLogIndexer (Dict + bisect + heapq)",
      "prompt": "Combine three structures cleanly inside one capstone class `FastLogIndexer(records=None)` where each record is a 4-tuple `(ts_ms, sensor_id, level, temp_c)`:\n- Use plain `if sensor_id not in self._by_sensor:` (no `setdefault`) and a named helper `def _get_ts(rec): return rec[0]` (no raw `lambda`).\n- `ingest(self, record)`: append `record` to `self._records`, add it to `self._by_sensor[sensor_id]`, and mark the sorted timestamp index dirty.\n- `by_sensor(self, sensor_id) -> list`: return `list(self._by_sensor.get(sensor_id, []))` (**O(1) expected** bucket lookup).\n- `in_time_range(self, t_lo, t_hi) -> list`: lazily sort records by timestamp and query `[t_lo, t_hi]` via `bisect_left` / `bisect_right` (**O(log n + k)** query after sort).\n- `top_k_hottest(self, k) -> list`: return up to `k` records with highest `temp_c` in descending temperature order using a size-`k` `heapq` min-heap (**O(n log k)**; `[]` if `k <= 0`).",
      "task": "Combine three structures cleanly inside one capstone class `FastLogIndexer(records=None)` where each record is a 4-tuple `(ts_ms, sensor_id, level, temp_c)`:\n- Use plain `if sensor_id not in self._by_sensor:` (no `setdefault`) and a named helper `def _get_ts(rec): return rec[0]` (no raw `lambda`).\n- `ingest(self, record)`: append `record` to `self._records`, add it to `self._by_sensor[sensor_id]`, and mark the sorted timestamp index dirty.\n- `by_sensor(self, sensor_id) -> list`: return `list(self._by_sensor.get(sensor_id, []))` (**O(1) expected** bucket lookup).\n- `in_time_range(self, t_lo, t_hi) -> list`: lazily sort records by timestamp and query `[t_lo, t_hi]` via `bisect_left` / `bisect_right` (**O(log n + k)** query after sort).\n- `top_k_hottest(self, k) -> list`: return up to `k` records with highest `temp_c` in descending temperature order using a size-`k` `heapq` min-heap (**O(n log k)**; `[]` if `k <= 0`).",
      "skills": [
        "hashing",
        "binary_search",
        "heap_pq"
      ],
      "prerequisites": [
        "dsa-w14-concept-ds-selection"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp2:decomposition"
      ],
      "starter": "from bisect import bisect_left, bisect_right\nimport heapq\n\n\ndef _get_ts(record):\n    return record[0]\n\n\nclass FastLogIndexer:\n    def __init__(self, records=None):\n        self._records = []\n        self._by_sensor = {}\n        self._by_ts = []\n        self._ts_keys = []\n        self._dirty = False\n        if records is not None:\n            for rec in records:\n                self.ingest(rec)\n\n    def ingest(self, record):\n        # Store record in self._records and self._by_sensor bucket; mark _dirty = True.\n        pass\n\n    def by_sensor(self, sensor_id):\n        # O(1) expected bucket lookup returning a copy of matching records.\n        pass\n\n    def _ensure_sorted(self):\n        if self._dirty:\n            self._by_ts = sorted(self._records, key=_get_ts)\n            self._ts_keys = [rec[0] for rec in self._by_ts]\n            self._dirty = False\n\n    def in_time_range(self, t_lo, t_hi):\n        # O(log n + k) inclusive range query using bisect_left and bisect_right.\n        pass\n\n    def top_k_hottest(self, k):\n        # O(n log k) top-k highest temp_c records ordered hottest-first using heapq.\n        pass\n",
      "starter_code": "from bisect import bisect_left, bisect_right\nimport heapq\n\n\ndef _get_ts(record):\n    return record[0]\n\n\nclass FastLogIndexer:\n    def __init__(self, records=None):\n        self._records = []\n        self._by_sensor = {}\n        self._by_ts = []\n        self._ts_keys = []\n        self._dirty = False\n        if records is not None:\n            for rec in records:\n                self.ingest(rec)\n\n    def ingest(self, record):\n        # Store record in self._records and self._by_sensor bucket; mark _dirty = True.\n        pass\n\n    def by_sensor(self, sensor_id):\n        # O(1) expected bucket lookup returning a copy of matching records.\n        pass\n\n    def _ensure_sorted(self):\n        if self._dirty:\n            self._by_ts = sorted(self._records, key=_get_ts)\n            self._ts_keys = [rec[0] for rec in self._by_ts]\n            self._dirty = False\n\n    def in_time_range(self, t_lo, t_hi):\n        # O(log n + k) inclusive range query using bisect_left and bisect_right.\n        pass\n\n    def top_k_hottest(self, k):\n        # O(n log k) top-k highest temp_c records ordered hottest-first using heapq.\n        pass\n",
      "tests": [
        {
          "name": "by_sensor, in_time_range, and top_k_hottest on 4 records",
          "expr": "(lambda idx: [len(idx.by_sensor('M1')), [r[0] for r in idx.in_time_range(100, 250)], [r[3] for r in idx.top_k_hottest(2)]])(FastLogIndexer([(300, 'M1', 'WARN', 88.5), (100, 'M2', 'OK', 61.0), (200, 'M1', 'OK', 72.0), (250, 'M3', 'CRIT', 95.0)]))"
        },
        {
          "name": "Unknown sensor, empty range, and k <= 0 handled cleanly",
          "expr": "(lambda idx: [idx.by_sensor('NONE'), idx.in_time_range(500, 600), idx.top_k_hottest(0)])(FastLogIndexer([]))"
        }
      ],
      "hints": [
        "In `in_time_range`, call `self._ensure_sorted()`, return `[]` if `t_lo > t_hi`, then slice `self._by_ts[bisect_left(self._ts_keys, t_lo):bisect_right(self._ts_keys, t_hi)]`.",
        "In `top_k_hottest`, push `(rec[3], i, rec)` into a min-heap (using index `i` to break temperature ties safely); when `len(heap) > k`, call `heapq.heappop(heap)`, then sort the remaining `k` items hottest-first!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "by_sensor, in_time_range, and top_k_hottest on 4 records",
            "expr": "(lambda idx: [len(idx.by_sensor('M1')), [r[0] for r in idx.in_time_range(100, 250)], [r[3] for r in idx.top_k_hottest(2)]])(FastLogIndexer([(300, 'M1', 'WARN', 88.5), (100, 'M2', 'OK', 61.0), (200, 'M1', 'OK', 72.0), (250, 'M3', 'CRIT', 95.0)]))"
          },
          {
            "name": "Unknown sensor, empty range, and k <= 0 handled cleanly",
            "expr": "(lambda idx: [idx.by_sensor('NONE'), idx.in_time_range(500, 600), idx.top_k_hottest(0)])(FastLogIndexer([]))"
          }
        ]
      },
      "structureType": "hash_table",
      "classContract": {
        "className": "FastLogIndexer",
        "methods": [
          {
            "sig": "ingest(self, record)",
            "summary": "Record (ts_ms, sensor_id, level, temp_c) into sensor dict and mark timestamp index dirty."
          },
          {
            "sig": "by_sensor(self, sensor_id) -> list",
            "summary": "O(1) expected sensor-ID lookup."
          },
          {
            "sig": "in_time_range(self, t_lo, t_hi) -> list",
            "summary": "O(log n + k) sorted window query using bisect."
          },
          {
            "sig": "top_k_hottest(self, k) -> list",
            "summary": "O(n log k) hottest-first selection using heapq."
          }
        ],
        "invariants": [
          "No raw lambda or dict.setdefault needed; named helpers keep code clear.",
          "in_time_range returns records in ascending ts_ms order; top_k_hottest returns records in descending temp_c order."
        ]
      },
      "watchDriver": "idx = FastLogIndexer([\n    (300, 'M1', 'WARN', 88.5),\n    (100, 'M2', 'OK', 61.0),\n    (200, 'M1', 'OK', 72.0),\n    (250, 'M3', 'CRIT', 95.0),\n])\nbuckets = idx._by_sensor\n",
      "watchVar": "buckets"
    },
    {
      "id": "dsa-w14-measure-indexer-vs-scan",
      "course_id": "dsa",
      "week": 14,
      "w": 14,
      "topic": "dsa_w14_capstone",
      "topicId": "dsa_w14_capstone",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: Indexed Sensor Lookups vs Linear Log Scans",
      "prompt": "The starter `count_sensor_events(records, queries)` linearly scans all `n` records for each of `m = n` sensor queries — **O(m * n)** (**O(n^2)** when `m = n`)!\n\n1. Click **Run & Measure** first to inspect the quadratic baseline in PyQuest's estimated operation cost model (with upfront index building honestly included inside the measurement).\n2. Rewrite `count_sensor_events` to build a `counts` dictionary once (`O(n)` expected upfront pass) and answer all `m = n` queries in `O(1)` expected each -> **O(n + m) expected** (**O(n) expected** when `m = n`), staying under the op budget at `n = 240`.\n3. Select the Big-O growth class of your indexed implementation (for `m = n`).",
      "task": "The starter `count_sensor_events(records, queries)` linearly scans all `n` records for each of `m = n` sensor queries — **O(m * n)** (**O(n^2)** when `m = n`)!\n\n1. Click **Run & Measure** first to inspect the quadratic baseline in PyQuest's estimated operation cost model (with upfront index building honestly included inside the measurement).\n2. Rewrite `count_sensor_events` to build a `counts` dictionary once (`O(n)` expected upfront pass) and answer all `m = n` queries in `O(1)` expected each -> **O(n + m) expected** (**O(n) expected** when `m = n`), staying under the op budget at `n = 240`.\n3. Select the Big-O growth class of your indexed implementation (for `m = n`).",
      "skills": [
        "benchmark",
        "hashing",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w14-build-log-indexer"
      ],
      "review_prerequisites": [],
      "starter": "def count_sensor_events(records, queries):\n    # Slow O(m * n) baseline (O(n^2) when m = n): scans all records per query!\n    totals = []\n    for sid in queries:\n        hits = 0\n        for rec in records:\n            if rec[1] == sid:\n                hits += 1\n        totals.append(hits)\n    return totals\n",
      "starter_code": "def count_sensor_events(records, queries):\n    # Slow O(m * n) baseline (O(n^2) when m = n): scans all records per query!\n    totals = []\n    for sid in queries:\n        hits = 0\n        for rec in records:\n            if rec[1] == sid:\n                hits += 1\n        totals.append(hits)\n    return totals\n",
      "readOnlyCode": false,
      "sizes": [
        30,
        60,
        120,
        240
      ],
      "driverTemplate": "records = [(i * 10, 'S' + str(i % 25), 'OK', 40.0 + (i % 30)) for i in range(n)]\nqueries = ['S' + str(i % 30) for i in range(n)]\n# --- measure ---\nout = count_sensor_events(records, queries)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Counts matching sensor hits including missing sensor",
          "expr": "count_sensor_events([(1, 'S1', 'OK', 50), (2, 'S2', 'OK', 60), (3, 'S1', 'WARN', 80)], ['S1', 'S2', 'S9'])"
        }
      ],
      "hints": [
        "Build `counts = {}` in one pass over `records`: `sid = rec[1]; counts[sid] = counts.get(sid, 0) + 1`.",
        "Then return `[counts.get(sid, 0) for sid in queries]` so upfront build + all queries run in O(n + m) expected."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Counts matching sensor hits including missing sensor",
            "expr": "count_sensor_events([(1, 'S1', 'OK', 50), (2, 'S2', 'OK', 60), (3, 'S1', 'WARN', 80)], ['S1', 'S2', 'S9'])"
          }
        ]
      },
      "opBudget": {
        "n": 240,
        "maxOps": 16000,
        "label": "O(n) expected indexed sensor count budget at n=240"
      },
      "compareSeries": {
        "label": "Linear log scan O(n^2)",
        "code": "def count_sensor_events(records, queries):\n    totals = []\n    for sid in queries:\n        hits = 0\n        for rec in records:\n            if rec[1] == sid:\n                hits += 1\n        totals.append(hits)\n    return totals\n",
        "driverTemplate": "records = [(i * 10, 'S' + str(i % 25), 'OK', 40.0 + (i % 30)) for i in range(n)]\nqueries = ['S' + str(i % 30) for i in range(n)]\n# --- measure ---\nout = count_sensor_events(records, queries)\n"
      }
    },
    {
      "id": "dsa-w14-prac-indexer-edges",
      "course_id": "dsa",
      "week": 14,
      "w": 14,
      "topic": "dsa_w14_capstone",
      "topicId": "dsa_w14_capstone",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "FastLogIndexer Edge Cases: Empty Log, Unknown Sensor & Large k",
      "prompt": "Practice defensive edge-case handling for your capstone presentation demo!\n\nWrite `query_summary(records, sensor_id, t_lo, t_hi, k)` where each record is `(ts_ms, sensor_id, level, temp_c)` and return a 3-tuple `(sensor_count, range_count, hottest_temps)`:\n- `sensor_count`: number of records matching `sensor_id` (`0` if empty or unknown)\n- `range_count`: number of records with `t_lo <= ts_ms <= t_hi` (`0` if `t_lo > t_hi`)\n- `hottest_temps`: list of up to `k` highest `temp_c` values in descending order (`[]` if `k <= 0`; returns all available values if `k > len(records)`)",
      "task": "Practice defensive edge-case handling for your capstone presentation demo!\n\nWrite `query_summary(records, sensor_id, t_lo, t_hi, k)` where each record is `(ts_ms, sensor_id, level, temp_c)` and return a 3-tuple `(sensor_count, range_count, hottest_temps)`:\n- `sensor_count`: number of records matching `sensor_id` (`0` if empty or unknown)\n- `range_count`: number of records with `t_lo <= ts_ms <= t_hi` (`0` if `t_lo > t_hi`)\n- `hottest_temps`: list of up to `k` highest `temp_c` values in descending order (`[]` if `k <= 0`; returns all available values if `k > len(records)`)",
      "skills": [
        "hashing",
        "binary_search",
        "heap_pq"
      ],
      "prerequisites": [
        "dsa-w14-build-log-indexer"
      ],
      "review_prerequisites": [],
      "starter": "import heapq\n\n\ndef query_summary(records, sensor_id, t_lo, t_hi, k):\n    # Return (sensor_count, range_count, hottest_temps_desc) handling all edge cases.\n    pass\n",
      "starter_code": "import heapq\n\n\ndef query_summary(records, sensor_id, t_lo, t_hi, k):\n    # Return (sensor_count, range_count, hottest_temps_desc) handling all edge cases.\n    pass\n",
      "tests": [
        {
          "name": "Empty records, inverted range, and k > len(records)",
          "expr": "[query_summary([], 'S1', 0, 100, 3), query_summary([(10, 'S1', 'OK', 55.0), (20, 'S2', 'WARN', 82.0)], 'S1', 50, 10, 5), query_summary([(10, 'S1', 'OK', 55.0), (20, 'S2', 'WARN', 82.0)], 'S9', 10, 20, 0)]"
        }
      ],
      "hints": [
        "Guard `if k <= 0 or not records:` early so `hottest_temps` cleanly returns `[]`.",
        "Use a size-`k` min-heap (`heapq.heappush` / `heapq.heappop`) over temperatures and sort the remaining `<= k` values with `reverse=True`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Empty records, inverted range, and k > len(records)",
            "expr": "[query_summary([], 'S1', 0, 100, 3), query_summary([(10, 'S1', 'OK', 55.0), (20, 'S2', 'WARN', 82.0)], 'S1', 50, 10, 5), query_summary([(10, 'S1', 'OK', 55.0), (20, 'S2', 'WARN', 82.0)], 'S9', 10, 20, 0)]"
          }
        ]
      },
      "fn": "query_summary"
    },
    {
      "id": "dsa-w14-prac-honest-benchmark",
      "course_id": "dsa",
      "week": 14,
      "w": 14,
      "topic": "dsa_w14_capstone",
      "topicId": "dsa_w14_capstone",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Capstone Defense: Honest Complexity & Measurement Claims",
      "q": "During your Week 14 live capstone presentation, you present your Big-O table alongside Complexity Lab charts and batched `time.perf_counter()` measurements. Which statement is engineering-accurate?",
      "prompt": "During your Week 14 live capstone presentation, you present your Big-O table alongside Complexity Lab charts and batched `time.perf_counter()` measurements. Which statement is engineering-accurate?",
      "code": "",
      "starter_code": "",
      "options": [
        "The Complexity Lab chart mathematically proves our Python code is O(1) for every possible input and guarantees a 100-microsecond MCU loop",
        "Skipping the upfront O(n log n) sort time when comparing against a single linear scan is always fair because sorting happens first",
        "Big-O predicts O(n + m) expected scaling (amortizing upfront index build across m queries), and PyQuest's estimated operation counts plus batched perf_counter() timings provide empirical evidence matching that curve",
        "An unbalanced BST built from chronological timestamps guarantees O(log n) lookup without balancing"
      ],
      "skills": [
        "benchmark",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w14-measure-indexer-vs-scan"
      ],
      "review_prerequisites": [],
      "hints": [
        "Always keep analytical Big-O, PyQuest's estimated operation cost model, batched `perf_counter()`, and real-time MCU timing honestly separated.",
        "Upfront build or sort costs must always be stated honestly and amortized across `m` queries."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w14-prac-structure-match",
      "course_id": "dsa",
      "week": 14,
      "w": 14,
      "topic": "dsa_w14_capstone",
      "topicId": "dsa_w14_capstone",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Capstone Trade-Offs: Matching Mechatronics Scenarios to ADTs",
      "q": "Match three robotics subsystems to their best-fit data structures:\n(A) Fixed-memory 64-sample IMU stream with O(1) wrap-around.\n(B) Always dispatch the highest-priority welding job next.\n(C) Shortest obstacle-free route on an unweighted 2D warehouse floor.",
      "prompt": "Match three robotics subsystems to their best-fit data structures:\n(A) Fixed-memory 64-sample IMU stream with O(1) wrap-around.\n(B) Always dispatch the highest-priority welding job next.\n(C) Shortest obstacle-free route on an unweighted 2D warehouse floor.",
      "code": "",
      "starter_code": "",
      "options": [
        "(A) Unbalanced BST, (B) Singly LinkedList, (C) Recursive DFS",
        "(A) RingBuffer, (B) MinHeap / heapq priority queue, (C) 4-neighbor Grid BFS with deque",
        "(A) Python list with pop(0), (B) Hash Table, (C) Binary Search",
        "(A) DualStackUndo, (B) Adjacency Matrix, (C) Merge Sort"
      ],
      "skills": [
        "stack_queue",
        "ring_buffer",
        "heap_pq",
        "grid_bfs"
      ],
      "prerequisites": [
        "dsa-w14-concept-ds-selection"
      ],
      "review_prerequisites": [],
      "hints": [
        "Bounded fixed-capacity FIFO -> `RingBuffer`; repeated min/max priority dispatch -> `MinHeap` / `heapq`; unweighted shortest grid moves -> `Grid BFS`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w14-chal-beat-log-workload",
      "course_id": "dsa",
      "week": 14,
      "w": 14,
      "topic": "dsa_w14_capstone",
      "topicId": "dsa_w14_capstone",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: Indexed Multi-Query Log Workload",
      "prompt": "A diagnostic batch runs `n // 2` sensor lookups AND `n // 2` narrow time-window counts over `n` unsorted telemetry records `(ts_ms, sensor_id, level, temp_c)`.\n\nThe starter `run_log_workload(records, sensor_queries, time_windows)` scans all `n` records for every query — **O(n^2)**!\n\n1. Click **Run & Measure** first to see the quadratic **O(n^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `run_log_workload` using a sensor count dict (`O(n)` expected upfront) AND a sorted timestamp key list + `bisect_left`/`bisect_right` (`O(n log n)` upfront sort + `O(log n)` per window count, honestly measured together!) for **O(n log n)** total cost under the op budget at `n = 240`.\n3. Select the Big-O growth class of your fast indexed workload.",
      "task": "A diagnostic batch runs `n // 2` sensor lookups AND `n // 2` narrow time-window counts over `n` unsorted telemetry records `(ts_ms, sensor_id, level, temp_c)`.\n\nThe starter `run_log_workload(records, sensor_queries, time_windows)` scans all `n` records for every query — **O(n^2)**!\n\n1. Click **Run & Measure** first to see the quadratic **O(n^2)** curve in PyQuest's estimated operation cost model.\n2. Rewrite `run_log_workload` using a sensor count dict (`O(n)` expected upfront) AND a sorted timestamp key list + `bisect_left`/`bisect_right` (`O(n log n)` upfront sort + `O(log n)` per window count, honestly measured together!) for **O(n log n)** total cost under the op budget at `n = 240`.\n3. Select the Big-O growth class of your fast indexed workload.",
      "skills": [
        "binary_search",
        "hashing",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w14-measure-indexer-vs-scan"
      ],
      "review_prerequisites": [],
      "starter": "def run_log_workload(records, sensor_queries, time_windows):\n    # Slow O(n^2) baseline: scans all records for every sensor and time query!\n    total_hits = 0\n    for sid in sensor_queries:\n        for rec in records:\n            if rec[1] == sid:\n                total_hits += 1\n    for t_lo, t_hi in time_windows:\n        for rec in records:\n            if t_lo <= rec[0] <= t_hi:\n                total_hits += 1\n    return total_hits\n",
      "starter_code": "def run_log_workload(records, sensor_queries, time_windows):\n    # Slow O(n^2) baseline: scans all records for every sensor and time query!\n    total_hits = 0\n    for sid in sensor_queries:\n        for rec in records:\n            if rec[1] == sid:\n                total_hits += 1\n    for t_lo, t_hi in time_windows:\n        for rec in records:\n            if t_lo <= rec[0] <= t_hi:\n                total_hits += 1\n    return total_hits\n",
      "readOnlyCode": false,
      "sizes": [
        30,
        60,
        120,
        240
      ],
      "driverTemplate": "records = [((i * 37) % (n * 10), 'S' + str(i % 20), 'OK', 50.0) for i in range(n)]\nsensor_queries = ['S' + str(i % 25) for i in range(n // 2)]\ntime_windows = [(i * 15, i * 15 + 25) for i in range(n // 2)]\n# --- measure ---\nhits = run_log_workload(records, sensor_queries, time_windows)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Matches combined sensor + time-window hit count",
          "expr": "run_log_workload([(100, 'S1', 'OK', 50), (150, 'S2', 'OK', 60), (200, 'S1', 'WARN', 80)], ['S1', 'S9'], [(90, 160), (200, 200)])"
        }
      ],
      "hints": [
        "Build `counts = {}` for sensor hits (`O(n)` expected) and `ts_keys = sorted(rec[0] for rec in records)` (`O(n log n)`).",
        "For each `(t_lo, t_hi)` window, `bisect_right(ts_keys, t_hi) - bisect_left(ts_keys, t_lo)` counts matching timestamps in O(log n) without slicing!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Matches combined sensor + time-window hit count",
            "expr": "run_log_workload([(100, 'S1', 'OK', 50), (150, 'S2', 'OK', 60), (200, 'S1', 'WARN', 80)], ['S1', 'S9'], [(90, 160), (200, 200)])"
          }
        ]
      },
      "opBudget": {
        "n": 240,
        "maxOps": 32000,
        "label": "O(n log n) indexed multi-query workload budget at n=240"
      },
      "compareSeries": {
        "label": "Repeated linear scans O(n^2)",
        "code": "def run_log_workload(records, sensor_queries, time_windows):\n    total_hits = 0\n    for sid in sensor_queries:\n        for rec in records:\n            if rec[1] == sid:\n                total_hits += 1\n    for t_lo, t_hi in time_windows:\n        for rec in records:\n            if t_lo <= rec[0] <= t_hi:\n                total_hits += 1\n    return total_hits\n",
        "driverTemplate": "records = [((i * 37) % (n * 10), 'S' + str(i % 20), 'OK', 50.0) for i in range(n)]\nsensor_queries = ['S' + str(i % 25) for i in range(n // 2)]\ntime_windows = [(i * 15, i * 15 + 25) for i in range(n // 2)]\n# --- measure ---\nhits = run_log_workload(records, sensor_queries, time_windows)\n"
      }
    },
    {
      "id": "dsa-w14-chal-sliding-window-max",
      "course_id": "dsa",
      "week": 14,
      "w": 14,
      "topic": "dsa_w14_capstone",
      "topicId": "dsa_w14_capstone",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Vibration Spike Detector: O(n) Monotonic Deque Window Max",
      "prompt": "A spindle accelerometer streams vibration readings and needs the peak reading inside every sliding window of size `window_size`.\n\nInstead of computing `max(readings[i : i + window_size])` repeatedly (`O(n * W)`), implement `sliding_window_max(readings, window_size) -> list` in **O(n)** total time using a **monotonic `collections.deque`** storing indices in decreasing value order:\n- If `not readings` or `window_size <= 0` or `window_size > len(readings)`, return `[]`.\n- For each index `i`, drop expired indices `<= i - window_size` from the left, pop smaller-or-equal values from the right, append `i`, and once `i >= window_size - 1`, record `readings[dq[0]]`.",
      "task": "A spindle accelerometer streams vibration readings and needs the peak reading inside every sliding window of size `window_size`.\n\nInstead of computing `max(readings[i : i + window_size])` repeatedly (`O(n * W)`), implement `sliding_window_max(readings, window_size) -> list` in **O(n)** total time using a **monotonic `collections.deque`** storing indices in decreasing value order:\n- If `not readings` or `window_size <= 0` or `window_size > len(readings)`, return `[]`.\n- For each index `i`, drop expired indices `<= i - window_size` from the left, pop smaller-or-equal values from the right, append `i`, and once `i >= window_size - 1`, record `readings[dq[0]]`.",
      "skills": [
        "stack_queue",
        "ring_buffer"
      ],
      "prerequisites": [
        "dsa-w14-build-log-indexer"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\n\ndef sliding_window_max(readings, window_size):\n    # Return window maximums in O(n) using a monotonic deque of indices.\n    pass\n",
      "starter_code": "from collections import deque\n\n\ndef sliding_window_max(readings, window_size):\n    # Return window maximums in O(n) using a monotonic deque of indices.\n    pass\n",
      "tests": [
        {
          "name": "Detects peak vibration across sliding windows of size 3",
          "expr": "sliding_window_max([1.2, 3.5, 2.1, 5.0, 4.2, 2.0], 3)"
        },
        {
          "name": "Edge cases: window 1, oversized window, empty list",
          "expr": "[sliding_window_max([4, 2, 7], 1), sliding_window_max([4, 2], 5), sliding_window_max([], 3)]"
        }
      ],
      "hints": [
        "Every index is appended to `dq` once and popped at most once (either from the left when expired or from the right when dominated), giving O(n) total work!",
        "Store **indices** (not raw values) inside `dq` so you can tell when the front index `dq[0] <= i - window_size` has left the window."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Detects peak vibration across sliding windows of size 3",
            "expr": "sliding_window_max([1.2, 3.5, 2.1, 5.0, 4.2, 2.0], 3)"
          },
          {
            "name": "Edge cases: window 1, oversized window, empty list",
            "expr": "[sliding_window_max([4, 2, 7], 1), sliding_window_max([4, 2], 5), sliding_window_max([], 3)]"
          }
        ]
      },
      "fn": "sliding_window_max"
    },
    {
      "id": "dsa-w14-chk",
      "course_id": "dsa",
      "week": 14,
      "w": 14,
      "topic": "dsa_w14_capstone",
      "topicId": "dsa_w14_capstone",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 14 Checkpoint · Capstone Systems & Trade-Offs",
      "prompt": "Complete Week 14 Checkpoint. Each variant pairs multi-structure selection and honest measurement questions with a capstone helper graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "benchmark",
        "hashing",
        "heap_pq"
      ],
      "prerequisites": [],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w14-chk-v0-q1",
              "course_id": "dsa",
              "week": 14,
              "w": 14,
              "topic": "dsa_w14_capstone",
              "topicId": "dsa_w14_capstone",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "FastLogIndexer Query Complexities",
              "q": "Once timestamps are sorted, what are the query complexities of `by_sensor(sid)`, `in_time_range(t_lo, t_hi)` (returning `k` matches), and `top_k_hottest(k)`?",
              "prompt": "Once timestamps are sorted, what are the query complexities of `by_sensor(sid)`, `in_time_range(t_lo, t_hi)` (returning `k` matches), and `top_k_hottest(k)`?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(1) expected, O(log n + k), and O(n log k)",
                "O(n), O(n), and O(n^2)",
                "O(1) worst-case, O(1), and O(1)",
                "O(log n), O(n^2), and O(n log n)"
              ],
              "skills": [
                "hashing",
                "binary_search",
                "heap_pq"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w14-chk-v0-q2",
              "course_id": "dsa",
              "week": 14,
              "w": 14,
              "topic": "dsa_w14_capstone",
              "topicId": "dsa_w14_capstone",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Honest Upfront Indexing Cost",
              "q": "Why must a capstone engineering report include upfront sorting or index-building cost when comparing an indexed structure against a linear scan?",
              "prompt": "Why must a capstone engineering report include upfront sorting or index-building cost when comparing an indexed structure against a linear scan?",
              "code": "",
              "starter_code": "",
              "options": [
                "Because Python refuses to run `bisect` unless you time `sorted()` first",
                "Because upfront O(n log n) sorting only pays off once enough queries amortize it — for just 1 query, a single O(n) scan is faster",
                "Because linear scans are always faster than hash tables for any number of queries",
                "Because dict building is O(n^2)"
              ],
              "skills": [
                "benchmark",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w14-chk-v0-c1",
              "course_id": "dsa",
              "week": 14,
              "w": 14,
              "topic": "dsa_w14_capstone",
              "topicId": "dsa_w14_capstone",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement index_by_sensor(records)",
              "prompt": "Implement `index_by_sensor(records) -> dict` mapping each `sensor_id` (`rec[1]`) to a list of its matching `(ts_ms, sensor_id, level, temp_c)` records (no `setdefault` needed).",
              "task": "Implement `index_by_sensor(records) -> dict` mapping each `sensor_id` (`rec[1]`) to a list of its matching `(ts_ms, sensor_id, level, temp_c)` records (no `setdefault` needed).",
              "skills": [
                "hashing"
              ],
              "starter": "def index_by_sensor(records):\n    pass\n",
              "starter_code": "def index_by_sensor(records):\n    pass\n",
              "tests": [
                {
                  "name": "Groups records by sensor_id preserving order",
                  "expr": "index_by_sensor([(10, 'S1', 'OK', 50), (20, 'S2', 'OK', 60), (30, 'S1', 'WARN', 85)])"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Groups records by sensor_id preserving order",
                    "expr": "index_by_sensor([(10, 'S1', 'OK', 50), (20, 'S2', 'OK', 60), (30, 'S1', 'WARN', 85)])"
                  }
                ]
              },
              "fn": "index_by_sensor"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w14-chk-v1-q1",
              "course_id": "dsa",
              "week": 14,
              "w": 14,
              "topic": "dsa_w14_capstone",
              "topicId": "dsa_w14_capstone",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Selecting ADTs for Mechatronics Workloads",
              "q": "Which structure pairing correctly matches (1) bounded fixed-memory FIFO stream, (2) dynamic highest-priority task dispatch, and (3) unweighted 2D shortest robot route?",
              "prompt": "Which structure pairing correctly matches (1) bounded fixed-memory FIFO stream, (2) dynamic highest-priority task dispatch, and (3) unweighted 2D shortest robot route?",
              "code": "",
              "starter_code": "",
              "options": [
                "(1) LinkedList, (2) Stack, (3) Merge Sort",
                "(1) RingBuffer, (2) MinHeap / heapq, (3) 4-neighbor Grid BFS",
                "(1) BST, (2) RingBuffer, (3) Binary Search",
                "(1) Hash Table, (2) Queue, (3) Pre-order DFS"
              ],
              "skills": [
                "ring_buffer",
                "heap_pq",
                "grid_bfs"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w14-chk-v1-q2",
              "course_id": "dsa",
              "week": 14,
              "w": 14,
              "topic": "dsa_w14_capstone",
              "topicId": "dsa_w14_capstone",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Output-Sensitive Range Query Bound",
              "q": "Why is slicing `[bisect_left(keys, t_lo) : bisect_right(keys, t_hi)]` written as `O(log n + k)` instead of `O(log n)`?",
              "prompt": "Why is slicing `[bisect_left(keys, t_lo) : bisect_right(keys, t_hi)]` written as `O(log n + k)` instead of `O(log n)`?",
              "code": "",
              "starter_code": "",
              "options": [
                "Because binary search takes O(k) time",
                "Because locating the window boundaries takes O(log n), and copying the k matching records into the returned list takes O(k)",
                "Because `bisect_right` sorts the list in O(k)",
                "Because Python lists only support slicing on sorted integers"
              ],
              "skills": [
                "binary_search",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w14-chk-v1-c1",
              "course_id": "dsa",
              "week": 14,
              "w": 14,
              "topic": "dsa_w14_capstone",
              "topicId": "dsa_w14_capstone",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement records_in_time_range(sorted_records, t_lo, t_hi)",
              "prompt": "Given `sorted_records` already sorted ascending by `ts_ms` (`rec[0]`), return all records with `t_lo <= ts_ms <= t_hi` using `bisect_left` and `bisect_right` (return `[]` when `t_lo > t_hi`).",
              "task": "Given `sorted_records` already sorted ascending by `ts_ms` (`rec[0]`), return all records with `t_lo <= ts_ms <= t_hi` using `bisect_left` and `bisect_right` (return `[]` when `t_lo > t_hi`).",
              "skills": [
                "binary_search"
              ],
              "starter": "from bisect import bisect_left, bisect_right\n\ndef records_in_time_range(sorted_records, t_lo, t_hi):\n    pass\n",
              "starter_code": "from bisect import bisect_left, bisect_right\n\ndef records_in_time_range(sorted_records, t_lo, t_hi):\n    pass\n",
              "tests": [
                {
                  "name": "Inclusive window slice and inverted bounds",
                  "expr": "[records_in_time_range([(10, 'S1', 'OK', 50), (20, 'S2', 'OK', 60), (30, 'S1', 'WARN', 80)], 15, 30), records_in_time_range([(10, 'S1', 'OK', 50)], 30, 10)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Inclusive window slice and inverted bounds",
                    "expr": "[records_in_time_range([(10, 'S1', 'OK', 50), (20, 'S2', 'OK', 60), (30, 'S1', 'WARN', 80)], 15, 30), records_in_time_range([(10, 'S1', 'OK', 50)], 30, 10)]"
                  }
                ]
              },
              "fn": "records_in_time_range"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w14-chk-v2-q1",
              "course_id": "dsa",
              "week": 14,
              "w": 14,
              "topic": "dsa_w14_capstone",
              "topicId": "dsa_w14_capstone",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Size-k Heap vs Full Sort for Top-k",
              "q": "When finding the `k = 5` hottest readings out of `n = 500,000` logs, why does a size-`k` min-heap (`O(n log k)`) beat sorting the entire array (`O(n log n)`)?",
              "prompt": "When finding the `k = 5` hottest readings out of `n = 500,000` logs, why does a size-`k` min-heap (`O(n log k)`) beat sorting the entire array (`O(n log n)`)?",
              "code": "",
              "starter_code": "",
              "options": [
                "Because the heap only holds k items (each push/pop does O(log k) work and uses O(k) extra memory instead of sorting all n records)",
                "Because heapq sorts in O(1) total time",
                "Because Python's sorted() cannot handle tuples",
                "Because a min-heap requires no comparisons"
              ],
              "skills": [
                "heap_pq",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w14-chk-v2-q2",
              "course_id": "dsa",
              "week": 14,
              "w": 14,
              "topic": "dsa_w14_capstone",
              "topicId": "dsa_w14_capstone",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Four Measurement Tools in a Capstone Report",
              "q": "What does PyQuest's estimated operation cost model provide in a capstone comparison?",
              "prompt": "What does PyQuest's estimated operation cost model provide in a capstone comparison?",
              "code": "",
              "starter_code": "",
              "options": [
                "Exact STM32 microcontroller clock-cycle certification",
                "Formal mathematical proof of Big-O for infinite n",
                "Repeatable empirical scaling evidence across tested input sizes n, complementing analytical Big-O and batched time.perf_counter() timings",
                "A replacement for unit tests and edge-case asserts"
              ],
              "skills": [
                "benchmark"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w14-chk-v2-c1",
              "course_id": "dsa",
              "week": 14,
              "w": 14,
              "topic": "dsa_w14_capstone",
              "topicId": "dsa_w14_capstone",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement top_k_hottest(records, k)",
              "prompt": "Implement `top_k_hottest(records, k) -> list` using `heapq` returning up to `k` records `(ts_ms, sensor_id, level, temp_c)` with highest `temp_c` ordered hottest-first (`[]` if `k <= 0`).",
              "task": "Implement `top_k_hottest(records, k) -> list` using `heapq` returning up to `k` records `(ts_ms, sensor_id, level, temp_c)` with highest `temp_c` ordered hottest-first (`[]` if `k <= 0`).",
              "skills": [
                "heap_pq"
              ],
              "starter": "import heapq\n\ndef top_k_hottest(records, k):\n    pass\n",
              "starter_code": "import heapq\n\ndef top_k_hottest(records, k):\n    pass\n",
              "tests": [
                {
                  "name": "Top 2 hottest descending and k <= 0",
                  "expr": "[[r[3] for r in top_k_hottest([(1, 'S1', 'OK', 60.0), (2, 'S2', 'CRIT', 92.5), (3, 'S3', 'WARN', 81.0)], 2)], top_k_hottest([(1, 'S1', 'OK', 60.0)], 0)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Top 2 hottest descending and k <= 0",
                    "expr": "[[r[3] for r in top_k_hottest([(1, 'S1', 'OK', 60.0), (2, 'S2', 'CRIT', 92.5), (3, 'S3', 'WARN', 81.0)], 2)], top_k_hottest([(1, 'S1', 'OK', 60.0)], 0)]"
                  }
                ]
              },
              "fn": "top_k_hottest"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    }
  ],
  "coach": {
    "topics": {
      "trees": {
        "title": "Binary Trees & Traversals (Pre / In / Post / Level)",
        "week": "Week 10",
        "concept": "A binary tree links `TreeNode(value, left=None, right=None)` nodes hierarchically. Pre-order (`Root-Left-Right`), In-order (`Left-Root-Right`), Post-order (`Left-Right-Root`), and Level-order (BFS with `collections.deque`) each visit every node once in O(n) time. Canonical height counts edges on the longest root-to-leaf path: `tree_height(None) == -1` and a single leaf has height `0`.",
        "example": "from collections import deque\n\nclass TreeNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef tree_height(root):\n    if root is None:\n        return -1\n    return 1 + max(tree_height(root.left), tree_height(root.right))\n",
        "mistake": "Returning `0` for `tree_height(None)` (making a leaf height `1` instead of `0`), using `list.pop(0)` in level-order, or recomputing `tree_height()` at every node (O(n^2)).",
        "strategy": "Always write the `if root is None:` base case first (`-1` for height, `0` for counts, `[]` for lists) and match traversal order to top-down (pre), sorted/infix (in), bottom-up (post), or layer-by-layer (level)."
      },
      "bst": {
        "title": "Binary Search Trees: Invariant, Delete & O(h) Shape Sensitivity",
        "week": "Week 11",
        "concept": "A Binary Search Tree keeps all keys in `node.left < node.value < all keys in node.right`, so `inorder()` yields sorted keys. Search, insert, and delete take O(h) time: O(log n) when balanced, but O(n) worst-case if sorted keys build a degenerate chain. Deleting a 2-child node replaces its value with its in-order successor (the leftmost node in `node.right`).",
        "example": "class BSTNode:\n    def __init__(self, value, left=None, right=None):\n        self.value = value\n        self.left = left\n        self.right = right\n\ndef bst_contains(root, target):\n    cur = root\n    while cur is not None:\n        if target == cur.value:\n            return True\n        cur = cur.left if target < cur.value else cur.right\n    return False\n",
        "mistake": "Assuming an unbalanced BST is always O(log n), validating only immediate children instead of global `(low, high)` bounds, or replacing a 2-child node with `node.right` instead of the leftmost node in `node.right`.",
        "strategy": "Always state BST bounds as O(h) (`O(log n)` balanced / `O(n)` worst-case), build from sorted data via midpoint splitting `bst_from_sorted`, and trace 0-, 1-, and 2-child delete cases carefully."
      },
      "graphs": {
        "title": "Graphs: Adjacency List vs Matrix, BFS & DFS",
        "week": "Week 12",
        "concept": "An adjacency list (`self.adj = {}`) stores sparse networks in O(V + E) memory and runs BFS/DFS in O(V + E) expected time using a `set` for `visited` (O(1) expected checks), whereas an adjacency matrix takes O(V^2) space and traversal time. BFS uses a FIFO `collections.deque` (level by level); DFS uses a LIFO stack or recursion.",
        "example": "from collections import deque\n\ndef bfs(adj, start):\n    if start not in adj:\n        return []\n    visited = {start}\n    queue = deque([start])\n    out = []\n    while queue:\n        u = queue.popleft()\n        out.append(u)\n        for nbr in adj[u]:\n            if nbr not in visited:\n                visited.add(nbr)\n                queue.append(nbr)\n    return out\n",
        "mistake": "Marking BFS vertices visited after `popleft()` instead of ON ENQUEUE (`bfs_visited_late` duplicate flooding), or using a `list` for `visited` / `queue.pop(0)` (degrading to O(V^2)).",
        "strategy": "Always add `start` to `visited` before the loop, mark `visited.add(nbr)` immediately when enqueuing, and test cycles plus isolated vertices."
      },
      "grid_bfs": {
        "title": "Robot Occupancy Grid: Unweighted 4-Neighbor BFS",
        "week": "Week 13",
        "concept": "A 2D occupancy grid (`0` = free, `1` = obstacle) acts as an implicit graph where each cell has up to 4 orthogonal neighbors. BFS with `collections.deque` and a `parent` dictionary guarantees the minimum-move path on unweighted grids in O(R * C) expected time. Weighted terrain costs (Dijkstra and A*) are covered in Year 3 Algorithm Analysis (AA).",
        "example": "def free_neighbors(grid, r, c):\n    rows, cols = len(grid), len(grid[0])\n    out = []\n    for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:\n        nr, nc = r + dr, c + dc\n        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:\n            out.append((nr, nc))\n    return out\n",
        "mistake": "Skipping bounds checks (allowing Python negative indices to wrap across the grid!), forgetting blocked start/goal or `start == goal`, or applying unweighted BFS to weighted terrain costs.",
        "strategy": "Check `0 <= nr < rows and 0 <= nc < cols` first, use `parent = {start: None}` as both visited check and back-pointer map, and reconstruct by walking `parent` backward then reversing."
      },
      "capstone": {
        "title": "Capstone Systems: Multi-Structure Design & Honest Benchmarks",
        "week": "Week 14",
        "concept": "Real mechatronics subsystems combine specialized data structures: a `dict` bucket index (`O(1)` expected by ID), a sorted timestamp array with `bisect` (`O(log n + k)` range queries), and a size-`k` `heapq` heap (`O(n log k)` top-k alerts). Always report upfront indexing/sorting costs honestly alongside query speedups.",
        "example": "from bisect import bisect_left, bisect_right\n\ndef count_in_window(sorted_ts, t_lo, t_hi):\n    if t_lo > t_hi:\n        return 0\n    return bisect_right(sorted_ts, t_hi) - bisect_left(sorted_ts, t_lo)\n",
        "mistake": "Hiding O(n log n) sort time when benchmarking against a single linear scan, or treating finite Complexity Lab runs as a mathematical Big-O proof or MCU real-time guarantee.",
        "strategy": "Justify each structure from its access pattern, account for build + query costs together, and combine analytical Big-O with PyQuest's estimated operation cost model and batched `time.perf_counter()` measurements."
      }
    },
    "weekToTopics": {
      "dsa_w10_trees": [
        "trees",
        "stack_queue",
        "big_o"
      ],
      "dsa_w11_bst": [
        "bst",
        "trees",
        "benchmark"
      ],
      "dsa_w12_graphs": [
        "graphs",
        "stack_queue",
        "big_o"
      ],
      "dsa_w13_grid_bfs": [
        "grid_bfs",
        "graphs",
        "stack_queue"
      ],
      "dsa_w14_capstone": [
        "capstone",
        "benchmark",
        "big_o"
      ]
    }
  }
};

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.dsa = packData.dsa || {};
  packData.dsa.bankW10W14 = deepFreeze(DATA);
})();
