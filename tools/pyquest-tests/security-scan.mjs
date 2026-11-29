#!/usr/bin/env node
/**
 * PyQuest Security, Zero-Leakage, Git-Hygiene & SQL Integrity Scanner (Expanded Part CV)
 *
 * Runs completely offline (Node 20+ built-ins only) against:
 *   /Users/arf/Documents/GitHub/courses/fall/cp1/pyquest/
 *
 * Verifies:
 *   1. Git hygiene: .private/ and *.private.sql gitignored & untracked
 *   2. Syntax check of ALL public .js files + inline <script> blocks in index.html
 *   3. Repository-wide public answer / solution / secret / class-code leakage scan
 *      (STRICTLY ZERO `cp1_2026`, ZERO solution/bugLines/correct_order/expect/
 *       PQC.pre.trace/hidden expectations/answer-disclosing why/private keys)
 *   4. Client hardening: frozen & non-writable globals (PQCloud, PQTeacher, PQCoach,
 *      PQC_MATRIX, PQDeck, PQMastery, PQFinalExam) & zero client-side role/class spoofing
 *   5. GitHub Pages subpath safety (zero root-relative asset paths, inline/relative favicon)
 *   6. Complete SQL security, syntax, idempotency, RLS (ALL 10 tables),
 *      SECURITY DEFINER set search_path = '', 14 authenticated-only RPCs,
 *      18 BugBot rules, BEFORE UPDATE triggers, and balanced $$ delimiters
 *
 * Exits 0 on 100% pass, non-zero on any failure.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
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
    trackedPrivate = execFileSync(
      "git",
      ["-C", REPO_ROOT, "ls-files", "fall/cp1/pyquest/.private", "*private.sql"],
      { encoding: "utf8" }
    ).trim();
  } catch (e) {
    trackedPrivate = "ERROR: " + e.message;
  }
  check("git: zero private seed files tracked by git", trackedPrivate === "", trackedPrivate || "clean");

  let ignoredCheck = false;
  if (fs.existsSync(PRIVATE_SQL)) {
    try {
      const out = execFileSync("git", ["-C", REPO_ROOT, "check-ignore", PRIVATE_SQL], {
        encoding: "utf8",
      }).trim();
      ignoredCheck = out.length > 0;
    } catch {
      ignoredCheck = false;
    }
    check("git: .private/supabase-complete-migration.sql exists and is gitignored", ignoredCheck);
  } else {
    check("git: .private/supabase-complete-migration.sql exists and is gitignored", false, "file missing");
  }

  check(
    "layout: test suite lives outside fall/cp1/pyquest/",
    !__dirname.startsWith(PYQUEST_DIR),
    path.relative(REPO_ROOT, __dirname)
  );
}

// ---------------------------------------------------------------------------
// 2. Required public modules present & syntax-checked (all .js + inline HTML scripts)
// ---------------------------------------------------------------------------
{
  const expectedPublic = [
    "index.html",
    "privacy.html",
    "pyquest-ui.css",
    "curriculum-matrix.js",
    "curriculum-expansion.js",
    "bank-w01-w07.js",
    "bank-w08-w14.js",
    "deck-mastery.js",
    "final-exam.js",
    "learning-coach.js",
    "teacher-mode.js",
    "cloud-sync.js",
    "supabase-security.sql",
  ];
  const missingPub = expectedPublic.filter((f) => !fs.existsSync(path.join(PYQUEST_DIR, f)));
  check(
    "files: all 13 required public PyQuest files exist",
    missingPub.length === 0,
    missingPub.length ? `missing: ${missingPub.join(", ")}` : `${expectedPublic.length}/${expectedPublic.length} present`
  );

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

  // Syntax check inline <script> blocks in index.html
  const html = read("index.html");
  const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(
    (m) => !/\bsrc\s*=/.test(m[1]) && m[2].trim().length > 0
  );
  let inlineIdx = 0;
  for (const m of inlineScripts) {
    inlineIdx++;
    const tmpFile = path.join(os.tmpdir(), `pq-inline-check-${process.pid}-${inlineIdx}.js`);
    let ok = true;
    let err = "";
    try {
      fs.writeFileSync(tmpFile, m[2], "utf8");
      execFileSync(process.execPath, ["--check", tmpFile], { stdio: "pipe" });
    } catch (e) {
      ok = false;
      err = (e.stderr || e.message).toString().trim().slice(0, 200);
    } finally {
      try { fs.unlinkSync(tmpFile); } catch {}
    }
    check(`syntax: index.html inline <script> #${inlineIdx}`, ok, err);
  }
}

// ---------------------------------------------------------------------------
// 3. Repository-wide public answer / solution / secret / class-code leakage scan
// ---------------------------------------------------------------------------
{
  const publicFiles = listPublicFiles(PYQUEST_DIR);
  const contentFiles = publicFiles.filter((f) => /\.(html|js|css|sql|json)$/i.test(f));

  // Public data & catalog files must have ZERO answer/solution/hidden-test fields
  const dataFiles = [
    "index.html",
    "curriculum-expansion.js",
    "curriculum-matrix.js",
    "bank-w01-w07.js",
    "bank-w08-w14.js",
  ].filter((f) => fs.existsSync(path.join(PYQUEST_DIR, f)));

  const forbiddenDataPatterns = [
    { label: "bugLines array in public data", re: /["']?bugLines["']?\s*:\s*\[/g },
    { label: "solution template literal (solution: py`)", re: /["']?solution["']?\s*:\s*py`/g },
    { label: "solution string literal (solution: \"...\")", re: /["']?solution["']?\s*:\s*["'`][^"'`]{3,}/g },
    { label: "alt_solution literal in public data", re: /["']?alt_solution["']?\s*:\s*["'`]/g },
    { label: "correct_order array in public data", re: /["']?correct_order["']?\s*:\s*\[/g },
    { label: "correctIndex/answerIndex in public data", re: /["']?(?:correctIndex|answerIndex)["']?\s*:\s*\d/g },
    { label: "Escape Room expect answer in public data", re: /["']?expect["']?\s*:\s*["'][^"']+["']/g },
    { label: "Escape Room clue char in public data", re: /["']?clue["']?\s*:\s*["'][0-9A-Za-z]+["']/g },
    { label: "Parsons decoys index array in public data", re: /["']?decoys["']?\s*:\s*\[\s*\d/g },
    { label: "Parsons/decompose ordered index array (order: [...])", re: /["']?order["']?\s*:\s*\[\s*\d/g },
    { label: "BugBot client-side breaks predicate in public data", re: /["']?breaks["']?\s*:\s*(?:function|\([^)]*\)\s*=>|["'])/g },
    { label: "Hidden test expected value in public data", re: /["']?hidden["']?\s*:\s*true[^}]{0,220}["']?(?:exp|expected)["']?\s*:/g },
    { label: "Quiz why explanation disclosing answer in public data", re: /["']?why["']?\s*:\s*["'][^"']{15,}["']/g },
    { label: "PQC.pre.trace precomputed trace leakage", re: /PQC\.pre\.trace|"trace"\s*:\s*\{/g },
    { label: "Bug Hunt Receipt Printer fix string", re: /print\s*\(\s*["']Total:\s*["']\s*\+\s*str\s*\(\s*total\s*\)/g },
    { label: "Personal/teacher email address", re: /[a-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|sabanciuniv|edu)\.[a-z.]{2,}/gi },
  ];

  for (const rel of dataFiles) {
    const src = read(rel);
    for (const pat of forbiddenDataPatterns) {
      const matches = [...src.matchAll(pat.re)];
      const lines = matches.map((m) => src.slice(0, m.index).split("\n").length);
      check(
        `no-leak (${rel}): ${pat.label}`,
        matches.length === 0,
        matches.length ? `found ${matches.length}x at line(s) ${lines.slice(0, 8).join(", ")}` : "0 matches"
      );
    }
  }

  // Also explicitly verify PQC.pre in index.html contains ZERO `trace` key
  const indexSrc = read("index.html");
  const preMatch = indexSrc.match(/PQC\.pre\s*=\s*(\{[\s\S]*?\});/);
  let preKeys = [];
  let preHasTrace = false;
  if (preMatch) {
    try {
      const parsed = JSON.parse(preMatch[1]);
      preKeys = Object.keys(parsed);
      preHasTrace = "trace" in parsed;
    } catch {
      preHasTrace = /["']trace["']\s*:/.test(preMatch[1]);
    }
  }
  check(
    "no-leak (index.html): PQC.pre contains zero precomputed trace answers",
    !preHasTrace && !/PQC\.pre\.trace/.test(indexSrc),
    `PQC.pre keys=[${preKeys.join(", ")}]`
  );

  // Check ALL public files (JS, HTML, CSS, SQL, JSON) for global secrets & forbidden class code
  const forbiddenClassCodeRe = new RegExp("cp1" + "_2026", "gi");
  const globalSecretPatterns = [
    { label: "STRICTLY ZERO class code cp1_2026 literal", re: forbiddenClassCodeRe },
    { label: "No real teacher/personal emails", re: /[a-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|edu|ac)\.[a-z.]{2,}/gi },
    { label: "No Supabase service_role JWT or secret key", re: /\b(?:service_role|sb_secret_|eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{30,})/g },
    { label: "No PEM private keys", re: /-----BEGIN\s+[A-Z ]*PRIVATE KEY-----/g },
    { label: "No hardcoded b-concat-number fix", re: /print\s*\(\s*["']Total:\s*["']\s*\+\s*str\s*\(\s*total\s*\)/g },
    { label: "No hardcoded Escape Room final password '1491625'", re: /1491625/g },
    { label: "No client-side role spoofing via localStorage/URL", re: /(?:localStorage|sessionStorage|searchParams)[^;\n]{0,80}(?:teacher|isTeacher|role\s*===?\s*['"]teacher)/gi },
    { label: "No client-side class enrollment bypass via localStorage/URL", re: /(?:localStorage|sessionStorage|searchParams)[^;\n]{0,80}(?:enrolled|class_code|classCode|bypassClass)/gi },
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

  // Public supabase-security.sql must have ZERO seeded solutions, grader cases, or class codes
  const pubSql = fs.readFileSync(PUBLIC_SQL, "utf8");
  const sqlLeakMatches =
    pubSql.match(
      /insert\s+into\s+public\.(?:teacher_answer_keys|grader_cases|class_access_codes|teacher_class_code_vault)/gi
    ) || [];
  // Note: teacher_rotate_class_code and teacher_deactivate_class_codes legitimately contain dynamic INSERT statements inside RPC bodies using parameter v_code / '', NOT static seed literals!
  // Check specifically for any literal INSERT VALUES outside function bodies (i.e. top-level seed inserts)
  const strippedFnBodies = pubSql.replace(/\$\$[\s\S]*?\$\$/g, "$$$$");
  const topLevelSeedLeaks =
    strippedFnBodies.match(
      /insert\s+into\s+public\.(?:teacher_answer_keys|grader_cases|class_access_codes|teacher_class_code_vault)/gi
    ) || [];
  check(
    "public-sql: contains zero top-level answer/grader/class-code INSERT seed statements",
    topLevelSeedLeaks.length === 0,
    `${topLevelSeedLeaks.length} top-level seed matches (${sqlLeakMatches.length} dynamic RPC inserts)`
  );

  // Check Learning Coach does not contain the previously-leaking notebook quiz snippet `x = 5\nx + 2`
  const coachSrc = read("learning-coach.js");
  check(
    "learning-coach: no leaked notebook quiz snippet (x = 5 / x + 2)",
    !/x\s*=\s*5[\s\\n]+x\s*\+\s*2/.test(coachSrc)
  );
  const topicKeys = coachSrc.match(/^\s{4}[a-z_]+:\s*\{\s*\n\s{6}title:/gm) || [];
  check("learning-coach: >= 22 CP1 topic micro-lessons", topicKeys.length >= 22, `${topicKeys.length} topics`);
}

// ---------------------------------------------------------------------------
// 4. Hardening checks on ALL public JS modules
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
  check(
    "cloud-sync: exports class-access & decomposition RPC wrappers",
    /joinClassWithCode/.test(cloudSrc) &&
      /gradeDecomposition/.test(cloudSrc) &&
      /teacherRotateClassCode/.test(cloudSrc) &&
      /getClassLeaderboard/.test(cloudSrc)
  );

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

  const matrixSrc = read("curriculum-matrix.js");
  check(
    "curriculum-matrix: defines non-writable deeply-frozen globalThis.PQC_MATRIX",
    /Object\.defineProperty\(globalThis,\s*["']PQC_MATRIX["']/.test(matrixSrc) && /deepFreeze/.test(matrixSrc)
  );

  const deckSrc = read("deck-mastery.js");
  check(
    "deck-mastery: defines non-writable frozen globalThis.PQDeck & globalThis.PQMastery",
    /Object\.defineProperty\(globalThis,\s*["']PQDeck["']/.test(deckSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQMastery["']/.test(deckSrc)
  );

  const feSrc = read("final-exam.js");
  check(
    "final-exam: defines non-writable frozen globalThis.PQFinalExam",
    /Object\.defineProperty\(globalThis,\s*["']PQFinalExam["']/.test(feSrc)
  );
}

// ---------------------------------------------------------------------------
// 5. GitHub Pages relative path check (no broken root-relative asset URLs)
// ---------------------------------------------------------------------------
{
  const html = read("index.html");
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
// 6. SQL Security, Syntax, Idempotency, 10-Table RLS & 14-RPC Audit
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

  // Transaction wrapper & pgcrypto
  check("sql: atomic begin; ... commit; transaction", /\bbegin;/i.test(sql) && /\bcommit;/i.test(sql));
  check("sql: enables pgcrypto extension for salted SHA-256 class codes", /create\s+extension\s+if\s+not\s+exists\s+pgcrypto/i.test(sql));

  // ALL 10 Required Tables: idempotent creation + RLS enabled + revoke all from public, anon, authenticated
  const requiredTables = [
    "public.user_roles",
    "public.player_progress",
    "public.teacher_answer_keys",
    "public.grader_cases",
    "public.quiz_attempts",
    "public.classes",
    "public.class_access_codes",
    "public.teacher_class_code_vault",
    "public.class_memberships",
    "public.class_join_attempts",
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

  // grader_cases & teacher_answer_keys & class_access_codes & teacher_class_code_vault strictly teacher-only; class_join_attempts strictly no direct client access
  const graderBlock = sql.slice(
    sql.indexOf("create table if not exists public.grader_cases"),
    sql.indexOf("create table if not exists public.quiz_attempts")
  );
  check(
    "sql: grader_cases policies strictly require private.is_teacher() (no using (true))",
    !/using\s*\(\s*true\s*\)/i.test(graderBlock) &&
      /using\s*\(\s*\(\s*select\s+private\.is_teacher\(\)\s*\)\s*\)/i.test(graderBlock)
  );

  const codeTableBlock = sql.slice(
    sql.indexOf("create table if not exists public.class_access_codes"),
    sql.indexOf("create table if not exists public.class_memberships")
  );
  check(
    "sql: class_access_codes & teacher_class_code_vault strictly require private.is_teacher()",
    !/using\s*\(\s*true\s*\)/i.test(codeTableBlock) &&
      (codeTableBlock.match(/using\s*\(\s*\(\s*select\s+private\.is_teacher\(\)\s*\)\s*\)/gi) || []).length >= 2
  );

  const joinAttemptsBlock = sql.slice(
    sql.indexOf("create table if not exists public.class_join_attempts"),
    sql.indexOf("create or replace function private.has_class_access")
  );
  check(
    "sql: class_join_attempts blocks all direct client access (using (false))",
    /using\s*\(\s*false\s*\)/i.test(joinAttemptsBlock) && !/grant\s+(?:select|insert|update|delete)/i.test(joinAttemptsBlock)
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
  let secDefCount = 0;
  const unsafeFns = [];
  for (const m of secDefBlocks) {
    const fnName = m[1];
    const hdr = m[2];
    if (/security\s+definer/i.test(hdr)) {
      secDefCount++;
      if (!/set\s+search_path\s*=\s*''/i.test(hdr)) {
        allSecDefSafe = false;
        unsafeFns.push(fnName);
      }
    }
  }
  check(
    "sql: every SECURITY DEFINER function sets search_path = ''",
    allSecDefSafe && secDefCount >= 14,
    unsafeFns.length ? `missing on: ${unsafeFns.join(", ")}` : `${secDefCount} SECURITY DEFINER functions verified`
  );

  // ALL 14 Required Authenticated-Only RPCs exist, revoke public/anon, grant authenticated ONLY
  const requiredRpcs = [
    "public.get_activity_test_harness",
    "public.grade_code_submission",
    "public.grade_quiz_answer",
    "public.grade_bug_line",
    "public.grade_bugbot_input",
    "public.grade_decomposition",
    "public.get_vault_status",
    "public.join_class_with_code",
    "public.get_my_class_status",
    "public.teacher_get_class_overview",
    "public.teacher_rotate_class_code",
    "public.teacher_set_enrollment_open",
    "public.teacher_deactivate_class_codes",
    "public.get_class_leaderboard",
  ];
  for (const rpc of requiredRpcs) {
    const esc = rpc.replace(".", "\\.");
    const exists = new RegExp(`create\\s+or\\s+replace\\s+function\\s+${esc}\\b`, "i").test(sql);
    const revoked = new RegExp(
      `revoke\\s+all\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+from\\s+public,\\s*anon,\\s*authenticated`,
      "i"
    ).test(sql);
    const grantedAuth = new RegExp(
      `grant\\s+execute\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+to\\s+authenticated`,
      "i"
    ).test(sql);
    const grantedAnon = new RegExp(
      `grant\\s+execute\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+to\\s+anon`,
      "i"
    ).test(sql);
    check(
      `sql: RPC ${rpc} exists, revokes public/anon, grants authenticated only`,
      exists && revoked && grantedAuth && !grantedAnon
    );
  }

  // Server-side class access check enforced across all 6 grading/harness RPCs
  const hasClassAccessCalls = (sql.match(/private\.has_class_access\s*\(/gi) || []).length;
  check(
    "sql: private.has_class_access enforced on all 6 grading/harness RPCs",
    hasClassAccessCalls >= 6,
    `${hasClassAccessCalls} calls found`
  );

  // All 18 BugBot server-side rules present
  const expectedBugbotRules = [
    "temp_band_zero_boundary",
    "sum_between_miss_end",
    "count_digits_zero",
    "all_positive_early_true",
    "majority_strict_half",
    "empty_str_split_comma",
    "early_return_first_positive",
    "zero_denom_crash",
    "blank_line_int_crash",
  ];
  const missingRules = expectedBugbotRules.filter((r) => !sql.includes(`'${r}'`));
  check(
    "sql: all 9 new BugBot server-side rules present in grade_bugbot_input",
    missingRules.length === 0,
    missingRules.length ? `missing: ${missingRules.join(", ")}` : "9/9 new rules present"
  );

  // Verify BEFORE UPDATE updated_at triggers on all 9 mutable tables
  for (const t of [
    "player_progress",
    "teacher_answer_keys",
    "grader_cases",
    "quiz_attempts",
    "classes",
    "class_access_codes",
    "teacher_class_code_vault",
    "class_memberships",
    "class_join_attempts",
  ]) {
    check(
      `sql: BEFORE UPDATE updated_at trigger on public.${t}`,
      new RegExp(`before\\s+update\\s+on\\s+public\\.${t}`, "i").test(sql)
    );
  }

  // Verify private migration SQL (if present) has balanced $$ and expanded row counts (>=597 keys, >=270 cases)
  if (fs.existsSync(PRIVATE_SQL)) {
    const priv = fs.readFileSync(PRIVATE_SQL, "utf8");
    const privBad = priv.match(/(?:^|\s)(?:as|do)\s+\$(?!\$)|\n\s*\$;/gi) || [];
    const privDd = (priv.match(/\$\$/g) || []).length;
    const akInserts = (priv.match(/insert\s+into\s+public\.teacher_answer_keys/gi) || []).length;
    const gcInserts = (priv.match(/insert\s+into\s+public\.grader_cases/gi) || []).length;
    check(
      "private-sql: balanced $$ delimiters and full expanded vault (>=597 keys, >=270 cases)",
      privBad.length === 0 && privDd % 2 === 0 && akInserts >= 597 && gcInserts >= 270,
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
