"""Visible self-checks for Week 2 assignment.
Run with:
  macOS/Linux: python3 test_w2.py
  Windows:     python test_w2.py
"""
import sys
import w2_starter as s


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

    # Part B.1: count_close_pairs
    check("B1 mixed pairs", s.count_close_pairs([10.0, 11.5, 18.0, 12.0], 2.0), 3)
    check("B1 single item", s.count_close_pairs([5.0], 1.0), 0)
    check("B1 empty list", s.count_close_pairs([], 1.0), 0)

    # Part B.2: steps_to_threshold
    check("B2 base-2 halving", s.steps_to_threshold(32, 2, 1), 5)
    check("B2 base-3 to target 4", s.steps_to_threshold(100, 3, 4), 3)
    check("B2 already <= stop", s.steps_to_threshold(5, 2, 5), 0)

    # Part B.3: max_sensors_in_budget
    check("B3 linear 5*n <= 1000", s.max_sensors_in_budget(1000, "linear"), 200)
    check("B3 quadratic n*n <= 1000", s.max_sensors_in_budget(1000, "quadratic"), 31)
    check("B3 exponential 2**n <= 1000", s.max_sensors_in_budget(1000, "exponential"), 9)

    # Part C: controller_feasibility_report
    batch = [4, 8, 20, 40, 100]
    check("C small batch 1us/op, 1000us", s.controller_feasibility_report(batch, 1, 1000), [5, 3, 31])

    print(f"\nSummary: {passed} passed, {failed} failed.")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
