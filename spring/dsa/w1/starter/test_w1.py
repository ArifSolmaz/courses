"""Visible self-checks for Week 1 assignment. Run with: python3 test_w1.py"""

import w1_starter as s


def run_tests():
    # Part B.1: longest_overheat_streak
    assert s.longest_overheat_streak([20, 30, 31, 25, 32, 33, 34], 28) == 3
    assert s.longest_overheat_streak([20, 21, 22], 25) == 0
    assert s.longest_overheat_streak([], 25) == 0

    # Part B.2: clamp_readings_copy
    raw = [18.0, 25.0, 42.0]
    clamped = s.clamp_readings_copy(raw, 20.0, 40.0)
    assert clamped == [20.0, 25.0, 40.0]
    assert raw == [18.0, 25.0, 42.0], "clamp_readings_copy must not mutate input!"

    # Part B.3: count_sudden_jumps
    assert s.count_sudden_jumps([20.0, 21.0, 25.0, 21.5], 2.5) == 2
    assert s.count_sudden_jumps([10.0], 1.0) == 0
    assert s.count_sudden_jumps([], 1.0) == 0

    # Part C: bioreactor_report (smoke check on small sample)
    sample = [36.0, 40.0, 40.2, 34.0]
    rep = s.bioreactor_report(sample, 35.0, 39.0, 2.0)
    assert len(rep) == 3
    assert rep == [3, 2, 2]

    print("All visible Week 1 tests passed!")


if __name__ == "__main__":
    run_tests()
