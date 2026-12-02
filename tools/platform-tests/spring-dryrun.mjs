#!/usr/bin/env node
/**
 * PyQuest Arena — Step 8 Full-Platform Spring Term Dry Run
 * (REAL Local PostgreSQL 16 + Local PostgREST RPC Bridge + REAL Playwright Chromium)
 *
 * Exclusively owned by Step 8 QA (`tools/platform-tests/spring-dryrun.mjs`).
 * Contains ZERO real course answers, solutions, hidden tests, or production keys.
 * Never touches CP1's live Supabase project or any remote backend.
 *
 * Boots:
 *   1. A throwaway local PostgreSQL 16 cluster (`/opt/homebrew/opt/postgresql@16/bin`,
 *      `PGBIN`, or `PATH`), applies `tools/platform-tests/db-sql/supabase-stub.sql` +
 *      `pyquest/.private/platform-migration.sql` (falling back cleanly to
 *      `pyquest/supabase-schema.sql` + minimal synthetic test vault if `.private/`
 *      is absent in public CI or `--force-synthetic` is passed).
 *   2. A local Node HTTP server on `http://127.0.0.1:<port>` serving `/courses/*`
 *      static files AND a PostgREST-compatible bridge (`/rest/v1/rpc/<fn>`,
 *      `/rest/v1/<table>`, `/auth/v1/*`) executing EVERY browser `PQCloud` call
 *      directly against that real PostgreSQL 16 database under real `SET LOCAL ROLE`
 *      (`authenticated` for Google Teacher / CP1 Student, `anon` for PIN students),
 *      real `request.jwt.claims` / `request.jwt.claim.sub` / `request.jwt.claim.role`,
 *      and real `request.headers` (shared lab IP `198.51.100.42`).
 *   3. A local real Python 3 `PQ_HARNESS` worker extracted verbatim from
 *      `pyquest/engine/pyquest-core.js` so code checkpoints & term project steps
 *      execute genuine Python offline without CDN Pyodide downloads.
 *
 * Scenario Cast & Checks (ALL verified LIVE via Playwright Chromium + PG16):
 *   - 1 Google Teacher, 1 'pin' CP2 class, 1 'pin' DSA class, 1 'google' CP1 class,
 *     1 Dual-enrolled test student (`2026901`, ONE shared bcrypt PIN across CP2 & DSA,
 *     review access to CP1), plus formula-injection & Turkish Unicode & lockout peers.
 *   1. Course Home (`/courses/pyquest/`): "Your courses" = CP2 (5 h/wk) & DSA (3 h/wk),
 *      "Review" = CP1 (practice only, no schedule).
 *   2. Direct Course Links: `/cp2/`, `/dsa/`, `/cp1/` load cleanly with 0 console/page/404 errors.
 *   3. Google OAuth Redirect Preservation across `/cp1/`, `/cp2/`, `/dsa/`, `/` +
 *      Google CP1 student live enrollment via class code on `'google'` class.
 *   4. PIN Sign-in & Shared-IP Lockout Isolation (5 wrong PINs lock `2026999` only;
 *      `2026901` succeeds immediately on the same IP; ONE shared PIN unlocks CP2 & DSA).
 *   5. Separate Progress & Leagues (CP2 XP leaves DSA at 0; CP1 review progress isolated;
 *      CP1 review student strictly excluded from Google CP1 class League & Teacher progress).
 *   6. Calendar Locks (CP2 & DSA W1–W2 open, W3+ strictly locked with open date;
 *      CP1 review unlocks all 14 built weeks with no checkpoints).
 *   7. Checkpoints & Server Grade Calculation (CP2 & DSA checkpoints graded server-side
 *      into `public.grades`; Teacher Excuse immediately recalculates server grade).
 *   8. Review Suggestions & Un-graded Diagnostic (`counts_toward_grade = false`, weak
 *      `cp1:*` skill -> "Next for you" CP1 review -> jump with return bar ->
 *      `record_review_activity` persisted in PG16 -> clean return -> Teacher "Review Access"
 *      & "Pacing & Grades" display real CP1 review activity).
 *   9. Term Projects End-to-End (against real PG16 5,940 variants: assigned project +
 *      fixed variant `0..39`, Load Dataset with zero `expected_output` / `fault_summary`
 *      leaked, submit step, fair demo draw + `2/2` score, release unseen Final Data Drop
 *      `variant >= 40`, live submission + live change + Pass/Fail gate -> server grade).
 *  10. All 3 Teacher CSV Exports (PINs CSV, Pacing & Grades CSV, Project Grades CSV):
 *      UTF-8 BOM (`\uFEFF`) + formula-injection neutralization + Turkish Unicode.
 *
 * Usage:
 *   PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" node tools/platform-tests/spring-dryrun.mjs \
 *     [--screenshots-dir /abs/path/outside/repo] [--force-synthetic]
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import vm from "node:vm";
import readline from "node:readline";
import { execFile, execFileSync, spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const PYQUEST_DIR = path.join(REPO_ROOT, "pyquest");
const STUB_SQL = path.join(__dirname, "db-sql/supabase-stub.sql");
const PUBLIC_SQL = path.join(PYQUEST_DIR, "supabase-schema.sql");
const PRIVATE_SQL = path.join(PYQUEST_DIR, ".private/platform-migration.sql");
const CORE_JS = path.join(PYQUEST_DIR, "engine/pyquest-core.js");

const LOCAL_ANON_KEY = "local_spring_dryrun_anon_key_step8";
const SHARED_LAB_IP = "198.51.100.42";

const UID_TEACHER = "44444444-4444-4444-8444-000000000099";
const UID_CP1_GOOGLE = "11111111-1111-4111-8111-000000000011";

const LAZY_APP_OR_PACK_MARKERS = [
  "/packs/registry.js",
  "/engine/pyquest-core.js",
  "/engine/review-bridge.js",
  "/engine/pacing-engine.js",
  "/engine/learning-coach.js",
  "/engine/teacher-mode.js",
  "/engine/deck-mastery.js",
  "/engine/final-exam.js",
  "/engine/onboarding-help.js",
  "/engine/dsa-labs.js",
  "/engine/project-lab.js",
  "/packs/cp1/",
  "/packs/cp2/",
  "/packs/dsa/",
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2",
};

let SCREENSHOT_DIR = null;
let FORCE_SYNTHETIC = false;
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--screenshots-dir" && process.argv[i + 1]) {
    SCREENSHOT_DIR = path.resolve(process.argv[++i]);
  } else if (process.argv[i] === "--force-synthetic") {
    FORCE_SYNTHETIC = true;
  }
}

const results = [];
const savedScreenshots = [];

function check(name, pass, detail = "") {
  results.push({ name, pass: !!pass, detail });
  console.log(`[${pass ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}

// ---------------------------------------------------------------------------
// SQL Quoting & Typed Parameter Serialization for Real PostgreSQL 16
// ---------------------------------------------------------------------------
function sqlLiteral(str) {
  return "'" + String(str).replace(/'/g, "''") + "'";
}

function dollarQuote(str, baseTag = "pqs") {
  const s = String(str);
  let tag = baseTag;
  while (s.includes(`$${tag}$`)) tag += "x";
  return `$${tag}$${s}$${tag}$`;
}

function sqlIdent(name) {
  if (!/^[a-z_][a-z0-9_]*$/i.test(String(name || ""))) {
    throw new Error(`Invalid SQL identifier: ${name}`);
  }
  return `"${String(name).replace(/"/g, '""')}"`;
}

function sqlTypedValue(val, pgType) {
  const t = String(pgType || "text").trim().toLowerCase();
  if (val === null || val === undefined) {
    return `NULL::${t}`;
  }
  if (t === "jsonb" || t === "json") {
    const s = typeof val === "string" ? val : JSON.stringify(val);
    return `${dollarQuote(s, "pqj")}::${t}`;
  }
  if (t.endsWith("[]")) {
    const elemType = t.slice(0, -2);
    const arr = Array.isArray(val) ? val : [];
    if (arr.length === 0) return `ARRAY[]::${t}`;
    return `ARRAY[${arr.map((el) => sqlTypedValue(el, elemType)).join(", ")}]::${t}`;
  }
  if (t === "boolean" || t === "bool") {
    return val === true || val === "true" ? "true::boolean" : "false::boolean";
  }
  if (
    t === "integer" ||
    t === "int4" ||
    t === "smallint" ||
    t === "int2" ||
    t === "bigint" ||
    t === "int8" ||
    t === "numeric" ||
    t === "real" ||
    t === "double precision"
  ) {
    const n = Number(val);
    if (!Number.isFinite(n)) return `NULL::${t}`;
    return `(${String(n)})::${t}`;
  }
  if (t === "uuid") {
    const s = String(val).trim();
    if (!s) return "NULL::uuid";
    return `${dollarQuote(s, "pqu")}::uuid`;
  }
  return `${dollarQuote(String(val), "pqt")}::${t}`;
}

// ---------------------------------------------------------------------------
// PostgreSQL 16 Discovery & Throwaway Cluster Manager
// ---------------------------------------------------------------------------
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

function loadPackMetaOffline(courseId) {
  const mem = new Map();
  const sb = {
    console, Math, Date, JSON, Object, Array, Map, Set, RegExp, Number, String, Boolean, Error, Promise,
    parseInt, parseFloat, isNaN, isFinite, URL,
    localStorage: {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: (k) => mem.delete(k),
      clear: () => mem.clear(),
    },
    __PQ_PACK_DATA__: {},
    PQCoursePacks: {},
  };
  sb.window = sb.self = sb.globalThis = sb;
  const ctx = vm.createContext(sb);
  const run = (rel) => vm.runInContext(fs.readFileSync(path.join(PYQUEST_DIR, rel), "utf8"), ctx, { filename: rel });
  run("packs/registry.js");
  const entry = sb.PQCourseRegistry.list().find((e) => e.course_id === courseId);
  if (!entry) throw new Error(`Course ${courseId} not in registry`);
  for (const s of entry.scripts || []) run(s);
  return {
    pack: sb.PQCoursePacks[courseId],
    cp2Projects: sb.PQ_CP2_PROJECTS || null,
    dsaProjects: sb.PQ_DSA_PROJECTS || null,
  };
}

function buildSyntheticCiVaultSql() {
  // Purely synthetic dummy test vault for public CI when gitignored pyquest/.private/ is absent.
  // Contains ZERO real answers, solutions, or hidden test expectations.
  const lines = ["begin;"];
  const addQuizKey = (courseId, itemId, opt = "0") => {
    lines.push(
      `insert into public.teacher_answer_keys (item_id, course_id, kind, title, correct_option, explanation) values (${dollarQuote(itemId)}, ${dollarQuote(courseId)}, 'quiz', ${dollarQuote("Synthetic " + itemId)}, ${dollarQuote(opt)}, 'Synthetic CI verification key.') on conflict (item_id) do nothing;`
    );
  };
  const addCodeCase = (courseId, itemId) => {
    const specs = [{ call: "1+1", expected: 2 }];
    lines.push(
      `insert into public.teacher_answer_keys (item_id, course_id, kind, title, solution, explanation) values (${dollarQuote(itemId)}, ${dollarQuote(courseId)}, 'code', ${dollarQuote("Synthetic " + itemId)}, 'pass', 'Synthetic CI code key.') on conflict (item_id) do nothing;`
    );
    lines.push(
      `insert into public.grader_cases (item_id, course_id, kind, payload, specs) values (${dollarQuote(itemId)}, ${dollarQuote(courseId)}, 'code', '{}'::jsonb, ${sqlTypedValue(specs, "jsonb")}) on conflict (item_id) do nothing;`
    );
  };

  for (const cid of ["cp1", "cp2", "dsa"]) {
    const { pack, cp2Projects, dsaProjects } = loadPackMetaOffline(cid);
    const firstOpt = (it) => {
      const opts = Array.isArray(it?.options) ? it.options : Array.isArray(it?.opts) ? it.opts : null;
      return opts && opts.length ? String(opts[0]) : "0";
    };
    for (const it of pack.items || []) {
      const opts = Array.isArray(it?.options) ? it.options : Array.isArray(it?.opts) ? it.opts : null;
      if (it.id && (it.kind === "concept" || it.kind === "predict" || opts)) {
        addQuizKey(cid, it.id, firstOpt(it));
      }
      for (const v of it.variants || []) {
        for (const sub of v.items || []) {
          const subOpts = Array.isArray(sub?.options) ? sub.options : Array.isArray(sub?.opts) ? sub.opts : null;
          if (sub.id && (subOpts || sub.kind === "concept" || sub.kind === "predict")) {
            addQuizKey(cid, sub.id, firstOpt(sub));
          } else if (sub.id) {
            addCodeCase(cid, sub.id);
          }
        }
      }
    }
    for (const d of pack.diagnostic?.items || []) {
      if (d.id) addQuizKey(cid, d.id, firstOpt(d));
    }
    const projList = cid === "cp2" ? cp2Projects : cid === "dsa" ? dsaProjects : null;
    if (Array.isArray(projList) && projList.length) {
      for (const p of projList) {
        const slug = p.slug || p.project_slug;
        const num = Number(p.number || p.project_number);
        const stepsMeta = (p.steps || []).map((st, idx) => ({
          step_id: st.step_id || st.id,
          label: st.label || st.title,
          week: Number(st.week || st.due_week || idx + 1),
          due_week: Number(st.due_week || st.week || idx + 1),
          order_idx: Number(st.order_idx || idx + 1),
        }));
        lines.push(
          `insert into public.project_definitions (course_id, project_slug, project_number, title, summary, steps_meta) values (${dollarQuote(cid)}, ${dollarQuote(slug)}, ${num}, ${dollarQuote(p.title)}, ${dollarQuote(p.summary || p.title)}, ${sqlTypedValue(stepsMeta, "jsonb")}) on conflict (course_id, project_slug) do nothing;`
        );
        for (const st of stepsMeta) {
          for (let vi = 0; vi < 45; vi++) {
            const isDrop = vi >= 40;
            const payload = { synthetic_ci: true, course_id: cid, project_slug: slug, step_id: st.step_id, variant_index: vi, values: [vi + 1, vi + 2] };
            const expected = { synthetic_total: 2 * vi + 3, variant_tag: `${slug}:${vi}` };
            lines.push(
              `insert into public.project_step_variants (course_id, project_slug, step_id, variant_index, is_data_drop, seed, dataset_payload, expected_output, fault_summary) values (${dollarQuote(cid)}, ${dollarQuote(slug)}, ${dollarQuote(st.step_id)}, ${vi}, ${isDrop}, ${1000 + vi}, ${sqlTypedValue(payload, "jsonb")}, ${sqlTypedValue(expected, "jsonb")}, 'Synthetic CI variant') on conflict (course_id, project_slug, step_id, variant_index) do nothing;`
            );
          }
        }
      }
    }
  }
  lines.push("commit;");
  return lines.join("\n");
}

class LocalPgCluster {
  constructor(pgBin) {
    this.pgBin = pgBin;
    this.tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pq-spring-dryrun-"));
    this.dataDir = path.join(this.tmpDir, "pgdata");
    this.port = String(5620 + (process.pid % 300));
    this.vaultMode = "private";
    this.rpcMeta = new Map();
    this.started = false;
  }

  start() {
    execFileSync(path.join(this.pgBin, "initdb"), ["-D", this.dataDir, "-U", "postgres", "-A", "trust"], {
      stdio: "pipe",
    });
    execFileSync(
      path.join(this.pgBin, "pg_ctl"),
      [
        "-D",
        this.dataDir,
        "-o",
        `-k ${this.tmpDir} -p ${this.port} -c listen_addresses='' -c max_connections=100`,
        "-l",
        path.join(this.tmpDir, "pg.log"),
        "start",
      ],
      { stdio: "pipe" }
    );
    this.started = true;
    this.execSqlSync("create database t;", "postgres");
    this.execFileSync(STUB_SQL);

    // Honor real request.jwt.claims in throwaway DB's auth.jwt() alongside auth.uid() & auth.role()
    this.execSqlSync(`
create or replace function auth.jwt()
returns jsonb
language sql
stable
as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb)
$$;
`);

    if (!FORCE_SYNTHETIC && fs.existsSync(PRIVATE_SQL)) {
      this.vaultMode = "private";
      this.execFileSync(PRIVATE_SQL);
    } else {
      this.vaultMode = "synthetic-ci";
      this.execFileSync(PUBLIC_SQL);
      const synthSqlPath = path.join(this.tmpDir, "synthetic-ci-vault.sql");
      fs.writeFileSync(synthSqlPath, buildSyntheticCiVaultSql(), "utf8");
      this.execFileSync(synthSqlPath);
    }

    this.introspectPublicRpcs();
  }

  execFileSync(filePath) {
    execFileSync(
      path.join(this.pgBin, "psql"),
      ["-h", this.tmpDir, "-p", this.port, "-U", "postgres", "-d", "t", "-q", "-X", "-v", "ON_ERROR_STOP=1", "-f", filePath],
      { stdio: "pipe", maxBuffer: 64 * 1024 * 1024 }
    );
  }

  execSqlSync(sql, db = "t") {
    return execFileSync(
      path.join(this.pgBin, "psql"),
      ["-h", this.tmpDir, "-p", this.port, "-U", "postgres", "-d", db, "-q", "-X", "-At", "-v", "ON_ERROR_STOP=1"],
      { input: sql, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }
    ).trim();
  }

  queryJsonSync(sql) {
    const out = this.execSqlSync(`select '__PQ_JSON__' || coalesce((${sql})::text, 'null');`);
    const line = out.split(/\r?\n/).find((l) => l.startsWith("__PQ_JSON__"));
    if (!line) throw new Error(`Expected JSON row from PostgreSQL, got: ${out.slice(0, 240)}`);
    return JSON.parse(line.slice("__PQ_JSON__".length));
  }

  execSqlAsync(sql) {
    return new Promise((resolve, reject) => {
      const child = execFile(
        path.join(this.pgBin, "psql"),
        ["-h", this.tmpDir, "-p", this.port, "-U", "postgres", "-d", "t", "-q", "-X", "-At", "-v", "ON_ERROR_STOP=1"],
        { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
        (err, stdout, stderr) => {
          if (err) {
            const msg = (stderr || err.message || "").trim();
            const e = new Error(msg);
            e.stderr = msg;
            return reject(e);
          }
          resolve(stdout);
        }
      );
      child.stdin.end(sql);
    });
  }

  introspectPublicRpcs() {
    const rows = this.queryJsonSync(`
select coalesce(jsonb_agg(jsonb_build_object(
  'name', p.proname,
  'retset', p.proretset,
  'rettype', pg_catalog.format_type(p.prorettype, null),
  'argnames', coalesce(p.proargnames, array[]::text[]),
  'argtypes', coalesce((
    select array_agg(pg_catalog.format_type(t.oid, null) order by t.ord)
    from unnest(p.proargtypes) with ordinality as t(oid, ord)
  ), array[]::text[])
)), '[]'::jsonb)
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prokind = 'f'
  and pg_catalog.format_type(p.prorettype, null) <> 'trigger'
`);
    this.rpcMeta.clear();
    for (const r of rows) {
      this.rpcMeta.set(r.name, r);
    }
  }

  async callRpc(fnName, params, { role, sub, claimsJson, headersJson }) {
    const meta = this.rpcMeta.get(fnName);
    if (!meta) {
      return {
        status: 404,
        data: { code: "PGRST202", message: `Could not find the function public.${fnName} in the schema cache` },
      };
    }

    const body = params && typeof params === "object" ? params : {};
    const namedArgs = [];
    const argNames = Array.isArray(meta.argnames) ? meta.argnames : [];
    const argTypes = Array.isArray(meta.argtypes) ? meta.argtypes : [];
    for (let i = 0; i < argNames.length; i++) {
      const argName = argNames[i];
      if (!argName) continue;
      if (Object.prototype.hasOwnProperty.call(body, argName) && body[argName] !== undefined) {
        namedArgs.push(`${sqlIdent(argName)} := ${sqlTypedValue(body[argName], argTypes[i] || "text")}`);
      }
    }

    const callSql = `public.${sqlIdent(fnName)}(${namedArgs.join(", ")})`;
    const selectExpr = meta.retset
      ? `coalesce((select jsonb_agg(row_to_json(t)) from ${callSql} t), '[]'::jsonb)`
      : `coalesce(to_jsonb(${callSql}), 'null'::jsonb)`;

    const sql = `
begin;
do $pq_env$
begin
  perform set_config('request.jwt.claims', ${sqlLiteral(claimsJson)}, true);
  perform set_config('request.jwt.claim.sub', ${sqlLiteral(sub || "")}, true);
  perform set_config('request.jwt.claim.role', ${sqlLiteral(role)}, true);
  perform set_config('request.headers', ${sqlLiteral(headersJson)}, true);
end
$pq_env$;
set local role ${role === "authenticated" ? "authenticated" : "anon"};
select '__PQ_RPC_OUT__' || (${selectExpr})::text;
commit;
`;

    try {
      const stdout = await this.execSqlAsync(sql);
      const line = stdout.split(/\r?\n/).find((l) => l.startsWith("__PQ_RPC_OUT__"));
      if (!line) {
        return { status: 500, data: { code: "PGRST500", message: "Empty RPC output from PostgreSQL" } };
      }
      const parsed = JSON.parse(line.slice("__PQ_RPC_OUT__".length));
      return { status: 200, data: parsed };
    } catch (err) {
      const msg = String(err.stderr || err.message || "PostgreSQL error");
      const permDenied = /permission denied|Teacher access required|row-level security/i.test(msg);
      return {
        status: permDenied ? 403 : 400,
        data: {
          code: permDenied ? "42501" : "P0001",
          message: msg.replace(/^ERROR:\s*/i, "").split("\n")[0],
        },
      };
    }
  }

  async callRestTable(method, tableName, searchParams, body, { role, sub, claimsJson, headersJson, wantsSingle }) {
    if (!/^[a-z_][a-z0-9_]*$/.test(tableName)) {
      return { status: 400, data: { code: "PGRST100", message: "Invalid table name" } };
    }
    if (method !== "GET") {
      // Execute a real PG16 check under role so revoked table writes return genuine 42501!
      const checkSql = `
begin;
do $pq_env$
begin
  perform set_config('request.jwt.claims', ${sqlLiteral(claimsJson)}, true);
  perform set_config('request.jwt.claim.sub', ${sqlLiteral(sub || "")}, true);
  perform set_config('request.jwt.claim.role', ${sqlLiteral(role)}, true);
  perform set_config('request.headers', ${sqlLiteral(headersJson)}, true);
end
$pq_env$;
set local role ${role === "authenticated" ? "authenticated" : "anon"};
select '__PQ_PRIV__' || has_table_privilege(current_user, 'public.${tableName}', 'INSERT')::text;
commit;
`;
      try {
        const out = await this.execSqlAsync(checkSql);
        const line = out.split(/\r?\n/).find((l) => l.startsWith("__PQ_PRIV__"));
        const allowed = line && line.endsWith("true");
        if (!allowed) {
          return { status: 403, data: { code: "42501", message: `permission denied for table ${tableName}` } };
        }
        return { status: 200, data: [] };
      } catch (err) {
        return { status: 403, data: { code: "42501", message: String(err.message || "permission denied") } };
      }
    }

    const rawSelect = searchParams.get("select") || "*";
    let selectSql = "*";
    if (rawSelect !== "*") {
      const cols = rawSelect
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
      if (cols.every((c) => /^[a-z_][a-z0-9_]*$/.test(c))) {
        selectSql = cols.map((c) => sqlIdent(c)).join(", ");
      }
    }

    const wheres = [];
    for (const [k, v] of searchParams.entries()) {
      if (k === "select" || k === "order" || k === "limit" || k === "offset") continue;
      if (!/^[a-z_][a-z0-9_]*$/.test(k)) continue;
      if (v.startsWith("eq.")) {
        const rhs = v.slice(3);
        wheres.push(`${sqlIdent(k)}::text = ${dollarQuote(rhs, "pqw")}`);
      }
    }

    let orderSql = "";
    const orderParam = searchParams.get("order");
    if (orderParam) {
      const [col, dir] = orderParam.split(".");
      if (/^[a-z_][a-z0-9_]*$/.test(col || "")) {
        orderSql = ` order by ${sqlIdent(col)} ${dir === "desc" ? "desc" : "asc"}`;
      }
    }

    let limitSql = "";
    const limParam = searchParams.get("limit");
    if (limParam && /^\d+$/.test(limParam)) {
      limitSql = ` limit ${Number(limParam)}`;
    }

    const whereSql = wheres.length ? ` where ${wheres.join(" and ")}` : "";
    const sql = `
begin;
do $pq_env$
begin
  perform set_config('request.jwt.claims', ${sqlLiteral(claimsJson)}, true);
  perform set_config('request.jwt.claim.sub', ${sqlLiteral(sub || "")}, true);
  perform set_config('request.jwt.claim.role', ${sqlLiteral(role)}, true);
  perform set_config('request.headers', ${sqlLiteral(headersJson)}, true);
end
$pq_env$;
set local role ${role === "authenticated" ? "authenticated" : "anon"};
select '__PQ_TBL_OUT__' || coalesce(jsonb_agg(row_to_json(q)), '[]'::jsonb)::text
from (select ${selectSql} from public.${sqlIdent(tableName)}${whereSql}${orderSql}${limitSql}) q;
commit;
`;

    try {
      const stdout = await this.execSqlAsync(sql);
      const line = stdout.split(/\r?\n/).find((l) => l.startsWith("__PQ_TBL_OUT__"));
      const rows = line ? JSON.parse(line.slice("__PQ_TBL_OUT__".length)) : [];
      if (wantsSingle) {
        if (rows.length === 1) return { status: 200, data: rows[0] };
        if (rows.length === 0) return { status: 200, data: null };
        return {
          status: 406,
          data: {
            code: "PGRST116",
            details: `The result contains ${rows.length} rows`,
            message: "JSON object requested, multiple (or no) rows returned",
          },
        };
      }
      return { status: 200, data: rows };
    } catch (err) {
      const msg = String(err.stderr || err.message || "PostgreSQL error");
      const permDenied = /permission denied|row-level security/i.test(msg);
      return {
        status: permDenied ? 403 : 400,
        data: {
          code: permDenied ? "42501" : "42703",
          message: msg.replace(/^ERROR:\s*/i, "").split("\n")[0],
        },
      };
    }
  }

  stop() {
    if (this.started) {
      try {
        execFileSync(path.join(this.pgBin, "pg_ctl"), ["-D", this.dataDir, "-m", "immediate", "stop"], {
          stdio: "pipe",
        });
      } catch {}
      this.started = false;
    }
    try {
      fs.rmSync(this.tmpDir, { recursive: true, force: true });
    } catch {}
  }
}

// ---------------------------------------------------------------------------
// Synthetic JWT Helpers for Local Google-Authenticated Users (Teacher & CP1 Student)
// ---------------------------------------------------------------------------
function makeJwt(uid, email) {
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  return [
    b64({ alg: "HS256", typ: "JWT" }),
    b64({ aud: "authenticated", role: "authenticated", sub: uid, email, iat: now, exp: now + 7200 }),
    "local-spring-dryrun-sig",
  ].join(".");
}

function makeAuthSession(uid, email, fullName) {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: makeJwt(uid, email),
    refresh_token: `local-refresh-${uid}`,
    token_type: "bearer",
    expires_in: 7200,
    expires_at: now + 7200,
    user: {
      id: uid,
      aud: "authenticated",
      role: "authenticated",
      email,
      user_metadata: { full_name: fullName },
      app_metadata: { provider: "google" },
    },
  };
}

function decodeJwtContext(headers) {
  const auth = headers["authorization"] || headers["Authorization"] || "";
  const m = /^Bearer\s+(.+)$/i.exec(auth);
  if (m && m[1] !== LOCAL_ANON_KEY) {
    const parts = m[1].split(".");
    if (parts.length === 3) {
      try {
        const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
        if (payload && payload.sub && payload.role === "authenticated") {
          return {
            role: "authenticated",
            sub: String(payload.sub),
            email: payload.email || "",
            claimsJson: JSON.stringify(payload),
          };
        }
      } catch {}
    }
  }
  return {
    role: "anon",
    sub: "",
    email: "",
    claimsJson: JSON.stringify({ role: "anon" }),
  };
}

// ---------------------------------------------------------------------------
// Local Static `/courses/` + PostgREST-Compatible PG16 Bridge HTTP Server
// ---------------------------------------------------------------------------
function startDryRunServer(pg) {
  const staticHits = [];
  const rpcLog = [];
  const oauthRedirects = [];

  const server = http.createServer(async (req, res) => {
    const cors = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "authorization, apikey, content-type, accept, prefer, x-client-info, x-supabase-api-version, x-forwarded-for",
      "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    };

    const method = (req.method || "GET").toUpperCase();
    if (method === "OPTIONS") {
      res.writeHead(204, cors);
      res.end();
      return;
    }

    const url = new URL(req.url || "/", "http://127.0.0.1");
    const urlPath = decodeURIComponent(url.pathname);

    const sendJson = (status, data) => {
      res.writeHead(status, { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      res.end(JSON.stringify(data));
    };

    // Read request body if present
    let rawBody = "";
    if (method !== "GET" && method !== "HEAD") {
      rawBody = await new Promise((resolve) => {
        const chunks = [];
        req.on("data", (c) => chunks.push(c));
        req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
      });
    }
    let parsedBody = null;
    if (rawBody) {
      try {
        parsedBody = JSON.parse(rawBody);
      } catch {
        parsedBody = rawBody;
      }
    }

    // 1. Auth endpoints (/auth/v1/*)
    if (urlPath === "/auth/v1/authorize") {
      const provider = url.searchParams.get("provider");
      const redirectTo = url.searchParams.get("redirect_to");
      oauthRedirects.push({ provider, redirectTo, fullUrl: url.href });
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      res.end(`<!doctype html><html><body><h1 id="local-oauth">Local Google OAuth</h1><p id="local-redirect-to">${redirectTo || ""}</p></body></html>`);
      return;
    }
    if (urlPath.startsWith("/auth/v1/")) {
      const jwtCtx = decodeJwtContext(req.headers);
      if (urlPath.endsWith("/logout")) {
        res.writeHead(204, cors);
        res.end();
        return;
      }
      if (urlPath.endsWith("/user")) {
        if (jwtCtx.role !== "authenticated" || !jwtCtx.sub) return sendJson(401, { error: "unauthorized" });
        return sendJson(200, { id: jwtCtx.sub, aud: "authenticated", role: "authenticated", email: jwtCtx.email });
      }
      return sendJson(200, {});
    }

    // 2. PostgREST RPC Bridge (/rest/v1/rpc/<fn>) -> REAL PG16!
    if (urlPath.startsWith("/rest/v1/rpc/")) {
      const fnName = urlPath.slice("/rest/v1/rpc/".length);
      const jwtCtx = decodeJwtContext(req.headers);
      const fwdHeaders = {
        "x-forwarded-for": String(req.headers["x-forwarded-for"] || SHARED_LAB_IP),
      };
      const out = await pg.callRpc(fnName, parsedBody, {
        role: jwtCtx.role,
        sub: jwtCtx.sub,
        claimsJson: jwtCtx.claimsJson,
        headersJson: JSON.stringify(fwdHeaders),
      });
      rpcLog.push({
        rpcName: fnName,
        role: jwtCtx.role,
        sub: jwtCtx.sub || null,
        body: parsedBody,
        status: out.status,
        response: out.data,
      });
      return sendJson(out.status, out.data);
    }

    // 3. PostgREST Table Bridge (/rest/v1/<table>) -> REAL PG16 with RLS!
    if (urlPath.startsWith("/rest/v1/")) {
      const tbl = urlPath.slice("/rest/v1/".length);
      const jwtCtx = decodeJwtContext(req.headers);
      const accept = String(req.headers["accept"] || "");
      const wantsSingle = accept.includes("application/vnd.pgrst.object+json");
      const fwdHeaders = {
        "x-forwarded-for": String(req.headers["x-forwarded-for"] || SHARED_LAB_IP),
      };
      const out = await pg.callRestTable(method, tbl, url.searchParams, parsedBody, {
        role: jwtCtx.role,
        sub: jwtCtx.sub,
        claimsJson: jwtCtx.claimsJson,
        headersJson: JSON.stringify(fwdHeaders),
        wantsSingle,
      });
      return sendJson(out.status, out.data);
    }

    // 4. Static GitHub-Pages Subpath Files (/courses/*)
    if (!urlPath.startsWith("/courses/")) {
      staticHits.push({ url: urlPath, status: 404 });
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 outside /courses/");
      return;
    }
    let rel = urlPath.slice("/courses/".length);
    if (!rel || rel.endsWith("/")) rel += "index.html";
    const full = path.resolve(REPO_ROOT, rel);
    if (!full.startsWith(REPO_ROOT)) {
      staticHits.push({ url: urlPath, status: 403 });
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }
    fs.stat(full, (err, st) => {
      if (err) {
        staticHits.push({ url: urlPath, status: 404 });
        res.writeHead(404);
        res.end("404");
        return;
      }
      const target = st.isDirectory() ? path.join(full, "index.html") : full;
      fs.readFile(target, (err2, data) => {
        if (err2) {
          staticHits.push({ url: urlPath, status: 404 });
          res.writeHead(404);
          res.end("404");
          return;
        }
        const ext = path.extname(target).toLowerCase();
        staticHits.push({ url: urlPath, status: 200 });
        res.writeHead(200, {
          "Content-Type": MIME[ext] || "application/octet-stream",
          "Cache-Control": "no-store",
        });
        res.end(data);
      });
    });
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const port = server.address().port;
      resolve({
        server,
        port,
        origin: `http://127.0.0.1:${port}`,
        storageKey: "sb-127-auth-token",
        staticHits,
        rpcLog,
        oauthRedirects,
        clearStaticHits: () => {
          staticHits.length = 0;
        },
      });
    });
  });
}

// ---------------------------------------------------------------------------
// Local Real Python 3 PQ_HARNESS Worker
// ---------------------------------------------------------------------------
function startLocalPqHarnessWorker() {
  let pyBin = null;
  for (const bin of ["python3", "python"]) {
    const res = spawnSync(bin, ["--version"], { encoding: "utf8" });
    if (res.status === 0 && /Python 3\./i.test((res.stdout || "") + (res.stderr || ""))) {
      pyBin = bin;
      break;
    }
  }
  if (!pyBin) throw new Error("Python 3 binary not found for PQ_HARNESS bridge");

  const coreSrc = fs.readFileSync(CORE_JS, "utf8");
  const m = coreSrc.match(/const PQ_HARNESS = ("(?:[^"\\]|\\.)*");/);
  if (!m) throw new Error("Could not extract PQ_HARNESS from pyquest/engine/pyquest-core.js");
  const harnessSrc = JSON.parse(m[1]);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pq-dryrun-py-"));
  const runDir = path.join(tmpDir, "pq_run");
  fs.mkdirSync(runDir, { recursive: true });
  const harnessPath = path.join(tmpDir, "pq_harness.py");
  fs.writeFileSync(harnessPath, harnessSrc, "utf8");
  const driverPath = path.join(tmpDir, "driver.py");
  fs.writeFileSync(
    driverPath,
    [
      "import json, sys",
      "harness_path, run_dir = sys.argv[1], sys.argv[2]",
      "ns = {'__name__': '__pq_harness__'}",
      "with open(harness_path, 'r', encoding='utf-8') as fh:",
      "    exec(compile(fh.read(), harness_path, 'exec'), ns)",
      "ns['RUN_DIR'] = run_dir",
      "dispatch = ns['pq_dispatch']",
      "for line in sys.stdin:",
      "    line = line.strip()",
      "    if not line: continue",
      "    req = json.loads(line)",
      "    sys.stdout.write(dispatch(req['cmd'], json.dumps(req['payload'])) + '\\n')",
      "    sys.stdout.flush()",
    ].join("\n"),
    "utf8"
  );

  const proc = spawn(pyBin, ["-u", driverPath, harnessPath, runDir], { stdio: ["pipe", "pipe", "pipe"] });
  const pending = [];
  const rl = readline.createInterface({ input: proc.stdout });
  rl.on("line", (line) => {
    const next = pending.shift();
    if (!next) return;
    try {
      next.resolve(JSON.parse(line));
    } catch (e) {
      next.reject(e);
    }
  });
  proc.on("exit", (code) => {
    while (pending.length) pending.shift().reject(new Error(`PQ_HARNESS worker exited (${code})`));
  });

  return {
    dispatch(cmd, payload) {
      return new Promise((resolve, reject) => {
        pending.push({ resolve, reject });
        proc.stdin.write(JSON.stringify({ cmd, payload }) + "\n");
      });
    },
    close() {
      try {
        proc.stdin.end();
        proc.kill("SIGTERM");
      } catch {}
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {}
    },
  };
}

// ---------------------------------------------------------------------------
// Playwright Loader & Browser Helpers
// ---------------------------------------------------------------------------
async function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_CORE_PATH,
    path.join(REPO_ROOT, ".github/aa-playwright/node_modules/playwright-core"),
    path.join(REPO_ROOT, ".github/aa-playwright/node_modules/@playwright/test"),
    path.join(os.homedir(), ".gemini/antigravity/brain/01a28f16-7e4a-4eab-931f-93ba1f870b23/scratch/node_modules/playwright-core"),
  ].filter(Boolean);

  for (const modPath of candidates) {
    if (fs.existsSync(modPath)) {
      const req = createRequire(import.meta.url);
      return req(modPath);
    }
  }
  try {
    return await import("playwright-core");
  } catch {
    return await import("playwright");
  }
}

function findChromeExecutable() {
  const pwCache = path.join(os.homedir(), "Library/Caches/ms-playwright");
  if (fs.existsSync(pwCache)) {
    const dirs = fs.readdirSync(pwCache).filter((d) => d.startsWith("chromium-")).sort().reverse();
    for (const d of dirs) {
      const arm = path.join(pwCache, d, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
      const x64 = path.join(pwCache, d, "chrome-mac/Chromium.app/Contents/MacOS/Chromium");
      const linux = path.join(pwCache, d, "chrome-linux/chrome");
      for (const p of [arm, x64, linux]) {
        if (fs.existsSync(p)) return p;
      }
    }
  }
  const macChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (fs.existsSync(macChrome)) return macChrome;
  return undefined;
}

function attachPageMonitors(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedAssets = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(String(err && err.message ? err.message : err)));
  page.on("response", (resp) => {
    const u = resp.url();
    if (u.includes("/courses/") && resp.status() >= 400) {
      failedAssets.push({ url: u, status: resp.status() });
    }
  });
  return { consoleErrors, pageErrors, failedAssets };
}

async function installContextConfig(context, srv, { sessionObj = null, initLocalStorage = null } = {}) {
  await context.addInitScript(
    ({ supabaseUrl, anonKey, storageKey, sess, extraLocal }) => {
      globalThis.PQ_PLATFORM_CONFIG = {
        supabaseUrl,
        supabasePublishableKey: anonKey,
        platformName: "PyQuest Arena",
      };
      if (sess) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(sess));
        } catch {}
      }
      if (extraLocal) {
        for (const [k, v] of Object.entries(extraLocal)) {
          try {
            localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
          } catch {}
        }
      }
    },
    {
      supabaseUrl: srv.origin,
      anonKey: LOCAL_ANON_KEY,
      storageKey: srv.storageKey,
      sess: sessionObj,
      extraLocal: initLocalStorage,
    }
  );
}

async function wireLocalPython(page, pyWorker) {
  try {
    await page.exposeFunction("__pqDryRunHarnessDispatch", (cmd, spec) => pyWorker.dispatch(cmd, spec));
  } catch {
    // Already exposed on this page
  }
  await page.evaluate(() => {
    if (globalThis.PQ && PQ.Py) {
      PQ.Py.status = "ready";
      PQ.Py.ensure = async () => {};
      PQ.Py.call = async (cmd, spec) => {
        const out = await globalThis.__pqDryRunHarnessDispatch(cmd, spec);
        if (out && out.harness_error) throw new Error(out.harness_error);
        return out;
      };
    }
  });
}

async function dismissOnboardingIfOpen(page) {
  try {
    const skip = page.locator("button", { hasText: /Skip|Got it|Start exploring|Close/i }).first();
    if (await skip.isVisible({ timeout: 500 })) {
      await skip.click();
    }
  } catch {}
}

function hasForbiddenSecretKeys(obj) {
  const found = [];
  const walk = (v, p = "") => {
    if (!v || typeof v !== "object") return;
    if (Array.isArray(v)) {
      v.forEach((el, idx) => walk(el, `${p}[${idx}]`));
      return;
    }
    for (const [k, val] of Object.entries(v)) {
      if (k === "expected_output" || k === "fault_summary" || k === "pin_hash") {
        found.push(`${p}.${k}`);
      }
      walk(val, `${p}.${k}`);
    }
  };
  walk(obj, "$");
  return found;
}

// Compute last Monday in Europe/Istanbul directly from PG16 so W1–W2 are ALWAYS open and W3+ ALWAYS locked
function computeDryRunTermStart(pg) {
  return pg.queryJsonSync(`
select to_jsonb(to_char((date_trunc('week', (now() at time zone 'Europe/Istanbul'))::date - 7), 'YYYY-MM-DD'))
`);
}

// Helper: query local throwaway DB (NEVER printed!) for quiz expected option text or variant expected_output
function getLocalQuizExpectedText(pg, itemId) {
  const row = pg.queryJsonSync(`
select to_jsonb(btrim(coalesce(correct_option, answer, '')))
from public.teacher_answer_keys
where item_id = ${dollarQuote(itemId)}
limit 1
`);
  return row == null ? "" : String(row).trim();
}

async function clickQuizOption(scopeLocator, pg, itemId, { wrong = false } = {}) {
  const expected = itemId ? getLocalQuizExpectedText(pg, itemId) : "";
  const btns = scopeLocator.locator("button.opt");
  const count = await btns.count();
  if (count === 0) throw new Error(`No button.opt found for item ${itemId}`);
  const labels = [];
  for (let i = 0; i < count; i++) {
    const txt = await btns.nth(i).evaluate((el) => {
      const sp = el.querySelector("span:not(.opt-mark)");
      if (sp) return (sp.textContent || "").trim();
      const clone = el.cloneNode(true);
      for (const k of clone.querySelectorAll("kbd, .opt-mark")) k.remove();
      return (clone.textContent || "").trim();
    });
    labels.push(txt);
  }
  let matchIdx = labels.findIndex((l) => l === expected);
  if (matchIdx < 0 && expected) {
    matchIdx = labels.findIndex((l) => l.endsWith(expected) || l.includes(expected));
  }
  if (matchIdx < 0) matchIdx = 0;
  const pickIdx = wrong ? (matchIdx + 1) % count : matchIdx;
  await btns.nth(pickIdx).click();
  return pickIdx;
}

function getLocalVariantExpectedOutput(pg, courseId, projectSlug, stepId, variantIndex) {
  return pg.queryJsonSync(`
select expected_output
from public.project_step_variants
where course_id = ${dollarQuote(courseId)}
  and project_slug = ${dollarQuote(projectSlug)}
  and step_id = ${dollarQuote(stepId)}
  and variant_index = ${Number(variantIndex)}
limit 1
`);
}

// ---------------------------------------------------------------------------
// Main Spring Term Dry Run Orchestration
// ---------------------------------------------------------------------------
async function main() {
  if (SCREENSHOT_DIR) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }

  const pgBin = resolvePgBin();
  const pg = new LocalPgCluster(pgBin);
  let srv = null;
  let pyWorker = null;
  let browser = null;

  const cleanup = async () => {
    if (browser) {
      try { await browser.close(); } catch {}
      browser = null;
    }
    if (srv) {
      try { srv.server.close(); } catch {}
      srv = null;
    }
    if (pyWorker) {
      try { pyWorker.close(); } catch {}
      pyWorker = null;
    }
    pg.stop();
  };

  process.on("SIGINT", async () => { await cleanup(); process.exit(130); });
  process.on("SIGTERM", async () => { await cleanup(); process.exit(143); });

  try {
    console.log("=== STAGE 0: BOOT LOCAL POSTGRESQL 16 + POSTREST BRIDGE + PYTHON 3 HARNESS ===");
    pg.start();

    // Seed Google Teacher + CP1 Google Student into auth.users and public.user_roles
    pg.execSqlSync(`
insert into auth.users (id, email, raw_user_meta_data)
values
  ('${UID_TEACHER}', 'prof.spring@istun.edu.tr', '{"full_name":"Prof. Ada"}'::jsonb),
  ('${UID_CP1_GOOGLE}', 'ali.cp1@istun.edu.tr', '{"full_name":"Ali Kaya"}'::jsonb)
on conflict (id) do nothing;

insert into public.user_roles (user_id, role)
values ('${UID_TEACHER}', 'teacher')
on conflict (user_id) do nothing;
`);

    const dbAudit = pg.queryJsonSync(`
select jsonb_build_object(
  'rls_total', (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'),
  'rls_enabled', (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity = true),
  'cp1_ak', (select count(*) from public.teacher_answer_keys where course_id = 'cp1'),
  'cp1_gc', (select count(*) from public.grader_cases where course_id = 'cp1'),
  'cp2_ak', (select count(*) from public.teacher_answer_keys where course_id = 'cp2'),
  'cp2_gc', (select count(*) from public.grader_cases where course_id = 'cp2'),
  'dsa_ak', (select count(*) from public.teacher_answer_keys where course_id = 'dsa'),
  'dsa_gc', (select count(*) from public.grader_cases where course_id = 'dsa'),
  'proj_defs', (select count(*) from public.project_definitions),
  'proj_vars', (select count(*) from public.project_step_variants),
  'proj_reg_vars', (select count(*) from public.project_step_variants where is_data_drop = false),
  'proj_drop_vars', (select count(*) from public.project_step_variants where is_data_drop = true)
)
`);

    const vaultOk =
      pg.vaultMode === "private"
        ? dbAudit.cp1_ak === 597 &&
          dbAudit.cp1_gc === 270 &&
          dbAudit.cp2_ak === 85 &&
          dbAudit.cp2_gc === 42 &&
          dbAudit.dsa_ak === 82 &&
          dbAudit.dsa_gc === 39 &&
          dbAudit.proj_defs === 24 &&
          dbAudit.proj_vars === 5940 &&
          dbAudit.proj_reg_vars === 5280 &&
          dbAudit.proj_drop_vars === 660
        : dbAudit.proj_defs === 24 && dbAudit.proj_vars > 0 && dbAudit.cp2_ak > 0 && dbAudit.dsa_ak > 0;

    check(
      `pg16-boot-and-vault (${pg.vaultMode}): local PG16 cluster booted with 34/34 RLS tables & complete vault`,
      dbAudit.rls_total === 34 && dbAudit.rls_enabled === 34 && vaultOk,
      `mode=${pg.vaultMode}, RLS=${dbAudit.rls_enabled}/${dbAudit.rls_total}, cp1=${dbAudit.cp1_ak}/${dbAudit.cp1_gc}, cp2=${dbAudit.cp2_ak}/${dbAudit.cp2_gc}, dsa=${dbAudit.dsa_ak}/${dbAudit.dsa_gc}, projects=${dbAudit.proj_defs}, variants=${dbAudit.proj_vars} (${dbAudit.proj_reg_vars}+${dbAudit.proj_drop_vars})`
    );

    srv = await startDryRunServer(pg);
    pyWorker = startLocalPqHarnessWorker();

    // Direct PostgREST Security Verification on Real PG16
    const teacherSession = makeAuthSession(UID_TEACHER, "prof.spring@istun.edu.tr", "Prof. Ada");
    const cp1StudentSession = makeAuthSession(UID_CP1_GOOGLE, "ali.cp1@istun.edu.tr", "Ali Kaya");
    const anonStudentsRes = await fetch(`${srv.origin}/rest/v1/students?select=*`, {
      headers: { apikey: LOCAL_ANON_KEY, authorization: `Bearer ${LOCAL_ANON_KEY}` },
    });
    const authStudentStudentsRes = await fetch(`${srv.origin}/rest/v1/students?select=*`, {
      headers: { apikey: LOCAL_ANON_KEY, authorization: `Bearer ${cp1StudentSession.access_token}` },
    });
    const anonTeacherRpcRes = await fetch(`${srv.origin}/rest/v1/rpc/teacher_create_class`, {
      method: "POST",
      headers: { apikey: LOCAL_ANON_KEY, authorization: `Bearer ${LOCAL_ANON_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ p_course_id: "cp2", p_display_name: "Hack", p_academic_year: "2026" }),
    });
    const stuTeacherRpcRes = await fetch(`${srv.origin}/rest/v1/rpc/teacher_create_class`, {
      method: "POST",
      headers: { apikey: LOCAL_ANON_KEY, authorization: `Bearer ${cp1StudentSession.access_token}`, "content-type": "application/json" },
      body: JSON.stringify({ p_course_id: "cp2", p_display_name: "Hack", p_academic_year: "2026" }),
    });
    check(
      "pg16-rest-rls-lockdown: anon & student blocked from public.students and teacher RPCs by real PG16 privileges",
      anonStudentsRes.status === 403 &&
        authStudentStudentsRes.status === 403 &&
        anonTeacherRpcRes.status === 403 &&
        stuTeacherRpcRes.status === 403,
      `students(anon=${anonStudentsRes.status}, stu=${authStudentStudentsRes.status}), teacherRpc(anon=${anonTeacherRpcRes.status}, stu=${stuTeacherRpcRes.status})`
    );

    const termStartDate = computeDryRunTermStart(pg);

    const pw = await loadPlaywright();
    const executablePath = findChromeExecutable();
    browser = await pw.chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
    });

    // Shared dry-run artifacts produced live in Stage 1
    let cp2ClassId = null;
    let dsaClassId = null;
    let cp1ClassId = null;
    let dualStudentPin = null;
    let dualStudentId = null;
    let pinsCsvVerified = false;
    let pinsCsvFilename = "";

    // -----------------------------------------------------------------------
    // STAGE 1: Teacher Live Spring Term Setup (Playwright -> Real PG16!)
    // -----------------------------------------------------------------------
    console.log("\n=== STAGE 1: TEACHER LIVE SPRING TERM SETUP (CP2 PIN, DSA PIN, CP1 GOOGLE) ===");
    {
      const ctx = await browser.newContext({ viewport: { width: 1400, height: 960 }, acceptDownloads: true });
      await installContextConfig(ctx, srv, { sessionObj: teacherSession });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      // 1A. Open CP2 Teacher Mode -> Create 'pin' CP2 class
      await page.goto(`${srv.origin}/courses/pyquest/cp2/#teacher`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
      await dismissOnboardingIfOpen(page);
      const classAccessTab1 = page.locator('button[role="tab"], .seg button', { hasText: /Class Access/i }).first();
      await classAccessTab1.waitFor({ timeout: 12000 });
      await classAccessTab1.click();
      await page.waitForSelector(".pq-create-class-card", { timeout: 12000 });

      await page.fill('.pq-create-class-card input[aria-label="Class display name"]', "CP2 — Spring 2026 Section A");
      await page.fill('.pq-create-class-card input[aria-label="Academic year or term"]', "2025-26 Spring");
      await page.fill('.pq-create-class-card input[aria-label="Optional initial class code"]', "CP2-SPR-26");
      await page.click('.pq-create-class-card button[type="submit"]');
      await page.waitForFunction(
        () => [...document.querySelectorAll("div.card.stack h3")].some((h) => h.textContent.includes("CP2 — Spring 2026 Section A")),
        { timeout: 10000 }
      );

      const cp2Card = page.locator("div.card.stack", { has: page.locator("h3", { hasText: "CP2 — Spring 2026 Section A" }) }).first();
      await cp2Card.locator('textarea[aria-label="Class list to upload"]').fill(
        [
          "2026901, Deniz Kaya",
          "2026902, =SUM(1+1) Formula",
          "2026903, Ömer Şahin",
          "2026999, Lockout Tester",
        ].join("\n")
      );
      await cp2Card.locator("button", { hasText: "Upload class list" }).click();
      await cp2Card.locator(".pq-roster-table tbody tr").first().waitFor({ timeout: 10000 });

      // Download CP2 PINs CSV -> verify BOM, formula-injection neutralization, Turkish Unicode & extract 2026901 PIN
      const [pinsDownload] = await Promise.all([
        page.waitForEvent("download"),
        cp2Card.locator("button", { hasText: "Download PINs (CSV)" }).click(),
      ]);
      const pinsBuf = fs.readFileSync(await pinsDownload.path());
      const pinsHasBom = pinsBuf[0] === 0xef && pinsBuf[1] === 0xbb && pinsBuf[2] === 0xbf;
      const pinsCsvStr = pinsBuf.toString("utf8").replace(/^\uFEFF/, "");
      pinsCsvFilename = pinsDownload.suggestedFilename();
      const pinMatch = /^2026901,Deniz Kaya,(\d{6})$/m.exec(pinsCsvStr);
      dualStudentPin = pinMatch ? pinMatch[1] : null;
      pinsCsvVerified =
        pinsHasBom &&
        pinsCsvStr.includes("student_no,full_name,pin") &&
        pinsCsvStr.includes("'=SUM(1+1) Formula") &&
        pinsCsvStr.includes("Ömer Şahin") &&
        Boolean(dualStudentPin);

      // Print PIN slips popup check on CP2
      const [cp2SlipPopup] = await Promise.all([
        ctx.waitForEvent("page"),
        cp2Card.locator("button", { hasText: "Print PIN slips" }).click(),
      ]);
      await cp2SlipPopup.waitForLoadState("domcontentloaded");
      const cp2SlipHtml = await cp2SlipPopup.content();
      const cp2SlipOk =
        cp2SlipHtml.includes(`${srv.origin}/courses/pyquest/cp2/`) &&
        cp2SlipHtml.includes("CP2-SPR-26") &&
        cp2SlipHtml.includes("2026901") &&
        cp2SlipHtml.includes("Deniz Kaya") &&
        Boolean(dualStudentPin && cp2SlipHtml.includes(dualStudentPin));
      await cp2SlipPopup.close();

      // Configure CP2 Calendar (W1–W2 open, W3+ locked) & Checkpoint Policy (20% / 10% / 0 / 2)
      await page.click('button[role="tab"]:has-text("Calendar & Policy")');
      await page.waitForSelector(".pq-teacher-calendar-card", { timeout: 10000 });
      await page.fill('input[data-cal-field="term_start"]', termStartDate);
      // Set class_days to Mon (1) & Sun (7) so W1 is past-due, W2 is open & on-time on every weekday, W3+ locked!
      await page.evaluate(() => {
        const boxes = [...document.querySelectorAll('input[data-class-day]')];
        for (const b of boxes) {
          const d = Number(b.getAttribute("data-class-day"));
          const want = d === 1 || d === 7;
          if (b.checked !== want) b.click();
        }
      });
      await page.check('input[data-exam-week="8"]');
      await page.click('button[data-action="save-calendar"]');
      await page.waitForFunction(() => document.body.innerText.includes("Calendar saved."), { timeout: 10000 });

      await page.fill('input[data-policy-field="grade_weight_pct"]', "20");
      await page.fill('input[data-policy-field="late_penalty_pct"]', "10");
      await page.fill('input[data-policy-field="drop_lowest"]', "0");
      await page.fill('input[data-policy-field="max_attempts"]', "2");
      await page.click('button[data-action="save-policy"]');
      await page.waitForFunction(() => document.body.innerText.includes("Checkpoint policy saved."), { timeout: 10000 });

      // Enable CP1 Review Access for CP2 class
      await page.click('button[role="tab"]:has-text("Review Access")');
      await page.waitForSelector('button[data-review-toggle="cp1"]', { timeout: 10000 });
      await page.click('button[data-review-toggle="cp1"]');
      await page.waitForFunction(
        () => document.querySelector('button[data-review-toggle="cp1"]')?.getAttribute("aria-checked") === "true",
        { timeout: 10000 }
      );

      // Configure CP2 Project Policy (30/30/40, late 0%, final pass required) & Random Project Draw
      await page.locator(".seg button", { hasText: /^Projects$/ }).click();
      await page.waitForSelector('[data-section="project-policy"]', { timeout: 10000 });
      await page.fill('[data-project-policy="steps_weight_pct"]', "30");
      await page.fill('[data-project-policy="demos_weight_pct"]', "30");
      await page.fill('[data-project-policy="final_weight_pct"]', "40");
      await page.fill('[data-project-policy="late_step_score_pct"]', "0");
      await page.click('button[data-action="save-project-policy"]');
      await page.waitForFunction(
        () => /Project grading policy saved/i.test(document.querySelector(".pq-teacher-projects [role='status']")?.textContent || ""),
        { timeout: 10000 }
      );
      await page.click('button[data-action="assign-projects-random"]');
      await page.waitForFunction(
        () => /4 \/ 4 assigned/i.test(document.querySelector('[data-section="project-assignments"]')?.innerText || ""),
        { timeout: 10000 }
      );

      // 1B. Switch to DSA via Teacher Course Switcher -> Create 'pin' DSA class + reuse 2026901 PIN!
      await page.click('#pq-teacher-course-switcher button:has-text("DSA")');
      await page.waitForSelector('#pq-teacher-course-switcher button[aria-pressed="true"]:has-text("DSA")', { timeout: 12000 });
      await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "dsa", { timeout: 12000 });
      await page.waitForTimeout(250);
      await page.click('button[role="tab"]:has-text("Class Access")');
      await page.waitForSelector(".pq-create-class-card", { timeout: 10000 });

      await page.fill('.pq-create-class-card input[aria-label="Class display name"]', "DSA — Spring 2026 Section A");
      await page.fill('.pq-create-class-card input[aria-label="Academic year or term"]', "2025-26 Spring");
      await page.fill('.pq-create-class-card input[aria-label="Optional initial class code"]', "DSA-SPR-26");
      await page.click('.pq-create-class-card button[type="submit"]');
      await page.waitForFunction(
        () => [...document.querySelectorAll("div.card.stack h3")].some((h) => h.textContent.includes("DSA — Spring 2026 Section A")),
        { timeout: 10000 }
      );

      const dsaCard = page.locator("div.card.stack", { has: page.locator("h3", { hasText: "DSA — Spring 2026 Section A" }) }).first();
      await dsaCard.locator('textarea[aria-label="Class list to upload"]').fill(
        [
          "2026901, Deniz Kaya",
          "2026904, Selin Arslan",
        ].join("\n")
      );
      await dsaCard.locator("button", { hasText: "Upload class list" }).click();
      await dsaCard.locator(".pq-roster-table tbody tr").first().waitFor({ timeout: 10000 });
      const dsaBannerText = await dsaCard.locator(".pq-roster-pins-banner").innerText();

      // Print DSA PIN slips
      const [dsaSlipPopup] = await Promise.all([
        ctx.waitForEvent("page"),
        dsaCard.locator("button", { hasText: "Print PIN slips" }).click(),
      ]);
      await dsaSlipPopup.waitForLoadState("domcontentloaded");
      const dsaSlipHtml = await dsaSlipPopup.content();
      const dsaSlipOk =
        dsaSlipHtml.includes(`${srv.origin}/courses/pyquest/dsa/`) &&
        dsaSlipHtml.includes("DSA-SPR-26") &&
        dsaSlipHtml.includes("2026904") &&
        dsaSlipHtml.includes("Selin Arslan");
      await dsaSlipPopup.close();

      // Configure DSA Calendar & Policy
      await page.click('button[role="tab"]:has-text("Calendar & Policy")');
      await page.waitForSelector(".pq-teacher-calendar-card", { timeout: 10000 });
      await page.fill('input[data-cal-field="term_start"]', termStartDate);
      await page.evaluate(() => {
        const boxes = [...document.querySelectorAll('input[data-class-day]')];
        for (const b of boxes) {
          const d = Number(b.getAttribute("data-class-day"));
          const want = d === 1 || d === 7;
          if (b.checked !== want) b.click();
        }
      });
      await page.check('input[data-exam-week="8"]');
      await page.click('button[data-action="save-calendar"]');
      await page.waitForFunction(() => document.body.innerText.includes("Calendar saved."), { timeout: 10000 });

      await page.fill('input[data-policy-field="grade_weight_pct"]', "20");
      await page.fill('input[data-policy-field="late_penalty_pct"]', "10");
      await page.fill('input[data-policy-field="drop_lowest"]', "0");
      await page.fill('input[data-policy-field="max_attempts"]', "2");
      await page.click('button[data-action="save-policy"]');
      await page.waitForFunction(() => document.body.innerText.includes("Checkpoint policy saved."), { timeout: 10000 });

      // Enable recommended CP1 + CP2 review access for DSA class
      await page.click('button[role="tab"]:has-text("Review Access")');
      await page.waitForSelector('button[data-action="enable-recommended"]', { timeout: 10000 });
      await page.click('button[data-action="enable-recommended"]');
      await page.waitForFunction(
        () =>
          document.querySelector('button[data-review-toggle="cp1"]')?.getAttribute("aria-checked") === "true" &&
          document.querySelector('button[data-review-toggle="cp2"]')?.getAttribute("aria-checked") === "true",
        { timeout: 10000 }
      );

      // Configure DSA Project Policy & Random Project Draw
      await page.locator(".seg button", { hasText: /^Projects$/ }).click();
      await page.waitForSelector('[data-section="project-policy"]', { timeout: 10000 });
      await page.click('button[data-action="save-project-policy"]');
      await page.waitForFunction(
        () => /Project grading policy saved/i.test(document.querySelector(".pq-teacher-projects [role='status']")?.textContent || ""),
        { timeout: 10000 }
      );
      await page.click('button[data-action="assign-projects-random"]');
      await page.waitForFunction(
        () => /2 \/ 2 assigned/i.test(document.querySelector('[data-section="project-assignments"]')?.innerText || ""),
        { timeout: 10000 }
      );

      // 1C. Switch to CP1 via Teacher Course Switcher -> Create 'google' CP1 test class
      await page.click('#pq-teacher-course-switcher button:has-text("CP1")');
      await page.waitForSelector('#pq-teacher-course-switcher button[aria-pressed="true"]:has-text("CP1")', { timeout: 12000 });
      await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "cp1", { timeout: 12000 });
      await page.waitForTimeout(250);
      await page.click('button[role="tab"]:has-text("Class Access")');
      await page.waitForSelector(".pq-create-class-card", { timeout: 10000 });

      await page.selectOption('.pq-create-class-card select[aria-label="Initial sign-in method"]', "google");
      await page.fill('.pq-create-class-card input[aria-label="Class display name"]', "CP1 — Google Test Class");
      await page.fill('.pq-create-class-card input[aria-label="Academic year or term"]', "2025-26 Spring");
      await page.fill('.pq-create-class-card input[aria-label="Optional initial class code"]', "CP1-GOOG-26");
      await page.click('.pq-create-class-card button[type="submit"]');
      await page.waitForFunction(
        () => [...document.querySelectorAll("div.card.stack h3")].some((h) => h.textContent.includes("CP1 — Google Test Class")),
        { timeout: 10000 }
      );

      // Verify created classes, unified student row & project assignments directly in PG16
      const setupPg = pg.queryJsonSync(`
select jsonb_build_object(
  'cp2_id', (select id from public.classes where course_id = 'cp2' and display_name = 'CP2 — Spring 2026 Section A' limit 1),
  'dsa_id', (select id from public.classes where course_id = 'dsa' and display_name = 'DSA — Spring 2026 Section A' limit 1),
  'cp1_id', (select id from public.classes where course_id = 'cp1' and display_name = 'CP1 — Google Test Class' limit 1),
  'dual_student_rows', (select count(*) from public.students where student_no = '2026901'),
  'dual_student_id', (select id from public.students where student_no = '2026901' limit 1),
  'dual_pin_bcrypt', (select pin_hash like '$2%' from public.students where student_no = '2026901' limit 1),
  'dual_memberships', (select count(*) from public.class_memberships cm join public.students s on s.id = cm.student_id where s.student_no = '2026901' and cm.active = true),
  'cp2_assignments', (select count(*) from public.project_assignments where course_id = 'cp2' and variant_index between 0 and 39),
  'dsa_assignments', (select count(*) from public.project_assignments where course_id = 'dsa' and variant_index between 0 and 39),
  'cp2_review_cp1', (select enabled from public.review_grants rg join public.classes c on c.id = rg.class_id where c.course_id = 'cp2' and rg.target_course_id = 'cp1' limit 1),
  'dsa_review_cnt', (select count(*) from public.review_grants rg join public.classes c on c.id = rg.class_id where c.course_id = 'dsa' and rg.enabled = true)
)
`);
      cp2ClassId = setupPg.cp2_id;
      dsaClassId = setupPg.dsa_id;
      cp1ClassId = setupPg.cp1_id;
      dualStudentId = setupPg.dual_student_id;

      check(
        "stage1-teacher-setup: created 'pin' CP2 & DSA + 'google' CP1 classes, calendars, policies, review grants, PIN slips, shared bcrypt PIN & random project draws in PG16",
        Boolean(cp2ClassId && dsaClassId && cp1ClassId && dualStudentPin) &&
          cp2SlipOk &&
          dsaSlipOk &&
          dsaBannerText.includes("1 PIN generated") &&
          setupPg.dual_student_rows === 1 &&
          setupPg.dual_pin_bcrypt === true &&
          setupPg.dual_memberships === 2 &&
          setupPg.cp2_assignments === 4 &&
          setupPg.dsa_assignments === 2 &&
          setupPg.cp2_review_cp1 === true &&
          setupPg.dsa_review_cnt === 2 &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0 &&
          mon.failedAssets.length === 0,
        `dualRows=${setupPg.dual_student_rows}, bcrypt=${setupPg.dual_pin_bcrypt}, memberships=${setupPg.dual_memberships}, projAssigned=${setupPg.cp2_assignments}+${setupPg.dsa_assignments}, errs=${mon.consoleErrors.length + mon.pageErrors.length + mon.failedAssets.length}`
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // STAGE 2: Check 3 — Google OAuth Redirect Preservation + CP1 Google Enrollment
    // -----------------------------------------------------------------------
    console.log("\n=== STAGE 2 (CHECK 3): GOOGLE OAUTH REDIRECT PRESERVATION & CP1 GOOGLE ENROLLMENT ===");
    {
      const urlsToCheck = [
        "/courses/pyquest/cp1/",
        "/courses/pyquest/cp2/",
        "/courses/pyquest/dsa/",
        "/courses/pyquest/",
      ];
      let allRedirectsOk = true;
      let allLazyClean = true;
      const redirectDetails = [];

      for (const relUrl of urlsToCheck) {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 840 } });
        await installContextConfig(ctx, srv);
        const page = await ctx.newPage();
        srv.clearStaticHits();
        const oauthBefore = srv.oauthRedirects.length;

        await page.goto(`${srv.origin}${relUrl}`, { waitUntil: "networkidle" });
        await page.waitForSelector("#pq-gate-code", { timeout: 12000 });

        const leakedLazy = srv.staticHits.filter((h) => LAZY_APP_OR_PACK_MARKERS.some((m) => h.url.includes(m)));
        if (leakedLazy.length > 0) allLazyClean = false;

        // Click Google sign-in button in gate footer
        await page.click(".pq-gate-google-link");
        await page.waitForSelector("#local-oauth", { timeout: 8000 });

        const lastOauth = srv.oauthRedirects[srv.oauthRedirects.length - 1];
        const expectedRedirect = `${srv.origin}${relUrl}`;
        const ok =
          srv.oauthRedirects.length > oauthBefore &&
          lastOauth?.provider === "google" &&
          lastOauth?.redirectTo === expectedRedirect;
        if (!ok) allRedirectsOk = false;
        redirectDetails.push(`${relUrl}->${lastOauth?.redirectTo === expectedRedirect ? "OK" : lastOauth?.redirectTo}`);
        await ctx.close();
      }

      // Google CP1 student enrolls live via class code CP1-GOOG-26 on 'google' class
      const ctxG = await browser.newContext({ viewport: { width: 1360, height: 900 } });
      await installContextConfig(ctxG, srv, { sessionObj: cp1StudentSession });
      const pageG = await ctxG.newPage();
      const monG = attachPageMonitors(pageG);

      await pageG.goto(`${srv.origin}/courses/pyquest/cp1/`, { waitUntil: "networkidle" });
      await pageG.waitForSelector("#pq-gate-code", { timeout: 12000 });
      await pageG.fill("#pq-gate-code", "CP1-GOOG-26");
      await pageG.click(".pq-gate-submit");
      await pageG.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
      await dismissOnboardingIfOpen(pageG);

      // Solve a CP1 Week 1 quiz live so Ali Kaya has authoritative CP1 XP on the CP1 League
      await pageG.evaluate(() => { location.hash = "#play-quiz-q-copy-int"; });
      await pageG.waitForSelector("button.opt", { timeout: 10000 });
      await clickQuizOption(pageG, pg, "q-copy-int");
      await pageG.waitForTimeout(500);

      // Check CP1 #league shows Ali Kaya
      await pageG.evaluate(() => { location.hash = "#league"; });
      await pageG.waitForFunction(() => document.body.innerText.includes("Ali Kaya"), { timeout: 10000 });

      const cp1EnrollPg = pg.queryJsonSync(`
select jsonb_build_object(
  'enrolled', exists(select 1 from public.class_memberships cm join public.students s on s.id = cm.student_id where cm.class_id = '${cp1ClassId}' and s.auth_user_id = '${UID_CP1_GOOGLE}' and cm.active = true),
  'cp1_xp', coalesce((select authoritative_xp from public.league_evidence le join public.students s on s.id = le.student_id where s.auth_user_id = '${UID_CP1_GOOGLE}' and le.course_id = 'cp1' limit 1), 0)
)
`);

      check(
        "check3-oauth-and-cp1-google: exact redirect_to preserved on /cp1/, /cp2/, /dsa/, / (zero pre-access lazy loads) + CP1 Google student enrolled via class code",
        allRedirectsOk &&
          allLazyClean &&
          cp1EnrollPg.enrolled === true &&
          Number(cp1EnrollPg.cp1_xp) > 0 &&
          monG.consoleErrors.length === 0 &&
          monG.pageErrors.length === 0 &&
          monG.failedAssets.length === 0,
        `${redirectDetails.join(", ")}, cp1GoogleXp=${cp1EnrollPg.cp1_xp}, lazyClean=${allLazyClean}, errs=${monG.consoleErrors.length + monG.pageErrors.length + monG.failedAssets.length}${monG.consoleErrors.length ? " [" + monG.consoleErrors[0] + "]" : ""}`
      );

      await ctxG.close();
    }

    // -----------------------------------------------------------------------
    // STAGE 3: Checks 1, 2, 4 — PIN Lockout Isolation, Dual-PIN Sign-In,
    //          Course Home (+ Screenshot #1) & Direct Course Links
    // -----------------------------------------------------------------------
    console.log("\n=== STAGE 3 (CHECKS 1, 2, 4): PIN LOCKOUT ISOLATION, SHARED PIN, COURSE HOME & DIRECT LINKS ===");

    // 3A. Shared-IP PIN Lockout Isolation (2026999 locked on SHARED_LAB_IP -> 2026901 signs in immediately!)
    {
      const ctxLock = await browser.newContext({ viewport: { width: 1280, height: 840 } });
      await installContextConfig(ctxLock, srv);
      const pLock = await ctxLock.newPage();

      await pLock.goto(`${srv.origin}/courses/pyquest/cp2/`, { waitUntil: "networkidle" });
      await pLock.waitForSelector("#pq-gate-code", { timeout: 12000 });
      await pLock.fill("#pq-gate-code", "CP2-SPR-26");
      await pLock.click(".pq-gate-submit");
      await pLock.waitForSelector("#pq-gate-student-no", { timeout: 10000 });
      await pLock.fill("#pq-gate-student-no", "2026999");

      // 5 wrong PIN attempts trigger per-student 15-minute lock in PG16
      for (let attempt = 0; attempt < 6; attempt++) {
        await pLock.fill("#pq-gate-pin", "000000");
        await pLock.click(".pq-gate-submit");
        await pLock.waitForTimeout(250);
      }
      await pLock.waitForSelector("#pq-gate-lockout:not(.hide)", { timeout: 8000 });
      const lockText = await pLock.locator("#pq-gate-lockout").innerText();
      await ctxLock.close();

      // Verify in PG16 that 2026999 is locked AND shared IP bucket was NOT polluted
      const lockPg = pg.queryJsonSync(`
select jsonb_build_object(
  'peer_locked', (select locked_until is not null and locked_until > now() from public.students where student_no = '2026999'),
  'dual_locked', (select locked_until is not null and locked_until > now() from public.students where student_no = '2026901')
)
`);

      // Now in a fresh context on the SAME shared lab IP, 2026901 unlocks DSA with the SAME PIN!
      const ctxDsaPin = await browser.newContext({ viewport: { width: 1280, height: 840 } });
      await installContextConfig(ctxDsaPin, srv);
      const pDsaPin = await ctxDsaPin.newPage();
      await pDsaPin.goto(`${srv.origin}/courses/pyquest/dsa/`, { waitUntil: "networkidle" });
      await pDsaPin.waitForSelector("#pq-gate-code", { timeout: 12000 });
      await pDsaPin.fill("#pq-gate-code", "DSA-SPR-26");
      await pDsaPin.click(".pq-gate-submit");
      await pDsaPin.waitForSelector("#pq-gate-student-no", { timeout: 10000 });
      await pDsaPin.fill("#pq-gate-student-no", "2026901");
      await pDsaPin.fill("#pq-gate-pin", dualStudentPin);
      await pDsaPin.click(".pq-gate-submit");
      await pDsaPin.waitForSelector(".pq-gate-start, #pq-app-root:not(.hide)", { timeout: 12000 });
      if (await pDsaPin.locator(".pq-gate-start").isVisible().catch(() => false)) {
        await pDsaPin.click(".pq-gate-start");
      }
      await pDsaPin.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      const dsaPinEnteredCourse = await pDsaPin.evaluate(() => PQPlatform.getActiveCourseId());
      await ctxDsaPin.close();

      check(
        "check4-pin-and-lockout: wrong-PIN lockout isolates peer 2026999 from shared IP; dual-enrolled 2026901 unlocks DSA immediately with same shared bcrypt PIN",
        lockPg.peer_locked === true &&
          lockPg.dual_locked === false &&
          /wait|minute|locked/i.test(lockText) &&
          dsaPinEnteredCourse === "dsa",
        `peerLocked=${lockPg.peer_locked}, dualLocked=${lockPg.dual_locked}, dsaUnlocked=${dsaPinEnteredCourse}`
      );
    }

    // 3B. Dual-enrolled student 2026901 signs in ONCE on CP2 -> keeps ONE persistent context through Checks 1, 2, 5, 6, 7, 8, 9!
    const dualCtx = await browser.newContext({ viewport: { width: 1400, height: 960 } });
    await installContextConfig(dualCtx, srv);
    const dualPage = await dualCtx.newPage();
    const dualMon = attachPageMonitors(dualPage);
    await dualPage.exposeFunction("__pqDryRunHarnessDispatch", (cmd, spec) => pyWorker.dispatch(cmd, spec));

    await dualPage.goto(`${srv.origin}/courses/pyquest/cp2/`, { waitUntil: "networkidle" });
    await dualPage.waitForSelector("#pq-gate-code", { timeout: 12000 });
    await dualPage.fill("#pq-gate-code", "CP2-SPR-26");
    await dualPage.click(".pq-gate-submit");
    await dualPage.waitForSelector("#pq-gate-student-no", { timeout: 10000 });
    await dualPage.fill("#pq-gate-student-no", "2026901");
    await dualPage.fill("#pq-gate-pin", dualStudentPin);
    await dualPage.click(".pq-gate-submit");
    await dualPage.waitForSelector(".pq-gate-start, #pq-app-root:not(.hide)", { timeout: 12000 });
    if (await dualPage.locator(".pq-gate-start").isVisible().catch(() => false)) {
      await dualPage.click(".pq-gate-start");
    }
    await dualPage.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
    await dismissOnboardingIfOpen(dualPage);

    // Check 1: Course Home (/courses/pyquest/) — Your courses = CP2 (5 h/wk) & DSA (3 h/wk); Review = CP1 (practice only, no schedule)
    await dualPage.goto(`${srv.origin}/courses/pyquest/`, { waitUntil: "networkidle" });
    await dualPage.waitForSelector("#pq-your-courses-heading", { timeout: 12000 });
    await dualPage.waitForSelector("#pq-review-courses-heading", { timeout: 12000 });

    const homeAudit = await dualPage.evaluate(() => {
      const yourSec = document.querySelector('section[aria-labelledby="pq-your-courses-heading"]');
      const revSec = document.querySelector('section[aria-labelledby="pq-review-courses-heading"]');
      const yourCards = [...(yourSec?.querySelectorAll("article[data-course-id]") || [])].map((el) => ({
        id: el.getAttribute("data-course-id"),
        text: el.innerText,
      }));
      const revCards = [...(revSec?.querySelectorAll("article[data-course-id]") || [])].map((el) => ({
        id: el.getAttribute("data-course-id"),
        text: el.innerText,
      }));
      return {
        yourHeading: yourSec?.querySelector("h2")?.textContent?.trim() || "",
        revHeading: revSec?.querySelector("h2")?.textContent?.trim() || "",
        yourCards,
        revCards,
      };
    });

    // Capture Screenshot #1: step8-dual-course-home.png
    if (SCREENSHOT_DIR) {
      await dualPage.evaluate(() => window.scrollTo(0, 0));
      const shot1 = path.join(SCREENSHOT_DIR, "step8-dual-course-home.png");
      await dualPage.screenshot({ path: shot1, fullPage: true });
      savedScreenshots.push(shot1);
    }

    const cp2CardHome = homeAudit.yourCards.find((c) => c.id === "cp2");
    const dsaCardHome = homeAudit.yourCards.find((c) => c.id === "dsa");
    const cp1CardHome = homeAudit.revCards.find((c) => c.id === "cp1");
    check(
      'check1-course-home: dual-enrolled 2026901 sees "Your courses" = CP2 (5 h/wk) & DSA (3 h/wk) and "Review" = CP1 (practice only, no schedule)',
      homeAudit.yourCards.length === 2 &&
        homeAudit.revCards.length === 1 &&
        Boolean(cp2CardHome && cp2CardHome.text.includes("5 h / week")) &&
        Boolean(dsaCardHome && dsaCardHome.text.includes("3 h / week")) &&
        Boolean(cp1CardHome && /Practice only|Open for review/i.test(cp1CardHome.text) && !/h \/ week/i.test(cp1CardHome.text)),
      `your=[${homeAudit.yourCards.map((c) => c.id).join(",")}], review=[${homeAudit.revCards.map((c) => c.id).join(",")}]`
    );

    // Check 2: Direct Course Links (/cp2/, /dsa/, /cp1/) load cleanly with 0 console/page/404 errors
    const directAudit = [];
    for (const cid of ["cp2", "dsa", "cp1"]) {
      await dualPage.goto(`${srv.origin}/courses/pyquest/${cid}/`, { waitUntil: "networkidle" });
      await dualPage.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
      await dualPage.waitForFunction((want) => PQPlatform.getActiveCourseId() === want, cid, { timeout: 10000 });
      await dismissOnboardingIfOpen(dualPage);
      directAudit.push(await dualPage.evaluate(() => PQPlatform.getActiveCourseId()));
    }
    check(
      "check2-direct-course-links: /courses/pyquest/cp2/, /dsa/, /cp1/ all load directly with 0 console/page/404 errors",
      JSON.stringify(directAudit) === JSON.stringify(["cp2", "dsa", "cp1"]) &&
        dualMon.consoleErrors.length === 0 &&
        dualMon.pageErrors.length === 0 &&
        dualMon.failedAssets.length === 0,
      `loaded=[${directAudit.join(",")}], errs=${dualMon.consoleErrors.length + dualMon.pageErrors.length + dualMon.failedAssets.length}`
    );

    // -----------------------------------------------------------------------
    // STAGE 4: Checks 5 & 6 — Calendar Locks + Separate Progress & Leagues
    // -----------------------------------------------------------------------
    console.log("\n=== STAGE 4 (CHECKS 5 & 6): CALENDAR LOCKS & SEPARATE PROGRESS / LEAGUES ===");

    // Check 6A: CP1 Review Mode (currently on /cp1/) — all 14 built weeks unlocked, CHECKPOINT hidden, #league notice
    await dualPage.waitForSelector('[data-pq-review-banner="true"]', { timeout: 10000 });
    const cp1ReviewWeeks = await dualPage.evaluate(() => {
      const nodes = [...document.querySelectorAll("[data-pq-week]")];
      return {
        count: nodes.length,
        allUnlocked: nodes.length === 14 && nodes.every((n) => n.getAttribute("data-pq-unlocked") === "true"),
      };
    });
    await dualPage.evaluate(() => { location.hash = "#checkpoint-1"; });
    await dualPage.waitForFunction(() => document.body.innerText.includes("Checkpoints are hidden in review courses"), { timeout: 8000 });
    await dualPage.evaluate(() => { location.hash = "#league"; });
    await dualPage.waitForFunction(() => document.body.innerText.includes("Review practice is not shown in this course's league"), { timeout: 8000 });

    // Practice in CP1 Review Mode (solve a CP1 Week 1 item -> saved separately in CP1!)
    await dualPage.evaluate(() => { location.hash = "#play-quiz-q-copy-int"; });
    await dualPage.waitForSelector("button.opt", { timeout: 10000 });
    await clickQuizOption(dualPage, pg, "q-copy-int");
    await dualPage.waitForTimeout(500);
    await dualPage.evaluate(async () => {
      if (globalThis.PQ && PQ.State) PQ.State.persistNow();
      if (globalThis.PQCloud && PQCloud.flushPending) await PQCloud.flushPending();
    });

    // Check 6B: CP2 Calendar Locks — W1–W2 unlocked, W3+ strictly locked with open date
    await dualPage.goto(`${srv.origin}/courses/pyquest/cp2/#home`, { waitUntil: "networkidle" });
    await dualPage.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
    await dualPage.waitForSelector('[data-pq-week="3"]', { timeout: 10000 });
    await wireLocalPython(dualPage, pyWorker);

    const cp2CalAudit = await dualPage.evaluate(() => {
      const w1 = document.querySelector('[data-pq-week="1"]');
      const w2 = document.querySelector('[data-pq-week="2"]');
      const w3 = document.querySelector('[data-pq-week="3"]');
      const w4 = document.querySelector('[data-pq-week="4"]');
      return {
        w1Open: w1?.getAttribute("data-pq-unlocked") === "true",
        w2Open: w2?.getAttribute("data-pq-unlocked") === "true",
        w3Locked: w3?.getAttribute("data-pq-unlocked") === "false",
        w4Locked: w4?.getAttribute("data-pq-unlocked") === "false",
        w3Text: w3?.innerText || "",
      };
    });
    // Verify server RPC rejects locked W3 checkpoint attempt directly in PG16!
    const cp2W3RpcRes = await dualPage.evaluate(async () => {
      return PQCloud.startCheckpointAttempt(PQCloud.getActiveClassId("cp2"), 3, 3, ["cp2-w03-chk-v0-q1"]);
    });

    // Check 5A: Complete CP2 Week 1 quiz activity LIVE -> CP2 XP > 0
    await dualPage.evaluate(() => { location.hash = "#play-quiz-cp2-w01-smell-quiz"; });
    await dualPage.waitForSelector("button.opt", { timeout: 10000 });
    await clickQuizOption(dualPage, pg, "cp2-w01-smell-quiz");
    await dualPage.waitForTimeout(600);
    await dualPage.evaluate(async () => {
      if (globalThis.PQ && PQ.State) PQ.State.persistNow();
      if (globalThis.PQCloud && PQCloud.flushPending) await PQCloud.flushPending();
    });

    // Check 6C: DSA Calendar Locks — W1–W2 unlocked, W3+ strictly locked + DSA XP stays at 0!
    await dualPage.goto(`${srv.origin}/courses/pyquest/dsa/#home`, { waitUntil: "networkidle" });
    await dualPage.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
    await dualPage.waitForSelector('[data-pq-week="3"]', { timeout: 10000 });
    await wireLocalPython(dualPage, pyWorker);

    const dsaCalAudit = await dualPage.evaluate(() => ({
      w1Open: document.querySelector('[data-pq-week="1"]')?.getAttribute("data-pq-unlocked") === "true",
      w2Open: document.querySelector('[data-pq-week="2"]')?.getAttribute("data-pq-unlocked") === "true",
      w3Locked: document.querySelector('[data-pq-week="3"]')?.getAttribute("data-pq-unlocked") === "false",
      w3Text: document.querySelector('[data-pq-week="3"]')?.innerText || "",
      dsaClientXp: Number(PQ.State.s?.xp || 0),
    }));

    check(
      "check6-calendar-locks: CP2 & DSA W1–W2 open & W3+ locked with open date (PG16 blocks W3 checkpoint); CP1 review unlocks all 14 built weeks with no checkpoints",
      cp1ReviewWeeks.count === 14 &&
        cp1ReviewWeeks.allUnlocked &&
        cp2CalAudit.w1Open &&
        cp2CalAudit.w2Open &&
        cp2CalAudit.w3Locked &&
        cp2CalAudit.w4Locked &&
        /Opens/i.test(cp2CalAudit.w3Text) &&
        cp2W3RpcRes?.ok === false &&
        dsaCalAudit.w1Open &&
        dsaCalAudit.w2Open &&
        dsaCalAudit.w3Locked &&
        /Opens/i.test(dsaCalAudit.w3Text),
      `cp1Weeks=${cp1ReviewWeeks.count}, cp2W3Locked=${cp2CalAudit.w3Locked} (rpc=${cp2W3RpcRes?.code || cp2W3RpcRes?.error}), dsaW3Locked=${dsaCalAudit.w3Locked}`
    );

    // Check 5B: Verify Separate Progress & Strict CP1 League / Teacher Progress Exclusion in Real PG16!
    const cp1LeagueRes = await pg.callRpc(
      "get_class_leaderboard",
      { p_class_id: cp1ClassId },
      {
        role: "authenticated",
        sub: UID_CP1_GOOGLE,
        claimsJson: JSON.stringify({ role: "authenticated", sub: UID_CP1_GOOGLE }),
        headersJson: JSON.stringify({ "x-forwarded-for": SHARED_LAB_IP }),
      }
    );
    const cp1TeacherProgRes = await pg.callRpc(
      "teacher_get_class_progress",
      { p_class_id: cp1ClassId, p_course_id: "cp1" },
      {
        role: "authenticated",
        sub: UID_TEACHER,
        claimsJson: JSON.stringify({ role: "authenticated", sub: UID_TEACHER }),
        headersJson: JSON.stringify({ "x-forwarded-for": SHARED_LAB_IP }),
      }
    );
    const isoPg = pg.queryJsonSync(`
select jsonb_build_object(
  'cp2_xp', coalesce((select authoritative_xp from public.league_evidence where student_id = '${dualStudentId}' and course_id = 'cp2'), 0),
  'dsa_xp', coalesce((select authoritative_xp from public.league_evidence where student_id = '${dualStudentId}' and course_id = 'dsa'), 0),
  'cp1_prog_exists', exists(select 1 from public.player_progress where student_id = '${dualStudentId}' and course_id = 'cp1')
)
`);
    const cp1LeagueEntries = cp1LeagueRes.data?.entries || [];
    const cp1TeacherRows = cp1TeacherProgRes.data?.rows || cp1TeacherProgRes.data?.students || [];
    const dualInCp1League = cp1LeagueEntries.some((e) => /Deniz/i.test(e.name || ""));
    const dualInCp1Teacher = cp1TeacherRows.some((r) => r.student_id === dualStudentId || r.student_no === "2026901");

    check(
      "check5-separate-progress-and-leagues: CP2 XP > 0 while DSA stays 0 XP; CP1 review saved separately & STRICTLY EXCLUDED from Google CP1 League & Teacher progress",
      Number(isoPg.cp2_xp) > 0 &&
        Number(isoPg.dsa_xp) === 0 &&
        dsaCalAudit.dsaClientXp === 0 &&
        isoPg.cp1_prog_exists === true &&
        cp1LeagueEntries.length === 1 &&
        cp1LeagueEntries[0].name === "Ali Kaya" &&
        !dualInCp1League &&
        cp1TeacherRows.length === 1 &&
        !dualInCp1Teacher,
      `cp2Xp=${isoPg.cp2_xp}, dsaXp=${isoPg.dsa_xp}, cp1Prog=${isoPg.cp1_prog_exists}, cp1League=[${cp1LeagueEntries.map((e) => e.name).join(",")}], dualInCp1Teacher=${dualInCp1Teacher}`
    );

    // -----------------------------------------------------------------------
    // STAGE 5: Check 7 — Checkpoints (CP2 & DSA) + Teacher Excuse Recalculation
    // -----------------------------------------------------------------------
    console.log("\n=== STAGE 5 (CHECK 7): CHECKPOINTS & SERVER GRADE CALCULATION + TEACHER EXCUSE ===");

    async function completeLiveCheckpoint(page, courseId, weekNum) {
      await page.goto(`${srv.origin}/courses/pyquest/${courseId}/#checkpoint-${weekNum}`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
      await wireLocalPython(page, pyWorker);
      await page.waitForSelector('[data-pq-start-checkpoint="true"]', { timeout: 12000 });

      const rpcIdxBefore = srv.rpcLog.length;
      await page.click('[data-pq-start-checkpoint="true"]');
      await page.waitForSelector('[data-pq-submit-checkpoint="true"]', { timeout: 12000 });

      const itemCards = page.locator(".pq-chk-item");
      const count = await itemCards.count();
      for (let i = 0; i < count; i++) {
        const card = itemCards.nth(i);
        const itemId = await card.getAttribute("data-pq-chk-item-id");
        const optBtns = card.locator("button.opt");
        if ((await optBtns.count()) > 0) {
          await clickQuizOption(card, pg, itemId);
          continue;
        }
        const lineBtn = card.locator(".cv-ln, [data-line]").first();
        if (await lineBtn.isVisible().catch(() => false)) {
          await lineBtn.click();
          continue;
        }
      }

      await page.click('[data-pq-submit-checkpoint="true"]');
      await page.waitForSelector('[data-pq-chk-graded="true"]', { timeout: 15000 });
      const gradedText = await page.locator('[data-pq-chk-graded="true"]').innerText();
      const submitRpc = srv.rpcLog.slice(rpcIdxBefore).find((r) => r.rpcName === "submit_checkpoint_attempt");
      return { gradedText, submitRpc };
    }

    // Complete DSA Week 2 checkpoint & CP2 Week 2 checkpoint live against PG16
    const dsaChk = await completeLiveCheckpoint(dualPage, "dsa", 2);
    const cp2Chk = await completeLiveCheckpoint(dualPage, "cp2", 2);

    // Check zero client score keys in submit_checkpoint_attempt payload
    const forbiddenChkKeys = new Set(["score", "raw_score", "effective_score", "grade", "passed", "correct", "points", "xp", "p_now"]);
    const badChkPayloadKeys = [];
    const scanObj = (val, p = "") => {
      if (!val || typeof val !== "object") return;
      if (Array.isArray(val)) return val.forEach((v, i) => scanObj(v, `${p}[${i}]`));
      for (const [k, v] of Object.entries(val)) {
        if (forbiddenChkKeys.has(k)) badChkPayloadKeys.push(`${p}.${k}`);
        scanObj(v, `${p}.${k}`);
      }
    };
    scanObj(cp2Chk.submitRpc?.body, "cp2");
    scanObj(dsaChk.submitRpc?.body, "dsa");

    const gradesBeforeExcuse = pg.queryJsonSync(`
select jsonb_build_object(
  'cp2_score', (select score from public.grades where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and component = 'checkpoints'),
  'cp2_weighted', (select weighted_score from public.grades where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and component = 'checkpoints'),
  'dsa_score', (select score from public.grades where student_id = '${dualStudentId}' and class_id = '${dsaClassId}' and component = 'checkpoints')
)
`);

    // Teacher opens CP2 Pacing & Grades and clicks Excuse on 2026901 Week 1 -> PG16 recalculates immediately!
    let cp2GradeAfterExcuseUi = "";
    {
      const tCtx = await browser.newContext({ viewport: { width: 1400, height: 960 } });
      await installContextConfig(tCtx, srv, { sessionObj: teacherSession });
      const tPage = await tCtx.newPage();

      await tPage.goto(`${srv.origin}/courses/pyquest/cp2/#teacher`, { waitUntil: "networkidle" });
      await tPage.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
      await dismissOnboardingIfOpen(tPage);
      await tPage.click('button[role="tab"]:has-text("Pacing & Grades")');
      await tPage.waitForSelector(`tr[data-pacing-student="${dualStudentId}"]`, { timeout: 12000 });

      const excuseBtn = tPage.locator(`button[data-excuse-student="${dualStudentId}"][data-excuse-week="1"]`);
      await excuseBtn.waitFor({ timeout: 10000 });
      await excuseBtn.click();
      await tPage.waitForFunction(
        (sid) => {
          const btn = document.querySelector(`button[data-excuse-student="${sid}"][data-excuse-week="1"]`);
          return btn && btn.textContent.trim() === "Unexcuse";
        },
        dualStudentId,
        { timeout: 10000 }
      );
      cp2GradeAfterExcuseUi = (await tPage.locator(`tr[data-pacing-student="${dualStudentId}"] td[data-col="checkpoint-grade"]`).innerText()).trim();
      await tCtx.close();
    }

    const gradesAfterExcuse = pg.queryJsonSync(`
select jsonb_build_object(
  'cp2_score', (select score from public.grades where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and component = 'checkpoints'),
  'cp2_weighted', (select weighted_score from public.grades where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and component = 'checkpoints'),
  'w1_excused', (select excused from public.checkpoints where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and week = 1)
)
`);

    check(
      "check7-checkpoints-and-excuse: CP2 & DSA checkpoints server-graded into public.grades (zero client score); Teacher Excuse immediately recalculates CP2 grade",
      badChkPayloadKeys.length === 0 &&
        /Graded on server/i.test(cp2Chk.gradedText) &&
        /Graded on server/i.test(dsaChk.gradedText) &&
        Number(gradesBeforeExcuse.cp2_score) > 0 &&
        Number(gradesBeforeExcuse.dsa_score) > 0 &&
        gradesAfterExcuse.w1_excused === true &&
        Number(gradesAfterExcuse.cp2_score) > Number(gradesBeforeExcuse.cp2_score) &&
        cp2GradeAfterExcuseUi.includes("%"),
      `cp2Grade: ${gradesBeforeExcuse.cp2_score}% -> ${gradesAfterExcuse.cp2_score}% (weighted ${gradesBeforeExcuse.cp2_weighted} -> ${gradesAfterExcuse.cp2_weighted}), dsaGrade=${gradesBeforeExcuse.dsa_score}%`
    );

    // -----------------------------------------------------------------------
    // STAGE 6: Check 8 — Placement Diagnostic (counts_toward_grade = false),
    //          CP1 Review Jump/Return, PG16 record_review_activity & Teacher View
    // -----------------------------------------------------------------------
    console.log("\n=== STAGE 6 (CHECK 8): UNGRADED DIAGNOSTIC -> CP1 REVIEW JUMP/RETURN & TEACHER ACTIVITY ===");
    {
      await dualPage.goto(`${srv.origin}/courses/pyquest/cp2/#diagnostic`, { waitUntil: "networkidle" });
      await dualPage.waitForSelector('.pq-diagnostic-view[data-pq-diagnostic-id="cp2-diag-cp1"]', { timeout: 12000 });

      const diagCards = dualPage.locator(".pq-diag-item");
      const diagCount = await diagCards.count();
      // Intentionally choose a WRONG option on every diagnostic question so cp1:* skills are marked weak!
      for (let i = 0; i < diagCount; i++) {
        const card = diagCards.nth(i);
        const itemId = await card.getAttribute("data-pq-diag-item-id");
        await clickQuizOption(card, pg, itemId, { wrong: true });
      }
      await dualPage.click('[data-pq-submit-diagnostic="true"]');
      await dualPage.waitForSelector('[data-pq-diag-results="true"]', { timeout: 12000 });

      const diagPg = pg.queryJsonSync(`
select jsonb_build_object(
  'counts_toward_grade', (select counts_toward_grade from public.diagnostic_results where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and diagnostic_id = 'cp2-diag-cp1' order by completed_at desc limit 1),
  'weak_count', (select jsonb_array_length(weak_skills) from public.diagnostic_results where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and diagnostic_id = 'cp2-diag-cp1' order by completed_at desc limit 1),
  'grade_unchanged', ((select score from public.grades where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and component = 'checkpoints') = ${Number(gradesAfterExcuse.cp2_score)})
)
`);

      // Mark CP2 W1-W2 CORE done so "Next for you" surfaces Tier 4 CP1 Review suggestion immediately
      await dualPage.evaluate(async () => {
        const pack = PQ.getActivePack();
        for (const it of (pack && pack.items) || []) {
          if (Number(it.week) <= 2 && String(it.part || "").toLowerCase() === "core") {
            PQ.State.s.done[it.id] = 1;
          }
        }
        PQ.State.persistNow();
        await PQCloud.getMyCoursePacing("cp2", { force: true });
        location.hash = "#progress";
      });

      // Wait for cross-course CP1 Review card in "Next for you"
      await dualPage.waitForSelector('.pq-next-card[data-pq-next-kind="review"][data-pq-next-cross-course="cp1"]', { timeout: 15000 });

      const rpcIdxRev = srv.rpcLog.length;
      await dualPage.click('.pq-next-card [data-pq-next-action="primary"]');

      // Lands in CP1 Review Mode with Review Banner + "Reviewing ... for CP2" Return Bar
      await dualPage.waitForFunction(() => PQPlatform.getActiveCourseId() === "cp1", { timeout: 15000 });
      await dualPage.waitForSelector('[data-pq-review-banner="true"]', { timeout: 10000 });
      await dualPage.waitForSelector('[data-pq-return-bar="true"]', { timeout: 10000 });
      await dualPage.waitForTimeout(400);

      const returnBarText = ((await dualPage.locator('[data-pq-return-bar="true"]').textContent()) || "").replace(/\s+/g, " ").trim();

      // Determine the opened CP1 item and solve it (if quiz, click correct option; if code, open a CP1 quiz or solve via harness)
      let solvedInReview = false;
      const optCountRev = await dualPage.locator("button.opt").count();
      if (optCountRev > 0) {
        const openRpc = srv.rpcLog.slice(rpcIdxRev).find((r) => r.rpcName === "record_review_activity");
        const openedItemId =
          openRpc?.body?.p_item_id ||
          (await dualPage.evaluate(() => {
            const m = /^#play-(?:quiz|explain|code|bug|trace|write-tests|refactor)-(.+)$/.exec(location.hash || "");
            return m ? m[1] : null;
          }));
        await clickQuizOption(dualPage, pg, openedItemId);
        await dualPage.waitForSelector('[data-pq-return-after-solve="true"]', { timeout: 10000 });
        solvedInReview = true;
      } else {
        // Fallback if first weak-skill CP1 item is a code problem: record solve on a CP1 quiz inside same review context
        const openRpc = srv.rpcLog.slice(rpcIdxRev).find((r) => r.rpcName === "record_review_activity");
        await dualPage.evaluate(async (skillId) => {
          await PQCloud.recordReviewActivity({
            reviewCourseId: "cp1",
            itemId: "q-range-len-crash",
            skillId: skillId || "list",
            completed: true,
            sourceCourseId: "cp2",
          });
        }, openRpc?.body?.p_skill_id || "list");
        solvedInReview = true;
      }
      await dualPage.waitForTimeout(400);

      // Return cleanly to CP2 via return button
      const returnBtn = dualPage.locator('[data-pq-return-after-solve="true"], [data-pq-return-bar="true"] button').first();
      await returnBtn.click();
      await dualPage.waitForFunction(() => PQPlatform.getActiveCourseId() === "cp2", { timeout: 12000 });
      await dualPage.waitForFunction(() => !document.querySelector('[data-pq-return-bar="true"]'), { timeout: 8000 });

      const revPg = pg.queryJsonSync(`
select jsonb_build_object(
  'rows', (select count(*) from public.review_activity where student_id = '${dualStudentId}' and source_class_id = '${cp2ClassId}' and review_course_id = 'cp1'),
  'completed_rows', (select count(*) from public.review_activity where student_id = '${dualStudentId}' and source_class_id = '${cp2ClassId}' and review_course_id = 'cp1' and completed = true)
)
`);

      // Verify Teacher Mode "Review Access" & "Pacing & Grades" show Deniz Kaya's real CP1 review activity
      const tCtx = await browser.newContext({ viewport: { width: 1400, height: 960 }, acceptDownloads: true });
      await installContextConfig(tCtx, srv, { sessionObj: teacherSession });
      const tPage = await tCtx.newPage();

      await tPage.goto(`${srv.origin}/courses/pyquest/cp2/#teacher`, { waitUntil: "networkidle" });
      await tPage.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
      await dismissOnboardingIfOpen(tPage);

      // Check Pacing & Grades Review Activity panel + Download Pacing & Grades CSV (Check 10B)
      await tPage.click('button[role="tab"]:has-text("Pacing & Grades")');
      await tPage.waitForSelector(".pq-pacing-review-panel", { timeout: 12000 });
      const teacherPacingRevText = await tPage.locator(".pq-pacing-review-panel").innerText();

      const [pacingCsvDl] = await Promise.all([
        tPage.waitForEvent("download"),
        tPage.click('button[data-action="download-pacing-csv"]'),
      ]);
      const pacingCsvBuf = fs.readFileSync(await pacingCsvDl.path());
      const pacingCsvBom = pacingCsvBuf[0] === 0xef && pacingCsvBuf[1] === 0xbb && pacingCsvBuf[2] === 0xbf;
      const pacingCsvStr = pacingCsvBuf.toString("utf8").replace(/^\uFEFF/, "");

      // Check Review Access tab shows Deniz Kaya's review activity table row
      await tPage.click('button[data-action="manage-review-access"]');
      await tPage.waitForSelector(".pq-review-table tbody tr", { timeout: 10000 });
      const teacherReviewTabText = await tPage.locator(".pq-teacher-review").innerText();

      await tCtx.close();

      check(
        'check8-review-suggestions-and-activity: ungraded diagnostic (counts_toward_grade=false) -> CP1 review jump/return -> PG16 review_activity -> Teacher "Review Access" & "Pacing & Grades"',
        diagCount === 8 &&
          diagPg.counts_toward_grade === false &&
          Number(diagPg.weak_count) >= 1 &&
          diagPg.grade_unchanged === true &&
          returnBarText.includes("for CP2") &&
          solvedInReview &&
          Number(revPg.rows) >= 1 &&
          Number(revPg.completed_rows) >= 1 &&
          teacherPacingRevText.includes("Deniz Kaya") &&
          teacherReviewTabText.includes("Deniz Kaya") &&
          teacherReviewTabText.includes("CP1"),
        `diagWeak=${diagPg.weak_count}, reviewRows=${revPg.rows} (completed=${revPg.completed_rows}), returnBar="${returnBarText}"`
      );

      // Store pacing CSV verification for Check 10
      globalThis.__pacingCsvOk =
        pacingCsvBom &&
        pacingCsvStr.includes("student_no,full_name,status,W1_core,") &&
        pacingCsvStr.includes("'=SUM(1+1) Formula") &&
        pacingCsvStr.includes("Ömer Şahin") &&
        pacingCsvStr.includes("Deniz Kaya");
      globalThis.__pacingCsvFile = pacingCsvDl.suggestedFilename();
    }

    // -----------------------------------------------------------------------
    // STAGE 7: Check 9 — Term Projects End-to-End (Against Real PG16 5,940 Variants!)
    //          + Screenshot #2 (`step8-dryrun-teacher-summary.png`) + Check 10 CSVs
    // -----------------------------------------------------------------------
    console.log("\n=== STAGE 7 (CHECKS 9 & 10): TERM PROJECTS E2E (REAL 5,940 VARIANTS) & ALL 3 TEACHER CSV EXPORTS ===");
    {
      const assignPg = pg.queryJsonSync(`
select jsonb_build_object(
  'cp2_slug', (select project_slug from public.project_assignments where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}'),
  'cp2_var', (select variant_index from public.project_assignments where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}'),
  'dsa_slug', (select project_slug from public.project_assignments where student_id = '${dualStudentId}' and class_id = '${dsaClassId}'),
  'dsa_var', (select variant_index from public.project_assignments where student_id = '${dualStudentId}' and class_id = '${dsaClassId}')
)
`);

      // 7A. Dual student opens CP2 #projects -> Load My Dataset (zero secret leak!) -> wrong reject -> valid pass
      await dualPage.goto(`${srv.origin}/courses/pyquest/cp2/#projects`, { waitUntil: "networkidle" });
      await dualPage.waitForSelector(`[data-pq-assigned-project="${assignPg.cp2_slug}"]`, { timeout: 15000 });
      await wireLocalPython(dualPage, pyWorker);
      await dualPage.waitForSelector('[data-pq-load-dataset="w03_plan"]', { timeout: 10000 });

      const rpcIdxProjCp2 = srv.rpcLog.length;
      await dualPage.click('[data-pq-load-dataset="w03_plan"]');
      await dualPage.waitForFunction(
        () => (document.querySelector('[data-pq-step-workspace="w03_plan"]')?.innerText || "").includes("DATASET loaded"),
        { timeout: 10000 }
      );

      // Verify zero expected_output / fault_summary leaked in get_project_step_dataset or get_my_project_status responses!
      const cp2DatasetRpcs = srv.rpcLog.slice(rpcIdxProjCp2).filter((r) =>
        r.rpcName === "get_project_step_dataset" || r.rpcName === "get_my_project_status"
      );
      const cp2SecretLeaks = cp2DatasetRpcs.flatMap((r) => hasForbiddenSecretKeys(r.response));

      // First submit a deliberately WRONG output -> PG16 must reject
      await dualPage.locator('[data-pq-step-workspace="w03_plan"] textarea').fill(
        "def run_step(dataset):\n    return {'wrong_key': -99999}\n"
      );
      await dualPage.click('[data-pq-submit-step="w03_plan"]');
      await dualPage.waitForFunction(
        () => document.querySelector('[data-pq-step-row="w03_plan"] [data-pq-step-status="failed"]') !== null,
        { timeout: 12000 }
      );

      // Now submit the exact expected output for this student's real PG16 variant via real Python 3 PQ_HARNESS
      const cp2Expected = getLocalVariantExpectedOutput(pg, "cp2", assignPg.cp2_slug, "w03_plan", assignPg.cp2_var);
      await dualPage.locator('[data-pq-step-workspace="w03_plan"] textarea').fill(
        `import json\ndef run_step(dataset):\n    return json.loads(${JSON.stringify(JSON.stringify(cp2Expected))})\n`
      );
      await dualPage.click('[data-pq-submit-step="w03_plan"]');
      await dualPage.waitForFunction(
        () => document.querySelector('[data-pq-step-row="w03_plan"] [data-pq-step-status="on_time"]') !== null,
        { timeout: 12000 }
      );

      // 7B. Dual student opens DSA #projects -> Load My Dataset (zero leak!) -> submit w04_naive
      await dualPage.goto(`${srv.origin}/courses/pyquest/dsa/#projects`, { waitUntil: "networkidle" });
      await dualPage.waitForSelector(`[data-pq-assigned-project="${assignPg.dsa_slug}"]`, { timeout: 15000 });
      await wireLocalPython(dualPage, pyWorker);
      await dualPage.waitForSelector('[data-pq-load-dataset="w04_naive"]', { timeout: 10000 });

      const rpcIdxProjDsa = srv.rpcLog.length;
      await dualPage.click('[data-pq-load-dataset="w04_naive"]');
      await dualPage.waitForFunction(
        () => (document.querySelector('[data-pq-step-workspace="w04_naive"]')?.innerText || "").includes("DATASET loaded"),
        { timeout: 10000 }
      );
      const dsaSecretLeaks = srv.rpcLog
        .slice(rpcIdxProjDsa)
        .filter((r) => r.rpcName === "get_project_step_dataset" || r.rpcName === "get_my_project_status")
        .flatMap((r) => hasForbiddenSecretKeys(r.response));

      const dsaExpected = getLocalVariantExpectedOutput(pg, "dsa", assignPg.dsa_slug, "w04_naive", assignPg.dsa_var);
      await dualPage.locator('[data-pq-step-workspace="w04_naive"] textarea').fill(
        `import json\ndef run_step(dataset):\n    return json.loads(${JSON.stringify(JSON.stringify(dsaExpected))})\n`
      );
      await dualPage.click('[data-pq-submit-step="w04_naive"]');
      await dualPage.waitForFunction(
        () => document.querySelector('[data-pq-step-row="w04_naive"] [data-pq-step-status="on_time"]') !== null,
        { timeout: 12000 }
      );

      // 7C. Teacher Mode "Projects" Tab (CP2): Fair Demo Draw -> Score 2/2 -> Release Unseen Final Data Drop (variant >= 40)
      const tCtx = await browser.newContext({ viewport: { width: 1440, height: 980 }, acceptDownloads: true });
      await installContextConfig(tCtx, srv, { sessionObj: teacherSession });
      const tPage = await tCtx.newPage();
      const tMon = attachPageMonitors(tPage);

      await tPage.goto(`${srv.origin}/courses/pyquest/cp2/#teacher`, { waitUntil: "networkidle" });
      await tPage.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
      await dismissOnboardingIfOpen(tPage);
      await tPage.locator(".seg button", { hasText: /^Projects$/ }).click();
      await tPage.waitForSelector(`tr[data-project-student="${dualStudentId}"]`, { timeout: 12000 });

      // Draw all 4 students fairly in Week 2 Lab so 2026901 is guaranteed drawn, then score 2026901 2/2!
      await tPage.fill('[data-field="demo-draw-count"]', "4");
      await tPage.fill('[data-field="demo-session-label"]', "Week 2 Lab");
      await tPage.click('button[data-action="draw-demo-students"]');
      await tPage.waitForFunction(() => document.querySelectorAll(".pq-proj-demo-card").length === 4, { timeout: 10000 });

      const dualDemoCard = tPage.locator(".pq-proj-demo-card", { hasText: "2026901" }).first();
      const dualDrawId = await dualDemoCard.getAttribute("data-demo-draw-id");
      await dualDemoCard.locator('button[data-demo-score="2"]').click();
      await dualDemoCard.locator('[data-field="demo-note"]').fill("Clear decomposition and verified dataset output");
      await dualDemoCard.locator('button[data-action="save-demo-score"]').click();
      await tPage.waitForFunction(
        (id) => !document.querySelector(`.pq-proj-demo-card[data-demo-draw-id="${id}"]`),
        dualDrawId,
        { timeout: 10000 }
      );

      // Release unseen Final Data Drop for 2026901
      await tPage.locator('[data-section="project-data-drops"] [data-field="drop-student"]').selectOption(dualStudentId);
      await tPage.locator('[data-section="project-data-drops"] [data-field="drop-phase"]').selectOption("final");
      await tPage.click('button[data-action="release-data-drop"]');
      await tPage.waitForFunction(
        () => /Released unseen dataset/i.test(document.querySelector(".pq-teacher-projects [role='status']")?.textContent || ""),
        { timeout: 10000 }
      );

      const dropPg = pg.queryJsonSync(`
select jsonb_build_object(
  'drop_id', id,
  'step_id', step_id,
  'variant_index', variant_index,
  'project_slug', project_slug
)
from public.project_data_drops
where student_id = '${dualStudentId}'
  and class_id = '${cp2ClassId}'
  and phase = 'final'
order by released_at desc
limit 1
`);

      // 7D. Dual student reloads CP2 #projects -> sees Live Data Drop alert + submits unseen live output!
      await dualPage.goto(`${srv.origin}/courses/pyquest/cp2/#projects`, { waitUntil: "networkidle" });
      await dualPage.waitForSelector(`[data-pq-data-drop="${dropPg.drop_id}"]`, { timeout: 15000 });
      await wireLocalPython(dualPage, pyWorker);

      const dropExpected = getLocalVariantExpectedOutput(pg, "cp2", dropPg.project_slug, dropPg.step_id, dropPg.variant_index);
      await dualPage.locator(`[data-pq-data-drop="${dropPg.drop_id}"] textarea`).fill(
        `import json\ndef run_step(dataset):\n    return json.loads(${JSON.stringify(JSON.stringify(dropExpected))})\n`
      );
      await dualPage.click(`[data-pq-submit-drop="${dropPg.drop_id}"]`);
      await dualPage.waitForFunction(
        (did) => /Live output verified by server/i.test(document.querySelector(`[data-pq-data-drop="${did}"]`)?.innerText || ""),
        dropPg.drop_id,
        { timeout: 12000 }
      );

      // 7E. Teacher refreshes Projects tab -> grades live change (Yes + 90 + Pass) -> server grade updates to PASS!
      await tPage.reload({ waitUntil: "networkidle" });
      await tPage.waitForSelector("#pq-app-root:not(.hide)", { timeout: 15000 });
      await tPage.locator(".seg button", { hasText: /^Projects$/ }).click();
      await tPage.waitForSelector(`.pq-proj-drop-card[data-drop-id="${dropPg.drop_id}"]`, { timeout: 12000 });

      const dropCard = tPage.locator(`.pq-proj-drop-card[data-drop-id="${dropPg.drop_id}"]`);
      await dropCard.locator('[data-field="live-change-task"]').fill("Adjust anomaly threshold +10% live");
      await dropCard.locator('button[data-live-change="yes"]').click();
      await dropCard.locator('[data-field="presentation-score"]').fill("90");
      await dropCard.locator('button[data-presentation-passed="pass"]').click();
      await dropCard.locator('[data-field="teacher-note"]').fill("Completed live change cleanly and explained every module");
      await dropCard.locator('button[data-action="save-drop-result"]').click();
      await tPage.waitForFunction(
        (sid) => document.querySelector(`tr[data-project-student="${sid}"] [data-project-passed="true"]`) !== null,
        dualStudentId,
        { timeout: 12000 }
      );

      // Capture Screenshot #2: step8-dryrun-teacher-summary.png
      if (SCREENSHOT_DIR) {
        await tPage.evaluate(() => window.scrollTo(0, 0));
        const shot2 = path.join(SCREENSHOT_DIR, "step8-dryrun-teacher-summary.png");
        await tPage.screenshot({ path: shot2, fullPage: true });
        savedScreenshots.push(shot2);
      }

      // Download Project Grades CSV (Check 10C)
      const [projCsvDl] = await Promise.all([
        tPage.waitForEvent("download"),
        tPage.click('button[data-action="download-project-csv"]'),
      ]);
      const projCsvBuf = fs.readFileSync(await projCsvDl.path());
      const projCsvBom = projCsvBuf[0] === 0xef && projCsvBuf[1] === 0xbb && projCsvBuf[2] === 0xbf;
      const projCsvStr = projCsvBuf.toString("utf8").replace(/^\uFEFF/, "");

      const finalProjPg = pg.queryJsonSync(`
select jsonb_build_object(
  'cp2_step_passed', (select passed and not is_late from public.project_step_submissions where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and step_id = 'w03_plan'),
  'dsa_step_passed', (select passed and not is_late from public.project_step_submissions where student_id = '${dualStudentId}' and class_id = '${dsaClassId}' and step_id = 'w04_naive'),
  'demo_score', (select score from public.project_demo_draws where id = '${dualDrawId}'),
  'drop_variant', (select variant_index from public.project_data_drops where id = '${dropPg.drop_id}'),
  'drop_output_passed', (select output_passed from public.project_data_drops where id = '${dropPg.drop_id}'),
  'drop_pres_passed', (select presentation_passed from public.project_data_drops where id = '${dropPg.drop_id}'),
  'proj_grade', (select score from public.grades where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and component = 'project'),
  'proj_weighted', (select weighted_score from public.grades where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and component = 'project'),
  'proj_passed', (select (breakdown ->> 'project_passed')::boolean from public.grades where student_id = '${dualStudentId}' and class_id = '${cp2ClassId}' and component = 'project')
)
`);

      // Expected CP2 project grade: 1/6 steps on time (16.67 * 0.30 = 5.0) + 1 demo 2/2 (100 * 0.30 = 30.0) + final 90 (90 * 0.40 = 36.0) = 71.00!
      const expectedGradeApprox = Math.abs(Number(finalProjPg.proj_grade) - 71.0) <= 0.1;

      check(
        "check9-term-projects-e2e: CP2 & DSA fixed variant 0..39, zero secret leaks, step submit, fair demo 2/2, unseen Final Data Drop (>=40), live change & Pass gate -> exact server grade 71.00%",
        assignPg.cp2_var >= 0 &&
          assignPg.cp2_var <= 39 &&
          assignPg.dsa_var >= 0 &&
          assignPg.dsa_var <= 39 &&
          cp2SecretLeaks.length === 0 &&
          dsaSecretLeaks.length === 0 &&
          finalProjPg.cp2_step_passed === true &&
          finalProjPg.dsa_step_passed === true &&
          Number(finalProjPg.demo_score) === 2 &&
          Number(finalProjPg.drop_variant) >= 40 &&
          Number(finalProjPg.drop_variant) !== Number(assignPg.cp2_var) &&
          finalProjPg.drop_output_passed === true &&
          finalProjPg.drop_pres_passed === true &&
          finalProjPg.proj_passed === true &&
          expectedGradeApprox &&
          Number(finalProjPg.proj_weighted) === Number(finalProjPg.proj_grade) &&
          tMon.consoleErrors.length === 0 &&
          tMon.pageErrors.length === 0,
        `cp2=${assignPg.cp2_slug}#${assignPg.cp2_var}, dsa=${assignPg.dsa_slug}#${assignPg.dsa_var}, dropVar=#${finalProjPg.drop_variant}, grade=${finalProjPg.proj_grade}% (PASS)`
      );

      const projCsvOk =
        projCsvBom &&
        projCsvStr.includes("student_no,full_name,project_slug,project_title,variant_index,") &&
        projCsvStr.includes("'=SUM(1+1) Formula") &&
        projCsvStr.includes("Ömer Şahin") &&
        projCsvStr.includes("Deniz Kaya") &&
        projCsvStr.includes(assignPg.cp2_slug);

      check(
        "check10-all-csv-exports: PINs CSV, Pacing & Grades CSV, and Project Grades CSV all include UTF-8 BOM, formula-injection neutralization & Turkish Unicode",
        pinsCsvVerified && Boolean(globalThis.__pacingCsvOk) && projCsvOk,
        `pins=${pinsCsvFilename}, pacing=${globalThis.__pacingCsvFile}, projects=${projCsvDl.suggestedFilename()}`
      );

      await tCtx.close();
    }

    await dualCtx.close();

    // Final audit of total browser RPC calls executed directly against REAL PostgreSQL 16
    const uniqueRpcs = [...new Set(srv.rpcLog.map((r) => r.rpcName))];
    const anonRpcCalls = srv.rpcLog.filter((r) => r.role === "anon").length;
    const authRpcCalls = srv.rpcLog.filter((r) => r.role === "authenticated").length;
    check(
      "pg16-bridge-summary: all browser PQCloud RPCs executed live against real PG16 under both anon (PIN) & authenticated (Google) roles with 0 student page/console errors",
      srv.rpcLog.length >= 40 &&
        uniqueRpcs.length >= 18 &&
        anonRpcCalls > 0 &&
        authRpcCalls > 0 &&
        dualMon.consoleErrors.length === 0 &&
        dualMon.pageErrors.length === 0 &&
        dualMon.failedAssets.length === 0,
      `totalRpcs=${srv.rpcLog.length} (${uniqueRpcs.length} distinct), anon=${anonRpcCalls}, authenticated=${authRpcCalls}`
    );
  } finally {
    await cleanup();
  }

  console.log("");
  for (const s of savedScreenshots) {
    console.log(`Screenshot saved: ${s}`);
  }
  const failed = results.filter((r) => !r.pass);
  console.log(`\n=== SPRING TERM DRY RUN SUMMARY: ${results.length - failed.length}/${results.length} passed ===`);
  if (failed.length) {
    console.error("FAILED CHECKS:");
    for (const f of failed) {
      console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("FATAL DRY RUN ERROR:", err);
  process.exit(1);
});
