"""Visible self-checks for Week 9 assignment (Core Part B + Optional Bonus Part C).
Run with:
  macOS/Linux: python3 test_w9.py
  Windows:     python test_w9.py
"""
import sys
import w9_starter as s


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

    # Part B (Core, 60 pts): count_leaves
    t = s.TreeNode(40, s.TreeNode(20, s.TreeNode(10), s.TreeNode(30)), s.TreeNode(60))
    check("B balanced tree 3 leaves", s.count_leaves(t), 3)
    check("B single node leaf", s.count_leaves(s.TreeNode(5)), 1)
    check("B empty None", s.count_leaves(None), 0)
    stick = s.TreeNode(1, None, s.TreeNode(2, None, s.TreeNode(3)))
    check("B stick has 1 leaf", s.count_leaves(stick), 1)

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    res = s.analyze_link_tree(s.TreeNode("base"))
    if res == {"total_nodes": 1, "max_depth": 0, "level_order": ["base"]}:
        print("[PASS] Bonus C analyze_link_tree")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): got {res!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
