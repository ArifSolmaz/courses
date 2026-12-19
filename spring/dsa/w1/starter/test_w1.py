"""Visible self-checks for Week 1 assignment (Core Part B + Optional Bonus Part C).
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

    # Part B (Core, 60 pts): clamp_readings_copy
    raw = [18.0, 25.0, 42.0]
    clamped = s.clamp_readings_copy(raw, 20.0, 40.0)
    check("B clamped values", clamped, [20.0, 25.0, 40.0])
    check("B input unchanged (with valid output)", [clamped, raw], [[20.0, 25.0, 40.0], [18.0, 25.0, 42.0]])
    check("B boundary values stay unchanged", s.clamp_readings_copy([20.0, 40.0], 20.0, 40.0), [20.0, 40.0])
    check("B empty list", s.clamp_readings_copy([], 0.0, 10.0), [])

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    bonus_sample = [36.0, 40.0, 40.2, 34.0]
    rep = s.bioreactor_report(bonus_sample, 35.0, 39.0, 2.0)
    if rep == [3, 2, 2]:
        print("[PASS] Bonus C sample report")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): expected [3, 2, 2], got {rep!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
