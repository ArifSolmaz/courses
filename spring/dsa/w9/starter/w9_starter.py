# Week 9 Assignment — Starter File (Trees & Binary Search Trees)
# Allowed Python constructs: Weeks 1-9 only (TreeNode, recursion, collections.deque).
from collections import deque

STUDENT_ID = ""

# --- Part A (40 pts): BST trace from last 4 digits d1, d2, d3, d4 ---
# Insert IN ORDER: keys = [40 + d1, 20 + d2, 60 + d3, 10 + d4, 30 + d1, 50 + d2]
PART_A_INORDER = []
PART_A_LEVELORDER = []


class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


# --- Part B (60 pts): One core function ---
def count_leaves(root):
    """Return the integer number of leaf nodes (no left and no right child)."""
    # TODO: Handle None, leaf node, and recurse left + right
    return -1


# --- Part C (Optional bonus, up to +10 pts; total capped at 100) ---
def is_valid_bst(root):
    """Optional bonus helper: return True iff tree satisfies strict BST order."""
    return None


def bst_kth_smallest(root, k):
    """Optional bonus helper: return k-th smallest key (1-indexed) in a BST."""
    return -999999


def analyze_link_tree(root):
    """Optional bonus: return {'total_nodes': int, 'max_depth': int, 'level_order': list}."""
    return None
