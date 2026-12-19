"""Visible self-checks for Week 5 assignment (Core Part B + Optional Bonus Part C).
Run with:
  macOS/Linux: python3 test_w5.py
  Windows:     python test_w5.py
"""
from collections import deque
import sys
import w5_starter as s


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

    # Part B (Core, 60 pts): drain_until_stop
    dq = deque(["G0", "G1", "STOP", "M3", "M5"])
    res = s.drain_until_stop(dq)
    check("B drain before STOP", [res, list(dq)], [["G0", "G1"], ["M3", "M5"]])

    dq2 = deque(["STOP", "G0"])
    res2 = s.drain_until_stop(dq2)
    check("B leading STOP", [res2, list(dq2)], [[], ["G0"]])

    dq3 = deque(["A", "B"])
    res3 = s.drain_until_stop(dq3)
    check("B no STOP drains all", [res3, list(dq3)], [["A", "B"], []])

    check("B empty deque", s.drain_until_stop(deque()), [])

    print(f"\nCore Summary: {passed} passed, {failed} failed.")

    # Part C (Optional Bonus, up to +10 pts)
    got = s.smooth_distance_stream(s.CNC_FLOW_W5, 4)
    if got == [20.0, 30.0, 40.0, 50.0, 70.0, 75.0, 80.0, 90.0]:
        print("[PASS] Bonus C smooth_distance_stream")
    else:
        print(f"[SKIP/FAIL] Bonus C (optional): got {got!r}")

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
