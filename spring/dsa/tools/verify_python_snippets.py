"""Generic week-based Python snippet, exercise, and quiz code verifier.
- Takes --week N or --all.
- Zero hardcoded question-ID branches (uses declarative q['verify']).
- Zero reference solutions stored in public files (reads private repo via
  DSA_PRIVATE_DIR or git-ignored .private-config.json).
"""
import argparse
import html
import io
import json
import os
import re
import subprocess
from contextlib import redirect_stdout
from pathlib import Path

DSA_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = DSA_ROOT.parents[1]


def resolve_private_dir():
    env = os.environ.get("DSA_PRIVATE_DIR")
    if env:
        return Path(env)
    cfg = DSA_ROOT / ".private-config.json"
    if cfg.exists():
        data = json.loads(cfg.read_text())
        if data.get("privateDir"):
            return Path(data["privateDir"])
    return None


def discover_weeks():
    return sorted(
        int(p.name[1:])
        for p in DSA_ROOT.iterdir()
        if p.is_dir() and re.fullmatch(r"w\d+", p.name) and (p / "index.html").exists()
    )


def verify_week(week_num):
    wdir = DSA_ROOT / f"w{week_num}"
    html_text = (wdir / "index.html").read_text()

    # 1. [data-py-example] blocks match data-expected-output
    ex_pat = re.compile(
        r'<pre\s+data-py-example\s+data-title="([^"]+)"\s+data-expected-output="([^"]*)">(.*?)</pre>',
        re.DOTALL,
    )
    examples = ex_pat.findall(html_text)
    assert len(examples) >= 1, f"w{week_num}: expected at least 1 [data-py-example]"
    for title, expected_raw, code_raw in examples:
        code = html.unescape(code_raw).strip()
        expected = html.unescape(expected_raw).strip()
        buf = io.StringIO()
        with redirect_stdout(buf):
            exec(compile(code, title, "exec"), {"__name__": "__main__"})
        actual = buf.getvalue().strip()
        assert actual == expected, f"w{week_num} example '{title}' mismatch:\nExpected:\n{expected}\nActual:\n{actual}"
        print(f"PASS w{week_num} example: {title}")

    # 2. Untouched starters pass 0 checks; private exercise solutions pass all checks
    ex_blocks = re.findall(
        r'data-ex-id="([^"]+)".*?<script type="text/plain" class="ex-starter">(.*?)</script>.*?<script type="text/plain" class="ex-tests">(.*?)</script>',
        html_text,
        re.DOTALL,
    )
    assert len(ex_blocks) >= 3, f"w{week_num}: expected >= 3 exercises, got {len(ex_blocks)}"

    priv_dir = resolve_private_dir()
    priv_solutions = None
    if priv_dir and (priv_dir / f"w{week_num}" / "exercise_solutions.py").exists():
        ns = {}
        exec((priv_dir / f"w{week_num}" / "exercise_solutions.py").read_text(), ns)
        priv_solutions = ns.get("EXERCISES", {})

    for ex_id, starter, tests in ex_blocks:
        buf0 = io.StringIO()
        with redirect_stdout(buf0):
            exec(compile(starter.strip() + "\n" + tests.strip(), f"starter:{ex_id}", "exec"), {"__name__": "__main__"})
        starter_passes = [ln for ln in buf0.getvalue().splitlines() if ln.startswith("PASS:")]
        assert len(starter_passes) == 0, f"w{week_num} untouched starter {ex_id} passed {len(starter_passes)} checks: {starter_passes}"
        print(f"PASS w{week_num} starter passes 0 checks: {ex_id}")

        if priv_solutions is not None:
            assert ex_id in priv_solutions, f"Missing private reference solution for w{week_num}:{ex_id}"
            buf1 = io.StringIO()
            with redirect_stdout(buf1):
                exec(compile(priv_solutions[ex_id] + "\n" + tests.strip(), f"ref:{ex_id}", "exec"), {"__name__": "__main__"})
            lines = [ln for ln in buf1.getvalue().strip().splitlines() if ln.strip()]
            assert lines and all(ln.startswith("PASS:") for ln in lines), f"w{week_num} reference {ex_id} failed: {lines}"
            print(f"PASS w{week_num} private exercise solution ({len(lines)} checks): {ex_id}")

    # 3. Declarative quiz code verification
    quiz_js = wdir / "data/quiz.js"
    quiz_var = f"DSA_QUIZ_W{week_num}"
    quiz_json = subprocess.check_output(
        [
            "node",
            "-e",
            f"const fs=require('fs'); const w={{}}; eval(fs.readFileSync({str(quiz_js)!r},'utf8').replace('window.','w.')); console.log(JSON.stringify(w.{quiz_var}));",
        ],
        cwd=REPO_ROOT,
        text=True,
    )
    questions = json.loads(quiz_json)
    assert len(questions) >= 20, f"w{week_num} quiz bank must have >= 20 questions, got {len(questions)}"

    checked = 0
    for q in questions:
        v = q.get("verify")
        if not v:
            continue
        mode = v.get("mode")
        buf = io.StringIO()
        ns = {"__name__": "__main__"}
        with redirect_stdout(buf):
            exec(compile(q["code"], q["id"], "exec"), ns)
        actual = buf.getvalue().strip()
        if mode == "stdout":
            if q["type"] == "numeric":
                assert abs(float(actual) - float(q["answer"])) <= q.get("tolerance", 1e-6), f"{q['id']}: {actual} != {q['answer']}"
            else:
                assert actual == str(q["answer"]).strip(), f"{q['id']}: {actual!r} != {q['answer']!r}"
        elif mode == "line_count":
            assert len(actual.splitlines()) == int(q["answer"]), f"{q['id']} line count: {len(actual.splitlines())} != {q['answer']}"
        elif mode == "var":
            var_name = v["varName"]
            assert str(ns[var_name]) == str(q["answer"]), f"{q['id']} var {var_name}: {ns[var_name]} != {q['answer']}"
        else:
            raise AssertionError(f"Unknown verify mode {mode!r} in {q['id']}")
        checked += 1

    print(f"PASS w{week_num} quiz declarative code checks ({checked} verified across {len(questions)} questions)")


def main():
    ap = argparse.ArgumentParser(description="Verify DSA Python examples, exercises, and quiz snippets.")
    ap.add_argument("--week", type=int, help="Week number to verify")
    ap.add_argument("--all", action="store_true", help="Verify all built weeks")
    args = ap.parse_args()
    weeks = discover_weeks() if (args.all or args.week is None) else [args.week]
    for w in weeks:
        verify_week(w)


if __name__ == "__main__":
    main()
