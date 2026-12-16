"""Visible self-checks for Week 1 assignment.
Run with:
  macOS/Linux: python3 test_w1.py
  Windows:     python test_w1.py
"""
import sys
import w1_starter as s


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

    # Part B.1: longest_overheat_streak
    check("B1 normal streak", s.longest_overheat_streak([20, 30, 31, 25, 32, 33, 34], 28), 3)
    check("B1 none above limit", s.longest_overheat_streak([20, 21, 22], 25), 0)
    check("B1 empty list", s.longest_overheat_streak([], 25), 0)

    # Part B.2: clamp_readings_copy
    raw = [18.0, 25.0, 42.0]
    clamped = s.clamp_readings_copy(raw, 20.0, 40.0)
    check("B2 clamped values", clamped, [20.0, 25.0, 40.0])
    check("B2 input unchanged (with valid output)", [clamped, raw], [[20.0, 25.0, 40.0], [18.0, 25.0, 42.0]])

    # Part B.3: count_sudden_jumps
    check("B3 jumps mixed", s.count_sudden_jumps([20.0, 21.0, 25.0, 21.5], 2.5), 2)
    check("B3 single reading", s.count_sudden_jumps([10.0], 1.0), 0)
    check("B3 empty list", s.count_sudden_jumps([], 1.0), 0)

    # Part C: bioreactor_report (smoke check on small sample)
    sample = [36.0, 40.0, 40.2, 34.0]
    rep = s.bioreactor_report(sample, 35.0, 39.0, 2.0)
    check("C sample report", rep, [3, 2, 2])

    print(f"\nSummary: {passed} passed, {failed} failed.")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
