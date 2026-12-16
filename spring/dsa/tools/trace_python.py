"""Execute arbitrary animation Python code under sys.settrace.

Records the exact sequence of post-execution snapshots for every executed line:
  { "line": <1-based line>, "scope": "<func or <module>>", "vars": { name: value } }
Zero hardcoded line numbers: the traced lines come strictly from running the
code string shown in the animation's code panel under Python's sys.settrace.
"""
import io
import json
import sys
from contextlib import redirect_stdout


def _clone_val(v):
    if isinstance(v, list):
        return list(v)
    return v


def _snapshot_scopes(stack):
    merged = {}
    for fr in stack:
        for k, v in fr.f_locals.items():
            if k.startswith("_") or callable(v):
                continue
            merged[k] = _clone_val(v)
    return merged


def trace_code(src):
    steps = []
    stack = []
    pending_line = None
    pending_scope = None

    def flush(cur_stack):
        if pending_line is not None:
            steps.append({
                "line": pending_line,
                "scope": pending_scope,
                "vars": _snapshot_scopes(cur_stack),
            })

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
            exec(code_obj, ns)
    finally:
        sys.settrace(old_trace)
    return steps


if __name__ == "__main__":
    payload = json.loads(sys.stdin.read())
    print(json.dumps(trace_code(payload["code"])))
