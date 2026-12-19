"""Generic week-based Python snippet, exercise, assignment, and quiz code verifier.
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
import shutil
import subprocess
import tempfile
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


def verify_quiz_bank(js_path, var_name, min_count, label):
    quiz_json = subprocess.check_output(
        [
            "node",
            "-e",
            f"const fs=require('fs'); const w={{}}; eval(fs.readFileSync({str(js_path)!r},'utf8').replace('window.','w.')); console.log(JSON.stringify(w.{var_name}));",
        ],
        cwd=REPO_ROOT,
        text=True,
    )
    questions = json.loads(quiz_json)
    assert len(questions) >= min_count, f"{label} must have >= {min_count} questions, got {len(questions)}"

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
            var_name_target = v["varName"]
            assert str(ns[var_name_target]) == str(q["answer"]), f"{q['id']} var {var_name_target}: {ns[var_name_target]} != {q['answer']}"
        else:
            raise AssertionError(f"Unknown verify mode {mode!r} in {q['id']}")
        checked += 1

    print(f"PASS {label} declarative code checks ({checked} verified across {len(questions)} questions)")


def verify_week(week_num):
    wdir = DSA_ROOT / f"w{week_num}"
    html_text = (wdir / "index.html").read_text()

    # 1. [data-py-example] blocks match data-expected-output or data-expected-regex
    ex_pat = re.compile(r"<pre\s+([^>]*data-py-example[^>]*)>(.*?)</pre>", re.DOTALL)
    examples = ex_pat.findall(html_text)
    assert len(examples) >= 1, f"w{week_num}: expected at least 1 [data-py-example]"
    for attrs, code_raw in examples:
        m_title = re.search(r'data-title="([^"]*)"', attrs)
        title = html.unescape(m_title.group(1)) if m_title else "example"
        code = html.unescape(code_raw).strip()
        buf = io.StringIO()
        with redirect_stdout(buf):
            exec(compile(code, title, "exec"), {"__name__": "__main__"})
        actual = buf.getvalue().strip()
        m_regex = re.search(r'data-expected-regex="([^"]*)"', attrs)
        m_out = re.search(r'data-expected-output="([^"]*)"', attrs, re.DOTALL)
        m_ratios = re.search(r'data-verify-ratios="([^"]*)"', attrs)
        if m_ratios and m_ratios.group(1) == "true":
            lin_ratios = [float(x) for x in re.findall(r"linear\s+n=\d+.*?ratio:\s*(\d+\.\d+)", actual)]
            quad_ratios = [float(x) for x in re.findall(r"quad\s+n=\d+.*?ratio:\s*(\d+\.\d+)", actual)]
            assert len(lin_ratios) >= 2 and all(1.4 <= r <= 2.8 for r in lin_ratios), (
                f"w{week_num} example '{title}' linear ratios out of range: {lin_ratios}\n{actual}"
            )
            assert len(quad_ratios) >= 2 and all(2.8 <= r <= 5.5 for r in quad_ratios), (
                f"w{week_num} example '{title}' quad ratios out of range: {quad_ratios}\n{actual}"
            )
        if m_regex:
            pattern = html.unescape(m_regex.group(1))
            assert re.search(pattern, actual, re.MULTILINE), (
                f"w{week_num} example '{title}' did not match regex {pattern!r}:\nActual:\n{actual}"
            )
        elif m_out:
            expected = html.unescape(m_out.group(1)).strip()
            assert actual == expected, (
                f"w{week_num} example '{title}' mismatch:\nExpected:\n{expected}\nActual:\n{actual}"
            )
        else:
            raise AssertionError(f"w{week_num} example '{title}' missing data-expected-output/regex")
        print(f"PASS w{week_num} example: {title}")

    # 2. Untouched exercises pass 0 checks; private exercise solutions pass all checks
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
        print(f"PASS w{week_num} exercise starter passes 0 checks: {ex_id}")

        if priv_solutions is not None:
            assert ex_id in priv_solutions, f"Missing private reference solution for w{week_num}:{ex_id}"
            buf1 = io.StringIO()
            with redirect_stdout(buf1):
                exec(compile(priv_solutions[ex_id] + "\n" + tests.strip(), f"ref:{ex_id}", "exec"), {"__name__": "__main__"})
            lines = [ln for ln in buf1.getvalue().strip().splitlines() if ln.strip()]
            assert lines and all(ln.startswith("PASS:") for ln in lines), f"w{week_num} reference {ex_id} failed: {lines}"
            print(f"PASS w{week_num} private exercise solution ({len(lines)} checks): {ex_id}")

    # 3. Assignment starter passes 0 visible checks; private reference_solution passes all visible checks
    starter_dir = wdir / "starter"
    test_script = starter_dir / f"test_w{week_num}.py"
    starter_file = starter_dir / f"w{week_num}_starter.py"
    if test_script.exists() and starter_file.exists():
        proc0 = subprocess.run(
            ["python3", test_script.name],
            cwd=starter_dir,
            capture_output=True,
            text=True,
        )
        assert proc0.returncode != 0, f"w{week_num} untouched assignment starter unexpectedly exited 0"
        pass_lines = [ln for ln in proc0.stdout.splitlines() if ln.startswith("[PASS]")]
        assert len(pass_lines) == 0, f"w{week_num} untouched assignment starter passed {len(pass_lines)} checks:\n{proc0.stdout}"
        print(f"PASS w{week_num} untouched assignment starter passes 0 checks")

        if priv_dir and (priv_dir / f"w{week_num}" / "reference_solution.py").exists():
            with tempfile.TemporaryDirectory() as tmp:
                tmp_dir = Path(tmp)
                shutil.copy2(test_script, tmp_dir / test_script.name)
                shutil.copy2(priv_dir / f"w{week_num}" / "reference_solution.py", tmp_dir / starter_file.name)
                if (starter_dir / "data").exists():
                    shutil.copytree(starter_dir / "data", tmp_dir / "data")
                proc1 = subprocess.run(["python3", test_script.name], cwd=tmp_dir, capture_output=True, text=True)
                assert proc1.returncode == 0, f"w{week_num} reference_solution failed visible test_w{week_num}.py:\n{proc1.stdout}\n{proc1.stderr}"
                print(f"PASS w{week_num} private reference_solution passes all visible assignment checks")

    # 4. Declarative quiz & recap code verification
    quiz_js = wdir / "data/quiz.js"
    verify_quiz_bank(quiz_js, f"DSA_QUIZ_W{week_num}", 20, f"w{week_num} quiz")
    quiz_json = subprocess.check_output(
        ["node", "-e", f"const fs=require('fs'); const w={{}}; eval(fs.readFileSync({str(quiz_js)!r},'utf8').replace('window.','w.')); console.log(JSON.stringify(w.DSA_QUIZ_W{week_num}));"],
        cwd=REPO_ROOT,
        text=True,
    )
    core_qs = [q for q in json.loads(quiz_json) if not q.get("extra")]
    assert len(core_qs) >= 12, f"w{week_num} quiz must have >= 12 core (non-extra) questions, got {len(core_qs)}"

    recap_js = wdir / "data/recap.js"
    if recap_js.exists():
        verify_quiz_bank(recap_js, f"DSA_RECAP_W{week_num}", 3, f"w{week_num} recap")


def main():
    ap = argparse.ArgumentParser(description="Verify DSA Python examples, exercises, assignments, and quiz snippets.")
    ap.add_argument("--week", type=int, help="Week number to verify")
    ap.add_argument("--all", action="store_true", help="Verify all built weeks")
    args = ap.parse_args()
    weeks = discover_weeks() if (args.all or args.week is None) else [args.week]
    for w in weeks:
        verify_week(w)


if __name__ == "__main__":
    main()
