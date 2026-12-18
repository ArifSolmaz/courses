"""Visible self-checks for Week 5 assignment.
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

    # Part B.1 evaluate_rpn
    check("B1 RPN subtraction order", s.evaluate_rpn(["10", "3", "-", "2", "*"]), 14)
    check("B1 RPN empty", s.evaluate_rpn([]), None)

    # Part B.2 CommandRingQueue (refuse policy)
    cq = s.CommandRingQueue(3)
    res_seq = [cq.enqueue("G0"), cq.enqueue("G1"), cq.enqueue("M3"), cq.enqueue("G2"), cq.size()]
    check("B2 enqueue 4th refused + size 3", res_seq, [True, True, True, False, 3])
    pop_seq = [cq.dequeue(), cq.dequeue(), cq.enqueue("G2"), cq.dequeue(), cq.dequeue()]
    check("B2 wrap-around FIFO dequeue", pop_seq, ["G0", "G1", True, "M3", "G2"])

    empty_raised = False
    try:
        cq.dequeue()
    except IndexError:
        empty_raised = True
    check("B2 empty dequeue raises IndexError", empty_raised, True)

    # Part B.3 drain_until_stop
    dq = deque(["G0", "G1", "STOP", "M3", "M5"])
    ran = s.drain_until_stop(dq)
    check("B3 drains before STOP and leaves trailing items", [ran, list(dq)], [["G0", "G1"], ["M3", "M5"]])

    # Part C smooth_distance_stream
    avgs = s.smooth_distance_stream(s.CNC_FLOW_W5, 4)
    check("C moving average stream length + values", avgs, [20.0, 30.0, 40.0, 50.0, 70.0, 75.0, 80.0, 90.0])

    print(f"\nSummary: {passed} passed, {failed} failed.")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
