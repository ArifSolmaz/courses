"""Visible self-checks for Week 6 assignment.
Run with:
  macOS/Linux: python3 test_w6.py
  Windows:     python test_w6.py
"""
import sys
import w6_starter as s


def to_list(head):
    out = []
    cur = head
    guard = 0
    while cur is not None and guard < 100:
        out.append(cur.val)
        cur = cur.next
        guard = guard + 1
    return out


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

    # Part B.1
    ch = make_chain([10, 25, 40, 25])
    check("B1 find first match", s.find_waypoint(ch, 25), [1, 25])
    check("B1 missing target", s.find_waypoint(ch, 99), [-1, None])

    # Part B.2
    h2 = s.insert_before_target(make_chain([10, 20, 30]), 20, 99)
    h2 = s.insert_before_target(h2, 10, 5)
    check("B2 insert before head and middle", to_list(h2), [5, 10, 99, 20, 30])
    check("B2 missing target preserves chain", to_list(s.insert_before_target(make_chain([10, 20]), 77, 5)), [10, 20])

    # Part B.3
    h3 = s.remove_out_of_bounds(make_chain([-5, 999, 100, 120, -1, 140]), 50, 150)
    check("B3 strips leading/middle invalid nodes", to_list(h3), [100, 120, 140])
    check("B3 all invalid returns None", s.remove_out_of_bounds(make_chain([-1, 500]), 0, 100), None)

    # Part C
    route = s.update_robot_route(s.WAYPOINTS_W6, 100, 200, 120, 124)
    check("C cleans invalid stops & splices detour", route, [105, 112, 120, 124, 128, 135, 142])

    print(f"\nSummary: {passed} passed, {failed} failed.")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
