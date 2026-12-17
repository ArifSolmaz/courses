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

    # Part B.1: count_connected_components
    check("B1 two components + isolated vertex", w11.count_connected_components(5, [[0, 1], [1, 2], [3, 4]]), 2)
    check("B1 all isolated", w11.count_connected_components(4, []), 4)

    # Part B.2: bfs_shortest_path
    g = {0: [1, 2], 1: [0, 3], 2: [0, 3], 3: [1, 2, 4], 4: [3], 5: []}
    check("B2 shortest path 0 -> 4", w11.bfs_shortest_path(g, 0, 4), [0, 1, 3, 4])
    check("B2 unreachable 0 -> 5", w11.bfs_shortest_path(g, 0, 5), [])

    # Part B.3: weighted_grid_min_cost
    grid = [
        [1, 5, 5],
        [1, 0, 1],
        [1, 1, 1],
    ]
    check("B3 weighted grid avoids cost-5 top route", w11.weighted_grid_min_cost(grid), 4)
    blocked = [
        [1, 0],
        [0, 1],
    ]
    check("B3 blocked grid returns -1", w11.weighted_grid_min_cost(blocked), -1)

    # Part C: route_agv_with_cost
    nodes = [0, 1, 2, 3]
    edges = [[0, 1, 2], [0, 2, 7], [1, 2, 1], [1, 3, 9], [2, 3, 2]]
    check("C weighted route 0 -> 3", w11.route_agv_with_cost(nodes, edges, 0, 3), (5, [0, 1, 2, 3]))
    check("C start == goal -> (0, [start])", w11.route_agv_with_cost(nodes, edges, 2, 2), (0, [2]))

    print(f"Summary: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run_tests())
