"""Visible self-checks for Week 8 assignment (Core Part B + Optional Bonus Part C).
Run with:
  macOS/Linux: python3 test_w8.py
  Windows:     python test_w8.py
"""
import sys
import w8_starter as s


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

    # Part B (Core, 60 pts): has_duplicate_can_id
    check("B detects duplicate", s.has_duplicate_can_id([10, 20, 30, 10]), True)
    check("B all distinct", s.has_duplicate_can_id([10, 20, 30, 40]), False)
    check("B empty list", s.has_duplicate_can_id([]), False)
    check("B single item", s.has_duplicate_can_id([7]), False)

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    frames = [[104, "OK"], [208, "ERR"], [901, "WARN"], [208, "ERR"]]
    res = s.analyze_can_log(frames, {104, 208})
    if res == {"error_counts": {208: 2}, "unknown_ids": [901]}:
        print("[PASS] Bonus C analyze_can_log")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): got {res!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
