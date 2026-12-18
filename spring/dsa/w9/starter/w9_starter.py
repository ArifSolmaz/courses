# Week 9 Assignment — Starter File (Trees & Binary Search Trees)
# Allowed Python constructs: Weeks 1-9 only (TreeNode, recursion, collections.deque).
# Do NOT use tuples, list/dict comprehensions, sorted(), .sort(), sum(), min(), max().
from collections import deque

STUDENT_ID = ""  # Put your student ID string here, e.g. "20241234"

# --- Part A: Personalized Hand Trace (fill in from your own student ID) ---
# Let d1, d2, d3, d4 be the last 4 digits of STUDENT_ID.
# Insert the 6 keys IN ORDER into an initially empty BST:
#   keys = [40 + d1, 20 + d2, 60 + d3, 10 + d4, 30 + d1, 50 + d2]
#
# 1. Record the Pre-Order, In-Order, and Post-Order traversals of this 6-node BST:
PART_A_PREORDER = []
PART_A_INORDER = []
PART_A_POSTORDER = []
# 2. Delete the root key (40 + d1) using its IN-ORDER SUCCESSOR (leftmost node of root.right),
#    then record the Pre-Order traversal of the remaining 5-node BST:
PART_A_AFTER_DELETE_ROOT_PREORDER = []


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


# --- Part B: Binary Tree & BST Coding Variations ---

def count_leaves(root):
    """Return the integer number of leaf nodes (no left and no right child) in root."""
    # TODO: write your code here
    return -1


def is_valid_bst(root):
    """Return True iff the entire binary tree rooted at root satisfies strict BST order.

    Must enforce full subtree bounds (so deep violations like 60 inside 30.right
    under root 50 return False). Empty tree returns True.
    """
    # TODO: write your code here
    return None


def bst_kth_smallest(root, k):
    """Return the k-th smallest integer key (1-indexed) in a valid BST, or None if invalid k."""
    # TODO: write your code here
    return -999999


# --- Part C: Robot Articulated Link Hierarchy (Level-Order BFS via deque) ---

def analyze_link_tree(root):
    """Traverse a binary hierarchy of TreeNode links using collections.deque.

    Return a dict with keys:
      "total_nodes": total node count (0 if root is None)
      "max_depth":   maximum edge depth from root (-1 if root is None, 0 for root-only)
      "level_order": list of node.val in breadth-first level order
    """
    # TODO: write your code here
    return None
