"""Visible self-checks for Week 3 assignment (Core Part B + Optional Bonus Part C).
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

    # Part B (Core, 60 pts): binary_search_descending
    desc = [90, 75, 60, 45, 30, 15]
    check("B middle hit", s.binary_search_descending(desc, 45), 3)
    check("B first element", s.binary_search_descending(desc, 90), 0)
    check("B last element", s.binary_search_descending(desc, 15), 5)
    check("B missing element", s.binary_search_descending(desc, 50), -1)
    check("B empty list", s.binary_search_descending([], 10), -1)

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    rep = s.lookup_thermistor_temp(s.THERMISTOR_OHMS, s.THERMISTOR_TEMPS_C, 10000)
    if rep == 25:
        print("[PASS] Bonus C exact thermistor lookup")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): expected 25, got {rep!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
