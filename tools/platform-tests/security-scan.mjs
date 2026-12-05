#!/usr/bin/env node
/**
 * PyQuest Platform — Security, Zero-Leakage, Minimal-Shell, Git-Hygiene & SQL Integrity Scanner
 *
 * Generalized from tools/pyquest-tests/security-scan.mjs to audit the entire
 * multi-course PyQuest Platform under `/Users/arf/Documents/GitHub/courses/pyquest/`.
 * Runs completely offline using Node 20+ built-ins only.
 *
 * Verifies:
 *   1. Hard-Rule & Git Hygiene:
 *      - `git diff main -- fall/cp1/ aa/` is completely empty (zero edits to legacy courses)
 *      - `.gitignore` ignores `.private/` and `pyquest/.private/`
 *      - `pyquest/.private/platform-migration.sql` exists, IS gitignored (`git check-ignore`),
 *        and is NOT tracked (`git ls-files pyquest/.private/`)
 *      - Test suite lives outside `pyquest/`
 *   2. Required Platform Files & Syntax Checks:
 *      - All entry HTML files (`index.html`, `cp1/`, `cp2/`, `dsa/`), engine modules,
 *        course pack registry + manifests (`cp1`, `cp2`, `dsa`), `config.js`, `SETUP.md`,
 *        `privacy.html`, and `supabase-schema.sql` present
 *      - `node --check` passes on every `.js` file under `pyquest/` and every inline `<script>`
 *   3. Minimal Public Entrance Shell & GitHub Pages Subpath Safety (all 4 entry HTML files):
 *      - ZERO eager app/pack `<script src>` tags before server-verified access
 *      - ZERO inline `PQC` / `PQ_HARNESS` / Pyodide payloads
 *      - ZERO root-relative `src="/..."` or `href="/..."` attributes
 *   4. Platform-Wide Zero-Leakage & Anti-Surveillance Scan:
 *      - ZERO answers, reference solutions, hidden test expectations, class codes,
 *        service-role keys, PEM keys, or legacy CP1 Supabase ID (`szmiirytezrljptnoxlk`)
 *        anywhere in tracked `pyquest/` files
 *      - ZERO prohibited surveillance/anti-cheat patterns or third-party QR trackers
 *      - ZERO user-visible `"legacy XP"` labels in student-facing engine/HTML files
 *   5. Client Hardening:
 *      - Frozen non-writable globals (`PQPlatform`, `PQCoursePacks`, `PQCloud`, `PQTeacher`,
 *        `PQCoach`, `PQDeck`, `PQMastery`, `PQPacing`, `PQReviewBridge`, `PQFinalExam`,
 *        `PQHelp`, `PQCourseRegistry`),
 *        non-configurable `PQC_MATRIX` getter, zero direct `player_progress.upsert`,
 *        lab-PC state scrubbing, formula-safe UTF-8 BOM CSV exports
 *   6. Complete `pyquest/supabase-schema.sql` Security Audit:
 *      - Balanced `$$` delimiters, atomic transaction, `pgcrypto` enabled, zero top-level
 *        answer/grader/class-code INSERT seeds
 *      - 100% of `CREATE TABLE` statements use `IF NOT EXISTS`, enable RLS, revoke all from
 *        `public, anon, authenticated`, and grant ZERO `anon` table privileges
 *      - `public.students` & `pin_hash` are NEVER selectable by `anon` or `authenticated`
 *      - `public.review_activity` RLS-enabled & write-locked
 *      - 100% of `SECURITY DEFINER` functions explicitly set `search_path = ''`
 *      - Teacher-only & authenticated-only RPCs (`teacher_get_review_grants`, etc.) NEVER granted to `anon`
 *      - Guest+Auth RPCs (`record_review_activity`, etc.) granted to `anon, authenticated`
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
const PYQUEST_DIR = path.join(REPO_ROOT, "pyquest");
const PUBLIC_SQL = path.join(PYQUEST_DIR, "supabase-schema.sql");
const PRIVATE_SQL = path.join(PYQUEST_DIR, ".private/platform-migration.sql");

const LEGACY_CP1_REF = "szmiiryte" + "zrljptnoxlk";
const LEGACY_CP1_KEY_PREFIX = "sb_publishable_qL6K";

const results = [];
function check(name, pass, detail = "") {
  results.push({ name, pass: !!pass, detail });
  console.log(`[${pass ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}

function read(rel) {
  return fs.readFileSync(path.join(PYQUEST_DIR, rel), "utf8");
}

function listPublicFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".private" || ent.name === ".DS_Store") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...listPublicFiles(full));
    else out.push(full);
  }
  return out;
}

// ---------------------------------------------------------------------------
// 1. Hard-Rule & Git Hygiene Checks
// ---------------------------------------------------------------------------
{
  let legacyDiff = "";
  let legacyDiffOk = true;
  try {
    legacyDiff = execFileSync(
      "git",
      ["-C", REPO_ROOT, "diff", "main", "--", "fall/cp1/", "aa/"],
      { encoding: "utf8" }
    ).trim();
  } catch (e) {
    legacyDiffOk = false;
    legacyDiff = "ERROR: " + e.message;
  }
  check(
    "git: zero edits under fall/cp1/ or aa/ (git diff main -- fall/cp1/ aa/ is empty)",
    legacyDiffOk && legacyDiff === "",
    legacyDiff === "" ? "0 bytes changed" : legacyDiff.slice(0, 180)
  );

  let untrackedLegacy = "";
  try {
    untrackedLegacy = execFileSync(
      "git",
      ["-C", REPO_ROOT, "status", "--porcelain", "--", "fall/cp1/", "aa/"],
      { encoding: "utf8" }
    ).trim();
  } catch (e) {
    untrackedLegacy = "ERROR: " + e.message;
  }
  check(
    "git: zero untracked or modified working-tree files under fall/cp1/ or aa/",
    untrackedLegacy === "",
    untrackedLegacy || "clean"
  );

  const rootGitignore = fs.existsSync(path.join(REPO_ROOT, ".gitignore"))
    ? fs.readFileSync(path.join(REPO_ROOT, ".gitignore"), "utf8")
    : "";
  check(
    "git: root .gitignore ignores .private/ and pyquest/.private/",
    /^\.private\/\s*$/m.test(rootGitignore) && /^pyquest\/\.private\/\s*$/m.test(rootGitignore),
    ".gitignore private rules present"
  );

  let trackedPrivate = "";
  try {
    trackedPrivate = execFileSync(
      "git",
      ["-C", REPO_ROOT, "ls-files", "pyquest/.private/", "*platform-migration.sql", "*private.sql"],
      { encoding: "utf8" }
    ).trim();
  } catch (e) {
    trackedPrivate = "ERROR: " + e.message;
  }
  check(
    "git: zero private migration files tracked (git ls-files pyquest/.private/ is empty)",
    trackedPrivate === "",
    trackedPrivate || "clean"
  );

  let ignoredOut = "";
  if (fs.existsSync(PRIVATE_SQL)) {
    try {
      ignoredOut = execFileSync(
        "git",
        ["-C", REPO_ROOT, "check-ignore", "-v", "pyquest/.private/platform-migration.sql"],
        { encoding: "utf8" }
      ).trim();
    } catch {
      ignoredOut = "";
    }
    check(
      "git: pyquest/.private/platform-migration.sql exists and IS gitignored",
      ignoredOut.length > 0,
      ignoredOut || "NOT gitignored!"
    );
  } else {
    check(
      "git: pyquest/.private/platform-migration.sql exists and IS gitignored",
      false,
      "pyquest/.private/platform-migration.sql missing"
    );
  }

  check(
    "layout: platform test suite lives outside pyquest/",
    !__dirname.startsWith(PYQUEST_DIR),
    path.relative(REPO_ROOT, __dirname)
  );
}

// ---------------------------------------------------------------------------
// 2. Required Platform Files & Syntax Checks
// ---------------------------------------------------------------------------
{
  const requiredPlatformFiles = [
    "index.html",
    "cp1/index.html",
    "cp2/index.html",
    "dsa/index.html",
    "privacy.html",
    "config.js",
    "SETUP.md",
    "supabase-schema.sql",
    "engine/fonts.css",
    "engine/pyquest-ui.css",
    "engine/cloud-sync.js",
    "engine/platform-shell.js",
    "engine/review-bridge.js",
    "engine/pacing-engine.js",
    "engine/pyquest-core.js",
    "engine/deck-mastery.js",
    "engine/final-exam.js",
    "engine/learning-coach.js",
    "engine/onboarding-help.js",
    "engine/teacher-mode.js",
    "engine/dsa-labs.js",
    "engine/project-lab.js",
    "packs/registry.js",
    "packs/cp1/manifest.js",
    "packs/cp1/core-catalog.js",
    "packs/cp1/curriculum-matrix.js",
    "packs/cp1/curriculum-expansion.js",
    "packs/cp1/bank-w01-w07.js",
    "packs/cp1/bank-w08-w14.js",
    "packs/cp1/coach-lessons.js",
    "packs/cp2/manifest.js",
    "packs/cp2/bank-w01-w04.js",
    "packs/cp2/bank-w05-w09.js",
    "packs/cp2/bank-w10-w14.js",
    "packs/cp2/projects-catalog.js",
    "packs/dsa/manifest.js",
    "packs/dsa/bank-w01-w04.js",
    "packs/dsa/projects-catalog.js",
    "packs/dsa/algo-arena.js",
    "packs/dsa/WEEKS_5_14_BLUEPRINT.md",
  ];
  const missingFiles = requiredPlatformFiles.filter((f) => !fs.existsSync(path.join(PYQUEST_DIR, f)));
  check(
    `files: all ${requiredPlatformFiles.length} required public platform files exist`,
    missingFiles.length === 0,
    missingFiles.length ? `missing: ${missingFiles.join(", ")}` : `${requiredPlatformFiles.length}/${requiredPlatformFiles.length} present`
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
    check(`syntax: ${path.relative(PYQUEST_DIR, f)}`, ok, err || "ok");
  }

  const entryHtmlSpecs = [
    { rel: "index.html", basePath: "./", entryCourse: null },
    { rel: "cp1/index.html", basePath: "../", entryCourse: "cp1" },
    { rel: "cp2/index.html", basePath: "../", entryCourse: "cp2" },
    { rel: "dsa/index.html", basePath: "../", entryCourse: "dsa" },
  ];

  for (const spec of entryHtmlSpecs) {
    const html = read(spec.rel);
    const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(
      (m) => !/\bsrc\s*=/.test(m[1]) && m[2].trim().length > 0
    );
    let idx = 0;
    for (const m of inlineScripts) {
      idx++;
      const tmpFile = path.join(os.tmpdir(), `pq-plat-inline-${process.pid}-${idx}.js`);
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
      check(`syntax: ${spec.rel} inline <script> #${idx}`, ok, err || "ok");
    }

    // -----------------------------------------------------------------------
    // 3. Minimal Entrance Shell & GitHub Pages Subpath Checks per Entry HTML
    // -----------------------------------------------------------------------
    const staticSrcs = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
    const forbiddenEager = [
      "pyquest-core.js",
      "review-bridge.js",
      "pacing-engine.js",
      "registry.js",
      "bank-w01-w07.js",
      "bank-w08-w14.js",
      "bank-w01-w04.js",
      "bank-w05-w09.js",
      "bank-w10-w14.js",
      "curriculum-matrix.js",
      "curriculum-expansion.js",
      "core-catalog.js",
      "learning-coach.js",
      "teacher-mode.js",
      "deck-mastery.js",
      "final-exam.js",
      "onboarding-help.js",
      "dsa-labs.js",
      "project-lab.js",
      "projects-catalog.js",
      "algo-arena.js",
      "packs/",
    ];
    const eagerHits = forbiddenEager.filter((name) => staticSrcs.some((s) => s.includes(name)));
    check(
      `minimal-shell (${spec.rel}): zero eager app/pack scripts before access`,
      eagerHits.length === 0,
      eagerHits.length ? `eager: ${eagerHits.join(", ")}` : `static=[${staticSrcs.join(", ")}]`
    );

    const expectedPrefix = spec.basePath;
    const onlyAllowedStatic =
      staticSrcs.length === 4 &&
      staticSrcs.some((s) => s.includes("@supabase/supabase-js@2")) &&
      staticSrcs.includes(`${expectedPrefix}config.js`) &&
      staticSrcs.includes(`${expectedPrefix}engine/cloud-sync.js`) &&
      staticSrcs.includes(`${expectedPrefix}engine/platform-shell.js`);
    check(
      `minimal-shell (${spec.rel}): loads ONLY supabase-js@2, config.js, cloud-sync.js, platform-shell.js`,
      onlyAllowedStatic,
      staticSrcs.join(", ")
    );

    const expectedBootCourse = spec.entryCourse === null ? "null" : `"${spec.entryCourse}"`;
    const bootRe = new RegExp(
      `__PQ_BOOT__\\s*=\\s*\\{\\s*basePath:\\s*["']${spec.basePath.replace(/\./g, "\\.")}["']\\s*,\\s*entryCourse:\\s*${expectedBootCourse}\\s*\\}`
    );
    check(
      `minimal-shell (${spec.rel}): valid __PQ_BOOT__, gate/course-home/app mounts & zero inline payloads`,
      bootRe.test(html) &&
        /id=["']pq-gate-root["']/.test(html) &&
        /id=["']pq-course-home-root["'][^>]*class=["'][^"']*hide/.test(html) &&
        /id=["']pq-app-root["'][^>]*class=["'][^"']*hide/.test(html) &&
        !/\bPQC\.(?:bank|worlds|bugs|pre)\b/.test(html) &&
        !/\bPQ_HARNESS\b/.test(html) &&
        !/pyodide/i.test(html)
    );

    const rootRelRefs = [...html.matchAll(/\b(?:src|href)\s*=\s*["'](\/[^/"'][^"']*)["']/gi)].map((m) => m[1]);
    check(
      `paths (${spec.rel}): zero root-relative src/href & inline/relative favicon present`,
      rootRelRefs.length === 0 && /<link[^>]+rel=["'][^"']*icon[^"']*["']/i.test(html),
      rootRelRefs.length ? rootRelRefs.join(", ") : "GitHub Pages subpath safe"
    );
  }
}

// ---------------------------------------------------------------------------
// 4. Platform-Wide Zero-Leakage & Anti-Surveillance Scan
// ---------------------------------------------------------------------------
{
  const publicFiles = listPublicFiles(PYQUEST_DIR);
  const contentFiles = publicFiles.filter((f) => /\.(html|js|css|sql|json|md)$/i.test(f));

  // Public pack & catalog data files must have ZERO answer/solution/hidden-test fields
  const dataFiles = publicFiles.filter((f) => {
    const rel = path.relative(PYQUEST_DIR, f).replace(/\\/g, "/");
    return (
      rel.startsWith("packs/") ||
      rel === "index.html" ||
      rel === "cp1/index.html" ||
      rel === "cp2/index.html" ||
      rel === "dsa/index.html" ||
      rel === "engine/pyquest-core.js" ||
      rel === "engine/review-bridge.js" ||
      rel === "engine/pacing-engine.js" ||
      rel === "engine/onboarding-help.js" ||
      rel === "engine/dsa-labs.js" ||
      rel === "engine/project-lab.js"
    );
  });

  const forbiddenDataPatterns = [
    { label: "bugLines array in public data", re: /["']?bugLines["']?\s*:\s*\[/g },
    { label: "solution template literal (solution: py`)", re: /["']?solution["']?\s*:\s*py`/g },
    { label: "solution string literal (solution: \"...\")", re: /["']?solution["']?\s*:\s*["'`][^"'`]{3,}/g },
    { label: "alt_solution literal in public data", re: /["']?alt_solution["']?\s*:\s*["'`]/g },
    { label: "expected_output secret in public data", re: /["']?\bexpected_output["']?\s*:/g },
    { label: "fault_summary secret in public data", re: /["']?\bfault_summary["']?\s*:/g },
    { label: "expected_growth_class secret in public data", re: /["']?expected_growth_class["']?\s*:/g },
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
  ];

  for (const full of dataFiles) {
    const rel = path.relative(PYQUEST_DIR, full).replace(/\\/g, "/");
    const src = fs.readFileSync(full, "utf8");
    const hits = [];
    for (const pat of forbiddenDataPatterns) {
      const matches = [...src.matchAll(pat.re)];
      if (matches.length) {
        const lines = matches.map((m) => src.slice(0, m.index).split("\n").length);
        hits.push(`${pat.label} (${matches.length}x @ L${lines.slice(0, 4).join(",")})`);
      }
    }
    check(
      `no-leak-data (${rel}): zero answer/solution/hidden-test fields`,
      hits.length === 0,
      hits.length ? hits.join("; ") : "clean"
    );
  }

  // Global scan across ALL tracked public platform files (JS, HTML, CSS, SQL, JSON, MD)
  const legacyRefRe = new RegExp(LEGACY_CP1_REF, "gi");
  const legacyKeyRe = new RegExp(LEGACY_CP1_KEY_PREFIX, "g");
  const forbiddenCodesRe = new RegExp("(?:cp1|cp2|dsa)_202[5-9]", "gi");
  const thirdPartyQrRe = /chart\.googleapis\.com|api\.qrserver\.com|quickchart\.io|goqr\.me|qr-code-generator|qrcode\.tec-it|qrickit|bit\.ly|tinyurl\.com|chart\?cht=qr/gi;

  const globalSecretPatterns = [
    { label: "Zero legacy CP1 Supabase ref (szmiirytezrljptnoxlk)", re: legacyRefRe },
    { label: "Zero legacy CP1 publishable key", re: legacyKeyRe },
    { label: "Zero hardcoded class codes (cp1_2026 / cp2_2026 / dsa_2026)", re: forbiddenCodesRe },
    { label: "Zero Supabase service_role JWT or sb_secret_ key", re: /\b(?:service_role|sb_secret_|eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{30,})/g },
    { label: "Zero PEM private keys", re: /-----BEGIN\s+[A-Z ]*PRIVATE KEY-----/g },
    { label: "Zero hardcoded b-concat-number fix", re: /print\s*\(\s*["']Total:\s*["']\s*\+\s*str\s*\(\s*total\s*\)/g },
    { label: "Zero hardcoded Escape Room final password '1491625'", re: /1491625/g },
    { label: "Zero personal/teacher email addresses", re: /[a-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|sabanciuniv|edu|ac)\.[a-z.]{2,}/gi },
    { label: "Zero client-side role spoofing via localStorage/URL", re: /(?:localStorage|sessionStorage|searchParams)[^;\n]{0,80}(?:teacher|isTeacher|role\s*===?\s*['"]teacher)/gi },
    { label: "Zero client-side class enrollment bypass via localStorage/URL", re: /(?:localStorage|sessionStorage|searchParams)[^;\n]{0,80}(?:enrolled|class_code|classCode|bypassClass)/gi },
    { label: "Zero accusatory 'CHEATER' auto-label", re: /\bCHEATER\b|["']cheater["']/gi },
    { label: "Zero AI-authorship detector or probability score", re: /\b(?:ai_detect|aiDetect|gptzero|aiProbability|ai_probability|plagiarismScore|authorshipScore)\b/gi },
    { label: "Zero copy/paste/cut preventDefault() restriction", re: /addEventListener\s*\(\s*["'](?:copy|paste|cut)["'][\s\S]{0,160}preventDefault|on(?:copy|paste|cut)\s*=[\s\S]{0,100}preventDefault/gi },
    { label: "Zero canvas/WebGL/audio/hardware fingerprinting", re: /\b(?:WEBGL_debug_renderer_info|OfflineAudioContext|navigator\.hardwareConcurrency|navigator\.deviceMemory|fingerprintjs)\b/gi },
    { label: "Zero webcam/mic/eye-tracking proctoring", re: /\b(?:getUserMedia|navigator\.mediaDevices|webgazer|eyeTrack|proctorMode)\b/gi },
    { label: "Zero third-party QR tracking URLs", re: thirdPartyQrRe },
  ];

  for (const full of contentFiles) {
    const rel = path.relative(PYQUEST_DIR, full).replace(/\\/g, "/");
    const src = fs.readFileSync(full, "utf8");
    const failures = [];
    for (const pat of globalSecretPatterns) {
      // privacy.html intentionally lists the course instructor's public OAuth privacy-policy contact link
      if (rel === "privacy.html" && pat.label === "Zero personal/teacher email addresses") continue;
      const matches = [...src.matchAll(pat.re)].filter((m) => {
        // Allow explicit placeholder email like `your.email@istun.edu.tr` in SETUP.md
        if (rel === "SETUP.md" && /^your\.email@/i.test(m[0])) return false;
        return true;
      });
      if (matches.length) {
        const lines = matches.map((m) => src.slice(0, m.index).split("\n").length);
        failures.push(`${pat.label} (${matches.length}x @ L${lines.slice(0, 4).join(",")})`);
      }
    }
    check(
      `global-scan (${rel}): zero secrets, class codes, legacy refs, or surveillance`,
      failures.length === 0,
      failures.length ? failures.join("; ") : "clean"
    );
  }

  // config.js must hold empty placeholders (never pointed at legacy Fall CP1)
  const cfgSrc = read("config.js");
  check(
    "config.js: holds empty supabaseUrl & supabasePublishableKey placeholders",
    /supabaseUrl:\s*""/.test(cfgSrc) && /supabasePublishableKey:\s*""/.test(cfgSrc) && !legacyRefRe.test(cfgSrc)
  );

  // SETUP.md must document all 4 OAuth redirect URLs & keep Fall CP1 untouched
  const setupSrc = read("SETUP.md");
  const requiredRedirectUrls = [
    "https://arifsolmaz.github.io/courses/pyquest/",
    "https://arifsolmaz.github.io/courses/pyquest/cp1/",
    "https://arifsolmaz.github.io/courses/pyquest/cp2/",
    "https://arifsolmaz.github.io/courses/pyquest/dsa/",
  ];
  const missingRedirects = requiredRedirectUrls.filter((u) => !setupSrc.includes(u));
  check(
    "SETUP.md: documents all 4 OAuth redirect URLs, private migration warning & keeping Fall CP1 untouched",
    missingRedirects.length === 0 &&
      /platform-migration\.sql/.test(setupSrc) &&
      /supabase-schema\.sql/.test(setupSrc) &&
      /fall\/cp1\/pyquest/i.test(setupSrc) &&
      /user_roles/.test(setupSrc),
    missingRedirects.length ? `missing redirects: ${missingRedirects.join(", ")}` : "all 4 redirects + handbook sections present"
  );

  // Student-facing files must NOT render user-visible "legacy XP" labels
  const studentFacingFiles = [
    "index.html",
    "cp1/index.html",
    "cp2/index.html",
    "dsa/index.html",
    "engine/platform-shell.js",
    "engine/review-bridge.js",
    "engine/pacing-engine.js",
    "engine/onboarding-help.js",
    "engine/final-exam.js",
    "engine/pyquest-core.js",
    "engine/dsa-labs.js",
    "engine/project-lab.js",
    "packs/dsa/algo-arena.js",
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
      badLines.length ? `found at line(s) ${badLines.slice(0, 6).join(", ")}` : "clean"
    );
  }

  // Learning coach & CP1 coach-lessons must not contain leaked notebook quiz snippet
  const coachSrc = read("engine/learning-coach.js") + "\n" + read("packs/cp1/coach-lessons.js");
  check(
    "learning-coach: no leaked notebook quiz snippet (x = 5 / x + 2)",
    !/x\s*=\s*5[\s\\n]+x\s*\+\s*2/.test(coachSrc)
  );
}

// ---------------------------------------------------------------------------
// 5. Client Hardening Checks on Platform Engine & Registry Modules
// ---------------------------------------------------------------------------
{
  const shellSrc = read("engine/platform-shell.js");
  check(
    "platform-shell: defines non-writable frozen PQPlatform, PQCoursePacks & non-configurable PQC_MATRIX getter",
    /Object\.defineProperty\(globalThis,\s*["']PQPlatform["']/.test(shellSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQCoursePacks["']/.test(shellSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQC_MATRIX["']/.test(shellSrc) &&
      /configurable:\s*false/.test(shellSrc) &&
      /pyquest-platform-state-v1:/.test(shellSrc)
  );

  const regSrc = read("packs/registry.js");
  check(
    "packs/registry: defines non-writable frozen globalThis.PQCourseRegistry",
    /Object\.defineProperty\(globalThis,\s*["']PQCourseRegistry["']/.test(regSrc) &&
      /Object\.freeze\(registry\)/.test(regSrc)
  );

  const cloudSrc = read("engine/cloud-sync.js");
  check(
    "cloud-sync: freezes PQCloud & defines non-writable globalThis.PQCloud",
    /Object\.freeze\(api\)/.test(cloudSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQCloud["']/.test(cloudSrc) &&
      /writable:\s*false/.test(cloudSrc) &&
      /configurable:\s*false/.test(cloudSrc)
  );
  check(
    "cloud-sync: preserves exact OAuth REDIRECT_URL (location.origin + location.pathname)",
    /REDIRECT_URL\s*=\s*location\.origin\s*\+\s*location\.pathname/.test(cloudSrc)
  );
  check(
    "cloud-sync: ZERO direct player_progress.upsert (uses save_player_progress & load_course_progress RPCs)",
    !/from\(\s*["']player_progress["']\s*\)[\s\S]{0,160}\.upsert\s*\(/.test(cloudSrc) &&
      /["']save_player_progress["']/.test(cloudSrc) &&
      /["']load_course_progress["']/.test(cloudSrc)
  );
  check(
    "cloud-sync: enforces lab-PC hygiene (scrubCourseLocalState on PIN sign-in, scrubAllPersonalAndGuestStorage on sign-out & clears review return ctx)",
    /scrubCourseLocalState\(\)/.test(cloudSrc) &&
      /scrubAllPersonalAndGuestStorage\(/.test(cloudSrc) &&
      /GUEST_GRANT_KEY/.test(cloudSrc) &&
      /pq_review_return_ctx_v1/.test(cloudSrc)
  );
  check(
    "cloud-sync: exports all Step 2–7 auth, linking, pacing, checkpoint, review, term project & teacher RPC wrappers",
    [
      "enterClassWithCode",
      "enterClassWithRoster",
      "linkGoogleWithPin",
      "startLinkGoogleAccount",
      "verifyGuestGrant",
      "verifySessionToken",
      "loadCourseProgress",
      "teacherCreateClass",
      "teacherSetClassSignInMethod",
      "teacherImportRoster",
      "teacherResetRosterPins",
      "teacherGetRoster",
      "teacherDeleteRoster",
      "teacherGetClassOverview",
      "getClassLeaderboard",
      "claimActivityReward",
      "startChallengeAttempt",
      "getMyCoursePacing",
      "getCachedPacing",
      "startCheckpointAttempt",
      "submitCheckpointAttempt",
      "submitPlacementDiagnostic",
      "teacherSetClassCalendar",
      "teacherSetCheckpointPolicy",
      "teacherSetCheckpointExcused",
      "teacherGetClassPacingGrid",
      "recordReviewActivity",
      "teacherGetReviewGrants",
      "teacherSetReviewGrant",
      "isReviewOnlyCourse",
      "getGrantingClassForReview",
      // Step 7 Term Projects (4 student + 9 teacher wrappers)
      "getMyProjectStatus",
      "getProjectStepDataset",
      "submitProjectStep",
      "submitProjectDataDrop",
      "teacherSetProjectPolicy",
      "teacherAssignProjectsRandom",
      "teacherAssignStudentProject",
      "teacherDrawDemoStudents",
      "teacherMarkDemoAbsentAndRedraw",
      "teacherScoreDemo",
      "teacherReleaseDataDrop",
      "teacherScoreDataDrop",
      "teacherGetProjectGrid",
    ].every((fn) => new RegExp(`\\b${fn}\\b`).test(cloudSrc))
  );
  check(
    "cloud-sync: sanitizes checkpoint/diagnostic submissions (strips any client score/grade before RPC)",
    /function\s+sanitizeServerSubmissions\b/.test(cloudSrc) &&
      /sanitizeServerSubmissions\s*\(\s*submissions/.test(cloudSrc) &&
      !/clean\.(?:score|raw_score|effective_score|grade)\s*=/.test(cloudSrc)
  );

  const reviewBridgeSrc = read("engine/review-bridge.js");
  check(
    "review-bridge: freezes non-writable globalThis.PQReviewBridge, loads lazily via platform-shell.js & uses tab-scoped sessionStorage",
    /Object\.defineProperty\(globalThis,\s*["']PQReviewBridge["']/.test(reviewBridgeSrc) &&
      /Object\.freeze\(\{[\s\S]*buildCrossCourseSuggestions[\s\S]*returnToMainCourse/.test(reviewBridgeSrc) &&
      /writable:\s*false/.test(reviewBridgeSrc) &&
      /configurable:\s*false/.test(reviewBridgeSrc) &&
      /engine\/review-bridge\.js/.test(shellSrc) &&
      /pq_review_return_ctx_v1/.test(reviewBridgeSrc) &&
      /sessionStorage/.test(reviewBridgeSrc)
  );

  const pacingSrc = read("engine/pacing-engine.js");
  check(
    "pacing-engine: freezes non-writable globalThis.PQPacing & never builds client score fields in checkpoint submissions",
    /Object\.defineProperty\(globalThis,\s*["']PQPacing["']/.test(pacingSrc) &&
      /Object\.freeze\(\{[\s\S]*pickNextForYou/.test(pacingSrc) &&
      /writable:\s*false/.test(pacingSrc) &&
      /configurable:\s*false/.test(pacingSrc) &&
      /engine\/pacing-engine\.js/.test(shellSrc) &&
      !/out\.(?:score|raw_score|effective_score|grade)\s*=/.test(pacingSrc)
  );

  const teacherSrc = read("engine/teacher-mode.js");
  check(
    "teacher-mode: freezes non-writable PQTeacher (incl. renderReviewAccess & renderProjectManager) & checks PQCloud.isTeacher() (never localStorage/URL)",
    /Object\.defineProperty\(globalThis,\s*["']PQTeacher["']/.test(teacherSrc) &&
      /Object\.freeze\(\{[\s\S]*isTeacher[\s\S]*renderReviewAccess[\s\S]*renderProjectManager/.test(teacherSrc) &&
      /function\s+renderReviewAccess\b/.test(teacherSrc) &&
      /function\s+renderProjectManager\b/.test(teacherSrc) &&
      /cloud\.isTeacher\(\)\s*===\s*true/.test(teacherSrc) &&
      !/localStorage|URLSearchParams/.test(teacherSrc)
  );
  check(
    "teacher-mode: CSV exports (PINs, Results, Pacing & Grades, Project Grades) use UTF-8 BOM + formula-injection neutralization (= + - @ \\t \\r)",
    /\\uFEFF/.test(teacherSrc) &&
      /\/\^\[=\+\\-@\\t\\r\]\//.test(teacherSrc) &&
      /Print PIN slips/.test(teacherSrc) &&
      /Download PINs \(CSV\)/.test(teacherSrc) &&
      /Download results \(CSV\)/.test(teacherSrc) &&
      /Download Pacing & Grades CSV/.test(teacherSrc) &&
      /Download Project Grades CSV/.test(teacherSrc) &&
      /renderCalendarPolicy/.test(teacherSrc) &&
      /renderPacingGrades/.test(teacherSrc) &&
      /renderProjectManager/.test(teacherSrc) &&
      /Delete class list/.test(teacherSrc)
  );

  const deckSrc = read("engine/deck-mastery.js");
  check(
    "deck-mastery: defines non-writable globalThis.PQDeck & globalThis.PQMastery",
    /Object\.defineProperty\(globalThis,\s*["']PQDeck["']/.test(deckSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQMastery["']/.test(deckSrc)
  );

  const coachModSrc = read("engine/learning-coach.js");
  check(
    "learning-coach: defines non-writable globalThis.PQCoach",
    /Object\.defineProperty\(globalThis,\s*["']PQCoach["']/.test(coachModSrc)
  );

  const feSrc = read("engine/final-exam.js");
  check(
    "final-exam: defines non-writable globalThis.PQFinalExam",
    /Object\.defineProperty\(globalThis,\s*["']PQFinalExam["']/.test(feSrc)
  );

  const helpSrc = read("engine/onboarding-help.js");
  check(
    "onboarding-help: defines non-writable frozen globalThis.PQHelp & guards Teacher Demo Mode",
    /Object\.defineProperty\(globalThis,\s*["']PQHelp["']/.test(helpSrc) &&
      /Object\.freeze\(api\)/.test(helpSrc) &&
      /PQTeacher\.isDemoMode/.test(helpSrc)
  );

  // Step 6: DSA Labs & Algorithm Arena hardening + zero AA Cloudflare board/banner scripts
  const dsaLabsSrc = read("engine/dsa-labs.js");
  check(
    "dsa-labs: loaded lazily via platform-shell.js, freezes non-writable globalThis.PQDsaLabs & uses zero time.time()",
    /engine\/dsa-labs\.js/.test(shellSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQDsaLabs["']/.test(dsaLabsSrc) &&
      /Object\.freeze\(\{[\s\S]*renderStructureSVG[\s\S]*renderOpsChartSVG[\s\S]*registerRoutes/.test(dsaLabsSrc) &&
      /writable:\s*false/.test(dsaLabsSrc) &&
      /configurable:\s*false/.test(dsaLabsSrc) &&
      !/\btime\.time\s*\(/.test(dsaLabsSrc),
    "lazy-isolated frozen PQDsaLabs verified"
  );

  const arenaSrc = read("packs/dsa/algo-arena.js");
  const aaBoardPatterns = [
    "class-progress.js",
    "shared-board.js",
    "/board/",
    "board.js",
    "workers.dev",
    "pages.dev",
    "aa/play-lab",
    "cloudflare",
  ];
  const aaBoardHits = aaBoardPatterns.filter((p) => arenaSrc.toLowerCase().includes(p));
  check(
    "algo-arena: freezes non-writable globalThis.PQDsaArena & contains ZERO AA Cloudflare board/banner scripts",
    /Object\.defineProperty\(globalThis,\s*["']PQDsaArena["']/.test(arenaSrc) &&
      /Object\.freeze\(\{[\s\S]*mount[\s\S]*models/.test(arenaSrc) &&
      /writable:\s*false/.test(arenaSrc) &&
      /configurable:\s*false/.test(arenaSrc) &&
      aaBoardHits.length === 0,
    aaBoardHits.length ? `found forbidden AA refs: ${aaBoardHits.join(", ")}` : "frozen PQDsaArena, 0 AA board/banner refs"
  );

  // Step 7: Project Lab engine + CP2 & DSA Public Project Catalogs hardening
  const projectLabSrc = read("engine/project-lab.js");
  check(
    "project-lab: loaded lazily via platform-shell.js & freezes non-writable globalThis.PQProjectLab",
    /engine\/project-lab\.js/.test(shellSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQProjectLab["']/.test(projectLabSrc) &&
      /Object\.freeze\(\{[\s\S]*render[\s\S]*getCatalog/.test(projectLabSrc) &&
      /writable:\s*false/.test(projectLabSrc) &&
      /configurable:\s*false/.test(projectLabSrc),
    "lazy-isolated frozen PQProjectLab verified"
  );

  const cp2ProjSrc = read("packs/cp2/projects-catalog.js");
  const dsaProjSrc = read("packs/dsa/projects-catalog.js");
  check(
    "projects-catalog (cp2 & dsa): deep-freeze non-writable PQ_CP2_PROJECTS & PQ_DSA_PROJECTS with zero expected_output/fault_summary keys",
    /Object\.defineProperty\(globalThis,\s*["']PQ_CP2_PROJECTS["']/.test(cp2ProjSrc) &&
      /deepFreeze\(/.test(cp2ProjSrc) &&
      /writable:\s*false/.test(cp2ProjSrc) &&
      /configurable:\s*false/.test(cp2ProjSrc) &&
      !/["']?\b(?:expected_output|fault_summary)["']?\s*:/.test(cp2ProjSrc) &&
      /Object\.defineProperty\(globalThis,\s*["']PQ_DSA_PROJECTS["']/.test(dsaProjSrc) &&
      /deepFreeze\(/.test(dsaProjSrc) &&
      /writable:\s*false/.test(dsaProjSrc) &&
      /configurable:\s*false/.test(dsaProjSrc) &&
      !/["']?\b(?:expected_output|fault_summary)["']?\s*:/.test(dsaProjSrc),
    "frozen non-writable PQ_CP2_PROJECTS & PQ_DSA_PROJECTS clean"
  );

  const cp2BankW05Src = read("packs/cp2/bank-w05-w09.js");
  const cp2BankW10Src = read("packs/cp2/bank-w10-w14.js");
  check(
    "cp2-banks (w05-w09 & w10-w14): deep-freeze exports with zero ref_code/mutants/expected_output leaks",
    /packData\.cp2\.bankW05W09\s*=\s*deepFreeze\(/.test(cp2BankW05Src) &&
      /packData\.cp2\.bankW10W14\s*=\s*deepFreeze\(/.test(cp2BankW10Src) &&
      !/["']?\b(?:expected_output|fault_summary|ref_code|mutants|hiddenTests|hidden_tests)["']?\s*:/.test(cp2BankW05Src) &&
      !/["']?\b(?:expected_output|fault_summary|ref_code|mutants|hiddenTests|hidden_tests)["']?\s*:/.test(cp2BankW10Src),
    "frozen CP2 bankW05W09 & bankW10W14 clean"
  );
}

// ---------------------------------------------------------------------------
// 6. Complete `pyquest/supabase-schema.sql` Security, RLS, SECURITY DEFINER & pin_hash Audit
// ---------------------------------------------------------------------------
{
  const sql = fs.readFileSync(PUBLIC_SQL, "utf8");

  // 6a. Dollar-quoting balance, transaction & pgcrypto
  const badSingleDollar = sql.match(/(?:^|\s)(?:as|do)\s+\$(?!\$)|\n\s*\$;/gi) || [];
  const ddCount = (sql.match(/\$\$/g) || []).length;
  check(
    "sql: balanced $$ dollar quotes and zero single-$ delimiters",
    badSingleDollar.length === 0 && ddCount > 0 && ddCount % 2 === 0,
    `$$ count=${ddCount}, bad single-$=${badSingleDollar.length}`
  );
  check("sql: atomic begin; ... commit; transaction", /\bbegin;/i.test(sql) && /\bcommit;/i.test(sql));
  check(
    "sql: enables pgcrypto extension (bcrypt PIN hashes + salted SHA-256 codes/tokens)",
    /create\s+extension\s+if\s+not\s+exists\s+pgcrypto/i.test(sql)
  );

  // 6b. Zero top-level answer/grader/class-code seed INSERTs in public schema
  const strippedFnBodies = sql.replace(/\$\$[\s\S]*?\$\$/g, "$$$$");
  const topLevelSeedLeaks =
    strippedFnBodies.match(
      /insert\s+into\s+public\.(?:teacher_answer_keys|grader_cases|class_access_codes|teacher_class_code_vault)/gi
    ) || [];
  check(
    "sql: zero top-level answer/grader/class-code INSERT seed statements in public schema",
    topLevelSeedLeaks.length === 0,
    `${topLevelSeedLeaks.length} top-level seed matches`
  );

  // 6c. EVERY CREATE TABLE in supabase-schema.sql MUST be idempotent, enable RLS, revoke all, and grant ZERO anon table privileges
  const allCreateTableMatches = [
    ...sql.matchAll(/create\s+table\s+(if\s+not\s+exists\s+)?([\w.]+)\s*\(/gi),
  ];
  const nonIdempotentTables = [];
  const missingRlsTables = [];
  const missingRevokeTables = [];
  const anonGrantedTables = [];
  const discoveredTables = [];

  for (const m of allCreateTableMatches) {
    const isIfNotExists = !!m[1];
    const tbl = m[2];
    discoveredTables.push(tbl);
    if (!isIfNotExists) nonIdempotentTables.push(tbl);

    const esc = tbl.replace(".", "\\.");
    const hasRls = new RegExp(`alter\\s+table\\s+${esc}\\s+enable\\s+row\\s+level\\s+security`, "i").test(sql);
    if (!hasRls) missingRlsTables.push(tbl);

    const hasRevoke = new RegExp(
      `revoke\\s+all\\s+on\\s+table\\s+${esc}\\s+from\\s+public,\\s*anon,\\s*authenticated`,
      "i"
    ).test(sql);
    if (!hasRevoke) missingRevokeTables.push(tbl);

    const hasAnonGrant = new RegExp(
      `grant\\s+[^;]+\\s+on\\s+table\\s+${esc}\\s+to\\s+[^;]*\\banon\\b`,
      "i"
    ).test(sql);
    if (hasAnonGrant) anonGrantedTables.push(tbl);
  }

  check(
    "sql: EVERY CREATE TABLE uses IF NOT EXISTS (>= 34 multi-course platform tables)",
    discoveredTables.length >= 34 && nonIdempotentTables.length === 0,
    nonIdempotentTables.length
      ? `non-idempotent: ${nonIdempotentTables.join(", ")}`
      : `${discoveredTables.length} tables verified`
  );
  check(
    "sql: EVERY CREATE TABLE enables Row Level Security (0 tables without RLS)",
    discoveredTables.length >= 34 && missingRlsTables.length === 0,
    missingRlsTables.length
      ? `missing RLS: ${missingRlsTables.join(", ")}`
      : `${discoveredTables.length}/${discoveredTables.length} RLS enabled`
  );
  check(
    "sql: EVERY CREATE TABLE revokes all from public, anon, authenticated & grants ZERO anon table privileges",
    discoveredTables.length >= 34 && missingRevokeTables.length === 0 && anonGrantedTables.length === 0,
    missingRevokeTables.length || anonGrantedTables.length
      ? `missing revoke=[${missingRevokeTables.join(",")}], anon grants=[${anonGrantedTables.join(",")}]`
      : `${discoveredTables.length}/${discoveredTables.length} locked down`
  );

  // Confirm all 34 core Step 2 + Step 3 + Step 4 + Step 7 tables exist
  const requiredCoreTables = [
    "public.courses",
    "public.user_roles",
    "public.students",
    "public.classes",
    "public.class_access_codes",
    "public.teacher_class_code_vault",
    "public.class_memberships",
    "public.class_guest_grants",
    "public.review_grants",
    "public.review_activity",
    "public.class_code_rate_limits",
    "public.rpc_rate_limits",
    "public.activities",
    "public.activity_families",
    "public.attempts",
    "public.challenge_attempts",
    "public.reward_claims",
    "public.mastery",
    "public.league_evidence",
    "public.player_progress",
    "public.checkpoints",
    "public.checkpoint_attempts",
    "public.diagnostic_results",
    "public.grades",
    "public.teacher_answer_keys",
    "public.grader_cases",
    "public.competitive_audit_log",
    "public.xp_migration_audit",
    // Step 7 Term Projects (6 tables)
    "public.project_definitions",
    "public.project_step_variants",
    "public.project_assignments",
    "public.project_step_submissions",
    "public.project_demo_draws",
    "public.project_data_drops",
  ];
  const discoveredSet = new Set(discoveredTables.map((t) => t.toLowerCase()));
  const missingCore = requiredCoreTables.filter((t) => !discoveredSet.has(t));
  check(
    `sql: all ${requiredCoreTables.length} required Step 2–7 multi-course tables defined (incl. 6 Step 7 project tables)`,
    missingCore.length === 0,
    missingCore.length ? `missing: ${missingCore.join(", ")}` : `${requiredCoreTables.length}/${requiredCoreTables.length} present`
  );
  check(
    "sql: diagnostic_results enforces counts_toward_grade = false (diagnostics never count in course grades)",
    /create\s+table\s+if\s+not\s+exists\s+public\.diagnostic_results[\s\S]{0,1200}counts_toward_grade\s+boolean\s+not\s+null\s+default\s+false\s+check\s*\(\s*counts_toward_grade\s*=\s*false\s*\)/i.test(sql)
  );

  // 6d. pin_hash MUST NEVER be selectable by anon or authenticated
  const studentsTableStart = sql.indexOf("create table if not exists public.students");
  const classesTableStart = sql.indexOf("create table if not exists public.classes");
  const studentsBlock =
    studentsTableStart >= 0 && classesTableStart > studentsTableStart
      ? sql.slice(studentsTableStart, classesTableStart)
      : "";
  const anyGrantOnStudents = [
    ...sql.matchAll(/grant\s+[^;]+\s+on\s+(?:table\s+)?public\.students\s+to\s+[^;]+;/gi),
  ];
  const anyGrantOnPinHash = [
    ...sql.matchAll(/grant\s+[^;]*\bpin_hash\b[^;]*\s+to\s+[^;]+;/gi),
  ];
  const pinHashReturnedInJson = [
    ...sql.matchAll(/['"]pin_hash['"]\s*,/gi),
  ];
  check(
    "sql: public.students & pin_hash are NEVER selectable by anon/authenticated (zero grants, deny-all RLS, zero JSON projection)",
    studentsBlock.length > 0 &&
      /alter\s+table\s+public\.students\s+enable\s+row\s+level\s+security/i.test(studentsBlock) &&
      /revoke\s+all\s+on\s+table\s+public\.students\s+from\s+public,\s*anon,\s*authenticated/i.test(studentsBlock) &&
      /using\s*\(\s*false\s*\)/i.test(studentsBlock) &&
      anyGrantOnStudents.length === 0 &&
      anyGrantOnPinHash.length === 0 &&
      pinHashReturnedInJson.length === 0,
    `grantsOnStudents=${anyGrantOnStudents.length}, grantsOnPinHash=${anyGrantOnPinHash.length}, jsonProjections=${pinHashReturnedInJson.length}`
  );

  // 6e. EVERY SECURITY DEFINER function MUST set search_path = ''
  const fnDecls = [
    ...sql.matchAll(/create\s+or\s+replace\s+function\s+([\w.]+)\s*\([^)]*\)([\s\S]*?)as\s+\$\$/gi),
  ];
  let secDefCount = 0;
  const unsafeSecDef = [];
  for (const m of fnDecls) {
    const fnName = m[1];
    const hdr = m[2];
    if (/security\s+definer/i.test(hdr)) {
      secDefCount++;
      if (!/set\s+search_path\s*=\s*''/i.test(hdr)) {
        unsafeSecDef.push(fnName);
      }
    }
  }
  check(
    "sql: EVERY SECURITY DEFINER function sets search_path = ''",
    secDefCount >= 40 && unsafeSecDef.length === 0,
    unsafeSecDef.length ? `missing search_path: ${unsafeSecDef.join(", ")}` : `${secDefCount}/${secDefCount} SECURITY DEFINER functions verified`
  );

  // 6f. Sensitive tables have ZERO client write grants or write policies
  const noClientWriteTables = [
    "public.player_progress",
    "public.reward_claims",
    "public.challenge_attempts",
    "public.rpc_rate_limits",
    "public.class_code_rate_limits",
    "public.class_guest_grants",
    "public.competitive_audit_log",
    "public.xp_migration_audit",
    "public.students",
    "public.attempts",
    "public.league_evidence",
    "public.checkpoints",
    "public.checkpoint_attempts",
    "public.diagnostic_results",
    "public.grades",
    "public.review_activity",
    "public.project_definitions",
    "public.project_step_variants",
    "public.project_assignments",
    "public.project_step_submissions",
    "public.project_demo_draws",
    "public.project_data_drops",
  ];
  const badWriteTables = [];
  for (const tbl of noClientWriteTables) {
    const esc = tbl.replace(".", "\\.");
    const hasWriteGrant = new RegExp(
      `grant\\s+[^;]*\\b(?:insert|update|delete)\\b[^;]*on\\s+table\\s+${esc}\\s+to\\s+[^;]*(?:anon|authenticated)`,
      "i"
    ).test(sql);
    const hasWritePolicy = new RegExp(
      `create\\s+policy\\s+[^;]+\\s+on\\s+${esc}\\s+for\\s+(?:insert|update|delete)`,
      "i"
    ).test(sql);
    if (hasWriteGrant || hasWritePolicy) badWriteTables.push(tbl);
  }
  check(
    "sql: zero client INSERT/UPDATE/DELETE grants or policies on sensitive progress/reward/audit/identity tables",
    badWriteTables.length === 0,
    badWriteTables.length ? `client writes found on: ${badWriteTables.join(", ")}` : `${noClientWriteTables.length} tables write-locked`
  );

  // 6g. save_player_progress strips XP/League/creditedIds and enforces VERSION_CONFLICT
  const saveIdx = sql.indexOf("create or replace function public.save_player_progress");
  const saveBlock = saveIdx >= 0 ? sql.slice(saveIdx, saveIdx + 7000) : "";
  check(
    "sql: save_player_progress strips client XP/League/creditedIds fields & enforces VERSION_CONFLICT",
    saveIdx >= 0 &&
      /-\s*'xp'/.test(saveBlock) &&
      /-\s*'creditedIds'/.test(saveBlock) &&
      /-\s*'leagueScore'/.test(saveBlock) &&
      /VERSION_CONFLICT/.test(saveBlock)
  );

  // 6h. bcrypt PIN hashing & 5-wrong-PIN lockout enforced
  check(
    "sql: bcrypt PIN hashing (crypt/gen_salt('bf')) & 5-wrong-PIN lockout enforced",
    /gen_salt\(\s*'bf'/i.test(sql) &&
      /crypt\(/i.test(sql) &&
      /locked_until/i.test(sql) &&
      /failed_count/i.test(sql)
  );

  // 6i. Strictly Authenticated-Only & Teacher-Only RPCs MUST NEVER be granted to anon
  const authOnlyRpcs = [
    "public.join_class_with_code",
    "public.link_google_with_pin",
    "public.claim_guest_grant",
    "public.get_my_class_status",
    "public.sync_guest_reward_claims",
    "public.get_vault_status",
    "public.teacher_create_class",
    "public.teacher_set_class_signin_method",
    "public.teacher_set_roster_required",
    "public.teacher_import_roster",
    "public.teacher_reset_roster_pins",
    "public.teacher_get_roster",
    "public.teacher_delete_roster",
    "public.teacher_rotate_class_code",
    "public.teacher_set_enrollment_open",
    "public.teacher_deactivate_class_codes",
    "public.teacher_revoke_guest_grants",
    "public.teacher_get_review_grants",
    "public.teacher_set_review_grant",
    "public.teacher_get_class_overview",
    "public.teacher_get_class_progress",
    "public.teacher_get_league_analytics",
    "public.teacher_recompute_class_league",
    "public.teacher_set_class_calendar",
    "public.teacher_set_checkpoint_policy",
    "public.teacher_set_checkpoint_excused",
    "public.teacher_get_class_pacing_grid",
    // Step 7 Term Projects — 9 teacher-only RPCs (strictly deny anon)
    "public.teacher_set_project_policy",
    "public.teacher_assign_projects_random",
    "public.teacher_assign_student_project",
    "public.teacher_draw_demo_students",
    "public.teacher_mark_demo_absent_and_redraw",
    "public.teacher_score_demo",
    "public.teacher_release_data_drop",
    "public.teacher_score_data_drop",
    "public.teacher_get_project_grid",
  ];
  const badAuthOnlyRpcs = [];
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
    if (!exists || !revoked || !grantedAuth || grantedAnon) {
      badAuthOnlyRpcs.push(`${rpc}(exists=${exists},rev=${revoked},auth=${grantedAuth},anon=${grantedAnon})`);
    }
  }
  check(
    `sql: all ${authOnlyRpcs.length} Auth-Only & Teacher RPCs exist, revoke public/anon, grant authenticated ONLY`,
    badAuthOnlyRpcs.length === 0,
    badAuthOnlyRpcs.length ? badAuthOnlyRpcs.join("; ") : `${authOnlyRpcs.length}/${authOnlyRpcs.length} strictly authenticated-only`
  );

  // 6j. Guest+Auth (PIN + Google) RPCs properly defined and granted to anon, authenticated
  const guestAndAuthRpcs = [
    "public.enter_class_with_code",
    "public.enter_class_with_roster",
    "public.verify_guest_grant",
    "public.verify_session_token",
    "public.load_course_progress",
    "public.save_player_progress",
    "public.roster_get_progress",
    "public.roster_save_progress",
    "public.get_activity_test_harness",
    "public.grade_code_submission",
    "public.grade_quiz_answer",
    "public.grade_bug_line",
    "public.grade_bugbot_input",
    "public.grade_decomposition",
    "public.start_challenge_attempt",
    "public.claim_activity_reward",
    "public.get_class_leaderboard",
    "public.compute_class_calendar_schedule",
    "public.start_checkpoint_attempt",
    "public.submit_checkpoint_attempt",
    "public.submit_placement_diagnostic",
    "public.get_my_course_pacing",
    "public.record_review_activity",
    // Step 7 Term Projects — 4 student RPCs (PIN/Guest + Google Auth)
    "public.get_my_project_status",
    "public.get_project_step_dataset",
    "public.submit_project_step",
    "public.submit_project_data_drop",
  ];
  const badGuestAuthRpcs = [];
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
    if (!exists || !revoked || !grantedBoth) {
      badGuestAuthRpcs.push(`${rpc}(exists=${exists},rev=${revoked},both=${grantedBoth})`);
    }
  }
  check(
    `sql: all ${guestAndAuthRpcs.length} PIN/Guest+Auth RPCs exist, revoke public/anon/auth, grant anon + authenticated`,
    badGuestAuthRpcs.length === 0,
    badGuestAuthRpcs.length ? badGuestAuthRpcs.join("; ") : `${guestAndAuthRpcs.length}/${guestAndAuthRpcs.length} verified`
  );

  // 6k. Step 3 & Step 7 internal private helpers MUST be revoked from public/anon/authenticated and NEVER granted
  const privateServerHelpers = [
    "private.normalize_class_calendar",
    "private.normalize_checkpoint_policy",
    "private.grade_checkpoint_item",
    "private.recompute_student_checkpoint_grade",
    // Step 7 Term Projects private helpers
    "private.normalize_project_policy",
    "private.same_project_json",
    "private.grade_project_output",
    "private.project_step_due_info",
    "private.recompute_student_project_grade",
  ];
  const badPrivateHelpers = [];
  for (const fn of privateServerHelpers) {
    const esc = fn.replace(".", "\\.");
    const exists = new RegExp(`create\\s+or\\s+replace\\s+function\\s+${esc}\\b`, "i").test(sql);
    const revoked = new RegExp(
      `revoke\\s+all\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+from\\s+public,\\s*anon,\\s*authenticated`,
      "i"
    ).test(sql);
    const grantedAny = new RegExp(
      `grant\\s+execute\\s+on\\s+function\\s+${esc}\\([^)]*\\)\\s+to\\s+[^;]*(?:public|anon|authenticated)`,
      "i"
    ).test(sql);
    if (!exists || !revoked || grantedAny) {
      badPrivateHelpers.push(`${fn}(exists=${exists},rev=${revoked},granted=${grantedAny})`);
    }
  }
  check(
    `sql: all ${privateServerHelpers.length} Step 3 & Step 7 private grading/calendar/project helpers revoked from public/anon/authenticated`,
    badPrivateHelpers.length === 0,
    badPrivateHelpers.length ? badPrivateHelpers.join("; ") : `${privateServerHelpers.length}/${privateServerHelpers.length} strictly server-internal`
  );

  // 6l. Zero client clock spoofing (no p_now parameter on any student/teacher Step 3 or Step 7 RPC) & zero client-side grade trust
  const serverClockOnlyRpcs = [
    "public.start_checkpoint_attempt",
    "public.submit_checkpoint_attempt",
    "public.submit_placement_diagnostic",
    "public.get_my_course_pacing",
    "public.teacher_set_class_calendar",
    "public.teacher_set_checkpoint_policy",
    "public.teacher_set_checkpoint_excused",
    "public.teacher_get_class_pacing_grid",
    // Step 7 Term Projects — 4 student + 9 teacher RPCs (server now() ONLY, zero client p_now)
    "public.get_my_project_status",
    "public.get_project_step_dataset",
    "public.submit_project_step",
    "public.submit_project_data_drop",
    "public.teacher_set_project_policy",
    "public.teacher_assign_projects_random",
    "public.teacher_assign_student_project",
    "public.teacher_draw_demo_students",
    "public.teacher_mark_demo_absent_and_redraw",
    "public.teacher_score_demo",
    "public.teacher_release_data_drop",
    "public.teacher_score_data_drop",
    "public.teacher_get_project_grid",
  ];
  const pNowViolations = [];
  for (const rpc of serverClockOnlyRpcs) {
    const esc = rpc.replace(".", "\\.");
    const m = sql.match(new RegExp(`create\\s+or\\s+replace\\s+function\\s+${esc}\\s*\\(([^)]*)\\)`, "i"));
    if (!m || /\bp_now\b/i.test(m[1])) {
      pNowViolations.push(rpc);
    }
  }
  check(
    `sql: ZERO client p_now parameter on all ${serverClockOnlyRpcs.length} Step 3 & Step 7 student/teacher RPCs (server clock now() only)`,
    pNowViolations.length === 0,
    pNowViolations.length ? `p_now found or missing fn: ${pNowViolations.join(", ")}` : `${serverClockOnlyRpcs.length}/${serverClockOnlyRpcs.length} use server now()`
  );

  const subChkStart = sql.indexOf("create or replace function public.submit_checkpoint_attempt");
  const subChkEnd = sql.indexOf("create or replace function public.submit_placement_diagnostic");
  const subChkBlock = subChkStart >= 0 && subChkEnd > subChkStart ? sql.slice(subChkStart, subChkEnd) : "";
  check(
    "sql: submit_checkpoint_attempt grades strictly via private.grade_checkpoint_item + recompute_student_checkpoint_grade (ZERO client score trust)",
    subChkBlock.length > 0 &&
      /private\.grade_checkpoint_item\s*\(/i.test(subChkBlock) &&
      /private\.recompute_student_checkpoint_grade\s*\(/i.test(subChkBlock) &&
      !/p_score|client_score|v_elem\s*->>\s*'(?:score|raw_score|effective_score|grade)'/i.test(subChkBlock),
    "server-authoritative grading verified"
  );

  // 6m. Step 5 write_tests & refactor authoritative server grading & harness secret stripping
  const harnessStart = sql.indexOf("create or replace function public.get_activity_test_harness");
  const harnessEnd = sql.indexOf("create or replace function public.grade_code_submission");
  const harnessBlock = harnessStart >= 0 && harnessEnd > harnessStart ? sql.slice(harnessStart, harnessEnd) : "";
  const gradeCodeStart = harnessEnd;
  const gradeCodeEnd = sql.indexOf("create or replace function public.grade_quiz_answer");
  const gradeCodeBlock = gradeCodeStart >= 0 && gradeCodeEnd > gradeCodeStart ? sql.slice(gradeCodeStart, gradeCodeEnd) : "";

  check(
    "sql: Step 5 get_activity_test_harness handles write_tests & metric rules WITHOUT projecting expected/exp/mis",
    harnessBlock.length > 0 &&
      /write_tests/.test(harnessBlock) &&
      /'kind',\s*'metric'/.test(harnessBlock) &&
      !/'expected'\s*,/.test(harnessBlock) &&
      !/'exp'\s*,/.test(harnessBlock) &&
      !/'mis'\s*,/.test(harnessBlock),
    "write_tests & metric rules stripped of server secrets"
  );
  check(
    "sql: Step 5 grade_code_submission authoritatively grades write_tests (verdict + min_asserts) & refactor metrics (numeric op/limit)",
    gradeCodeBlock.length > 0 &&
      /v_is_write_tests/.test(gradeCodeBlock) &&
      /v_min_asserts/.test(gradeCodeBlock) &&
      /elsif\s+v_kind\s*=\s*'metric'/.test(gradeCodeBlock) &&
      /v_metric_op/.test(gradeCodeBlock),
    "authoritative write_tests & metric grading verified"
  );

  // 6n. Step 6 DSA measure_ops, build_structure & trace_structure secret-stripping & authoritative server grading
  const gradeQuizStart = gradeCodeEnd;
  const gradeQuizEnd = sql.indexOf("create or replace function public.grade_bug_line");
  const gradeQuizBlock = gradeQuizStart >= 0 && gradeQuizEnd > gradeQuizStart ? sql.slice(gradeQuizStart, gradeQuizEnd) : "";

  check(
    "sql: Step 6 get_activity_test_harness handles measure_ops WITHOUT projecting expected_growth_class/budget_mis/growth_mis/exp/mis",
    harnessBlock.length > 0 &&
      /measure_ops/.test(harnessBlock) &&
      /require_growth_class/.test(harnessBlock) &&
      !/^\s*'expected_growth_class'\s*,/m.test(harnessBlock) &&
      !/^\s*'budget_mis'\s*,/m.test(harnessBlock) &&
      !/^\s*'growth_mis'\s*,/m.test(harnessBlock),
    "measure_ops harness strips server secrets"
  );
  check(
    "sql: Step 6 grade_code_submission & grade_quiz_answer authoritatively grade measure_ops (op_budget + growth_class) & trace_structure",
    gradeCodeBlock.length > 0 &&
      /v_is_measure_ops/.test(gradeCodeBlock) &&
      /v_max_ops_budget/.test(gradeCodeBlock) &&
      /v_exp_growth/.test(gradeCodeBlock) &&
      /'growth_class_ok'/.test(gradeCodeBlock) &&
      /'op_budget_ok'/.test(gradeCodeBlock) &&
      gradeQuizBlock.length > 0 &&
      /'trace_structure'/.test(gradeQuizBlock),
    "authoritative measure_ops & trace_structure grading verified"
  );

  // 6o. Step 7 Term Projects secret-stripping & authoritative server grading
  const stripSqlComments = (block) => block.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
  const extractFnBlock = (fnName) => {
    const start = sql.indexOf(`create or replace function ${fnName}`);
    if (start < 0) return "";
    const bodyStart = sql.indexOf("$$", start);
    if (bodyStart < 0) return "";
    const bodyEnd = sql.indexOf("$$", bodyStart + 2);
    if (bodyEnd < 0) return "";
    return sql.slice(start, bodyEnd + 2);
  };

  const projStatusCode = stripSqlComments(extractFnBlock("public.get_my_project_status"));
  const projDatasetCode = stripSqlComments(extractFnBlock("public.get_project_step_dataset"));
  const projSubmitStepCode = stripSqlComments(extractFnBlock("public.submit_project_step"));
  const projSubmitDropCode = stripSqlComments(extractFnBlock("public.submit_project_data_drop"));

  check(
    "sql: Step 7 get_my_project_status & get_project_step_dataset NEVER select or project expected_output or fault_summary",
    projStatusCode.length > 0 &&
      projDatasetCode.length > 0 &&
      !/\bexpected_output\b|\bfault_summary\b/i.test(projStatusCode) &&
      !/\bexpected_output\b|\bfault_summary\b/i.test(projDatasetCode),
    "zero expected_output / fault_summary references in student project read RPCs"
  );

  check(
    "sql: Step 7 submit_project_step & submit_project_data_drop grade strictly server-side via private.grade_project_output + now() (zero client score/pass trust)",
    projSubmitStepCode.length > 0 &&
      projSubmitDropCode.length > 0 &&
      /private\.grade_project_output\s*\(/i.test(projSubmitStepCode) &&
      /private\.recompute_student_project_grade\s*\(/i.test(projSubmitStepCode) &&
      /\bnow\s*\(\s*\)/i.test(projSubmitStepCode) &&
      !/\bp_(?:passed|score|is_late|now)\b/i.test(projSubmitStepCode) &&
      /private\.grade_project_output\s*\(/i.test(projSubmitDropCode) &&
      /\bnow\s*\(\s*\)/i.test(projSubmitDropCode) &&
      !/\bp_(?:passed|score|elapsed_seconds|now)\b/i.test(projSubmitDropCode),
    "server-authoritative project step & live data drop grading verified"
  );
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
const failed = results.filter((r) => !r.pass);
console.log(`\n=== PLATFORM SECURITY SCAN SUMMARY: ${results.length - failed.length}/${results.length} passed ===`);
if (failed.length) {
  console.error("FAILED CHECKS:");
  for (const f of failed) {
    console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
  }
  process.exit(1);
}
