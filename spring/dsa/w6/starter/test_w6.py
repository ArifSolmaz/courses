"""Visible self-checks for Week 6 assignment (Core Part B + Optional Bonus Part C).
Run with:
  macOS/Linux: python3 test_w6.py
  Windows:     python test_w6.py
"""
import sys
import w6_starter as s


def make_chain(vals):
    head = None
    tail = None
    for v in vals:
        n = s.Node(v)
        if head is None:
            head = n
            tail = n
        else:
            tail.next = n
            tail = n
    return head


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

    # Part B (Core, 60 pts): find_waypoint
    h = make_chain([10, 25, 40, 25])
    check("B finds first match", s.find_waypoint(h, 25), [1, 25])
    check("B finds head", s.find_waypoint(h, 10), [0, 10])
    check("B missing value", s.find_waypoint(h, 99), [-1, None])
    check("B empty list None", s.find_waypoint(None, 5), [-1, None])

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    got = s.update_robot_route(s.WAYPOINTS_W6, 100, 200, 120, 124)
    if got == [105, 112, 120, 124, 128, 135, 142]:
        print("[PASS] Bonus C update_robot_route")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): got {got!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
