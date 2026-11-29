#!/usr/bin/env node
/**
 * PyQuest Security, Zero-Leakage, Git-Hygiene & SQL Integrity Scanner
 *
 * Runs completely offline (Node 20+ built-ins only) against:
 *   /Users/arf/Documents/GitHub/courses/fall/cp1/pyquest/
 *
 * Exits 0 on 100% pass, non-zero on any failure.
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const PYQUEST_DIR = path.join(REPO_ROOT, "fall/cp1/pyquest");
const PRIVATE_SQL = path.join(PYQUEST_DIR, ".private/supabase-complete-migration.sql");
const PUBLIC_SQL = path.join(PYQUEST_DIR, "supabase-security.sql");

const results = [];
function check(name, pass, detail = "") {
  results.push({ name, pass: !!pass, detail });
  const icon = pass ? "PASS" : "FAIL";
  console.log(`[${icon}] ${name}${detail ? " — " + detail : ""}`);
}

function read(rel) {
  return fs.readFileSync(path.join(PYQUEST_DIR, rel), "utf8");
}

function listPublicFiles(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".private" || ent.name === ".DS_Store") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...listPublicFiles(full));
    else out.push(full);
  }
  return out;
}

// ---------------------------------------------------------------------------
// 1. Git hygiene: .private/ and *.private.sql must be gitignored & untracked
// ---------------------------------------------------------------------------
{
  const gitignorePath = path.join(REPO_ROOT, "fall/cp1/.gitignore");
  const gi = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, "utf8") : "";
  check(
    "git: fall/cp1/.gitignore ignores pyquest/.private/ and *.private.sql",
    gi.includes("pyquest/.private/") && gi.includes("*.private.sql"),
    gi.trim().replace(/\n/g, " | ")
  );

  let trackedPrivate = "";
  try {
    trackedPrivate = execFileSync("git", ["-C", REPO_ROOT, "ls-files", "fall/cp1/pyquest/.private", "*private.sql"], {
      encoding: "utf8",
    }).trim();
  } catch (e) {
    trackedPrivate = "ERROR: " + e.message;
  }
  check("git: zero private seed files tracked by git", trackedPrivate === "", trackedPrivate || "clean");

  let ignoredCheck = false;
  if (fs.existsSync(PRIVATE_SQL)) {
    try {
      const out = execFileSync("git", ["-C", REPO_ROOT, "check-ignore", PRIVATE_SQL], { encoding: "utf8" }).trim();
      ignoredCheck = out.length > 0;
    } catch {
      ignoredCheck = false;
    }
    check("git: .private/supabase-complete-migration.sql exists and is gitignored", ignoredCheck);
  } else {
    check("git: .private/supabase-complete-migration.sql exists and is gitignored", false, "file missing");
  }

  // Ensure test directory is NOT inside fall/cp1/pyquest
  check(
    "layout: test suite lives outside fall/cp1/pyquest/",
    !__dirname.startsWith(PYQUEST_DIR),
    path.relative(REPO_ROOT, __dirname)
  );
}

// ---------------------------------------------------------------------------
// 2. Syntax check all public JS files
// ---------------------------------------------------------------------------
{
  const jsFiles = listPublicFiles(PYQUEST_DIR).filter((f) => f.endsWith(".js"));
  for (const f of jsFiles) {
    let ok = true;
    let err = "";
    try {
      execFileSync(process.execPath, ["--check", f], { stdio: "pipe" });
    } catch (e) {
      ok = false;
      err = (e.stderr || e.message).toString().trim().slice(0, 200);
    }
    check(`syntax: ${path.relative(PYQUEST_DIR, f)}`, ok, err);
  }
}

// ---------------------------------------------------------------------------
// 3. Repository-wide public answer / solution / secret leakage scan
// ---------------------------------------------------------------------------
{
  const publicFiles = listPublicFiles(PYQUEST_DIR);
  const contentFiles = publicFiles.filter((f) => /\.(html|js|css|sql|json)$/i.test(f));

  // Forbidden data keys / answer fields in public frontend content files
  const indexAndExp = ["index.html", "curriculum-expansion.js"].filter((f) =>
    fs.existsSync(path.join(PYQUEST_DIR, f))
  );

  // Strip comments/strings carefully? No — even comments in public files must NOT leak solutions!
  const forbiddenDataPatterns = [
    { label: "bugLines array in frontend", re: /\bbugLines\s*:\s*\[/g },
    { label: "solution template literal (solution: py`)", re: /\bsolution\s*:\s*py`/g },
    { label: "solution string literal (solution: \"...\")", re: /\bsolution\s*:\s*["'`][^"'`]{3,}/g },
    { label: "correctIndex/answerIndex in frontend", re: /\b(?:correctIndex|answerIndex)\s*:\s*\d/g },
    { label: "Escape Room expect answer in frontend", re: /\bexpect\s*:\s*["'][^"']+["']/g },
    { label: "Escape Room clue char in frontend", re: /\bclue\s*:\s*["'][0-9A-Za-z]+["']/g },
    { label: "Parsons decoys index array in frontend", re: /\bdecoys\s*:\s*\[\s*\d/g },
    { label: "Parsons ordered lines array (lines: [...]) with answer key", re: /\border\s*:\s*\[\s*\d/g },
    { label: "Hidden test expected value in frontend", re: /\bhidden\s*:\s*true[^}]{0,200}\b(?:exp|expected)\s*:/g },
    { label: "Quiz why explanation disclosing answer in bank/missions", re: /\bwhy\s*:\s*["'][^"']{15,}["']/g },
    { label: "Bug Hunt Receipt Printer fix string", re: /print\s*\(\s*["']Total:\s*["']\s*\+\s*str\s*\(\s*total\s*\)/g },
    { label: "Personal/teacher email address", re: /[a-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|sabanciuniv|edu)\.[a-z.]{2,}/gi },
  ];

  for (const rel of indexAndExp) {
    const src = read(rel);
    for (const pat of forbiddenDataPatterns) {
      const matches = [...src.matchAll(pat.re)];
      // Allow legitimate UI/runtime variable references only if none exist; report exact line numbers
      const lines = matches.map((m) => src.slice(0, m.index).split("\n").length);
      check(
        `no-leak (${rel}): ${pat.label}`,
        matches.length === 0,
        matches.length ? `found ${matches.length}x at line(s) ${lines.slice(0, 8).join(", ")}` : "0 matches"
      );
    }
  }

  // Check ALL public files (including learning-coach.js, teacher-mode.js, cloud-sync.js, supabase-security.sql)
  const globalSecretPatterns = [
    { label: "No real teacher/personal emails", re: /[a-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|edu|ac)\.[a-z.]{2,}/gi },
    { label: "No Supabase service_role JWT or secret key", re: /\b(?:service_role|sb_secret_|eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{30,})/g },
    { label: "No hardcoded b-concat-number fix", re: /print\s*\(\s*["']Total:\s*["']\s*\+\s*str\s*\(\s*total\s*\)/g },
    { label: "No hardcoded Escape Room final password '1491625'", re: /1491625/g },
    { label: "No client-side role spoofing via localStorage/URL", re: /(?:localStorage|sessionStorage|searchParams)[^;\n]{0,80}(?:teacher|isTeacher|role\s*===?\s*['"]teacher)/gi },
  ];

  for (const full of contentFiles) {
    const rel = path.relative(PYQUEST_DIR, full);
    const src = fs.readFileSync(full, "utf8");
    for (const pat of globalSecretPatterns) {
      // privacy.html intentionally lists the course instructor's public OAuth privacy-policy contact link
      if (rel === "privacy.html" && pat.label === "No real teacher/personal emails") continue;
      const matches = [...src.matchAll(pat.re)];
      const lines = matches.map((m) => src.slice(0, m.index).split("\n").length);
      check(
        `global-scan (${rel}): ${pat.label}`,
        matches.length === 0,
        matches.length ? `found ${matches.length}x at line(s) ${lines.slice(0, 5).join(", ")}` : "clean"
      );
    }
  }

  // Check that public supabase-security.sql has ZERO seeded solutions / item IDs
  const pubSql = fs.readFileSync(PUBLIC_SQL, "utf8");
  const sqlLeakMatches = pubSql.match(/insert\s+into\s+public\.(?:teacher_answer_keys|grader_cases)/gi) || [];
  check(
    "public-sql: contains zero answer/grader INSERT seed statements",
    sqlLeakMatches.length === 0,
    `${sqlLeakMatches.length} matches`
  );

  // Check Learning Coach does not contain the previously-leaking notebook quiz snippet `x = 5\nx + 2`
  const coachSrc = read("learning-coach.js");
  check(
    "learning-coach: no leaked notebook quiz snippet (x = 5 / x + 2)",
    !/x\s*=\s*5[\s\\n]+x\s*\+\s*2/.test(coachSrc)
  );
  // Check Learning Coach defines at least 20 topics
  const topicKeys = coachSrc.match(/^\s{4}[a-z_]+:\s*\{\s*\n\s{6}title:/gm) || [];
  check("learning-coach: >= 20 CP1 topic micro-lessons", topicKeys.length >= 20, `${topicKeys.length} topics`);
}

// ---------------------------------------------------------------------------
// 4. Hardening checks on cloud-sync.js, teacher-mode.js, learning-coach.js
// ---------------------------------------------------------------------------
{
  const cloudSrc = read("cloud-sync.js");
  check("cloud-sync: freezes PQCloud API", /Object\.freeze\(api\)/.test(cloudSrc));
  check(
    "cloud-sync: defines non-writable globalThis.PQCloud",
    /Object\.defineProperty\(globalThis,\s*["']PQCloud["']/.test(cloudSrc) &&
      /writable:\s*false/.test(cloudSrc) &&
      /configurable:\s*false/.test(cloudSrc)
  );
  check("cloud-sync: blocks teacher writes in pushCloud/scheduleSync", /isTeacher\(\)/.test(cloudSrc));
  check("cloud-sync: scrubs user localStorage keys on sign-out", /clearUserLocal\(/.test(cloudSrc));

  const teacherSrc = read("teacher-mode.js");
  check("teacher-mode: freezes PQTeacher", /Object\.freeze\(\{[\s\S]*isTeacher/.test(teacherSrc));
  check(
    "teacher-mode: checks PQCloud.isTeacher() (never localStorage/URL)",
    /cloud\.isTeacher\(\)\s*===\s*true/.test(teacherSrc) && !/localStorage|URLSearchParams/.test(teacherSrc)
  );
  check(
    "teacher-mode: defines non-writable globalThis.PQTeacher",
    /Object\.defineProperty\(globalThis,\s*["']PQTeacher["']/.test(teacherSrc)
  );

  const coachSrc = read("learning-coach.js");
  check(
    "learning-coach: defines non-writable globalThis.PQCoach",
    /Object\.defineProperty\(globalThis,\s*["']PQCoach["']/.test(coachSrc)
  );
}

// ---------------------------------------------------------------------------
// 5. GitHub Pages relative path check (no broken root-relative asset URLs)
// ---------------------------------------------------------------------------
{
  const html = read("index.html");
  // Ignore protocol-relative // and external https://; check href="/..." or src="/..."
  const rootRelRefs = [...html.matchAll(/\b(?:src|href)\s*=\s*["'](\/[^/"'][^"']*)["']/gi)].map((m) => m[1]);
  check(
    "paths: index.html has zero root-relative src/href paths (GitHub Pages safe)",
    rootRelRefs.length === 0,
    rootRelRefs.length ? rootRelRefs.join(", ") : "all relative or external"
  );
  check(
    "paths: index.html includes inline or relative favicon to avoid /favicon.ico 404",
    /<link[^>]+rel=["'][^"']*icon[^"']*["']/i.test(html)
  );
}

// ---------------------------------------------------------------------------
// 6. SQL Security, Syntax, Idempotency & RLS Audit (supabase-security.sql)
// ---------------------------------------------------------------------------
{
  const sql = fs.readFileSync(PUBLIC_SQL, "utf8");

  // Dollar-quoting balance & no broken single-$ delimiters
  const badSingleDollar = sql.match(/(?:^|\s)(?:as|do)\s+\$(?!\$)|\n\s*\$;/gi) || [];
  const ddCount = (sql.match(/\$\$/g) || []).length;
  check(
    "sql: balanced $$ dollar quotes and zero single-$ delimiters",
    badSingleDollar.length === 0 && ddCount > 0 && ddCount % 2 === 0,
    `$$ count=${ddCount}, bad single-$=${badSingleDollar.length}`
  );

  // Transaction wrapper
  check("sql: atomic begin; ... commit; transaction", /\bbegin;/i.test(sql) && /\bcommit;/i.test(sql));

  // Idempotent tables
  const requiredTables = [
    "public.user_roles",
    "public.player_progress",
    "public.teacher_answer_keys",
    "public.grader_cases",
    "public.quiz_attempts",
  ];
  for (const tbl of requiredTables) {
    const escaped = tbl.replace(".", "\\.");
    check(
      `sql: idempotent create table if not exists ${tbl}`,
      new RegExp(`create\\s+table\\s+if\\s+not\\s+exists\\s+${escaped}\\b`, "i").test(sql)
    );
    check(
      `sql: RLS enabled on ${tbl}`,
      new RegExp(`alter\\s+table\\s+${escaped}\\s+enable\\s+row\\s+level\\s+security`, "i").test(sql)
    );
    check(
      `sql: revoke all from public, anon, authenticated on ${tbl}`,
      new RegExp(`revoke\\s+all\\s+on\\s+table\\s+${escaped}\\s+from\\s+public,\\s*anon,\\s*authenticated`, "i").test(sql)
    );
  }

  // grader_cases & teacher_answer_keys must have NO student/anon read policies
  const graderBlock = sql.slice(
    sql.indexOf("create table if not exists public.grader_cases"),
    sql.indexOf("create table if not exists public.quiz_attempts")
  );
  check(
    "sql: grader_cases policies strictly require private.is_teacher() (no using (true))",
    !/using\s*\(\s*true\s*\)/i.test(graderBlock) && /using\s*\(\s*\(\s*select\s+private\.is_teacher\(\)\s*\)\s*\)/i.test(graderBlock)
  );

  // player_progress must block teacher INSERT/UPDATE
  const progressBlock = sql.slice(
    sql.indexOf("create table if not exists public.player_progress"),
    sql.indexOf("create or replace function public.hook_limit_pyquest_users")
  );
  check(
    "sql: player_progress blocks teacher inserts/updates via RLS",
    /not\s+\(\s*select\s+private\.is_teacher\(\)\s*\)/i.test(progressBlock)
  );

  // Every SECURITY DEFINER function must have `set search_path = ''`
  const secDefBlocks = [...sql.matchAll(/create\s+or\s+replace\s+function\s+([\w.]+)\s*\([^)]*\)([\s\S]*?)as\s+\$\$/gi)];
  let allSecDefSafe = secDefBlocks.length > 0;
  const unsafeFns = [];
  for (const m of secDefBlocks) {
    const fnName = m[1];
    const hdr = m[2];
    if (/security\s+definer/i.test(hdr) && !/set\s+search_path\s*=\s*''/i.test(hdr)) {
      allSecDefSafe = false;
      unsafeFns.push(fnName);
    }
  }
  check(
    "sql: every SECURITY DEFINER function sets search_path = ''",
    allSecDefSafe,
    unsafeFns.length ? `missing on: ${unsafeFns.join(", ")}` : `${secDefBlocks.length} functions checked`
  );

  // Required RPCs exist & are granted to authenticated only (NOT anon)
  const requiredRpcs = [
    "public.get_activity_test_harness",
    "public.grade_code_submission",
    "public.grade_quiz_answer",
    "public.grade_bug_line",
    "public.grade_bugbot_input",
    "public.get_vault_status",
  ];
  for (const rpc of requiredRpcs) {
    const esc = rpc.replace(".", "\\.");
    const exists = new RegExp(`create\\s+or\\s+replace\\s+function\\s+${esc}\\b`, "i").test(sql);
    const revoked = new RegExp(`revoke\\s+all\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+from\\s+public,\\s*anon,\\s*authenticated`, "i").test(sql);
    const grantedAuth = new RegExp(`grant\\s+execute\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+to\\s+authenticated`, "i").test(sql);
    const grantedAnon = new RegExp(`grant\\s+execute\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+to\\s+anon`, "i").test(sql);
    check(
      `sql: RPC ${rpc} exists, revokes public/anon, grants authenticated only`,
      exists && revoked && grantedAuth && !grantedAnon
    );
  }

  // Verify BEFORE UPDATE updated_at triggers
  for (const t of ["player_progress", "teacher_answer_keys", "grader_cases", "quiz_attempts"]) {
    check(
      `sql: BEFORE UPDATE updated_at trigger on public.${t}`,
      new RegExp(`before\\s+update\\s+on\\s+public\\.${t}`, "i").test(sql)
    );
  }

  // Verify private migration SQL (if present) has balanced $$ and expected row counts
  if (fs.existsSync(PRIVATE_SQL)) {
    const priv = fs.readFileSync(PRIVATE_SQL, "utf8");
    const privBad = priv.match(/(?:^|\s)(?:as|do)\s+\$(?!\$)|\n\s*\$;/gi) || [];
    const privDd = (priv.match(/\$\$/g) || []).length;
    const akInserts = (priv.match(/insert\s+into\s+public\.teacher_answer_keys/gi) || []).length;
    const gcInserts = (priv.match(/insert\s+into\s+public\.grader_cases/gi) || []).length;
    check(
      "private-sql: balanced $$ delimiters and non-empty answer vault + grader seeds",
      privBad.length === 0 && privDd % 2 === 0 && akInserts >= 1 && gcInserts >= 1,
      `$$=${privDd}, ak_inserts=${akInserts}, gc_inserts=${gcInserts}`
    );
  }
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
const failed = results.filter((r) => !r.pass);
console.log(`\n=== SECURITY & SQL SCAN SUMMARY: ${results.length - failed.length}/${results.length} passed ===`);
if (failed.length) {
  console.error("FAILED CHECKS:");
  for (const f of failed) {
    console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
  }
  process.exit(1);
}
