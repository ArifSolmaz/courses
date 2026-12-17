"""Visible self-checks for Week 10 assignment.
Run with:
  macOS/Linux: python3 test_w10.py
  Windows:     python test_w10.py
"""
import sys
import w10_starter as w10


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

    # Part B.1: MinHeap class
    mh = w10.MinHeap()
    for val in [30, 15, 45, 10, 22]:
        mh.push(val)
    check("B1 size after 5 pushes", mh.size(), 5)
    check("B1 peek min", mh.peek(), 10)
    check("B1 pop_min 1st", mh.pop_min(), 10)
    check("B1 pop_min 2nd", mh.pop_min(), 15)
    check("B1 size after 2 pops", mh.size(), 3)

    # Part B.2: heapsort_descending
    raw = [18, 42, 7, 42, 31, 9]
    snap = raw.copy()
    desc_out = w10.heapsort_descending(raw)
    check("B2 descending & preserves caller list", [desc_out, raw], [[42, 42, 31, 18, 9, 7], snap])
    check("B2 empty -> []", w10.heapsort_descending([]), [])

    # Part B.3: kth_largest_reading
    check("B3 1st largest", w10.kth_largest_reading([14, 92, 31, 67, 19], 1), 92)
    check("B3 3rd largest", w10.kth_largest_reading([14, 92, 31, 67, 19], 3), 31)
    check("B3 out of range k=6 -> None", w10.kth_largest_reading([14, 92, 31], 6), None)

    # Part C: schedule_controller_alarms
    events = [
        ["PUSH", 3, "TEMP"],
        ["PUSH", 3, "COOLANT"],
        ["POP"],
        ["PUSH", 1, "ESTOP"],
        ["POP"],
        ["POP"],
        ["POP"],
    ]
    check("C FIFO tie-break + urgency dispatch", w10.schedule_controller_alarms(events), ["TEMP", "ESTOP", "COOLANT"])

    print(f"Summary: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run_tests())
