"""Visible self-checks for Week 9 assignment.
Run with:
  macOS/Linux: python3 test_w9.py
  Windows:     python test_w9.py
"""
import sys
import w9_starter as w9


def _make_bst(vals):
    def ins(node, k):
        if node is None:
            return w9.TreeNode(k)
        if k < node.val:
            node.left = ins(node.left, k)
        elif k > node.val:
            node.right = ins(node.right, k)
        return node

    r = None
    for v in vals:
        r = ins(r, v)
    return r


def run_tests():
    passed = 0
    failed = 0

    def check(name, actual, expected):
        nonlocal passed, failed
        if actual == expected:
            print(f"[PASS] {name}")
            passed += 1
        else:
            print(f"[FAIL] {name}: expected {expected!r}, got {actual!r}")
            failed += 1

    # Part B.1: count_leaves
    t = _make_bst([40, 20, 60, 10, 30, 50, 70])
    check("B1 balanced 4 leaves", w9.count_leaves(t), 4)
    check("B1 empty tree -> 0", w9.count_leaves(None), 0)
    check("B1 single node -> 1", w9.count_leaves(w9.TreeNode(5)), 1)

    # Part B.2: is_valid_bst (must catch deep ancestor violation!)
    check("B2 valid BST", w9.is_valid_bst(t), True)
    bad = w9.TreeNode(50, w9.TreeNode(30, None, w9.TreeNode(60)), w9.TreeNode(70))
    check("B2 deep violation (60 under 30.right of 50)", w9.is_valid_bst(bad), False)
    check("B2 empty tree valid", w9.is_valid_bst(None), True)

    # Part B.3: bst_kth_smallest (1-indexed)
    check("B3 1st smallest == 10", w9.bst_kth_smallest(t, 1), 10)
    check("B3 4th smallest == 40", w9.bst_kth_smallest(t, 4), 40)
    check("B3 out of range k=9 -> None", w9.bst_kth_smallest(t, 9), None)

    # Part C: analyze_link_tree (robot link tree via deque)
    wrist = w9.TreeNode("wrist", w9.TreeNode("left_finger"), w9.TreeNode("right_finger"))
    robot = w9.TreeNode("base", w9.TreeNode("arm", wrist, None), None)
    res = w9.analyze_link_tree(robot)
    check("C total_nodes", res.get("total_nodes") if isinstance(res, dict) else None, 5)
    check("C max_depth", res.get("max_depth") if isinstance(res, dict) else None, 3)
    check(
        "C level_order",
        res.get("level_order") if isinstance(res, dict) else None,
        ["base", "arm", "wrist", "left_finger", "right_finger"],
    )

    print(f"Summary: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run_tests())
