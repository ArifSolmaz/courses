#!/usr/bin/env node
/**
 * PyQuest Arena — Comprehensive Step 1 + Step 2 + Step 3 + Step 4 Multi-Course Platform Playwright E2E Suite
 *
 * Exclusively owned by Platform QA (`tools/platform-tests/e2e-platform.mjs`).
 * Serves the repository on a strict GitHub-Pages-subpath static HTTP server (`/courses/`)
 * and runs headless Chromium against a stateful, contract-faithful mock Supabase backend.
 * Contains ZERO real course answers, solutions, hidden tests, or production keys.
 *
 * Covers:
 *   1. Course Home (`/courses/pyquest/`) & direct course links (`/cp1/`, `/cp2/`, `/dsa/`)
 *      on a static HTTP server (zero 404/console/page errors, zero pre-access lazy loads).
 *   2. Class sign-in methods:
 *      - `'pin'`: hides Google buttons, reveals Student No + 6-digit PIN + live lockout countdown timer;
 *        lockout on one student never blocks a different student on the same shared lab IP.
 *      - `'google'`: hides PIN fields, shows Google sign-in, preserves exact OAuth redirect path
 *        (`/courses/pyquest/cp2/`, `/courses/pyquest/dsa/`).
 *      - `'both'`: shows BOTH Student No + PIN AND Continue with Google.
 *   3. Lab-PC isolation & per-course localStorage separation:
 *      - PIN sign-in clears prior local guest state (zero cross-student merge on shared lab PCs).
 *      - Per-course localStorage keys (`pyquest-platform-*:<courseId>`) never bleed across CP1/CP2/DSA.
 *      - PIN sign-out flushes pending progress cleanly before scrubbing local state & session.
 *   4. Bidirectional Account Linking on `#profile`:
 *      - Google -> Link Student No & PIN (`link_google_with_pin`).
 *      - PIN -> Link Google account (OAuth redirect preservation + PIN confirmation completion card).
 *   5. Teacher Mode (Step 2 Class Access & Roster Manager):
 *      - Course Switcher (`CP1` / `CP2` / `DSA`), Create Class (default `'pin'`),
 *        Sign-in Method segmented control (`PIN` / `Google` / `Both`),
 *        Class List import, roster table rendering, `New PIN`, Print PIN slips
 *        (checks dynamic `/courses/pyquest/<course>/` URL & class code),
 *        PINs CSV & Results CSV (UTF-8 BOM + formula-injection neutralization),
 *        and Delete class list confirmation (`DELETE`, preserving multi-class students).
 *   6. Step 3 Student Self-Paced Engine, Weekly Progress & Server-Graded Checkpoints:
 *      - `"Next for you"` card & 5-tier priority ordering.
 *      - Strict calendar lock enforcement (locked future week shows open date & blocks navigation;
 *        fast student stays in unlocked week's `CHALLENGE`).
 *      - 4-part weekly tabs (`CORE`, `PRACTICE`, `CHALLENGE`, `CHECKPOINT`) inside a week.
 *      - Student Weekly Progress view (`#progress`): `CORE x/y`, plain status label, own checkpoint
 *        scores & server average, catch-up list, review cards due, unlocked challenges, and STRICT
 *        zero-rankings / zero-leaderboard check.
 *      - Server-graded Checkpoint runner (`#checkpoint-2`): start attempt, server variant applied,
 *        submit answers with ZERO client score in payload, server-returned score & misconception display.
 *   7. Step 3 Teacher Mode Calendar & Policy + Pacing & Grades:
 *      - `"Calendar & Policy"` tab: edit & save calendar (`teacher_set_class_calendar`) and policy
 *        (`teacher_set_checkpoint_policy`).
 *      - `"Pacing & Grades"` tab: Student × Week grid, Excuse/Unexcuse with server-recalculated
 *        grade updates, Who Is Behind, Most Common Mistakes, Diagnostic Results per Skill, Review
 *        Activity panels, and Download Pacing & Grades CSV (UTF-8 BOM + formula-injection safe).
 *   8. Step 4 Student Cross-Course Review Access & Prerequisite Jump/Return:
 *      - Course Home separation: `"Your courses"` (DSA) vs `"Review"` (CP1, CP2) with
 *        `"Practice only · All built weeks unlocked"`.
 *      - CP1 Review Mode: banner, all 14 built weeks unlocked, hidden `CHECKPOINT` tab/grades,
 *        `"Review practice is not shown in this course's league"` on `#league`, and `:cp1` vs
 *        `:dsa` localStorage isolation.
 *      - CP2 (unbuilt stub) Review Mode: hides unbuilt weeks cleanly with `"Showing built weeks only"`.
 *      - Prerequisite jump & return flow: DSA diagnostic weak skill (`cp1:lists`) & repeated failure
 *        trigger CP1 review suggestion -> jump shows `"Reviewing ... for DSA"` return bar ->
 *        `record_review_activity` fires on open & solve -> post-solve `"Ready to go back?"` returns to DSA.
 *   9. Step 4 Teacher Mode Review Access & Activity Tracking:
 *      - `#teacher` `"Review Access"` tab renders DSA recommended grants (`CP1`, `CP2`), toggling calls
 *        `teacher_set_review_grant`, `"Enable recommended"` enables remaining recommended courses,
 *        KPI cards + 7-column student table show skills visited & items visited/completed, and
 *        `"Manage review access"` in `"Pacing & Grades"` jumps directly to `"Review Access"`.
 *
 * Usage:
 *   node tools/platform-tests/e2e-platform.mjs [--screenshots-dir /abs/path/outside/repo]
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import readline from "node:readline";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

const MOCK_SUPABASE_HOST = "mock-pyquest-step2.supabase.co";
const MOCK_SUPABASE_ORIGIN = `https://${MOCK_SUPABASE_HOST}`;
const MOCK_SB_STORAGE_KEY = "sb-mock-pyquest-step2-auth-token";
const MOCK_ANON_KEY = "mock_platform_anon_key_step2_qa";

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
  "/packs/cp1/",
  "/packs/cp2/",
  "/packs/dsa/",
];

let SCREENSHOT_DIR = null;
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--screenshots-dir" && process.argv[i + 1]) {
    SCREENSHOT_DIR = path.resolve(process.argv[++i]);
  }
}

const results = [];
const savedScreenshots = [];

function check(name, pass, detail = "") {
  results.push({ name, pass: !!pass, detail });
  console.log(`[${pass ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}

// ---------------------------------------------------------------------------
// Playwright Loader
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

// ---------------------------------------------------------------------------
// Local Real Python 3 PQ_HARNESS Worker (offline-safe, zero mock data for Step 6)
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
  if (!pyBin) throw new Error("Python 3 binary not found for Step 6 E2E PQ_HARNESS bridge");

  const coreSrc = fs.readFileSync(path.join(REPO_ROOT, "pyquest/engine/pyquest-core.js"), "utf8");
  const m = coreSrc.match(/const PQ_HARNESS = ("(?:[^"\\]|\\.)*");/);
  if (!m) throw new Error("Could not extract PQ_HARNESS from pyquest/engine/pyquest-core.js");
  const harnessSrc = JSON.parse(m[1]);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pq-e2e-py-"));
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
    try { next.resolve(JSON.parse(line)); }
    catch (e) { next.reject(e); }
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
      try { proc.stdin.end(); proc.kill("SIGTERM"); } catch {}
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    },
  };
}

// ---------------------------------------------------------------------------
// Strict GitHub-Pages-Subpath Static HTTP Server (`/courses/` -> REPO_ROOT)
// ---------------------------------------------------------------------------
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

function startSubpathServer() {
  const hits = [];
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    if (!urlPath.startsWith("/courses/")) {
      hits.push({ url: urlPath, status: 404 });
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 outside /courses/");
      return;
    }
    let rel = urlPath.slice("/courses/".length);
    if (!rel || rel.endsWith("/")) rel += "index.html";
    const full = path.resolve(REPO_ROOT, rel);
    if (!full.startsWith(REPO_ROOT)) {
      hits.push({ url: urlPath, status: 403 });
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }
    fs.stat(full, (err, st) => {
      if (err) {
        hits.push({ url: urlPath, status: 404 });
        res.writeHead(404);
        res.end("404");
        return;
      }
      const target = st.isDirectory() ? path.join(full, "index.html") : full;
      fs.readFile(target, (err2, data) => {
        if (err2) {
          hits.push({ url: urlPath, status: 404 });
          res.writeHead(404);
          res.end("404");
          return;
        }
        const ext = path.extname(target).toLowerCase();
        hits.push({ url: urlPath, status: 200 });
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
      resolve({
        server,
        port: server.address().port,
        hits,
        clearHits: () => { hits.length = 0; },
      });
    });
  });
}

// ---------------------------------------------------------------------------
// Synthetic JWT & Stateful Contract-Faithful Step 2 Mock Supabase Backend
// ---------------------------------------------------------------------------
function makeFakeJwt(uid, email) {
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  return [
    b64({ alg: "HS256", typ: "JWT" }),
    b64({ aud: "authenticated", role: "authenticated", sub: uid, email, iat: now, exp: now + 7200 }),
    "synthetic-step2-qa-sig",
  ].join(".");
}

function makeFakeSession(uid, email, fullName) {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: makeFakeJwt(uid, email),
    refresh_token: "synthetic-refresh-" + uid,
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

function createStep2MockSupabase() {
  const UIDS = {
    multiGoogle: "11111111-1111-4111-8111-000000000001",
    cp1OnlyGoogle: "11111111-1111-4111-8111-000000000002",
    googleToLink: "11111111-1111-4111-8111-000000000003",
    pinReturnGoogle: "11111111-1111-4111-8111-000000000004",
    dsaReviewGoogle: "11111111-1111-4111-8111-000000000005",
    cp2Step5Google: "11111111-1111-4111-8111-000000000006",
    dsaStep6Google: "11111111-1111-4111-8111-000000000007",
    teacher: "44444444-4444-4444-8444-000000000099",
  };

  const sessions = {
    multiGoogle: makeFakeSession(UIDS.multiGoogle, "deniz.multi@example.test", "Deniz Multi"),
    cp1OnlyGoogle: makeFakeSession(UIDS.cp1OnlyGoogle, "ali.cp1@example.test", "Ali Single"),
    googleToLink: makeFakeSession(UIDS.googleToLink, "zeynep.google@example.test", "Zeynep Kaya"),
    pinReturnGoogle: makeFakeSession(UIDS.pinReturnGoogle, "mert.newgoogle@example.test", "Mert Demir"),
    dsaReviewGoogle: makeFakeSession(UIDS.dsaReviewGoogle, "selin.dsa@example.test", "Selin Arslan"),
    cp2Step5Google: makeFakeSession(UIDS.cp2Step5Google, "emre.cp2@example.test", "Emre Yildiz"),
    dsaStep6Google: makeFakeSession(UIDS.dsaStep6Google, "kerem.dsa@example.test", "Kerem Kaya"),
    teacher: makeFakeSession(UIDS.teacher, "prof.ada@example.test", "Prof. Ada"),
  };

  const roles = new Map([[UIDS.teacher, "teacher"]]);

  // Stateful classes map (keyed by class_id)
  const classes = new Map([
    [
      "cccc0001-0001-4001-8001-000000000001",
      {
        id: "cccc0001-0001-4001-8001-000000000001",
        class_id: "cccc0001-0001-4001-8001-000000000001",
        course_id: "cp1",
        course_key: "CP1",
        display_name: "CP1 — Fall 2025",
        academic_year: "2025-26 Fall",
        sign_in_method: "google",
        roster_required: false,
        enrollment_open: true,
        active: true,
        active_code: "CP1-GOOG-25",
        code_expired: false,
        code_expires_at: null,
        enrolled_count: 30,
        roster_count: 0,
        active_guest_grants: 0,
        review_courses: [],
      },
    ],
    [
      "cccc0002-0002-4002-8002-000000000002",
      {
        id: "cccc0002-0002-4002-8002-000000000002",
        class_id: "cccc0002-0002-4002-8002-000000000002",
        course_id: "cp2",
        course_key: "CP2",
        display_name: "CP2 — Spring PIN Lab",
        academic_year: "2025-26 Spring",
        sign_in_method: "pin",
        roster_required: true,
        enrollment_open: true,
        active: true,
        active_code: "CP2-PIN-26",
        code_expired: false,
        code_expires_at: null,
        enrolled_count: 3,
        roster_count: 3,
        active_guest_grants: 0,
        review_courses: ["cp1"],
      },
    ],
    [
      "cccc0003-0003-4003-8003-000000000003",
      {
        id: "cccc0003-0003-4003-8003-000000000003",
        class_id: "cccc0003-0003-4003-8003-000000000003",
        course_id: "cp2",
        course_key: "CP2",
        display_name: "CP2 — Google Section",
        academic_year: "2025-26 Spring",
        sign_in_method: "google",
        roster_required: false,
        enrollment_open: true,
        active: true,
        active_code: "CP2-GOOG-26",
        code_expired: false,
        code_expires_at: null,
        enrolled_count: 5,
        roster_count: 0,
        active_guest_grants: 0,
        review_courses: ["cp1"],
      },
    ],
    [
      "cccc0004-0004-4004-8004-000000000004",
      {
        id: "cccc0004-0004-4004-8004-000000000004",
        class_id: "cccc0004-0004-4004-8004-000000000004",
        course_id: "dsa",
        course_key: "DSA",
        display_name: "DSA — Hybrid Section",
        academic_year: "2025-26 Spring",
        sign_in_method: "both",
        roster_required: false,
        enrollment_open: true,
        active: true,
        active_code: "DSA-BOTH-26",
        code_expired: false,
        code_expires_at: null,
        enrolled_count: 2,
        roster_count: 1,
        active_guest_grants: 0,
        review_courses: [],
      },
    ],
    [
      "cccc0005-0005-4005-8005-000000000005",
      {
        id: "cccc0005-0005-4005-8005-000000000005",
        class_id: "cccc0005-0005-4005-8005-000000000005",
        course_id: "dsa",
        course_key: "DSA",
        display_name: "DSA — Google Only",
        academic_year: "2025-26 Spring",
        sign_in_method: "google",
        roster_required: false,
        enrollment_open: true,
        active: true,
        active_code: "DSA-GOOG-26",
        code_expired: false,
        code_expires_at: null,
        enrolled_count: 2,
        roster_count: 0,
        active_guest_grants: 0,
        review_courses: [],
      },
    ],
    [
      "cccc0006-0006-4006-8006-000000000006",
      {
        id: "cccc0006-0006-4006-8006-000000000006",
        class_id: "cccc0006-0006-4006-8006-000000000006",
        course_id: "dsa",
        course_key: "DSA",
        display_name: "DSA — Spring Review Lab",
        academic_year: "2025-26 Spring",
        sign_in_method: "google",
        roster_required: false,
        enrollment_open: true,
        active: true,
        active_code: "DSA-REV-26",
        code_expired: false,
        code_expires_at: null,
        enrolled_count: 1,
        roster_count: 0,
        active_guest_grants: 0,
        review_courses: ["cp1", "cp2"],
      },
    ],
  ]);

  // Unified students table (keyed by student_id)
  const students = new Map([
    [
      "s-0001",
      {
        student_id: "s-0001",
        student_no: "2026001",
        full_name: "Ada Yilmaz",
        pin: "482910",
        auth_user_id: null,
        failed_count: 0,
        locked_until: null,
        last_login_at: null,
        classIds: new Set(["cccc0002-0002-4002-8002-000000000002", "cccc0004-0004-4004-8004-000000000004"]),
      },
    ],
    [
      "s-0002",
      {
        student_id: "s-0002",
        student_no: "2026002",
        full_name: "Zeynep Kaya",
        pin: "739104",
        auth_user_id: null,
        failed_count: 0,
        locked_until: null,
        last_login_at: null,
        classIds: new Set(["cccc0002-0002-4002-8002-000000000002"]),
      },
    ],
    [
      "s-0003",
      {
        student_id: "s-0003",
        student_no: "2026003",
        full_name: "Mert Demir",
        pin: "551920",
        auth_user_id: null,
        failed_count: 0,
        locked_until: null,
        last_login_at: null,
        classIds: new Set(["cccc0002-0002-4002-8002-000000000002"]),
      },
    ],
    [
      "s-0004",
      {
        student_id: "s-0004",
        student_no: "2026099",
        full_name: "Lockout Tester",
        pin: "112233",
        auth_user_id: null,
        failed_count: 0,
        locked_until: null,
        last_login_at: null,
        classIds: new Set(["cccc0002-0002-4002-8002-000000000002"]),
      },
    ],
    [
      "s-google-multi",
      {
        student_id: "s-google-multi",
        student_no: null,
        full_name: "Deniz Multi",
        pin: null,
        auth_user_id: UIDS.multiGoogle,
        failed_count: 0,
        locked_until: null,
        last_login_at: new Date().toISOString(),
        classIds: new Set(["cccc0003-0003-4003-8003-000000000003", "cccc0004-0004-4004-8004-000000000004"]),
      },
    ],
    [
      "s-google-cp1",
      {
        student_id: "s-google-cp1",
        student_no: null,
        full_name: "Ali Single",
        pin: null,
        auth_user_id: UIDS.cp1OnlyGoogle,
        failed_count: 0,
        locked_until: null,
        last_login_at: new Date().toISOString(),
        classIds: new Set(["cccc0001-0001-4001-8001-000000000001"]),
      },
    ],
    [
      "s-google-tolink",
      {
        student_id: "s-google-tolink",
        student_no: null,
        full_name: "Zeynep Kaya",
        pin: null,
        auth_user_id: UIDS.googleToLink,
        failed_count: 0,
        locked_until: null,
        last_login_at: new Date().toISOString(),
        classIds: new Set(["cccc0003-0003-4003-8003-000000000003"]),
      },
    ],
    [
      "s-dsa-review",
      {
        student_id: "s-dsa-review",
        student_no: "2026301",
        full_name: "Selin Arslan",
        pin: null,
        auth_user_id: UIDS.dsaReviewGoogle,
        failed_count: 0,
        locked_until: null,
        last_login_at: new Date().toISOString(),
        classIds: new Set(["cccc0006-0006-4006-8006-000000000006"]),
      },
    ],
    [
      "s-cp2-step5",
      {
        student_id: "s-cp2-step5",
        student_no: "2026401",
        full_name: "Emre Yildiz",
        pin: null,
        auth_user_id: UIDS.cp2Step5Google,
        failed_count: 0,
        locked_until: null,
        last_login_at: new Date().toISOString(),
        classIds: new Set(["cccc0003-0003-4003-8003-000000000003"]),
      },
    ],
    [
      "s-dsa-step6",
      {
        student_id: "s-dsa-step6",
        student_no: "2026501",
        full_name: "Kerem Kaya",
        pin: null,
        auth_user_id: UIDS.dsaStep6Google,
        failed_count: 0,
        locked_until: null,
        last_login_at: new Date().toISOString(),
        classIds: new Set(["cccc0006-0006-4006-8006-000000000006"]),
      },
    ],
  ]);

  // Active PIN/roster guest tokens: token -> { student_id, class_id, expires_at }
  const guestTokens = new Map();

  // Per-(student_id, course_id) progress store
  const progressStore = new Map([
    [
      "s-google-cp1:cp1",
      {
        state: {
          v: 1,
          xp: 150,
          name: "Ali Single",
          done: {
            "w1-signpost": true,
            "q-copy-int": true,
            "w1-greeting": true,
            "w1-thermo": true,
            "w1-market": true,
            "q-div-mod": true,
          },
          evidence: {
            "q-copy-int": { solvedAt: Date.now() - 86400000 * 5, attempts: 2, correct: 1 },
            "w1-greeting": { solvedAt: Date.now() - 86400000 * 5, attempts: 1, correct: 1 },
            "w1-thermo": { solvedAt: Date.now() - 3600000 * 2, attempts: 1, correct: 1 },
            "q-div-mod": { solvedAt: Date.now() - 3600000 * 2, attempts: 1, correct: 1 },
          },
          misconceptions: {
            strnum: { count: 2, week: 1, last_at: new Date().toISOString() },
          },
          settings: { onboarded: true },
        },
        version: 2,
        updated_at: new Date().toISOString(),
      },
    ],
    [
      "s-dsa-review:cp1",
      {
        state: {
          v: 1,
          xp: 0,
          name: "Selin Arslan",
          // Pre-mark the 2 alphabetically-earlier Week 6 code items so PQReviewBridge selects
          // the Week 6 Lists quiz (`q-range-len-crash`) for headless open + solve verification.
          done: {
            "c-w06-mm-to-meters": true,
            "c-w06-count-out-of-tol": true,
          },
          evidence: {},
          settings: { onboarded: true },
        },
        version: 1,
        updated_at: new Date().toISOString(),
      },
    ],
  ]);

  // Step 4 per-(student_id, course_id) placement diagnostics (ungraded)
  const studentDiagnostics = new Map([
    [
      "s-dsa-review:dsa",
      [
        {
          diagnostic_id: "dsa-placement-1",
          overall_score: 52,
          skill_scores: { "cp1:lists": { score: 40 } },
          weak_skills: ["cp1:lists"],
          counts_toward_grade: false,
          completed_at: new Date().toISOString(),
        },
      ],
    ],
  ]);

  // Step 4 stateful review_activity records: key `${student_id}:${source_class_id}:${review_course_id}:${item_id}`
  const reviewActivities = new Map();
  const DSA_HYBRID_CLASS_ID = "cccc0004-0004-4004-8004-000000000004";
  const DSA_REVIEW_CLASS_ID = "cccc0006-0006-4006-8006-000000000006";

  const COURSES_META = [
    { id: "cp1", course_key: "CP1", title: "Computer Programming I", tagline: "Learn to program" },
    { id: "cp2", course_key: "CP2", title: "Computer Programming II", tagline: "Build larger programs" },
    { id: "dsa", course_key: "DSA", title: "Data Structures and Algorithms", tagline: "Think algorithmically" },
  ];

  // Seed realistic DSA Hybrid Section students & review activity for Teacher Mode Suite 9
  const dsaTeacherReviewStudents = [
    {
      student_id: "s-dsa-t1",
      student_no: "2026301",
      full_name: "Selin Arslan",
      courses: ["cp1", "cp2"],
      skills_visited: ["list", "dict", "adv_funcs"],
      items_visited: 6,
      completed_count: 4,
      last_activity_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    {
      student_id: "s-dsa-t2",
      student_no: "2026302",
      full_name: "Kerem Yildiz",
      courses: ["cp1"],
      skills_visited: ["list"],
      items_visited: 3,
      completed_count: 2,
      last_activity_at: new Date(Date.now() - 18 * 3600000).toISOString(),
    },
    {
      student_id: "s-dsa-t3",
      student_no: "2026303",
      full_name: "Nehir Demir",
      courses: [],
      skills_visited: [],
      items_visited: 0,
      completed_count: 0,
      last_activity_at: null,
    },
  ];

  const dsaTeacherGridStudents = [
    {
      student_id: "s-dsa-t1",
      student_no: "2026301",
      full_name: "Selin Arslan",
      status_label: "On track",
      behind_weeks: 0,
      missed_core_weeks: [],
      progress_core_by_week: { "1": { done: 4, total: 4 } },
      checkpoints_by_week: {},
      diagnostic: { diagnostic_id: "dsa-diag", overall_score: 72, counts_toward_grade: false },
      review_activity: {
        courses: ["cp1", "cp2"],
        skills_visited: ["list", "dict", "adv_funcs"],
        items_visited: 6,
        completed_count: 4,
        last_activity_at: new Date(Date.now() - 2 * 3600000).toISOString(),
      },
    },
    {
      student_id: "s-dsa-t2",
      student_no: "2026302",
      full_name: "Kerem Yildiz",
      status_label: "On track",
      behind_weeks: 0,
      missed_core_weeks: [],
      progress_core_by_week: { "1": { done: 3, total: 4 } },
      checkpoints_by_week: {},
      diagnostic: { diagnostic_id: "dsa-diag", overall_score: 60, counts_toward_grade: false },
      review_activity: {
        courses: ["cp1"],
        skills_visited: ["list"],
        items_visited: 3,
        completed_count: 2,
        last_activity_at: new Date(Date.now() - 18 * 3600000).toISOString(),
      },
    },
    {
      student_id: "s-dsa-t3",
      student_no: "2026303",
      full_name: "Nehir Demir",
      status_label: "On track",
      behind_weeks: 0,
      missed_core_weeks: [],
      progress_core_by_week: { "1": { done: 4, total: 4 } },
      checkpoints_by_week: {},
      diagnostic: null,
      review_activity: { courses: [], skills_visited: [], items_visited: 0, completed_count: 0, last_activity_at: null },
    },
  ];
  const rpcLog = [];
  const oauthRedirects = [];

  // Step 3 stateful calendars, checkpoint policies, attempts & teacher pacing grid state
  function isoDateOffset(days) {
    const d = new Date(Date.now() + days * 86400000);
    return d.toISOString().slice(0, 10);
  }
  function isoTimeOffsetHours(hours) {
    return new Date(Date.now() + hours * 3600000).toISOString();
  }

  function buildMockSchedule(cal, currentWeekDefault = 2) {
    const totalWeeks = Number(cal?.total_weeks) || 14;
    const examSet = new Set(Array.isArray(cal?.exam_weeks) ? cal.exam_weeks.map(Number) : []);
    const overrides = (cal && cal.week_overrides && typeof cal.week_overrides === "object") ? cal.week_overrides : {};
    const openAll = Boolean(cal && cal.open_all_weeks);
    const hasCal = Boolean(cal && cal.term_start);
    const rows = [];
    for (let w = 1; w <= totalWeeks; w++) {
      const ov = overrides[String(w)] || null;
      const isExam = examSet.has(w);
      let openDate = null;
      let openAt = null;
      let dueDate = null;
      let dueAt = null;
      if (hasCal) {
        if (w === 1) {
          openDate = isoDateOffset(-10);
          openAt = isoTimeOffsetHours(-240);
          dueDate = isoDateOffset(-8);
          dueAt = isoTimeOffsetHours(-192);
        } else if (w === 2) {
          openDate = isoDateOffset(-3);
          openAt = isoTimeOffsetHours(-72);
          dueDate = isoDateOffset(1);
          dueAt = isoTimeOffsetHours(20);
        } else {
          const openOff = (w - 2) * 7 - 2;
          openDate = isoDateOffset(openOff);
          openAt = isoTimeOffsetHours(openOff * 24);
          dueDate = isoDateOffset(openOff + 2);
          dueAt = isoTimeOffsetHours((openOff + 2) * 24);
        }
      }
      const isCurrent = hasCal && w === currentWeekDefault;
      const isPast = hasCal && w < currentWeekDefault;
      const isFuture = hasCal && w > currentWeekDefault;
      let unlocked = !hasCal || w <= currentWeekDefault;
      if (openAll) unlocked = true;
      if (ov === "open") unlocked = true;
      if (ov === "locked") unlocked = false;
      rows.push({
        week: w,
        open_date: openDate,
        open_at: openAt,
        due_date: dueDate,
        due_at: dueAt,
        is_exam_week: isExam,
        override: ov,
        unlocked,
        is_current: isCurrent,
        is_past: isPast,
        is_future: isFuture,
      });
    }
    return rows;
  }

  const CP1_CLASS_ID = "cccc0001-0001-4001-8001-000000000001";
  const classCalendars = new Map([
    [
      CP1_CLASS_ID,
      {
        term_start: isoDateOffset(-10),
        class_days: [1, 3],
        holidays: [],
        exam_weeks: [],
        week_overrides: {},
        open_all_weeks: false,
        total_weeks: 14,
        timezone: "Europe/Istanbul",
      },
    ],
  ]);

  const classPolicies = new Map([
    [
      CP1_CLASS_ID,
      {
        grade_weight_pct: 20,
        late_penalty_pct: 10,
        drop_lowest: 0,
        max_attempts: 2,
        retry_new_variant: true,
      },
    ],
  ]);

  // Student checkpoint attempts & scores for Ali Single (s-google-cp1) in CP1_CLASS_ID
  const studentCheckpoints = new Map([
    [
      `${CP1_CLASS_ID}:s-google-cp1`,
      {
        "1": {
          week: 1,
          status: "submitted",
          attempt_count: 1,
          max_attempts: 2,
          attempts_remaining: 1,
          first_attempt_score: 80,
          best_before_due_score: 80,
          best_after_due_score: null,
          effective_score: 80,
          is_late: false,
          is_missing: false,
          excused: false,
          excused_reason: null,
          due_at: isoTimeOffsetHours(-192),
          first_submitted_at: isoTimeOffsetHours(-200),
          last_submitted_at: isoTimeOffsetHours(-200),
          active_attempt_id: null,
          last_variant_index: 0,
        },
        "2": {
          week: 2,
          status: "not_started",
          attempt_count: 0,
          max_attempts: 2,
          attempts_remaining: 2,
          first_attempt_score: null,
          best_before_due_score: null,
          best_after_due_score: null,
          effective_score: null,
          is_late: false,
          is_missing: false,
          excused: false,
          excused_reason: null,
          due_at: isoTimeOffsetHours(20),
          first_submitted_at: null,
          last_submitted_at: null,
          active_attempt_id: null,
          last_variant_index: null,
        },
      },
    ],
    [
      `${DSA_REVIEW_CLASS_ID}:s-dsa-review`,
      Object.fromEntries(
        [1, 2, 3, 4].map((wk) => [
          String(wk),
          {
            week: wk,
            status: "submitted",
            attempt_count: 1,
            max_attempts: 2,
            attempts_remaining: 1,
            first_attempt_score: 100,
            best_before_due_score: 100,
            best_after_due_score: null,
            effective_score: 100,
            is_late: false,
            is_missing: false,
            excused: false,
            excused_reason: null,
            due_at: null,
            first_submitted_at: isoTimeOffsetHours(-24),
            last_submitted_at: isoTimeOffsetHours(-24),
            active_attempt_id: null,
            last_variant_index: 0,
          },
        ])
      ),
    ],
  ]);

  const activeCheckpointAttempts = new Map(); // attempt_id -> { class_id, course_id, student_id, week, variant_index, attempt_number }
  let nextAttemptSeq = 1;

  function computeServerGradeFromCheckpoints(cpMap, pol, countableWeeks = [1, 2]) {
    const scores = [];
    const excusedWeeks = [];
    const missingWeeks = [];
    for (const wk of countableWeeks) {
      const cp = cpMap[String(wk)];
      if (cp && cp.excused) {
        excusedWeeks.push(wk);
        continue;
      }
      if (cp && cp.effective_score != null) {
        scores.push({ week: wk, score: Number(cp.effective_score) });
      } else if (cp && (cp.is_missing || cp.status === "missing")) {
        missingWeeks.push(wk);
        scores.push({ week: wk, score: 0 });
      }
    }
    const dropN = Math.min(Math.max(0, Number(pol?.drop_lowest) || 0), Math.max(0, scores.length - 1));
    const sorted = scores.slice().sort((a, b) => a.score - b.score || a.week - b.week);
    const dropped = sorted.slice(0, dropN);
    const kept = sorted.slice(dropN);
    const avg = kept.length ? Math.round((kept.reduce((s, r) => s + r.score, 0) / kept.length) * 10) / 10 : null;
    const weightPct = Number(pol?.grade_weight_pct ?? 20);
    const weighted = avg != null ? Math.round((avg * weightPct) / 10) / 10 : null;
    return {
      checkpoint_avg: avg,
      grade_weight_pct: weightPct,
      weighted_grade: weighted,
      weighted_score: weighted,
      max_score: 100,
      countable_count: scores.length,
      kept_count: kept.length,
      dropped_count: dropped.length,
      excused_count: excusedWeeks.length,
      dropped_weeks: dropped.map((d) => d.week),
      excused_weeks: excusedWeeks,
      missing_weeks: missingWeeks,
      computed_at: new Date().toISOString(),
    };
  }

  // Stateful Teacher Pacing Grid roster for CP1_CLASS_ID (server-recomputed on Excuse/Unexcuse)
  const teacherGridStudents = [
    {
      student_id: "s-cp1-on",
      student_no: "2026201",
      full_name: "Elif Aydin",
      status_label: "On track",
      behind_weeks: 0,
      missed_core_weeks: [],
      progress_core_by_week: { "1": { done: 6, total: 6 }, "2": { done: 5, total: 6 } },
      checkpoints_by_week: {
        "1": { week: 1, status: "submitted", effective_score: 95, is_late: false, is_missing: false, excused: false, attempt_count: 1 },
        "2": { week: 2, status: "submitted", effective_score: 90, is_late: false, is_missing: false, excused: false, attempt_count: 1 },
      },
      diagnostic: { diagnostic_id: "cp1-diag", overall_score: 88, counts_toward_grade: false },
      review_activity: { courses: ["cp1"], skills_visited: ["io", "for"], completed_count: 4 },
    },
    {
      student_id: "s-cp1-late",
      student_no: "2026202",
      full_name: "Can Yilmaz",
      status_label: "Catching up",
      behind_weeks: 0,
      missed_core_weeks: [],
      progress_core_by_week: { "1": { done: 6, total: 6 }, "2": { done: 3, total: 6 } },
      checkpoints_by_week: {
        "1": { week: 1, status: "late", effective_score: 80, is_late: true, is_missing: false, excused: false, attempt_count: 1 },
        "2": { week: 2, status: "missing", effective_score: null, is_late: false, is_missing: true, excused: false, attempt_count: 0 },
      },
      diagnostic: { diagnostic_id: "cp1-diag", overall_score: 65, counts_toward_grade: false },
      review_activity: { courses: [], skills_visited: [], completed_count: 0 },
    },
    {
      student_id: "s-cp1-behind",
      student_no: "2026203",
      full_name: "Deniz Kara",
      status_label: "Behind by 1 week",
      behind_weeks: 1,
      missed_core_weeks: [1],
      progress_core_by_week: { "1": { done: 2, total: 6 }, "2": { done: 1, total: 6 } },
      checkpoints_by_week: {
        "1": { week: 1, status: "submitted", effective_score: 50, is_late: false, is_missing: false, excused: false, attempt_count: 2 },
        "2": { week: 2, status: "missing", effective_score: null, is_late: false, is_missing: true, excused: false, attempt_count: 0 },
      },
      diagnostic: { diagnostic_id: "cp1-diag", overall_score: 48, counts_toward_grade: false },
      review_activity: { courses: [], skills_visited: [], completed_count: 0 },
    },
    {
      student_id: "s-cp1-formula",
      student_no: "2026204",
      full_name: "=SUM(1+1) Formula",
      status_label: "On track",
      behind_weeks: 0,
      missed_core_weeks: [],
      progress_core_by_week: { "1": { done: 6, total: 6 }, "2": { done: 6, total: 6 } },
      checkpoints_by_week: {
        "1": { week: 1, status: "submitted", effective_score: 100, is_late: false, is_missing: false, excused: false, attempt_count: 1 },
        "2": { week: 2, status: "submitted", effective_score: 85, is_late: false, is_missing: false, excused: false, attempt_count: 1 },
      },
      diagnostic: { diagnostic_id: "cp1-diag", overall_score: 90, counts_toward_grade: false },
      review_activity: { courses: ["cp1"], skills_visited: ["vars"], completed_count: 2 },
    },
  ];

  function buildTeacherGridResponse(cls) {
    const cal = classCalendars.get(cls.class_id) || {
      term_start: null,
      class_days: [1, 3],
      holidays: [],
      exam_weeks: [],
      week_overrides: {},
      open_all_weeks: false,
      total_weeks: 14,
      timezone: "Europe/Istanbul",
    };
    const pol = classPolicies.get(cls.class_id) || {
      grade_weight_pct: 20,
      late_penalty_pct: 0,
      drop_lowest: 0,
      max_attempts: 2,
      retry_new_variant: true,
    };
    const schedule = buildMockSchedule(cal, 2);
    const hasCal = Boolean(cal && cal.term_start);
    const rows =
      cls.class_id === CP1_CLASS_ID
        ? teacherGridStudents
        : cls.class_id === DSA_HYBRID_CLASS_ID
          ? dsaTeacherGridStudents
          : [];
    let onTrack = 0;
    let catchingUp = 0;
    let behind = 0;
    let missingCnt = 0;
    let excusedCnt = 0;
    const gradeVals = [];

    const enrichedStudents = rows.map((s) => {
      const grade = computeServerGradeFromCheckpoints(s.checkpoints_by_week, pol, [1, 2]);
      if (s.behind_weeks >= 1) behind++;
      else if (String(s.status_label).toLowerCase().includes("catch")) catchingUp++;
      else onTrack++;
      missingCnt += grade.missing_weeks.length;
      excusedCnt += grade.excused_weeks.length;
      if (grade.checkpoint_avg != null) gradeVals.push(grade.checkpoint_avg);
      return { ...s, grade };
    });

    const avgGrade = gradeVals.length
      ? Math.round((gradeVals.reduce((a, b) => a + b, 0) / gradeVals.length) * 10) / 10
      : null;

    return {
      ok: true,
      class_id: cls.class_id,
      course_id: cls.course_id,
      course_key: cls.course_key,
      display_name: cls.display_name,
      academic_year: cls.academic_year,
      has_calendar: hasCal,
      calendar: cal,
      schedule,
      policy: pol,
      current_week: hasCal ? 2 : null,
      review_courses: Array.isArray(cls.review_courses) ? cls.review_courses.slice() : [],
      summary: {
        enrolled_count: enrichedStudents.length,
        on_track_count: onTrack,
        catching_up_count: catchingUp,
        behind_count: behind,
        avg_checkpoint_grade: avgGrade,
        excused_count: excusedCnt,
        missing_count: missingCnt,
      },
      students: enrichedStudents,
      top_misconceptions:
        cls.class_id === CP1_CLASS_ID
          ? [
              { misconception: "strnum", count: 7, students_count: 3, week: 2 },
              { misconception: "offbyone", count: 5, students_count: 2, week: 2 },
            ]
          : [],
      diagnostic_skill_summary:
        cls.class_id === CP1_CLASS_ID
          ? [
              { skill_id: "vars", avg_score: 82, students_tested: 4, weak_student_count: 0 },
              { skill_id: "for", avg_score: 54, students_tested: 4, weak_student_count: 2 },
            ]
          : [],
    };
  }

  let nextPinSeq = 610001;
  function genPin() {
    return String(nextPinSeq++);
  }

  function findStudentByNo(sno) {
    const clean = String(sno || "").trim().toLowerCase();
    for (const st of students.values()) {
      if (st.student_no && st.student_no.toLowerCase() === clean) return st;
    }
    return null;
  }

  function findStudentByAuthUid(uid) {
    if (!uid) return null;
    for (const st of students.values()) {
      if (st.auth_user_id === uid) return st;
    }
    return null;
  }

  function enrolledClassesForStudent(st) {
    if (!st) return [];
    const list = [];
    for (const cid of st.classIds) {
      const cls = classes.get(cid);
      if (cls && cls.active) {
        list.push({
          class_id: cls.class_id,
          course_id: cls.course_id,
          course_key: cls.course_key,
          display_name: cls.display_name,
          academic_year: cls.academic_year,
          sign_in_method: cls.sign_in_method,
          role: "student",
          review_courses: cls.review_courses || [],
        });
      }
    }
    return list;
  }

  function reviewCoursesForStudent(st) {
    const enrolledIds = new Set(enrolledClassesForStudent(st).map((c) => c.course_id));
    const revs = new Set();
    for (const c of enrolledClassesForStudent(st)) {
      for (const r of c.review_courses || []) {
        if (!enrolledIds.has(r)) revs.add(r);
      }
    }
    return [...revs];
  }

  function resolveCaller(headers) {
    const auth = headers["authorization"] || headers["Authorization"] || "";
    const m = /^Bearer\s+(.+)$/i.exec(auth);
    if (!m) return { uid: null, isTeacher: false };
    const parts = m[1].split(".");
    if (parts.length !== 3) return { uid: null, isTeacher: false };
    try {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
      const uid = payload.sub || null;
      return { uid, isTeacher: !!(uid && roles.get(uid) === "teacher") };
    } catch {
      return { uid: null, isTeacher: false };
    }
  }

  async function installOnContext(context, { sessionKey = null, initSessionStorage = null, initLocalStorage = null } = {}) {
    await context.addInitScript(
      ({ supabaseUrl, anonKey, storageKey, sessionObj, extraSess, extraLocal }) => {
        globalThis.PQ_PLATFORM_CONFIG = {
          supabaseUrl,
          supabasePublishableKey: anonKey,
          platformName: "PyQuest Arena",
        };
        if (sessionObj) {
          try { localStorage.setItem(storageKey, JSON.stringify(sessionObj)); } catch {}
        }
        if (extraLocal) {
          for (const [k, v] of Object.entries(extraLocal)) {
            try { localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch {}
          }
        }
        if (extraSess) {
          for (const [k, v] of Object.entries(extraSess)) {
            try { sessionStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch {}
          }
        }
      },
      {
        supabaseUrl: MOCK_SUPABASE_ORIGIN,
        anonKey: MOCK_ANON_KEY,
        storageKey: MOCK_SB_STORAGE_KEY,
        sessionObj: sessionKey ? sessions[sessionKey] : null,
        extraSess: initSessionStorage,
        extraLocal: initLocalStorage,
      }
    );

    await context.route(`${MOCK_SUPABASE_ORIGIN}/**`, async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      const method = req.method().toUpperCase();
      const headers = req.headers();
      const caller = resolveCaller(headers);
      const accept = headers["accept"] || "";
      const wantsSingle = accept.includes("application/vnd.pgrst.object+json");
      const rawBody = req.postData();
      let body = null;
      if (rawBody) {
        try { body = JSON.parse(rawBody); } catch { body = rawBody; }
      }

      const json = (status, data) =>
        route.fulfill({
          status,
          contentType: "application/json",
          headers: { "access-control-allow-origin": "*" },
          body: JSON.stringify(data),
        });

      // Intercept Google OAuth redirect cleanly to record exact redirect_to URL
      if (url.pathname === "/auth/v1/authorize") {
        const provider = url.searchParams.get("provider");
        const redirectTo = url.searchParams.get("redirect_to");
        oauthRedirects.push({ provider, redirectTo, fullUrl: url.href });
        return route.fulfill({
          status: 200,
          contentType: "text/html; charset=utf-8",
          body: `<!doctype html><html><body><h1 id="mock-oauth">Mock Google OAuth</h1><p id="mock-redirect-to">${redirectTo || ""}</p></body></html>`,
        });
      }

      if (url.pathname.startsWith("/auth/v1/")) {
        if (url.pathname.endsWith("/logout")) return route.fulfill({ status: 204, body: "" });
        if (url.pathname.endsWith("/user")) {
          if (!caller.uid) return json(401, { error: "unauthorized" });
          return json(200, { id: caller.uid, role: "authenticated" });
        }
        return json(200, {});
      }

      if (url.pathname.startsWith("/rest/v1/") && !url.pathname.startsWith("/rest/v1/rpc/")) {
        const tbl = url.pathname.slice("/rest/v1/".length);
        if (!caller.uid) return json(401, { code: "42501", message: `anon blocked on ${tbl}` });
        if (tbl === "user_roles") {
          const r = roles.get(caller.uid);
          const rows = r ? [{ role: r }] : [];
          return json(200, wantsSingle ? rows[0] || null : rows);
        }
        if (tbl === "students") {
          return json(403, { code: "42501", message: "direct access to students denied" });
        }
        if (tbl === "player_progress" && method !== "GET") {
          return json(403, { code: "42501", message: "direct writes revoked" });
        }
        return json(200, []);
      }

      if (url.pathname.startsWith("/rest/v1/rpc/")) {
        const rpcName = url.pathname.slice("/rest/v1/rpc/".length);
        rpcLog.push({ rpcName, body, uid: caller.uid });

        // --- get_my_class_status ---
        if (rpcName === "get_my_class_status") {
          if (!caller.uid) return json(401, { error: "auth required" });
          if (caller.isTeacher) {
            const allCls = [...classes.values()];
            return json(200, {
              ok: true,
              is_teacher: true,
              enrolled: true,
              enrollment_required: false,
              classes: allCls,
              enrolled_courses: allCls,
              review_courses: [],
            });
          }
          const st = findStudentByAuthUid(caller.uid);
          if (!st) {
            return json(200, {
              ok: true,
              is_teacher: false,
              enrolled: false,
              enrollment_required: true,
              student_id: null,
              student_no: null,
              full_name: null,
              has_google: true,
              has_pin: false,
              classes: [],
              enrolled_courses: [],
              review_courses: [],
            });
          }
          const enrolled = enrolledClassesForStudent(st);
          const rev = reviewCoursesForStudent(st);
          return json(200, {
            ok: true,
            is_teacher: false,
            enrolled: enrolled.length > 0,
            enrollment_required: enrolled.length === 0,
            student_id: st.student_id,
            student_no: st.student_no,
            full_name: st.full_name,
            has_google: true,
            has_pin: !!st.pin,
            classes: enrolled,
            enrolled_courses: enrolled,
            review_courses: rev,
          });
        }

        // --- enter_class_with_code ---
        if (rpcName === "enter_class_with_code") {
          const code = String(body?.p_code || "").trim();
          const cls = [...classes.values()].find((c) => c.active && c.active_code === code);
          if (!cls) return json(200, { ok: false, error: "That class code is not valid." });
          if (cls.sign_in_method === "pin") {
            return json(200, {
              ok: false,
              needs_roster: true,
              sign_in_method: "pin",
              allow_pin: true,
              allow_google: false,
              class_id: cls.class_id,
              course_id: cls.course_id,
              course_key: cls.course_key,
              display_name: cls.display_name,
              academic_year: cls.academic_year,
              error: "Enter your student number and 6-digit PIN.",
            });
          }
          if (cls.sign_in_method === "google") {
            if (!caller.uid) {
              return json(200, {
                ok: false,
                requires_google: true,
                sign_in_method: "google",
                allow_pin: false,
                allow_google: true,
                class_id: cls.class_id,
                course_id: cls.course_id,
                course_key: cls.course_key,
                display_name: cls.display_name,
                academic_year: cls.academic_year,
                error: "Sign in with Google to join this class.",
              });
            }
            let st = findStudentByAuthUid(caller.uid);
            if (!st) {
              st = {
                student_id: "s-auth-" + caller.uid.slice(-4),
                student_no: null,
                full_name: "Google Student",
                pin: null,
                auth_user_id: caller.uid,
                failed_count: 0,
                locked_until: null,
                last_login_at: new Date().toISOString(),
                classIds: new Set(),
              };
              students.set(st.student_id, st);
            }
            st.classIds.add(cls.class_id);
            return json(200, {
              ok: true,
              mode: "member",
              enrolled: true,
              sign_in_method: cls.sign_in_method,
              student_id: st.student_id,
              class_id: cls.class_id,
              course_id: cls.course_id,
              course_key: cls.course_key,
              display_name: cls.display_name,
              academic_year: cls.academic_year,
              enrolled_courses: enrolledClassesForStudent(st),
              review_courses: reviewCoursesForStudent(st),
            });
          }
          // 'both'
          if (!caller.uid) {
            return json(200, {
              ok: false,
              needs_roster: false,
              requires_google: false,
              sign_in_method: "both",
              allow_pin: true,
              allow_google: true,
              class_id: cls.class_id,
              course_id: cls.course_id,
              course_key: cls.course_key,
              display_name: cls.display_name,
              academic_year: cls.academic_year,
              error: "Sign in with your student number and PIN, or continue with Google.",
            });
          }
          const st = findStudentByAuthUid(caller.uid);
          if (st) st.classIds.add(cls.class_id);
          return json(200, {
            ok: true,
            mode: "member",
            enrolled: true,
            sign_in_method: "both",
            class_id: cls.class_id,
            course_id: cls.course_id,
            course_key: cls.course_key,
            display_name: cls.display_name,
            enrolled_courses: st ? enrolledClassesForStudent(st) : [cls],
            review_courses: st ? reviewCoursesForStudent(st) : [],
          });
        }

        // --- enter_class_with_roster (5 wrong PINs -> 15 min per-student lockout) ---
        if (rpcName === "enter_class_with_roster") {
          const code = String(body?.p_code || "").trim();
          const sno = String(body?.p_student_no || "").trim();
          const pin = String(body?.p_pin || "").trim();
          const cls = [...classes.values()].find((c) => c.active && c.active_code === code);
          if (!cls) return json(200, { ok: false, error: "Invalid class code." });
          if (cls.sign_in_method === "google") {
            return json(200, { ok: false, error: "This class requires Google sign-in." });
          }
          const st = findStudentByNo(sno);
          if (!st || !st.classIds.has(cls.class_id)) {
            return json(200, { ok: false, error: "Student number or PIN did not match." });
          }
          if (st.locked_until && st.locked_until > Date.now()) {
            const retrySecs = Math.ceil((st.locked_until - Date.now()) / 1000);
            return json(200, {
              ok: false,
              locked: true,
              retry_after_seconds: retrySecs,
              error: "Too many wrong PIN attempts.",
            });
          }
          if (st.pin !== pin) {
            st.failed_count += 1;
            if (st.failed_count >= 5) {
              st.locked_until = Date.now() + 15 * 60 * 1000;
              return json(200, {
                ok: false,
                locked: true,
                retry_after_seconds: 900,
                error: "Too many wrong PIN attempts.",
              });
            }
            return json(200, { ok: false, error: "Student number or PIN did not match." });
          }
          st.failed_count = 0;
          st.locked_until = null;
          st.last_login_at = new Date().toISOString();
          const tok = "pin-tok-" + crypto.randomBytes(12).toString("hex");
          const exp = new Date(Date.now() + 7 * 86400 * 1000).toISOString();
          guestTokens.set(tok, { student_id: st.student_id, class_id: cls.class_id, expires_at: exp });
          return json(200, {
            ok: true,
            mode: "guest",
            roster: true,
            student_id: st.student_id,
            student_no: st.student_no,
            full_name: st.full_name,
            has_google: !!st.auth_user_id,
            has_pin: true,
            guest_token: tok,
            expires_at: exp,
            class_id: cls.class_id,
            course_id: cls.course_id,
            course_key: cls.course_key,
            display_name: cls.display_name,
            academic_year: cls.academic_year,
            enrolled_courses: enrolledClassesForStudent(st),
            review_courses: reviewCoursesForStudent(st),
          });
        }

        // --- verify_guest_grant / verify_session_token ---
        if (rpcName === "verify_guest_grant" || rpcName === "verify_session_token") {
          const tok = String(body?.p_guest_token || "");
          const grant = guestTokens.get(tok);
          if (!grant) return json(200, { ok: true, valid: false, reason: "invalid" });
          const st = students.get(grant.student_id);
          const cls = classes.get(grant.class_id);
          if (!st || !cls) return json(200, { ok: true, valid: false, reason: "revoked" });
          return json(200, {
            ok: true,
            valid: true,
            roster: true,
            student_id: st.student_id,
            student_no: st.student_no,
            full_name: st.full_name,
            has_google: !!st.auth_user_id,
            has_pin: !!st.pin,
            class_id: cls.class_id,
            course_id: cls.course_id,
            course_key: cls.course_key,
            display_name: cls.display_name,
            academic_year: cls.academic_year,
            expires_at: grant.expires_at,
            enrolled_courses: enrolledClassesForStudent(st),
            review_courses: reviewCoursesForStudent(st),
          });
        }

        // --- link_google_with_pin ---
        if (rpcName === "link_google_with_pin") {
          if (!caller.uid) return json(401, { error: "auth required" });
          const sno = String(body?.p_student_no || "").trim();
          const pin = String(body?.p_pin || "").trim();
          const target = findStudentByNo(sno);
          if (!target || target.pin !== pin) {
            return json(200, { ok: false, error: "Student number or PIN did not match." });
          }
          // Merge any pre-existing Google-only student memberships into target
          const existingGoogle = findStudentByAuthUid(caller.uid);
          if (existingGoogle && existingGoogle.student_id !== target.student_id) {
            for (const cid of existingGoogle.classIds) target.classIds.add(cid);
            existingGoogle.auth_user_id = null;
          }
          target.auth_user_id = caller.uid;
          return json(200, {
            ok: true,
            linked: true,
            student_id: target.student_id,
            student_no: target.student_no,
            full_name: target.full_name,
            has_google: true,
            has_pin: true,
            enrolled_courses: enrolledClassesForStudent(target),
            review_courses: reviewCoursesForStudent(target),
          });
        }

        // --- load_course_progress & save_player_progress ---
        if (rpcName === "load_course_progress" || rpcName === "roster_get_progress") {
          const courseId = String(body?.p_course_id || body?.p_course_key || "cp1").toLowerCase();
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) {
            return json(200, { ok: true, course_id: courseId, state: {}, state_version: 1, authoritative_xp: 0, authoritative_level: 1, league_score: 0 });
          }
          const key = `${st.student_id}:${courseId}`;
          const saved = progressStore.get(key);
          return json(200, {
            ok: true,
            course_id: courseId,
            is_review: reviewCoursesForStudent(st).includes(courseId),
            state: saved ? saved.state : { settings: { onboarded: true } },
            state_version: saved ? saved.version : 1,
            updated_at: saved ? saved.updated_at : new Date().toISOString(),
            authoritative_xp: 0,
            total_xp: 0,
            authoritative_level: 1,
            level: 1,
            league_score: 0,
            explorer_rank: "Rookie",
            explorer_tier: 1,
          });
        }

        if (rpcName === "save_player_progress" || rpcName === "roster_save_progress") {
          if (caller.isTeacher) return json(200, { ok: true, demo: true });
          const courseId = String(body?.p_course_id || body?.p_course_key || "cp1").toLowerCase();
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "unauthorized" });
          const key = `${st.student_id}:${courseId}`;
          const prev = progressStore.get(key);
          const nextVer = (prev ? prev.version : 1) + 1;
          progressStore.set(key, {
            state: body?.p_state || {},
            version: nextVer,
            updated_at: new Date().toISOString(),
          });
          return json(200, {
            ok: true,
            course_id: courseId,
            state_version: nextVer,
            authoritative_xp: 0,
            authoritative_level: 1,
            league_score: 0,
          });
        }

        // --- Teacher RPCs ---
        if (rpcName === "teacher_get_class_overview") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const filterCourse = body?.p_course_id ? String(body.p_course_id).toLowerCase() : null;
          const out = [...classes.values()]
            .filter((c) => !filterCourse || c.course_id === filterCourse)
            .map((c) => {
              const members = [...students.values()].filter((s) => s.student_no && s.classIds.has(c.class_id));
              return {
                ...c,
                roster_count: members.length,
                progress_summary: { recent_active_7d: members.length, avg_solved: 4 },
              };
            });
          return json(200, { ok: true, classes: out });
        }

        if (rpcName === "teacher_create_class") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cid = String(body?.p_course_id || "cp2").toLowerCase();
          const newId = "cccc" + String(Date.now()).slice(-4) + "-0000-4000-8000-000000000001";
          const method = body?.p_sign_in_method || "pin";
          const cls = {
            id: newId,
            class_id: newId,
            course_id: cid,
            course_key: cid.toUpperCase(),
            display_name: body?.p_display_name || `${cid.toUpperCase()} — New Section`,
            academic_year: body?.p_academic_year || "2025-26 Spring",
            sign_in_method: method,
            roster_required: method === "pin",
            enrollment_open: true,
            active: true,
            active_code: body?.p_initial_code || null,
            code_expired: false,
            code_expires_at: null,
            enrolled_count: 0,
            roster_count: 0,
            active_guest_grants: 0,
            review_courses: [],
          };
          classes.set(newId, cls);
          return json(200, { ok: true, class_id: newId, class: cls });
        }

        if (rpcName === "teacher_set_class_signin_method") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          cls.sign_in_method = body?.p_method || "pin";
          cls.roster_required = cls.sign_in_method === "pin";
          return json(200, { ok: true, class_id: cls.class_id, sign_in_method: cls.sign_in_method });
        }

        if (rpcName === "teacher_import_roster") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const rows = Array.isArray(body?.p_rows) ? body.p_rows : [];
          let inserted = 0;
          let updated = 0;
          let reused = 0;
          const newPins = [];
          for (const row of rows) {
            const sno = String(row.student_no || "").trim();
            const fullName = String(row.full_name || "").trim();
            if (!sno) continue;
            let st = findStudentByNo(sno);
            if (!st) {
              const pin = genPin();
              st = {
                student_id: "s-imp-" + sno,
                student_no: sno,
                full_name: fullName,
                pin,
                auth_user_id: null,
                failed_count: 0,
                locked_until: null,
                last_login_at: null,
                classIds: new Set([cls.class_id]),
              };
              students.set(st.student_id, st);
              inserted++;
              newPins.push({ student_no: sno, full_name: fullName, pin });
            } else {
              if (fullName) st.full_name = fullName;
              const wasInOther = st.classIds.size > 0 && !st.classIds.has(cls.class_id);
              st.classIds.add(cls.class_id);
              if (wasInOther) reused++;
              updated++;
            }
          }
          return json(200, {
            ok: true,
            inserted,
            updated,
            deactivated: 0,
            reused_existing_pin: reused,
            rejected: [],
            new_pins: newPins,
          });
        }

        if (rpcName === "teacher_get_roster") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const list = [...students.values()]
            .filter((s) => s.student_no && s.classIds.has(cls.class_id))
            .map((s) => ({
              student_id: s.student_id,
              student_no: s.student_no,
              full_name: s.full_name,
              active: true,
              has_pin: !!s.pin,
              has_google: !!s.auth_user_id,
              locked: !!(s.locked_until && s.locked_until > Date.now()),
              last_login_at: s.last_login_at,
              xp: s.student_no === "2026001" ? 180 : 40,
              league_score: s.student_no === "2026001" ? 120 : 25,
              explorer_rank: "Rookie",
              solved: s.student_no === "2026001" ? 5 : 1,
              graded_solved: s.student_no === "2026001" ? 5 : 1,
              graded_attempts: s.student_no === "2026001" ? 6 : 2,
              other_active_classes: Math.max(0, s.classIds.size - 1),
            }));
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            course_key: cls.course_key,
            display_name: cls.display_name,
            academic_year: cls.academic_year,
            sign_in_method: cls.sign_in_method,
            roster_required: cls.roster_required,
            students: list,
          });
        }

        if (rpcName === "teacher_reset_roster_pins") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const targets = Array.isArray(body?.p_student_nos) ? body.p_student_nos : [];
          const newPins = [];
          for (const sno of targets) {
            const st = findStudentByNo(sno);
            if (!st || !st.classIds.has(cls.class_id)) continue;
            st.pin = genPin();
            st.failed_count = 0;
            st.locked_until = null;
            // Revoke open tokens for this student
            for (const [tok, g] of [...guestTokens.entries()]) {
              if (g.student_id === st.student_id) guestTokens.delete(tok);
            }
            newPins.push({ student_no: st.student_no, full_name: st.full_name, pin: st.pin });
          }
          return json(200, { ok: true, new_pins: newPins });
        }

        if (rpcName === "teacher_delete_roster") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          if (body?.p_confirm !== "DELETE") {
            return json(200, { ok: false, error: "Confirmation word DELETE is required." });
          }
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          let deleted = 0;
          let purged = 0;
          let preserved = 0;
          for (const st of [...students.values()]) {
            if (!st.student_no || !st.classIds.has(cls.class_id)) continue;
            st.classIds.delete(cls.class_id);
            deleted++;
            if (st.classIds.size > 0 || st.auth_user_id) {
              preserved++;
            } else {
              students.delete(st.student_id);
              purged++;
            }
          }
          return json(200, {
            ok: true,
            deleted,
            purged_students: purged,
            preserved_students: preserved,
            kept_other_classes: preserved,
          });
        }

        if (rpcName === "get_vault_status") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          return json(200, { ok: true, answer_keys_count: 597, grader_cases_count: 270 });
        }

        if (rpcName === "teacher_get_league_analytics") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          return json(200, {
            ok: true,
            summary: { student_count: 3, avg_score: 80, median_score: 80, review_count: 0 },
            students: [],
            audit_summary: { recent_rate_limits: 0, recent_flags: 0 },
          });
        }

        if (rpcName === "get_class_leaderboard") {
          return json(200, { ok: true, entries: [], my_rank: null });
        }

        // --- Step 3 Student & Teacher Pacing / Checkpoint RPCs ---
        if (rpcName === "get_activity_test_harness") {
          // Return tests: null so headless mock E2E never depends on Pyodide WASM CDN
          return json(200, { ok: true, item_id: body?.p_item_id || "", tests: null });
        }

        if (rpcName === "get_my_course_pacing") {
          const cid = String(body?.p_course_id || "cp1").toLowerCase();
          if (caller.isTeacher) {
            const cls = [...classes.values()].find((c) => c.course_id === cid) || null;
            const cal = cls ? classCalendars.get(cls.class_id) || null : null;
            const pol = (cls && classPolicies.get(cls.class_id)) || {
              grade_weight_pct: 20,
              late_penalty_pct: 0,
              drop_lowest: 0,
              max_attempts: 2,
              retry_new_variant: true,
            };
            return json(200, {
              ok: true,
              demo: true,
              course_id: cid,
              class_id: cls ? cls.class_id : null,
              display_name: cls ? cls.display_name : null,
              is_review: false,
              has_calendar: Boolean(cal && cal.term_start),
              calendar: cal,
              schedule: cal ? buildMockSchedule(cal, 2) : [],
              current_week: cal && cal.term_start ? 2 : null,
              policy: pol,
              checkpoints: [],
              checkpoints_by_week: {},
              grade: null,
              diagnostics: [],
            });
          }

          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "unauthorized" });

          const isReview = reviewCoursesForStudent(st).includes(cid);
          const enrolledCls = enrolledClassesForStudent(st).find((c) => c.course_id === cid) || null;
          const classId = isReview ? null : (body?.p_class_id || (enrolledCls ? enrolledCls.class_id : null));
          const cal = classId ? classCalendars.get(classId) || null : null;
          const pol = (classId && classPolicies.get(classId)) || {
            grade_weight_pct: 20,
            late_penalty_pct: 0,
            drop_lowest: 0,
            max_attempts: 2,
            retry_new_variant: true,
          };
          const hasCal = !isReview && Boolean(cal && cal.term_start);
          const schedule = isReview
            ? Array.from({ length: 14 }, (_, idx) => ({
                week: idx + 1,
                open_date: null,
                open_at: null,
                due_date: null,
                due_at: null,
                is_exam_week: false,
                override: null,
                unlocked: true,
                is_current: false,
                is_past: false,
                is_future: false,
              }))
            : hasCal
              ? buildMockSchedule(cal, 2)
              : [];
          const grantingClasses = isReview
            ? enrolledClassesForStudent(st)
                .filter((c) => (c.review_courses || []).includes(cid))
                .map((c) => ({
                  class_id: c.class_id,
                  course_id: c.course_id,
                  course_key: c.course_key,
                  display_name: c.display_name,
                }))
            : [];
          const cpMap = (!isReview && classId && studentCheckpoints.get(`${classId}:${st.student_id}`)) || {};
          const cpList = Object.values(cpMap).sort((a, b) => a.week - b.week);
          const countable = cpList.filter((c) => c.effective_score != null || c.excused || c.is_missing).map((c) => c.week);
          const grade = !isReview && countable.length ? computeServerGradeFromCheckpoints(cpMap, pol, countable) : null;
          const diagnostics = isReview ? [] : (studentDiagnostics.get(`${st.student_id}:${cid}`) || []);

          return json(200, {
            ok: true,
            course_id: cid,
            class_id: classId,
            display_name: enrolledCls ? enrolledCls.display_name : null,
            is_review: isReview,
            has_calendar: hasCal,
            calendar: hasCal ? cal : null,
            schedule,
            current_week: hasCal ? 2 : null,
            policy: pol,
            checkpoints: isReview ? [] : cpList,
            checkpoints_by_week: isReview ? {} : cpMap,
            grade,
            diagnostics,
            granting_classes: grantingClasses,
          });
        }

        if (rpcName === "start_checkpoint_attempt") {
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "unauthorized" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "not_enrolled" });
          const wk = Number(body?.p_week) || 1;
          const cal = classCalendars.get(cls.class_id);
          const sched = cal ? buildMockSchedule(cal, 2) : [];
          const row = sched.find((r) => r.week === wk);
          if (row && !row.unlocked) {
            return json(200, {
              ok: false,
              error: "week_locked",
              open_date: row.open_date,
              open_at: row.open_at,
            });
          }
          const pol = classPolicies.get(cls.class_id) || { max_attempts: 2 };
          const key = `${cls.class_id}:${st.student_id}`;
          if (!studentCheckpoints.has(key)) studentCheckpoints.set(key, {});
          const cpMap = studentCheckpoints.get(key);
          const prev = cpMap[String(wk)] || { attempt_count: 0, max_attempts: pol.max_attempts || 2 };
          if (prev.attempt_count >= (pol.max_attempts || 2)) {
            return json(200, { ok: false, error: "max_attempts_reached", attempts_used: prev.attempt_count, max_attempts: pol.max_attempts || 2 });
          }
          const attemptId = `chk-att-${nextAttemptSeq++}`;
          const variantCount = Math.max(1, Number(body?.p_variant_count) || 3);
          // Server explicitly assigns variant_index = 1 ("Variant 2") when multiple variants exist
          const variantIndex = variantCount >= 2 ? 1 : 0;
          const attemptNum = (prev.attempt_count || 0) + 1;
          activeCheckpointAttempts.set(attemptId, {
            attempt_id: attemptId,
            class_id: cls.class_id,
            course_id: cls.course_id,
            student_id: st.student_id,
            week: wk,
            variant_index: variantIndex,
            attempt_number: attemptNum,
          });
          return json(200, {
            ok: true,
            resumed: false,
            attempt_id: attemptId,
            class_id: cls.class_id,
            course_id: cls.course_id,
            week: wk,
            attempt_number: attemptNum,
            max_attempts: pol.max_attempts || 2,
            attempts_remaining_after_this: Math.max(0, (pol.max_attempts || 2) - attemptNum),
            variant_index: variantIndex,
            variant_seed: `srv-seed-${attemptId}`,
            item_ids: Array.isArray(body?.p_item_ids) ? body.p_item_ids : [],
            due_at: row ? row.due_at : null,
            is_late_now: false,
          });
        }

        if (rpcName === "submit_checkpoint_attempt") {
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "unauthorized" });
          const att = activeCheckpointAttempts.get(body?.p_attempt_id);
          if (!att || att.student_id !== st.student_id) {
            return json(200, { ok: false, error: "invalid_attempt" });
          }
          const subs = Array.isArray(body?.p_submissions) ? body.p_submissions : [];
          // Authoritative server grading: pass all except last item (server returns 75% on 4 items + misconception 'offbyone')
          const totalItems = Math.max(1, subs.length);
          const itemResults = subs.map((sub, idx) => {
            const pass = totalItems === 1 ? true : idx < totalItems - 1;
            return {
              item_id: sub.item_id,
              mode: sub.mode || "quiz",
              correct: pass,
              score: pass ? 100 : 0,
              misconception: pass ? null : "offbyone",
              message: pass ? "Correct (server verified)." : "Review loop/range boundary.",
            };
          });
          const passedItems = itemResults.filter((r) => r.correct).length;
          const rawScore = Math.round((passedItems / totalItems) * 100);
          const effScore = rawScore;

          const pol = classPolicies.get(att.class_id) || { grade_weight_pct: 20, late_penalty_pct: 10, drop_lowest: 0, max_attempts: 2 };
          const key = `${att.class_id}:${st.student_id}`;
          const cpMap = studentCheckpoints.get(key) || {};
          const prev = cpMap[String(att.week)] || {};
          cpMap[String(att.week)] = {
            ...prev,
            week: att.week,
            status: "submitted",
            attempt_count: att.attempt_number,
            max_attempts: pol.max_attempts || 2,
            attempts_remaining: Math.max(0, (pol.max_attempts || 2) - att.attempt_number),
            first_attempt_score: prev.first_attempt_score ?? rawScore,
            best_before_due_score: Math.max(Number(prev.best_before_due_score ?? 0), rawScore),
            effective_score: effScore,
            is_late: false,
            is_missing: false,
            excused: false,
            last_variant_index: att.variant_index,
            last_submitted_at: new Date().toISOString(),
          };
          studentCheckpoints.set(key, cpMap);
          const countable = Object.values(cpMap).filter((c) => c.effective_score != null || c.excused || c.is_missing).map((c) => c.week);
          const gradeSummary = computeServerGradeFromCheckpoints(cpMap, pol, countable);

          return json(200, {
            ok: true,
            attempt_id: att.attempt_id,
            class_id: att.class_id,
            course_id: att.course_id,
            week: att.week,
            raw_score: rawScore,
            effective_score: effScore,
            is_late: false,
            late_penalty_pct: pol.late_penalty_pct || 0,
            attempt_number: att.attempt_number,
            max_attempts: pol.max_attempts || 2,
            attempts_remaining: Math.max(0, (pol.max_attempts || 2) - att.attempt_number),
            submitted_at: new Date().toISOString(),
            due_at: prev.due_at || null,
            passed_items: passedItems,
            total_items: totalItems,
            item_results: itemResults,
            grade_summary: gradeSummary,
          });
        }

        if (rpcName === "submit_placement_diagnostic") {
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "unauthorized" });
          const cid = String(body?.p_course_id || "cp2").toLowerCase();
          const diagId = String(body?.p_diagnostic_id || "cp2-diag-cp1");
          const subs = Array.isArray(body?.p_submissions) ? body.p_submissions : [];
          // Synthetic deterministic mock diagnostic grading (ZERO real answers):
          // marks cp1:loops & cp1:dicts (CP2) or cp1:lists & cp2:adv_funcs (DSA) as weak skills and never touches public.grades
          const simulatedWeakIds = new Set(["cp2-diag-03", "cp2-diag-07", "dsa-diag-04", "dsa-diag-06"]);
          const skillBuckets = {};
          let passed = 0;
          for (const sub of subs) {
            const okItem = !simulatedWeakIds.has(sub?.item_id);
            if (okItem) passed++;
            const sks = Array.isArray(sub?.skills) && sub.skills.length ? sub.skills : ["cp1:variables"];
            for (const sk of sks) {
              const k = String(sk).toLowerCase();
              if (!skillBuckets[k]) skillBuckets[k] = { correct: 0, total: 0, score: 0 };
              skillBuckets[k].total++;
              if (okItem) skillBuckets[k].correct++;
            }
          }
          const weakSkills = [];
          for (const [sk, b] of Object.entries(skillBuckets)) {
            b.score = b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0;
            if (b.score < 70) weakSkills.push(sk);
          }
          const totalItems = subs.length;
          const overallScore = totalItems > 0 ? Math.round((passed / totalItems) * 100) : 0;
          const completedAt = new Date().toISOString();
          const record = {
            diagnostic_id: diagId,
            course_id: cid,
            overall_score: overallScore,
            passed_items: passed,
            total_items: totalItems,
            skill_scores: skillBuckets,
            weak_skills: weakSkills,
            counts_toward_grade: false,
            completed_at: completedAt,
          };
          studentDiagnostics.set(`${st.student_id}:${cid}`, [record]);
          return json(200, { ok: true, ...record });
        }

        if (rpcName === "teacher_get_class_pacing_grid") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          return json(200, buildTeacherGridResponse(cls));
        }

        if (rpcName === "teacher_set_class_calendar") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const nextCal = {
            term_start: body?.p_calendar?.term_start || null,
            class_days: Array.isArray(body?.p_calendar?.class_days) && body.p_calendar.class_days.length ? body.p_calendar.class_days : [1, 3],
            holidays: Array.isArray(body?.p_calendar?.holidays) ? body.p_calendar.holidays : [],
            exam_weeks: Array.isArray(body?.p_calendar?.exam_weeks) ? body.p_calendar.exam_weeks : [],
            week_overrides: (body?.p_calendar?.week_overrides && typeof body.p_calendar.week_overrides === "object") ? body.p_calendar.week_overrides : {},
            open_all_weeks: Boolean(body?.p_calendar?.open_all_weeks),
            total_weeks: Number(body?.p_calendar?.total_weeks) || 14,
            timezone: body?.p_calendar?.timezone || "Europe/Istanbul",
          };
          classCalendars.set(cls.class_id, nextCal);
          const schedule = buildMockSchedule(nextCal, 2);
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            has_calendar: Boolean(nextCal.term_start),
            calendar: nextCal,
            schedule,
            current_week: nextCal.term_start ? 2 : null,
            recomputed_students: cls.class_id === CP1_CLASS_ID ? teacherGridStudents.length : 0,
          });
        }

        if (rpcName === "teacher_set_checkpoint_policy") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const nextPol = {
            grade_weight_pct: Number(body?.p_policy?.grade_weight_pct ?? 20),
            late_penalty_pct: Number(body?.p_policy?.late_penalty_pct ?? 0),
            drop_lowest: Number(body?.p_policy?.drop_lowest ?? 0),
            max_attempts: Number(body?.p_policy?.max_attempts ?? 2),
            retry_new_variant: body?.p_policy?.retry_new_variant !== false,
          };
          classPolicies.set(cls.class_id, nextPol);
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            policy: nextPol,
            recomputed_students: cls.class_id === CP1_CLASS_ID ? teacherGridStudents.length : 0,
          });
        }

        if (rpcName === "teacher_set_checkpoint_excused") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const target = teacherGridStudents.find((s) => s.student_id === body?.p_student_id);
          if (!target) return json(200, { ok: false, error: "Student not found." });
          const wk = String(Number(body?.p_week) || 1);
          const excused = Boolean(body?.p_excused);
          const prev = target.checkpoints_by_week[wk] || {
            week: Number(wk),
            status: "missing",
            effective_score: null,
            is_late: false,
            is_missing: true,
            excused: false,
            attempt_count: 0,
          };
          const updatedCp = {
            ...prev,
            excused,
            excused_reason: body?.p_reason || null,
            status: excused ? "excused" : (prev.attempt_count > 0 ? (prev.is_late ? "late" : "submitted") : "missing"),
            is_missing: excused ? false : (prev.attempt_count === 0),
          };
          target.checkpoints_by_week[wk] = updatedCp;
          const pol = classPolicies.get(cls.class_id) || { grade_weight_pct: 20, drop_lowest: 0 };
          const grade = computeServerGradeFromCheckpoints(target.checkpoints_by_week, pol, [1, 2]);
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            student_id: target.student_id,
            week: Number(wk),
            checkpoint: updatedCp,
            grade,
          });
        }

        // --- Step 4 Cross-Course Review Access, Grading & Activity RPCs ---
        if (rpcName === "grade_quiz_answer") {
          return json(200, {
            ok: true,
            correct: true,
            explanation: "Verified by mock server grader.",
          });
        }

        if (rpcName === "claim_activity_reward") {
          return json(200, {
            ok: true,
            awarded: true,
            already_claimed: false,
            awarded_xp: 30,
            authoritative_xp: 30,
            total_xp: 30,
            authoritative_level: 1,
            level: 1,
            league_score: 0,
            explorer_rank: "Rookie",
            explorer_tier: 1,
          });
        }

        if (rpcName === "record_review_activity") {
          if (caller.isTeacher) {
            return json(200, {
              ok: true,
              demo: true,
              review_course_id: String(body?.p_review_course_id || "").toLowerCase(),
              item_id: String(body?.p_item_id || ""),
              skill_id: body?.p_skill_id || null,
              visited_count: 1,
              completed: Boolean(body?.p_completed),
              last_visited_at: new Date().toISOString(),
              completed_at: body?.p_completed ? new Date().toISOString() : null,
            });
          }
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "class_required", code: "CLASS_REQUIRED" });
          const revCid = String(body?.p_review_course_id || "").trim().toLowerCase();
          const itemId = String(body?.p_item_id || "").trim();
          const skillId = body?.p_skill_id ? String(body.p_skill_id).trim() : null;
          const completed = Boolean(body?.p_completed);
          const enrolled = enrolledClassesForStudent(st);
          const srcCls =
            enrolled.find((c) => body?.p_source_class_id && c.class_id === body.p_source_class_id && (c.review_courses || []).includes(revCid)) ||
            enrolled.find((c) => body?.p_source_course_id && c.course_id === String(body.p_source_course_id).toLowerCase() && (c.review_courses || []).includes(revCid)) ||
            enrolled.find((c) => (c.review_courses || []).includes(revCid)) ||
            null;
          if (!srcCls) {
            return json(200, {
              ok: false,
              error: "review_access_not_granted",
              code: "REVIEW_ACCESS_NOT_GRANTED",
              message: "Review access is not enabled for this course.",
            });
          }
          const nowIso = new Date().toISOString();
          const raKey = `${st.student_id}:${srcCls.class_id}:${revCid}:${itemId}`;
          const prev = reviewActivities.get(raKey);
          const nextRec = {
            student_id: st.student_id,
            source_class_id: srcCls.class_id,
            source_course_id: srcCls.course_id,
            review_course_id: revCid,
            item_id: itemId,
            skill_id: skillId || (prev && prev.skill_id) || null,
            visited_count: (prev ? prev.visited_count : 0) + 1,
            completed: Boolean((prev && prev.completed) || completed),
            last_visited_at: nowIso,
            completed_at: (prev && prev.completed_at) || (completed ? nowIso : null),
          };
          reviewActivities.set(raKey, nextRec);
          return json(200, { ok: true, ...nextRec });
        }

        if (rpcName === "teacher_set_review_grant") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const targetCid = String(body?.p_target_course_id || "").trim().toLowerCase();
          const enabled = Boolean(body?.p_enabled);
          if (!targetCid || targetCid === cls.course_id) {
            return json(200, { ok: false, error: "Cannot grant a course review access to itself." });
          }
          const set = new Set(Array.isArray(cls.review_courses) ? cls.review_courses : []);
          if (enabled) set.add(targetCid);
          else set.delete(targetCid);
          cls.review_courses = [...set].sort();
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            target_course_id: targetCid,
            enabled,
          });
        }

        if (rpcName === "teacher_get_review_grants") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const enabledSet = new Set(Array.isArray(cls.review_courses) ? cls.review_courses : []);
          const grants = COURSES_META
            .filter((co) => co.id !== cls.course_id)
            .map((co) => ({
              target_course_id: co.id,
              course_key: co.course_key,
              title: co.title,
              tagline: co.tagline,
              enabled: enabledSet.has(co.id),
              recommended:
                (cls.course_id === "dsa" && (co.id === "cp1" || co.id === "cp2")) ||
                (cls.course_id === "cp2" && co.id === "cp1"),
            }))
            .sort((a, b) => Number(b.recommended) - Number(a.recommended) || a.target_course_id.localeCompare(b.target_course_id));

          const stuRows = cls.class_id === DSA_HYBRID_CLASS_ID ? dsaTeacherReviewStudents : [];
          const activeCount = stuRows.filter((s) => s.items_visited > 0).length;
          const totalVisited = stuRows.reduce((acc, s) => acc + (s.items_visited || 0), 0);
          const totalCompleted = stuRows.reduce((acc, s) => acc + (s.completed_count || 0), 0);
          const topSkills =
            cls.class_id === DSA_HYBRID_CLASS_ID
              ? [
                  { skill_id: "list", review_course_id: "cp1", students_count: 2, items_visited: 5, completed_count: 4 },
                  { skill_id: "dict", review_course_id: "cp1", students_count: 1, items_visited: 2, completed_count: 1 },
                  { skill_id: "adv_funcs", review_course_id: "cp2", students_count: 1, items_visited: 2, completed_count: 1 },
                ]
              : [];

          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            course_key: cls.course_key,
            display_name: cls.display_name,
            academic_year: cls.academic_year,
            grants,
            summary: {
              active_students_count: activeCount,
              total_items_visited: totalVisited,
              total_items_completed: totalCompleted,
              top_skills: topSkills,
            },
            students: stuRows,
          });
        }

        return json(200, { ok: true });
      }

      return json(404, { error: "mock route not found: " + url.pathname });
    });
  }

  return {
    installOnContext,
    sessions,
    rpcLog,
    oauthRedirects,
    students,
    classes,
    progressStore,
    reviewActivities,
    DSA_HYBRID_CLASS_ID,
    DSA_REVIEW_CLASS_ID,
  };
}

function attachPageMonitors(page) {
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message || String(err));
  });
  return { consoleErrors, pageErrors };
}

async function dismissOnboardingIfOpen(page) {
  await page.evaluate(() => {
    if (globalThis.PQHelp && typeof PQHelp.closeModal === "function") {
      try { PQHelp.closeModal({ restoreFocus: false }); } catch {}
    }
    document.querySelectorAll(".pq-help-backdrop").forEach((el) => el.remove());
  });
}

// ===========================================================================
// MAIN E2E EXECUTION
// ===========================================================================
async function main() {
  const pw = await loadPlaywright();
  const chromium = pw.chromium || pw.default?.chromium;
  if (!chromium) throw new Error("Playwright chromium launcher not available.");

  const executablePath = findChromeExecutable();
  const srv = await startSubpathServer();
  const baseOrigin = `http://127.0.0.1:${srv.port}`;
  const mock = createStep2MockSupabase();

  if (SCREENSHOT_DIR) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }

  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    // -----------------------------------------------------------------------
    // SUITE 1: Course Home & Direct Entry Links on Static HTTP Server (0 404/console/page errors)
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 1: STATIC ENTRY SHELLS & DIRECT LINKS ===");
    const entryPaths = [
      "/courses/pyquest/",
      "/courses/pyquest/cp1/",
      "/courses/pyquest/cp2/",
      "/courses/pyquest/dsa/",
    ];
    for (const p of entryPaths) {
      srv.clearHits();
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}${p}`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-gate-code", { timeout: 10000 });

      const bad404s = srv.hits.filter((h) => h.status !== 200);
      const lazyHits = srv.hits.filter((h) => LAZY_APP_OR_PACK_MARKERS.some((m) => h.url.includes(m)));
      check(
        `entry (${p}): Entrance Gate loads with 0 404s, 0 lazy pack loads, 0 console/page errors`,
        bad404s.length === 0 && lazyHits.length === 0 && mon.consoleErrors.length === 0 && mon.pageErrors.length === 0,
        `hits=${srv.hits.length}, 404s=${bad404s.length}, lazy=${lazyHits.length}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
      );
      await ctx.close();
    }

    // Course Home + Direct Bookmarks for multi-course Google student (CP2 + DSA active, CP1 review)
    {
      srv.clearHits();
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
      await mock.installOnContext(ctx, { sessionKey: "multiGoogle" });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/pyquest/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-your-courses-heading", { timeout: 12000 });
      const homeText = await page.locator("#pq-course-home-root").innerText();
      check(
        "course-home (/courses/pyquest/): shows Your courses (CP2, DSA) & Review (CP1 'Open for review')",
        homeText.includes("Your courses") &&
          homeText.includes("Computer Programming II") &&
          homeText.includes("Data Structures and Algorithms") &&
          homeText.includes("Review") &&
          homeText.includes("Open for review"),
        "Your courses + Review verified"
      );

      // Direct link to /courses/pyquest/dsa/ opens DSA directly with zero CP1-only modes
      await page.goto(`${baseOrigin}/courses/pyquest/dsa/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      const dsaNavText = await page.locator("#pq-app-root nav, #pq-app-root .rail").first().innerText();
      check(
        "direct-link (/courses/pyquest/dsa/): enters DSA directly with DSA-native nav (0 Bug Hunt / CodeBots / Sensor Project)",
        dsaNavText.includes("Structure Lab") &&
          dsaNavText.includes("Algorithm Arena") &&
          !/Bug Hunt|CodeBots|Sensor Project/i.test(dsaNavText),
        "DSA isolated"
      );

      // Direct link to /courses/pyquest/cp1/ opens CP1 (review)
      await page.goto(`${baseOrigin}/courses/pyquest/cp1/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      const cp1Title = await page.title();
      check(
        "direct-link (/courses/pyquest/cp1/): opens CP1 directly with 0 console/page/404 errors",
        cp1Title.includes("CP1") &&
          srv.hits.filter((h) => h.status !== 200).length === 0 &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `title="${cp1Title}"`
      );
      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 2: Class Sign-In Methods ('pin', 'google', 'both') + Lockout + OAuth Redirect Preservation
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 2: SIGN-IN METHODS ('pin' / 'google' / 'both') & LOCKOUT TIMER ===");

    // 2A. 'pin' class: hides Google, shows Student No + PIN + live lockout timer (isolated per student)
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/pyquest/cp2/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-gate-code", { timeout: 10000 });
      await page.fill("#pq-gate-code", "CP2-PIN-26");
      await page.click(".pq-gate-submit");
      await page.waitForSelector("#pq-gate-student-no:visible", { timeout: 10000 });

      const googleBoxHidden = await page.locator(".pq-gate-google-box").evaluate((el) => el.classList.contains("hide"));
      const googleFooterHidden = await page.locator(".pq-gate-google-link").evaluate((el) => el.classList.contains("hide"));
      const pinVisible = await page.locator("#pq-gate-pin").isVisible();
      const btnText = (await page.locator(".pq-gate-submit").innerText()).trim();
      check(
        "signin-method ('pin'): hides Google buttons & shows Student No + 6-digit PIN",
        googleBoxHidden && googleFooterHidden && pinVisible && btnText === "SIGN IN",
        `googleBoxHidden=${googleBoxHidden}, googleFooterHidden=${googleFooterHidden}, btn="${btnText}"`
      );

      // 5 wrong PINs on 2026099 -> triggers 15-minute live lockout countdown timer
      await page.fill("#pq-gate-student-no", "2026099");
      for (let attempt = 1; attempt <= 5; attempt++) {
        await page.fill("#pq-gate-pin", "000000");
        await page.click(".pq-gate-submit");
        if (attempt < 5) {
          await page.waitForSelector("#pq-gate-status.pq-gate-notice", { timeout: 5000 });
        }
      }
      await page.waitForSelector("#pq-gate-lockout:not(.hide)", { timeout: 5000 });
      const lockText1 = (await page.locator("#pq-gate-lockout").innerText()).trim();
      await page.waitForTimeout(1200);
      const lockText2 = (await page.locator("#pq-gate-lockout").innerText()).trim();

      check(
        "signin-method ('pin'): 5 wrong PINs show live ticking lockout countdown timer",
        /15m\s*00s|14m\s*5\ds/.test(lockText1) && lockText1 !== lockText2,
        `t0="${lockText1}" -> t1="${lockText2}"`
      );

      if (SCREENSHOT_DIR) {
        const shotPath = path.join(SCREENSHOT_DIR, "step2-pin-gate.png");
        await page.screenshot({ path: shotPath, fullPage: true });
        savedScreenshots.push(shotPath);
      }

      // Different student on the same shared lab IP (2026001) can still sign in cleanly
      await page.fill("#pq-gate-student-no", "2026001");
      await page.fill("#pq-gate-pin", "482910");
      await page.click(".pq-gate-submit");
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      check(
        "signin-method ('pin'): per-student lockout does NOT block other students on shared lab IP",
        (await page.title()).includes("CP2") && mon.consoleErrors.length === 0 && mon.pageErrors.length === 0,
        `entered title="${await page.title()}"`
      );
      await ctx.close();
    }

    // 2B. 'google' class: hides PIN fields, shows Google sign-in & preserves exact redirect path
    for (const [coursePath, code] of [
      ["/courses/pyquest/cp2/", "CP2-GOOG-26"],
      ["/courses/pyquest/dsa/", "DSA-GOOG-26"],
    ]) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);
      const prevOauthLen = mock.oauthRedirects.length;

      await page.goto(`${baseOrigin}${coursePath}`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-gate-code", { timeout: 10000 });
      await page.fill("#pq-gate-code", code);
      await page.click(".pq-gate-submit");
      await page.waitForSelector(".pq-gate-google-btn:visible", { timeout: 8000 });

      const pinHidden = !(await page.locator("#pq-gate-pin").isVisible());
      const submitHidden = await page.locator(".pq-gate-submit").evaluate((el) => el.classList.contains("hide"));
      await page.click(".pq-gate-google-btn");
      await page.waitForSelector("#mock-oauth", { timeout: 8000 });

      const lastOauth = mock.oauthRedirects[mock.oauthRedirects.length - 1];
      const expectedRedirect = `${baseOrigin}${coursePath}`;
      check(
        `signin-method ('google' on ${coursePath}): shows Google only & preserves exact OAuth redirect_to`,
        pinHidden &&
          submitHidden &&
          mock.oauthRedirects.length > prevOauthLen &&
          lastOauth?.provider === "google" &&
          lastOauth?.redirectTo === expectedRedirect &&
          mon.pageErrors.length === 0,
        `redirect_to="${lastOauth?.redirectTo}"`
      );
      await ctx.close();
    }

    // 2C. 'both' class: shows BOTH Student No + PIN AND Continue with Google
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/pyquest/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-gate-code", { timeout: 10000 });
      await page.fill("#pq-gate-code", "DSA-BOTH-26");
      await page.click(".pq-gate-submit");
      await page.waitForSelector("#pq-gate-student-no:visible", { timeout: 8000 });

      const pinVis = await page.locator("#pq-gate-pin").isVisible();
      const googleVis = await page.locator(".pq-gate-google-btn").isVisible();
      const orVis = await page.locator(".pq-gate-or").isVisible();
      const submitText = (await page.locator(".pq-gate-submit").innerText()).trim();
      check(
        "signin-method ('both'): offers BOTH Student No + PIN AND Continue with Google",
        pinVis && googleVis && orVis && submitText === "SIGN IN WITH PIN" && mon.consoleErrors.length === 0 && mon.pageErrors.length === 0,
        `pin=${pinVis}, google=${googleVis}, or=${orVis}, btn="${submitText}"`
      );
      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 3: Lab-PC Isolation, Per-Course Storage Separation & PIN Sign-Out Flush
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 3: LAB-PC ISOLATION & PER-COURSE STORAGE SEPARATION ===");
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
      await mock.installOnContext(ctx, {
        initLocalStorage: {
          "pyquest-platform-state-v1:cp1": { name: "PRIOR_STUDENT_LEAK", xp: 999, drafts: { leak: "prior_cp1" } },
          "pyquest-platform-guest-v1:cp1": { name: "PRIOR_STUDENT_LEAK", xp: 999 },
          "pyquest-platform-state-v1:cp2": { name: "PRIOR_STUDENT_LEAK", xp: 888, drafts: { leak: "prior_cp2" } },
          "pyquest-platform-state-v1:dsa": { name: "PRIOR_STUDENT_LEAK", xp: 777, drafts: { leak: "prior_dsa" } },
          "pyquest-platform-guest-claims-v1:cp1": [{ id: "leaked-claim" }],
        },
      });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/pyquest/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-gate-code", { timeout: 10000 });
      await page.fill("#pq-gate-code", "CP2-PIN-26");
      await page.click(".pq-gate-submit");
      await page.waitForSelector("#pq-gate-student-no:visible", { timeout: 8000 });
      await page.fill("#pq-gate-student-no", "2026001");
      await page.fill("#pq-gate-pin", "482910");
      await page.click(".pq-gate-submit");

      // Multi-course PIN student (CP2 + DSA + CP1 review) lands on Course Home
      await page.waitForSelector("#pq-your-courses-heading", { timeout: 12000 });
      const whoText = (await page.locator(".pq-courses-who").innerText()).trim();
      const leakAfterLogin = await page.evaluate(() => {
        const hits = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          const v = localStorage.getItem(k) || "";
          if (v.includes("PRIOR_STUDENT_LEAK") || v.includes("leaked-claim")) hits.push(k);
        }
        return hits;
      });
      check(
        "lab-pc-isolation: PIN sign-in clears ALL prior local guest state & shows named status bar",
        leakAfterLogin.length === 0 && whoText.includes("Ada Yilmaz") && whoText.includes("2026001"),
        `who="${whoText.replace(/\n/g, " | ")}", leaks=${leakAfterLogin.length}`
      );

      // Open CP2, save CP2-only draft; switch to DSA, verify no bleed & save DSA-only draft; switch to CP1, verify no bleed
      await page.locator('article[data-course-id="cp2"] button').click();
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page.evaluate(() => {
        PQ.State.s.drafts = Object.assign({}, PQ.State.s.drafts, { "cp2-draft": "ONLY_IN_CP2" });
        PQ.State.persistNow();
      });

      await page.evaluate(() => PQPlatform.showCourseHome());
      await page.waitForSelector("#pq-your-courses-heading", { timeout: 8000 });
      await page.locator('article[data-course-id="dsa"] button').click();
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      const dsaSawCp2 = await page.evaluate(() => !!(PQ.State.s.drafts && PQ.State.s.drafts["cp2-draft"]));
      await page.evaluate(() => {
        PQ.State.s.drafts = Object.assign({}, PQ.State.s.drafts, { "dsa-draft": "ONLY_IN_DSA" });
        PQ.State.persistNow();
      });

      await page.evaluate(() => PQPlatform.showCourseHome());
      await page.waitForSelector("#pq-your-courses-heading", { timeout: 8000 });
      await page.locator('article[data-course-id="cp1"] button').click();
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      const cp1SawOther = await page.evaluate(
        () => !!(PQ.State.s.drafts && (PQ.State.s.drafts["cp2-draft"] || PQ.State.s.drafts["dsa-draft"]))
      );
      await page.evaluate(() => {
        PQ.State.s.drafts = Object.assign({}, PQ.State.s.drafts, { "cp1-draft": "ONLY_IN_CP1" });
        PQ.State.persistNow();
      });

      const storageSnap = await page.evaluate(() => ({
        cp1: localStorage.getItem("pyquest-platform-state-v1:cp1") || "",
        cp2: localStorage.getItem("pyquest-platform-state-v1:cp2") || "",
        dsa: localStorage.getItem("pyquest-platform-state-v1:dsa") || "",
      }));
      check(
        "storage-isolation: per-course localStorage keys (cp1/cp2/dsa) never bleed across courses",
        !dsaSawCp2 &&
          !cp1SawOther &&
          storageSnap.cp1.includes("ONLY_IN_CP1") && !storageSnap.cp1.includes("ONLY_IN_CP2") && !storageSnap.cp1.includes("ONLY_IN_DSA") &&
          storageSnap.cp2.includes("ONLY_IN_CP2") && !storageSnap.cp2.includes("ONLY_IN_DSA") && !storageSnap.cp2.includes("ONLY_IN_CP1") &&
          storageSnap.dsa.includes("ONLY_IN_DSA") && !storageSnap.dsa.includes("ONLY_IN_CP2") && !storageSnap.dsa.includes("ONLY_IN_CP1"),
        "cp1/cp2/dsa strictly isolated"
      );

      // PIN sign-out flushes progress to server & wipes local state/grant cleanly
      const saveCallsBefore = mock.rpcLog.filter(
        (r) => r.rpcName === "save_player_progress" || r.rpcName === "roster_save_progress"
      ).length;
      await page.evaluate(() => PQPlatform.showCourseHome());
      await page.waitForSelector("#pq-your-courses-heading", { timeout: 8000 });
      await page.locator(".pq-courses-account button", { hasText: "Sign out" }).click();
      await page.waitForSelector("#pq-gate-code", { timeout: 10000 });

      const saveCallsAfter = mock.rpcLog.filter(
        (r) => r.rpcName === "save_player_progress" || r.rpcName === "roster_save_progress"
      ).length;
      const leftoverKeys = await page.evaluate(() => {
        const found = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith("pyquest-platform-") && !k.includes("client-id")) found.push(k);
        }
        return found;
      });
      check(
        "pin-signout: flushes course progress to server before scrubbing local state & returning to gate",
        saveCallsAfter > saveCallsBefore && leftoverKeys.length === 0 && mon.consoleErrors.length === 0 && mon.pageErrors.length === 0,
        `flushedCalls=${saveCallsAfter - saveCallsBefore}, leftoverKeys=${leftoverKeys.length}`
      );
      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 4: Bidirectional Account Linking on #profile (Google <-> PIN)
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 4: BIDIRECTIONAL ACCOUNT LINKING ON #profile ===");

    // 4A. Google -> Link Student No & PIN
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
      await mock.installOnContext(ctx, { sessionKey: "googleToLink" });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/pyquest/cp2/#profile`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-account-linking", { timeout: 12000 });
      await dismissOnboardingIfOpen(page);
      const beforeText = await page.locator("#pq-account-linking").innerText();
      check(
        "account-link (Google -> PIN): #profile shows Account Linking form when student number not yet linked",
        beforeText.includes("Student number not linked") &&
          beforeText.includes("Google linked") &&
          (await page.locator("#p-link-student-no").isVisible()) &&
          (await page.locator("#p-link-pin").isVisible()),
        "linking form visible"
      );

      // Wrong PIN rejected cleanly
      await page.fill("#p-link-student-no", "2026002");
      await page.fill("#p-link-pin", "999999");
      await page.click('#pq-account-linking button[type="submit"]');
      await page.waitForSelector("#p-link-msg.note", { timeout: 5000 });
      const errMsg = (await page.locator("#p-link-msg").innerText()).trim();

      // Valid PIN links accounts
      await page.fill("#p-link-pin", "739104");
      await page.click('#pq-account-linking button[type="submit"]');
      await page.waitForFunction(
        () => {
          const el = document.querySelector("#pq-account-linking");
          return el && el.innerText.includes("Student number linked") && el.innerText.includes("2026002");
        },
        { timeout: 8000 }
      );
      const afterText = await page.locator("#pq-account-linking").innerText();
      check(
        "account-link (Google -> PIN): rejects wrong PIN, then links valid Student No + PIN cleanly",
        errMsg.includes("did not match") &&
          afterText.includes("Student number linked · 2026002") &&
          afterText.includes("Google linked") &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        "Google + 2026002 linked"
      );
      await ctx.close();
    }

    // 4B. PIN -> Link Google Account (start OAuth + return PIN confirmation completion)
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      // Sign in via PIN as 2026003 (Mert Demir, unlinked)
      await page.goto(`${baseOrigin}/courses/pyquest/cp2/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-gate-code", { timeout: 10000 });
      await page.fill("#pq-gate-code", "CP2-PIN-26");
      await page.click(".pq-gate-submit");
      await page.waitForSelector("#pq-gate-student-no:visible", { timeout: 8000 });
      await page.fill("#pq-gate-student-no", "2026003");
      await page.fill("#pq-gate-pin", "551920");
      await page.click(".pq-gate-submit");
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });

      // Navigate to #profile and click "Link Google account"
      await dismissOnboardingIfOpen(page);
      await page.evaluate(() => { location.hash = "#profile"; });
      await page.waitForSelector("#pq-account-linking", { timeout: 8000 });
      await dismissOnboardingIfOpen(page);
      const pinProfileText = await page.locator("#pq-account-linking").innerText();
      const linkGoogleBtn = page.locator("#pq-account-linking button", { hasText: "Link Google account" });
      check(
        "account-link (PIN -> Google): #profile shows 'Student number linked · 2026003' & 'Link Google account' button",
        pinProfileText.includes("Student number linked · 2026003") &&
          pinProfileText.includes("Google not linked") &&
          (await linkGoogleBtn.isVisible()),
        "PIN -> Google link button visible"
      );

      const prevOauth = mock.oauthRedirects.length;
      await linkGoogleBtn.click();
      await page.waitForSelector("#mock-oauth", { timeout: 8000 });
      const oauthCall = mock.oauthRedirects[mock.oauthRedirects.length - 1];
      check(
        "account-link (PIN -> Google): clicking 'Link Google account' redirects to Google OAuth with exact course path",
        mock.oauthRedirects.length > prevOauth &&
          oauthCall?.redirectTo === `${baseOrigin}/courses/pyquest/cp2/`,
        `redirect_to="${oauthCall?.redirectTo}"`
      );
      await ctx.close();

      // Simulate OAuth return to /courses/pyquest/cp2/ with newly signed-in Google user + OAuth return metadata
      const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 820 } });
      await mock.installOnContext(ctx2, {
        sessionKey: "pinReturnGoogle",
        initSessionStorage: {
          "pyquest-platform-oauth-return-v1": {
            hash: "#profile",
            guestToken: null,
            courseId: "cp2",
            pendingClassCode: null,
            linkRoster: true,
            linkStudentNo: "2026003",
            ts: Date.now(),
          },
        },
      });
      const page2 = await ctx2.newPage();
      const mon2 = attachPageMonitors(page2);

      await page2.goto(`${baseOrigin}/courses/pyquest/cp2/`, { waitUntil: "networkidle" });
      await page2.waitForSelector("#pq-gate-link-student-no", { timeout: 10000 });
      const prefilledSno = await page2.locator("#pq-gate-link-student-no").inputValue();
      await page2.fill("#pq-gate-link-pin", "551920");
      await page2.click('.pq-gate-submit');
      await page2.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page2.evaluate(() => { location.hash = "#profile"; });
      await page2.waitForSelector("#pq-account-linking", { timeout: 8000 });
      const linkedText = await page2.locator("#pq-account-linking").innerText();

      check(
        "account-link (PIN -> Google return): pre-fills student number, confirms PIN, and completes link on #profile",
        prefilledSno === "2026003" &&
          linkedText.includes("Student number linked · 2026003") &&
          linkedText.includes("Google linked") &&
          mon2.consoleErrors.length === 0 &&
          mon2.pageErrors.length === 0,
        "bidirectional PIN <-> Google link complete"
      );
      await ctx2.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 5: Teacher Mode — Course Switcher, Create Class, Sign-in Method,
    //          Class List Import, Table, New PIN, Print Slips, Formula-Safe CSVs, Delete
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 5: TEACHER MODE (STEP 2 CLASS ACCESS & ROSTER MANAGER) ===");
    {
      const ctx = await browser.newContext({ viewport: { width: 1360, height: 960 }, acceptDownloads: true });
      await mock.installOnContext(ctx, { sessionKey: "teacher" });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/pyquest/cp1/#teacher`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page.waitForSelector("#pq-teacher-course-switcher .pq-course-switcher", { timeout: 12000 });
      await page.waitForSelector("#pq-rail-course-switcher .pq-course-switcher", { timeout: 12000 });

      // 5A. Course Switcher (CP1 -> DSA -> CP2) across Hub & Rail switchers while staying on #teacher
      await page.click('#pq-teacher-course-switcher button:has-text("DSA")');
      await page.waitForSelector('#pq-teacher-course-switcher button[aria-pressed="true"]:has-text("DSA")', { timeout: 10000 });
      const dsaCourseOk = await page.evaluate(() => PQPlatform.getActiveCourseId() === "dsa");

      await page.click('#pq-rail-course-switcher button:has-text("CP2")');
      await page.waitForSelector('#pq-teacher-course-switcher button[aria-pressed="true"]:has-text("CP2")', { timeout: 10000 });
      const cp2CourseOk = await page.evaluate(() => PQPlatform.getActiveCourseId() === "cp2");
      check(
        "teacher-switcher: switches CP1 -> DSA -> CP2 in-place across Hub & Rail switchers while preserving #teacher",
        dsaCourseOk && cp2CourseOk && (await page.evaluate(() => location.hash.includes("teacher"))),
        "switched cleanly"
      );

      // Ensure Class Access tab is visible
      const classAccessTab = page.locator('button[role="tab"], .seg button', { hasText: /Class Access/i }).first();
      if (await classAccessTab.isVisible()) {
        await classAccessTab.click();
      }
      await page.waitForSelector(".pq-create-class-card", { timeout: 10000 });

      // 5B. Create Class form (default 'pin')
      const defaultMethodVal = await page.locator('.pq-create-class-card select[aria-label="Initial sign-in method"]').inputValue();
      await page.fill('.pq-create-class-card input[aria-label="Class display name"]', "CP2 — Section B QA");
      await page.fill('.pq-create-class-card input[aria-label="Academic year or term"]', "2025-26 Spring");
      await page.fill('.pq-create-class-card input[aria-label="Optional initial class code"]', "CP2-SECB-26");
      await page.click('.pq-create-class-card button[type="submit"]');
      await page.waitForFunction(
        () => [...document.querySelectorAll("div.card.stack h3")].some((h) => h.textContent.includes("CP2 — Section B QA")),
        { timeout: 8000 }
      );
      check(
        "teacher-create-class: defaults to 'pin' and creates new CP2 class section with active code",
        defaultMethodVal === "pin" &&
          (await page.evaluate(() => document.body.innerText.includes("CP2 — Section B QA") && document.body.innerText.includes("CP2-SECB-26"))),
        `defaultMethod="${defaultMethodVal}"`
      );

      // Locate the newly created inner class card (div.card.stack with h3 "CP2 — Section B QA")
      const newCard = page.locator("div.card.stack", { has: page.locator("h3", { hasText: "CP2 — Section B QA" }) }).first();

      // 5C. Sign-in Method segmented control (PIN -> Both -> Google -> PIN)
      const segBtn = (m) => newCard.locator(`.pq-signin-seg button[data-signin-method="${m}"]`);
      const initiallyPin = (await segBtn("pin").getAttribute("aria-pressed")) === "true";
      await segBtn("both").click();
      await page.waitForFunction(
        () => {
          const card = [...document.querySelectorAll("div.card.stack")].find((c) => c.querySelector("h3")?.textContent?.includes("CP2 — Section B QA"));
          const b = card?.querySelector('.pq-signin-seg button[data-signin-method="both"]');
          return b && b.getAttribute("aria-pressed") === "true";
        },
        { timeout: 6000 }
      );
      await segBtn("google").click();
      await page.waitForFunction(
        () => {
          const card = [...document.querySelectorAll("div.card.stack")].find((c) => c.querySelector("h3")?.textContent?.includes("CP2 — Section B QA"));
          const b = card?.querySelector('.pq-signin-seg button[data-signin-method="google"]');
          return b && b.getAttribute("aria-pressed") === "true";
        },
        { timeout: 6000 }
      );
      await segBtn("pin").click();
      await page.waitForFunction(
        () => {
          const card = [...document.querySelectorAll("div.card.stack")].find((c) => c.querySelector("h3")?.textContent?.includes("CP2 — Section B QA"));
          const b = card?.querySelector('.pq-signin-seg button[data-signin-method="pin"]');
          return b && b.getAttribute("aria-pressed") === "true";
        },
        { timeout: 6000 }
      );
      check(
        "teacher-signin-method: segmented control switches PIN -> Both -> Google -> PIN via RPC",
        initiallyPin,
        "all 3 methods toggled cleanly"
      );

      // 5D. Class List import (incl. formula-injection payload, Turkish Unicode, and existing multi-class student 2026001)
      const textarea = newCard.locator('textarea[aria-label="Class list to upload"]');
      await textarea.fill("2026101, =SUM(1+1) Formula\n2026102; Ömer; Şahin\n2026001, Ada Yilmaz");
      await newCard.locator("button", { hasText: "Upload class list" }).click();
      await newCard.locator(".pq-roster-table tbody tr").first().waitFor({ timeout: 8000 });

      const tableText = await newCard.locator(".pq-roster-table").innerText();
      const pinsBannerText = await newCard.locator(".pq-roster-pins-banner").innerText();
      check(
        "teacher-roster-import: imports CSV/TSV list, reuses multi-class student PIN, generates new PINs & renders roster table",
        tableText.includes("2026101") &&
          tableText.includes("2026102") &&
          tableText.includes("Ömer Şahin") &&
          tableText.includes("2026001") &&
          tableText.includes("Ada Yilmaz") &&
          pinsBannerText.includes("2 PINs generated"),
        "3 rows rendered, 2 brand-new PINs + 1 reused multi-class PIN"
      );

      // Capture clean visual screenshot of Teacher Mode Class Access + Roster Table
      if (SCREENSHOT_DIR) {
        await newCard.scrollIntoViewIfNeeded();
        const shotPath = path.join(SCREENSHOT_DIR, "step2-teacher-roster.png");
        await page.screenshot({ path: shotPath, fullPage: false });
        savedScreenshots.push(shotPath);
      }

      // 5E. Download PINs CSV (UTF-8 BOM + formula-injection neutralization on =SUM(1+1))
      const [pinsDownload] = await Promise.all([
        page.waitForEvent("download"),
        newCard.locator("button", { hasText: "Download PINs (CSV)" }).click(),
      ]);
      const pinsBuf = fs.readFileSync(await pinsDownload.path());
      const pinsHasBom = pinsBuf[0] === 0xef && pinsBuf[1] === 0xbb && pinsBuf[2] === 0xbf;
      const pinsCsvStr = pinsBuf.toString("utf8").replace(/^\uFEFF/, "");
      check(
        "teacher-csv (PINs): UTF-8 BOM + formula-injection neutralized ('=SUM...) + Turkish Unicode intact",
        pinsHasBom &&
          pinsCsvStr.includes("student_no,full_name,pin") &&
          pinsCsvStr.includes("'=SUM(1+1) Formula") &&
          pinsCsvStr.includes("Ömer Şahin"),
        `bom=${pinsHasBom}, filename=${pinsDownload.suggestedFilename()}`
      );

      // 5F. New PIN button on 2026102
      page.once("dialog", (d) => d.accept());
      const omerRow = newCard.locator(".pq-roster-table tbody tr", { hasText: "2026102" });
      await omerRow.locator("button", { hasText: "New PIN" }).click();
      await page.waitForFunction(
        () => document.body.innerText.includes("New PIN for Ömer Şahin"),
        { timeout: 6000 }
      );
      check(
        "teacher-new-pin: 'New PIN' resets student PIN & displays one-time banner",
        await newCard.locator(".pq-roster-pins-banner", { hasText: "New PIN for Ömer Şahin" }).isVisible(),
        "New PIN banner shown"
      );

      // 5G. Print PIN slips: verify popup HTML carries dynamic /courses/pyquest/cp2/ URL, class code, student no & PIN
      const [popup] = await Promise.all([
        ctx.waitForEvent("page"),
        newCard.locator("button", { hasText: "Print PIN slips" }).click(),
      ]);
      await popup.waitForLoadState("domcontentloaded");
      const slipHtml = await popup.content();
      const expectedCourseUrl = `${baseOrigin}/courses/pyquest/cp2/`;
      check(
        "teacher-print-slips: renders printable sheet with dynamic /courses/pyquest/cp2/ URL, class code, student no & PIN",
        slipHtml.includes(expectedCourseUrl) &&
          !slipHtml.includes("fall/cp1/pyquest") &&
          slipHtml.includes("CP2-SECB-26") &&
          slipHtml.includes("2026102") &&
          slipHtml.includes("Ömer Şahin") &&
          /<b class="pin">\d{6}<\/b>/.test(slipHtml),
        `url="${expectedCourseUrl}", code="CP2-SECB-26"`
      );
      await popup.close();

      // 5H. Download Results CSV (UTF-8 BOM + formula-injection neutralization)
      const [resultsDownload] = await Promise.all([
        page.waitForEvent("download"),
        newCard.locator("button", { hasText: "Download results (CSV)" }).click(),
      ]);
      const resBuf = fs.readFileSync(await resultsDownload.path());
      const resHasBom = resBuf[0] === 0xef && resBuf[1] === 0xbb && resBuf[2] === 0xbf;
      const resCsvStr = resBuf.toString("utf8").replace(/^\uFEFF/, "");
      check(
        "teacher-csv (Results): UTF-8 BOM + formula-injection neutralized + per-class stats exported",
        resHasBom &&
          resCsvStr.includes("student_no,full_name,active,last_sign_in,graded_solved,graded_attempts,items_done,xp") &&
          resCsvStr.includes("'=SUM(1+1) Formula") &&
          resCsvStr.includes("Ömer Şahin") &&
          resCsvStr.includes("Ada Yilmaz"),
        `bom=${resHasBom}, filename=${resultsDownload.suggestedFilename()}`
      );

      // 5I. Delete class list: rejects wrong word, accepts DELETE, preserves multi-class student
      page.once("dialog", (d) => d.accept("WRONG"));
      await newCard.locator("button", { hasText: "Delete class list" }).click();
      await page.waitForFunction(
        () => document.body.innerText.includes("Confirmation word DELETE is required"),
        { timeout: 6000 }
      );
      page.once("dialog", (d) => d.accept("DELETE"));
      await newCard.locator("button", { hasText: "Delete class list" }).click();
      await page.waitForFunction(
        () => document.body.innerText.includes("Removed 3 students from this class") && document.body.innerText.includes("kept their PIN"),
        { timeout: 6000 }
      );
      const adaStillExists = [...mock.students.values()].some((s) => s.student_no === "2026001");
      const omerPurged = ![...mock.students.values()].some((s) => s.student_no === "2026102");
      check(
        "teacher-delete-roster: requires DELETE confirmation, purges single-class students & preserves multi-class student",
        adaStillExists && omerPurged && mon.consoleErrors.length === 0 && mon.pageErrors.length === 0,
        `multiClassPreserved=${adaStillExists}, singleClassPurged=${omerPurged}`
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 6: Step 3 Student Self-Paced Engine, 4-Part Weeks, Weekly Progress
    //          (Zero Rankings) & Server-Graded Checkpoint Runner
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 6: STEP 3 STUDENT PACING, 4-PART WEEKS, #progress & SERVER CHECKPOINTS ===");
    {
      const ctx = await browser.newContext({ viewport: { width: 1360, height: 920 } });
      await mock.installOnContext(ctx, { sessionKey: "cp1OnlyGoogle" });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/pyquest/cp1/#home`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await dismissOnboardingIfOpen(page);
      // Wait for async get_my_course_pacing to hydrate the "Next for you" card with Priority 1 checkpoint
      await page.waitForSelector('.pq-next-card[data-pq-next-kind="checkpoint"]', { timeout: 10000 });

      // 6A. "Next for you" card & 5-tier priority ordering verification
      const nextCardText = await page.locator(".pq-next-card").innerText();
      const stripText = await page.locator(".pq-progress-strip").innerText();
      const priorityAudit = await page.evaluate(() => {
        const basePacing = PQCloud.getCachedPacing("cp1");
        const w1Parts = PQPacing.getWeekParts(1, { state: PQ.State.s });
        const w2Parts = PQPacing.getWeekParts(2, { state: PQ.State.s });

        // Tier 1: open checkpoint due soon
        const t1 = PQPacing.pickNextForYou({ state: PQ.State.s, pacing: basePacing }).primary;

        // Tier 2: checkpoint submitted -> unfinished current week CORE
        const p2 = JSON.parse(JSON.stringify(basePacing));
        p2.checkpoints_by_week["2"].status = "submitted";
        p2.checkpoints_by_week["2"].attempt_count = 1;
        p2.checkpoints_by_week["2"].effective_score = 90;
        p2.checkpoints = Object.values(p2.checkpoints_by_week);
        const t2 = PQPacing.pickNextForYou({ state: PQ.State.s, pacing: p2 }).primary;

        // Tier 3: current Week 2 CORE finished -> missed earlier Week 1 CORE (catch-up)
        const st3 = JSON.parse(JSON.stringify(PQ.State.s));
        for (const it of w2Parts.core) {
          st3.done[it.id] = true;
          st3.done[PQPacing.canonicalIdOf(it)] = true;
        }
        const t3 = PQPacing.pickNextForYou({ state: st3, pacing: p2 }).primary;

        // Tier 4: Week 1 & Week 2 CORE finished, recorded misconception present -> review card
        const st4 = JSON.parse(JSON.stringify(st3));
        for (const it of w1Parts.core) {
          st4.done[it.id] = true;
          st4.done[PQPacing.canonicalIdOf(it)] = true;
        }
        st4.misconceptions = { strnum: { count: 2, week: 1, last_at: new Date().toISOString() } };
        const prog4 = PQPacing.computeStudentProgress({ state: st4, pacing: p2 });
        const t4 = prog4.nextForYou.primary;

        // Tier 5 (Fast student): Week 1 & 2 CORE + PRACTICE done & freshly mastered today (no misconceptions/weak skills/overdue spaced review)
        // -> must route into unlocked Week 2 CHALLENGE (NEVER Week 3+!)
        const st5 = JSON.parse(JSON.stringify(st4));
        st5.misconceptions = {};
        st5.mis = {};
        const nowMs = Date.now();
        st5.evidence = {};
        for (const it of [...w1Parts.core, ...w2Parts.core, ...w1Parts.practice, ...w2Parts.practice]) {
          st5.done[it.id] = true;
          const ck = PQPacing.canonicalIdOf(it);
          st5.done[ck] = true;
          st5.evidence[it.id] = { solvedAt: nowMs, attempts: 1, correct: 1, firstTry: true };
          st5.evidence[ck] = { solvedAt: nowMs, attempts: 1, correct: 1, firstTry: true };
        }
        const prog5 = PQPacing.computeStudentProgress({ state: st5, pacing: p2 });
        const t5 = prog5.nextForYou.primary;
        const anyLockedChallenge = prog5.unlockedChallenges.some((c) => c.week > 2);

        // Also check plain status labels across states
        const statusBehind = PQPacing.computeStudentProgress({ state: PQ.State.s, pacing: basePacing }).statusLabel;
        const statusOnTrack = prog5.statusLabel;
        const stCatch = JSON.parse(JSON.stringify(st4));
        // Clear 1 item in current Week 2 CORE (both done & evidence) while Week 2 checkpoint is due soon -> "Catching up"
        const firstW2 = w2Parts.core[0];
        if (firstW2) {
          const ckW2 = PQPacing.canonicalIdOf(firstW2);
          delete stCatch.done[firstW2.id];
          delete stCatch.done[ckW2];
          if (stCatch.evidence) {
            delete stCatch.evidence[firstW2.id];
            delete stCatch.evidence[ckW2];
          }
        }
        const statusCatchingUp = PQPacing.computeStudentProgress({ state: stCatch, pacing: basePacing }).statusLabel;

        return {
          t1: t1 ? { kind: t1.kind, week: t1.week } : null,
          t2: t2 ? { kind: t2.kind, week: t2.week } : null,
          t3: t3 ? { kind: t3.kind, week: t3.week } : null,
          t4: t4 ? { kind: t4.kind, week: t4.week } : null,
          t5: t5 ? { kind: t5.kind, week: t5.week } : null,
          anyLockedChallenge,
          statusBehind,
          statusCatchingUp,
          statusOnTrack,
        };
      });

      check(
        'step3-next-for-you: renders "Next for you" card & enforces exact 5-tier priority order (Checkpoint -> Cur CORE -> Catch-up -> Review -> Practice/Challenge)',
        /next for you/i.test(nextCardText) &&
          nextCardText.includes("Week 2 Checkpoint") &&
          stripText.includes("Week 2 CORE") &&
          stripText.includes("Behind by 1 week") &&
          priorityAudit.t1?.kind === "checkpoint" && priorityAudit.t1?.week === 2 &&
          priorityAudit.t2?.kind === "core" && priorityAudit.t2?.week === 2 &&
          priorityAudit.t3?.kind === "catchup" && priorityAudit.t3?.week === 1 &&
          priorityAudit.t4?.kind === "review" &&
          priorityAudit.t5?.kind === "challenge" && priorityAudit.t5?.week === 2 &&
          !priorityAudit.anyLockedChallenge,
        `tiers=[${priorityAudit.t1?.kind}:W${priorityAudit.t1?.week}, ${priorityAudit.t2?.kind}:W${priorityAudit.t2?.week}, ${priorityAudit.t3?.kind}:W${priorityAudit.t3?.week}, ${priorityAudit.t4?.kind}, ${priorityAudit.t5?.kind}:W${priorityAudit.t5?.week}]`
      );

      // 6B. Strict Calendar Lock Enforcement (future Week 3 shows open date, blocks direct navigation, fast student stays in unlocked W2 CHALLENGE)
      const w3Node = page.locator('[data-pq-week="3"]');
      const w3UnlockedAttr = await w3Node.getAttribute("data-pq-unlocked");
      const w3TagName = await w3Node.evaluate((el) => el.tagName.toLowerCase());
      const w3Text = await w3Node.innerText();
      const w3WorldId = await page.evaluate(() => (PQC.worlds[2] ? PQC.worlds[2].id : "w3"));

      await page.evaluate((wid) => { location.hash = "#world-" + wid; }, w3WorldId);
      await page.waitForFunction(() => document.body.innerText.includes("Week 3 is not open yet"), { timeout: 6000 });
      const lockedWorldText = await page.locator("#main").innerText();

      await page.evaluate(() => { location.hash = "#checkpoint-3"; });
      await page.waitForFunction(() => document.body.innerText.includes("Week 3 is not open yet"), { timeout: 6000 });
      const lockedChkText = await page.locator("#main").innerText();

      check(
        "step3-calendar-lock: Week 3 shows scheduled open date, blocks #world-w3 & #checkpoint-3, and fast student never sees locked future weeks",
        w3UnlockedAttr === "false" &&
          w3TagName === "button" &&
          /Opens\s+[A-Z][a-z]{2}\s+\d+/.test(w3Text) &&
          lockedWorldText.includes("Week 3 is not open yet") &&
          lockedWorldText.includes("Scheduled to open on") &&
          /go to week 2/i.test(lockedWorldText) &&
          lockedChkText.includes("Week 3 is not open yet") &&
          !priorityAudit.anyLockedChallenge,
        `w3Label="${w3Text.replace(/\s+/g, " ").trim().slice(0, 80)}"`
      );

      // 6C. 4-Part Weekly Tabs (CORE, PRACTICE, CHALLENGE, CHECKPOINT) inside unlocked Week 2
      const w2WorldId = await page.evaluate(() => (PQC.worlds[1] ? PQC.worlds[1].id : "w2"));
      await page.evaluate((wid) => { location.hash = "#world-" + wid; }, w2WorldId);
      await page.waitForSelector(".pq-part-tabs", { timeout: 8000 });
      const hasAll4Tabs = await page.evaluate(() => {
        const tabs = [...document.querySelectorAll(".pq-part-tabs [data-pq-part-tab]")].map((b) => b.dataset.pqPartTab);
        return ["core", "practice", "challenge", "checkpoint"].every((t) => tabs.includes(t));
      });
      await page.click('.pq-part-tabs [data-pq-part-tab="core"]');
      const coreTabTxt = await page.locator("#main").innerText();
      await page.click('.pq-part-tabs [data-pq-part-tab="practice"]');
      const pracTabTxt = await page.locator("#main").innerText();
      await page.click('.pq-part-tabs [data-pq-part-tab="challenge"]');
      const chalTabTxt = await page.locator("#main").innerText();
      await page.click('.pq-part-tabs [data-pq-part-tab="checkpoint"]');
      const chkTabTxt = await page.locator("#main").innerText();

      check(
        "step3-4part-tabs: Week 2 renders interactive CORE, PRACTICE, CHALLENGE & CHECKPOINT tabs",
        hasAll4Tabs &&
          /CORE:/i.test(coreTabTxt) &&
          /PRACTICE:/i.test(pracTabTxt) &&
          /CHALLENGE:/i.test(chalTabTxt) &&
          /Week 2\s*·\s*Graded Checkpoint/i.test(chkTabTxt) &&
          /Start Checkpoint/i.test(chkTabTxt),
        "all 4 weekly part tabs verified"
      );

      // 6D. Student Weekly Progress View (#progress) — CORE x/y, plain status labels, own scores, catch-up, review, challenges & ZERO rankings
      await page.evaluate(() => { location.hash = "#progress"; });
      await page.waitForSelector(".pq-progress-view", { timeout: 8000 });
      const progressText = await page.locator(".pq-progress-view").innerText();
      const progressTableAudit = await page.evaluate(() => {
        const root = document.querySelector(".pq-progress-view");
        const tables = [...root.querySelectorAll("table")];
        const headers = tables.map((t) => [...t.querySelectorAll("th")].map((th) => th.textContent.trim()));
        return { tableCount: tables.length, headers };
      });
      const forbiddenRankingRe = /\b(?:leaderboard|class rank|rankings|top students|rank\s*#)\b/i;
      const otherStudentNames = ["Ada Yilmaz", "Zeynep Kaya", "Mert Demir", "Deniz Multi", "Elif Aydin", "Can Yilmaz"];
      const leakedPeer = otherStudentNames.find((n) => progressText.includes(n));

      check(
        "step3-student-progress (#progress): displays CORE x/y, plain status labels, own checkpoint scores & server avg, catch-up, review, challenges & STRICT ZERO rankings",
        /next for you/i.test(progressText) &&
          /CORE\s+\d+\/\d+/i.test(progressText) &&
          progressText.includes("Behind by 1 week") &&
          priorityAudit.statusBehind === "Behind by 1 week" &&
          priorityAudit.statusCatchingUp === "Catching up" &&
          priorityAudit.statusOnTrack === "On track" &&
          /My Checkpoint Scores/i.test(progressText) &&
          progressText.includes("80.0%") &&
          progressText.includes("80%") &&
          /Catch-up list/i.test(progressText) &&
          /Review cards due/i.test(progressText) &&
          /Unlocked challenges/i.test(progressText) &&
          !forbiddenRankingRe.test(progressText) &&
          !leakedPeer &&
          progressTableAudit.tableCount === 1 &&
          !progressTableAudit.headers[0].some((h) => /rank|student/i.test(h)),
        `statusLabels=[${priorityAudit.statusOnTrack}, ${priorityAudit.statusCatchingUp}, ${priorityAudit.statusBehind}], tables=${progressTableAudit.tableCount}, peerLeak=${leakedPeer || "none"}`
      );

      if (SCREENSHOT_DIR) {
        await page.evaluate(() => window.scrollTo(0, 0));
        const shotPath = path.join(SCREENSHOT_DIR, "step3-student-pacing.png");
        await page.screenshot({ path: shotPath, fullPage: true });
        savedScreenshots.push(shotPath);
      }

      // 6E. Server-Graded Checkpoint Runner (#checkpoint-2): start attempt -> server variant -> submit with ZERO client score -> display server score
      await page.evaluate(() => { location.hash = "#checkpoint-2"; });
      await page.waitForSelector('[data-pq-start-checkpoint="true"]', { timeout: 8000 });
      const rpcCountBeforeStart = mock.rpcLog.length;
      await page.click('[data-pq-start-checkpoint="true"]');
      await page.waitForSelector('[data-pq-submit-checkpoint="true"]', { timeout: 8000 });

      const runnerText = await page.locator(".pq-checkpoint-runner").innerText();
      const renderedItemIds = await page.evaluate(() =>
        [...document.querySelectorAll(".pq-chk-item")].map((el) => el.dataset.pqChkItemId)
      );
      const expectedVariant1Ids = await page.evaluate(() => {
        const spec = PQPacing.getWeekCheckpointSpec(2, { state: PQ.State.s });
        return spec.getItemsForVariant(1).map((it) => PQPacing.canonicalIdOf(it));
      });

      // Answer each rendered item cleanly in the DOM
      const itemCards = page.locator(".pq-chk-item");
      const itemCount = await itemCards.count();
      for (let i = 0; i < itemCount; i++) {
        const card = itemCards.nth(i);
        const optBtn = card.locator("button.opt").first();
        if (await optBtn.isVisible().catch(() => false)) {
          await optBtn.click();
          continue;
        }
        const lineBtn = card.locator(".cv-ln, [data-line]").first();
        if (await lineBtn.isVisible().catch(() => false)) {
          await lineBtn.click();
          continue;
        }
        const stepBtn = card.locator("button", { hasText: /^\+\s/ }).first();
        if (await stepBtn.isVisible().catch(() => false)) {
          await stepBtn.click();
        }
      }

      await page.click('[data-pq-submit-checkpoint="true"]');
      await page.waitForSelector('[data-pq-chk-graded="true"]', { timeout: 10000 });
      const gradedText = await page.locator('[data-pq-chk-graded="true"]').innerText();

      const recentRpcs = mock.rpcLog.slice(rpcCountBeforeStart);
      const startRpc = recentRpcs.find((r) => r.rpcName === "start_checkpoint_attempt");
      const submitRpc = recentRpcs.find((r) => r.rpcName === "submit_checkpoint_attempt");
      const forbiddenPayloadKeys = new Set([
        "score",
        "raw_score",
        "effective_score",
        "grade",
        "passed",
        "correct",
        "points",
        "xp",
        "p_now",
      ]);
      const foundForbiddenInPayload = [];
      const walkPayload = (val, pth = "") => {
        if (!val || typeof val !== "object") return;
        if (Array.isArray(val)) {
          val.forEach((v, idx) => walkPayload(v, `${pth}[${idx}]`));
          return;
        }
        for (const [k, v] of Object.entries(val)) {
          if (forbiddenPayloadKeys.has(k)) foundForbiddenInPayload.push(`${pth}.${k}`);
          walkPayload(v, `${pth}.${k}`);
        }
      };
      if (submitRpc && submitRpc.body) walkPayload(submitRpc.body, "body");

      const misRecorded = await page.evaluate(() => Boolean(PQ.State.s.misconceptions && PQ.State.s.misconceptions.offbyone));

      check(
        "step3-checkpoint-runner (#checkpoint-2): applies server Variant 2, sends ZERO client score in payload, displays server score & records server misconception",
        Boolean(startRpc) &&
          Boolean(submitRpc) &&
          /Variant 2/i.test(runnerText) &&
          JSON.stringify(renderedItemIds) === JSON.stringify(expectedVariant1Ids) &&
          foundForbiddenInPayload.length === 0 &&
          Array.isArray(submitRpc.body?.p_submissions) &&
          submitRpc.body.p_submissions.length === expectedVariant1Ids.length &&
          /Graded on server/i.test(gradedText) &&
          gradedText.includes("75%") &&
          gradedText.includes("3 of 4 passed") &&
          gradedText.includes("77.5%") &&
          misRecorded &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `variant2Items=${renderedItemIds.length}, forbiddenKeys=${foundForbiddenInPayload.length}, misRecorded=${misRecorded}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 7: Step 3 Teacher Mode — Pacing & Grades Grid, Excuse/Unexcuse,
    //          Analytics Panels, Formula-Safe CSV & Calendar / Policy Editor
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 7: STEP 3 TEACHER MODE (PACING & GRADES + CALENDAR & POLICY) ===");
    {
      const ctx = await browser.newContext({ viewport: { width: 1400, height: 960 }, acceptDownloads: true });
      await mock.installOnContext(ctx, { sessionKey: "teacher" });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/pyquest/cp1/#teacher`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page.waitForSelector('button[role="tab"]:has-text("Pacing & Grades")', { timeout: 10000 });

      // 7A. Teacher Mode "Pacing & Grades" tab — Student x Week Grid + Panels + Screenshot
      await page.click('button[role="tab"]:has-text("Pacing & Grades")');
      await page.waitForSelector(".pq-pacing-grid tbody tr", { timeout: 10000 });

      const pacingRootText = await page.locator(".pq-teacher-pacing").innerText();
      const behindText = await page.locator(".pq-pacing-behind-panel").innerText();
      const mistakesText = await page.locator(".pq-pacing-mistakes-panel").innerText();
      const diagText = await page.locator(".pq-pacing-diagnostic-panel").innerText();
      const reviewText = await page.locator(".pq-pacing-review-panel").innerText();

      check(
        'step3-teacher-pacing-panels: renders Student × Week grid, KPIs, "Who Is Behind", "Most Common Mistakes", "Diagnostic Results per Skill" & "Review Activity"',
        pacingRootText.includes("Elif Aydin") &&
          pacingRootText.includes("Can Yilmaz") &&
          pacingRootText.includes("Deniz Kara") &&
          pacingRootText.includes("CORE 6/6") &&
          /Checkpoint Grade \(%\)/i.test(pacingRootText) &&
          behindText.includes("Who Is Behind") &&
          behindText.includes("Deniz Kara") &&
          behindText.includes("W1 (2/6)") &&
          mistakesText.includes("Most Common Mistakes This Week") &&
          mistakesText.includes("Text versus numbers") &&
          mistakesText.includes("Off-by-one ranges") &&
          diagText.includes("Diagnostic Results per Skill") &&
          diagText.includes("Ungraded") &&
          diagText.includes("82%") &&
          diagText.includes("54%") &&
          reviewText.includes("Review Activity in Other Courses") &&
          reviewText.includes("Elif Aydin") &&
          reviewText.includes("4 review items done"),
        "grid + all 4 analytics panels verified"
      );

      if (SCREENSHOT_DIR) {
        await page.evaluate(() => window.scrollTo(0, 0));
        const shotPath = path.join(SCREENSHOT_DIR, "step3-teacher-grid.png");
        await page.screenshot({ path: shotPath, fullPage: true });
        savedScreenshots.push(shotPath);
      }

      // 7B. Excuse & Unexcuse on Can Yilmaz (s-cp1-late) Week 2 -> server recalculates grade 40% <-> 80%
      const canGradeCell = page.locator('tr[data-pacing-student="s-cp1-late"] td[data-col="checkpoint-grade"]');
      const beforeGradeTxt = (await canGradeCell.innerText()).trim();
      const excuseBtn = page.locator('button[data-excuse-student="s-cp1-late"][data-excuse-week="2"]');
      const beforeBtnTxt = (await excuseBtn.textContent()).trim();

      await excuseBtn.click();
      await page.waitForFunction(
        () => {
          const cell = document.querySelector('tr[data-pacing-student="s-cp1-late"] td[data-col="checkpoint-grade"]');
          const btn = document.querySelector('button[data-excuse-student="s-cp1-late"][data-excuse-week="2"]');
          return cell && cell.textContent.includes("80%") && btn && btn.textContent.trim() === "Unexcuse";
        },
        { timeout: 8000 }
      );
      const afterExcuseGradeTxt = (await canGradeCell.innerText()).trim();

      await page.locator('button[data-excuse-student="s-cp1-late"][data-excuse-week="2"]').click();
      await page.waitForFunction(
        () => {
          const cell = document.querySelector('tr[data-pacing-student="s-cp1-late"] td[data-col="checkpoint-grade"]');
          const btn = document.querySelector('button[data-excuse-student="s-cp1-late"][data-excuse-week="2"]');
          return cell && cell.textContent.includes("40%") && btn && btn.textContent.trim() === "Excuse";
        },
        { timeout: 8000 }
      );
      const afterUnexcuseGradeTxt = (await canGradeCell.innerText()).trim();

      check(
        "step3-teacher-excuse: Excuse/Unexcuse calls teacher_set_checkpoint_excused & updates server-recalculated grade (40% -> 80% -> 40%)",
        beforeBtnTxt === "Excuse" &&
          beforeGradeTxt.includes("40%") &&
          afterExcuseGradeTxt.includes("80%") &&
          afterUnexcuseGradeTxt.includes("40%"),
        `before="${beforeGradeTxt.replace(/\s+/g, " ")}" -> excused="${afterExcuseGradeTxt.replace(/\s+/g, " ")}" -> unexcused="${afterUnexcuseGradeTxt.replace(/\s+/g, " ")}"`
      );

      // 7C. Download Pacing & Grades CSV (UTF-8 BOM + formula-injection neutralization)
      const [pacingCsvDownload] = await Promise.all([
        page.waitForEvent("download"),
        page.click('button[data-action="download-pacing-csv"]'),
      ]);
      const pacingCsvBuf = fs.readFileSync(await pacingCsvDownload.path());
      const pacingHasBom = pacingCsvBuf[0] === 0xef && pacingCsvBuf[1] === 0xbb && pacingCsvBuf[2] === 0xbf;
      const pacingCsvStr = pacingCsvBuf.toString("utf8").replace(/^\uFEFF/, "");

      check(
        "step3-teacher-pacing-csv: UTF-8 BOM + formula-injection neutralized ('=SUM...) + W1..W14 core/checkpoint & server grade columns",
        pacingHasBom &&
          pacingCsvStr.includes("student_no,full_name,status,W1_core,") &&
          pacingCsvStr.includes("W14_core,W1_checkpoint,") &&
          pacingCsvStr.includes("W14_checkpoint,checkpoint_grade_pct,weighted_grade_pts") &&
          pacingCsvStr.includes("'=SUM(1+1) Formula") &&
          pacingCsvStr.includes("80 (late)") &&
          pacingCsvStr.includes("MISSING") &&
          pacingCsvStr.includes("Elif Aydin"),
        `bom=${pacingHasBom}, filename=${pacingCsvDownload.suggestedFilename()}`
      );

      // 7D. Teacher Mode "Calendar & Policy" tab — edit & save Calendar + Policy via RPCs
      await page.click('button[role="tab"]:has-text("Calendar & Policy")');
      await page.waitForSelector(".pq-teacher-calendar-card", { timeout: 10000 });
      await page.waitForSelector(".pq-teacher-policy-card", { timeout: 10000 });

      const rpcStartTeacher = mock.rpcLog.length;

      // Edit calendar: term start, add holiday, check exam week W8, set Week 3 override -> open, Save Calendar
      await page.fill('input[data-cal-field="term_start"]', "2026-09-21");
      await page.fill('input[data-cal-field="holiday_input"]', "2026-10-29");
      await page.click('button[data-action="add-holiday"]');
      await page.waitForSelector('.pq-holiday-pill[data-holiday="2026-10-29"]', { timeout: 5000 });
      await page.check('input[data-exam-week="8"]');
      await page.selectOption('select[data-week-override="3"]', "open");
      await page.click('button[data-action="save-calendar"]');
      await page.waitForFunction(
        () => document.body.innerText.includes("Calendar saved."),
        { timeout: 8000 }
      );

      // Edit policy: weight 25%, late penalty 15%, drop lowest 1, max attempts 3, Save Policy
      await page.fill('input[data-policy-field="grade_weight_pct"]', "25");
      await page.fill('input[data-policy-field="late_penalty_pct"]', "15");
      await page.fill('input[data-policy-field="drop_lowest"]', "1");
      await page.fill('input[data-policy-field="max_attempts"]', "3");
      await page.click('button[data-action="save-policy"]');
      await page.waitForFunction(
        () => document.body.innerText.includes("Checkpoint policy saved."),
        { timeout: 8000 }
      );

      const teacherStep3Rpcs = mock.rpcLog.slice(rpcStartTeacher);
      const saveCalRpc = teacherStep3Rpcs.find((r) => r.rpcName === "teacher_set_class_calendar");
      const savePolRpc = teacherStep3Rpcs.find((r) => r.rpcName === "teacher_set_checkpoint_policy");

      check(
        'step3-teacher-calendar-policy: edits & saves course calendar (teacher_set_class_calendar) and checkpoint policy (teacher_set_checkpoint_policy)',
        Boolean(saveCalRpc) &&
          saveCalRpc.body?.p_calendar?.term_start === "2026-09-21" &&
          Array.isArray(saveCalRpc.body?.p_calendar?.holidays) &&
          saveCalRpc.body.p_calendar.holidays.includes("2026-10-29") &&
          Array.isArray(saveCalRpc.body?.p_calendar?.exam_weeks) &&
          saveCalRpc.body.p_calendar.exam_weeks.includes(8) &&
          saveCalRpc.body?.p_calendar?.week_overrides?.["3"] === "open" &&
          Boolean(savePolRpc) &&
          savePolRpc.body?.p_policy?.grade_weight_pct === 25 &&
          savePolRpc.body?.p_policy?.late_penalty_pct === 15 &&
          savePolRpc.body?.p_policy?.drop_lowest === 1 &&
          savePolRpc.body?.p_policy?.max_attempts === 3 &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `calSaved=${Boolean(saveCalRpc)}, polSaved=${Boolean(savePolRpc)}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 8: Step 4 Student Cross-Course Review Access & Prerequisite Jump/Return
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 8: STEP 4 STUDENT CROSS-COURSE REVIEW ACCESS & PREREQUISITE JUMP/RETURN ===");
    {
      const ctx = await browser.newContext({ viewport: { width: 1360, height: 920 } });
      await mock.installOnContext(ctx, { sessionKey: "dsaReviewGoogle" });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      // 8A. Course Home cleanly separates "Your courses" (DSA) and "Review" (CP1, CP2)
      await page.goto(`${baseOrigin}/courses/pyquest/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-your-courses-heading", { timeout: 12000 });
      await page.waitForSelector("#pq-review-courses-heading", { timeout: 12000 });

      const yourSecText = await page.locator('section[aria-labelledby="pq-your-courses-heading"]').innerText();
      const reviewSecText = await page.locator('section[aria-labelledby="pq-review-courses-heading"]').innerText();
      const yourCourseIds = await page.evaluate(() =>
        [...document.querySelectorAll('section[aria-labelledby="pq-your-courses-heading"] article[data-course-id]')].map(
          (el) => el.getAttribute("data-course-id")
        )
      );
      const reviewCourseIds = await page.evaluate(() =>
        [...document.querySelectorAll('section[aria-labelledby="pq-review-courses-heading"] article[data-course-id]')].map(
          (el) => el.getAttribute("data-course-id")
        )
      );

      check(
        'step4-course-home: separates "Your courses" (DSA) and "Review" (CP1, CP2) with "Practice only · All built weeks unlocked"',
        JSON.stringify(yourCourseIds) === JSON.stringify(["dsa"]) &&
          JSON.stringify(reviewCourseIds.slice().sort()) === JSON.stringify(["cp1", "cp2"]) &&
          yourSecText.includes("Your courses") &&
          yourSecText.includes("Data Structures and Algorithms") &&
          !yourSecText.includes("Computer Programming I") &&
          reviewSecText.includes("Review") &&
          reviewSecText.includes("Practice only · All built weeks unlocked") &&
          reviewSecText.includes("Computer Programming I") &&
          reviewSecText.includes("Computer Programming II") &&
          reviewSecText.includes("Open for review"),
        `your=[${yourCourseIds.join(",")}], review=[${reviewCourseIds.join(",")}]`
      );

      // 8B. Entering CP1 in review mode: banner, all 14 built weeks unlocked, hidden CHECKPOINT/grades, #league note, :cp1 storage
      await page.locator('section[aria-labelledby="pq-review-courses-heading"] article[data-course-id="cp1"] button').click();
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page.waitForSelector('[data-pq-review-banner="true"]', { timeout: 10000 });
      await dismissOnboardingIfOpen(page);

      const cp1BannerText = (await page.locator('[data-pq-review-banner="true"]').innerText()).trim();
      const cp1HudText = (await page.locator("header.hud").innerText()).trim();
      const cp1WeekAudit = await page.evaluate(() => {
        const nodes = [...document.querySelectorAll("[data-pq-week]")];
        return {
          count: nodes.length,
          allUnlocked: nodes.length === 14 && nodes.every((n) => n.getAttribute("data-pq-unlocked") === "true" && n.tagName.toLowerCase() === "a"),
        };
      });

      // Persist a CP1-only review draft to verify strict localStorage isolation against :dsa
      await page.evaluate(() => {
        PQ.State.s.drafts = Object.assign({}, PQ.State.s.drafts, { "cp1-rev-only": "ONLY_IN_CP1_REVIEW" });
        PQ.State.persistNow();
      });

      // Week 6 in review mode hides CHECKPOINT tab
      await page.evaluate(() => { location.hash = "#world-w6"; });
      await page.waitForSelector(".pq-part-tabs", { timeout: 8000 });
      const cp1W6Tabs = await page.evaluate(() =>
        [...document.querySelectorAll(".pq-part-tabs [data-pq-part-tab]")].map((b) => b.dataset.pqPartTab)
      );

      // Direct #checkpoint-6 route in review mode is blocked cleanly
      await page.evaluate(() => { location.hash = "#checkpoint-6"; });
      await page.waitForFunction(() => document.body.innerText.includes("Checkpoints are hidden in review courses"), { timeout: 6000 });
      const reviewChkBlocked = await page.evaluate(() =>
        document.body.innerText.includes("Checkpoints are hidden in review courses")
      );

      // #progress in review mode hides My Checkpoint Scores / grades
      await page.evaluate(() => { location.hash = "#progress"; });
      await page.waitForSelector(".pq-progress-view", { timeout: 8000 });
      const reviewProgressAudit = await page.evaluate(() => ({
        hasCheckpointCard: document.querySelectorAll('[data-pq-my-checkpoints="true"]').length > 0,
        text: document.querySelector(".pq-progress-view")?.innerText || "",
      }));

      // #league in review mode displays plain note
      await page.evaluate(() => { location.hash = "#league"; });
      await page.waitForFunction(
        () => document.body.innerText.includes("Review practice is not shown in this course's league"),
        { timeout: 6000 }
      );
      const reviewLeagueText = await page.locator("#main").innerText();

      check(
        'step4-cp1-review-mode: shows Review Mode banner, unlocks all 14 built weeks, hides CHECKPOINT/grades & displays plain #league note',
        cp1BannerText.includes("Review mode · Computer Programming I") &&
          /Practice only/i.test(cp1BannerText) &&
          !/\bnull\b/i.test(cp1HudText) &&
          cp1WeekAudit.count === 14 &&
          cp1WeekAudit.allUnlocked &&
          cp1W6Tabs.includes("core") &&
          cp1W6Tabs.includes("practice") &&
          cp1W6Tabs.includes("challenge") &&
          !cp1W6Tabs.includes("checkpoint") &&
          reviewChkBlocked &&
          !reviewProgressAudit.hasCheckpointCard &&
          /Practice only/i.test(reviewProgressAudit.text) &&
          reviewLeagueText.includes("Review practice is not shown in this course's league"),
        `builtWeeks=${cp1WeekAudit.count}, w6Tabs=[${cp1W6Tabs.join(",")}], hudClean=${!/\bnull\b/i.test(cp1HudText)}, leagueNote=ok`
      );

      // 8C. Entering CP2 in review mode displays the 4 built weeks (W1-W4), hiding unbuilt Weeks 5-14 with "Showing built weeks only" note
      await page.evaluate(() => PQPlatform.showCourseHome());
      await page.waitForSelector("#pq-review-courses-heading", { timeout: 8000 });
      await page.locator('section[aria-labelledby="pq-review-courses-heading"] article[data-course-id="cp2"] button').click();
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page.waitForSelector('[data-pq-built-weeks-note="true"]', { timeout: 8000 });

      const cp2ReviewAudit = await page.evaluate(() => ({
        courseId: PQPlatform.getActiveCourseId(),
        banner: document.querySelector('[data-pq-review-banner="true"]')?.innerText || "",
        note: document.querySelector('[data-pq-built-weeks-note="true"]')?.innerText || "",
        weekNodes: document.querySelectorAll("[data-pq-week]").length,
        weekNums: [...document.querySelectorAll("[data-pq-week]")].map((el) => Number(el.getAttribute("data-pq-week"))),
        mainText: document.querySelector("#main")?.innerText || "",
      }));

      check(
        'step4-cp2-unbuilt-review: displays 4 built CP2 weeks (hiding unbuilt Weeks 5-14) with "Showing built weeks only. More weeks appear as they are added." note',
        cp2ReviewAudit.courseId === "cp2" &&
          cp2ReviewAudit.banner.includes("Review mode · Computer Programming II") &&
          cp2ReviewAudit.weekNodes === 4 &&
          JSON.stringify(cp2ReviewAudit.weekNums) === JSON.stringify([1, 2, 3, 4]) &&
          cp2ReviewAudit.note.includes("Showing built weeks only. More weeks appear as they are added."),
        `weekNodes=${cp2ReviewAudit.weekNodes}, weeks=[${cp2ReviewAudit.weekNums.join(",")}], note="${cp2ReviewAudit.note}"`
      );

      // 8D. Switch to DSA: verify :cp1 vs :dsa localStorage isolation + repeated-failure & diagnostic triggers
      await page.evaluate(() => PQPlatform.showCourseHome());
      await page.waitForSelector("#pq-your-courses-heading", { timeout: 8000 });
      await page.locator('section[aria-labelledby="pq-your-courses-heading"] article[data-course-id="dsa"] button').click();
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "dsa", { timeout: 10000 });
      await dismissOnboardingIfOpen(page);

      await page.evaluate(() => {
        PQ.State.s.drafts = Object.assign({}, PQ.State.s.drafts, { "dsa-main-only": "ONLY_IN_DSA_MAIN" });
        PQ.State.persistNow();
      });

      const storageIsoAudit = await page.evaluate(() => {
        const cp1Raw = localStorage.getItem("pyquest-platform-state-v1:cp1") || "";
        const dsaRaw = localStorage.getItem("pyquest-platform-state-v1:dsa") || "";
        return {
          cp1HasOwn: cp1Raw.includes("ONLY_IN_CP1_REVIEW"),
          cp1HasDsa: cp1Raw.includes("ONLY_IN_DSA_MAIN"),
          dsaHasOwn: dsaRaw.includes("ONLY_IN_DSA_MAIN"),
          dsaHasCp1: dsaRaw.includes("ONLY_IN_CP1_REVIEW"),
        };
      });

      // Verify repeated-failure (>= 2 failures) triggers Priority 1 in PQReviewBridge & inline "Need a quick review first?" card
      const repeatFailAudit = await page.evaluate(() => {
        const synthItem = {
          id: "dsa-w02-dynarray-probe",
          title: "Growable Array Append",
          week: 2,
          prerequisites: ["cp1:lists"],
          skills: ["dynamic_array"],
        };
        const sugs = PQReviewBridge.buildCrossCourseSuggestions({
          courseId: "dsa",
          items: [synthItem],
          state: { itemFailures: { "dsa-w02-dynarray-probe": 2 }, done: {} },
          pacing: PQCloud.getCachedPacing("dsa"),
        });
        const host = document.createElement("div");
        PQ.State.s.itemFailures = Object.assign({}, PQ.State.s.itemFailures, { "dsa-w02-dynarray-probe": 2 });
        const handle = PQ.mountPrereqReviewCard(host, synthItem);
        const cardText = host.textContent || "";
        const hasJumpBtn = Boolean(host.querySelector("[data-pq-jump-review]"));
        handle.destroy();
        delete PQ.State.s.itemFailures["dsa-w02-dynarray-probe"];
        return {
          first: sugs[0]
            ? {
                triggerSource: sugs[0].triggerSource,
                reviewCourseId: sugs[0].reviewCourseId,
                skillId: sugs[0].skillId,
                skillLabel: sugs[0].skillLabel,
                itemId: sugs[0].itemId,
              }
            : null,
          cardText,
          hasJumpBtn,
        };
      });

      check(
        'step4-storage-and-triggers: keeps :cp1 and :dsa localStorage strictly isolated & triggers CP1 review on repeated DSA failures',
        storageIsoAudit.cp1HasOwn &&
          !storageIsoAudit.cp1HasDsa &&
          storageIsoAudit.dsaHasOwn &&
          !storageIsoAudit.dsaHasCp1 &&
          repeatFailAudit.first?.triggerSource === "repeated_failure" &&
          repeatFailAudit.first?.reviewCourseId === "cp1" &&
          repeatFailAudit.first?.skillId === "list" &&
          repeatFailAudit.first?.skillLabel === "Lists" &&
          repeatFailAudit.cardText.includes("Need a quick review first?") &&
          repeatFailAudit.cardText.includes("Review Lists in CP1") &&
          repeatFailAudit.hasJumpBtn,
        `cp1/dsa isolated, repeatedFail=${repeatFailAudit.first?.itemId}`
      );

      // 8E. Prerequisite jump & return flow from DSA diagnostic weak skill ("cp1:lists") in "Next for you"
      // Now that DSA Weeks 1-4 have populated CORE items (Step 6), mark built DSA CORE done so Tier 2 finishes
      // (W1-W4 checkpoints are already submitted for this student) and "Next for you" surfaces Tier 4 CP1 review.
      await page.evaluate(async () => {
        const pack = PQ.getActivePack();
        for (const it of (pack && pack.items) || []) {
          if (String(it.part || "").toLowerCase() === "core") {
            PQ.State.s.done[it.id] = 1;
          }
        }
        await PQCloud.getMyCoursePacing("dsa", { force: true });
        location.hash = "#progress";
      });
      await page.waitForSelector('.pq-next-card[data-pq-next-kind="review"][data-pq-next-cross-course="cp1"]', { timeout: 10000 });
      const dsaNextText = (await page.locator(".pq-next-card").textContent()) || "";

      const rpcIdxBeforeJump = mock.rpcLog.length;
      await page.click('.pq-next-card [data-pq-next-action="primary"]');

      // Lands in CP1 Review Mode with Review Mode banner + "Reviewing Lists for DSA" return bar + CP1 Lists quiz
      await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "cp1", { timeout: 12000 });
      await page.waitForSelector('[data-pq-review-banner="true"]', { timeout: 10000 });
      await page.waitForSelector('[data-pq-return-bar="true"]', { timeout: 10000 });
      await page.waitForSelector("button.opt", { timeout: 10000 });

      // Wait briefly for non-blocking open record_review_activity RPC to land
      await page.waitForTimeout(300);
      const returnBarText = ((await page.locator('[data-pq-return-bar="true"]').textContent()) || "").replace(/\s+/g, " ").trim();
      const reviewHudText = (await page.locator("header.hud").innerText()).trim();
      const openRevRpc = mock.rpcLog
        .slice(rpcIdxBeforeJump)
        .find((r) => r.rpcName === "record_review_activity" && r.body?.p_completed === false);

      // Solve the CP1 Lists quiz -> fires record_review_activity (p_completed: true) & renders post-solve "Ready to go back?" button
      await page.locator("button.opt").first().click();
      await page.waitForSelector('[data-pq-return-after-solve="true"]', { timeout: 10000 });
      await page.waitForTimeout(300);

      const postSolveBtnText = ((await page.locator('[data-pq-return-after-solve="true"]').textContent()) || "").replace(/\s+/g, " ").trim();
      const solveRevRpc = mock.rpcLog
        .slice(rpcIdxBeforeJump)
        .find((r) => r.rpcName === "record_review_activity" && r.body?.p_completed === true);

      // Save clean visual screenshot of CP1 Review Mode (Review Mode banner + "Reviewing ... for DSA" return bar + post-solve return CTA)
      if (SCREENSHOT_DIR) {
        await page.evaluate(() => window.scrollTo(0, 0));
        const shotPath = path.join(SCREENSHOT_DIR, "step4-review-mode.png");
        await page.screenshot({ path: shotPath, fullPage: true });
        savedScreenshots.push(shotPath);
      }

      // Click post-solve "Ready to go back?" button -> returns cleanly to DSA & clears return context
      await page.click('[data-pq-return-after-solve="true"]');
      await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "dsa", { timeout: 12000 });
      await page.waitForFunction(() => !document.querySelector('[data-pq-review-banner="true"]'), { timeout: 8000 });
      const afterReturnAudit = await page.evaluate(() => ({
        courseId: PQPlatform.getActiveCourseId(),
        returnCtx: PQReviewBridge.getReturnContext(),
        hasReviewBanner: Boolean(document.querySelector('[data-pq-review-banner="true"]')),
        hasReturnBar: Boolean(document.querySelector('[data-pq-return-bar="true"]')),
      }));

      check(
        'step4-prereq-jump-return: DSA "Next for you" (cp1:lists) -> CP1 return bar -> record_review_activity open & solve -> "Ready to go back?" returns cleanly to DSA',
        /next for you/i.test(dsaNextText) &&
          dsaNextText.includes("CP1 REVIEW") &&
          dsaNextText.includes("Lists") &&
          /Review in CP1/i.test(dsaNextText) &&
          returnBarText.includes("Reviewing Lists for DSA") &&
          !returnBarText.includes("DSA: DSA") &&
          /Return to DSA/i.test(returnBarText) &&
          !/\bnull\b/i.test(reviewHudText) &&
          Boolean(openRevRpc) &&
          openRevRpc.body?.p_review_course_id === "cp1" &&
          openRevRpc.body?.p_item_id === "q-range-len-crash" &&
          openRevRpc.body?.p_skill_id === "list" &&
          openRevRpc.body?.p_source_course_id === "dsa" &&
          openRevRpc.body?.p_source_class_id === mock.DSA_REVIEW_CLASS_ID &&
          Boolean(solveRevRpc) &&
          solveRevRpc.body?.p_review_course_id === "cp1" &&
          solveRevRpc.body?.p_item_id === "q-range-len-crash" &&
          solveRevRpc.body?.p_completed === true &&
          /Ready to go back\?/i.test(postSolveBtnText) &&
          /Return to DSA/i.test(postSolveBtnText) &&
          !postSolveBtnText.includes("DSA: DSA") &&
          afterReturnAudit.courseId === "dsa" &&
          afterReturnAudit.returnCtx === null &&
          !afterReturnAudit.hasReviewBanner &&
          !afterReturnAudit.hasReturnBar &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `openRpc=${Boolean(openRevRpc)}, solveRpc=${Boolean(solveRevRpc)}, returnedCourse=${afterReturnAudit.courseId}, hudClean=${!/\bnull\b/i.test(reviewHudText)}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 9: Step 4 Teacher Mode Review Access & Activity Tracking
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 9: STEP 4 TEACHER MODE (REVIEW ACCESS & ACTIVITY TRACKING) ===");
    {
      const ctx = await browser.newContext({ viewport: { width: 1400, height: 960 } });
      await mock.installOnContext(ctx, { sessionKey: "teacher" });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/pyquest/dsa/#teacher`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page.waitForSelector('button[role="tab"]:has-text("Pacing & Grades")', { timeout: 10000 });

      // 9A. "Pacing & Grades" "Manage review access" button jumps directly to "Review Access" tab
      await page.click('button[role="tab"]:has-text("Pacing & Grades")');
      await page.waitForSelector('button[data-action="manage-review-access"]', { timeout: 10000 });
      const pacingReviewPanelText = await page.locator(".pq-pacing-review-panel").innerText();

      await page.click('button[data-action="manage-review-access"]');
      await page.waitForSelector(".pq-teacher-review .pq-review-grants-card", { timeout: 10000 });
      const reviewTabActive = await page.evaluate(() => {
        const activeTab = document.querySelector('button[role="tab"].on');
        return Boolean(activeTab && activeTab.textContent.includes("Review Access"));
      });

      check(
        'step4-teacher-manage-jump: "Manage review access" button in "Pacing & Grades" jumps directly to "Review Access" tab',
        pacingReviewPanelText.includes("Review Activity in Other Courses") &&
          pacingReviewPanelText.includes("Selin Arslan") &&
          pacingReviewPanelText.includes("6 visited") &&
          pacingReviewPanelText.includes("4 review items done") &&
          reviewTabActive,
        "jumped cleanly from Pacing & Grades -> Review Access"
      );

      // 9B. DSA recommended grants (CP1, CP2), toggle calls teacher_set_review_grant, & "Enable recommended" works
      const cp1RowText = await page.locator('.pq-review-grant-row[data-review-course="cp1"]').innerText();
      const cp2RowText = await page.locator('.pq-review-grant-row[data-review-course="cp2"]').innerText();
      const cp1InitChecked = await page.locator('button[data-review-toggle="cp1"]').getAttribute("aria-checked");
      const cp2InitChecked = await page.locator('button[data-review-toggle="cp2"]').getAttribute("aria-checked");
      const enableRecInitiallyVisible = await page.locator('button[data-action="enable-recommended"]').isVisible();

      const rpcIdxStartGrants = mock.rpcLog.length;

      // Toggle CP1 ON -> calls teacher_set_review_grant(DSA_HYBRID_CLASS_ID, "cp1", true)
      await page.click('button[data-review-toggle="cp1"]');
      await page.waitForFunction(
        () => document.querySelector('button[data-review-toggle="cp1"]')?.getAttribute("aria-checked") === "true",
        { timeout: 8000 }
      );
      const kpiAfterOne = await page.locator(".pq-review-kpis").innerText();

      // Click "Enable recommended" -> enables remaining recommended course (CP2) via teacher_set_review_grant
      await page.click('button[data-action="enable-recommended"]');
      await page.waitForFunction(
        () =>
          document.querySelector('button[data-review-toggle="cp1"]')?.getAttribute("aria-checked") === "true" &&
          document.querySelector('button[data-review-toggle="cp2"]')?.getAttribute("aria-checked") === "true" &&
          !document.querySelector('button[data-action="enable-recommended"]'),
        { timeout: 8000 }
      );
      const kpiAfterAll = await page.locator(".pq-review-kpis").innerText();

      const grantRpcs = mock.rpcLog.slice(rpcIdxStartGrants).filter((r) => r.rpcName === "teacher_set_review_grant");
      const cp1SetRpc = grantRpcs.find((r) => r.body?.p_target_course_id === "cp1" && r.body?.p_enabled === true);
      const cp2SetRpc = grantRpcs.find((r) => r.body?.p_target_course_id === "cp2" && r.body?.p_enabled === true);

      check(
        'step4-teacher-review-grants: renders DSA recommended grants (CP1, CP2), toggle calls teacher_set_review_grant & "Enable recommended" works',
        cp1RowText.includes("CP1") &&
          cp1RowText.includes("Recommended") &&
          cp2RowText.includes("CP2") &&
          cp2RowText.includes("Recommended") &&
          cp1InitChecked === "false" &&
          cp2InitChecked === "false" &&
          enableRecInitiallyVisible &&
          Boolean(cp1SetRpc) &&
          cp1SetRpc.body?.p_class_id === mock.DSA_HYBRID_CLASS_ID &&
          Boolean(cp2SetRpc) &&
          cp2SetRpc.body?.p_class_id === mock.DSA_HYBRID_CLASS_ID &&
          kpiAfterOne.includes("1 / 2") &&
          kpiAfterAll.includes("2 / 2"),
        `cp1ToggleRpc=${Boolean(cp1SetRpc)}, enableRecCp2Rpc=${Boolean(cp2SetRpc)}, enabled=2/2`
      );

      // 9C. KPI cards, Top Revisited Prerequisite Skills & 7-column student table + clean visual screenshot
      const reviewRootText = await page.locator(".pq-teacher-review").innerText();
      const tableAudit = await page.evaluate(() => {
        const headers = [...document.querySelectorAll(".pq-review-table thead th")].map((th) => th.textContent.trim());
        const rows = [...document.querySelectorAll(".pq-review-table tbody tr")].map((tr) => ({
          id: tr.getAttribute("data-review-student"),
          cells: [...tr.querySelectorAll("td")].map((td) => td.innerText.replace(/\s+/g, " ").trim()),
        }));
        const kpis = [...document.querySelectorAll(".pq-review-kpis .statbox")].map((b) =>
          b.innerText.replace(/\s+/g, " ").trim()
        );
        return { headers, rows, kpis };
      });

      // Capture clean visual screenshot of Teacher Mode DSA "Review Access" tab before testing filter/off-toggle
      if (SCREENSHOT_DIR) {
        await page.evaluate(() => window.scrollTo(0, 0));
        const shotPath = path.join(SCREENSHOT_DIR, "step4-teacher-review.png");
        await page.screenshot({ path: shotPath, fullPage: true });
        savedScreenshots.push(shotPath);
      }

      // Verify search filter works on skill label ("Dictionaries" -> filters down to Selin Arslan)
      await page.fill('input[data-review-filter="search"]', "Dictionaries");
      const filteredRowCount = await page.locator(".pq-review-table tbody tr").count();
      await page.fill('input[data-review-filter="search"]', "");

      // Verify toggling CP2 OFF also calls teacher_set_review_grant(p_enabled: false) and restores "Enable recommended"
      const rpcIdxBeforeOff = mock.rpcLog.length;
      await page.click('button[data-review-toggle="cp2"]');
      await page.waitForFunction(
        () =>
          document.querySelector('button[data-review-toggle="cp2"]')?.getAttribute("aria-checked") === "false" &&
          Boolean(document.querySelector('button[data-action="enable-recommended"]')),
        { timeout: 8000 }
      );
      const cp2OffRpc = mock.rpcLog
        .slice(rpcIdxBeforeOff)
        .find((r) => r.rpcName === "teacher_set_review_grant" && r.body?.p_target_course_id === "cp2" && r.body?.p_enabled === false);

      const expectedHeaders = [
        "Student No",
        "Full Name",
        "Review Courses Used",
        "Prerequisite Skills Revisited",
        "Items Visited",
        "Items Completed",
        "Last Review Activity",
      ];
      const selinRow = tableAudit.rows.find((r) => r.id === "s-dsa-t1");
      const keremRow = tableAudit.rows.find((r) => r.id === "s-dsa-t2");

      check(
        'step4-teacher-review-activity-table: renders 4 KPI cards, Top Skills & 7-column student table with skills visited and items visited/completed',
        tableAudit.kpis.length === 4 &&
          tableAudit.kpis[0].includes("2") &&
          tableAudit.kpis[0].includes("Students using review") &&
          tableAudit.kpis[1].includes("9") &&
          tableAudit.kpis[1].includes("Review items visited") &&
          tableAudit.kpis[2].includes("6") &&
          tableAudit.kpis[2].includes("Review items completed") &&
          tableAudit.kpis[3].includes("2 / 2") &&
          JSON.stringify(tableAudit.headers) === JSON.stringify(expectedHeaders) &&
          tableAudit.rows.length === 3 &&
          Boolean(selinRow) &&
          selinRow.cells[0] === "2026301" &&
          selinRow.cells[1].includes("Selin Arslan") &&
          selinRow.cells[2].includes("CP1") &&
          selinRow.cells[2].includes("CP2") &&
          selinRow.cells[3].includes("Lists") &&
          selinRow.cells[3].includes("Dictionaries") &&
          selinRow.cells[4] === "6" &&
          selinRow.cells[5] === "4" &&
          Boolean(keremRow) &&
          keremRow.cells[3].includes("Lists") &&
          keremRow.cells[4] === "3" &&
          keremRow.cells[5] === "2" &&
          reviewRootText.includes("Top Revisited Prerequisite Skills") &&
          filteredRowCount === 1 &&
          Boolean(cp2OffRpc) &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `cols=${tableAudit.headers.length}, rows=${tableAudit.rows.length}, filtered=${filteredRowCount}, toggleOff=${Boolean(cp2OffRpc)}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 10: Step 5 — CP2 Weeks 1–4, Placement Diagnostic, write_tests, refactor, Pipeline Builder & Spring CP2 Fixes
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 10: STEP 5 (CP2 WEEKS 1–4, DIAGNOSTIC, WRITE_TESTS, REFACTOR, PIPELINE BUILDER & SPRING CP2) ===");
    {
      const ctx = await browser.newContext({ viewport: { width: 1400, height: 960 } });
      await mock.installOnContext(ctx, { sessionKey: "cp2Step5Google" });
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      // 10A. Open /courses/pyquest/cp2/ as CP2 student with CP1 review access
      await page.goto(`${baseOrigin}/courses/pyquest/cp2/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "cp2", { timeout: 10000 });
      await dismissOnboardingIfOpen(page);
      await page.waitForSelector('[data-pq-diagnostic-banner="cp2-diag-cp1"]', { timeout: 10000 });

      const cp2HomeAudit = await page.evaluate(() => {
        const weekEls = [...document.querySelectorAll("[data-pq-week]")];
        const readyWeeks = weekEls
          .filter((el) => {
            const wk = Number(el.getAttribute("data-pq-week"));
            return wk >= 1 && wk <= 4 && !/coming soon/i.test(el.innerText || "");
          })
          .map((el) => Number(el.getAttribute("data-pq-week")));
        return {
          courseId: PQPlatform.getActiveCourseId(),
          bodyText: document.querySelector("#main")?.innerText || "",
          bannerText: document.querySelector('[data-pq-diagnostic-banner="cp2-diag-cp1"]')?.innerText || "",
          totalWeeks: weekEls.length,
          readyWeeks,
        };
      });

      // Navigate into Week 1 (#world-w1): verify CP2 identity, Placement Check banner & 4-part tabs + capture step5-cp2-workspace.png
      await page.evaluate(() => { location.hash = "#world-w1"; });
      await page.waitForSelector(".pq-part-tabs", { timeout: 10000 });
      await page.waitForSelector('[data-pq-diagnostic-banner="cp2-diag-cp1"]', { timeout: 8000 });

      const cp2W1Audit = await page.evaluate(() => ({
        tabs: [...document.querySelectorAll(".pq-part-tabs [data-pq-part-tab]")].map((b) => b.dataset.pqPartTab),
        bannerText: document.querySelector('[data-pq-diagnostic-banner="cp2-diag-cp1"]')?.innerText || "",
        mainText: document.querySelector("#main")?.innerText || "",
        hudText: document.querySelector("header.hud")?.innerText || "",
      }));

      if (SCREENSHOT_DIR) {
        await page.evaluate(() => window.scrollTo(0, 0));
        const shotPath = path.join(SCREENSHOT_DIR, "step5-cp2-workspace.png");
        await page.screenshot({ path: shotPath, fullPage: true });
        savedScreenshots.push(shotPath);
      }

      check(
        'step5-cp2-home-and-w1: displays "Build larger programs", Weeks 1-4 ready cards, "CP1 Placement Check (Not graded)" banner & 4-part tabs',
        cp2HomeAudit.courseId === "cp2" &&
          cp2HomeAudit.bodyText.includes("Build larger programs") &&
          JSON.stringify(cp2HomeAudit.readyWeeks) === JSON.stringify([1, 2, 3, 4]) &&
          cp2HomeAudit.bannerText.includes("CP1 Placement Check (Not graded)") &&
          cp2W1Audit.bannerText.includes("CP1 Placement Check (Not graded)") &&
          ["core", "practice", "challenge", "checkpoint"].every((t) => cp2W1Audit.tabs.includes(t)) &&
          !/\bnull\b/i.test(cp2W1Audit.hudText),
        `readyWeeks=[${cp2HomeAudit.readyWeeks.join(",")}], w1Tabs=[${cp2W1Audit.tabs.join(",")}]`
      );

      // 10B. Complete #diagnostic -> verifies counts_toward_grade = false & weak cp1:* skills route into "Next for you" CP1 review suggestion
      const rpcIdxBeforeDiag = mock.rpcLog.length;
      await page.click('[data-pq-diagnostic-cta="true"]');
      await page.waitForSelector('.pq-diagnostic-view[data-pq-diagnostic-id="cp2-diag-cp1"]', { timeout: 10000 });
      const diagItemCount = await page.locator(".pq-diag-item").count();

      // Answer all 8 diagnostic questions & submit
      for (let i = 0; i < diagItemCount; i++) {
        await page.locator(".pq-diag-item").nth(i).locator("button.opt").first().click();
      }
      await page.click('[data-pq-submit-diagnostic="true"]');
      await page.waitForSelector('[data-pq-diag-results="true"]', { timeout: 10000 });
      // Wait for lazy CP1 review pack to load & upgrade #diagnostic Recommended Review into clickable "Review in CP1" buttons
      await page
        .waitForFunction(
          () => [...document.querySelectorAll(".pq-diagnostic-view button")].some((b) => /Review in CP1/i.test(b.textContent || "")),
          { timeout: 4000 }
        )
        .catch(() => {});

      const diagRpc = mock.rpcLog
        .slice(rpcIdxBeforeDiag)
        .find((r) => r.rpcName === "submit_placement_diagnostic");
      const diagResultsAudit = await page.evaluate(() => ({
        text: document.querySelector(".pq-diagnostic-view")?.innerText || "",
        hasReviewInCp1Btn: [...document.querySelectorAll(".pq-diagnostic-view button")].some((b) =>
          /Review in CP1/i.test(b.textContent || "")
        ),
        cp1Loaded: Boolean(globalThis.PQCoursePacks && PQCoursePacks.cp1),
        gradeAfterDiag: PQCloud.getCachedPacing("cp2")?.grade ?? null,
        savedDiag: PQ.State.s?.diagnostics?.["cp2-diag-cp1"] || null,
      }));

      // Navigate back to #home; wait for lazy CP1 review pack to populate cross-course review suggestions in "Next for you"
      await page.evaluate(async () => {
        const pack = PQ.getActivePack();
        for (const it of (pack && pack.items) || []) {
          if (Number(it.week) === 1 && String(it.part || "").toLowerCase() === "core") {
            PQ.State.s.done[it.id] = 1;
          }
        }
        await PQCloud.getMyCoursePacing("cp2", { force: true });
        location.hash = "#home";
      });
      await page.waitForSelector(".pq-next-card", { timeout: 10000 });
      await page
        .waitForFunction(
          () => {
            const prog = PQPacing.computeStudentProgress({ courseId: "cp2" });
            return (prog?.nextForYou?.queue || []).some(
              (a) => a && (a.isCrossCourse || a.source === "cross_course") && a.reviewCourseId === "cp1"
            );
          },
          { timeout: 8000 }
        )
        .catch(() => {});

      const nextForYouDiagAudit = await page.evaluate(() => {
        const prog = PQPacing.computeStudentProgress({ courseId: "cp2" });
        const crossInQueue = (prog?.nextForYou?.queue || []).filter(
          (a) => a && (a.isCrossCourse || a.source === "cross_course") && a.reviewCourseId === "cp1"
        );
        return {
          bannerText: document.querySelector('[data-pq-diagnostic-banner="cp2-diag-cp1"]')?.innerText || "",
          nextCardText: document.querySelector(".pq-next-card")?.innerText || "",
          crossQueueCount: crossInQueue.length,
          crossSkills: crossInQueue.map((c) => c.skillId),
        };
      });

      check(
        'step5-cp2-diagnostic: completes #diagnostic with counts_toward_grade=false, 0 grade impact & routes weak cp1:* skills into "Next for you" CP1 review suggestion',
        diagItemCount === 8 &&
          Boolean(diagRpc) &&
          diagRpc.body?.p_diagnostic_id === "cp2-diag-cp1" &&
          Array.isArray(diagRpc.body?.p_submissions) &&
          diagRpc.body.p_submissions.length === 8 &&
          diagResultsAudit.savedDiag?.counts_toward_grade === false &&
          diagResultsAudit.gradeAfterDiag === null &&
          diagResultsAudit.text.includes("Not graded") &&
          diagResultsAudit.text.includes("0%") &&
          diagResultsAudit.text.includes("Review recommended") &&
          diagResultsAudit.hasReviewInCp1Btn &&
          nextForYouDiagAudit.bannerText.includes("Completed") &&
          nextForYouDiagAudit.crossQueueCount >= 2 &&
          nextForYouDiagAudit.nextCardText.includes("CP1"),
        `diagItems=${diagItemCount}, cp1Loaded=${diagResultsAudit.cp1Loaded}, reviewBtn=${diagResultsAudit.hasReviewInCp1Btn}, crossQueue=${nextForYouDiagAudit.crossQueueCount}, skills=[${nextForYouDiagAudit.crossSkills.join(",")}]`
      );

      // 10C. Open CP2 "write_tests" activity (Function Contract card & Mutant Catch Board) + capture step5-cp2-write-tests.png
      await page.evaluate(() => { location.hash = "#play-write-tests-cp2-w02-tests-clamp-pwm"; });
      await page.waitForSelector(".pq-wt-contract", { timeout: 10000 });
      await page.waitForSelector('[data-pq-write-tests-board="true"]', { timeout: 10000 });

      const writeTestsAudit = await page.evaluate(() => ({
        contractText: document.querySelector(".pq-wt-contract")?.textContent || "",
        boardText: document.querySelector('[data-pq-write-tests-board="true"]')?.textContent || "",
        hasRunBtn: Boolean(document.querySelector('[data-pq-run-write-tests="true"]')),
        editorVal: document.querySelector("textarea")?.value || "",
      }));

      if (SCREENSHOT_DIR) {
        await page.evaluate(() => window.scrollTo(0, 0));
        const shotPath = path.join(SCREENSHOT_DIR, "step5-cp2-write-tests.png");
        await page.screenshot({ path: shotPath, fullPage: true });
        savedScreenshots.push(shotPath);
      }

      // Open CP2 "refactor" activity (Code Quality Checklist / qualityGoals)
      await page.evaluate(() => { location.hash = "#play-refactor-cp2-w01-refactor-alarm"; });
      await page.waitForSelector('[data-pq-quality-checklist="true"]', { timeout: 10000 });
      const refactorAudit = await page.evaluate(() => ({
        checklistText: document.querySelector('[data-pq-quality-checklist="true"]')?.textContent || "",
        mainText: document.querySelector("#main")?.textContent || "",
        editorVal: document.querySelector("textarea")?.value || "",
      }));

      // Open #decompose Pipeline Builder -> shows CP2 Week 3 decomposition missions
      await page.evaluate(() => { location.hash = "#decompose"; });
      await page.waitForFunction(
        () => {
          const t = document.querySelector("#main")?.textContent || "";
          return /Pipeline Builder|Decompose/i.test(t) && t.length > 80;
        },
        { timeout: 10000 }
      );
      const decomposeAudit = await page.evaluate(() => {
        const pack = PQ.getActivePack();
        const w3DecomposeTitles = ((pack && pack.items) || [])
          .filter((it) => Number(it.week) === 3 && it.activity_type === "decompose")
          .map((it) => it.title);
        const mainText = document.querySelector("#main")?.textContent || "";
        return {
          mainText,
          w3Count: w3DecomposeTitles.length,
          w3VisibleCount: w3DecomposeTitles.filter((t) => mainText.includes(t)).length,
        };
      });

      check(
        'step5-cp2-activities: renders write_tests (Function Contract + Mutant Catch Board), refactor (Code Quality Checklist) & #decompose CP2 Week 3 missions',
        /Function Contract/i.test(writeTestsAudit.contractText) &&
          writeTestsAudit.contractText.includes("clamp_pwm") &&
          /Test Coverage/i.test(writeTestsAudit.boardText) &&
          writeTestsAudit.hasRunBtn &&
          writeTestsAudit.editorVal.includes("assert") &&
          /Code Quality Checklist/i.test(refactorAudit.checklistText) &&
          /Max nesting/i.test(refactorAudit.checklistText) &&
          refactorAudit.editorVal.includes("def check_alarms") &&
          decomposeAudit.w3Count >= 3 &&
          decomposeAudit.w3VisibleCount >= 1 &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `wt=ok, refactor=ok, w3Decompose=${decomposeAudit.w3VisibleCount}/${decomposeAudit.w3Count}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
      );

      await ctx.close();
    }

    // 10D. Spring CP2 static pages: CP2_Course_Dashboard.html (W01..W14 + #week-4 fix) & CP2_Syllabus.html (ISTUN footer fix)
    {
      const ctx = await browser.newContext({ viewport: { width: 1400, height: 960 } });
      await ctx.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i, (r) =>
        r.fulfill({ status: 200, contentType: "text/css", body: "" })
      );
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/spring/cp2/web/CP2_Course_Dashboard.html`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector(".week-btn", { timeout: 8000 });

      const weekChecks = [];
      for (let w = 1; w <= 14; w++) {
        await page.locator(".week-btn").nth(w - 1).click();
        const info = await page.evaluate((wk) => {
          const panel = document.getElementById(`week-${wk}`);
          const text = panel ? panel.innerText.trim() : "";
          return {
            wk,
            exists: Boolean(panel),
            active: Boolean(panel && panel.classList.contains("active")),
            len: text.length,
            hasOwnNotebook: text.includes(`Week_${String(wk).padStart(2, "0")}.ipynb`),
            hasW4LeakInW3: wk === 3 ? text.includes("Week_04.ipynb") : false,
            textSnippet: text.slice(0, 140),
          };
        }, w);
        weekChecks.push(info);
      }

      // Explicitly re-click W04 and inspect #week-4 content
      await page.locator(".week-btn").nth(3).click();
      const w4Text = (await page.locator("#week-4").innerText()).trim();
      const dashZeroBareIU = await page.evaluate(() => !/\bIstanbul University\b/.test(document.body.innerText));

      await page.goto(`${baseOrigin}/courses/spring/cp2/web/CP2_Syllabus.html`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("footer", { timeout: 8000 });
      const sylAudit = await page.evaluate(() => {
        const footerText = document.querySelector("footer")?.innerText || "";
        const bodyText = document.body.innerText || "";
        const pyquestLinks = [...document.querySelectorAll('a[href*="pyquest"]')].map((a) => a.getAttribute("href"));
        return {
          footerText,
          hasIstun: footerText.includes("Istanbul Health and Technology University (ISTUN)"),
          hasBareIstanbulUniv: /\bIstanbul University\b/.test(bodyText),
          pyquestLinks,
        };
      });

      const blankWeeks = weekChecks.filter((w) => !w.exists || !w.active || w.len < 80);
      const w3Leaked = weekChecks.find((w) => w.wk === 3)?.hasW4LeakInW3;

      check(
        'step5-spring-cp2-pages: CP2_Course_Dashboard renders #week-4 & 14/14 non-blank weeks; CP2_Syllabus shows ISTUN footer with zero bare "Istanbul University"',
        blankWeeks.length === 0 &&
          !w3Leaked &&
          /Dictionaries/i.test(w4Text) &&
          w4Text.includes("Week_04.ipynb") &&
          dashZeroBareIU &&
          sylAudit.hasIstun &&
          !sylAudit.hasBareIstanbulUniv &&
          sylAudit.pyquestLinks.some((h) => h && h.includes("pyquest/cp2/")) &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `populatedWeeks=${14 - blankWeeks.length}/14, w4Ok=${/Dictionaries/i.test(w4Text)}, istun=${sylAudit.hasIstun}, bareIU=${sylAudit.hasBareIstanbulUniv}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // SUITE 11: Step 6 — DSA Weeks 1–4, BUILD / WATCH / MEASURE, Algorithm Arena,
    //           Graph Quest, Diagnostic, Python Classes Primer & Spring DSA Plan
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 11: STEP 6 (DSA W1–W4, BUILD/WATCH/MEASURE, ALGO ARENA, GRAPH QUEST, DIAGNOSTIC & SPRING DSA) ===");
    {
      const pyWorker = startLocalPqHarnessWorker();
      try {
        const ctx = await browser.newContext({ viewport: { width: 1400, height: 960 } });
        await mock.installOnContext(ctx, { sessionKey: "dsaStep6Google" });
        const page = await ctx.newPage();
        const mon = attachPageMonitors(page);

        // Expose real Python 3 PQ_HARNESS bridge so #trace-it and #complexity-lab run genuine Python
        // object tracing & exact count_ops without depending on external 20MB Pyodide CDN downloads.
        await page.exposeFunction("__pqLocalHarnessDispatch", (cmd, spec) => pyWorker.dispatch(cmd, spec));

        // 11A. Open /courses/pyquest/dsa/: campaign identity, zero CP1-only modes, W1-W4 ready, W1 4-part tabs & Classes Primer
        await page.goto(`${baseOrigin}/courses/pyquest/dsa/`, { waitUntil: "networkidle" });
        await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
        await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "dsa", { timeout: 10000 });
        await dismissOnboardingIfOpen(page);
        await page.waitForSelector('[data-pq-diagnostic-banner="dsa-diag-warmup"]', { timeout: 10000 });

        // Wire PQ.Py.call to our real local Python 3 PQ_HARNESS worker
        await page.evaluate(() => {
          if (globalThis.PQ && PQ.Py) {
            PQ.Py.status = "ready";
            PQ.Py.ensure = async () => {};
            PQ.Py.call = async (cmd, spec) => {
              const out = await globalThis.__pqLocalHarnessDispatch(cmd, spec);
              if (out && out.harness_error) throw new Error(out.harness_error);
              return out;
            };
          }
        });

        const dsaHomeAudit = await page.evaluate(() => {
          const navText = document.querySelector("nav.rail")?.innerText || "";
          const mainText = document.querySelector("#main")?.innerText || "";
          const weekEls = [...document.querySelectorAll("[data-pq-week]")];
          const readyWeeks = weekEls
            .filter((el) => {
              const wk = Number(el.getAttribute("data-pq-week"));
              return wk >= 1 && wk <= 4 && !/coming soon/i.test(el.innerText || "");
            })
            .map((el) => Number(el.getAttribute("data-pq-week")));
          const dsaLabsDesc = Object.getOwnPropertyDescriptor(globalThis, "PQDsaLabs");
          const dsaArenaDesc = Object.getOwnPropertyDescriptor(globalThis, "PQDsaArena");
          return {
            courseId: PQPlatform.getActiveCourseId(),
            navText,
            mainText,
            bannerText: document.querySelector('[data-pq-diagnostic-banner="dsa-diag-warmup"]')?.innerText || "",
            hasForbiddenNav: /\b(?:bug hunt|codebots|sensor project)\b/i.test(navText),
            readyWeeks,
            labsFrozen: Boolean(globalThis.PQDsaLabs && Object.isFrozen(PQDsaLabs) && dsaLabsDesc && dsaLabsDesc.writable === false),
            arenaFrozen: Boolean(globalThis.PQDsaArena && Object.isFrozen(PQDsaArena) && dsaArenaDesc && dsaArenaDesc.writable === false),
          };
        });

        // Navigate to Week 1 (#world-w1): verify 4-part tabs, dsa-w01-onboard & dsa-w01-classes-1 Python Classes Primer
        await page.evaluate(() => { location.hash = "#world-w1"; });
        await page.waitForSelector(".pq-part-tabs", { timeout: 10000 });
        const dsaW1Audit = await page.evaluate(() => {
          const tabs = [...document.querySelectorAll(".pq-part-tabs [data-pq-part-tab]")].map((b) => b.dataset.pqPartTab);
          const mainText = document.querySelector("#main")?.innerText || "";
          const hrefs = [...document.querySelectorAll("#main a[href]")].map((a) => a.getAttribute("href") || "");
          const pack = PQ.getActivePack();
          const hasOnboard = ((pack && pack.items) || []).some((it) => it.id === "dsa-w01-onboard");
          const hasClassesPrimer = ((pack && pack.items) || []).some((it) => it.id === "dsa-w01-classes-1");
          return {
            tabs,
            mainText,
            hasOnboardLink: hrefs.some((h) => h.includes("dsa-w01-onboard")) || /Benchmark|Onboard|count_ops/i.test(mainText),
            hasClassesLink: hrefs.some((h) => h.includes("dsa-w01-classes-1")) || /Classes Primer/i.test(mainText),
            hasOnboard,
            hasClassesPrimer,
          };
        });

        // Open Python Classes Primer (#play-build-dsa-w01-classes-1) & verify BUILD Class Contract + Watch My Object
        await page.evaluate(() => { location.hash = "#play-build-dsa-w01-classes-1"; });
        await page.waitForSelector('[data-pq-run-build="true"]', { timeout: 10000 });
        const classesPrimerAudit = await page.evaluate(() => ({
          mainText: document.querySelector("#main")?.innerText || "",
          hasWatchBtn: Boolean(document.querySelector('[data-pq-watch-object="true"]')),
          editorVal: document.querySelector("textarea")?.value || "",
        }));

        check(
          'step6-dsa-home-w1-classes: displays "Think algorithmically", zero CP1-only modes, W1-W4 ready, W1 4-part tabs, onboard & Python Classes Primer + frozen globals',
          dsaHomeAudit.courseId === "dsa" &&
            dsaHomeAudit.mainText.includes("Think algorithmically") &&
            !dsaHomeAudit.hasForbiddenNav &&
            JSON.stringify(dsaHomeAudit.readyWeeks) === JSON.stringify([1, 2, 3, 4]) &&
            dsaHomeAudit.labsFrozen &&
            dsaHomeAudit.arenaFrozen &&
            ["core", "practice", "challenge", "checkpoint"].every((t) => dsaW1Audit.tabs.includes(t)) &&
            dsaW1Audit.hasOnboard &&
            dsaW1Audit.hasClassesPrimer &&
            dsaW1Audit.hasOnboardLink &&
            dsaW1Audit.hasClassesLink &&
            classesPrimerAudit.hasWatchBtn &&
            /class\s+\w+/i.test(classesPrimerAudit.editorVal),
          `readyWeeks=[${dsaHomeAudit.readyWeeks.join(",")}], tabs=[${dsaW1Audit.tabs.join(",")}], labsFrozen=${dsaHomeAudit.labsFrozen}, arenaFrozen=${dsaHomeAudit.arenaFrozen}`
        );

        // 11B. Complete #diagnostic (dsa-diag-warmup): counts_toward_grade = false, weak skills route to BOTH CP1 & CP2 review
        const rpcIdxBeforeDsaDiag = mock.rpcLog.length;
        await page.evaluate(() => { location.hash = "#diagnostic"; });
        await page.waitForSelector('.pq-diagnostic-view[data-pq-diagnostic-id="dsa-diag-warmup"]', { timeout: 10000 });
        const dsaDiagCount = await page.locator(".pq-diag-item").count();
        for (let i = 0; i < dsaDiagCount; i++) {
          await page.locator(".pq-diag-item").nth(i).locator("button.opt").first().click();
        }
        await page.click('[data-pq-submit-diagnostic="true"]');
        await page.waitForSelector('[data-pq-diag-results="true"]', { timeout: 10000 });

        // Wait for lazy CP1 & CP2 review packs to load & populate both "Review in CP1" and "Review in CP2"
        await page
          .waitForFunction(
            () => {
              const btns = [...document.querySelectorAll(".pq-diagnostic-view button")].map((b) => b.textContent || "");
              return btns.some((t) => /Review in CP1/i.test(t)) && btns.some((t) => /Review in CP2/i.test(t));
            },
            { timeout: 6000 }
          )
          .catch(() => {});

        const dsaDiagRpc = mock.rpcLog
          .slice(rpcIdxBeforeDsaDiag)
          .find((r) => r.rpcName === "submit_placement_diagnostic");
        const dsaDiagAudit = await page.evaluate(async () => {
          const pack = PQ.getActivePack();
          for (const it of (pack && pack.items) || []) {
            if (String(it.part || "").toLowerCase() === "core") {
              PQ.State.s.done[it.id] = 1;
            }
          }
          await PQCloud.getMyCoursePacing("dsa", { force: true });
          const prog = PQPacing.computeStudentProgress({ courseId: "dsa" });
          const cross = [...(prog?.reviewCards || []), ...(prog?.nextForYou?.queue || [])].filter(
            (a) => a && (a.isCrossCourse || a.source === "cross_course")
          );
          const btns = [...document.querySelectorAll(".pq-diagnostic-view button")].map((b) => b.textContent || "");
          return {
            text: document.querySelector(".pq-diagnostic-view")?.innerText || "",
            savedDiag: PQ.State.s?.diagnostics?.["dsa-diag-warmup"] || null,
            gradeAfterDiag: PQCloud.getCachedPacing("dsa")?.grade ?? null,
            hasCp1Btn: btns.some((t) => /Review in CP1/i.test(t)),
            hasCp2Btn: btns.some((t) => /Review in CP2/i.test(t)),
            crossCourses: [...new Set(cross.map((c) => c.reviewCourseId))].sort(),
          };
        });

        check(
          'step6-dsa-diagnostic: completes dsa-diag-warmup with counts_toward_grade=false, 0 grade impact & weak skills routing to BOTH CP1 and CP2 review',
          dsaDiagCount === 8 &&
            Boolean(dsaDiagRpc) &&
            dsaDiagRpc.body?.p_diagnostic_id === "dsa-diag-warmup" &&
            dsaDiagAudit.savedDiag?.counts_toward_grade === false &&
            dsaDiagAudit.gradeAfterDiag === null &&
            dsaDiagAudit.text.includes("Not graded") &&
            dsaDiagAudit.text.includes("0%") &&
            dsaDiagAudit.hasCp1Btn &&
            dsaDiagAudit.hasCp2Btn &&
            dsaDiagAudit.crossCourses.includes("cp1") &&
            dsaDiagAudit.crossCourses.includes("cp2"),
          `items=${dsaDiagCount}, cp1Btn=${dsaDiagAudit.hasCp1Btn}, cp2Btn=${dsaDiagAudit.hasCp2Btn}, crossCourses=[${dsaDiagAudit.crossCourses.join(",")}]`
        );

        // 11C. Verify #structure-lab (BUILD), #trace-it (WATCH real SVG + scrubber), #complexity-lab (MEASURE SVG + Big-O buttons) & #graph-quest
        await page.evaluate(() => { location.hash = "#structure-lab"; });
        await page.waitForFunction(
          () => /Structure Lab/i.test(document.querySelector("#main")?.innerText || "") && /DynamicArray|LinkedList|RingBuffer/i.test(document.querySelector("#main")?.innerText || ""),
          { timeout: 10000 }
        );
        const structLabText = await page.locator("#main").innerText();

        // Visit #trace-it (WATCH real SVG diagram + step scrubber) & capture step6-dsa-trace-it.png
        await page.evaluate(() => { location.hash = "#trace-it"; });
        await page.waitForSelector(".pq-dsa-trace-card svg.pq-dsa-svg", { timeout: 12000 });
        await page.waitForSelector("input.pq-dsa-slider", { timeout: 10000 });
        // Advance the step scrubber to step 3/last so the DynamicArray resize badge (`RESIZED 2 → 4`) renders visibly!
        const traceAudit = await page.evaluate(() => {
          const slider = document.querySelector("input.pq-dsa-slider");
          const initialMax = Number(slider?.max || 0);
          const initialSvg = document.querySelector(".pq-dsa-trace-card svg.pq-dsa-svg")?.textContent || "";
          if (slider && initialMax > 0) {
            slider.value = String(initialMax);
            slider.dispatchEvent(new Event("input", { bubbles: true }));
          }
          const finalSvg = document.querySelector(".pq-dsa-trace-card svg.pq-dsa-svg")?.textContent || "";
          return {
            maxStep: initialMax,
            svgCount: document.querySelectorAll(".pq-dsa-trace-card svg.pq-dsa-svg").length,
            initialSvg,
            finalSvg,
            changedOnScrub: initialSvg !== finalSvg,
            hasResizeBadge: /RESIZED/i.test(finalSvg) || /capacity = 4/i.test(finalSvg),
          };
        });

        if (SCREENSHOT_DIR) {
          await page.evaluate(() => window.scrollTo(0, 0));
          const shotPath = path.join(SCREENSHOT_DIR, "step6-dsa-trace-it.png");
          await page.screenshot({ path: shotPath, fullPage: true });
          savedScreenshots.push(shotPath);
        }

        // Visit #complexity-lab (MEASURE real count_ops dual-curve SVG chart + table) & capture step6-dsa-complexity-lab.png
        await page.evaluate(() => { location.hash = "#complexity-lab"; });
        await page.waitForSelector("#main svg.pq-dsa-chart polyline, #main svg.pq-dsa-chart path", { timeout: 12000 });
        await page.waitForSelector("#main table.tbl tbody tr", { timeout: 10000 });
        const compLabAudit = await page.evaluate(() => ({
          mainText: document.querySelector("#main")?.innerText || "",
          hasChartSvg: Boolean(document.querySelector("#main svg.pq-dsa-chart")),
          rowCount: document.querySelectorAll("#main table.tbl tbody tr").length,
        }));

        if (SCREENSHOT_DIR) {
          await page.evaluate(() => window.scrollTo(0, 0));
          const shotPath = path.join(SCREENSHOT_DIR, "step6-dsa-complexity-lab.png");
          await page.screenshot({ path: shotPath, fullPage: true });
          savedScreenshots.push(shotPath);
        }

        // Open a real measure_ops activity (#play-measure-dsa-w01-measure-list-vs-set): click Measure & verify Big-O buttons
        await page.evaluate(() => { location.hash = "#play-measure-dsa-w01-measure-list-vs-set"; });
        await page.waitForSelector('[data-pq-growth-choice="O(n)"]', { timeout: 10000 });
        await page.click('[data-pq-measure-ops="true"]');
        await page.waitForSelector("#main table.tbl tbody tr", { timeout: 12000 });
        await page.click('[data-pq-growth-choice="O(n)"]');
        const measureTaskAudit = await page.evaluate(() => {
          const choices = [...document.querySelectorAll("[data-pq-growth-choice]")].map((b) => b.dataset.pqGrowthChoice);
          const selected = document.querySelector('[data-pq-growth-choice="O(n)"]')?.getAttribute("aria-pressed");
          return {
            choices,
            selected,
            hasChartSvg: Boolean(document.querySelector("#main svg.pq-dsa-chart")),
            hasBudgetLine: Boolean(document.querySelector("#main .pq-dsa-chart-budget")),
            tableRows: document.querySelectorAll("#main table.tbl tbody tr").length,
          };
        });

        // Visit #graph-quest (Week 12 unlock notice)
        await page.evaluate(() => { location.hash = "#graph-quest"; });
        await page.waitForFunction(
          () => /Opens in Week 12/i.test(document.querySelector("#main")?.innerText || ""),
          { timeout: 10000 }
        );
        const graphQuestText = await page.locator("#main").innerText();

        check(
          'step6-dsa-build-watch-measure-graph: #structure-lab, #trace-it (real SVG + scrubber), #complexity-lab (count_ops SVG + Big-O buttons) & #graph-quest (W12 notice) all work cleanly',
          /DynamicArray/.test(structLabText) &&
            /LinkedList|RobotTrail/.test(structLabText) &&
            /RingBuffer/.test(structLabText) &&
            traceAudit.svgCount >= 1 &&
            traceAudit.maxStep >= 3 &&
            traceAudit.changedOnScrub &&
            traceAudit.hasResizeBadge &&
            compLabAudit.hasChartSvg &&
            compLabAudit.rowCount >= 4 &&
            /list vs set/i.test(compLabAudit.mainText) &&
            measureTaskAudit.hasChartSvg &&
            measureTaskAudit.hasBudgetLine &&
            measureTaskAudit.tableRows >= 4 &&
            measureTaskAudit.choices.length >= 5 &&
            measureTaskAudit.selected === "true" &&
            /Opens in Week 12/i.test(graphQuestText) &&
            /Graphs \(BFS\/DFS\)/i.test(graphQuestText),
          `traceSteps=${traceAudit.maxStep}, compRows=${compLabAudit.rowCount}, bigO=[${measureTaskAudit.choices.join(",")}], graphW12=ok`
        );

        // 11D. Verify #algo-arena (Sorting Arena, Stack/Queue Command Centre, Hash Depot, BST Sandbox) + capture step6-dsa-algo-arena.png
        await page.evaluate(() => { location.hash = "#algo-arena"; });
        await page.waitForSelector('.pq-aa-root [data-lab="sorting-arena"]', { timeout: 10000 });
        // Step Sorting Arena several times so active bars & live Comparisons/Writes counters visibly populate
        const stepBtn = page.locator(".pq-aa-root button", { hasText: /^Step$/ });
        for (let i = 0; i < 6; i++) {
          if (await stepBtn.isEnabled()) await stepBtn.click();
        }
        const sortingText = await page.locator(".pq-aa-root").innerText();

        if (SCREENSHOT_DIR) {
          await page.evaluate(() => window.scrollTo(0, 0));
          const shotPath = path.join(SCREENSHOT_DIR, "step6-dsa-algo-arena.png");
          await page.screenshot({ path: shotPath, fullPage: true });
          savedScreenshots.push(shotPath);
        }

        // Switch through the other 3 Algorithm Arena labs & verify each renders cleanly
        await page.click('.pq-aa-root [data-lab="stack-queue-command"]');
        await page.waitForFunction(
          () => /Ring Buffer/i.test(document.querySelector(".pq-aa-root")?.innerText || ""),
          { timeout: 8000 }
        );
        const cmdCentreAudit = await page.evaluate(() => ({
          text: document.querySelector(".pq-aa-root")?.innerText || "",
          hasSvg: Boolean(document.querySelector(".pq-aa-root svg")),
        }));

        await page.click('.pq-aa-root [data-lab="hash-depot"]');
        await page.waitForFunction(
          () => /DEL/i.test(document.querySelector(".pq-aa-root")?.innerText || "") && /m = 11/i.test(document.querySelector(".pq-aa-root")?.innerText || ""),
          { timeout: 8000 }
        );
        const hashDepotAudit = await page.evaluate(() => ({
          text: document.querySelector(".pq-aa-root")?.innerText || "",
          slotCount: document.querySelectorAll('.pq-aa-root [aria-label^="Slot "]').length,
        }));

        await page.click('.pq-aa-root [data-lab="bst-sandbox"]');
        await page.waitForFunction(
          () => /Balanced order/i.test(document.querySelector(".pq-aa-root")?.innerText || "") && Boolean(document.querySelector(".pq-aa-root svg")),
          { timeout: 8000 }
        );
        const bstAudit = await page.evaluate(() => ({
          text: document.querySelector(".pq-aa-root")?.innerText || "",
          svgCircles: document.querySelectorAll(".pq-aa-root svg circle").length,
        }));

        check(
          'step6-dsa-algo-arena: mounts Sorting Arena, Stack/Queue Command Centre, Hash Depot (m=11 + DEL tombstones) & BST Sandbox with 0 errors',
          /Insertion Sort/i.test(sortingText) &&
            /Merge Sort/i.test(sortingText) &&
            /Comparisons/i.test(sortingText) &&
            /LIFO/i.test(cmdCentreAudit.text) &&
            /FIFO/i.test(cmdCentreAudit.text) &&
            cmdCentreAudit.hasSvg &&
            hashDepotAudit.slotCount === 11 &&
            /tombstone/i.test(hashDepotAudit.text) &&
            /Balanced order/i.test(bstAudit.text) &&
            /Sorted order/i.test(bstAudit.text) &&
            bstAudit.svgCircles >= 5 &&
            mon.consoleErrors.length === 0 &&
            mon.pageErrors.length === 0,
          `hashSlots=${hashDepotAudit.slotCount}, bstNodes=${bstAudit.svgCircles}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
        );

        await ctx.close();
      } finally {
        pyWorker.close();
      }
    }

    // 11E. Spring DSA static pages: DSA_Course_Dashboard.html (W01..W14 non-empty, 0 time.time(), 0 AA overlap) & DSA_Syllabus.html (ISTUN footer, 0 bare Istanbul University)
    {
      const ctx = await browser.newContext({ viewport: { width: 1400, height: 960 } });
      await ctx.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i, (r) =>
        r.fulfill({ status: 200, contentType: "text/css", body: "" })
      );
      const page = await ctx.newPage();
      const mon = attachPageMonitors(page);

      await page.goto(`${baseOrigin}/courses/spring/dsa/web/DSA_Course_Dashboard.html`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector(".week-btn", { timeout: 8000 });

      const dsaWeekChecks = [];
      let allDashText = "";
      for (let w = 1; w <= 14; w++) {
        await page.locator(".week-btn").nth(w - 1).click();
        const info = await page.evaluate((wk) => {
          const panel = document.getElementById(`week-${wk}`);
          const text = panel ? panel.innerText.trim() : "";
          return {
            wk,
            exists: Boolean(panel),
            active: Boolean(panel && panel.classList.contains("active")),
            len: text.length,
            text,
          };
        }, w);
        dsaWeekChecks.push(info);
        allDashText += "\n" + info.text;
      }

      const dashHtmlAudit = await page.evaluate(() => {
        const raw = document.documentElement.innerHTML || "";
        return {
          hasTimeTime: /\btime\.time\s*\(/.test(raw),
          hasAaOverlap: /\b(?:dijkstra|topological\s+sort|minimum\s+spanning\s+tree|dynamic\s+programming|a\*\s+search)\b/i.test(raw),
          hasIstun: raw.includes("Istanbul Health and Technology University (ISTUN)"),
          hasBareIstanbulUniv: /\bIstanbul University\b/.test(document.body.innerText),
          hasPyquestLink: Boolean(document.querySelector('a[href*="pyquest/dsa/"]')),
        };
      });

      await page.goto(`${baseOrigin}/courses/spring/dsa/web/DSA_Syllabus.html`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("footer", { timeout: 8000 });
      const dsaSylAudit = await page.evaluate(() => {
        const footerText = document.querySelector("footer")?.innerText || "";
        const bodyText = document.body.innerText || "";
        const pyquestLinks = [...document.querySelectorAll('a[href*="pyquest"]')].map((a) => a.getAttribute("href"));
        return {
          hasIstun: footerText.includes("Istanbul Health and Technology University (ISTUN)"),
          hasBareIstanbulUniv: /\bIstanbul University\b/.test(bodyText),
          hasTimeTime: /\btime\.time\s*\(/.test(bodyText),
          hasAaOverlap: /\b(?:dijkstra|topological\s+sort|minimum\s+spanning\s+tree|dynamic\s+programming|a\*\s+search)\b/i.test(bodyText),
          pyquestLinks,
        };
      });

      const blankDsaWeeks = dsaWeekChecks.filter((w) => !w.exists || !w.active || w.len < 80);
      const hasExactPlan =
        /Measuring Cost|count_ops/i.test(dsaWeekChecks[0]?.text || "") &&
        /RingBuffer|G-code/i.test(dsaWeekChecks[3]?.text || "") &&
        /Graph Quest|BFS/i.test(dsaWeekChecks[11]?.text || "") &&
        /Capstone|Fast Log Indexer/i.test(dsaWeekChecks[13]?.text || "");

      check(
        'step6-spring-dsa-pages: DSA_Course_Dashboard renders 14/14 non-empty weeks with 0 time.time() & 0 AA overlap; DSA_Syllabus shows ISTUN footer & 0 bare "Istanbul University"',
        blankDsaWeeks.length === 0 &&
          hasExactPlan &&
          !dashHtmlAudit.hasTimeTime &&
          !dashHtmlAudit.hasAaOverlap &&
          dashHtmlAudit.hasIstun &&
          !dashHtmlAudit.hasBareIstanbulUniv &&
          dashHtmlAudit.hasPyquestLink &&
          dsaSylAudit.hasIstun &&
          !dsaSylAudit.hasBareIstanbulUniv &&
          !dsaSylAudit.hasTimeTime &&
          !dsaSylAudit.hasAaOverlap &&
          dsaSylAudit.pyquestLinks.some((h) => h && h.includes("pyquest/dsa/")) &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `populatedWeeks=${14 - blankDsaWeeks.length}/14, timeTime=${dashHtmlAudit.hasTimeTime || dsaSylAudit.hasTimeTime}, aaOverlap=${dashHtmlAudit.hasAaOverlap || dsaSylAudit.hasAaOverlap}, istun=${dsaSylAudit.hasIstun}, bareIU=${dsaSylAudit.hasBareIstanbulUniv}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
      );

      await ctx.close();
    }
  } finally {
    await browser.close();
    srv.server.close();
  }

  console.log("");
  for (const s of savedScreenshots) {
    console.log(`Screenshot saved: ${s}`);
  }
  const failed = results.filter((r) => !r.pass);
  console.log(`\n=== PLATFORM E2E SUMMARY: ${results.length - failed.length}/${results.length} passed ===`);
  if (failed.length) {
    console.error("FAILED CHECKS:");
    for (const f of failed) {
      console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("FATAL E2E ERROR:", err);
  process.exit(1);
});
