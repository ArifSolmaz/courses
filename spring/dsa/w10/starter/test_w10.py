"""Visible self-checks for Week 10 assignment (Core Part B + Optional Bonus Part C).
Run with:
  macOS/Linux: python3 test_w10.py
  Windows:     python test_w10.py
"""
import sys
import w10_starter as s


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

    # Part B (Core, 60 pts): kth_largest_reading
    arr = [55, 12, 88, 34, 88, 19, 62]
    check("B k=1 largest", s.kth_largest_reading(arr, 1), 88)
    check("B k=4 middle", s.kth_largest_reading(arr, 4), 55)
    check("B k=7 smallest", s.kth_largest_reading(arr, 7), 12)
    check("B k=0 invalid", s.kth_largest_reading(arr, 0), None)
    check("B empty list", s.kth_largest_reading([], 1), None)

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    evs = [["PUSH", 5, "A"], ["PUSH", 1, "B"], ["POP"], ["POP"]]
    got = s.schedule_controller_alarms(evs)
    if got == ["B", "A"]:
        print("[PASS] Bonus C schedule_controller_alarms")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): got {got!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
