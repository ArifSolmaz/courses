"""Site-wide static, privacy, offline, AST Python-staging, and contrast checks."""
import ast
import html
import json
import re
import subprocess
import sys
from pathlib import Path

DSA_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = DSA_ROOT.parents[1]
STAGING = json.loads((DSA_ROOT / "tools/python_staging.json").read_text())

PRIVATE_MARKER = "INSTRUCTOR" + "-ONLY"


def srgb(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def lum(hex_c):
    h = hex_c.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b)


def contrast(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def check_ast_for_week(code, week, label):
    rules = STAGING[str(week)]
    tree = ast.parse(code, filename=label)
    for node in ast.walk(tree):
        if isinstance(node, (ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp)):
            raise AssertionError(f"{label}: comprehension disallowed")
        if isinstance(node, ast.Lambda):
            raise AssertionError(f"{label}: lambda disallowed")
        if isinstance(node, (ast.Yield, ast.YieldFrom)):
            raise AssertionError(f"{label}: generator disallowed")
        if isinstance(node, ast.FunctionDef):
            if node.decorator_list:
                raise AssertionError(f"{label}: decorator disallowed")
            if node.returns is not None or any(a.annotation is not None for a in node.args.args):
                raise AssertionError(f"{label}: type hint disallowed")
            if not rules["allow_default_args"] and (node.args.defaults or node.args.kw_defaults):
                raise AssertionError(f"{label}: default argument not introduced by Week {week}")
        if isinstance(node, ast.AnnAssign):
            raise AssertionError(f"{label}: annotated assignment disallowed")
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            if not rules["allow_imports"]:
                raise AssertionError(f"{label}: import disallowed in Week {week}")
        if isinstance(node, ast.FloorDiv) and not rules["allow_floordiv"]:
            raise AssertionError(f"{label}: // disallowed in Week {week}")
        if isinstance(node, ast.Mod) and not rules["allow_mod"]:
            raise AssertionError(f"{label}: % disallowed in Week {week}")
        if isinstance(node, ast.ClassDef) and not rules["allow_class"]:
            raise AssertionError(f"{label}: class disallowed in Week {week}")
        if isinstance(node, ast.Constant) and node.value is None and not rules["allow_none"]:
            raise AssertionError(f"{label}: None disallowed in Week {week}")
        if isinstance(node, ast.Slice) and not rules["allow_slice"]:
            raise AssertionError(f"{label}: slicing disallowed in Week {week}")
        if isinstance(node, ast.Dict) and not rules["allow_dict"]:
            raise AssertionError(f"{label}: dict disallowed in Week {week}")
        if isinstance(node, ast.Set) and not rules["allow_set"]:
            raise AssertionError(f"{label}: set disallowed in Week {week}")
        if isinstance(node, ast.Tuple) and not rules["allow_tuple"]:
            raise AssertionError(f"{label}: tuple disallowed in Week {week}")
        if isinstance(node, ast.Raise) and not rules["allow_raise"]:
            raise AssertionError(f"{label}: raise disallowed in Week {week}")


def main():
    # 1. Privacy & leak scan across spring/dsa/ (skipping git-ignored files and self)
    tracked_out = subprocess.check_output(
        ["git", "-C", str(REPO_ROOT), "ls-files", "spring/dsa"],
        text=True,
    ).splitlines()
    scan_paths = set(tracked_out)
    for p in DSA_ROOT.rglob("*"):
        if p.is_file() and p.name != ".private-config.json" and "__pycache__" not in p.parts:
            scan_paths.add(str(p.relative_to(REPO_ROOT)))

    url_pat = re.compile(r"https?://", re.IGNORECASE)
    for rel in sorted(scan_paths):
        p = REPO_ROOT / rel
        if not p.is_file() or p.suffix in (".woff2", ".png", ".jpg", ".pyc"):
            continue
        if p.name in ("python-runtime.js", "python-runtime-LICENSE.txt") or p.name.endswith("-OFL.txt"):
            continue
        txt = p.read_text(errors="ignore")
        if p != Path(__file__).resolve():
            assert PRIVATE_MARKER not in txt, f"LEAK: private marker found in {rel}"
        assert "courses-private" not in txt or p.name == "verify_site.py", f"Hardcoded private repo name in {rel}"
        assert "/Users/" not in txt or p.name == "verify_site.py", f"Hardcoded local /Users/ path in {rel}"
        if p.suffix in (".html", ".css", ".js") and p.name != "chrome_cdp.mjs":
            assert not url_pat.search(txt), f"External URL found in {rel}"

    print("PASS: zero private markers, zero external URLs, zero hardcoded private paths.")

    # 2. Check all relative href/src links in static HTML markup resolve to real files
    link_pat = re.compile(r'(?:href|src)="([^"]+)"')
    script_pat = re.compile(r"<script[\s\S]*?</script>", re.IGNORECASE)
    for html_file in sorted(DSA_ROOT.rglob("*.html")):
        if html_file.name.startswith("_proof_"):
            continue
        txt = script_pat.sub("", html_file.read_text())
        for target in link_pat.findall(txt):
            if target.startswith("#") or target.startswith("data:") or target.startswith("javascript:"):
                continue
            clean = target.split("#")[0].split("?")[0]
            if not clean:
                continue
            resolved = (html_file.parent / clean).resolve()
            assert resolved.exists(), f"Broken link in {html_file.relative_to(DSA_ROOT)}: {target}"
    print("PASS: all relative HTML href/src links resolve.")

    # 3. Contrast & distinct swap/error color verification in dsa-theme.css
    css = (DSA_ROOT / "assets/dsa-theme.css").read_text()
    vars_found = dict(re.findall(r"(--sem-[a-z-]+):\s*(#[0-9a-fA-F]{6})", css))
    assert vars_found.get("--sem-swap") != vars_found.get("--sem-error"), "Swap and Error must not share a color"
    light_block, dark_block = css.split('[data-theme="dark"]', 1)
    for name, bg in [("light", "#ffffff"), ("dark", "#1b1f24")]:
        blk = light_block if name == "light" else dark_block
        block_vars = dict(re.findall(r"(--sem-[a-z-]+):\s*(#[0-9a-fA-F]{6})", blk))
        for k, hex_c in block_vars.items():
            if not k.endswith("-bg"):
                ratio = contrast(hex_c, bg)
                assert ratio >= 4.5, f"{name} {k}={hex_c} contrast {ratio:.2f} < 4.5"
    print("PASS: semantic contrast >= 4.5:1 on both light and dark themes; swap != error.")

    # 4. Week 1 wording & AST gate
    w1_dir = DSA_ROOT / "w1"
    for p in w1_dir.rglob("*"):
        if p.is_file() and p.suffix in (".html", ".js", ".py"):
            assert "the heap" not in p.read_text().lower(), f"Forbidden 'the heap' wording in {p}"

    w1_html = (w1_dir / "index.html").read_text()
    for title, code_raw in re.findall(r'<pre\s+data-py-example\s+data-title="([^"]+)"[^>]*>(.*?)</pre>', w1_html, re.DOTALL):
        check_ast_for_week(html.unescape(code_raw).strip(), 1, f"w1 example:{title}")
    for ex_id, starter, tests in re.findall(
        r'data-ex-id="([^"]+)".*?<script type="text/plain" class="ex-starter">(.*?)</script>.*?<script type="text/plain" class="ex-tests">(.*?)</script>',
        w1_html,
        re.DOTALL,
    ):
        check_ast_for_week(starter.strip(), 1, f"w1 starter:{ex_id}")
        check_ast_for_week(tests.strip(), 1, f"w1 tests:{ex_id}")

    check_ast_for_week((w1_dir / "starter/w1_starter.py").read_text(), 1, "w1_starter.py")

    quiz_json = subprocess.check_output(
        ["node", "-e", "const fs=require('fs'); const w={}; eval(fs.readFileSync('spring/dsa/w1/data/quiz.js','utf8').replace('window.','w.')); console.log(JSON.stringify(w.DSA_QUIZ_W1));"],
        cwd=REPO_ROOT,
        text=True,
    )
    for q in json.loads(quiz_json):
        if q.get("code"):
            check_ast_for_week(q["code"], 1, f"quiz:{q['id']}")

    print("PASS: Week 1 Python AST staging gate & wording checks.")


if __name__ == "__main__":
    main()
