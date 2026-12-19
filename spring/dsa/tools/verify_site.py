"""Site-wide static, privacy, offline, strict Python allow-list, and contrast checks."""
import argparse
import ast
import html
import json
import re
import subprocess
from pathlib import Path

DSA_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = DSA_ROOT.parents[1]
STAGING_RAW = json.loads((DSA_ROOT / "tools/python_staging.json").read_text())
EXTRA_TERMS = json.loads((DSA_ROOT / "tools/extra_terms.json").read_text())
PRIVATE_MARKER = "INSTRUCTOR" + "-ONLY"


def find_extra_hits(q, week):
    terms = EXTRA_TERMS.get(str(week), [])
    if not terms:
        return []
    parts = [
        q.get("prompt", ""),
        q.get("hint", ""),
        q.get("explain", ""),
        q.get("code", ""),
        " ".join(str(x) for x in q.get("options", [])),
        " ".join(str(x) for x in q.get("items", [])),
        " ".join(str(v) for v in (q.get("misconceptions") or {}).values()),
    ]
    blob = " \n ".join(parts).lower()
    hits = [t for t in terms if t.lower() in blob]
    if week == 1 and q.get("code") and "while " in q["code"].lower():
        hits.append("while (code)")
    return hits


def resolve_staging(week):
    spec = dict(STAGING_RAW[str(week)])
    if "inherit" in spec:
        parent = resolve_staging(spec["inherit"])
        merged = {
            "ast_nodes": list(parent["ast_nodes"]) + list(spec.get("ast_nodes_add", [])),
            "builtins": list(parent["builtins"]) + list(spec.get("builtins_add", [])),
            "methods": list(parent["methods"]) + list(spec.get("methods_add", [])),
            "modules": list(parent["modules"]) + list(spec.get("modules_add", [])),
            "allow_none": spec.get("allow_none", parent["allow_none"]),
            "allow_default_args": spec.get("allow_default_args", parent["allow_default_args"]),
            "allow_str_loop": spec.get("allow_str_loop", parent["allow_str_loop"]),
        }
        return merged
    return spec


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
    rules = resolve_staging(week)
    allowed_nodes = set(rules["ast_nodes"])
    allowed_builtins = set(rules["builtins"])
    allowed_methods = set(rules["methods"])
    allowed_modules = set(rules["modules"])

    tree = ast.parse(code, filename=label)

    # Collect user-defined function/class/module names, user methods & known string vars
    user_defs = set()
    user_methods = set()
    str_vars = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef):
            user_defs.add(node.name)
            for item in node.body:
                if isinstance(item, ast.FunctionDef):
                    user_methods.add(item.name)
        elif isinstance(node, ast.FunctionDef):
            user_defs.add(node.name)
        elif isinstance(node, ast.Assign):
            if isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                for t in node.targets:
                    if isinstance(t, ast.Name):
                        str_vars.add(t.id)

    for node in ast.walk(tree):
        cls_name = type(node).__name__
        if cls_name not in allowed_nodes:
            raise AssertionError(f"{label}: AST node {cls_name} is NOT in Week {week} allow-list")

        if isinstance(node, ast.Constant) and node.value is None and not rules["allow_none"]:
            raise AssertionError(f"{label}: None is not allowed in Week {week}")

        if isinstance(node, ast.FunctionDef):
            if node.decorator_list:
                raise AssertionError(f"{label}: decorator disallowed")
            if node.returns is not None or any(a.annotation is not None for a in node.args.args):
                raise AssertionError(f"{label}: type hint disallowed")
            if not rules["allow_default_args"] and (node.args.defaults or node.args.kw_defaults):
                raise AssertionError(f"{label}: default argument not allowed in Week {week}")

        if isinstance(node, ast.Import):
            for al in node.names:
                top = al.name.split(".")[0]
                if top not in allowed_modules:
                    raise AssertionError(f"{label}: module {top!r} not allowed in Week {week}")

        if isinstance(node, ast.ImportFrom):
            top = (node.module or "").split(".")[0]
            if top not in allowed_modules:
                raise AssertionError(f"{label}: from-module {top!r} not allowed in Week {week}")

        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name):
                fn = node.func.id
                if fn not in allowed_builtins and fn not in user_defs:
                    raise AssertionError(f"{label}: function/builtin {fn!r} not allowed in Week {week}")
            elif isinstance(node.func, ast.Attribute):
                m = node.func.attr
                if m not in allowed_methods and m not in user_methods:
                    raise AssertionError(f"{label}: method .{m}() not allowed in Week {week}")

        if isinstance(node, ast.For) and not rules["allow_str_loop"]:
            is_str_literal = isinstance(node.iter, ast.Constant) and isinstance(node.iter.value, str)
            is_str_var = isinstance(node.iter, ast.Name) and node.iter.id in str_vars
            if is_str_literal or is_str_var:
                raise AssertionError(f"{label}: looping over string characters not allowed in Week {week}")


def discover_weeks():
    return sorted(
        int(p.name[1:])
        for p in DSA_ROOT.iterdir()
        if p.is_dir() and re.fullmatch(r"w\d+", p.name) and (p / "index.html").exists()
    )


def main():
    ap = argparse.ArgumentParser(description="Verify DSA static site, links, privacy, contrast, and Python allow-list.")
    ap.add_argument("--week", type=int, help="Verify Python staging for a single week")
    args = ap.parse_args()

    # 1. Privacy & leak scan across spring/dsa/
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
            cleaned = txt.replace("http://www.w3.org/2000/svg", "")
            assert not url_pat.search(cleaned), f"External URL found in {rel}"
        if p.suffix in (".html", ".js", ".py") and p != Path(__file__).resolve() and not p.name.endswith("python-runtime.js"):
            caret_hits = re.findall(r"\b(?:n\^2|2\^n|n\^3|n\^[a-z0-9]+)\b", txt)
            assert not caret_hits, f"Caret power notation {caret_hits} found in {rel} — use n²/2ⁿ in text or ** in Python"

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
    print("PASS: all relative static HTML href/src links resolve.")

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

    # 3b. Strict role-table enforcement across dsa-viz.js, anim-*.js, game-*.js
    viz_src = (DSA_ROOT / "assets/dsa-viz.js").read_text()
    m_rc = re.search(r"var ROLE_COLORS\s*=\s*\{(.*?)\n  \};", viz_src, re.DOTALL)
    m_rm = re.search(r"var ROLE_META\s*=\s*\{(.*?)\n  \};", viz_src, re.DOTALL)
    assert m_rc and m_rm, "Could not parse ROLE_COLORS / ROLE_META in dsa-viz.js"
    valid_roles = set(re.findall(r"^\s*([a-zA-Z0-9_]+)\s*:", m_rc.group(1), re.MULTILINE))
    meta_roles = set(re.findall(r"^\s*([a-zA-Z0-9_]+)\s*:", m_rm.group(1), re.MULTILINE))
    assert valid_roles == meta_roles, f"ROLE_COLORS vs ROLE_META mismatch: {valid_roles ^ meta_roles}"
    aria_roles = {"img", "alert", "status", "region"}
    role_files = [DSA_ROOT / "assets/dsa-viz.js"] + sorted(DSA_ROOT.glob("w*/anim-*.js")) + sorted(DSA_ROOT.glob("w*/game-*.js"))
    for rf in role_files:
        rtxt = rf.read_text()
        rel_rf = rf.relative_to(DSA_ROOT)
        for m in re.finditer(r"ROLE_(?:COLORS|META)\.([A-Za-z0-9_]+)", rtxt):
            assert m.group(1) in valid_roles, f"Unknown ROLE table key {m.group(1)!r} in {rel_rf}"
        for m in re.finditer(r"\broles\s*:\s*\[([^\]]+)\]", rtxt):
            for s in re.findall(r'"([^"]+)"', m.group(1)):
                assert s in valid_roles, f"Unknown legend role {s!r} in {rel_rf}"
        for m in re.finditer(r'(?:role|subRole|arrowRole|edgeRole|roles\[[^\]]+\])\s*(?:=|:|\?)\s*"([a-zA-Z0-9_-]+)"', rtxt):
            if m.group(1) not in aria_roles:
                assert m.group(1) in valid_roles, f"Unknown role string {m.group(1)!r} in {rel_rf}"
    print(f"PASS: all animation/game views use only role-table keys ({sorted(valid_roles)}).")

    # 4. Per-week Python allow-list AST gate & wording checks
    weeks = [args.week] if args.week is not None else discover_weeks()
    for w in weeks:
        wdir = DSA_ROOT / f"w{w}"
        if w == 1:
            for p in wdir.rglob("*"):
                if p.is_file() and p.suffix in (".html", ".js", ".py"):
                    assert "the heap" not in p.read_text().lower(), f"Forbidden 'the heap' wording in {p}"

        w_html = (wdir / "index.html").read_text()
        for attrs, code_raw in re.findall(r"<pre\s+([^>]*data-py-example[^>]*)>(.*?)</pre>", w_html, re.DOTALL):
            m_title = re.search(r'data-title="([^"]*)"', attrs)
            title = html.unescape(m_title.group(1)) if m_title else "example"
            check_ast_for_week(html.unescape(code_raw).strip(), w, f"w{w} example:{title}")
        for ex_id, starter, tests in re.findall(
            r'data-ex-id="([^"]+)".*?<script type="text/plain" class="ex-starter">(.*?)</script>.*?<script type="text/plain" class="ex-tests">(.*?)</script>',
            w_html,
            re.DOTALL,
        ):
            check_ast_for_week(starter.strip() + "\n" + tests.strip(), w, f"w{w} exercise:{ex_id}")

        starter_py = wdir / "starter" / f"w{w}_starter.py"
        if starter_py.exists():
            check_ast_for_week(starter_py.read_text(), w, f"w{w}_starter.py")

        for bank_file, var_prefix in [(wdir / "data/quiz.js", f"DSA_QUIZ_W{w}"), (wdir / "data/recap.js", f"DSA_RECAP_W{w}")]:
            if bank_file.exists():
                bank_json = subprocess.check_output(
                    [
                        "node",
                        "-e",
                        f"const fs=require('fs'); const w={{}}; eval(fs.readFileSync({str(bank_file)!r},'utf8').replace('window.','w.')); console.log(JSON.stringify(w.{var_prefix}));",
                    ],
                    cwd=REPO_ROOT,
                    text=True,
                )
                bank_items = json.loads(bank_json)
                if bank_file.stem == "quiz":
                    core_qs = [q for q in bank_items if not q.get("extra")]
                    assert len(core_qs) >= 12, f"Week {w} quiz has only {len(core_qs)} core questions (need >= 12)"
                    for q in core_qs:
                        hits = find_extra_hits(q, w)
                        assert not hits, f"Week {w} core quiz question {q['id']} mentions Extra term(s) {hits}"
                elif bank_file.stem == "recap" and w > 1:
                    for q in bank_items:
                        hits = find_extra_hits(q, w - 1)
                        assert not hits, f"Week {w} recap question {q['id']} mentions Week {w - 1} Extra term(s) {hits}"
                for q in bank_items:
                    if q.get("code"):
                        check_ast_for_week(q["code"], w, f"w{w} {bank_file.stem}:{q['id']}")

        print(f"PASS: Week {w} strict Python allow-list AST & wording checks.")

        # Core prose word count & section count check (when Extra section is present)
        if 'id="sec-extra"' in w_html:
            m_main = re.search(r"<main[^>]*>(.*?)</main>", w_html, re.DOTALL)
            main_html = m_main.group(1) if m_main else w_html
            core_html = main_html.split('<section id="sec-extra"', 1)[0]
            core_html = core_html.split('<details id="sec-extra"', 1)[0]
            prose = re.sub(r"<(script|style|pre|svg)[^>]*>.*?</\1>", " ", core_html, flags=re.DOTALL | re.I)
            prose = re.sub(r"<[^>]+>", " ", prose)
            prose = html.unescape(prose)
            core_words = len(re.findall(r"[A-Za-z0-9_]+", prose))
            core_secs = len(re.findall(r"<section\b", core_html))
            assert core_words <= 850, f"Week {w} core prose too long: {core_words} words (target <= 800, max 850)"
            print(f"INFO: Week {w} core prose = {core_words} words, core <section> = {core_secs}.")


if __name__ == "__main__":
    main()
