#!/usr/bin/env node
/**
 * PyQuest Security, Zero-Leakage, Minimal-Shell, Git-Hygiene & SQL Integrity Scanner (Expanded Part CV)
 *
 * Runs completely offline (Node 20+ built-ins only) against:
 *   /Users/arf/Documents/GitHub/courses/fall/cp1/pyquest/
 *
 * Verifies:
 *   1. Git hygiene: .private/ and *.private.sql gitignored & untracked
 *   2. All 15 public files present & syntax-checked (all .js files incl. onboarding-help.js + inline <script> blocks)
 *   3. Minimal Public Entrance Shell (`index.html`): ZERO eager curriculum/app/help <script src> tags,
 *      ZERO PQC/PQ_HARNESS/Pyodide inline payloads, onboarding-help.js loaded dynamically after class access
 *   4. Repository-wide public answer / solution / secret / class-code leakage scan
 *      (STRICTLY ZERO `cp1_2026` across ALL 15 public files, ZERO solution/bugLines/
 *       correct_order/expect/PQC.pre.trace/hidden expectations/answer-disclosing why/private keys,
 *       ZERO third-party QR tracking URLs in teacher-mode.js / onboarding-help.js)
 *   5. Client hardening: frozen & non-writable globals (PQCloud, PQTeacher, PQCoach,
 *      PQC_MATRIX, PQDeck, PQMastery, PQFinalExam, PQHelp), guest-grant & anti-duplication APIs
 *   6. GitHub Pages subpath safety (zero root-relative asset paths, inline/relative favicon)
 *   7. Complete SQL security, syntax, idempotency, 12-table RLS (incl. class_guest_grants &
 *      class_code_rate_limits, ALL 12 locked against anon), dual-bucket rate-limit helpers,
 *      SECURITY DEFINER set search_path = '', exact 8 anon+auth & 10 auth-only RPC permissions,
 *      9 new BugBot rules, BEFORE UPDATE triggers, and balanced $$ delimiters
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
// 2. Required public modules (all 15) present & syntax-checked
// ---------------------------------------------------------------------------
{
  const expectedPublic = [
    "index.html",
    "privacy.html",
    "pyquest-ui.css",
    "pyquest-core.js",
    "curriculum-matrix.js",
    "curriculum-expansion.js",
    "bank-w01-w07.js",
    "bank-w08-w14.js",
    "deck-mastery.js",
    "final-exam.js",
    "learning-coach.js",
    "teacher-mode.js",
    "cloud-sync.js",
    "onboarding-help.js",
    "supabase-security.sql",
  ];
  const missingPub = expectedPublic.filter((f) => !fs.existsSync(path.join(PYQUEST_DIR, f)));
  check(
    "files: all 15 required public PyQuest files exist (incl. onboarding-help.js)",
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
// 3. Minimal Public Entrance Shell Verification (`index.html`)
// ---------------------------------------------------------------------------
{
  const html = read("index.html");
  const staticScriptSrcs = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
  const forbiddenEagerScripts = [
    "pyquest-core.js",
    "bank-w01-w07.js",
    "bank-w08-w14.js",
    "curriculum-matrix.js",
    "curriculum-expansion.js",
    "learning-coach.js",
    "teacher-mode.js",
    "deck-mastery.js",
    "final-exam.js",
    "onboarding-help.js",
  ];

  const eagerlyLoaded = forbiddenEagerScripts.filter((name) =>
    staticScriptSrcs.some((src) => src.includes(name))
  );
  check(
    "minimal-shell: index.html does NOT eagerly load any of the 10 app/curriculum/help scripts in static <script src>",
    eagerlyLoaded.length === 0,
    eagerlyLoaded.length ? `eagerly loaded: ${eagerlyLoaded.join(", ")}` : `static scripts=[${staticScriptSrcs.join(", ")}]`
  );

  check(
    "minimal-shell: index.html loads ./onboarding-help.js dynamically inside APP_SCRIPTS only after class access",
    /APP_SCRIPTS\s*=\s*\[[\s\S]*?["']\.\/onboarding-help\.js["'][\s\S]*?\]/.test(html) &&
      !staticScriptSrcs.some((s) => s.includes("onboarding-help.js"))
  );

  const onlyAllowedStatic =
    staticScriptSrcs.length === 2 &&
    staticScriptSrcs.some((s) => s.includes("@supabase/supabase-js@2")) &&
    staticScriptSrcs.some((s) => s === "./cloud-sync.js");
  check(
    "minimal-shell: index.html static <script src> tags load ONLY supabase-js@2 and ./cloud-sync.js",
    onlyAllowedStatic,
    staticScriptSrcs.join(", ")
  );

  check(
    "minimal-shell: index.html contains ZERO inline PQC catalog, PQ_HARNESS, or Pyodide payloads",
    !/\bPQC\.(?:bank|worlds|bugs|pre)\b/.test(html) &&
      !/\bPQ_HARNESS\b/.test(html) &&
      !/pyodide/i.test(html),
    "clean entrance shell"
  );

  check(
    "minimal-shell: index.html mounts #pq-gate-root & hidden #pq-app-root and subscribes to PQCloud.onAccessChange",
    /id=["']pq-gate-root["']/.test(html) &&
      /id=["']pq-app-root["'][^>]*class=["'][^"']*hide/.test(html) &&
      /PQCloud\.onAccessChange/.test(html)
  );
}

// ---------------------------------------------------------------------------
// 4. Repository-wide public answer / solution / secret / class-code leakage scan
// ---------------------------------------------------------------------------
{
  const publicFiles = listPublicFiles(PYQUEST_DIR);
  const contentFiles = publicFiles.filter((f) => /\.(html|js|css|sql|json)$/i.test(f));

  // Public data, catalog & help files must have ZERO answer/solution/hidden-test fields
  const dataFiles = [
    "index.html",
    "pyquest-core.js",
    "curriculum-expansion.js",
    "curriculum-matrix.js",
    "bank-w01-w07.js",
    "bank-w08-w14.js",
    "onboarding-help.js",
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

  // Explicitly verify PQC.pre in pyquest-core.js contains ZERO `trace` key
  const coreSrc = read("pyquest-core.js");
  const preMatch = coreSrc.match(/PQC\.pre\s*=\s*(\{[\s\S]*?\});/);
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
    "no-leak (pyquest-core.js): PQC.pre contains zero precomputed trace answers",
    !preHasTrace && !/PQC\.pre\.trace/.test(coreSrc),
    `PQC.pre keys=[${preKeys.join(", ")}]`
  );

  // Check ALL 15 public files (JS, HTML, CSS, SQL, JSON) for global secrets, forbidden class code & prohibited surveillance/anti-cheat patterns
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
    { label: "No accusatory 'CHEATER' auto-label", re: /\bCHEATER\b|["']cheater["']/gi },
    { label: "No AI-authorship detector or probability score", re: /\b(?:ai_detect|aiDetect|gptzero|aiProbability|ai_probability|plagiarismScore|authorshipScore)\b/gi },
    { label: "No copy/paste/cut preventDefault() restriction", re: /addEventListener\s*\(\s*["'](?:copy|paste|cut)["'][\s\S]{0,160}preventDefault|on(?:copy|paste|cut)\s*=[\s\S]{0,100}preventDefault/gi },
    { label: "No canvas/WebGL/audio/hardware fingerprinting", re: /\b(?:WEBGL_debug_renderer_info|OfflineAudioContext|navigator\.hardwareConcurrency|navigator\.deviceMemory|fingerprintjs)\b/gi },
    { label: "No webcam/mic/eye-tracking proctoring", re: /\b(?:getUserMedia|navigator\.mediaDevices|webgazer|eyeTrack|proctorMode)\b/gi },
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

  // Student-facing files must NOT render user-visible "legacy XP" labels
  const studentFacingFiles = [
    "index.html",
    "onboarding-help.js",
    "final-exam.js",
    "pyquest-core.js",
  ];
  const allowedInternalLegacyStrings = new Set([
    "legacy_backfill",
    "legacy_xp_offset",
    "legacyXpOffset",
  ]);
  for (const rel of studentFacingFiles) {
    const src = read(rel);
    const legacyXpMatches = [...src.matchAll(/\blegacy\s+xp\b|\+\s*legacy\b|legacy\s+offset/gi)];
    const legacyStringLiterals = [...src.matchAll(/(["'`])([^"'`\n]*\blegacy\b[^"'`\n]*)\1/gi)].filter(
      (m) => !allowedInternalLegacyStrings.has(m[2].trim())
    );
    const badLines = [...legacyXpMatches, ...legacyStringLiterals].map(
      (m) => src.slice(0, m.index).split("\n").length
    );
    check(
      `student-ui (${rel}): ZERO user-visible "legacy XP" labels`,
      legacyXpMatches.length === 0 && legacyStringLiterals.length === 0,
      badLines.length ? `found at line(s) ${badLines.slice(0, 8).join(", ")}` : "clean"
    );
  }

  // Public supabase-security.sql must have ZERO top-level seeded solutions, grader cases, or class codes
  const pubSql = fs.readFileSync(PUBLIC_SQL, "utf8");
  const sqlLeakMatches =
    pubSql.match(
      /insert\s+into\s+public\.(?:teacher_answer_keys|grader_cases|class_access_codes|teacher_class_code_vault)/gi
    ) || [];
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
// 5. Hardening checks on ALL public JS modules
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
  check(
    "cloud-sync: scrubs all personal cloud, guest & onboarding localStorage/sessionStorage keys on sign-out",
    /scrubAllPersonalAndGuestStorage\(/.test(cloudSrc) &&
      /GUEST_GRANT_KEY/.test(cloudSrc) &&
      /GUEST_STATE_KEY/.test(cloudSrc) &&
      /OAUTH_RETURN_KEY/.test(cloudSrc) &&
      /ONBOARDING_KEY/.test(cloudSrc)
  );
  check(
    "cloud-sync: mergeGuestIntoCloud preserves settings.onboarded and settings.helpSeen",
    /mergeGuestIntoCloud/.test(cloudSrc) &&
      /onboarded:\s*Boolean/.test(cloudSrc) &&
      /helpSeen/.test(cloudSrc)
  );
  check(
    "cloud-sync: exports class-code-first guest-grant, anti-duplication, authoritative reward & teacher RPC wrappers",
    /enterClassWithCode/.test(cloudSrc) &&
      /verifyGuestGrant/.test(cloudSrc) &&
      /claimGuestGrant/.test(cloudSrc) &&
      /teacherRevokeGuestGrants/.test(cloudSrc) &&
      /mergeGuestIntoCloud/.test(cloudSrc) &&
      /onAccessChange/.test(cloudSrc) &&
      /hasAppAccess/.test(cloudSrc) &&
      /gradeDecomposition/.test(cloudSrc) &&
      /teacherRotateClassCode/.test(cloudSrc) &&
      /getClassLeaderboard/.test(cloudSrc) &&
      /claimActivityReward/.test(cloudSrc) &&
      /syncGuestRewardClaims/.test(cloudSrc) &&
      /teacherGetLeagueAnalytics/.test(cloudSrc) &&
      /flushPendingClaims/.test(cloudSrc) &&
      /startChallengeAttempt/.test(cloudSrc) &&
      /teacherRecomputeClassLeague/.test(cloudSrc)
  );
  check(
    "cloud-sync: ZERO direct player_progress.upsert (uses authoritative save_player_progress RPC)",
    !/from\(\s*["']player_progress["']\s*\)[\s\S]{0,160}\.upsert\s*\(/.test(cloudSrc) &&
      /rpc\(\s*["']save_player_progress["']/.test(cloudSrc) &&
      /pyquest-guest-claims-v1/.test(cloudSrc) &&
      /pyquest-pending-claims-v1/.test(cloudSrc)
  );

  const teacherSrc = read("teacher-mode.js");
  const thirdPartyQrRe = /chart\.googleapis\.com|api\.qrserver\.com|quickchart\.io|goqr\.me|qr-code-generator|qrcode\.tec-it|qrickit|bit\.ly|tinyurl\.com|chart\?cht=qr/gi;
  const teacherCodeLeakRe = new RegExp("cp1" + "_2026", "gi");
  check("teacher-mode: freezes PQTeacher", /Object\.freeze\(\{[\s\S]*isTeacher/.test(teacherSrc));
  check(
    "teacher-mode: checks PQCloud.isTeacher() (never localStorage/URL)",
    /cloud\.isTeacher\(\)\s*===\s*true/.test(teacherSrc) && !/localStorage|URLSearchParams/.test(teacherSrc)
  );
  check(
    "teacher-mode: defines non-writable globalThis.PQTeacher",
    /Object\.defineProperty\(globalThis,\s*["']PQTeacher["']/.test(teacherSrc)
  );
  check(
    "teacher-mode: Class Manager displays active_guest_grants & calls teacherRevokeGuestGrants",
    /active_guest_grants/.test(teacherSrc) && /teacherRevokeGuestGrants/.test(teacherSrc)
  );
  check(
    "teacher-mode: Launch Announcement uses live cls.active_code (0 hardcoded cp1_2026) with COPY ANNOUNCEMENT & COPY LINK",
    /cls\.active_code/.test(teacherSrc) &&
      /pq-announce-card/.test(teacherSrc) &&
      /COPY ANNOUNCEMENT/.test(teacherSrc) &&
      /COPY LINK/.test(teacherSrc) &&
      /data-qr-url/.test(teacherSrc) &&
      !teacherCodeLeakRe.test(teacherSrc)
  );
  check(
    "teacher-mode: zero third-party QR tracking URLs",
    !thirdPartyQrRe.test(teacherSrc),
    "no external QR tracker domains"
  );

  const helpSrc = read("onboarding-help.js");
  check(
    "onboarding-help: freezes API and defines non-writable globalThis.PQHelp",
    /Object\.freeze\(api\)/.test(helpSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQHelp["']/.test(helpSrc) &&
      /writable:\s*false/.test(helpSrc) &&
      /configurable:\s*false/.test(helpSrc)
  );
  check(
    "onboarding-help: guards Teacher Demo Mode (zero state/storage writes) and has zero third-party QR/tracker URLs",
    /PQTeacher\.isDemoMode/.test(helpSrc) && !thirdPartyQrRe.test(helpSrc)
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
    "deck-mastery: defines non-writable frozen globalThis.PQDeck & globalThis.PQMastery + mergeRecentStores",
    /Object\.defineProperty\(globalThis,\s*["']PQDeck["']/.test(deckSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQMastery["']/.test(deckSrc) &&
      /mergeRecentStores/.test(deckSrc)
  );

  const feSrc = read("final-exam.js");
  check(
    "final-exam: defines non-writable frozen globalThis.PQFinalExam",
    /Object\.defineProperty\(globalThis,\s*["']PQFinalExam["']/.test(feSrc)
  );
}

// ---------------------------------------------------------------------------
// 6. GitHub Pages relative path check (no broken root-relative asset URLs)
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
// 7. SQL Security, Syntax, Idempotency, 12-Table RLS & 18-RPC Permission Matrix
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
  check("sql: enables pgcrypto extension for salted SHA-256 class codes & guest tokens", /create\s+extension\s+if\s+not\s+exists\s+pgcrypto/i.test(sql));

  // ALL 17 Required Tables: idempotent creation + RLS enabled + revoke all from public, anon, authenticated + ZERO anon table grants
  const requiredTables = [
    "public.user_roles",
    "public.player_progress",
    "public.reward_claims",
    "public.teacher_answer_keys",
    "public.grader_cases",
    "public.quiz_attempts",
    "public.classes",
    "public.class_access_codes",
    "public.teacher_class_code_vault",
    "public.class_memberships",
    "public.class_join_attempts",
    "public.class_guest_grants",
    "public.class_code_rate_limits",
    "public.challenge_attempts",
    "public.rpc_rate_limits",
    "public.competitive_audit_log",
    "public.xp_migration_audit",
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
      `sql: revoke all from public, anon, authenticated on ${tbl} (0 anon grants)`,
      new RegExp(`revoke\\s+all\\s+on\\s+table\\s+${escaped}\\s+from\\s+public,\\s*anon,\\s*authenticated`, "i").test(sql) &&
        !new RegExp(`grant\\s+[^;]+\\s+on\\s+table\\s+${escaped}\\s+to\\s+[^;]*\\banon\\b`, "i").test(sql)
    );
  }

  // Verify teacher-only & deny-all RLS policies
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

  const lockedInternalStart = sql.indexOf("create table if not exists public.class_join_attempts");
  const lockedInternalEnd = sql.indexOf("create or replace function private.derive_request_ip_bucket");
  const lockedInternalBlock = sql.slice(lockedInternalStart, lockedInternalEnd);
  check(
    "sql: class_join_attempts, class_guest_grants & class_code_rate_limits block ALL direct client access (using (false))",
    (lockedInternalBlock.match(/using\s*\(\s*false\s*\)/gi) || []).length >= 3 &&
      !/grant\s+(?:select|insert|update|delete)/i.test(lockedInternalBlock)
  );

  // Dual-bucket rate limit helpers & has_class_access(p_guest_token text)
  check(
    "sql: dual-bucket rate-limit helpers present (derive_request_ip_bucket, check/record/clear)",
    /create\s+or\s+replace\s+function\s+private\.derive_request_ip_bucket/i.test(sql) &&
      /create\s+or\s+replace\s+function\s+private\.check_class_code_rate_limit/i.test(sql) &&
      /create\s+or\s+replace\s+function\s+private\.record_class_code_failure/i.test(sql) &&
      /create\s+or\s+replace\s+function\s+private\.clear_class_code_failures/i.test(sql)
  );

  // player_progress must be SELECT-only for authenticated (REVOKE INSERT/UPDATE/DELETE, zero client write policies)
  const progressBlock = sql.slice(
    sql.indexOf("create table if not exists public.player_progress"),
    sql.indexOf("create table if not exists public.reward_claims")
  );
  check(
    "sql: player_progress revokes INSERT/UPDATE/DELETE from authenticated & drops student write policies (SELECT-only RLS)",
    /revoke\s+insert,\s*update,\s*delete\s+on\s+table\s+public\.player_progress\s+from\s+authenticated/i.test(progressBlock) &&
      /grant\s+select\s+on\s+table\s+public\.player_progress\s+to\s+authenticated/i.test(progressBlock) &&
      !/grant\s+[^;]*\b(?:insert|update|delete)\b[^;]*on\s+table\s+public\.player_progress/i.test(progressBlock) &&
      !/create\s+policy\s+[^;]+\s+on\s+public\.player_progress\s+for\s+(?:insert|update|delete)/i.test(progressBlock) &&
      /not\s+\(\s*select\s+private\.is_teacher\(\)\s*\)/i.test(progressBlock)
  );

  // reward_claims table: UNIQUE constraint + SELECT-only RLS + zero client writes
  const rewardClaimsBlock = sql.slice(
    sql.indexOf("create table if not exists public.reward_claims"),
    sql.indexOf("create or replace function public.hook_limit_pyquest_users")
  );
  check(
    "sql: reward_claims enforces UNIQUE(user_id, activity_id, reward_type, reward_version) + SELECT-only RLS (zero client writes)",
    /unique\s*\(\s*user_id,\s*activity_id,\s*reward_type,\s*reward_version\s*\)/i.test(rewardClaimsBlock) &&
      /alter\s+table\s+public\.reward_claims\s+enable\s+row\s+level\s+security/i.test(rewardClaimsBlock) &&
      /grant\s+select\s+on\s+table\s+public\.reward_claims\s+to\s+authenticated/i.test(rewardClaimsBlock) &&
      !/grant\s+[^;]*\b(?:insert|update|delete)\b[^;]*on\s+table\s+public\.reward_claims/i.test(rewardClaimsBlock) &&
      !/create\s+policy\s+[^;]+\s+on\s+public\.reward_claims\s+for\s+(?:insert|update|delete)/i.test(rewardClaimsBlock) &&
      /for\s+select\s+to\s+authenticated/i.test(rewardClaimsBlock)
  );

  // save_player_progress strips client-writable XP/League/creditedIds fields & enforces VERSION_CONFLICT
  const saveProgressIdx = sql.indexOf("create or replace function public.save_player_progress");
  const saveProgressBlock = saveProgressIdx >= 0 ? sql.slice(saveProgressIdx, saveProgressIdx + 5500) : "";
  check(
    "sql: save_player_progress strips client XP/League/creditedIds fields and enforces VERSION_CONFLICT",
    saveProgressIdx >= 0 &&
      /p_state[\s\S]{0,160}-\s*'xp'[\s\S]{0,160}-\s*'creditedIds'[\s\S]{0,160}-\s*'leagueScore'/.test(saveProgressBlock) &&
      /VERSION_CONFLICT/.test(saveProgressBlock)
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
    allSecDefSafe && secDefCount >= 20,
    unsafeFns.length ? `missing on: ${unsafeFns.join(", ")}` : `${secDefCount} SECURITY DEFINER functions verified`
  );

  // 8 Guest+Auth RPCs (6 grading/harness RPCs + enter_class_with_code + verify_guest_grant)
  const guestAndAuthRpcs = [
    "public.get_activity_test_harness",
    "public.grade_code_submission",
    "public.grade_quiz_answer",
    "public.grade_bug_line",
    "public.grade_bugbot_input",
    "public.grade_decomposition",
    "public.enter_class_with_code",
    "public.verify_guest_grant",
  ];
  for (const rpc of guestAndAuthRpcs) {
    const esc = rpc.replace(".", "\\.");
    const exists = new RegExp(`create\\s+or\\s+replace\\s+function\\s+${esc}\\b`, "i").test(sql);
    const revoked = new RegExp(
      `revoke\\s+all\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+from\\s+public,\\s*anon,\\s*authenticated`,
      "i"
    ).test(sql);
    const grantedBoth = new RegExp(
      `grant\\s+execute\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+to\\s+anon,\\s*authenticated`,
      "i"
    ).test(sql);
    check(
      `sql: Guest+Auth RPC ${rpc} exists, revokes public/anon/auth, grants anon + authenticated`,
      exists && revoked && grantedBoth
    );
  }

  // Phase 4 Competitive Integrity tables: zero client writes on challenge_attempts, rpc_rate_limits, competitive_audit_log
  const phase4TablesStart = sql.indexOf("create table if not exists public.challenge_attempts");
  const phase4TablesEnd = sql.indexOf("create or replace function private.derive_request_ip_bucket");
  const phase4Block = phase4TablesStart >= 0 && phase4TablesEnd > phase4TablesStart
    ? sql.slice(phase4TablesStart, phase4TablesEnd)
    : sql.slice(phase4TablesStart, phase4TablesStart + 6500);
  check(
    "sql: challenge_attempts, rpc_rate_limits & competitive_audit_log have ZERO client write grants or write policies",
    phase4TablesStart >= 0 &&
      !/grant\s+[^;]*\b(?:insert|update|delete)\b[^;]*on\s+table\s+public\.(?:challenge_attempts|rpc_rate_limits|competitive_audit_log)/i.test(phase4Block) &&
      !/create\s+policy\s+[^;]+\s+on\s+public\.(?:challenge_attempts|rpc_rate_limits|competitive_audit_log)\s+for\s+(?:insert|update|delete)/i.test(phase4Block) &&
      /alter\s+table\s+public\.challenge_attempts\s+enable\s+row\s+level\s+security/i.test(phase4Block) &&
      /alter\s+table\s+public\.rpc_rate_limits\s+enable\s+row\s+level\s+security/i.test(phase4Block) &&
      /alter\s+table\s+public\.competitive_audit_log\s+enable\s+row\s+level\s+security/i.test(phase4Block)
  );

  // claim_activity_reward validates p_attempt_id/p_attempt_nonce, enforces RATE_LIMITED, and strips client speed/timing fields
  const claimRewardIdx = sql.indexOf("create or replace function public.claim_activity_reward");
  const claimRewardEnd = sql.indexOf("create or replace function public.sync_guest_reward_claims", claimRewardIdx);
  const claimRewardBlock = claimRewardIdx >= 0 && claimRewardEnd > claimRewardIdx
    ? sql.slice(claimRewardIdx, claimRewardEnd)
    : "";
  check(
    "sql: claim_activity_reward validates attempt_id/nonce (ATTEMPT_ALREADY_FINALIZED/EXPIRED/INVALID), RATE_LIMITED & strips timing fields",
    claimRewardBlock.length > 0 &&
      /p_attempt_id\s+uuid\s+default\s+null/i.test(claimRewardBlock) &&
      /p_attempt_nonce\s+text\s+default\s+null/i.test(claimRewardBlock) &&
      claimRewardBlock.includes("ATTEMPT_ALREADY_FINALIZED") &&
      claimRewardBlock.includes("ATTEMPT_EXPIRED") &&
      claimRewardBlock.includes("INVALID_ATTEMPT") &&
      claimRewardBlock.includes("RATE_LIMITED") &&
      claimRewardBlock.includes("completed_in") &&
      claimRewardBlock.includes("elapsed_ms") &&
      claimRewardBlock.includes("inTime") &&
      claimRewardBlock.includes("speed_bonus")
  );

  // 16 Strictly Authenticated-Only RPCs (NEVER granted to anon!)
  const authOnlyRpcs = [
    "public.claim_guest_grant",
    "public.join_class_with_code",
    "public.get_my_class_status",
    "public.get_vault_status",
    "public.teacher_get_class_overview",
    "public.teacher_rotate_class_code",
    "public.teacher_set_enrollment_open",
    "public.teacher_deactivate_class_codes",
    "public.teacher_revoke_guest_grants",
    "public.get_class_leaderboard",
    "public.claim_activity_reward",
    "public.sync_guest_reward_claims",
    "public.save_player_progress",
    "public.teacher_get_league_analytics",
    "public.start_challenge_attempt",
    "public.teacher_recompute_class_league",
  ];
  for (const rpc of authOnlyRpcs) {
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
      `grant\\s+execute\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+to\\s+[^;]*\\banon\\b`,
      "i"
    ).test(sql);
    check(
      `sql: Auth-Only RPC ${rpc} exists, revokes public/anon, grants authenticated ONLY`,
      exists && revoked && grantedAuth && !grantedAnon
    );
  }

  // Server-side class access check enforced across all 6 grading/harness RPCs (accepting p_guest_token)
  const hasClassAccessCalls = (sql.match(/private\.has_class_access\s*\(\s*p_guest_token\s*\)/gi) || []).length;
  check(
    "sql: private.has_class_access(p_guest_token) enforced on all 6 grading/harness RPCs",
    hasClassAccessCalls >= 6,
    `${hasClassAccessCalls} calls found`
  );

  // All 9 new BugBot server-side rules present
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

  // Verify public.xp_migration_audit table RLS, REVOKE ALL, teacher-only SELECT policy, ZERO client write grants,
  // and verify public.get_class_leaderboard does NOT leak legacy_xp_offset or xp_migration_audit to students.
  function verifyXpMigrationAuditAndLeaderboard(sqlText, label) {
    const startIdx = sqlText.indexOf("create table if not exists public.xp_migration_audit");
    const nextFnIdx = startIdx >= 0
      ? sqlText.indexOf("create or replace function", startIdx)
      : -1;
    const auditBlock = startIdx >= 0
      ? sqlText.slice(startIdx, nextFnIdx > startIdx ? nextFnIdx : startIdx + 3500)
      : "";

    const hasCreate = /create\s+table\s+if\s+not\s+exists\s+public\.xp_migration_audit\b/i.test(auditBlock);
    const hasRls = /alter\s+table\s+public\.xp_migration_audit\s+enable\s+row\s+level\s+security/i.test(auditBlock);
    const hasRevokeAll = /revoke\s+all\s+on\s+table\s+public\.xp_migration_audit\s+from\s+public,\s*anon,\s*authenticated/i.test(auditBlock);
    const hasTeacherSelectPolicy =
      /create\s+policy\s+[^;]+\s+on\s+public\.xp_migration_audit\s+for\s+select\s+to\s+authenticated\s+using\s*\(\s*\(\s*select\s+private\.is_teacher\(\)\s*\)\s*\)/i.test(auditBlock) &&
      !/using\s*\(\s*true\s*\)/i.test(auditBlock);
    const hasZeroClientWrites =
      !/grant\s+[^;]*\b(?:insert|update|delete|all)\b[^;]*on\s+table\s+public\.xp_migration_audit/i.test(sqlText) &&
      !/grant\s+[^;]+on\s+table\s+public\.xp_migration_audit\s+to\s+[^;]*\banon\b/i.test(sqlText) &&
      !/create\s+policy\s+[^;]+\s+on\s+public\.xp_migration_audit\s+for\s+(?:insert|update|delete|all)\b/i.test(sqlText);

    check(
      `${label}: public.xp_migration_audit exists with RLS ON, REVOKE ALL, teacher-only SELECT policy (private.is_teacher()), and ZERO client INSERT/UPDATE/DELETE grants`,
      hasCreate && hasRls && hasRevokeAll && hasTeacherSelectPolicy && hasZeroClientWrites,
      `create=${hasCreate}, rls=${hasRls}, revokeAll=${hasRevokeAll}, teacherSelect=${hasTeacherSelectPolicy}, zeroClientWrites=${hasZeroClientWrites}`
    );

    const lbStart = sqlText.indexOf("create or replace function public.get_class_leaderboard");
    const lbEnd = lbStart >= 0
      ? sqlText.indexOf("grant execute on function public.get_class_leaderboard", lbStart)
      : -1;
    const lbBlock = lbStart >= 0 && lbEnd > lbStart ? sqlText.slice(lbStart, lbEnd + 120) : "";
    const noLegacyLeak =
      lbBlock.length > 0 &&
      !/legacy_xp_offset/i.test(lbBlock) &&
      !/xp_migration_audit/i.test(lbBlock) &&
      !/xp_migration/i.test(lbBlock);

    check(
      `${label}: public.get_class_leaderboard does NOT leak legacy_xp_offset or xp_migration_audit to students`,
      noLegacyLeak,
      lbBlock.length ? (noLegacyLeak ? "0 legacy/migration leaks" : "LEAK DETECTED") : "function block not found"
    );
  }

  verifyXpMigrationAuditAndLeaderboard(sql, "public-sql");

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
    verifyXpMigrationAuditAndLeaderboard(priv, "private-sql");
  } else {
    check("private-sql: .private/supabase-complete-migration.sql present for xp_migration_audit check", false, "file missing");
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
