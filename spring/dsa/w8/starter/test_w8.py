"""Visible self-checks for Week 8 assignment.
Run with:
  macOS/Linux: python3 test_w8.py
  Windows:     python test_w8.py
"""
import sys
import w8_starter as w8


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

    # Part B.1: duplicate CAN ID check via set
    check("B1 has duplicate", w8.has_duplicate_can_id([104, 208, 104, 315]), True)
    check("B1 all distinct", w8.has_duplicate_can_id([104, 208, 315]), False)
    check("B1 empty list", w8.has_duplicate_can_id([]), False)

    # Part B.2: invert dictionary
    inv = w8.invert_unique_handlers({104: "STEER", 208: "BRAKE"})
    check("B2 inverted", inv, {"STEER": 104, "BRAKE": 208})
    check("B2 empty", w8.invert_unique_handlers({}), {})

    # Part B.3: LinearProbeTable (insert + search ONLY, no tombstones)
    tbl = w8.LinearProbeTable(7)
    check("B3 put 14 -> slot 0", tbl.put(14), 0)
    check("B3 put 21 -> collides to slot 1", tbl.put(21), 1)
    check("B3 put 9 -> slot 2", tbl.put(9), 2)
    check("B3 put 28 -> clusters to slot 3", tbl.put(28), 3)
    check("B3 search 28 -> [True, 4]", tbl.search(28), [True, 4])
    check("B3 search missing 35 stops at None -> [False, 5]", tbl.search(35), [False, 5])

    # Part C: CAN-bus error counts & unknown IDs
    frames = [
        [104, "OK"],
        [208, "ERR"],
        [208, "ERR"],
        [999, "ERR"],
        [999, "OK"],
        [402, "WARN"],
    ]
    res = w8.analyze_can_log(frames, {104, 208, 402})
    check("C error_counts", res.get("error_counts") if isinstance(res, dict) else None, {208: 2, 999: 1})
    check("C unknown_ids", res.get("unknown_ids") if isinstance(res, dict) else None, [999])

    print(f"Summary: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run_tests())
