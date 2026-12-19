"""Visible self-checks for Week 2 assignment (Core Part B + Optional Bonus Part C).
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

    # Part B (Core, 60 pts): count_close_pairs
    check("B mixed pairs", s.count_close_pairs([10.0, 11.5, 18.0, 12.0], 2.0), 3)
    check("B exact boundary diff == max_gap", s.count_close_pairs([1.0, 3.0, 5.0], 2.0), 2)
    check("B single item", s.count_close_pairs([5.0], 1.0), 0)
    check("B empty list", s.count_close_pairs([], 1.0), 0)

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    batch = [4, 8, 20, 40, 100]
    rep = s.controller_feasibility_report(batch, 1, 1000)
    if rep == [5, 3, 31]:
        print("[PASS] Bonus C small batch")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): expected [5, 3, 31], got {rep!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
