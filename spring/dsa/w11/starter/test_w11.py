"""Visible self-checks for Week 11 assignment.
Run with:
  macOS/Linux: python3 test_w11.py
  Windows:     python test_w11.py
"""
import sys
import w11_starter as w11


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

    # Part B (Core, 60 pts): bfs_reachable_count
    g = {0: [1, 2], 1: [0, 2], 2: [0, 1], 3: [4], 4: [3]}
    check("B1 component of 0 has 3 nodes", w11.bfs_reachable_count(g, 0), 3)
    check("B2 component of 3 has 2 nodes", w11.bfs_reachable_count(g, 3), 2)
    check("B3 missing start returns 0", w11.bfs_reachable_count(g, 99), 0)

    print(f"Core: {passed} passed, {failed} failed")
    status = int(failed > 0)
    passed = failed = 0

    # Part C (Optional bonus, +10 pts)
    nodes = [0, 1, 2, 3]
    edges = [[0, 1, 2], [0, 2, 7], [1, 2, 1], [1, 3, 9], [2, 3, 2]]
    try:
        check("C (bonus) weighted route 0 -> 3", w11.route_agv_with_cost(nodes, edges, 0, 3), (5, [0, 1, 2, 3]))
    except Exception as exc:
        failed += 1
        print(f"Bonus incomplete: {exc}")
    try:
        check("C (bonus) start == goal -> (0, [start])", w11.route_agv_with_cost(nodes, edges, 2, 2), (0, [2]))
    except Exception as exc:
        failed += 1
        print(f"Bonus incomplete: {exc}")

    print(f"Optional bonus: {passed} passed, {failed} failed")
    return status


if __name__ == "__main__":
    sys.exit(run_tests())
