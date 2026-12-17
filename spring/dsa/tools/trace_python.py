"""Execute arbitrary animation Python code under sys.settrace.

Records the exact sequence of post-execution snapshots for every executed line:
  {
    "line": <1-based line>,
    "scope": "<func or <module>>",
    "vars": { name: value },
    "aliases": { name: "objK" },   # canonical object identity for containers/instances
    "exception": "<ExcName>"       # only present if allow_exception=True & line raises
  }
Zero hardcoded line numbers: the traced lines come strictly from running the
code string shown in the animation's code panel under Python's sys.settrace.
"""
import io
import json
import math
import sys
import types
from collections import deque
from contextlib import redirect_stdout


def _is_tracked_obj(v):
    if isinstance(v, (list, dict, set, deque)):
        return True
    if isinstance(v, (bool, int, float, str, bytes, tuple, range, types.ModuleType, type)) or v is None:
        return False
    return hasattr(v, "__dict__") and not callable(v)


def _get_obj_id(v, id_map, keep_alive):
    py_id = id(v)
    if py_id not in id_map:
        id_map[py_id] = f"obj{len(id_map) + 1}"
        keep_alive.append(v)
    return id_map[py_id]


def _serialize_val(v, id_map, keep_alive, seen=None):
    if seen is None:
        seen = set()
    if isinstance(v, (list, deque)):
        py_id = id(v)
        if py_id in seen:
            return f"<cycle:{_get_obj_id(v, id_map, keep_alive)}>"
        seen.add(py_id)
        out = [_serialize_val(item, id_map, keep_alive, seen) for item in v]
        seen.remove(py_id)
        return out
    if isinstance(v, tuple):
        return [_serialize_val(item, id_map, keep_alive, seen) for item in v]
    if isinstance(v, dict):
        py_id = id(v)
        if py_id in seen:
            return f"<cycle:{_get_obj_id(v, id_map, keep_alive)}>"
        seen.add(py_id)
        out = {str(k): _serialize_val(val, id_map, keep_alive, seen) for k, val in v.items()}
        seen.remove(py_id)
        return out
    if isinstance(v, set):
        return sorted((_serialize_val(x, id_map, keep_alive, seen) for x in v), key=repr)
    if _is_tracked_obj(v):
        oid = _get_obj_id(v, id_map, keep_alive)
        py_id = id(v)
        if py_id in seen:
            return {"__class__": type(v).__name__, "__id__": oid, "__ref__": True}
        seen.add(py_id)
        attrs = {
            k: _serialize_val(val, id_map, keep_alive, seen)
            for k, val in vars(v).items()
            if not k.startswith("_") and not callable(val)
        }
        seen.remove(py_id)
        return {"__class__": type(v).__name__, "__id__": oid, "attrs": attrs}
    if isinstance(v, float) and math.isinf(v):
        return "inf" if v > 0 else "-inf"
    return v


def _snapshot_frame(fr, id_map, keep_alive):
    f_vars = {}
    f_aliases = {}
    for k, v in fr.f_locals.items():
        if k.startswith("_") or callable(v) or isinstance(v, (types.ModuleType, type)):
            continue
        f_vars[k] = _serialize_val(v, id_map, keep_alive)
        if _is_tracked_obj(v):
            f_aliases[k] = _get_obj_id(v, id_map, keep_alive)
    return f_vars, f_aliases


def _snapshot_scopes(stack, id_map, keep_alive):
    merged_vars = {}
    merged_aliases = {}
    call_stack = []
    for fr in stack:
        f_vars, f_aliases = _snapshot_frame(fr, id_map, keep_alive)
        call_stack.append({
            "scope": fr.f_code.co_name,
            "vars": f_vars,
            "aliases": f_aliases,
        })
        for k, val in f_vars.items():
            merged_vars[k] = val
            if k in f_aliases:
                merged_aliases[k] = f_aliases[k]
            elif k in merged_aliases:
                merged_aliases.pop(k, None)
    return merged_vars, merged_aliases, call_stack


def trace_code(src, allow_exception=False):
    steps = []
    stack = []
    id_map = {}
    keep_alive = []
    pending_line = None
    pending_scope = None

    def flush(cur_stack, exc_name=None):
        if pending_line is not None:
            vars_snap, aliases_snap, call_stack = _snapshot_scopes(cur_stack, id_map, keep_alive)
            entry = {
                "line": pending_line,
                "scope": pending_scope,
                "vars": vars_snap,
                "aliases": aliases_snap,
                "call_stack": call_stack,
            }
            if exc_name:
                entry["exception"] = exc_name
            steps.append(entry)

    def tracer(frame, event, arg):
        nonlocal pending_line, pending_scope
        if frame.f_code.co_filename != "<anim>":
            return None
        if event == "call":
            stack.append(frame)
            return tracer
        if event == "line":
            flush(stack)
            pending_line = frame.f_lineno
            pending_scope = frame.f_code.co_name
            return tracer
        if event == "exception":
            if allow_exception and pending_line is not None and arg and arg[0]:
                flush(stack, exc_name=arg[0].__name__)
                pending_line = None
                pending_scope = None
            return tracer
        if event == "return":
            flush(stack)
            pending_line = None
            pending_scope = None
            if stack and stack[-1] is frame:
                stack.pop()
            return None
        return tracer

    code_obj = compile(src, "<anim>", "exec")
    ns = {"__name__": "__main__"}
    old_trace = sys.gettrace()
    sys.settrace(tracer)
    try:
        with redirect_stdout(io.StringIO()):
            if allow_exception:
                try:
                    exec(code_obj, ns)
                except Exception:
                    pass
            else:
                exec(code_obj, ns)
    finally:
        sys.settrace(old_trace)
    return steps


if __name__ == "__main__":
    payload = json.loads(sys.stdin.read())
    print(json.dumps(trace_code(payload["code"], allow_exception=bool(payload.get("allow_exception")))))
