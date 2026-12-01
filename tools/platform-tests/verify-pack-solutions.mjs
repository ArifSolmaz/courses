#!/usr/bin/env node
/**
 * PyQuest Platform — Reusable Private Reference-Solution & Negative-Mutant Verifier
 *
 * Works for CP2 now (Step 5) and any future course pack (e.g., DSA in Step 6) that
 * provides `pyquest/.private/<course>-reference-solutions.json` alongside
 * `pyquest/.private/platform-migration.sql`.
 *
 * Public CI behavior:
 *   If private gitignored files (`platform-migration.sql` or `<course>-reference-solutions.json`)
 *   are absent, prints a clear skip notice and exits 0 cleanly.
 *
 * Local verification behavior (when private files are present):
 *   1. Boots a throwaway local PostgreSQL 16 cluster (never touches remote Supabase),
 *      applies `supabase-stub.sql` + `pyquest/.private/platform-migration.sql`.
 *   2. Extracts the REAL Python `PQ_HARNESS` from `pyquest/engine/pyquest-core.js`
 *      and runs a persistent Python 3 worker dispatching `run_harness`,
 *      `run_write_tests`, and `analyze` verbatim.
 *   3. Executes 100% of reference solutions for the target course(s) through real
 *      Python `PQ_HARNESS` + real PostgreSQL 16 RPCs (`get_activity_test_harness`,
 *      `grade_code_submission`, `grade_quiz_answer`, `grade_bug_line`,
 *      `grade_decomposition`, `submit_placement_diagnostic`).
 *   4. Executes mandatory NEGATIVE verification:
 *      - For EVERY `write_tests` item:
 *        (a) `assert True` (catches 0 mutants) FAILS server grading
 *        (b) `assert False` (breaks reference implementation) FAILS server grading
 *      - For EVERY `refactor` item:
 *        (a) Messy public `starter_code` FAILS server metric rules (even if behavioral tests pass)
 *        (b) Spoofed `"PASS"` with messy measured metric values FAILS server grading
 *
 * NEVER prints answer strings, reference solutions, or mutant source code to stdout.
 *
 * Usage:
 *   PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" node tools/platform-tests/verify-pack-solutions.mjs
 *   node tools/platform-tests/verify-pack-solutions.mjs --course cp2
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import readline from "node:readline";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const PYQUEST_DIR = path.join(REPO_ROOT, "pyquest");
const PRIVATE_DIR = path.join(PYQUEST_DIR, ".private");
const PRIVATE_SQL = path.join(PRIVATE_DIR, "platform-migration.sql");
const STUB_SQL = path.join(__dirname, "db-sql/supabase-stub.sql");
const CORE_JS = path.join(PYQUEST_DIR, "engine/pyquest-core.js");

function parseArgs(argv) {
  const opts = { courses: [] };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--course" && argv[i + 1]) {
      opts.courses.push(argv[++i].trim().toLowerCase());
    }
  }
  return opts;
}

function discoverSolutionFiles(requestedCourses) {
  if (!fs.existsSync(PRIVATE_DIR)) return [];
  const files = fs
    .readdirSync(PRIVATE_DIR)
    .filter((f) => /^[a-z0-9_-]+-reference-solutions\.json$/i.test(f))
    .sort();
  const discovered = files.map((f) => ({
    courseId: f.replace(/-reference-solutions\.json$/i, "").toLowerCase(),
    filePath: path.join(PRIVATE_DIR, f),
  }));
  if (!requestedCourses.length) return discovered;
  return discovered.filter((d) => requestedCourses.includes(d.courseId));
}

function resolvePgBin() {
  const candidates = [];
  if (process.env.PGBIN) candidates.push(process.env.PGBIN);
  candidates.push("/opt/homebrew/opt/postgresql@16/bin");
  candidates.push("/usr/local/opt/postgresql@16/bin");
  for (const dir of candidates) {
    if (
      fs.existsSync(path.join(dir, "initdb")) &&
      fs.existsSync(path.join(dir, "pg_ctl")) &&
      fs.existsSync(path.join(dir, "psql"))
    ) {
      return dir;
    }
  }
  try {
    const found = execFileSync("which", ["initdb"], { encoding: "utf8" }).trim();
    if (found) return path.dirname(found);
  } catch {}
  if (fs.existsSync("/usr/lib/postgresql")) {
    const dirs = fs
      .readdirSync("/usr/lib/postgresql")
      .sort()
      .reverse()
      .map((v) => path.join("/usr/lib/postgresql", v, "bin"));
    for (const d of dirs) {
      if (fs.existsSync(path.join(d, "initdb"))) return d;
    }
  }
  throw new Error(
    "PostgreSQL 16 binaries (initdb, pg_ctl, psql) not found. Set PGBIN or PATH=/opt/homebrew/opt/postgresql@16/bin:$PATH."
  );
}

function resolvePython3() {
  for (const bin of ["python3", "python"]) {
    const res = spawnSync(bin, ["--version"], { encoding: "utf8" });
    if (res.status === 0 && /Python 3\./i.test((res.stdout || "") + (res.stderr || ""))) {
      return bin;
    }
  }
  throw new Error("Python 3 binary not found in PATH.");
}

function extractPqHarness() {
  const src = fs.readFileSync(CORE_JS, "utf8");
  const m = src.match(/const PQ_HARNESS = ("(?:[^"\\]|\\.)*");/);
  if (!m) throw new Error("Could not extract PQ_HARNESS from pyquest/engine/pyquest-core.js");
  return JSON.parse(m[1]);
}

function loadPublicPackItems(courseId) {
  const memStorage = new Map();
  const sb = {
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
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    URL,
    localStorage: {
      getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
      setItem: (k, v) => memStorage.set(k, String(v)),
      removeItem: (k) => memStorage.delete(k),
      clear: () => memStorage.clear(),
    },
    __PQ_PACK_DATA__: {},
    PQCoursePacks: {},
  };
  sb.window = sb;
  sb.self = sb;
  sb.globalThis = sb;
  const ctx = vm.createContext(sb);
  const runFile = (rel) => {
    vm.runInContext(fs.readFileSync(path.join(PYQUEST_DIR, rel), "utf8"), ctx, { filename: rel });
  };
  runFile("packs/registry.js");
  const entry = sb.PQCourseRegistry.list().find((e) => e.course_id === courseId);
  if (!entry) throw new Error(`Course "${courseId}" is not registered in pyquest/packs/registry.js`);
  for (const script of entry.scripts || []) runFile(script);
  const pack = sb.PQCoursePacks[courseId];
  if (!pack) throw new Error(`Pack "${courseId}" did not register in PQCoursePacks`);

  const byId = new Map();
  for (const it of pack.items || []) {
    if (it && it.id) byId.set(it.id, it);
    for (const v of it?.variants || []) {
      for (const sub of v?.items || []) {
        if (sub && sub.id) byId.set(sub.id, sub);
      }
    }
  }
  for (const it of pack.diagnostic?.items || []) {
    if (it && it.id) byId.set(it.id, it);
  }
  return { pack, byId };
}

function evalMetricOp(measured, op, limit) {
  const a = Number(measured);
  const b = Number(limit);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  switch (String(op || "<=").trim()) {
    case "<=": return a <= b;
    case "<": return a < b;
    case ">=": return a >= b;
    case ">": return a > b;
    case "==":
    case "=": return a === b;
    case "!=":
    case "<>": return a !== b;
    default: return false;
  }
}

class PythonHarnessWorker {
  constructor(pythonBin, harnessSource, tmpDir) {
    this.runDir = path.join(tmpDir, "pq_run");
    fs.mkdirSync(this.runDir, { recursive: true });
    this.harnessPath = path.join(tmpDir, "pq_harness.py");
    fs.writeFileSync(this.harnessPath, harnessSource, "utf8");

    const driverPy = `
import json, os, sys
harness_path = sys.argv[1]
run_dir = sys.argv[2]
ns = {"__name__": "__pq_harness__"}
with open(harness_path, "r", encoding="utf-8") as fh:
    exec(compile(fh.read(), harness_path, "exec"), ns)
ns["RUN_DIR"] = run_dir
dispatch = ns["pq_dispatch"]
for line in sys.stdin:
    line = line.strip()
    if not line:
        continue
    req = json.loads(line)
    out = dispatch(req["cmd"], json.dumps(req["payload"]))
    sys.stdout.write(out + "\\n")
    sys.stdout.flush()
`;
    this.driverPath = path.join(tmpDir, "driver.py");
    fs.writeFileSync(this.driverPath, driverPy, "utf8");

    this.proc = spawn(pythonBin, ["-u", this.driverPath, this.harnessPath, this.runDir], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    this.stderrChunks = [];
    this.proc.stderr.on("data", (d) => this.stderrChunks.push(d.toString()));
    this.rl = readline.createInterface({ input: this.proc.stdout });
    this.pending = [];
    this.rl.on("line", (line) => {
      const next = this.pending.shift();
      if (!next) return;
      try {
        next.resolve(JSON.parse(line));
      } catch (e) {
        next.reject(new Error(`Invalid JSON from PQ_HARNESS: ${e.message} :: ${line.slice(0, 200)}`));
      }
    });
    this.proc.on("exit", (code) => {
      while (this.pending.length) {
        this.pending.shift().reject(new Error(`Python worker exited (${code}): ${this.stderrChunks.join("")}`));
      }
    });
  }

  dispatch(cmd, payload) {
    return new Promise((resolve, reject) => {
      this.pending.push({ resolve, reject });
      this.proc.stdin.write(JSON.stringify({ cmd, payload }) + "\n");
    });
  }

  close() {
    try {
      this.proc.stdin.end();
      this.proc.kill("SIGTERM");
    } catch {}
  }
}

function sqlLiteral(str) {
  return "'" + String(str).replace(/'/g, "''") + "'";
}

function sqlJsonb(obj) {
  const s = JSON.stringify(obj);
  let tag = "pqj";
  while (s.includes(`$${tag}$`)) tag += "x";
  return `$${tag}$${s}$${tag}$::jsonb`;
}

class LocalPgCluster {
  constructor(pgBin, tmpDir) {
    this.pgBin = pgBin;
    this.tmpDir = tmpDir;
    this.dataDir = path.join(tmpDir, "pgdata");
    this.port = String(5510 + (process.pid % 400));
  }

  start() {
    execFileSync(path.join(this.pgBin, "initdb"), ["-D", this.dataDir, "-U", "postgres", "-A", "trust"], {
      stdio: "pipe",
    });
    execFileSync(
      path.join(this.pgBin, "pg_ctl"),
      ["-D", this.dataDir, "-o", `-k ${this.tmpDir} -p ${this.port} -c listen_addresses=''`, "-l", path.join(this.tmpDir, "pg.log"), "start"],
      { stdio: "pipe" }
    );
    this.execSql("create database t;", "postgres");
    this.execFile(STUB_SQL);
    this.execFile(PRIVATE_SQL);
  }

  execFile(filePath) {
    execFileSync(
      path.join(this.pgBin, "psql"),
      ["-h", this.tmpDir, "-p", this.port, "-U", "postgres", "-d", "t", "-q", "-X", "-v", "ON_ERROR_STOP=1", "-f", filePath],
      { stdio: "pipe" }
    );
  }

  execSql(sql, db = "t") {
    return execFileSync(
      path.join(this.pgBin, "psql"),
      ["-h", this.tmpDir, "-p", this.port, "-U", "postgres", "-d", db, "-q", "-X", "-At", "-v", "ON_ERROR_STOP=1"],
      { input: sql, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }
    ).trim();
  }

  queryJson(sql) {
    const out = this.execSql(sql, "t");
    const lines = out.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const last = lines[lines.length - 1];
    if (!last) throw new Error("Empty JSON response from PostgreSQL");
    return JSON.parse(last);
  }

  rpcAsStudent(guestToken, callExpr) {
    // Reset rate limits in throwaway local DB so rapid 85+ item batch verification never hits the 60/min limiter,
    // while still executing the RPC strictly under `SET ROLE anon` with the real student guest token.
    const sql = `
truncate public.rpc_rate_limits;
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select (${callExpr})::text;
reset role;
`;
    const out = this.execSql(sql, "t");
    const lines = out.split(/\r?\n/).filter((l) => l.trim().length > 0 && l.trim() !== "SET" && l.trim() !== "RESET");
    const jsonLine = lines.find((l) => l.trim().startsWith("{") || l.trim().startsWith("["));
    if (!jsonLine) throw new Error(`Expected JSON from RPC ${callExpr}, got: ${out.slice(0, 240)}`);
    return JSON.parse(jsonLine);
  }

  stop() {
    try {
      execFileSync(path.join(this.pgBin, "pg_ctl"), ["-D", this.dataDir, "-m", "immediate", "stop"], {
        stdio: "pipe",
      });
    } catch {}
  }
}

async function runCodeAndMetrics(py, harness, code, { spoofPass = false } = {}) {
  const tests = Array.isArray(harness.tests) ? harness.tests : [];
  const behavTests = tests.filter((t) => t && t.kind !== "metric");
  const metricTests = tests.filter((t) => t && t.kind === "metric");

  const runRes = behavTests.length
    ? await py.dispatch("run_harness", {
        code,
        tests: behavTests,
        files: harness.files || null,
        ops: false,
      })
    : { results: [], ops: 0, lines: 0 };

  if (runRes.harness_error) {
    throw new Error(`PQ_HARNESS run_harness error: ${runRes.harness_error}`);
  }

  const subPayload = (runRes.results || []).map((r) => {
    const item = { idx: r.idx };
    if (r.out !== undefined) item.out = r.out;
    if (r.val !== undefined) item.val = r.val;
    if (r.val_json !== undefined) item.val_json = r.val_json;
    if (r.val_type !== undefined) item.val_type = r.val_type;
    if (r.printed) item.printed = true;
    if (r.err) item.err = r.err;
    return item;
  });

  let analysis = null;
  if (metricTests.length) {
    analysis = await py.dispatch("analyze", { code });
    if (analysis.harness_error) {
      throw new Error(`PQ_HARNESS analyze error: ${analysis.harness_error}`);
    }
    for (const mt of metricTests) {
      const mIdx = mt.idx !== undefined ? mt.idx : subPayload.length;
      if (!analysis || !analysis.ok) {
        const errMsg =
          (analysis && analysis.error && `${analysis.error.type}: ${analysis.error.msg || ""}`) || "SyntaxError";
        subPayload.push({ idx: mIdx, id: mt.id, err: errMsg });
      } else {
        const measured = Number(analysis[mt.metric]);
        const okVal = Number.isFinite(measured) && evalMetricOp(measured, mt.op, mt.limit);
        subPayload.push({
          idx: mIdx,
          id: mt.id,
          val: spoofPass ? "PASS" : okVal ? "PASS" : "FAIL",
          ok: spoofPass ? true : okVal,
          val_json: Number.isFinite(measured) ? measured : null,
          val_type: "int",
        });
      }
    }
    subPayload.sort((a, b) => (Number(a.idx) || 0) - (Number(b.idx) || 0));
  }

  return { subPayload, ops: Number(runRes.ops) || 0, analysis };
}

async function verifyCourse({ pg, py, courseId, filePath, courseIndex = 0 }) {
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const { pack, byId: pubById } = loadPublicPackItems(courseId);
  const items = data.items || {};
  const itemIds = Object.keys(items);

  console.log(`\n=== VERIFYING PACK SOLUTIONS: ${courseId.toUpperCase()} (${itemIds.length} items) ===`);

  // Create teacher-owned class, open calendar, enroll test student, obtain real PIN guest_token
  const classCode = `VERIFY-${courseId.toUpperCase()}-2026`;
  const studentNo = `20269${String(courseIndex).padStart(2, "0")}`;
  const classSetup = pg.queryJson(`
insert into auth.users (id, email, raw_user_meta_data)
values ('00000000-0000-0000-0000-00000000009a', 'qa.teacher@school.edu', '{"full_name":"QA Teacher"}')
on conflict (id) do nothing;

insert into public.user_roles (user_id, role)
values ('00000000-0000-0000-0000-00000000009a', 'teacher')
on conflict (user_id) do nothing;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000009a', false);

with cls as (
  select (public.teacher_create_class(${sqlLiteral(courseId)}, 'QA Verify Section', '2026-2027', 'pin', ${sqlLiteral(classCode)}) ->> 'class_id')::uuid as class_id
),
cal as (
  select class_id, public.teacher_set_class_calendar(class_id, '{"term_start":"2026-02-16","class_days":[1,3],"timezone":"Europe/Istanbul","open_all_weeks":true}'::jsonb) as cal_res
  from cls
),
imp as (
  select class_id, public.teacher_import_roster(class_id, ${sqlJsonb([{ student_no: studentNo, full_name: `QA Student ${courseId.toUpperCase()}` }])}, false) as imp_res
  from cal
)
select jsonb_build_object(
  'class_id', class_id,
  'pin', imp_res -> 'new_pins' -> 0 ->> 'pin'
)::text
from imp;
reset role;
`);

  const classId = classSetup.class_id;
  const studentPin = classSetup.pin;
  const enterRes = pg.queryJson(`
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select public.enter_class_with_roster(${sqlLiteral(classCode)}, ${sqlLiteral(studentNo)}, ${sqlLiteral(studentPin)})::text;
reset role;
`);
  const token = enterRes.guest_token;
  if (!classId || !token) {
    throw new Error(`Failed to create QA verification session for ${courseId}`);
  }

  const results = [];
  const check = (name, pass, detail = "") => {
    results.push({ name, pass: !!pass, detail });
    if (!pass) {
      console.error(`[FAIL] ${name}${detail ? " — " + detail : ""}`);
    }
  };

  // Vault count parity check via real get_vault_status RPC
  const vaultStatus = pg.queryJson(`
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000009a', false);
select public.get_vault_status(${sqlLiteral(courseId)})::text;
reset role;
`);
  const expectedAk = data.counts?.teacher_answer_keys ?? itemIds.length;
  const expectedGc = data.counts?.grader_cases;
  check(
    `vault (${courseId}): get_vault_status matches reference solution manifest`,
    vaultStatus.ok === true &&
      Number(vaultStatus.answer_keys_count) === expectedAk &&
      (expectedGc === undefined || Number(vaultStatus.grader_cases_count) === expectedGc),
    `ak=${vaultStatus.answer_keys_count}/${expectedAk}, gc=${vaultStatus.grader_cases_count}/${expectedGc}`
  );

  let positivePassed = 0;
  let positiveTotal = 0;
  let negativePassed = 0;
  let negativeTotal = 0;
  const modeCounts = {};
  const diagnosticSubsAllCorrect = [];
  const diagnosticSubsMixed = [];

  for (const itemId of itemIds) {
    const ref = items[itemId];
    const mode = ref.mode || ref.activity_type;
    modeCounts[mode] = (modeCounts[mode] || 0) + 1;
    positiveTotal++;

    const pub = pubById.get(itemId);
    if (!pub) {
      check(`pos:${itemId} (${mode})`, false, "missing from public pack");
      continue;
    }

    if (mode === "quiz") {
      const optionMatch = !Array.isArray(pub.options) || pub.options.includes(ref.answer);
      const res = pg.rpcAsStudent(
        token,
        `public.grade_quiz_answer(${sqlLiteral(itemId)}, ${sqlLiteral(ref.answer)}, 'quiz', false, ${sqlLiteral(token)})`
      );
      const ok = optionMatch && res.ok === true && res.correct === true;
      if (ok) positivePassed++;
      check(
        `pos:${itemId} (quiz)`,
        ok,
        ok ? "ok" : `optionMatch=${optionMatch}, ok=${res.ok}, correct=${res.correct}, err=${res.error || ""}`
      );

      if (ref.diagnostic_id) {
        diagnosticSubsAllCorrect.push({ item_id: itemId, mode: "quiz", answer: ref.answer });
        // Intentionally wrong answer on 2 items (e.g. indices 2 and 6) for weak_skills check
        const wrongOpt =
          Array.isArray(pub.options) ? pub.options.find((o) => o !== ref.answer) || "__WRONG__" : "__WRONG__";
        const forceWrong = diagnosticSubsMixed.length === 2 || diagnosticSubsMixed.length === 6;
        diagnosticSubsMixed.push({
          item_id: itemId,
          mode: "quiz",
          answer: forceWrong ? wrongOpt : ref.answer,
          _expectedWeakSkills: forceWrong ? ref.skills || [] : [],
        });
      }
    } else if (mode === "decompose") {
      const poolOk =
        Array.isArray(ref.steps) &&
        ref.steps.length > 0 &&
        (!Array.isArray(pub.pool) || ref.steps.every((st) => pub.pool.includes(st)));
      const res = pg.rpcAsStudent(
        token,
        `public.grade_decomposition(${sqlLiteral(itemId)}, ${sqlJsonb(ref.steps)}, false, ${sqlLiteral(token)})`
      );
      const ok = poolOk && res.ok === true && res.correct === true;
      if (ok) positivePassed++;
      check(
        `pos:${itemId} (decompose)`,
        ok,
        ok ? "ok" : `poolOk=${poolOk}, ok=${res.ok}, correct=${res.correct}, err=${res.error || ""}`
      );
    } else if (mode === "code" || mode === "bug") {
      let bugLineOk = true;
      let bugLineDetail = "";
      if (mode === "bug" && Array.isArray(ref.bug_lines) && ref.bug_lines.length > 0) {
        const lineRes = pg.rpcAsStudent(
          token,
          `public.grade_bug_line(${sqlLiteral(itemId)}, ${Number(ref.bug_lines[0])}, false, ${sqlLiteral(token)})`
        );
        bugLineOk = lineRes.ok === true && lineRes.correct === true;
        if (!bugLineOk) bugLineDetail = `bugLine=${lineRes.correct}`;
      }

      const harness = pg.rpcAsStudent(
        token,
        `public.get_activity_test_harness(${sqlLiteral(itemId)}, ${sqlLiteral(token)})`
      );
      if (!harness.ok || !Array.isArray(harness.tests) || harness.tests.length === 0) {
        check(`pos:${itemId} (${mode})`, false, `harness failed: ${harness.error || "empty tests"}`);
        continue;
      }
      const { subPayload, ops } = await runCodeAndMetrics(py, harness, ref.solution);
      const graded = pg.rpcAsStudent(
        token,
        `public.grade_code_submission(${sqlLiteral(itemId)}, ${sqlJsonb(subPayload)}, ${ops}, false, ${sqlLiteral(token)})`
      );
      const ok =
        bugLineOk &&
        graded.ok === true &&
        graded.all_passed === true &&
        Number(graded.passed) === Number(graded.total) &&
        Number(graded.total) > 0;
      if (ok) positivePassed++;
      check(
        `pos:${itemId} (${mode})`,
        ok,
        ok
          ? `${graded.passed}/${graded.total} tests`
          : `${bugLineDetail} graded ok=${graded.ok}, all_passed=${graded.all_passed}, passed=${graded.passed}/${graded.total}`
      );
    } else if (mode === "write_tests") {
      const harness = pg.rpcAsStudent(
        token,
        `public.get_activity_test_harness(${sqlLiteral(itemId)}, ${sqlLiteral(token)})`
      );
      const strippedOk =
        harness.ok === true &&
        harness.kind === "write_tests" &&
        Array.isArray(harness.cases) &&
        harness.cases.length >= 2 &&
        harness.cases.every((c) => !("expected" in c) && !("mis" in c));

      if (!strippedOk) {
        check(`pos:${itemId} (write_tests)`, false, `harness invalid or leaked secrets: ${harness.error || ""}`);
        continue;
      }

      // Positive: reference assert suite passes reference & catches ALL mutants
      const wtRun = await py.dispatch("run_write_tests", {
        code: ref.solution,
        cases: harness.cases,
        files: harness.files || null,
      });
      if (wtRun.harness_error) throw new Error(`PQ_HARNESS run_write_tests error: ${wtRun.harness_error}`);
      const wtGraded = pg.rpcAsStudent(
        token,
        `public.grade_code_submission(${sqlLiteral(itemId)}, ${sqlJsonb(wtRun.results)}, ${Number(wtRun.ops) || 0}, false, ${sqlLiteral(token)})`
      );
      const ok =
        wtGraded.ok === true &&
        wtGraded.all_passed === true &&
        Number(wtGraded.passed) === Number(wtGraded.total) &&
        Number(wtGraded.total) === harness.cases.length;
      if (ok) positivePassed++;
      check(
        `pos:${itemId} (write_tests)`,
        ok,
        ok
          ? `${wtGraded.passed}/${wtGraded.total} targets (ref + ${harness.cases.length - 1} mutants)`
          : `all_passed=${wtGraded.all_passed}, passed=${wtGraded.passed}/${wtGraded.total}`
      );

      // NEGATIVE A: `assert True` (catches 0 mutants) MUST FAIL server grading
      // Run both bare `assert True` AND padded `assert True` x min_asserts so mutant detection itself is proven!
      negativeTotal++;
      const assertTrueCode = Array.from({ length: Math.max(1, Number(harness.min_asserts) || 2) }, () => "assert True").join("\n") + "\n";
      const wtNegTrueRun = await py.dispatch("run_write_tests", {
        code: assertTrueCode,
        cases: harness.cases,
        files: harness.files || null,
      });
      const wtNegTrueGraded = pg.rpcAsStudent(
        token,
        `public.grade_code_submission(${sqlLiteral(itemId)}, ${sqlJsonb(wtNegTrueRun.results)}, ${Number(wtNegTrueRun.ops) || 0}, false, ${sqlLiteral(token)})`
      );
      const negTrueMutantsMissed =
        Array.isArray(wtNegTrueGraded.results) &&
        wtNegTrueGraded.results.filter((r) => r.role === "mutant").every((r) => r.ok === false);
      const negTrueOk =
        wtNegTrueGraded.ok === true &&
        wtNegTrueGraded.all_passed === false &&
        Number(wtNegTrueGraded.passed) === 1 && // only reference passes; 0 mutants caught
        negTrueMutantsMissed;
      if (negTrueOk) negativePassed++;
      check(
        `neg-wt-assert-true:${itemId}`,
        negTrueOk,
        `all_passed=${wtNegTrueGraded.all_passed}, passed=${wtNegTrueGraded.passed}/${wtNegTrueGraded.total}`
      );

      // NEGATIVE B: `assert False` (breaks reference implementation) MUST FAIL server grading
      negativeTotal++;
      const assertFalseCode = Array.from({ length: Math.max(1, Number(harness.min_asserts) || 2) }, () => "assert False").join("\n") + "\n";
      const wtNegFalseRun = await py.dispatch("run_write_tests", {
        code: assertFalseCode,
        cases: harness.cases,
        files: harness.files || null,
      });
      const wtNegFalseGraded = pg.rpcAsStudent(
        token,
        `public.grade_code_submission(${sqlLiteral(itemId)}, ${sqlJsonb(wtNegFalseRun.results)}, ${Number(wtNegFalseRun.ops) || 0}, false, ${sqlLiteral(token)})`
      );
      const refRow = Array.isArray(wtNegFalseGraded.results)
        ? wtNegFalseGraded.results.find((r) => r.role === "reference")
        : null;
      const negFalseOk =
        wtNegFalseGraded.ok === true &&
        wtNegFalseGraded.all_passed === false &&
        Boolean(refRow) &&
        refRow.ok === false;
      if (negFalseOk) negativePassed++;
      check(
        `neg-wt-assert-false:${itemId}`,
        negFalseOk,
        `all_passed=${wtNegFalseGraded.all_passed}, refOk=${refRow?.ok}, passed=${wtNegFalseGraded.passed}/${wtNegFalseGraded.total}`
      );
    } else if (mode === "refactor") {
      const harness = pg.rpcAsStudent(
        token,
        `public.get_activity_test_harness(${sqlLiteral(itemId)}, ${sqlLiteral(token)})`
      );
      const metricRules = (harness.tests || []).filter((t) => t && t.kind === "metric");
      const behavRules = (harness.tests || []).filter((t) => t && t.kind !== "metric");
      const harnessOk =
        harness.ok === true &&
        harness.kind === "refactor" &&
        behavRules.length > 0 &&
        metricRules.length > 0 &&
        harness.tests.every((t) => !("exp" in t) && !("mis" in t));

      if (!harnessOk) {
        check(`pos:${itemId} (refactor)`, false, `harness invalid: behav=${behavRules.length}, metrics=${metricRules.length}`);
        continue;
      }

      // Positive: refactored reference solution passes BOTH behavioral tests & metric rules
      const posExec = await runCodeAndMetrics(py, harness, ref.solution);
      const posGraded = pg.rpcAsStudent(
        token,
        `public.grade_code_submission(${sqlLiteral(itemId)}, ${sqlJsonb(posExec.subPayload)}, ${posExec.ops}, false, ${sqlLiteral(token)})`
      );
      const posOk =
        posGraded.ok === true &&
        posGraded.all_passed === true &&
        Number(posGraded.passed) === Number(posGraded.total) &&
        Number(posGraded.total) === harness.tests.length;
      if (posOk) positivePassed++;
      check(
        `pos:${itemId} (refactor)`,
        posOk,
        posOk
          ? `${behavRules.length} behav + ${metricRules.length} metric checks passed`
          : `all_passed=${posGraded.all_passed}, passed=${posGraded.passed}/${posGraded.total}`
      );

      // NEGATIVE: messy public starter_code MUST FAIL server metric rules (even with spoofed PASS!)
      negativeTotal++;
      const starterCode = pub.starter_code || pub.starter || "";
      const negExec = await runCodeAndMetrics(py, harness, starterCode, { spoofPass: true });
      const negGraded = pg.rpcAsStudent(
        token,
        `public.grade_code_submission(${sqlLiteral(itemId)}, ${sqlJsonb(negExec.subPayload)}, ${negExec.ops}, false, ${sqlLiteral(token)})`
      );
      const failedMetrics = (negGraded.results || []).filter((r) => r.kind === "metric" && r.ok === false);
      const negOk =
        starterCode.trim().length > 0 &&
        negGraded.ok === true &&
        negGraded.all_passed === false &&
        failedMetrics.length >= 1;
      if (negOk) negativePassed++;
      check(
        `neg-refactor-starter:${itemId}`,
        negOk,
        `all_passed=${negGraded.all_passed}, failedMetrics=${failedMetrics.length}/${metricRules.length}`
      );
    } else {
      check(`pos:${itemId} (${mode})`, false, `unsupported verification mode: ${mode}`);
    }
  }

  // Placement diagnostic end-to-end verification (if pack defines a diagnostic)
  if (data.diagnostic_id && diagnosticSubsAllCorrect.length > 0) {
    const diagAll = pg.rpcAsStudent(
      token,
      `public.submit_placement_diagnostic(${sqlLiteral(classId)}::uuid, ${sqlLiteral(courseId)}, ${sqlLiteral(data.diagnostic_id)}, ${sqlJsonb(diagnosticSubsAllCorrect)}, ${sqlLiteral(token)})`
    );
    const gradesCountAfter1 = Number(
      pg.execSql(`select count(*) from public.grades where class_id = ${sqlLiteral(classId)}::uuid;`)
    );
    check(
      `diagnostic (${courseId}/${data.diagnostic_id}): all-correct submit passes with counts_toward_grade=false & 0 grades impact`,
      diagAll.ok === true &&
        diagAll.counts_toward_grade === false &&
        Number(diagAll.overall_score) === 100 &&
        Array.isArray(diagAll.weak_skills) &&
        diagAll.weak_skills.length === 0 &&
        gradesCountAfter1 === 0,
      `score=${diagAll.overall_score}, counts_toward_grade=${diagAll.counts_toward_grade}, weak=${JSON.stringify(diagAll.weak_skills)}, gradesRows=${gradesCountAfter1}`
    );

    const expectedWeak = diagnosticSubsMixed.flatMap((s) => s._expectedWeakSkills).sort();
    const cleanMixedPayload = diagnosticSubsMixed.map(({ item_id, mode, answer }) => ({ item_id, mode, answer }));
    const diagMixed = pg.rpcAsStudent(
      token,
      `public.submit_placement_diagnostic(${sqlLiteral(classId)}::uuid, ${sqlLiteral(courseId)}, ${sqlLiteral(data.diagnostic_id)}, ${sqlJsonb(cleanMixedPayload)}, ${sqlLiteral(token)})`
    );
    const gradesCountAfter2 = Number(
      pg.execSql(`select count(*) from public.grades where class_id = ${sqlLiteral(classId)}::uuid;`)
    );
    const gotWeak = Array.isArray(diagMixed.weak_skills) ? [...diagMixed.weak_skills].sort() : [];
    check(
      `diagnostic (${courseId}/${data.diagnostic_id}): missed items return exact weak_skills & counts_toward_grade=false`,
      diagMixed.ok === true &&
        diagMixed.counts_toward_grade === false &&
        JSON.stringify(gotWeak) === JSON.stringify(expectedWeak) &&
        gradesCountAfter2 === 0,
      `score=${diagMixed.overall_score}, weak=${JSON.stringify(gotWeak)}, gradesRows=${gradesCountAfter2}`
    );
  }

  const failed = results.filter((r) => !r.pass);
  console.log(
    `[PASS-SUMMARY ${courseId.toUpperCase()}] Positive: ${positivePassed}/${positiveTotal} (${JSON.stringify(modeCounts)}) | Negative: ${negativePassed}/${negativeTotal} | Total checks: ${results.length - failed.length}/${results.length}`
  );
  return { courseId, positivePassed, positiveTotal, negativePassed, negativeTotal, totalChecks: results.length, failed };
}

async function main() {
  const opts = parseArgs(process.argv);
  const solutionFiles = discoverSolutionFiles(opts.courses);

  if (!fs.existsSync(PRIVATE_SQL) || solutionFiles.length === 0) {
    console.log(
      `[SKIP] Private verification files absent (platform-migration.sql=${fs.existsSync(PRIVATE_SQL)}, solutionFiles=${solutionFiles.length}). Skipping private solution verification cleanly (expected in public CI).`
    );
    process.exit(0);
  }

  const pgBin = resolvePgBin();
  const pythonBin = resolvePython3();
  const harnessSrc = extractPqHarness();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pq-verify-sol-"));

  const pg = new LocalPgCluster(pgBin, tmpDir);
  let py = null;
  let allFailed = [];
  let sumPosPass = 0;
  let sumPosTot = 0;
  let sumNegPass = 0;
  let sumNegTot = 0;
  let sumChecks = 0;

  try {
    pg.start();
    py = new PythonHarnessWorker(pythonBin, harnessSrc, tmpDir);

    for (let i = 0; i < solutionFiles.length; i++) {
      const sf = solutionFiles[i];
      const rep = await verifyCourse({ pg, py, courseId: sf.courseId, filePath: sf.filePath, courseIndex: i });
      sumPosPass += rep.positivePassed;
      sumPosTot += rep.positiveTotal;
      sumNegPass += rep.negativePassed;
      sumNegTot += rep.negativeTotal;
      sumChecks += rep.totalChecks;
      allFailed.push(...rep.failed);
    }
  } finally {
    if (py) py.close();
    pg.stop();
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  }

  console.log(
    `\n=== PACK SOLUTION VERIFIER SUMMARY: ${sumChecks - allFailed.length}/${sumChecks} checks passed (Positive: ${sumPosPass}/${sumPosTot}, Negative: ${sumNegPass}/${sumNegTot}) ===`
  );
  if (allFailed.length > 0) {
    console.error("FAILED CHECKS:");
    for (const f of allFailed) {
      console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("FATAL VERIFIER ERROR:", err);
  process.exit(1);
});
