"""Python 3 reference step emitters for Week 1 animations.
Outputs JSON trace sequences so verify_animations.cjs can assert full step-by-step
equivalence with anim-w1.js.
"""
import json
import sys


def build_memory_trace(src):
    steps = []
    writes = 0
    obj1 = None
    obj2 = None
    refs = {"a": None, "b": None, "c": None}

    def snap(line, op):
        steps.append({
            "line": line,
            "op": op,
            "indices": {},
            "vars": dict(refs),
            "counters": {"Steps": len(steps) + 1, "Writes": writes},
            "state": {
                "refs": dict(refs),
                "objects": {
                    "obj1": list(obj1) if obj1 is not None else None,
                    "obj2": list(obj2) if obj2 is not None else None,
                },
            },
        })

    obj1 = list(src)
    refs["a"] = "obj1"
    writes += 1
    snap(1, "alloc_bind")

    refs["b"] = "obj1"
    writes += 1
    snap(2, "alias_bind")

    obj1[1] = 99
    writes += 1
    snap(3, "mutate_alias")

    obj2 = obj1.copy()
    refs["c"] = "obj2"
    writes += 1
    snap(4, "copy_bind")

    obj2[0] = 15
    writes += 1
    snap(5, "mutate_copy")
    return steps


def build_loop_trace(temps):
    limit = 26
    steps = []
    comps = 0
    reads = 0

    best_max = temps[0]
    reads += 1
    above_count = 0
    active_idx = None
    val = None

    def snap(line, op):
        steps.append({
            "line": line,
            "op": op,
            "indices": {"i": active_idx},
            "vars": {
                "best_max": best_max,
                "above_count": above_count,
                "val": val,
                "limit": limit,
            },
            "counters": {"Comparisons": comps, "Reads": reads},
            "state": {
                "temps": list(temps),
                "i": active_idx,
                "val": val,
                "best_max": best_max,
                "above_count": above_count,
                "limit": limit,
            },
        })

    snap(3, "init_max")
    snap(4, "init_count")

    for i in range(len(temps)):
        active_idx = i
        val = temps[i]
        reads += 1
        snap(6, "read_item")

        comps += 1
        if val > best_max:
            best_max = val
            snap(8, "update_max")
        else:
            snap(7, "keep_max")

        comps += 1
        if val > limit:
            above_count = above_count + 1
            snap(10, "inc_above")
        else:
            snap(9, "skip_above")

    active_idx = None
    snap(11, "loop_done")
    return steps


def build_function_trace(readings):
    gain = 2
    steps = []
    writes = 0
    scaled = None
    active_x = None
    calibrated = None

    def snap(line, op):
        steps.append({
            "line": line,
            "op": op,
            "indices": {},
            "vars": {
                "readings": list(readings),
                "scaled": list(scaled) if scaled is not None else None,
                "x": active_x,
                "calibrated": list(calibrated) if calibrated is not None else None,
            },
            "counters": {"Writes": writes},
            "state": {
                "readings": list(readings),
                "scaled": list(scaled) if scaled is not None else None,
                "x": active_x,
                "calibrated": list(calibrated) if calibrated is not None else None,
                "gain": gain,
            },
        })

    snap(6, "caller_list")
    scaled = []
    writes += 1
    snap(2, "fn_init")

    for x in readings:
        active_x = x
        scaled.append(x * gain)
        writes += 1
        snap(4, "fn_append")

    active_x = None
    calibrated = list(scaled)
    writes += 1
    snap(5, "fn_return")
    return steps


if __name__ == "__main__":
    payload = json.loads(sys.stdin.read())
    kind = payload["kind"]
    arr = payload["input"]
    if kind == "memory":
        print(json.dumps(build_memory_trace(arr)))
    elif kind == "loop":
        print(json.dumps(build_loop_trace(arr)))
    elif kind == "function":
        print(json.dumps(build_function_trace(arr)))
    else:
        raise SystemExit(f"Unknown kind: {kind}")
