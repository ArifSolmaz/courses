"""Visible self-checks for Week 7 assignment (Core Part B + Optional Bonus Part C).
Run with:
  macOS/Linux: python3 test_w7.py
  Windows:     python test_w7.py
"""
import sys
import w7_starter as s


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

    # Part B (Core, 60 pts): count_occurrences_rec
    check("B full list", s.count_occurrences_rec([4, 7, 4, 2, 4], 0, 4), 3)
    check("B from idx=2", s.count_occurrences_rec([4, 7, 4, 2, 4], 2, 4), 2)
    check("B missing value", s.count_occurrences_rec([5, 5, 5], 0, 9), 0)
    check("B empty list", s.count_occurrences_rec([], 0, 1), 0)

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    got = s.merge_k_streams([[10, 30], [20, 40], [15, 25]])
    if got == [10, 15, 20, 25, 30, 40]:
        print("[PASS] Bonus C merge_k_streams")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): got {got!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
