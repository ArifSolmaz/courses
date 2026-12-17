"""Visible self-checks for Week 7 assignment.
Run with:
  macOS/Linux: python3 test_w7.py
  Windows:     python test_w7.py
"""
import sys
import w7_starter as w7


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

    # Part B.1: recursive count without loops/slicing
    check("B1 empty tail", w7.count_occurrences_rec([4, 7, 4, 2, 4], 5, 4), 0)
    check("B1 multiple matches", w7.count_occurrences_rec([4, 7, 4, 2, 4], 0, 4), 3)
    check("B1 subrange start", w7.count_occurrences_rec([4, 7, 4, 2, 4], 2, 4), 2)

    # Part B.2: descending merge sort without mutating input
    raw = [18, 42, 7, 42, 31]
    snap = raw.copy()
    res_b2 = w7.merge_sort_descending(raw)
    check("B2 descending & non-mutating", (res_b2 == [42, 42, 31, 18, 7] and raw == snap), True)
    check("B2 single & empty edge", (w7.merge_sort_descending([42]) == [42] and w7.merge_sort_descending([]) == []), True)

    # Part B.3: descending Lomuto partition around a[high]
    arr = [15, 40, 22, 35, 10, 25]
    p_idx = w7.partition_descending(arr, 0, len(arr) - 1)
    check("B3 pivot index", p_idx, 2)
    check("B3 pivot value", (0 <= p_idx < len(arr) and arr[p_idx] == 25), True)
    left_ok = (p_idx == 2) and all(arr[k] >= 25 for k in range(0, p_idx))
    right_ok = (p_idx == 2) and all(arr[k] < 25 for k in range(p_idx + 1, len(arr)))
    check("B3 left >= pivot", left_ok, True)
    check("B3 right < pivot", right_ok, True)

    # Part C: merge multi-sensor timestamp streams + find max silent gap
    streams = [
        [410, 465, 520],
        [430, 465, 640],
        [405, 580],
    ]
    merged = w7.merge_k_streams(streams)
    check("C1 merged streams", merged, [405, 410, 430, 465, 465, 520, 580, 640])
    check("C2 max gap", w7.max_silence_gap([640, 405, 520, 410]), 120)
    check("C2 tiny list", w7.max_silence_gap([500]), 0)

    print(f"Summary: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run_tests())
