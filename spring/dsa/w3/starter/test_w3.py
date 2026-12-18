"""Visible self-checks for Week 3 assignment.
Run with:
  macOS/Linux: python3 test_w3.py
  Windows:     python test_w3.py
"""
import sys
import w3_starter as s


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
    check("B1 mixed range", s.count_in_range_linear([10, 25, 15, 30, 20], 15, 25), 3)
    check("B1 empty", s.count_in_range_linear([], 0, 100), 0)

    # Part B.2
    check("B2 descending found", s.binary_search_descending([90, 75, 60, 45, 30, 15], 45), 3)
    check("B2 descending missing", s.binary_search_descending([90, 75, 60, 45, 30, 15], 50), -1)

    # Part B.3
    check("B3 first >= target exact", s.first_ge_index([10, 20, 20, 30, 40], 20), [1, 3])
    check("B3 first >= target above all", s.first_ge_index([10, 20, 30], 50), [3, 2])

    # Part C
    check("C exact 25C (10000 ohm)", s.lookup_thermistor_temp(s.THERMISTOR_OHMS, s.THERMISTOR_TEMPS_C, 10000), 25)
    check("C nearest neighbor 3100 -> 55C", s.lookup_thermistor_temp(s.THERMISTOR_OHMS, s.THERMISTOR_TEMPS_C, 3100), 55)
    check("C high resistance clamp -> 0C", s.lookup_thermistor_temp(s.THERMISTOR_OHMS, s.THERMISTOR_TEMPS_C, 40000), 0)

    print(f"\nSummary: {passed} passed, {failed} failed.")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
