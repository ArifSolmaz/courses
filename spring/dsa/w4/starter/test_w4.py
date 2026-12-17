"""Visible self-checks for Week 4 assignment.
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

    # Part B.1
    orig = [42, 18, 36, 11, 25]
    res = s.selection_sort_stats(orig)
    check("B1 sorted + counts without mutating orig", [res, orig], [[[11, 18, 25, 36, 42], 10, 3], [42, 18, 36, 11, 25]])

    # Part B.2
    win = [102, 890, 104, 105, 103]
    med = s.window_median(win)
    check("B2 median removes 890 spike without mutating win", [med, win], [104, [102, 890, 104, 105, 103]])
    check("B2 empty -> None", s.window_median([]), None)

    # Part B.3
    raw = [85, 120, 60, 105, 100, 45]
    check("B3 filter >= 100 ascending", s.sort_above_threshold(raw, 100), [100, 105, 120])

    # Part C
    filtered5 = s.median_filter_signal(s.DISTANCE_SPIKES_W4, 5)
    check("C output length", len(filtered5), 16)
    check("C first spike 890 removed", filtered5[0], 106)
    check("C drop spike 12 removed", filtered5[10], 114)

    print(f"\nSummary: {passed} passed, {failed} failed.")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
