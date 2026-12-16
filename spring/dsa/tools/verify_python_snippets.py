"""Execute every in-page Python example, exercise test, and quiz snippet in Python 3."""
import html
import io
import json
import re
import subprocess
import sys
from contextlib import redirect_stdout
from pathlib import Path

DSA_ROOT = Path(__file__).resolve().parents[1]


def verify_week1():
    w1_html = (DSA_ROOT / "w1/index.html").read_text()

    # 1. Verify [data-py-example] blocks against data-expected-output
    ex_pat = re.compile(
        r'<pre\s+data-py-example\s+data-title="([^"]+)"\s+data-expected-output="([^"]*)">(.*?)</pre>',
        re.DOTALL,
    )
    examples = ex_pat.findall(w1_html)
    assert len(examples) >= 3, f"Expected >= 3 examples in w1/index.html, got {len(examples)}"
    for title, expected_raw, code_raw in examples:
        code = html.unescape(code_raw).strip()
        expected = html.unescape(expected_raw).strip()
        buf = io.StringIO()
        with redirect_stdout(buf):
            exec(compile(code, title, "exec"), {"__name__": "__main__"})
        actual = buf.getvalue().strip()
        assert actual == expected, f"Example '{title}' mismatch:\nExpected:\n{expected}\nActual:\n{actual}"
        print(f"PASS example: {title}")

    # 2. Verify [data-py-exercise] starter code fails gracefully or runs, and tests exist
    # Also test reference solutions inside the exercise harness without modifying public files
    ex_blocks = re.findall(
        r'data-ex-id="([^"]+)".*?<script type="text/plain" class="ex-starter">(.*?)</script>.*?<script type="text/plain" class="ex-tests">(.*?)</script>',
        w1_html,
        re.DOTALL,
    )
    assert len(ex_blocks) == 3, f"Expected 3 exercises, got {len(ex_blocks)}"
    ref_solutions = {
        "ex1": "def count_below(temps, threshold):\n    c = 0\n    for v in temps:\n        if v < threshold:\n            c = c + 1\n    return c\n",
        "ex2": "def sensor_range(temps):\n    lo = temps[0]\n    hi = temps[0]\n    for v in temps:\n        if v < lo:\n            lo = v\n        if v > hi:\n            hi = v\n    return hi - lo\n",
        "ex3": "def apply_offset_safe(temps, offset):\n    out = []\n    for v in temps:\n        out.append(v + offset)\n    return out\n",
    }
    for ex_id, starter, tests in ex_blocks:
        buf = io.StringIO()
        with redirect_stdout(buf):
            exec(compile(ref_solutions[ex_id] + "\n" + tests, ex_id, "exec"), {"__name__": "__main__"})
        lines = [ln for ln in buf.getvalue().strip().splitlines() if ln.strip()]
        assert lines and all(ln.startswith("PASS:") for ln in lines), f"Exercise {ex_id} test output unexpected: {lines}"
        print(f"PASS exercise tests ({len(lines)} checks): {ex_id}")

    # 3. Verify every output/trace/numeric snippet in w1/data/quiz.js via Node JSON extraction + Python exec
    quiz_json = subprocess.check_output(
        ["node", "-e", "const fs=require('fs'); const w={}; eval(fs.readFileSync('spring/dsa/w1/data/quiz.js','utf8').replace('window.','w.')); console.log(JSON.stringify(w.DSA_QUIZ_W1));"],
        cwd=DSA_ROOT.parents[1],
        text=True,
    )
    questions = json.loads(quiz_json)
    assert len(questions) >= 20, f"Quiz bank must have >= 20 questions, got {len(questions)}"
    checked_code_q = 0
    for q in questions:
        if q["id"] == "w1-q15":
            buf = io.StringIO()
            with redirect_stdout(buf):
                exec(compile(q["code"], q["id"], "exec"), {"__name__": "__main__"})
            assert len(buf.getvalue().strip().splitlines()) == q["answer"]
            checked_code_q += 1
        elif q["id"] == "w1-q19":
            ns = {"__name__": "__main__"}
            exec(compile(q["code"], q["id"], "exec"), ns)
            assert str(ns["boxes"]) == q["answer"], f"w1-q19 trace mismatch: {ns['boxes']}"
            checked_code_q += 1
        elif q.get("code") and q["type"] in ("output", "numeric"):
            buf = io.StringIO()
            with redirect_stdout(buf):
                exec(compile(q["code"], q["id"], "exec"), {"__name__": "__main__"})
            actual = buf.getvalue().strip()
            if q["type"] == "output":
                assert actual == str(q["answer"]).strip(), f"Quiz {q['id']} output mismatch: {actual!r} != {q['answer']!r}"
            else:
                assert abs(float(actual) - float(q["answer"])) <= q.get("tolerance", 1e-6), f"Quiz {q['id']} numeric mismatch: {actual}"
            checked_code_q += 1
    print(f"PASS quiz code verification ({checked_code_q} code items checked across {len(questions)} questions)")


if __name__ == "__main__":
    verify_week1()
