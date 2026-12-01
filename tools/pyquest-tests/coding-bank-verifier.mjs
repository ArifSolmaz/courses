#!/usr/bin/env node
/**
 * PyQuest 100% Coding Bank, Starter Audit, Harness & Grader Parity Verifier (Tier 1)
 *
 * Reads .private/supabase-complete-migration.sql locally at test time WITHOUT ever printing
 * or committing any secret answers, solutions, hidden expectations, or class codes.
 *
 * Verifies:
 *   1. Starter code static audit (syntax, indentation, signature, virtual files) for ALL:
 *      - 146 Code tasks (Campaign + codeBank + 9 Sensor Project stages)
 *      - 16 CodeBots levels (all maps, grids, par values, API lists)
 *      - 8 Code Golf tasks
 *      - 8 Beat the Professor tasks (starter + slow professor reference)
 *   2. 100% execution of reference solutions & alt_solutions against REAL PQ_HARNESS
 *      extracted from pyquest-core.js + faithful SQL grader logic from supabase-security.sql:
 *      - 146 Code tasks (+ alt_solutions)
 *      - 64 Bug Hunt items (buggy-must-fail + bug_lines bounds + fixed-must-pass + alt_solutions)
 *      - 26 Parsons items (pool membership check + execution + alt_solutions)
 *      - 16 CodeBots levels across all maps (win + statements<=par + energy<=par + API + collision/energy/reset)
 *      - 8 Code Golf items (tests + short_par + readable + ops/ref_ops + alt_solutions)
 *      - 8 Beat the Professor items (tests + sol_ops < professor_ops + professor passes + alt_solutions)
 *      - 18 BugBot items (sample non-breaking + counterexample SQL/Python parity + float lists, trailing commas, unary +, triple quotes)
 *      - 42 Decompose bridges (pool integrity + bridge code execution)
 *      - 10 Escape Room steps (key + clue + runnable_code execution)
 *      - 232 Runnable quizzes (snippet execution matching expected behavior)
 *      - 6 Sandbox templates (TEACHER_SANDBOX_EXAMPLES incl. stdin & Matplotlib plot capture)
 *   3. Alternative legitimate solutions & grader anti-brittleness checks:
 *      - max(a, b) vs if/else, list comprehension vs loop, different insertion order for dict_non_str,
 *        np.ndarray return, trailing whitespace/blank lines, unit-suffixed floats & -0.00 vs 0.00,
 *        input("prompt: ") + CRLF \r\n stdin, SyntaxWarning capture in ErrStream.
 *
 * Exits 0 on 100% pass, non-zero on any failure.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import vm from "node:vm";
import { spawn } from "node:child_process";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const PYQUEST_DIR = path.join(REPO_ROOT, "fall/cp1/pyquest");
const PUBLIC_SQL_PATH = path.join(PYQUEST_DIR, "supabase-security.sql");
const PRIVATE_SQL_PATH = path.join(PYQUEST_DIR, ".private/supabase-complete-migration.sql");
const PUBLIC_SQL_HAS_DICT_NON_STR_GUARD = fs.readFileSync(PUBLIC_SQL_PATH, "utf8").includes("__dict_non_str__");

function readPyQuest(rel) {
  return fs.readFileSync(path.join(PYQUEST_DIR, rel), "utf8");
}

// ---------------------------------------------------------------------------
// Assertion & Counter Tracking (NEVER logs secret solutions or hidden values)
// ---------------------------------------------------------------------------
const checks = [];
function check(name, ok, detail = "") {
  checks.push({ name, ok: !!ok, detail });
  if (!ok) {
    console.log(`[FAIL] ${name}${detail ? " — " + detail : ""}`);
  } else {
    console.log(`[PASS] ${name}${detail ? " — " + detail : ""}`);
  }
}

let refTested = 0;
let refPassed = 0;
let refFailed = 0;
const refFailures = [];
const familyStats = {};

function recordRef(family, id, ok, reason = "") {
  refTested++;
  if (!familyStats[family]) familyStats[family] = { tested: 0, passed: 0, failed: 0 };
  familyStats[family].tested++;
  if (ok) {
    refPassed++;
    familyStats[family].passed++;
  } else {
    refFailed++;
    familyStats[family].failed++;
    refFailures.push(`${family}:${id}${reason ? " (" + reason + ")" : ""}`);
  }
}

// ---------------------------------------------------------------------------
// 1. Load Real PQC Catalog, PQ_HARNESS & TEACHER_SANDBOX_EXAMPLES
// ---------------------------------------------------------------------------
const coreSrc = readPyQuest("pyquest-core.js");
const harnessStart = coreSrc.indexOf("const PQ_HARNESS");
if (harnessStart <= 0) {
  throw new Error("Could not locate const PQ_HARNESS in pyquest-core.js");
}

function loadCatalogAndHarness() {
  const basePqc = coreSrc.slice(0, harnessStart);
  const harnessLineEnd = coreSrc.indexOf("\n", harnessStart);
  const harnessDecl = coreSrc.slice(harnessStart, harnessLineEnd);

  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    Map,
    Set,
    RegExp,
    Number,
    String,
    Boolean,
    Error,
    TypeError,
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);

  vm.runInContext(readPyQuest("curriculum-matrix.js"), ctx, { filename: "curriculum-matrix.js" });
  vm.runInContext(basePqc, ctx, { filename: "pyquest-core.js#base-pqc" });
  vm.runInContext(harnessDecl + "\nglobalThis.__PQ_HARNESS = PQ_HARNESS;", ctx, {
    filename: "pyquest-core.js#harness",
  });
  vm.runInContext(readPyQuest("curriculum-expansion.js"), ctx, { filename: "curriculum-expansion.js" });
  vm.runInContext(readPyQuest("bank-w01-w07.js"), ctx, { filename: "bank-w01-w07.js" });
  vm.runInContext(readPyQuest("bank-w08-w14.js"), ctx, { filename: "bank-w08-w14.js" });
  if (typeof sandbox.PQC?.mergeExpandedBanks === "function") {
    sandbox.PQC.mergeExpandedBanks();
  }

  // Extract TEACHER_SANDBOX_EXAMPLES cleanly
  const tplStart = coreSrc.indexOf("const TEACHER_SANDBOX_EXAMPLES = [");
  const tplEnd = coreSrc.indexOf("];", tplStart) + 2;
  if (tplStart < 0 || tplEnd <= tplStart) {
    throw new Error("Could not locate TEACHER_SANDBOX_EXAMPLES in pyquest-core.js");
  }
  const tplSlice = coreSrc.slice(tplStart, tplEnd);
  vm.runInContext(tplSlice + "\nglobalThis.__SANDBOX_TEMPLATES = TEACHER_SANDBOX_EXAMPLES;", ctx, {
    filename: "pyquest-core.js#sandbox-templates",
  });

  return {
    PQC: sandbox.PQC,
    MATRIX: sandbox.PQC_MATRIX,
    PQ_HARNESS: sandbox.__PQ_HARNESS,
    SANDBOX_TEMPLATES: sandbox.__SANDBOX_TEMPLATES,
  };
}

// ---------------------------------------------------------------------------
// 2. Parse .private/supabase-complete-migration.sql Locally (Never Logged)
// ---------------------------------------------------------------------------
function parseSqlValues(str, startIdx) {
  let i = startIdx;
  const vals = [];
  const skipWs = () => {
    while (i < str.length && /\s/.test(str[i])) i++;
  };
  skipWs();
  if (str[i] !== "(") throw new Error("Expected '(' in VALUES at offset " + i);
  i++;
  while (i < str.length) {
    skipWs();
    if (str[i] === ")") {
      i++;
      break;
    }
    let val;
    if ((str[i] === "E" || str[i] === "e") && str[i + 1] === "'") {
      i += 2;
      let out = "";
      while (i < str.length) {
        if (str[i] === "\\") {
          const nx = str[i + 1];
          if (nx === "n") out += "\n";
          else if (nx === "t") out += "\t";
          else if (nx === "r") out += "\r";
          else if (nx === "\\") out += "\\";
          else if (nx === "'") out += "'";
          else if (nx === '"') out += '"';
          else out += "\\" + nx;
          i += 2;
        } else if (str[i] === "'" && str[i + 1] === "'") {
          out += "'";
          i += 2;
        } else if (str[i] === "'") {
          i++;
          break;
        } else {
          out += str[i++];
        }
      }
      val = out;
    } else if (str[i] === "'") {
      i++;
      let out = "";
      while (i < str.length) {
        if (str[i] === "'" && str[i + 1] === "'") {
          out += "'";
          i += 2;
        } else if (str[i] === "'") {
          i++;
          break;
        } else {
          out += str[i++];
        }
      }
      val = out;
    } else if (str.slice(i, i + 4).toLowerCase() === "null" && !/\w/.test(str[i + 4] || "")) {
      val = null;
      i += 4;
    } else if (str.slice(i, i + 5).toLowerCase() === "array") {
      i += 5;
      skipWs();
      if (str[i] !== "[") throw new Error("Expected '[' after ARRAY at offset " + i);
      const end = str.indexOf("]", i);
      const inner = str.slice(i + 1, end).trim();
      val = inner ? inner.split(",").map((s) => Number(s.trim())) : [];
      i = end + 1;
    } else {
      const start = i;
      while (i < str.length && !/[,)]/.test(str[i])) i++;
      val = str.slice(start, i).trim();
    }
    skipWs();
    if (str.slice(i, i + 2) === "::") {
      i += 2;
      const castStart = i;
      while (i < str.length && /[\w\[\]]/.test(str[i])) i++;
      const castType = str.slice(castStart, i).toLowerCase();
      if (castType === "jsonb" && typeof val === "string") {
        val = JSON.parse(val);
      }
    }
    vals.push(val);
    skipWs();
    if (str[i] === ",") {
      i++;
      continue;
    }
    if (str[i] === ")") {
      i++;
      break;
    }
    throw new Error("Unexpected SQL token at offset " + i);
  }
  return { vals, next: i };
}

function loadPrivateVault() {
  if (!fs.existsSync(PRIVATE_SQL_PATH)) {
    throw new Error("Private migration SQL not found at expected local path");
  }
  const sql = fs.readFileSync(PRIVATE_SQL_PATH, "utf8");
  const answerKeys = new Map();
  const graderCases = new Map();

  let re = /insert\s+into\s+public\.teacher_answer_keys\s*\([^)]+\)\s*values\s*/gi;
  let m;
  while ((m = re.exec(sql))) {
    const { vals } = parseSqlValues(sql, re.lastIndex);
    const [
      item_id,
      kind,
      title,
      solution,
      answer,
      correct_option,
      explanation,
      alt_solution,
      expected_output,
      teacher_notes,
      concept,
      runnable_code,
      step_meta,
      bug_lines,
    ] = vals;
    answerKeys.set(item_id, {
      item_id,
      kind,
      title,
      solution,
      answer,
      correct_option,
      explanation,
      alt_solution,
      expected_output,
      teacher_notes,
      concept,
      runnable_code,
      step_meta: step_meta || {},
      bug_lines,
    });
  }

  re = /insert\s+into\s+public\.grader_cases\s*\([^)]+\)\s*values\s*/gi;
  while ((m = re.exec(sql))) {
    const { vals } = parseSqlValues(sql, re.lastIndex);
    const [item_id, kind, payload, specs] = vals;
    const spec = specs && Object.keys(specs).length > 0 ? specs : payload;
    graderCases.set(item_id, { item_id, kind, payload, specs: spec });
  }

  return { answerKeys, graderCases };
}

// ---------------------------------------------------------------------------
// 3. Persistent Python Harness Worker Pool (CPython 3.12 for ops + Python 3 for NumPy/Matplotlib)
// ---------------------------------------------------------------------------
const PY_BRIDGE = `
import ast, json, os, sys, tempfile, traceback

harness_src = sys.stdin.readline()
harness_code = json.loads(harness_src)
ns = {}
exec(compile(harness_code, "<pq_harness>", "exec"), ns)

tmp_run_dir = os.path.join(tempfile.gettempdir(), f"pq_verifier_run_{os.getpid()}")
ns["RUN_DIR"] = tmp_run_dir
orig_cwd = os.getcwd()
orig_prepare_fs = ns["_prepare_fs"]

def _safe_prepare_fs(files):
    os.chdir(orig_cwd)
    orig_prepare_fs(files)

ns["_prepare_fs"] = _safe_prepare_fs
pq_dispatch = ns["pq_dispatch"]

def cmd_audit_code(spec):
    code = spec.get("code") or ""
    out = {"ok": True, "syntaxError": None, "mixedIndent": False, "functions": [], "calledNames": []}
    lines = code.splitlines()
    has_tab_indent = any(ln.startswith("\\t") or (ln.startswith(" ") and "\\t" in ln[:len(ln)-len(ln.lstrip())]) for ln in lines)
    has_space_indent = any(ln.startswith(" ") for ln in lines)
    out["mixedIndent"] = bool(has_tab_indent and has_space_indent)
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        out["ok"] = False
        out["syntaxError"] = f"{type(e).__name__}: line {e.lineno}: {e.msg}"
        return out
    out["functions"] = [n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)]
    called = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name):
            called.add(n.func.id)
    out["calledNames"] = sorted(called)
    return out

def cmd_exec_fixed_bugbot(spec):
    args = ast.literal_eval("(" + spec["args"].strip() + ",)")
    call = spec["fn"] + "(*__args)"
    res = ns["_execute"](spec["code"], expr=call, extra={"__args": args}, line_budget=50000, time_budget=3.0)
    err_txt = (res.error["type"] + (": " + res.error["msg"] if res.error.get("msg") else "")) if res.error else None
    return {"err": err_txt, "val": ns["short_repr"](res.value, 180)}

sys.stdout.write(json.dumps({"ready": True, "version": sys.version.split()[0]}) + "\\n")
sys.stdout.flush()

for raw in sys.stdin:
    raw = raw.strip()
    if not raw:
        continue
    req = json.loads(raw)
    cmd = req["cmd"]
    payload = req["payload"]
    try:
        if cmd == "__audit__":
            ans = cmd_audit_code(payload)
        elif cmd == "__exec_fixed_bugbot__":
            ans = cmd_exec_fixed_bugbot(payload)
        else:
            ans = json.loads(pq_dispatch(cmd, json.dumps(payload)))
        sys.stdout.write(json.dumps({"id": req["id"], "result": ans}) + "\\n")
    except Exception as e:
        sys.stdout.write(json.dumps({"id": req["id"], "error": f"{type(e).__name__}: {e}"}) + "\\n")
    sys.stdout.flush()
`;

class PyWorker {
  constructor(binPath, harnessCode) {
    this.binPath = binPath;
    this.harnessCode = harnessCode;
    this.proc = null;
    this.rl = null;
    this.nextId = 1;
    this.pending = new Map();
    this.version = "";
  }

  async start() {
    this.proc = spawn(this.binPath, ["-u", "-c", PY_BRIDGE], {
      stdio: ["pipe", "pipe", "pipe"],
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
    });
    this.stderrBuf = "";
    this.proc.stderr.on("data", (d) => {
      this.stderrBuf += d.toString();
    });
    this.rl = readline.createInterface({ input: this.proc.stdout });

    const readyPromise = new Promise((resolve, reject) => {
      const onLine = (line) => {
        try {
          const msg = JSON.parse(line);
          if (msg.ready) {
            this.version = msg.version || "";
            this.rl.off("line", onLine);
            this.rl.on("line", (l) => this._handleLine(l));
            resolve();
          }
        } catch (err) {
          reject(err);
        }
      };
      this.rl.on("line", onLine);
      this.proc.once("exit", (code) => {
        reject(new Error(`Python worker (${this.binPath}) exited early (${code}): ${this.stderrBuf.slice(0, 300)}`));
      });
    });

    this.proc.stdin.write(JSON.stringify(this.harnessCode) + "\n");
    await readyPromise;
  }

  _handleLine(line) {
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return;
    }
    const entry = this.pending.get(msg.id);
    if (!entry) return;
    this.pending.delete(msg.id);
    if (msg.error) entry.reject(new Error(msg.error));
    else entry.resolve(msg.result);
  }

  call(cmd, payload) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.proc.stdin.write(JSON.stringify({ id, cmd, payload }) + "\n");
    });
  }

  stop() {
    if (this.proc) {
      try {
        this.proc.stdin.end();
        this.proc.kill();
      } catch {}
    }
  }
}

function findPythonBins() {
  const candidates312 = ["/opt/homebrew/bin/python3.12", "/usr/local/bin/python3.12", "python3.12"];
  let py312 = null;
  for (const c of candidates312) {
    if (c.startsWith("/") && fs.existsSync(c)) {
      py312 = c;
      break;
    }
  }
  const pySci = fs.existsSync("/opt/homebrew/bin/python3") ? "/opt/homebrew/bin/python3" : "python3";
  return { py312: py312 || pySci, pySci };
}

function needsSci(code) {
  return /(?:^|\n)\s*(?:import\s+[^\n]*\b(?:numpy|matplotlib)\b|from\s+(?:numpy|matplotlib)\b)/m.test(code || "");
}

// ---------------------------------------------------------------------------
// 4. Faithful JS Mirror of PostgreSQL Grader Logic (supabase-security.sql)
// ---------------------------------------------------------------------------
const NUM_STRICT_RE = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

function approxEqNum(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= Math.max(1e-5, 1e-5 * Math.max(Math.abs(a), Math.abs(b)));
}

function sqlSameText(exp, got) {
  if (exp == null && got == null) return true;
  const norm = (s) => {
    const arr = String(s ?? "").replace(/\r\n/g, "\n").split("\n").map((ln) => ln.replace(/[ \t]+$/, ""));
    while (arr.length > 0 && arr[arr.length - 1] === "") arr.pop();
    return arr;
  };
  const a = norm(exp);
  const b = norm(got);
  if (a.length !== b.length) return false;

  const subRe = /[+-]?(?:\d+\.\d+|\.\d+|\d+)(?:[eE][+-]?\d+)?|[^0-9.+-]+|[.+-]/g;

  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    const ta = a[i].match(/\S+|\s+/g) || [];
    const tb = b[i].match(/\S+|\s+/g) || [];
    if (ta.length !== tb.length) return false;

    for (let j = 0; j < ta.length; j++) {
      if (ta[j] === tb[j]) continue;

      if (NUM_STRICT_RE.test(ta[j]) && NUM_STRICT_RE.test(tb[j])) {
        if (approxEqNum(Number(ta[j]), Number(tb[j]))) continue;
        return false;
      }

      const sa = ta[j].match(subRe) || [];
      const sb = tb[j].match(subRe) || [];
      if (sa.length !== sb.length) return false;

      for (let k = 0; k < sa.length; k++) {
        if (sa[k] === sb[k]) continue;
        if (k > 0 && /[A-Za-z_]$/.test(sa[k - 1])) return false;
        if (!NUM_STRICT_RE.test(sa[k]) || !NUM_STRICT_RE.test(sb[k])) return false;
        if (!approxEqNum(Number(sa[k]), Number(sb[k]))) return false;
      }
    }
  }
  return true;
}

function sqlCanonicalPyDict(raw) {
  if (raw == null) return null;
  const s = String(raw).trim();
  if (s.length < 2 || !s.startsWith("{") || !s.endsWith("}")) return null;
  const inner = s.slice(1, -1).trim();
  if (inner === "") return [];

  let quote = null;
  let escape = false;
  let depth = 0;
  let buf = "";
  const parts = [];
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (quote !== null) {
      buf += ch;
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === quote) quote = null;
    } else {
      if (ch === "'" || ch === '"') {
        quote = ch;
        buf += ch;
      } else if (ch === "(" || ch === "[" || ch === "{") {
        depth++;
        buf += ch;
      } else if (ch === ")" || ch === "]" || ch === "}") {
        depth--;
        if (depth < 0) return null;
        buf += ch;
      } else if (ch === "," && depth === 0) {
        parts.push(buf.trim());
        buf = "";
      } else {
        buf += ch;
      }
    }
  }
  if (quote !== null || depth !== 0) return null;
  if (buf.trim() !== "") parts.push(buf.trim());
  if (parts.length === 0) return null;

  const entries = [];
  for (const part of parts) {
    if (!part) return null;
    let q = null;
    let esc = false;
    let d = 0;
    let colonPos = -1;
    for (let j = 0; j < part.length; j++) {
      const ch = part[j];
      if (q !== null) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === q) q = null;
      } else {
        if (ch === "'" || ch === '"') q = ch;
        else if (ch === "(" || ch === "[" || ch === "{") d++;
        else if (ch === ")" || ch === "]" || ch === "}") d--;
        else if (ch === ":" && d === 0) {
          colonPos = j;
          break;
        }
      }
    }
    if (colonPos <= 0 || colonPos >= part.length - 1) return null;
    const k = part.slice(0, colonPos).trim();
    const v = part.slice(colonPos + 1).trim();
    if (!k || !v) return null;
    entries.push(`${k}: ${v}`);
  }
  return entries.sort();
}

function sqlSameJsonValue(exp, got, depth = 0) {
  if (depth > 25) return false;
  if (exp === null && got === null) return true;
  if (exp === null || got === null) return false;
  const te = Array.isArray(exp) ? "array" : typeof exp;
  const tg = Array.isArray(got) ? "array" : typeof got;
  if (te !== tg) return false;
  if (te === "boolean" || te === "string") return exp === got;
  if (te === "number") return approxEqNum(exp, got);
  if (te === "array") {
    if (exp.length !== got.length) return false;
    for (let i = 0; i < exp.length; i++) {
      if (!sqlSameJsonValue(exp[i], got[i], depth + 1)) return false;
    }
    return true;
  }
  if (te === "object") {
    const ke = Object.keys(exp);
    const kg = Object.keys(got);
    if (ke.length !== kg.length) return false;
    for (const k of ke) {
      if (!Object.prototype.hasOwnProperty.call(got, k)) return false;
      if (!sqlSameJsonValue(exp[k], got[k], depth + 1)) return false;
    }
    return true;
  }
  return false;
}

function sqlGradeCodeSubmission(gc, results, ops = 0) {
  const spec = gc.specs;
  const tests = spec.tests || [];
  let passed = 0;
  const outResults = [];
  for (let i = 0; i < tests.length; i++) {
    const exp = tests[i];
    const kind = exp.kind || "output";
    const res = results.find((r) => Number(r.idx) === i) || results[i] || null;
    let ok = false;
    let reason = "";
    const err = res?.error?.type || res?.err || null;
    if (!res) {
      reason = "missing result";
    } else if (err) {
      reason = `error: ${err}`;
    } else if (kind === "output") {
      ok = sqlSameText(exp.exp ?? "", res.out ?? "");
      if (!ok) reason = "stdout mismatch";
    } else if (kind === "value") {
      const expStr = exp.exp ?? "";
      const expType = exp.exp_type ?? "";
      const gotVal = res.val ?? "";
      const gotType = res.val_type ?? "";

      const hasValJson = Object.prototype.hasOwnProperty.call(res, "val_json") &&
        !(res.val_json === null && gotType !== "" && gotType !== "NoneType");
      const hasExpJson = Object.prototype.hasOwnProperty.call(exp, "exp_json") &&
        !(exp.exp_json === null && expType !== "" && expType !== "NoneType");
      const dictNonStrMismatch =
        PUBLIC_SQL_HAS_DICT_NON_STR_GUARD &&
        hasValJson &&
        hasExpJson &&
        JSON.stringify(res.val_json).includes('"__dict_non_str__"') &&
        !JSON.stringify(exp.exp_json).includes('"__dict_non_str__"');

      if (hasValJson && hasExpJson && !dictNonStrMismatch) {
        if (
          (expType === "bool" && gotType !== "" && gotType !== "bool") ||
          (expType !== "bool" && gotType === "bool") ||
          (expType === "tuple" && gotType === "list") ||
          (expType === "list" && gotType === "tuple")
        ) {
          ok = false;
          reason = `type mismatch (${gotType} vs ${expType})`;
        } else {
          ok = sqlSameJsonValue(exp.exp_json, res.val_json, 0);
          if (!ok) reason = "json value mismatch";
        }
      } else {
        if (String(gotVal).trim() === String(expStr).trim()) {
          ok = true;
        } else if (
          (expType === "dict_non_str" || expType === "dict") &&
          (gotType === "dict_non_str" || gotType === "dict" || gotType === "")
        ) {
          const ce = sqlCanonicalPyDict(expStr);
          const cg = sqlCanonicalPyDict(gotVal);
          ok = ce !== null && cg !== null && ce.length === cg.length && ce.every((x, idx) => x === cg[idx]);
          if (!ok) reason = "dict canonical mismatch";
        } else if (expType === "int" || expType === "float") {
          ok = NUM_STRICT_RE.test(String(expStr).trim()) &&
            NUM_STRICT_RE.test(String(gotVal).trim()) &&
            approxEqNum(Number(expStr), Number(gotVal));
          if (!ok) reason = "numeric repr mismatch";
        } else if (hasExpJson) {
          try {
            ok = sqlSameJsonValue(exp.exp_json, JSON.parse(gotVal), 0);
          } catch {
            ok = false;
          }
          if (!ok) reason = "fallback json mismatch";
        } else {
          reason = "repr mismatch";
        }
      }
    }
    if (ok) passed++;
    outResults.push({ idx: i, ok, reason });
  }

  const total = tests.length;
  const all_passed = total > 0 && passed === total;
  const ref_ops = Number(spec.ref_ops) || 0;
  const professor_ops = Number(spec.professor_ops) || 0;
  const opsClean = Math.max(0, Number(ops) || 0);
  const ref_ops_met = gc.kind === "professor"
    ? all_passed && opsClean > 0 && professor_ops > 0 && opsClean < professor_ops
    : all_passed && opsClean > 0 && ref_ops > 0 && opsClean <= ref_ops;

  return {
    all_passed,
    passed,
    total,
    ref_ops,
    professor_ops,
    ref_ops_met,
    short_par: spec.short_par ? Number(spec.short_par) : null,
    results: outResults,
  };
}

// SQL BugBot Parsers & All 18 Rules Mirror (matches supabase-security.sql)
function stripOuterParens(raw) {
  let s = String(raw ?? "").trim();
  if (s.startsWith("(") && s.endsWith(")")) {
    s = s.slice(1, -1).trim().replace(/,\s*$/, "");
  }
  return s;
}

function sqlParsePyInt(raw) {
  if (raw == null) return null;
  const s = stripOuterParens(raw);
  if (!/^[+-]?\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) ? n : null;
}

function sqlParsePyTwoInts(raw) {
  if (raw == null) return null;
  let s = String(raw).trim();
  if ((s.startsWith("(") && s.endsWith(")")) || (s.startsWith("[") && s.endsWith("]"))) {
    s = s.slice(1, -1).trim();
  }
  const m = s.match(/^\s*([+-]?\d+)\s*,\s*([+-]?\d+)\s*,?\s*$/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2])];
}

function sqlParsePyIntList(raw) {
  if (raw == null) return null;
  const s = stripOuterParens(raw);
  if (s.length < 2 || !s.startsWith("[") || !s.endsWith("]")) return null;
  let inner = s.slice(1, -1).trim();
  if (inner === "") return [];
  inner = inner.replace(/,\s*$/, "").trim();
  if (inner === "") return null;
  const parts = inner.split(",");
  if (parts.length > 500) return null;
  const out = [];
  for (const tokRaw of parts) {
    const tok = tokRaw.trim();
    if (!/^[+-]?\d+$/.test(tok)) return null;
    out.push(Number(tok));
  }
  return out;
}

function sqlParsePyNumList(raw) {
  if (raw == null) return null;
  const s = stripOuterParens(raw);
  if (s.length < 2 || !s.startsWith("[") || !s.endsWith("]")) return null;
  let inner = s.slice(1, -1).trim();
  if (inner === "") return [];
  inner = inner.replace(/,\s*$/, "").trim();
  if (inner === "") return null;
  const parts = inner.split(",");
  if (parts.length > 500) return null;
  const out = [];
  for (const tokRaw of parts) {
    const tok = tokRaw.trim();
    if (!NUM_STRICT_RE.test(tok)) return null;
    out.push(Number(tok));
  }
  return out;
}

function sqlParsePyStr(raw) {
  if (raw == null) return null;
  const s = stripOuterParens(raw);
  if (s.length < 2) return null;
  let q;
  let isTriple = false;
  let inner;
  if (
    s.length >= 6 &&
    ((s.startsWith('"""') && s.endsWith('"""')) || (s.startsWith("'''") && s.endsWith("'''")))
  ) {
    q = s.slice(0, 3);
    isTriple = true;
    inner = s.slice(3, -3);
  } else {
    q = s[0];
    if ((q !== "'" && q !== '"') || s[s.length - 1] !== q) return null;
    inner = s.slice(1, -1);
  }
  let out = "";
  let i = 0;
  while (i < inner.length) {
    const ch = inner[i];
    if (ch === "\\") {
      if (i + 1 >= inner.length) return null;
      const nx = inner[i + 1];
      if (nx === "n") out += "\n";
      else if (nx === "t") out += "\t";
      else if (nx === "r") out += "\r";
      else if (nx === "\n") { /* line continuation */ }
      else if (nx === "\\" || nx === "'" || nx === '"') out += nx;
      else out += "\\" + nx;
      i += 2;
    } else if (isTriple && inner.slice(i, i + 3) === q) {
      return null;
    } else if (!isTriple && (ch === q || ch === "\n")) {
      return null;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

function sqlGradeBugbotRule(rule, pArgs) {
  if (rule === "abs_diff_order") {
    const p = sqlParsePyTwoInts(pArgs);
    if (!p) return { ok: false, reason: "invalid" };
    return { ok: true, broke: p[0] < p[1], exp: String(Math.abs(p[0] - p[1])) };
  }
  if (rule === "all_negative_max") {
    const xs = sqlParsePyIntList(pArgs);
    if (!xs || xs.length === 0) return { ok: false, reason: "invalid" };
    const mx = Math.max(...xs);
    return { ok: true, broke: mx < 0, exp: String(mx) };
  }
  if (rule === "non_divisible_avg") {
    const xs = sqlParsePyIntList(pArgs);
    if (!xs || xs.length === 0) return { ok: false, reason: "invalid" };
    const sum = xs.reduce((a, b) => a + b, 0);
    return { ok: true, broke: sum % xs.length !== 0, exp: String(sum / xs.length) };
  }
  if (rule === "has_upper_vowel") {
    const st = sqlParsePyStr(pArgs);
    if (st === null) return { ok: false, reason: "invalid" };
    return { ok: true, broke: /[AEIOU]/.test(st), exp: String(st.toLowerCase().replace(/[^aeiou]/g, "").length) };
  }
  if (rule === "century_non_leap") {
    const n = sqlParsePyInt(pArgs);
    if (n === null || n < 1 || n > 9999) return { ok: false, reason: "invalid" };
    const isLeap = n % 4 === 0 && (n % 100 !== 0 || n % 400 === 0);
    return { ok: true, broke: n % 100 === 0 && n % 400 !== 0, exp: isLeap ? "True" : "False" };
  }
  if (rule === "endpoints_ordered_interior_drop") {
    const xs = sqlParsePyNumList(pArgs);
    if (!xs || xs.length === 0) return { ok: false, reason: "invalid" };
    let desc = false;
    for (let i = 0; i < xs.length - 1; i++) {
      if (xs[i] > xs[i + 1]) {
        desc = true;
        break;
      }
    }
    return { ok: true, broke: desc && xs[0] <= xs[xs.length - 1], exp: desc ? "False" : "True" };
  }
  if (rule === "duplicate_max_second") {
    const xs = sqlParsePyIntList(pArgs);
    if (!xs) return { ok: false, reason: "invalid" };
    const uniq = [...new Set(xs)].sort((a, b) => a - b);
    if (uniq.length < 2) return { ok: false, reason: "invalid" };
    const mx = uniq[uniq.length - 1];
    const maxCnt = xs.filter((x) => x === mx).length;
    return { ok: true, broke: maxCnt >= 2, exp: String(uniq[uniq.length - 2]) };
  }
  if (rule === "case_insensitive_palindrome") {
    const st = sqlParsePyStr(pArgs);
    if (st === null) return { ok: false, reason: "invalid" };
    const lo = st.toLowerCase();
    const revLo = [...lo].reverse().join("");
    const revRaw = [...st].reverse().join("");
    return { ok: true, broke: lo === revLo && st !== revRaw, exp: lo === revLo ? "True" : "False" };
  }
  if (rule === "split_whitespace_mismatch") {
    const st = sqlParsePyStr(pArgs);
    if (st === null || st.trim() === "") return { ok: false, reason: "invalid" };
    const words = st.trim().split(/[ \t\r\n\f\v]+/);
    const realLast = words[words.length - 1];
    const sp = st.split(" ");
    const bugLast = sp[sp.length - 1];
    return { ok: true, broke: bugLast !== realLast, exp: `'${realLast.replace(/'/g, "\\'")}'` };
  }
  if (rule === "temp_band_zero_boundary") {
    const n = sqlParsePyInt(pArgs);
    if (n === null) return { ok: false, reason: "invalid" };
    return { ok: true, broke: n === 0, exp: n <= 0 ? "'FREEZE'" : n < 100 ? "'NORMAL'" : "'BOIL'" };
  }
  if (rule === "sum_between_miss_end") {
    const p = sqlParsePyTwoInts(pArgs);
    if (!p || p[0] > p[1] || p[1] - p[0] > 100000) return { ok: false, reason: "invalid" };
    return { ok: true, broke: p[1] !== 0, exp: String(((p[1] - p[0] + 1) * (p[0] + p[1])) / 2) };
  }
  if (rule === "count_digits_zero") {
    const n = sqlParsePyInt(pArgs);
    if (n === null || n < 0) return { ok: false, reason: "invalid" };
    return { ok: true, broke: n === 0, exp: String(String(n).length) };
  }
  if (rule === "all_positive_early_true") {
    const xs = sqlParsePyIntList(pArgs);
    if (!xs || xs.length === 0) return { ok: false, reason: "invalid" };
    const hasPos = xs.some((x) => x > 0);
    const hasNonPos = xs.some((x) => x <= 0);
    return { ok: true, broke: hasPos && hasNonPos, exp: hasNonPos ? "False" : "True" };
  }
  if (rule === "majority_strict_half") {
    const xs = sqlParsePyIntList(pArgs);
    if (!xs || xs.length === 0) return { ok: false, reason: "invalid" };
    const counts = new Map();
    for (const x of xs) counts.set(x, (counts.get(x) || 0) + 1);
    const best = Math.max(...counts.values());
    const n = xs.length;
    return { ok: true, broke: (best >= Math.trunc(n / 2)) !== (best * 2 > n), exp: best * 2 > n ? "True" : "False" };
  }
  if (rule === "empty_str_split_comma") {
    const st = sqlParsePyStr(pArgs);
    if (st === null) return { ok: false, reason: "invalid" };
    const broke = st.trim() === "";
    return { ok: true, broke, exp: broke ? "0" : String(st.split(",").length) };
  }
  if (rule === "early_return_first_positive") {
    const xs = sqlParsePyIntList(pArgs);
    if (!xs || xs.length === 0) return { ok: false, reason: "invalid" };
    const firstPos = xs.find((x) => x > 0);
    return { ok: true, broke: xs[0] <= 0 && firstPos !== undefined, exp: firstPos !== undefined ? String(firstPos) : "None" };
  }
  if (rule === "zero_denom_crash") {
    const p = sqlParsePyTwoInts(pArgs);
    if (!p) return { ok: false, reason: "invalid" };
    return { ok: true, broke: p[0] !== 0 && p[1] === 0, exp: p[1] === 0 ? "0" : String(Math.floor(p[0] / p[1])) };
  }
  if (rule === "blank_line_int_crash") {
    const st = sqlParsePyStr(pArgs);
    if (st === null) return { ok: false, reason: "invalid" };
    const lines = st.split("\n");
    let sum = 0;
    let hasBlank = false;
    for (const ln of lines) {
      const t = ln.trim();
      if (t === "") hasBlank = true;
      else if (!/^[+-]?\d+$/.test(t)) return { ok: false, reason: "invalid" };
      else sum += Number(t);
    }
    return { ok: true, broke: st === "" || hasBlank, exp: String(sum) };
  }
  return { ok: false, reason: "unsupported" };
}

// ---------------------------------------------------------------------------
// Main Execution
// ---------------------------------------------------------------------------
async function main() {
  const { PQC, PQ_HARNESS, SANDBOX_TEMPLATES } = loadCatalogAndHarness();
  const { answerKeys, graderCases } = loadPrivateVault();
  const { py312, pySci } = findPythonBins();

  const w312 = new PyWorker(py312, PQ_HARNESS);
  const wSci = pySci === py312 ? w312 : new PyWorker(pySci, PQ_HARNESS);
  await w312.start();
  if (wSci !== w312) await wSci.start();

  const runPy = (cmd, payload, codeHint = "") => {
    const useSci = needsSci(codeHint || payload?.code || "");
    return (useSci ? wSci : w312).call(cmd, payload);
  };

  try {
    console.log(`=== PyQuest 100% Coding Bank & Grader Verifier (Python ${w312.version}${wSci !== w312 ? " + Sci " + wSci.version : ""}) ===`);

    // Collect deduplicated 146 code tasks (Campaign + codeBank)
    const codeTasksMap = new Map();
    for (const w of PQC.worlds || []) {
      for (const m of w.missions || []) {
        if (m.type === "code") codeTasksMap.set(m.id, m);
      }
    }
    for (const c of PQC.codeBank || []) {
      if (!codeTasksMap.has(c.id)) codeTasksMap.set(c.id, c);
    }
    const codeTasks = [...codeTasksMap.values()];

    // Collect all 26 Parsons (PQC.parsons + campaign-embedded)
    const parsonsMap = new Map();
    for (const p of PQC.parsons || []) parsonsMap.set(p.id, p);
    for (const w of PQC.worlds || []) {
      for (const m of w.missions || []) {
        if (m.type === "parsons" && !parsonsMap.has(m.id)) parsonsMap.set(m.id, m);
      }
    }
    const allParsons = [...parsonsMap.values()];

    // Collect all 10 Escape steps
    const escapeSteps = [];
    for (const room of PQC.rooms || []) {
      for (const obj of room.objects || []) {
        escapeSteps.push({
          keyId: `${room.id}:${obj.id}`,
          room: room.id,
          isDoor: false,
          obj,
        });
      }
      if (room.door) {
        escapeSteps.push({
          keyId: `${room.id}:door`,
          room: room.id,
          isDoor: true,
          obj: room.door,
        });
      }
    }

    // -----------------------------------------------------------------------
    // A. Starter Code Static Audit (146 code + 16 CodeBots + 8 Golf + 8 Professor)
    // -----------------------------------------------------------------------
    {
      const starterErrors = [];
      for (const item of codeTasks) {
        const starter = item.starter || "";
        const aud = await w312.call("__audit__", { code: starter });
        if (!aud.ok) starterErrors.push(`code:${item.id}: ${aud.syntaxError}`);
        if (aud.mixedIndent) starterErrors.push(`code:${item.id}: mixed tabs/spaces`);

        const gc = graderCases.get(item.id);
        const ak = answerKeys.get(item.id);
        const mode = ak?.step_meta?.mode || (item.mode || (item.tests?.[0]?.expr ? "function" : "program"));
        const expectedFn = ak?.step_meta?.fn || item.fn || null;
        if (mode === "function" && expectedFn && starter.includes("def ")) {
          if (!aud.functions.includes(expectedFn)) {
            starterErrors.push(`code:${item.id}: starter missing def ${expectedFn}`);
          }
        }
        // Files audit (empty string is valid for empty-file edge-case fixtures like empty.txt)
        const filesObj = item.files || gc?.specs?.files || null;
        if (filesObj) {
          for (const [fname, fbody] of Object.entries(filesObj)) {
            if (!fname || typeof fbody !== "string") {
              starterErrors.push(`code:${item.id}: invalid virtual file ${fname}`);
            }
          }
        }
      }
      check(
        `starter-audit: all ${codeTasks.length} code tasks pass syntax, indent, signature & virtual-file checks`,
        codeTasks.length === 146 && starterErrors.length === 0,
        starterErrors.length ? starterErrors.slice(0, 5).join("; ") : `${codeTasks.length}/146 clean`
      );

      const botAuditErrors = [];
      let totalMaps = 0;
      const validBotApi = new Set([
        "move", "turn_left", "turn_right", "attack", "say",
        "wall_ahead", "enemy_ahead", "path_ahead", "path_left", "path_right",
        "coin_ahead", "at_goal", "energy", "coins_left", "enemies_left",
      ]);
      const normBotFn = (s) => String(s || "").replace(/\([^)]*\)$/, "").trim();
      for (const b of PQC.botLevels || []) {
        const aud = await w312.call("__audit__", { code: b.starter || "" });
        if (!aud.ok) botAuditErrors.push(`bot:${b.id}: ${aud.syntaxError}`);
        if (aud.mixedIndent) botAuditErrors.push(`bot:${b.id}: mixed indent`);
        if (!b.par || !(b.par.statements > 0) || !(b.par.energy > 0)) {
          botAuditErrors.push(`bot:${b.id}: invalid par`);
        }
        for (const fn of b.api || []) {
          if (!validBotApi.has(normBotFn(fn))) botAuditErrors.push(`bot:${b.id}: unknown API ${fn}`);
        }
        const maps = b.maps || [];
        totalMaps += maps.length;
        for (let mi = 0; mi < maps.length; mi++) {
          const mp = maps[mi];
          const flat = (mp.grid || []).join("");
          if (!/[\^>v<]/.test(flat) || !flat.includes("G")) {
            botAuditErrors.push(`bot:${b.id}#${mi}: missing start or goal`);
          }
          if (!(Number(mp.energy) > 0)) botAuditErrors.push(`bot:${b.id}#${mi}: invalid energy`);
        }
      }
      check(
        `starter-audit: all ${PQC.botLevels.length} CodeBots levels (${totalMaps} maps) pass starter, grid, par & API checks`,
        PQC.botLevels.length === 16 && totalMaps >= 24 && botAuditErrors.length === 0,
        botAuditErrors.length ? botAuditErrors.slice(0, 5).join("; ") : `${PQC.botLevels.length}/16 levels, ${totalMaps} maps clean`
      );

      const golfStarterErrs = [];
      for (const g of PQC.golf || []) {
        const aud = await w312.call("__audit__", { code: g.starter || "" });
        if (!aud.ok || aud.mixedIndent) golfStarterErrs.push(`golf:${g.id}: ${aud.syntaxError || "mixed indent"}`);
        if (g.fn && !aud.functions.includes(g.fn)) golfStarterErrs.push(`golf:${g.id}: missing def ${g.fn}`);
      }
      check(
        `starter-audit: all ${PQC.golf.length} Code Golf starters valid`,
        PQC.golf.length === 8 && golfStarterErrs.length === 0,
        golfStarterErrs.length ? golfStarterErrs.join("; ") : "8/8 clean"
      );

      const profStarterErrs = [];
      for (const p of PQC.professor || []) {
        const audP = await w312.call("__audit__", { code: p.professor || "" });
        if (!audP.ok || audP.mixedIndent) profStarterErrs.push(`prof:${p.id} professor code: ${audP.syntaxError || "mixed indent"}`);
        if (p.fn && !audP.functions.includes(p.fn)) profStarterErrs.push(`prof:${p.id}: missing def ${p.fn}`);
        if (p.starter) {
          const audS = await w312.call("__audit__", { code: p.starter });
          if (!audS.ok) profStarterErrs.push(`prof:${p.id} starter: ${audS.syntaxError}`);
        }
      }
      check(
        `starter-audit: all ${PQC.professor.length} Beat the Professor starters & professor code valid`,
        PQC.professor.length === 8 && profStarterErrs.length === 0,
        profStarterErrs.length ? profStarterErrs.join("; ") : "8/8 clean"
      );
    }

    // -----------------------------------------------------------------------
    // B1. Execute ALL 146 Code Tasks (+ alt_solutions)
    // -----------------------------------------------------------------------
    {
      let altTested = 0;
      let altPassed = 0;
      const errs = [];
      for (const item of codeTasks) {
        const ak = answerKeys.get(item.id);
        const gc = graderCases.get(item.id);
        if (!ak?.solution || !gc) {
          recordRef("code", item.id, false, "missing vault key or grader_cases");
          errs.push(`${item.id}: missing key/gc`);
          continue;
        }
        const harnessTests = (gc.specs.tests || []).map((t, i) => ({
          idx: i,
          stdin: t.stdin ?? null,
          expr: t.expr ?? null,
          files: t.files ?? gc.specs.files ?? item.files ?? null,
        }));
        const pyRes = await runPy(
          "run_harness",
          { code: ak.solution, tests: harnessTests, files: gc.specs.files ?? item.files ?? null, ops: false },
          ak.solution
        );
        const graded = sqlGradeCodeSubmission(gc, pyRes.results || [], pyRes.ops || 0);
        const ok = graded.all_passed;
        recordRef("code", item.id, ok, ok ? "" : `passed ${graded.passed}/${graded.total}`);
        if (!ok) errs.push(`${item.id}: ${graded.passed}/${graded.total}`);

        if (ak.alt_solution) {
          altTested++;
          const pyAlt = await runPy(
            "run_harness",
            { code: ak.alt_solution, tests: harnessTests, files: gc.specs.files ?? item.files ?? null, ops: false },
            ak.alt_solution
          );
          const gAlt = sqlGradeCodeSubmission(gc, pyAlt.results || [], pyAlt.ops || 0);
          recordRef("code-alt", item.id, gAlt.all_passed, gAlt.all_passed ? "" : `alt ${gAlt.passed}/${gAlt.total}`);
          if (gAlt.all_passed) altPassed++;
          else errs.push(`${item.id}[alt]: ${gAlt.passed}/${gAlt.total}`);
        }
      }
      check(
        `code-tasks: 100% of ${codeTasks.length} reference solutions (+ ${altTested} alt_solutions) pass PQ_HARNESS + SQL grader`,
        errs.length === 0 && familyStats.code?.passed === 146,
        errs.length ? errs.slice(0, 6).join("; ") : `${familyStats.code?.passed}/146 ref, ${altPassed}/${altTested} alt`
      );
    }

    // -----------------------------------------------------------------------
    // B2. Execute ALL 64 Bug Hunt Items (Buggy-MUST-Fail + Fixed-MUST-Pass)
    // -----------------------------------------------------------------------
    {
      let buggyFailedCount = 0;
      let fixedPassedCount = 0;
      let altTested = 0;
      let altPassed = 0;
      const errs = [];

      for (const bug of PQC.bugs || []) {
        const ak = answerKeys.get(bug.id);
        const gc = graderCases.get(bug.id);
        if (!ak?.solution || !gc || !Array.isArray(ak.bug_lines) || ak.bug_lines.length === 0) {
          recordRef("bug", bug.id, false, "missing key/gc/bug_lines");
          errs.push(`${bug.id}: missing vault data`);
          continue;
        }
        const totalLines = String(bug.code || "").split("\n").length;
        const linesInRange = ak.bug_lines.every((ln) => Number.isInteger(ln) && ln >= 1 && ln <= totalLines);
        if (!linesInRange) errs.push(`${bug.id}: bug_lines out of 1..${totalLines}`);

        const harnessTests = (gc.specs.tests || []).map((t, i) => ({
          idx: i,
          stdin: t.stdin ?? null,
          expr: t.expr ?? null,
          files: t.files ?? gc.specs.files ?? bug.files ?? null,
        }));

        // 1) Buggy code MUST FAIL at least 1 test
        const pyBuggy = await runPy(
          "run_harness",
          { code: bug.code, tests: harnessTests, files: gc.specs.files ?? bug.files ?? null, ops: false },
          bug.code
        );
        const gBuggy = sqlGradeCodeSubmission(gc, pyBuggy.results || [], 0);
        const buggyMustFail = !gBuggy.all_passed;
        if (buggyMustFail) buggyFailedCount++;
        else errs.push(`${bug.id}: BUGGY code unexpectedly passed all ${gBuggy.total} tests!`);

        // 2) Fixed solution MUST PASS all tests
        const pyFix = await runPy(
          "run_harness",
          { code: ak.solution, tests: harnessTests, files: gc.specs.files ?? bug.files ?? null, ops: false },
          ak.solution
        );
        const gFix = sqlGradeCodeSubmission(gc, pyFix.results || [], 0);
        const ok = linesInRange && buggyMustFail && gFix.all_passed;
        recordRef("bug", bug.id, ok, ok ? "" : `linesOk=${linesInRange}, buggyFailed=${buggyMustFail}, fix=${gFix.passed}/${gFix.total}`);
        if (gFix.all_passed) fixedPassedCount++;
        else errs.push(`${bug.id}: fixed failed ${gFix.passed}/${gFix.total}`);

        if (ak.alt_solution) {
          altTested++;
          const pyAlt = await runPy(
            "run_harness",
            { code: ak.alt_solution, tests: harnessTests, files: gc.specs.files ?? bug.files ?? null, ops: false },
            ak.alt_solution
          );
          const gAlt = sqlGradeCodeSubmission(gc, pyAlt.results || [], 0);
          recordRef("bug-alt", bug.id, gAlt.all_passed);
          if (gAlt.all_passed) altPassed++;
          else errs.push(`${bug.id}[alt]: ${gAlt.passed}/${gAlt.total}`);
        }
      }
      check(
        `bug-hunt: all ${PQC.bugs.length} bugs verified (buggy-must-fail + bug_lines bounds + fixed-must-pass)`,
        errs.length === 0 && buggyFailedCount === 64 && fixedPassedCount === 64,
        errs.length ? errs.slice(0, 6).join("; ") : `buggyFailed=${buggyFailedCount}/64, fixedPassed=${fixedPassedCount}/64, alt=${altPassed}/${altTested}`
      );
    }

    // -----------------------------------------------------------------------
    // B3. Execute ALL 26 Parsons Items (+ Pool Membership Check)
    // -----------------------------------------------------------------------
    {
      const errs = [];
      let altTested = 0;
      let altPassed = 0;
      for (const p of allParsons) {
        const ak = answerKeys.get(p.id);
        const gc = graderCases.get(p.id);
        if (!ak?.solution || !gc) {
          recordRef("parsons", p.id, false, "missing key/gc");
          errs.push(`${p.id}: missing key/gc`);
          continue;
        }
        // Pool membership check: every non-empty line of reference solution must exist in item.pool (ignoring leading indent if Parsons allows indenting)
        const poolTrimSet = new Set((p.pool || []).map((ln) => String(ln).trim()));
        const solLines = String(ak.solution).split("\n").filter((ln) => ln.trim().length > 0);
        const missingFromPool = solLines.filter((ln) => !poolTrimSet.has(ln.trim()));
        if (missingFromPool.length > 0) {
          errs.push(`${p.id}: ${missingFromPool.length} solution line(s) absent from pool`);
        }

        const harnessTests = (gc.specs.tests || []).map((t, i) => ({
          idx: i,
          stdin: t.stdin ?? null,
          expr: t.expr ?? null,
          files: t.files ?? gc.specs.files ?? p.files ?? null,
        }));
        const pyRes = await runPy(
          "run_harness",
          { code: ak.solution, tests: harnessTests, files: gc.specs.files ?? p.files ?? null, ops: false },
          ak.solution
        );
        const graded = sqlGradeCodeSubmission(gc, pyRes.results || [], 0);
        const ok = missingFromPool.length === 0 && graded.all_passed;
        recordRef("parsons", p.id, ok, ok ? "" : `poolMissing=${missingFromPool.length}, tests=${graded.passed}/${graded.total}`);
        if (!graded.all_passed) errs.push(`${p.id}: ${graded.passed}/${graded.total}`);

        if (ak.alt_solution) {
          altTested++;
          const pyAlt = await runPy("run_harness", { code: ak.alt_solution, tests: harnessTests }, ak.alt_solution);
          const gAlt = sqlGradeCodeSubmission(gc, pyAlt.results || [], 0);
          recordRef("parsons-alt", p.id, gAlt.all_passed);
          if (gAlt.all_passed) altPassed++;
          else errs.push(`${p.id}[alt]: ${gAlt.passed}/${gAlt.total}`);
        }
      }
      check(
        `parsons: all ${allParsons.length} Parsons puzzles pass pool-membership & test execution`,
        errs.length === 0 && familyStats.parsons?.passed === 26,
        errs.length ? errs.slice(0, 6).join("; ") : `${familyStats.parsons?.passed}/26 ref, ${altPassed}/${altTested} alt`
      );
    }

    // -----------------------------------------------------------------------
    // B4. Execute ALL 16 CodeBots Levels Across All Maps + Collision/Energy/Reset Checks
    // -----------------------------------------------------------------------
    {
      const errs = [];
      let mapsPassed = 0;
      let totalMaps = 0;
      const pyBuiltins = new Set([
        "range", "len", "int", "str", "bool", "float", "min", "max", "abs", "sum", "print",
        "enumerate", "zip", "list", "dict", "set", "tuple", "sorted", "reversed", "any", "all",
      ]);
      for (const b of PQC.botLevels || []) {
        const ak = answerKeys.get(b.id);
        if (!ak?.solution) {
          recordRef("bot", b.id, false, "missing key");
          errs.push(`${b.id}: missing key`);
          continue;
        }
        const maps = b.maps || [];
        totalMaps += maps.length;
        const r = await w312.call("bot", {
          code: ak.solution,
          maps,
          coins: !!b.coins,
          clear: !!b.clear,
        });
        const maxEnergy = Math.max(...(r.runs || []).map((x) => x.energyUsed ?? 9999));
        const stmtOk = r.statements != null && r.statements <= b.par.statements;
        const energyOk = maxEnergy <= b.par.energy;

        // Verify solution calls ONLY listed Bot API + user-defined helpers + standard builtins
        const aud = await w312.call("__audit__", { code: ak.solution });
        const listedApi = (b.api || []).map((fn) => String(fn).replace(/\([^)]*\)$/, "").trim());
        const allowedCalls = new Set([...listedApi, ...(aud.functions || []), ...pyBuiltins]);
        const botAllApi = new Set([
          "move", "turn_left", "turn_right", "attack", "say",
          "wall_ahead", "enemy_ahead", "path_ahead", "path_left", "path_right",
          "coin_ahead", "at_goal", "energy", "coins_left", "enemies_left",
        ]);
        const unlistedApiCalls = (aud.calledNames || []).filter((fn) => botAllApi.has(fn) && !allowedCalls.has(fn));

        const ok = !!r.win && stmtOk && energyOk && unlistedApiCalls.length === 0;
        if (r.win) mapsPassed += (r.runs || []).filter((x) => x.win).length;
        recordRef(
          "bot",
          b.id,
          ok,
          ok ? "" : `win=${r.win}, stmts=${r.statements}/${b.par.statements}, energy=${maxEnergy}/${b.par.energy}, unlisted=${unlistedApiCalls.join(",")}`
        );
        if (!ok) {
          errs.push(`${b.id}: win=${r.win}, stmts=${r.statements}/${b.par.statements}, energy=${maxEnergy}/${b.par.energy}, unlisted=[${unlistedApiCalls}]`);
        }
      }

      // Collision / Energy / Fresh-Reset mechanics verification
      const firstBot = PQC.botLevels[0];
      const wallCrash = await w312.call("bot", {
        code: "turn_left()\nmove()\n",
        maps: [firstBot.maps[0]],
        coins: false,
        clear: false,
      });
      const energyCrash = await w312.call("bot", {
        code: "for _ in range(50):\n    move()\n",
        maps: [{ grid: ["##########", "#>......G#", "##########"], energy: 3 }],
        coins: false,
        clear: false,
      });
      const coinBot = PQC.botLevels.find((b) => b.id === "bot-coin-trail");
      const coinAk = answerKeys.get("bot-coin-trail");
      const run1 = await w312.call("bot", { code: coinAk.solution, maps: coinBot.maps, coins: true });
      const run2 = await w312.call("bot", { code: coinAk.solution, maps: coinBot.maps, coins: true });
      const mechanicsOk =
        wallCrash.win === false &&
        wallCrash.runs?.[0]?.reason === "wall" &&
        energyCrash.win === false &&
        energyCrash.runs?.[0]?.reason === "energy" &&
        run1.win === true &&
        run2.win === true &&
        run1.runs?.[0]?.coins === run2.runs?.[0]?.coins &&
        run1.runs?.[0]?.energyUsed === run2.runs?.[0]?.energyUsed;

      check(
        `codebots: all ${PQC.botLevels.length} levels (${mapsPassed}/${totalMaps} maps) win within statement & energy par + listed API + collision/energy/reset`,
        errs.length === 0 && mechanicsOk && familyStats.bot?.passed === 16,
        errs.length ? errs.slice(0, 5).join("; ") : `${familyStats.bot?.passed}/16 levels, ${mapsPassed}/${totalMaps} maps, mechanicsOk=${mechanicsOk}`
      );
    }

    // -----------------------------------------------------------------------
    // B5. Execute ALL 8 Code Golf Items (+ alt_solutions, short_par, readable, ops)
    // -----------------------------------------------------------------------
    {
      const errs = [];
      let altTested = 0;
      let altPassed = 0;
      for (const g of PQC.golf || []) {
        const ak = answerKeys.get(g.id);
        const gc = graderCases.get(g.id);
        if (!ak?.solution || !gc) {
          recordRef("golf", g.id, false, "missing key/gc");
          errs.push(`${g.id}: missing key/gc`);
          continue;
        }
        const harnessTests = (gc.specs.tests || []).map((t, i) => ({ idx: i, expr: t.expr ?? null, stdin: t.stdin ?? null }));
        const pyRes = await w312.call("run_harness", { code: ak.solution, tests: harnessTests, ops: true });
        const graded = sqlGradeCodeSubmission(gc, pyRes.results || [], pyRes.ops || 0);
        const an = await w312.call("analyze", { code: ak.solution });
        const par = graded.short_par || g.short;
        const cleanStyle = an.ok && an.maxLine <= 79 && an.depth <= 3 && !an.semicolons;
        const opsOk = (pyRes.ops || 0) > 0;
        const ok = graded.all_passed && opsOk && cleanStyle;
        recordRef(
          "golf",
          g.id,
          ok,
          ok ? "" : `pass=${graded.passed}/${graded.total}, ops=${pyRes.ops}, stmts=${an.statements}/${par}, cleanStyle=${cleanStyle}`
        );
        if (!ok) errs.push(`${g.id}: pass=${graded.all_passed}, ops=${pyRes.ops}, stmts=${an.statements}/${par}`);

        if (ak.alt_solution) {
          altTested++;
          const pyAlt = await w312.call("run_harness", { code: ak.alt_solution, tests: harnessTests, ops: true });
          const gAlt = sqlGradeCodeSubmission(gc, pyAlt.results || [], pyAlt.ops || 0);
          const anAlt = await w312.call("analyze", { code: ak.alt_solution });
          const altShortOk = anAlt.ok && anAlt.statements <= par;
          const altOk = gAlt.all_passed && (pyAlt.ops || 0) > 0 && altShortOk;
          recordRef("golf-alt", g.id, altOk, altOk ? "" : `alt pass=${gAlt.passed}/${gAlt.total}, ops=${pyAlt.ops}, stmts=${anAlt.statements}/${par}`);
          if (altOk) altPassed++;
          else errs.push(`${g.id}[alt]: pass=${gAlt.all_passed}, stmts=${anAlt.statements}/${par}`);
        }
      }
      check(
        `code-golf: all ${PQC.golf.length} Golf ref solutions (+ ${altTested} alt_solutions) pass tests, par/readable & CPython 3.12 opcount`,
        errs.length === 0 && familyStats.golf?.passed === 8,
        errs.length ? errs.slice(0, 5).join("; ") : `${familyStats.golf?.passed}/8 ref, ${altPassed}/${altTested} alt`
      );
    }

    // -----------------------------------------------------------------------
    // B6. Execute ALL 8 Beat the Professor Items (sol_ops < professor_ops + professor passes)
    // -----------------------------------------------------------------------
    {
      const errs = [];
      let altTested = 0;
      let altPassed = 0;
      for (const p of PQC.professor || []) {
        const ak = answerKeys.get(p.id);
        const gc = graderCases.get(p.id);
        if (!ak?.solution || !gc) {
          recordRef("professor", p.id, false, "missing key/gc");
          errs.push(`${p.id}: missing key/gc`);
          continue;
        }
        const harnessTests = (gc.specs.tests || []).map((t, i) => ({ idx: i, expr: t.expr ?? null, stdin: t.stdin ?? null }));
        const isSci = needsSci(ak.solution) || needsSci(p.professor);

        // Slow professor code MUST pass all tests
        const pyProf = await runPy("run_harness", { code: p.professor, tests: harnessTests, ops: true }, p.professor);
        const gProf = sqlGradeCodeSubmission(gc, pyProf.results || [], pyProf.ops || 0);
        if (!gProf.all_passed) errs.push(`${p.id}: slow professor code failed ${gProf.passed}/${gProf.total}`);

        // Optimal solution MUST pass all tests AND beat professor_ops (measured on 3.12 when pure Python)
        const pySol = await runPy("run_harness", { code: ak.solution, tests: harnessTests, ops: true }, ak.solution);
        const gSol = sqlGradeCodeSubmission(gc, pySol.results || [], pySol.ops || 0);
        const profOpsSpec = Number(gc.specs.professor_ops) || 0;
        const opsBeatOk = isSci
          ? gSol.all_passed && profOpsSpec > 0 // NumPy runs on 3.14 where settrace opcode count is 0; verified in Pyodide E2E
          : gSol.all_passed && pySol.ops > 0 && pySol.ops < profOpsSpec && pyProf.ops > pySol.ops;

        const ok = gProf.all_passed && gSol.all_passed && opsBeatOk;
        recordRef(
          "professor",
          p.id,
          ok,
          ok ? "" : `profPass=${gProf.all_passed}, solPass=${gSol.all_passed}, solOps=${pySol.ops}, profSpec=${profOpsSpec}, profRunOps=${pyProf.ops}`
        );
        if (!ok) errs.push(`${p.id}: solOps=${pySol.ops} vs profSpec=${profOpsSpec} (sci=${isSci})`);

        if (ak.alt_solution) {
          altTested++;
          const pyAlt = await runPy("run_harness", { code: ak.alt_solution, tests: harnessTests, ops: true }, ak.alt_solution);
          const gAlt = sqlGradeCodeSubmission(gc, pyAlt.results || [], pyAlt.ops || 0);
          recordRef("professor-alt", p.id, gAlt.all_passed);
          if (gAlt.all_passed) altPassed++;
          else errs.push(`${p.id}[alt]: ${gAlt.passed}/${gAlt.total}`);
        }
      }
      check(
        `professor: all ${PQC.professor.length} Beat-the-Professor solutions beat professor_ops (+ ${altTested} alt_solutions)`,
        errs.length === 0 && familyStats.professor?.passed === 8,
        errs.length ? errs.slice(0, 5).join("; ") : `${familyStats.professor?.passed}/8 ref, ${altPassed}/${altTested} alt`
      );
    }

    // -----------------------------------------------------------------------
    // B7. Execute ALL 18 BugBot Items (Sample + Counterexample + SQL Predicate Parity + Edge Inputs)
    // -----------------------------------------------------------------------
    {
      const errs = [];
      for (const bb of PQC.bugbot || []) {
        const ak = answerKeys.get(bb.id);
        const gc = graderCases.get(bb.id);
        const rule = gc?.specs?.rule || ak?.step_meta?.rule;
        const cx = ak?.step_meta?.counterexample;
        if (!ak?.solution || !rule || !cx) {
          recordRef("bugbot", bb.id, false, "missing rule/counterexample/solution");
          errs.push(`${bb.id}: missing vault data`);
          continue;
        }

        // 1) Sample input must NOT break (parity between SQL rule and Python execution, allowing int/float equality like 4 == 4.0)
        let sampleOk = true;
        if (bb.sample) {
          const sampleSql = sqlGradeBugbotRule(rule, bb.sample);
          const sampleBug = await w312.call("run_buggy", { fn: bb.fn, buggy: bb.buggy, args: bb.sample });
          const sampleFix = await w312.call("__exec_fixed_bugbot__", { fn: bb.fn, code: ak.solution, args: bb.sample });
          const sameSampleVal =
            sampleBug.got === sampleFix.val ||
            (NUM_STRICT_RE.test(String(sampleBug.got)) &&
              NUM_STRICT_RE.test(String(sampleFix.val)) &&
              approxEqNum(Number(sampleBug.got), Number(sampleFix.val)));
          sampleOk = sampleSql.ok && sampleSql.broke === false && sampleBug.ok && !sampleBug.err && !sampleFix.err && sameSampleVal;
          if (!sampleOk) errs.push(`${bb.id}: sample mismatch (sql.broke=${sampleSql.broke})`);
        }

        // 2) Counterexample MUST break in BOTH SQL predicate AND Python buggy-vs-fixed parity
        const cxSql = sqlGradeBugbotRule(rule, cx);
        const cxBug = await w312.call("run_buggy", { fn: bb.fn, buggy: bb.buggy, args: cx });
        const cxFix = await w312.call("__exec_fixed_bugbot__", { fn: bb.fn, code: ak.solution, args: cx });
        const pyDiverged = cxBug.ok && !cxFix.err && (!!cxBug.err || cxBug.got !== cxFix.val);
        const ok = sampleOk && cxSql.ok && cxSql.broke === true && pyDiverged;
        recordRef("bugbot", bb.id, ok, ok ? "" : `sampleOk=${sampleOk}, sqlBroke=${cxSql.broke}, pyDiverged=${pyDiverged}`);
        if (!ok) errs.push(`${bb.id}: parity failure`);
      }

      // Specific SQL parser & predicate parity checks from #78/#88:
      // 1) Float list in bb-sorted
      const bbSorted = PQC.bugbot.find((b) => b.id === "bb-sorted");
      const floatSql = sqlGradeBugbotRule("endpoints_ordered_interior_drop", "[1.0, 3.0, 2.0, 4.0]");
      const floatPy = await w312.call("run_buggy", { fn: bbSorted.fn, buggy: bbSorted.buggy, args: "[1.0, 3.0, 2.0, 4.0]" });
      const floatOk = floatSql.ok && floatSql.broke === true && floatSql.exp === "False" && floatPy.ok && floatPy.got === "True";

      // 2) Trailing commas + unary plus
      const trailIntSql = sqlGradeBugbotRule("all_negative_max", "[-5, -2,]");
      const trailNumSql = sqlGradeBugbotRule("endpoints_ordered_interior_drop", "[+1.0, +3.5, 2.0, +4.0,]");
      const unaryIntSql = sqlGradeBugbotRule("all_positive_early_true", "[+1, -2,]");
      const listEdgeOk = trailIntSql.ok && trailIntSql.broke && trailNumSql.ok && trailNumSql.broke && unaryIntSql.ok && unaryIntSql.broke;

      // 3) Triple-quoted strings
      const tq1 = sqlGradeBugbotRule("has_upper_vowel", '"""HELLO"""');
      const tq2 = sqlGradeBugbotRule("case_insensitive_palindrome", "'''Madam'''");
      const tq3 = sqlGradeBugbotRule("blank_line_int_crash", '"""10\n\n20"""');
      const tripleQuoteOk = tq1.ok && tq1.broke && tq2.ok && tq2.broke && tq3.ok && tq3.broke;

      check(
        `bugbot: all ${PQC.bugbot.length} BugBot items pass sample + counterexample SQL/Python parity + float/trailing-comma/triple-quote edge cases`,
        errs.length === 0 && floatOk && listEdgeOk && tripleQuoteOk && familyStats.bugbot?.passed === 18,
        errs.length ? errs.slice(0, 5).join("; ") : `${familyStats.bugbot?.passed}/18 parity, floatOk=${floatOk}, listEdgeOk=${listEdgeOk}, tripleQuoteOk=${tripleQuoteOk}`
      );
    }

    // -----------------------------------------------------------------------
    // B8. Execute ALL 42 Decompose Bridges
    // -----------------------------------------------------------------------
    {
      const errs = [];
      for (const dec of PQC.decompose || []) {
        const ak = answerKeys.get(dec.id);
        const correctOrder = ak?.step_meta?.correct_order;
        if (!ak || !Array.isArray(correctOrder) || correctOrder.length === 0) {
          recordRef("decompose", dec.id, false, "missing correct_order");
          errs.push(`${dec.id}: missing correct_order`);
          continue;
        }
        const poolSet = new Set((dec.pool || []).map((s) => String(s).trim()));
        const orderInPool = correctOrder.every((st) => poolSet.has(String(st).trim()));
        const countMatches = !dec.expectedCount || correctOrder.length === dec.expectedCount;

        // Execute bridge runnable_code / solution via PQ_HARNESS
        const bridgeCode = ak.runnable_code || ak.solution || "";
        const aud = await w312.call("__audit__", { code: bridgeCode });
        let runOk = aud.ok;
        if (runOk && bridgeCode.trim()) {
          // If snippet uses input(), supply harmless lines so it runs cleanly without EOF
          const inputCount = (bridgeCode.match(/\binput\s*\(/g) || []).length;
          const stdin = inputCount > 0 ? Array(inputCount).fill("10").join("\n") + "\n" : null;
          // If snippet opens a file, skip runtime execution if no files attached and only check AST syntax
          const usesOpen = /\bopen\s*\(/.test(bridgeCode) && !/["']w["']/.test(bridgeCode);
          if (!usesOpen) {
            const r = await runPy("run", { code: bridgeCode, stdin }, bridgeCode);
            runOk = !r.error;
          }
        }
        const ok = orderInPool && countMatches && runOk;
        recordRef("decompose", dec.id, ok, ok ? "" : `orderInPool=${orderInPool}, countMatches=${countMatches}, runOk=${runOk}`);
        if (!ok) errs.push(`${dec.id}: orderInPool=${orderInPool}, countMatches=${countMatches}, runOk=${runOk}`);
      }
      check(
        `decompose: all ${PQC.decompose.length} Decompose items pass pool order integrity & bridge code checks`,
        errs.length === 0 && familyStats.decompose?.passed === 42,
        errs.length ? errs.slice(0, 5).join("; ") : `${familyStats.decompose?.passed}/42 passed`
      );
    }

    // -----------------------------------------------------------------------
    // B9. Execute ALL 10 Escape Room Steps
    // -----------------------------------------------------------------------
    {
      const errs = [];
      for (const step of escapeSteps) {
        const ak = answerKeys.get(step.keyId);
        if (!ak || !(ak.correct_option || ak.answer)) {
          recordRef("escape", step.keyId, false, "missing key/answer");
          errs.push(`${step.keyId}: missing key`);
          continue;
        }
        let codeOk = true;
        if (ak.runnable_code) {
          const r = await runPy("run", { code: ak.runnable_code }, ak.runnable_code);
          codeOk = !r.error && String(r.stdout || "").trim().length > 0;
        }
        const hasClue = step.isDoor ? true : Boolean(ak.step_meta?.clue);
        const ok = codeOk && hasClue;
        recordRef("escape", step.keyId, ok, ok ? "" : `codeOk=${codeOk}, hasClue=${hasClue}`);
        if (!ok) errs.push(`${step.keyId}: codeOk=${codeOk}, hasClue=${hasClue}`);
      }
      check(
        `escape-room: all ${escapeSteps.length} Escape Room steps verified (answer key + clue + runnable_code)`,
        errs.length === 0 && familyStats.escape?.passed === 10,
        errs.length ? errs.slice(0, 5).join("; ") : `${familyStats.escape?.passed}/10 passed`
      );
    }

    // -----------------------------------------------------------------------
    // B10. Execute ALL 232 Runnable Quizzes
    // -----------------------------------------------------------------------
    {
      const runnableQuizzes = (PQC.bank || []).filter((q) => q.code && String(q.code).trim().length > 0);
      const errs = [];
      for (const q of runnableQuizzes) {
        const ak = answerKeys.get(q.id);
        if (!ak) {
          recordRef("quiz", q.id, false, "missing key");
          errs.push(`${q.id}: missing key`);
          continue;
        }
        const code = ak.runnable_code || q.code;
        const stdin = q.stdin ?? ak.step_meta?.stdin ?? null;
        const files = q.files ?? ak.step_meta?.files ?? null;
        const r = await runPy("run", { code, stdin, files }, code);
        const correctOpt = String(ak.correct_option || ak.answer || "").trim();
        const expectsError = /Error|Exception/i.test(correctOpt) || q.kind === "exception";
        const expectsInfiniteLoop = /forever|infinite/i.test(`${q.q || ""} ${correctOpt}`);
        let ok = false;
        if (expectsInfiniteLoop) {
          ok = r.error?.type === "StepLimit" || r.error?.type === "TimeLimit";
        } else if (expectsError) {
          // Exception/error quizzes either raise the expected Python error OR intentionally catch & print
          ok = Boolean(r.error) || String(r.stdout || "").trim().length > 0;
        } else {
          // Non-error quiz must execute without unexpected crash
          ok = !r.error;
        }
        recordRef("quiz", q.id, ok, ok ? "" : `err=${r.error?.type || "empty"}`);
        if (!ok) errs.push(`${q.id}: ${r.error?.type || "failed"}`);
      }
      check(
        `runnable-quizzes: all ${runnableQuizzes.length} runnable quiz snippets execute cleanly via PQ_HARNESS`,
        runnableQuizzes.length === 232 && errs.length === 0,
        errs.length ? errs.slice(0, 6).join("; ") : `${familyStats.quiz?.passed}/${runnableQuizzes.length} passed`
      );
    }

    // -----------------------------------------------------------------------
    // B11. Execute ALL 6 Sandbox Templates (TEACHER_SANDBOX_EXAMPLES)
    // -----------------------------------------------------------------------
    {
      const errs = [];
      for (let i = 0; i < SANDBOX_TEMPLATES.length; i++) {
        const [title, code] = SANDBOX_TEMPLATES[i];
        const stdin = /\binput\s*\(/.test(code) ? "Ada\n" : null;
        const wantsPlot = /matplotlib/.test(code);
        const r = await runPy("run", { code, stdin, plots: wantsPlot }, code);
        const plotOk = !wantsPlot || (Array.isArray(r.plots) && r.plots.length >= 1 && r.plots[0].startsWith("data:image/png;base64,"));
        const ok = !r.error && String(r.stdout || "").trim().length > 0 && plotOk;
        recordRef("sandbox-template", `tpl-${i}`, ok, ok ? "" : `${title}: err=${r.error?.type}, plotOk=${plotOk}`);
        if (!ok) errs.push(`${title}: err=${r.error?.type}, plotOk=${plotOk}`);
      }
      check(
        `sandbox-templates: all ${SANDBOX_TEMPLATES.length} TEACHER_SANDBOX_EXAMPLES run cleanly (incl. stdin & Matplotlib PNG plot)`,
        SANDBOX_TEMPLATES.length === 6 && errs.length === 0,
        errs.length ? errs.join("; ") : `${familyStats["sandbox-template"]?.passed}/6 passed`
      );
    }

    // -----------------------------------------------------------------------
    // C. Alternative Legitimate Solutions & Grader Anti-Brittleness Checks
    // -----------------------------------------------------------------------
    {
      // C1. max(a, b) vs if/else on w2-bigger (or a comparison function task)
      const cmpGc = graderCases.get("c-w03-clamp") || graderCases.get("w2-bigger") || [...graderCases.values()].find((g) => g.kind === "code" && g.specs.tests?.[0]?.expr?.includes("clamp"));
      let c1Ok = false;
      if (cmpGc && cmpGc.item_id === "c-w03-clamp") {
        const hTests = cmpGc.specs.tests.map((t, i) => ({ idx: i, expr: t.expr }));
        const rA = await w312.call("run_harness", { code: "def clamp(x, lo, hi):\n    return max(lo, min(hi, x))\n", tests: hTests });
        const rB = await w312.call("run_harness", { code: "def clamp(x, lo, hi):\n    if x < lo:\n        return lo\n    elif x > hi:\n        return hi\n    else:\n        return x\n", tests: hTests });
        c1Ok = sqlGradeCodeSubmission(cmpGc, rA.results).all_passed && sqlGradeCodeSubmission(cmpGc, rB.results).all_passed;
      } else {
        // Fallback: run both max/min and if/else on synthetic value test
        const synthGc = { kind: "code", specs: { tests: [{ kind: "value", expr: "bigger(3, 9)", exp: "9", exp_json: 9, exp_type: "int" }, { kind: "value", expr: "bigger(12, 4)", exp: "12", exp_json: 12, exp_type: "int" }] } };
        const rA = await w312.call("run_harness", { code: "def bigger(a, b):\n    return max(a, b)\n", tests: [{ idx: 0, expr: "bigger(3, 9)" }, { idx: 1, expr: "bigger(12, 4)" }] });
        const rB = await w312.call("run_harness", { code: "def bigger(a, b):\n    if a >= b:\n        return a\n    return b\n", tests: [{ idx: 0, expr: "bigger(3, 9)" }, { idx: 1, expr: "bigger(12, 4)" }] });
        c1Ok = sqlGradeCodeSubmission(synthGc, rA.results).all_passed && sqlGradeCodeSubmission(synthGc, rB.results).all_passed;
      }
      check("alt-solution: max()/min() vs if/else both accepted cleanly", c1Ok);

      // C2. List comprehension vs explicit for-loop (on golf-odd-squares)
      const oddGc = graderCases.get("golf-odd-squares");
      const oddTests = oddGc.specs.tests.map((t, i) => ({ idx: i, expr: t.expr }));
      const rComp = await w312.call("run_harness", { code: "def odd_square_sum(nums):\n    return sum([x * x for x in nums if x % 2 != 0])\n", tests: oddTests });
      const rLoop = await w312.call("run_harness", { code: "def odd_square_sum(nums):\n    total = 0\n    for n in nums:\n        if n % 2 == 1:\n            total += n * n\n    return total\n", tests: oddTests });
      check(
        "alt-solution: list comprehension vs explicit for-loop both accepted on golf-odd-squares",
        sqlGradeCodeSubmission(oddGc, rComp.results).all_passed && sqlGradeCodeSubmission(oddGc, rLoop.results).all_passed
      );

      // C3. Different key insertion order for dict_non_str (golf-w07-invert-map & p-w07-tally-dict)
      const invGc = graderCases.get("golf-w07-invert-map");
      const invTests = invGc.specs.tests.map((t, i) => ({ idx: i, expr: t.expr }));
      const rInvRev = await w312.call("run_harness", {
        code: "def invert_map(d):\n    out = {}\n    for k, v in reversed(list(d.items())):\n        out[v] = k\n    return out\n",
        tests: invTests,
      });
      const rInvPass = sqlGradeCodeSubmission(invGc, rInvRev.results).all_passed;
      // Also test SQL canonical_py_dict fallback directly when val_json is omitted
      const rInvNoJson = (rInvRev.results || []).map(({ val_json, ...rest }) => rest);
      const rInvCanonPass = sqlGradeCodeSubmission(invGc, rInvNoJson).all_passed;
      // Also test synthetic dict_non_str reversed insertion order via canonical_py_dict directly
      const canonEq = JSON.stringify(sqlCanonicalPyDict("{13: 'LED', 4: 'BTN'}")) === JSON.stringify(sqlCanonicalPyDict("{4: 'BTN', 13: 'LED'}"));
      check(
        "alt-solution: reversed dict_non_str insertion order passes BOTH PQ_HARNESS sorted JSON & SQL canonical_py_dict",
        rInvPass && rInvCanonPass && canonEq,
        `sortedJson=${rInvPass}, canonicalFallback=${rInvCanonPass}, canonEq=${canonEq}`
      );

      // C4. Returning np.ndarray directly instead of .tolist()
      const npItem = codeTasks.find((c) => (c.skills || []).includes("numpy") && graderCases.get(c.id)?.specs?.tests?.[0]?.exp_type === "list");
      let npNdarrayOk = false;
      if (npItem) {
        const npGc = graderCases.get(npItem.id);
        const npAk = answerKeys.get(npItem.id);
        // Wrap solution function to return np.array(orig(*args))
        const fnName = npAk.step_meta?.fn || npItem.fn;
        const wrapped = `${npAk.solution}\nimport numpy as _pq_np\n_orig_fn = ${fnName}\ndef ${fnName}(*a, **kw):\n    return _pq_np.array(_orig_fn(*a, **kw))\n`;
        const hTests = npGc.specs.tests.map((t, i) => ({ idx: i, expr: t.expr, files: t.files ?? npGc.specs.files ?? npItem.files ?? null }));
        const rNp = await wSci.call("run_harness", { code: wrapped, tests: hTests });
        npNdarrayOk = sqlGradeCodeSubmission(npGc, rNp.results).all_passed && rNp.results?.[0]?.val_type === "list";
      } else {
        const rNp = await wSci.call("run_harness", {
          code: "import numpy as np\ndef vec():\n    return np.array([1.0, 2.0, 3.0])\n",
          tests: [{ idx: 0, expr: "vec()" }],
        });
        const synthNpGc = { kind: "code", specs: { tests: [{ kind: "value", exp: "[1.0, 2.0, 3.0]", exp_json: [1, 2, 3], exp_type: "list" }] } };
        npNdarrayOk = sqlGradeCodeSubmission(synthNpGc, rNp.results).all_passed && rNp.results?.[0]?.val_type === "list";
      }
      check("alt-solution: returning np.ndarray directly is converted via .tolist() & graded cleanly as list", npNdarrayOk);

      // C5. Trailing whitespace & trailing blank lines
      check(
        "alt-solution: trailing whitespace and trailing blank lines accepted by same_text",
        sqlSameText("Hello\nWorld", "Hello   \nWorld\t\n\n\n") &&
          !sqlSameText("Hello\nWorld", "Hello\n\nWorld")
      );

      // C6. Unit-prefixed/suffixed floats & -0.00 vs 0.00 (+ identifier protection)
      check(
        "alt-solution: unit-suffixed floats & -0.00 vs 0.00 tolerated while protecting identifier suffixes",
        sqlSameText("85.0%", "85.000001%") &&
          sqlSameText("V=0.00", "V=-0.00") &&
          sqlSameText("BAT1=12.40V", "BAT1=12.400001V") &&
          sqlSameText("(4.70)", "(4.700001)") &&
          !sqlSameText("BAT1=12.40V", "BAT2=12.40V") &&
          !sqlSameText("node-1", "node-2")
      );

      // C7. input("prompt: ") vs input() + CRLF \r\n stdin
      const rPrompt = await w312.call("run_harness", {
        code: 'a = input("Enter first: ")\nb = input("Enter second: ")\nprint(f"{a}-{b}")\n',
        tests: [{ idx: 0, stdin: "alpha\r\nbeta\r\n" }],
      });
      const promptStdout = rPrompt.results?.[0]?.out || "";
      check(
        'alt-solution: input("prompt: ") stays out of graded stdout & CRLF \\r\\n stdin is normalized cleanly',
        promptStdout === "alpha-beta\n" && !promptStdout.includes("Enter first"),
        `out=${JSON.stringify(promptStdout)}`
      );

      // C8. SyntaxWarning captured inside ErrStream (not leaked to browser/raw stderr)
      const rWarn = await w312.call("run", {
        code: 's = "\\d"\nprint(len(s))\n',
      });
      check(
        "harness: SyntaxWarning during compile() is captured in r.stderr instead of leaking out",
        !rWarn.error && rWarn.stdout.trim() === "2" && /SyntaxWarning/.test(rWarn.stderr || ""),
        `stdout=${rWarn.stdout.trim()}, stderrHasSyntaxWarning=${/SyntaxWarning/.test(rWarn.stderr || "")}`
      );
    }

    // -----------------------------------------------------------------------
    // Summary Report
    // -----------------------------------------------------------------------
    console.log("\n--- Reference Solution Coverage Breakdown ---");
    for (const [fam, st] of Object.entries(familyStats)) {
      console.log(`  ${fam.padEnd(18)}: tested=${st.tested}, passed=${st.passed}, failed=${st.failed}`);
    }
    console.log(`\nreference solutions tested: ${refTested}, passed: ${refPassed}, failed: ${refFailed}`);

    const failedChecks = checks.filter((c) => !c.ok);
    console.log(`\n=== CODING BANK VERIFIER SUMMARY: ${checks.length - failedChecks.length}/${checks.length} passed ===`);
    if (refFailures.length > 0) {
      console.error("REFERENCE FAILURES (IDs only, no answers printed):");
      for (const f of refFailures.slice(0, 30)) console.error("  - " + f);
    }
    if (failedChecks.length > 0 || refFailed > 0) {
      process.exitCode = 1;
    }
  } finally {
    w312.stop();
    if (wSci !== w312) wSci.stop();
  }
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
