"""Visible self-checks for Week 4 assignment (Core Part B + Optional Bonus Part C).
Run with:
  macOS/Linux: python3 test_w4.py
  Windows:     python test_w4.py
"""
import sys
import w4_starter as s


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

    # Part B (Core, 60 pts): sort_above_threshold
    raw = [85, 120, 60, 105, 100, 45]
    res = s.sort_above_threshold(raw, 100)
    check("B filter >= 100 ascending", res, [100, 105, 120])
    check("B input unchanged", [res, raw], [[100, 105, 120], [85, 120, 60, 105, 100, 45]])
    check("B empty list", s.sort_above_threshold([], 10), [])
    check("B none above threshold", s.sort_above_threshold([10, 20], 50), [])

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    filtered5 = s.median_filter_signal(s.DISTANCE_SPIKES_W4, 5)
    if len(filtered5) == 16 and filtered5[0] == 106 and filtered5[10] == 114:
        print("[PASS] Bonus C median_filter_signal")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): got {filtered5!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
