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
 *      - CP2 Review Mode: displays all 14 built CP2 weeks unlocked with no partial-pack built-weeks note.
 *      - Prerequisite jump & return flow: DSA diagnostic weak skill (`cp1:lists`) & repeated failure
 *        trigger CP1 review suggestion -> jump shows `"Reviewing ... for DSA"` return bar ->
 *        `record_review_activity` fires on open & solve -> post-solve `"Ready to go back?"` returns to DSA.
 *   9. Step 4 Teacher Mode Review Access & Activity Tracking:
 *      - `#teacher` `"Review Access"` tab renders DSA recommended grants (`CP1`, `CP2`), toggling calls
 *        `teacher_set_review_grant`, `"Enable recommended"` enables remaining recommended courses,
 *        KPI cards + 7-column student table show skills visited & items visited/completed, and
 *        `"Manage review access"` in `"Pacing & Grades"` jumps directly to `"Review Access"`.
 *  10. Step 5 CP2 Weeks 1–4, Placement Diagnostic, `write_tests`, `refactor`, Pipeline Builder & Spring CP2 Fixes.
 *  11. Step 6 DSA Weeks 1–4, BUILD/WATCH/MEASURE, Algorithm Arena, Graph Quest, Diagnostic & Spring DSA Plan.
 *  12. Step 7 Student Project Lab & Weekly In-Class Schedule (Course Home schedules hidden on review cards,
 *      CP2 & DSA `#projects` assigned header, fixed variant badge, 30/30/40 policy pill, calendar due dates,
 *      Load My Dataset, Submit Step via real Python PQ_HARNESS, own Random Demos, Live Data Drop + timer +
 *      Live change display, Server Project Grade mandatory final pass gate, review-only guard).
 *  13. Step 7 Teacher Mode `"Projects"` Tab (CP1 plain notice, CP2 & DSA Policy Editor, Random Draw,
 *      Fair Demo Drawer + Mark Absent & Redraw, Live Data Drop release + Yes/Partly/No + Pass/Fail save,
 *      Student × Project Steps Grid with PASS vs FAIL (Final required), UTF-8 BOM formula-safe CSV export).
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
  "/engine/project-lab.js",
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

  // -------------------------------------------------------------------------
  // Step 7 Stateful Term Projects Mock Store (synthetic QA fixtures ONLY)
  // -------------------------------------------------------------------------
  const STEP7_CP2_STEPS = [
    { step_id: "w03_plan", label: "Week 3: Decomposition plan", week: 3, due_week: 3, order_idx: 1, due_date: "2026-03-08", due_at: "2026-03-08T23:59:59Z" },
    { step_id: "w05_clean", label: "Weeks 5–6: Read, validate, and clean", week: 5, due_week: 6, order_idx: 2, due_date: "2026-03-29", due_at: "2026-03-29T23:59:59Z" },
    { step_id: "w07_numpy_plot", label: "Weeks 7–8: Compute with NumPy & plot with Matplotlib", week: 7, due_week: 8, order_idx: 3, due_date: "2026-04-12", due_at: "2026-04-12T23:59:59Z" },
    { step_id: "w09_tests", label: "Week 9: assert unit & invariant tests", week: 9, due_week: 9, order_idx: 4, due_date: "2026-04-19", due_at: "2026-04-19T23:59:59Z" },
    { step_id: "w10_modules", label: "Weeks 10–11: Measure speed & split into modules", week: 10, due_week: 11, order_idx: 5, due_date: "2026-05-03", due_at: "2026-05-03T23:59:59Z" },
    { step_id: "w12_extend", label: "Weeks 12–14: Extend & final live presentation", week: 12, due_week: 14, order_idx: 6, due_date: "2026-05-24", due_at: "2026-05-24T23:59:59Z" },
  ];

  const STEP7_DSA_STEPS = [
    { step_id: "w04_naive", label: "Week 4: Working naive prototype", week: 4, due_week: 4, order_idx: 1, due_date: "2026-03-15", due_at: "2026-03-15T23:59:59Z" },
    { step_id: "w07_improve1", label: "Weeks 7–8: First data-structure improvement & op-count proof", week: 7, due_week: 8, order_idx: 2, due_date: "2026-04-12", due_at: "2026-04-12T23:59:59Z" },
    { step_id: "w09_improve2", label: "Weeks 9–11: Second structure — heap / BST / hash", week: 9, due_week: 11, order_idx: 3, due_date: "2026-05-03", due_at: "2026-05-03T23:59:59Z" },
    { step_id: "w12_graph", label: "Weeks 12–13: Graph extension (BFS/DFS)", week: 12, due_week: 13, order_idx: 4, due_date: "2026-05-17", due_at: "2026-05-17T23:59:59Z" },
    { step_id: "w14_bench", label: "Week 14: Final benchmark — before vs after", week: 14, due_week: 14, order_idx: 5, due_date: "2026-05-24", due_at: "2026-05-24T23:59:59Z" },
  ];

  const STEP7_PROJECTS_BY_COURSE = {
    cp2: [
      { project_slug: "motor-current", project_number: 1, title: "Motor Current Anomaly Reporter", summary: "Clean 24 V DC motor telemetry and detect stall/overload anomalies." },
      { project_slug: "printer-3d", project_number: 2, title: "3D Printer Temperature and Layer-Time Analyzer", summary: "Measure thermistor setpoint tracking and per-layer durations." },
      { project_slug: "cnc-gcode", project_number: 3, title: "CNC G-Code Statistics and Toolpath Plotter", summary: "Parse 3-axis CNC G-code, validate limits, and plot toolpaths." },
      { project_slug: "line-follower", project_number: 4, title: "Line-Follower Robot Run Analyzer", summary: "Validate 5-channel IR array logs and compute lap diagnostics." },
      { project_slug: "battery-discharge", project_number: 5, title: "Battery Discharge Test Report", summary: "Integrate capacity (Ah), energy (Wh), and internal resistance." },
      { project_slug: "conveyor-jam", project_number: 6, title: "Conveyor Belt Jam & Throughput Analyzer", summary: "Track conveyor throughput and isolate jam durations." },
      { project_slug: "greenhouse-log", project_number: 7, title: "Greenhouse Climate Log & Alert Tool", summary: "Clean greenhouse sensor telemetry and detect climate excursions." },
      { project_slug: "imu-vibration", project_number: 8, title: "IMU Vibration & Bearing Health Monitor", summary: "Analyze 3-axis vibration RMS and peak spikes." },
      { project_slug: "energy-meter", project_number: 9, title: "Smart Lab Energy Meter Report", summary: "Aggregate power draw, tariff periods, and peak demand." },
      { project_slug: "drone-flight", project_number: 10, title: "Quadcopter Flight Log Quality Checker", summary: "Validate altitude, tilt, and battery logs from test flights." },
      { project_slug: "pid-tuning", project_number: 11, title: "PID Step-Response Tuning Evaluator", summary: "Compute rise time, overshoot, and settling metrics." },
      { project_slug: "elevator-log", project_number: 12, title: "Elevator Event Log Analyzer", summary: "Pair floor call waits and summarize floor traffic and faults." },
    ],
    dsa: [
      { project_slug: "robot-scheduler", project_number: 1, title: "Priority Robot Task Scheduler", summary: "Schedule workcell robot tasks with heap, hash map, BST, and BFS." },
      { project_slug: "gcode-editor", project_number: 2, title: "Undoable G-Code Editor & Validator", summary: "Implement stack undo/redo, gap buffer, and syntax checks." },
      { project_slug: "sensor-indexer", project_number: 3, title: "Time-Series Sensor Log Indexer", summary: "Index sensor readings with hash map, sorted intervals, and BST." },
      { project_slug: "warehouse-robot", project_number: 4, title: "Warehouse Robot Shortest-Path Planner", summary: "Plan obstacle-free routes with queues, hash sets, and BFS." },
      { project_slug: "vibration-spike", project_number: 5, title: "Sliding-Window Vibration Spike Tracker", summary: "Track rolling maxima with deque and heap structures." },
      { project_slug: "parts-inventory", project_number: 6, title: "Mechatronics Parts Inventory Engine", summary: "Manage SKU lookups, range queries, and dependency graphs." },
      { project_slug: "fast-log-indexer", project_number: 7, title: "Fast Log Indexer & Anomaly Search", summary: "Accelerate log search with hashing, heaps, and inverted index." },
      { project_slug: "factory-network", project_number: 8, title: "Factory Floor Network Reachability", summary: "Model machine links and compute BFS/DFS reachability." },
      { project_slug: "elevator-controller", project_number: 9, title: "Multi-Car Elevator Dispatch Controller", summary: "Dispatch elevator cars with priority queues and zone graphs." },
      { project_slug: "welding-queue", project_number: 10, title: "Robotic Welding Station Queue", summary: "Manage ring buffer, priority queue, and rework graph." },
      { project_slug: "teach-pendant", project_number: 11, title: "Robot Teach-Pendant Command Replay", summary: "Store waypoints in linked structures with stack undo." },
      { project_slug: "parcel-conveyor", project_number: 12, title: "Parcel Sorting Conveyor Simulation", summary: "Route parcels across chutes with queues, heaps, and BFS reroute." },
    ],
  };

  function computeMockProjectGrade(studentRec, policy, stepsMeta) {
    const pol = {
      steps_weight_pct: Number(policy?.steps_weight_pct ?? 30),
      demos_weight_pct: Number(policy?.demos_weight_pct ?? 30),
      final_weight_pct: Number(policy?.final_weight_pct ?? 40),
      late_step_score_pct: Number(policy?.late_step_score_pct ?? 0),
      require_final_pass: policy?.require_final_pass !== false,
    };
    const stepsTotal = stepsMeta.length || 1;
    let onTime = 0;
    let late = 0;
    let completed = 0;
    let stepPts = 0;
    for (const st of stepsMeta) {
      const sub = studentRec.steps_by_id?.[st.step_id];
      if (sub && sub.passed) {
        completed++;
        if (sub.is_late) {
          late++;
          sub.effective_score = pol.late_step_score_pct;
          stepPts += pol.late_step_score_pct;
        } else {
          onTime++;
          sub.effective_score = 100;
          stepPts += 100;
        }
      }
    }
    const stepsScorePct = Math.round((stepPts / stepsTotal) * 100) / 100;
    const scoredDemos = (studentRec.demos || []).filter((d) => d.status === "scored" && d.score != null);
    const demosCount = scoredDemos.length;
    const demosAvg2 = demosCount > 0
      ? Math.round((scoredDemos.reduce((acc, d) => acc + Number(d.score), 0) / demosCount) * 100) / 100
      : null;
    const demosScorePct = demosAvg2 != null ? Math.round((demosAvg2 / 2) * 10000) / 100 : 0;
    const finDrop = studentRec.final_drop || null;
    const finalScorePct = finDrop && finDrop.presentation_score != null ? Number(finDrop.presentation_score) : null;
    const finalPassed = Boolean(finDrop && finDrop.presentation_passed === true);
    const rawGrade = Math.round((
      (stepsScorePct * pol.steps_weight_pct +
        demosScorePct * pol.demos_weight_pct +
        (finalScorePct != null ? finalScorePct : 0) * pol.final_weight_pct) / 100
    ) * 100) / 100;
    let projectPassed = false;
    let failReason = null;
    if (pol.require_final_pass && !finalPassed) {
      projectPassed = false;
      failReason = "final_presentation_not_passed";
    } else if (rawGrade >= 50) {
      projectPassed = true;
    } else {
      projectPassed = false;
      failReason = "below_passing_score";
    }
    const weightedScore = projectPassed ? rawGrade : 0;
    return {
      score: rawGrade,
      raw_project_grade: rawGrade,
      weighted_score: weightedScore,
      max_score: 100,
      steps_score_pct: stepsScorePct,
      steps_completed: completed,
      steps_on_time: onTime,
      steps_late: late,
      steps_total: stepsTotal,
      demos_score_pct: demosScorePct,
      demos_count: demosCount,
      demos_avg_2: demosAvg2,
      final_score_pct: finalScorePct,
      final_passed: finalPassed,
      project_passed: projectPassed,
      fail_reason: failReason,
      policy: pol,
      computed_at: new Date().toISOString(),
    };
  }

  const CP2_GOOGLE_CLASS_ID = "cccc0003-0003-4003-8003-000000000003";
  let step7DrawSeq = 10;
  let step7DropSeq = 10;

  const projectStateByClass = new Map([
    [
      CP2_GOOGLE_CLASS_ID,
      {
        course_id: "cp2",
        policy: { steps_weight_pct: 30, demos_weight_pct: 30, final_weight_pct: 40, late_step_score_pct: 0, require_final_pass: true },
        students: [
          {
            student_id: "s-cp2-step5",
            student_no: "2026401",
            full_name: "Emre Yildiz",
            assignment: {
              project_slug: "motor-current",
              project_number: 1,
              title: "Motor Current Anomaly Reporter",
              project_title: "Motor Current Anomaly Reporter",
              summary: "Clean 24 V DC motor telemetry and detect stall/overload anomalies.",
              variant_index: 7,
              assigned_at: "2026-03-02T09:00:00Z",
            },
            steps_by_id: {
              w03_plan: { step_id: "w03_plan", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 42 },
              w05_clean: { step_id: "w05_clean", status: "late", passed: true, passed_on_time: false, is_late: true, raw_score: 100, effective_score: 0, attempt_count: 2, ops_count: 118 },
              w07_numpy_plot: { step_id: "w07_numpy_plot", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
              w09_tests: { step_id: "w09_tests", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
              w10_modules: { step_id: "w10_modules", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
              w12_extend: { step_id: "w12_extend", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
            },
            demos: [
              { id: "demo-cp2-1", draw_id: "demo-cp2-1", week: 4, session_label: "Week 4 Lab", status: "scored", score: 2, note: "Explained CSV cleaning and filter logic cleanly.", drawn_at: "2026-03-18T10:15:00Z", scored_at: "2026-03-18T10:22:00Z" },
              { id: "demo-cp2-2", draw_id: "demo-cp2-2", week: 6, session_label: "Week 6 Lab", status: "scored", score: 1, note: "Code worked; explain threshold edge case more clearly.", drawn_at: "2026-04-01T10:10:00Z", scored_at: "2026-04-01T10:18:00Z" },
            ],
            midterm_drop: {
              id: "drop-cp2-emre-mid",
              drop_id: "drop-cp2-emre-mid",
              phase: "midterm",
              project_slug: "motor-current",
              project_number: 1,
              project_title: "Motor Current Anomaly Reporter",
              step_id: "w07_numpy_plot",
              variant_index: 40,
              released_at: "2026-04-15T10:00:00Z",
              dataset_payload: { motor_id: "M-MID-40", samples_a: [3.0, 5.0, 11.0], limit_a: 10.0 },
              submitted_output: { mean_a: 6.3333, overload_count: 1 },
              ops_count: 88,
              output_passed: true,
              submitted_at: "2026-04-15T10:03:15Z",
              elapsed_seconds: 195,
              live_change_task: "Raise overload cutoff to 12.0 A",
              live_change_status: "yes",
              presentation_score: 90,
              presentation_passed: true,
              teacher_note: "Clean live update and clear explanation.",
              scored_at: "2026-04-15T10:09:00Z",
            },
            final_drop: {
              id: "drop-cp2-emre-fin",
              drop_id: "drop-cp2-emre-fin",
              phase: "final",
              project_slug: "motor-current",
              project_number: 1,
              project_title: "Motor Current Anomaly Reporter",
              step_id: "w12_extend",
              variant_index: 41,
              released_at: new Date(Date.now() - 125000).toISOString(),
              dataset_payload: { motor_id: "M-UNSEEN-41", samples_a: [4.0, 8.0, 12.0], limit_a: 10.0 },
              submitted_output: null,
              ops_count: null,
              output_passed: null,
              submitted_at: null,
              elapsed_seconds: null,
              live_change_task: null,
              live_change_status: null,
              presentation_score: null,
              presentation_passed: null,
              teacher_note: null,
              scored_at: null,
            },
          },
          {
            student_id: "s-cp2-p2",
            student_no: "2026402",
            full_name: "Ömer Şahin",
            assignment: {
              project_slug: "printer-3d",
              project_number: 2,
              title: "3D Printer Temperature and Layer-Time Analyzer",
              project_title: "3D Printer Temperature and Layer-Time Analyzer",
              summary: "Measure thermistor setpoint tracking and per-layer durations.",
              variant_index: 14,
              assigned_at: "2026-03-02T09:00:00Z",
            },
            steps_by_id: {
              w03_plan: { step_id: "w03_plan", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 35 },
              w05_clean: { step_id: "w05_clean", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 90 },
              w07_numpy_plot: { step_id: "w07_numpy_plot", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 112 },
              w09_tests: { step_id: "w09_tests", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 64 },
              w10_modules: { step_id: "w10_modules", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 77 },
              w12_extend: { step_id: "w12_extend", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 105 },
            },
            demos: [
              { id: "demo-cp2-o1", draw_id: "demo-cp2-o1", week: 5, session_label: "Week 5 Lab", status: "scored", score: 2, note: "Solid demo.", drawn_at: "2026-03-25T10:00:00Z", scored_at: "2026-03-25T10:10:00Z" },
              { id: "demo-cp2-o2", draw_id: "demo-cp2-o2", week: 8, session_label: "Week 8 Lab", status: "scored", score: 2, note: "Clear plots.", drawn_at: "2026-04-15T10:00:00Z", scored_at: "2026-04-15T10:10:00Z" },
            ],
            midterm_drop: null,
            final_drop: {
              id: "drop-cp2-omer-fin",
              drop_id: "drop-cp2-omer-fin",
              phase: "final",
              project_slug: "printer-3d",
              project_number: 2,
              project_title: "3D Printer Temperature and Layer-Time Analyzer",
              step_id: "w12_extend",
              variant_index: 42,
              released_at: "2026-05-24T11:00:00Z",
              dataset_payload: { printer_id: "P-42", temps: [200.0, 215.0] },
              submitted_output: { max_temp: 199.0 },
              ops_count: 52,
              output_passed: false,
              submitted_at: "2026-05-24T11:04:10Z",
              elapsed_seconds: 250,
              live_change_task: "Ignore bed warmup rows below 40 C",
              live_change_status: "no",
              presentation_score: 40,
              presentation_passed: false,
              teacher_note: "Could not explain or complete the live change.",
              scored_at: "2026-05-24T11:12:00Z",
            },
          },
          {
            student_id: "s-cp2-p3",
            student_no: "2026403",
            full_name: "=SUM(1+1) Formula",
            assignment: {
              project_slug: "cnc-gcode",
              project_number: 3,
              title: "CNC G-Code Statistics and Toolpath Plotter",
              project_title: "CNC G-Code Statistics and Toolpath Plotter",
              summary: "Parse 3-axis CNC G-code, validate limits, and plot toolpaths.",
              variant_index: 21,
              assigned_at: "2026-03-02T09:00:00Z",
            },
            steps_by_id: {
              w03_plan: { step_id: "w03_plan", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 44 },
              w05_clean: { step_id: "w05_clean", status: "missing", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
              w07_numpy_plot: { step_id: "w07_numpy_plot", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 89 },
              w09_tests: { step_id: "w09_tests", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 55 },
              w10_modules: { step_id: "w10_modules", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 68 },
              w12_extend: { step_id: "w12_extend", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 91 },
            },
            demos: [
              { id: "demo-cp2-f1", draw_id: "demo-cp2-f1", week: 5, session_label: "Week 5 Lab", status: "scored", score: 2, note: "Well structured parser.", drawn_at: "2026-03-25T10:20:00Z", scored_at: "2026-03-25T10:28:00Z" },
            ],
            midterm_drop: null,
            final_drop: {
              id: "drop-cp2-form-fin",
              drop_id: "drop-cp2-form-fin",
              phase: "final",
              project_slug: "cnc-gcode",
              project_number: 3,
              project_title: "CNC G-Code Statistics and Toolpath Plotter",
              step_id: "w12_extend",
              variant_index: 43,
              released_at: "2026-05-24T11:30:00Z",
              dataset_payload: { moves: 12 },
              submitted_output: { moves: 12 },
              ops_count: 71,
              output_passed: true,
              submitted_at: "2026-05-24T11:32:45Z",
              elapsed_seconds: 165,
              live_change_task: "Report rapid vs feed distance separately",
              live_change_status: "yes",
              presentation_score: 92,
              presentation_passed: true,
              teacher_note: "Fast live edit.",
              scored_at: "2026-05-24T11:38:00Z",
            },
          },
          {
            student_id: "s-cp2-p4",
            student_no: "2026404",
            full_name: "Defne Aksoy",
            assignment: null,
            steps_by_id: {},
            demos: [],
            midterm_drop: null,
            final_drop: null,
          },
        ],
        open_draws: [],
      },
    ],
    [
      DSA_REVIEW_CLASS_ID,
      {
        course_id: "dsa",
        policy: { steps_weight_pct: 30, demos_weight_pct: 30, final_weight_pct: 40, late_step_score_pct: 0, require_final_pass: true },
        students: [
          {
            student_id: "s-dsa-step6",
            student_no: "2026501",
            full_name: "Kerem Kaya",
            assignment: {
              project_slug: "robot-scheduler",
              project_number: 1,
              title: "Priority Robot Task Scheduler",
              project_title: "Priority Robot Task Scheduler",
              summary: "Schedule workcell robot tasks with heap, hash map, BST, and BFS.",
              variant_index: 12,
              assigned_at: "2026-03-02T09:00:00Z",
            },
            steps_by_id: {
              w04_naive: { step_id: "w04_naive", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 240 },
              w07_improve1: { step_id: "w07_improve1", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
              w09_improve2: { step_id: "w09_improve2", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
              w12_graph: { step_id: "w12_graph", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
              w14_bench: { step_id: "w14_bench", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
            },
            demos: [
              { id: "demo-dsa-1", draw_id: "demo-dsa-1", week: 5, session_label: "Week 5 DSA Lab", status: "scored", score: 2, note: "Explained O(log n) heap sift-up invariant clearly.", drawn_at: "2026-03-26T14:00:00Z", scored_at: "2026-03-26T14:08:00Z" },
            ],
            midterm_drop: null,
            final_drop: {
              id: "drop-dsa-kerem-fin",
              drop_id: "drop-dsa-kerem-fin",
              phase: "final",
              project_slug: "robot-scheduler",
              project_number: 1,
              project_title: "Priority Robot Task Scheduler",
              step_id: "w14_bench",
              variant_index: 40,
              released_at: "2026-05-25T13:00:00Z",
              dataset_payload: { tasks: [{ id: "T2", prio: 1 }, { id: "T1", prio: 3 }] },
              submitted_output: { dispatched_ids: ["T2", "T1"], duplicate_count: 0 },
              ops_count: 61,
              output_passed: true,
              submitted_at: "2026-05-25T13:02:30Z",
              elapsed_seconds: 150,
              live_change_task: "Skip closed workcell zone Z3 during dispatch",
              live_change_status: "yes",
              presentation_score: 90,
              presentation_passed: true,
              teacher_note: "Great op-count comparison and live BFS update.",
              scored_at: "2026-05-25T13:09:00Z",
            },
          },
          {
            student_id: "s-dsa-review",
            student_no: "2026301",
            full_name: "Selin Arslan",
            assignment: {
              project_slug: "warehouse-robot",
              project_number: 4,
              title: "Warehouse Robot Shortest-Path Planner",
              project_title: "Warehouse Robot Shortest-Path Planner",
              summary: "Plan obstacle-free routes with queues, hash sets, and BFS.",
              variant_index: 5,
              assigned_at: "2026-03-02T09:00:00Z",
            },
            steps_by_id: {
              w04_naive: { step_id: "w04_naive", status: "on_time", passed: true, passed_on_time: true, is_late: false, raw_score: 100, effective_score: 100, attempt_count: 1, ops_count: 180 },
              w07_improve1: { step_id: "w07_improve1", status: "late", passed: true, passed_on_time: false, is_late: true, raw_score: 100, effective_score: 0, attempt_count: 2, ops_count: 95 },
              w09_improve2: { step_id: "w09_improve2", status: "missing", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
              w12_graph: { step_id: "w12_graph", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
              w14_bench: { step_id: "w14_bench", status: "not_started", passed: false, passed_on_time: false, is_late: false, raw_score: null, effective_score: null, attempt_count: 0, ops_count: null },
            },
            demos: [
              { id: "demo-dsa-s1", draw_id: "demo-dsa-s1", week: 5, session_label: "Week 5 DSA Lab", status: "scored", score: 1, note: "Working BFS; review queue complexity.", drawn_at: "2026-03-26T14:15:00Z", scored_at: "2026-03-26T14:22:00Z" },
            ],
            midterm_drop: null,
            final_drop: {
              id: "drop-dsa-selin-fin",
              drop_id: "drop-dsa-selin-fin",
              phase: "final",
              project_slug: "warehouse-robot",
              project_number: 4,
              project_title: "Warehouse Robot Shortest-Path Planner",
              step_id: "w14_bench",
              variant_index: 41,
              released_at: "2026-05-25T13:30:00Z",
              dataset_payload: { grid: [[0, 0], [0, 0]] },
              submitted_output: null,
              ops_count: null,
              output_passed: null,
              submitted_at: null,
              elapsed_seconds: null,
              live_change_task: "Add blocked cell at (1, 0)",
              live_change_status: "no",
              presentation_score: 35,
              presentation_passed: false,
              teacher_note: "Did not complete final live presentation.",
              scored_at: "2026-05-25T13:45:00Z",
            },
          },
        ],
        open_draws: [],
      },
    ],
  ]);

  function getOrInitProjectClassState(cls) {
    if (projectStateByClass.has(cls.class_id)) return projectStateByClass.get(cls.class_id);
    const enrolledStudents = [...students.values()]
      .filter((s) => s.classIds && s.classIds.has(cls.class_id))
      .map((s) => ({
        student_id: s.student_id,
        student_no: s.student_no,
        full_name: s.full_name,
        assignment: null,
        steps_by_id: {},
        demos: [],
        midterm_drop: null,
        final_drop: null,
      }));
    const state = {
      course_id: cls.course_id,
      policy: { steps_weight_pct: 30, demos_weight_pct: 30, final_weight_pct: 40, late_step_score_pct: 0, require_final_pass: true },
      students: enrolledStudents,
      open_draws: [],
    };
    projectStateByClass.set(cls.class_id, state);
    return state;
  }

  function buildTeacherProjectGridResponse(cls) {
    const st = getOrInitProjectClassState(cls);
    const stepsMeta = cls.course_id === "dsa" ? STEP7_DSA_STEPS : STEP7_CP2_STEPS;
    const baseProjects = STEP7_PROJECTS_BY_COURSE[cls.course_id] || [];
    const counts = new Map();
    for (const stu of st.students) {
      const slug = stu.assignment?.project_slug;
      if (slug) counts.set(slug, (counts.get(slug) || 0) + 1);
    }
    const projects = baseProjects.map((p) => ({
      ...p,
      steps_meta: stepsMeta,
      assigned_count: counts.get(p.project_slug) || 0,
    }));
    const recentDrops = [];
    const studentsOut = st.students.map((stu) => {
      const grade = computeMockProjectGrade(stu, st.policy, stepsMeta);
      const scoredDemos = (stu.demos || []).filter((d) => d.status === "scored");
      const dataDrops = [stu.midterm_drop, stu.final_drop].filter(Boolean).map((d) => ({
        ...d,
        student_id: stu.student_id,
        student_no: stu.student_no,
        full_name: stu.full_name,
      }));
      for (const d of dataDrops) recentDrops.push(d);
      return {
        student_id: stu.student_id,
        student_no: stu.student_no,
        full_name: stu.full_name,
        assignment: stu.assignment ? { ...stu.assignment } : null,
        steps_by_id: { ...(stu.steps_by_id || {}) },
        demos: scoredDemos,
        demo_count: scoredDemos.length,
        demo_drawn_total: (stu.demos || []).filter((d) => d.status !== "absent").length,
        demo_avg: grade.demos_avg_2,
        midterm_drop: stu.midterm_drop ? { ...stu.midterm_drop } : null,
        final_drop: stu.final_drop ? { ...stu.final_drop } : null,
        data_drops: dataDrops,
        grade,
      };
    });
    recentDrops.sort((a, b) => (Date.parse(b.released_at || "") || 0) - (Date.parse(a.released_at || "") || 0));
    return {
      ok: true,
      class_id: cls.class_id,
      course_id: cls.course_id,
      course_key: cls.course_key,
      display_name: cls.display_name,
      policy: { ...st.policy },
      has_calendar: true,
      steps: stepsMeta,
      projects,
      students: studentsOut,
      open_draws: st.open_draws.filter((d) => d.status === "drawn"),
      recent_drops: recentDrops,
    };
  }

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
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((wk) => [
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

        // --- Step 7 Term Projects — Student & Teacher Mock RPCs ---
        if (rpcName === "get_my_project_status") {
          const cid = String(body?.p_course_id || "").trim().toLowerCase();
          if (caller.isTeacher) {
            return json(200, {
              ok: true,
              demo: true,
              is_review: false,
              course_id: cid,
              policy: { steps_weight_pct: 30, demos_weight_pct: 30, final_weight_pct: 40, late_step_score_pct: 0, require_final_pass: true },
              assigned: false,
              assignment: null,
              project: null,
              steps: [],
              demos: [],
              data_drops: [],
              grade: null,
            });
          }
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "Class pass required." });
          const enrolled = enrolledClassesForStudent(st);
          const matchCls = enrolled.find((c) => c.course_id === cid && (!body?.p_class_id || c.class_id === body.p_class_id)) || null;
          if (!matchCls) {
            const reviewCourses = new Set();
            for (const c of enrolled) for (const rc of c.review_courses || []) reviewCourses.add(rc);
            if (reviewCourses.has(cid)) {
              return json(200, {
                ok: true,
                course_id: cid,
                class_id: null,
                is_review: true,
                assigned: false,
                assignment: null,
                project: null,
                steps: [],
                demos: [],
                data_drops: [],
                grade: null,
                message: "Term projects are for students enrolled in this course only.",
              });
            }
            return json(200, { ok: false, error: "Not enrolled in this course." });
          }
          const clsState = getOrInitProjectClassState(matchCls);
          const stepsMeta = cid === "dsa" ? STEP7_DSA_STEPS : STEP7_CP2_STEPS;
          const stuRec = clsState.students.find((s) => s.student_id === st.student_id) || null;
          const asgn = stuRec?.assignment || null;
          const stepsOut = stepsMeta.map((m) => {
            const sub = (stuRec?.steps_by_id && stuRec.steps_by_id[m.step_id]) || {};
            return {
              ...m,
              status: sub.status || "not_started",
              passed: Boolean(sub.passed),
              passed_on_time: Boolean(sub.passed_on_time),
              is_late: Boolean(sub.is_late),
              raw_score: sub.raw_score ?? null,
              effective_score: sub.effective_score ?? null,
              attempt_count: Number(sub.attempt_count || 0),
              ops_count: sub.ops_count ?? null,
            };
          });
          const ownDemos = (stuRec?.demos || []).filter((d) => d.status === "scored");
          const ownDrops = [stuRec?.midterm_drop, stuRec?.final_drop].filter(Boolean).map((d) => {
            // Strictly strip any expected_output / fault_summary!
            const copy = { ...d };
            delete copy.expected_output;
            delete copy.fault_summary;
            return copy;
          });
          const grade = stuRec && asgn ? computeMockProjectGrade(stuRec, clsState.policy, stepsMeta) : null;
          return json(200, {
            ok: true,
            course_id: cid,
            class_id: matchCls.class_id,
            display_name: matchCls.display_name,
            is_review: false,
            policy: { ...clsState.policy },
            assigned: Boolean(asgn),
            assignment: asgn ? { ...asgn } : null,
            project: asgn ? { project_slug: asgn.project_slug, project_number: asgn.project_number, title: asgn.title, summary: asgn.summary, steps_meta: stepsMeta } : null,
            steps: stepsOut,
            demos: ownDemos,
            data_drops: ownDrops,
            grade,
          });
        }

        if (rpcName === "get_project_step_dataset") {
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "Class pass required." });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const clsState = getOrInitProjectClassState(cls);
          const stuRec = clsState.students.find((s) => s.student_id === st.student_id);
          if (!stuRec || !stuRec.assignment) {
            return json(200, { ok: false, error: "No project assigned." });
          }
          const stepId = String(body?.p_step_id || "").trim();
          const payload = cls.course_id === "dsa"
            ? {
                step_id: stepId,
                variant_index: stuRec.assignment.variant_index,
                tasks: [
                  { task_id: "T2", priority: 1 },
                  { task_id: "T1", priority: 3 },
                ],
                duplicates: 1,
              }
            : {
                step_id: stepId,
                variant_index: stuRec.assignment.variant_index,
                motor_id: "M1",
                samples_a: [4.0, 6.0, 11.0, 4.0],
                overload_a: 10.0,
              };
          // Strictly dataset_payload ONLY — NEVER expected_output or fault_summary!
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            project_slug: stuRec.assignment.project_slug,
            step_id: stepId,
            variant_index: stuRec.assignment.variant_index,
            dataset_payload: payload,
          });
        }

        if (rpcName === "submit_project_step") {
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "Class pass required." });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const clsState = getOrInitProjectClassState(cls);
          const stepsMeta = cls.course_id === "dsa" ? STEP7_DSA_STEPS : STEP7_CP2_STEPS;
          const stuRec = clsState.students.find((s) => s.student_id === st.student_id);
          if (!stuRec || !stuRec.assignment) return json(200, { ok: false, error: "No project assigned." });
          const stepId = String(body?.p_step_id || "").trim();
          const out = body?.p_output && typeof body.p_output === "object" ? body.p_output : {};
          const expected = cls.course_id === "dsa"
            ? { dispatched_ids: ["T2", "T1"], duplicate_count: 1 }
            : { mean_current_a: 6.25, overload_count: 1 };
          const details = Object.entries(expected).map(([k, expVal]) => {
            const hasKey = Object.prototype.hasOwnProperty.call(out, k);
            const matched = hasKey && JSON.stringify(out[k]) === JSON.stringify(expVal);
            return { key: k, matched, reason: !hasKey ? "missing_key" : matched ? "ok" : "mismatch" };
          });
          const matchedKeys = details.filter((d) => d.matched).length;
          const passed = matchedKeys === details.length;
          const prev = stuRec.steps_by_id[stepId] || { attempt_count: 0 };
          const nextStep = {
            step_id: stepId,
            status: passed ? "on_time" : "failed",
            passed,
            passed_on_time: passed,
            is_late: false,
            raw_score: passed ? 100 : 0,
            effective_score: passed ? 100 : 0,
            attempt_count: (prev.attempt_count || 0) + 1,
            ops_count: body?.p_ops ?? null,
          };
          stuRec.steps_by_id[stepId] = nextStep;
          const grade = computeMockProjectGrade(stuRec, clsState.policy, stepsMeta);
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            project_slug: stuRec.assignment.project_slug,
            step_id: stepId,
            variant_index: stuRec.assignment.variant_index,
            passed,
            step_passed: passed,
            passed_on_time: passed,
            is_late: false,
            status: nextStep.status,
            raw_score: nextStep.raw_score,
            effective_score: nextStep.effective_score,
            attempt_count: nextStep.attempt_count,
            matched_keys: matchedKeys,
            total_keys: details.length,
            details,
            grade,
          });
        }

        if (rpcName === "submit_project_data_drop") {
          let st = caller.uid ? findStudentByAuthUid(caller.uid) : null;
          if (!st && body?.p_guest_token) {
            const g = guestTokens.get(body.p_guest_token);
            if (g) st = students.get(g.student_id) || null;
          }
          if (!st) return json(401, { ok: false, error: "Class pass required." });
          const dropId = String(body?.p_drop_id || "").trim();
          let targetDrop = null;
          for (const clsState of projectStateByClass.values()) {
            const stuRec = clsState.students.find((s) => s.student_id === st.student_id);
            if (!stuRec) continue;
            if (stuRec.midterm_drop && stuRec.midterm_drop.drop_id === dropId) targetDrop = stuRec.midterm_drop;
            if (stuRec.final_drop && stuRec.final_drop.drop_id === dropId) targetDrop = stuRec.final_drop;
          }
          if (!targetDrop) return json(200, { ok: false, error: "Data drop not found." });
          const out = body?.p_output && typeof body.p_output === "object" ? body.p_output : {};
          const expected = { peak_a: 12.0, overload_count: 1 };
          const details = Object.entries(expected).map(([k, expVal]) => {
            const hasKey = Object.prototype.hasOwnProperty.call(out, k);
            const matched = hasKey && Number(out[k]) === Number(expVal);
            return { key: k, matched, reason: !hasKey ? "missing_key" : matched ? "ok" : "mismatch" };
          });
          const matchedKeys = details.filter((d) => d.matched).length;
          const outputPassed = matchedKeys === details.length;
          const nowIso = new Date().toISOString();
          const elapsedSec = Math.max(1, Math.round((Date.now() - (Date.parse(targetDrop.released_at) || Date.now())) / 1000));
          targetDrop.submitted_output = out;
          targetDrop.ops_count = body?.p_ops ?? null;
          targetDrop.output_passed = outputPassed;
          targetDrop.submitted_at = nowIso;
          targetDrop.elapsed_seconds = elapsedSec;
          return json(200, {
            ok: true,
            drop_id: dropId,
            phase: targetDrop.phase,
            project_slug: targetDrop.project_slug,
            step_id: targetDrop.step_id,
            variant_index: targetDrop.variant_index,
            output_passed: outputPassed,
            submitted_at: nowIso,
            elapsed_seconds: elapsedSec,
            matched_keys: matchedKeys,
            total_keys: details.length,
            details,
          });
        }

        if (rpcName === "teacher_get_project_grid") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          return json(200, buildTeacherProjectGridResponse(cls));
        }

        if (rpcName === "teacher_set_project_policy") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const clsState = getOrInitProjectClassState(cls);
          const p = body?.p_policy || {};
          clsState.policy = {
            steps_weight_pct: Number(p.steps_weight_pct ?? 30),
            demos_weight_pct: Number(p.demos_weight_pct ?? 30),
            final_weight_pct: Number(p.final_weight_pct ?? 40),
            late_step_score_pct: Number(p.late_step_score_pct ?? 0),
            require_final_pass: p.require_final_pass !== false,
          };
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            policy: { ...clsState.policy },
            recomputed_students: clsState.students.length,
          });
        }

        if (rpcName === "teacher_assign_projects_random") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const clsState = getOrInitProjectClassState(cls);
          const catalog = STEP7_PROJECTS_BY_COURSE[cls.course_id] || [];
          const reassign = Boolean(body?.p_reassign_existing);
          let assignedCount = 0;
          let skippedCount = 0;
          const usedCounts = new Map(catalog.map((p) => [p.project_slug, 0]));
          for (const s of clsState.students) {
            if (!reassign && s.assignment?.project_slug) {
              usedCounts.set(s.assignment.project_slug, (usedCounts.get(s.assignment.project_slug) || 0) + 1);
            }
          }
          for (let i = 0; i < clsState.students.length; i++) {
            const s = clsState.students[i];
            if (!reassign && s.assignment?.project_slug) {
              skippedCount++;
              continue;
            }
            const pick = catalog.slice().sort((a, b) => (usedCounts.get(a.project_slug) || 0) - (usedCounts.get(b.project_slug) || 0) || a.project_number - b.project_number)[0];
            if (!pick) continue;
            usedCounts.set(pick.project_slug, (usedCounts.get(pick.project_slug) || 0) + 1);
            s.assignment = {
              project_slug: pick.project_slug,
              project_number: pick.project_number,
              title: pick.title,
              project_title: pick.title,
              summary: pick.summary,
              variant_index: (i * 7 + 3) % 40,
              assigned_at: new Date().toISOString(),
            };
            assignedCount++;
          }
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            assigned_count: assignedCount,
            skipped_existing_count: skippedCount,
            assignments: clsState.students.filter((s) => s.assignment).map((s) => ({
              student_id: s.student_id,
              student_no: s.student_no,
              full_name: s.full_name,
              ...s.assignment,
            })),
            project_counts: Object.fromEntries(usedCounts),
          });
        }

        if (rpcName === "teacher_assign_student_project") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const clsState = getOrInitProjectClassState(cls);
          const stepsMeta = cls.course_id === "dsa" ? STEP7_DSA_STEPS : STEP7_CP2_STEPS;
          const stu = clsState.students.find((s) => s.student_id === body?.p_student_id);
          const proj = (STEP7_PROJECTS_BY_COURSE[cls.course_id] || []).find((p) => p.project_slug === body?.p_project_slug);
          if (!stu || !proj) return json(200, { ok: false, error: "Student or project not found." });
          stu.assignment = {
            project_slug: proj.project_slug,
            project_number: proj.project_number,
            title: proj.title,
            project_title: proj.title,
            summary: proj.summary,
            variant_index: body?.p_variant_index != null ? Number(body.p_variant_index) : 9,
            assigned_at: new Date().toISOString(),
          };
          return json(200, { ok: true, assignment: stu.assignment, grade: computeMockProjectGrade(stu, clsState.policy, stepsMeta) });
        }

        if (rpcName === "teacher_draw_demo_students") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const clsState = getOrInitProjectClassState(cls);
          const count = Math.max(1, Number(body?.p_count) || 3);
          const openStudentIds = new Set(clsState.open_draws.filter((d) => d.status === "drawn").map((d) => d.student_id));
          const eligible = clsState.students
            .filter((s) => s.assignment && !openStudentIds.has(s.student_id))
            .slice()
            .sort((a, b) => {
              const ca = (a.demos || []).filter((d) => d.status !== "absent").length;
              const cb = (b.demos || []).filter((d) => d.status !== "absent").length;
              return ca - cb || String(a.student_no || "").localeCompare(String(b.student_no || ""));
            });
          const picked = eligible.slice(0, count);
          const created = picked.map((s) => {
            const drawId = `draw-s7-${++step7DrawSeq}`;
            const prevCount = (s.demos || []).filter((d) => d.status === "scored").length;
            const drawObj = {
              id: drawId,
              draw_id: drawId,
              class_id: cls.class_id,
              student_id: s.student_id,
              student_no: s.student_no,
              full_name: s.full_name,
              project_slug: s.assignment.project_slug,
              project_number: s.assignment.project_number,
              project_title: s.assignment.project_title || s.assignment.title,
              variant_index: s.assignment.variant_index,
              previous_demo_count: prevCount,
              week: body?.p_week ?? null,
              session_label: body?.p_session_label ?? null,
              status: "drawn",
              score: null,
              note: null,
              drawn_at: new Date().toISOString(),
            };
            clsState.open_draws.push(drawObj);
            return drawObj;
          });
          return json(200, {
            ok: true,
            class_id: cls.class_id,
            course_id: cls.course_id,
            week: body?.p_week ?? null,
            session_label: body?.p_session_label ?? null,
            drawn_count: created.length,
            draws: created,
          });
        }

        if (rpcName === "teacher_score_demo") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const drawId = String(body?.p_draw_id || "");
          for (const [cidKey, clsState] of projectStateByClass.entries()) {
            const idx = clsState.open_draws.findIndex((d) => d.draw_id === drawId);
            if (idx < 0) continue;
            const draw = clsState.open_draws[idx];
            draw.status = "scored";
            draw.score = Number(body?.p_score);
            draw.note = body?.p_note || null;
            draw.scored_at = new Date().toISOString();
            clsState.open_draws.splice(idx, 1);
            const stu = clsState.students.find((s) => s.student_id === draw.student_id);
            if (stu) stu.demos.push({ ...draw });
            const cls = classes.get(cidKey);
            const stepsMeta = cls?.course_id === "dsa" ? STEP7_DSA_STEPS : STEP7_CP2_STEPS;
            return json(200, {
              ok: true,
              draw,
              grade: stu ? computeMockProjectGrade(stu, clsState.policy, stepsMeta) : null,
            });
          }
          return json(200, { ok: false, error: "Demo draw not found." });
        }

        if (rpcName === "teacher_mark_demo_absent_and_redraw") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const drawId = String(body?.p_draw_id || "");
          for (const [cidKey, clsState] of projectStateByClass.entries()) {
            const idx = clsState.open_draws.findIndex((d) => d.draw_id === drawId);
            if (idx < 0) continue;
            const absentDraw = clsState.open_draws[idx];
            absentDraw.status = "absent";
            clsState.open_draws.splice(idx, 1);
            const openIds = new Set(clsState.open_draws.filter((d) => d.status === "drawn").map((d) => d.student_id));
            openIds.add(absentDraw.student_id);
            const nextStu = clsState.students
              .filter((s) => s.assignment && !openIds.has(s.student_id))
              .sort((a, b) => (a.demos || []).length - (b.demos || []).length)[0] || null;
            let replacement = null;
            if (nextStu) {
              const repId = `draw-s7-${++step7DrawSeq}`;
              replacement = {
                id: repId,
                draw_id: repId,
                class_id: cidKey,
                student_id: nextStu.student_id,
                student_no: nextStu.student_no,
                full_name: nextStu.full_name,
                project_slug: nextStu.assignment.project_slug,
                project_number: nextStu.assignment.project_number,
                project_title: nextStu.assignment.project_title || nextStu.assignment.title,
                variant_index: nextStu.assignment.variant_index,
                previous_demo_count: (nextStu.demos || []).filter((d) => d.status === "scored").length,
                week: absentDraw.week,
                session_label: absentDraw.session_label,
                status: "drawn",
                score: null,
                note: null,
                drawn_at: new Date().toISOString(),
              };
              clsState.open_draws.push(replacement);
            }
            return json(200, { ok: true, absent_draw: absentDraw, replacement_draw: replacement });
          }
          return json(200, { ok: false, error: "Demo draw not found." });
        }

        if (rpcName === "teacher_release_data_drop") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const cls = classes.get(body?.p_class_id);
          if (!cls) return json(200, { ok: false, error: "Class not found." });
          const clsState = getOrInitProjectClassState(cls);
          const stu = clsState.students.find((s) => s.student_id === body?.p_student_id);
          if (!stu || !stu.assignment) return json(200, { ok: false, error: "Assigned student not found." });
          const phase = String(body?.p_phase || "final").toLowerCase() === "midterm" ? "midterm" : "final";
          const dropId = `drop-s7-${++step7DropSeq}`;
          const drop = {
            id: dropId,
            drop_id: dropId,
            class_id: cls.class_id,
            course_id: cls.course_id,
            student_id: stu.student_id,
            student_no: stu.student_no,
            full_name: stu.full_name,
            project_slug: stu.assignment.project_slug,
            project_number: stu.assignment.project_number,
            project_title: stu.assignment.project_title || stu.assignment.title,
            step_id: phase === "midterm" ? (cls.course_id === "dsa" ? "w07_improve1" : "w07_numpy_plot") : (cls.course_id === "dsa" ? "w14_bench" : "w12_extend"),
            phase,
            variant_index: 40 + (step7DropSeq % 5),
            released_at: new Date().toISOString(),
            dataset_payload: { unseen: true, drop_seq: step7DropSeq },
            submitted_output: null,
            ops_count: null,
            output_passed: null,
            submitted_at: null,
            elapsed_seconds: null,
            live_change_task: null,
            live_change_status: null,
            presentation_score: null,
            presentation_passed: null,
            teacher_note: null,
            scored_at: null,
          };
          if (phase === "midterm") stu.midterm_drop = drop;
          else stu.final_drop = drop;
          return json(200, { ok: true, drop });
        }

        if (rpcName === "teacher_score_data_drop") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          const dropId = String(body?.p_drop_id || "");
          for (const [cidKey, clsState] of projectStateByClass.entries()) {
            const cls = classes.get(cidKey);
            const stepsMeta = cls?.course_id === "dsa" ? STEP7_DSA_STEPS : STEP7_CP2_STEPS;
            for (const stu of clsState.students) {
              const target =
                (stu.midterm_drop && stu.midterm_drop.drop_id === dropId ? stu.midterm_drop : null) ||
                (stu.final_drop && stu.final_drop.drop_id === dropId ? stu.final_drop : null);
              if (!target) continue;
              target.live_change_task = body?.p_live_change_task || null;
              target.live_change_status = body?.p_live_change_status || null;
              target.presentation_score = Number(body?.p_score);
              target.presentation_passed = Boolean(body?.p_passed);
              target.teacher_note = body?.p_note || null;
              target.scored_at = new Date().toISOString();
              return json(200, {
                ok: true,
                drop: target,
                grade: computeMockProjectGrade(stu, clsState.policy, stepsMeta),
              });
            }
          }
          return json(200, { ok: false, error: "Data drop not found." });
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
    CP2_GOOGLE_CLASS_ID,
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

      // 8C. Entering CP2 in review mode displays all 14 built weeks (W1-W14) unlocked with no partial-pack built-weeks note
      await page.evaluate(() => PQPlatform.showCourseHome());
      await page.waitForSelector("#pq-review-courses-heading", { timeout: 8000 });
      await page.locator('section[aria-labelledby="pq-review-courses-heading"] article[data-course-id="cp2"] button').click();
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "cp2", { timeout: 10000 });
      await page.waitForSelector('[data-pq-review-banner="true"]', { timeout: 8000 });
      await page.waitForSelector('[data-pq-week="14"]', { timeout: 8000 });

      const cp2ReviewAudit = await page.evaluate(() => {
        const nodes = [...document.querySelectorAll("[data-pq-week]")];
        return {
          courseId: PQPlatform.getActiveCourseId(),
          banner: document.querySelector('[data-pq-review-banner="true"]')?.innerText || "",
          hasBuiltWeeksNote: Boolean(document.querySelector('[data-pq-built-weeks-note="true"]')),
          weekNodes: nodes.length,
          allUnlocked: nodes.length > 0 && nodes.every((el) => el.getAttribute("data-pq-unlocked") === "true"),
          weekNums: nodes.map((el) => Number(el.getAttribute("data-pq-week"))),
          mainText: document.querySelector("#main")?.innerText || "",
        };
      });

      check(
        "step4-cp2-review: displays all 14 built CP2 weeks unlocked in Review Mode with no partial-pack built-weeks note",
        cp2ReviewAudit.courseId === "cp2" &&
          cp2ReviewAudit.banner.includes("Review mode · Computer Programming II") &&
          cp2ReviewAudit.weekNodes === 14 &&
          cp2ReviewAudit.allUnlocked &&
          JSON.stringify(cp2ReviewAudit.weekNums) ===
            JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]) &&
          !cp2ReviewAudit.hasBuiltWeeksNote,
        `weekNodes=${cp2ReviewAudit.weekNodes}, allUnlocked=${cp2ReviewAudit.allUnlocked}, weeks=[${cp2ReviewAudit.weekNums.join(",")}], hasBuiltWeeksNote=${cp2ReviewAudit.hasBuiltWeeksNote}`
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
    // SUITE 10: Step 5 — CP2 Weeks 1–14, Placement Diagnostic, write_tests, refactor, Pipeline Builder & Spring CP2 Fixes
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 10: STEP 5 (CP2 WEEKS 1–14, DIAGNOSTIC, WRITE_TESTS, REFACTOR, PIPELINE BUILDER & SPRING CP2) ===");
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
            return wk >= 1 && wk <= 14 && !/coming soon/i.test(el.innerText || "");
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
        'step5-cp2-home-and-w1: displays "Build larger programs", Weeks 1-14 ready cards, "CP1 Placement Check (Not graded)" banner & 4-part tabs',
        cp2HomeAudit.courseId === "cp2" &&
          cp2HomeAudit.bodyText.includes("Build larger programs") &&
          JSON.stringify(cp2HomeAudit.readyWeeks) ===
            JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]) &&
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

        // Navigate to Week 1 (#world-w1): verify 4-part tabs, dsa-w01-onboard & dsa-w01-measure-list-vs-set with zero OOP
        await page.evaluate(() => { location.hash = "#world-w1"; });
        await page.waitForSelector(".pq-part-tabs", { timeout: 10000 });
        const dsaW1Audit = await page.evaluate(() => {
          const tabs = [...document.querySelectorAll(".pq-part-tabs [data-pq-part-tab]")].map((b) => b.dataset.pqPartTab);
          const mainText = document.querySelector("#main")?.innerText || "";
          const hrefs = [...document.querySelectorAll("#main a[href]")].map((a) => a.getAttribute("href") || "");
          const pack = PQ.getActivePack();
          const allItems = (pack && pack.items) || [];
          const w1Items = allItems.filter((it) => Number(it.week || it.w) === 1);
          const hasOnboard = allItems.some((it) => it.id === "dsa-w01-onboard");
          const hasMeasureListVsSet = allItems.some((it) => it.id === "dsa-w01-measure-list-vs-set");
          const w1ZeroOop = !w1Items.some(
            (it) =>
              /\bclass\s+\w+/.test(String(it.starter || it.starter_code || it.code || "")) ||
              (Array.isArray(it.skills) && it.skills.includes("classes_primer")) ||
              it.activity_type === "build_structure"
          );
          return {
            tabs,
            mainText,
            hasOnboardLink: hrefs.some((h) => h.includes("dsa-w01-onboard")) || /Linear Scan|Benchmark|Onboard|count_ops/i.test(mainText),
            hasMeasureLink: hrefs.some((h) => h.includes("dsa-w01-measure-list-vs-set")) || /list vs set/i.test(mainText),
            hasOnboard,
            hasMeasureListVsSet,
            w1ZeroOop,
          };
        });

        // Navigate to Week 2 (#world-w2) & open Python Classes Primer (#play-build-dsa-w02-classes-1) to verify BUILD Class Contract + Watch My Object
        await page.evaluate(() => { location.hash = "#world-w2"; });
        await page.waitForSelector(".pq-part-tabs", { timeout: 10000 });
        const dsaW2Audit = await page.evaluate(() => {
          const mainText = document.querySelector("#main")?.innerText || "";
          const hrefs = [...document.querySelectorAll("#main a[href]")].map((a) => a.getAttribute("href") || "");
          const pack = PQ.getActivePack();
          const hasClassesPrimer = ((pack && pack.items) || []).some((it) => it.id === "dsa-w02-classes-1");
          return {
            hasClassesPrimer,
            hasClassesLink: hrefs.some((h) => h.includes("dsa-w02-classes-1")) || /Classes Primer/i.test(mainText),
          };
        });

        await page.evaluate(() => { location.hash = "#play-build-dsa-w02-classes-1"; });
        await page.waitForSelector('[data-pq-run-build="true"]', { timeout: 10000 });
        const classesPrimerAudit = await page.evaluate(() => ({
          mainText: document.querySelector("#main")?.innerText || "",
          hasWatchBtn: Boolean(document.querySelector('[data-pq-watch-object="true"]')),
          editorVal: document.querySelector("textarea")?.value || "",
        }));

        check(
          'step6-dsa-home-w1-classes: displays "Think algorithmically", zero CP1-only modes, W1-W4 ready, W1 4-part tabs (onboard + list-vs-set, zero OOP), W2 Python Classes Primer + frozen globals',
          dsaHomeAudit.courseId === "dsa" &&
            dsaHomeAudit.mainText.includes("Think algorithmically") &&
            !dsaHomeAudit.hasForbiddenNav &&
            JSON.stringify(dsaHomeAudit.readyWeeks) === JSON.stringify([1, 2, 3, 4]) &&
            dsaHomeAudit.labsFrozen &&
            dsaHomeAudit.arenaFrozen &&
            ["core", "practice", "challenge", "checkpoint"].every((t) => dsaW1Audit.tabs.includes(t)) &&
            dsaW1Audit.hasOnboard &&
            dsaW1Audit.hasMeasureListVsSet &&
            dsaW1Audit.hasOnboardLink &&
            dsaW1Audit.hasMeasureLink &&
            dsaW1Audit.w1ZeroOop &&
            dsaW2Audit.hasClassesPrimer &&
            dsaW2Audit.hasClassesLink &&
            classesPrimerAudit.hasWatchBtn &&
            /class\s+\w+/i.test(classesPrimerAudit.editorVal),
          `readyWeeks=[${dsaHomeAudit.readyWeeks.join(",")}], tabs=[${dsaW1Audit.tabs.join(",")}], w1ZeroOop=${dsaW1Audit.w1ZeroOop}, labsFrozen=${dsaHomeAudit.labsFrozen}, arenaFrozen=${dsaHomeAudit.arenaFrozen}`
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

        // Visit #graph-quest (live interactive Network BFS/DFS SVG & Robot Occupancy Grid BFS workbench)
        await page.evaluate(() => { location.hash = "#graph-quest"; });
        await page.waitForSelector('[data-pq-gq-panel="network"] .pq-gq-stage svg', { timeout: 10000 });
        await page.click('[data-pq-gq-net-step="true"]');
        const graphNetAudit = await page.evaluate(() => ({
          hasNetworkSvg: Boolean(document.querySelector('[data-pq-gq-panel="network"] .pq-gq-stage svg')),
          hasBfsBtn: Boolean(document.querySelector('[data-pq-gq-algo="bfs"]')),
          hasDfsBtn: Boolean(document.querySelector('[data-pq-gq-algo="dfs"]')),
          hasLateBugToggle: Boolean(document.querySelector('[data-pq-gq-late-bug="true"]')),
          text: document.querySelector("#main")?.innerText || "",
        }));
        await page.click('[data-pq-gq-tab="grid"]');
        await page.waitForSelector('[data-pq-gq-panel="grid"] [data-pq-gq-grid-step="true"]', { timeout: 10000 });
        await page.click('[data-pq-gq-grid-step="true"]');
        const graphGridAudit = await page.evaluate(() => ({
          cellCount: document.querySelectorAll('[data-pq-gq-panel="grid"] [data-pq-grid-cell]').length,
          hasRunBtn: Boolean(document.querySelector('[data-pq-gq-grid-run="true"]')),
          text: document.querySelector("#main")?.innerText || "",
        }));

        check(
          'step6-dsa-build-watch-measure-graph: #structure-lab, #trace-it (real SVG + scrubber), #complexity-lab (count_ops SVG + Big-O buttons) & live #graph-quest (Network BFS/DFS SVG + Grid BFS) all work cleanly',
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
            graphNetAudit.hasNetworkSvg &&
            graphNetAudit.hasBfsBtn &&
            graphNetAudit.hasDfsBtn &&
            graphNetAudit.hasLateBugToggle &&
            !/Opens in Week 12/i.test(graphNetAudit.text) &&
            graphGridAudit.cellCount === 80 &&
            graphGridAudit.hasRunBtn &&
            /Robot Occupancy Grid/i.test(graphGridAudit.text),
          `traceSteps=${traceAudit.maxStep}, compRows=${compLabAudit.rowCount}, bigO=[${measureTaskAudit.choices.join(",")}], graphNetSvg=${graphNetAudit.hasNetworkSvg}, gridCells=${graphGridAudit.cellCount}`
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

      await page.goto(`${baseOrigin}/courses/spring/dsa-14w/web/DSA_Course_Dashboard.html`, { waitUntil: "domcontentloaded" });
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

      await page.goto(`${baseOrigin}/courses/spring/dsa-14w/web/DSA_Syllabus.html`, { waitUntil: "domcontentloaded" });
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

    // -----------------------------------------------------------------------
    // SUITE 12: Step 7 — Student Project Lab & Weekly In-Class Schedule
    // -----------------------------------------------------------------------
    console.log("\n=== SUITE 12: STEP 7 (STUDENT PROJECT LAB & WEEKLY IN-CLASS SCHEDULE) ===");
    {
      // 12A. Course Home displays CP2 (5 h / week) & DSA (3 h / week) schedules on enrolled cards, hidden on review cards
      const ctxMulti = await browser.newContext({ viewport: { width: 1400, height: 960 } });
      await mock.installOnContext(ctxMulti, { sessionKey: "multiGoogle" });
      const pMulti = await ctxMulti.newPage();
      const monMulti = attachPageMonitors(pMulti);
      await pMulti.goto(`${baseOrigin}/courses/pyquest/`, { waitUntil: "networkidle" });
      await pMulti.waitForSelector("#pq-course-home-root:not(.hide)", { timeout: 10000 });
      const multiSchedAudit = await pMulti.evaluate(() => ({
        cp2Sched: document.querySelector('.pq-course-card:not(.pq-course-card-review)[data-course-id="cp2"] [data-pq-schedule="cp2"]')?.innerText || "",
        dsaSched: document.querySelector('.pq-course-card:not(.pq-course-card-review)[data-course-id="dsa"] [data-pq-schedule="dsa"]')?.innerText || "",
        reviewSchedCount: document.querySelectorAll(".pq-course-card-review [data-pq-schedule]").length,
      }));
      await ctxMulti.close();

      const ctxRevHome = await browser.newContext({ viewport: { width: 1400, height: 960 } });
      await mock.installOnContext(ctxRevHome, { sessionKey: "dsaReviewGoogle" });
      const pRevHome = await ctxRevHome.newPage();
      const monRevHome = attachPageMonitors(pRevHome);
      await pRevHome.goto(`${baseOrigin}/courses/pyquest/`, { waitUntil: "networkidle" });
      await pRevHome.waitForSelector("#pq-course-home-root:not(.hide)", { timeout: 10000 });
      const revHomeSchedAudit = await pRevHome.evaluate(() => ({
        dsaEnrolledSched: document.querySelector('.pq-course-card:not(.pq-course-card-review)[data-course-id="dsa"] [data-pq-schedule="dsa"]')?.innerText || "",
        cp2ReviewCardExists: Boolean(document.querySelector('.pq-course-card-review[data-course-id="cp2"]')),
        reviewSchedCount: document.querySelectorAll(".pq-course-card-review [data-pq-schedule]").length,
      }));
      await ctxRevHome.close();

      check(
        "step7-course-home-schedules: displays CP2 (5 h / week) & DSA (3 h / week) schedules on enrolled cards and hides them on review cards",
        multiSchedAudit.cp2Sched.includes("5 h / week") &&
          /random demos/i.test(multiSchedAudit.cp2Sched) &&
          multiSchedAudit.dsaSched.includes("3 h / week") &&
          /random demos/i.test(multiSchedAudit.dsaSched) &&
          multiSchedAudit.reviewSchedCount === 0 &&
          revHomeSchedAudit.dsaEnrolledSched.includes("3 h / week") &&
          revHomeSchedAudit.cp2ReviewCardExists &&
          revHomeSchedAudit.reviewSchedCount === 0 &&
          monMulti.consoleErrors.length === 0 &&
          monMulti.pageErrors.length === 0 &&
          monRevHome.consoleErrors.length === 0 &&
          monRevHome.pageErrors.length === 0,
        `cp2Ok=${multiSchedAudit.cp2Sched.includes("5 h / week")}, dsaOk=${multiSchedAudit.dsaSched.includes("3 h / week")}, reviewHidden=${revHomeSchedAudit.cp2ReviewCardExists && revHomeSchedAudit.reviewSchedCount === 0}`
      );

      // 12B & 12C. Student CP2 & DSA #projects workspace with real local Python 3 PQ_HARNESS
      const pyWorker = startLocalPqHarnessWorker();
      try {
        // 12B. CP2 #projects assigned student flow (Load Dataset -> Submit Step -> Live Data Drop -> Demos -> Pass Gate + Screenshot)
        const ctxCp2 = await browser.newContext({ viewport: { width: 1400, height: 960 } });
        await mock.installOnContext(ctxCp2, { sessionKey: "cp2Step5Google" });
        const page = await ctxCp2.newPage();
        const mon = attachPageMonitors(page);
        await page.exposeFunction("__pqLocalHarnessDispatch", (cmd, spec) => pyWorker.dispatch(cmd, spec));

        await page.goto(`${baseOrigin}/courses/pyquest/cp2/`, { waitUntil: "networkidle" });
        await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
        await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "cp2", { timeout: 10000 });
        await dismissOnboardingIfOpen(page);

        // Wire PQ.Py.call to real local Python 3 PQ_HARNESS worker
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

        const rpcIdxCp2 = mock.rpcLog.length;
        await page.evaluate(() => { location.hash = "#projects"; });
        await page.waitForSelector('[data-pq-assigned-project="motor-current"]', { timeout: 12000 });
        await page.waitForSelector('[data-pq-load-dataset="w07_numpy_plot"]', { timeout: 10000 });

        const cp2InitialAudit = await page.evaluate(() => {
          const plDesc = Object.getOwnPropertyDescriptor(globalThis, "PQProjectLab");
          const catDesc = Object.getOwnPropertyDescriptor(globalThis, "PQ_CP2_PROJECTS");
          const headerText = document.querySelector('[data-pq-assigned-project="motor-current"]')?.innerText || "";
          const specHref = document.querySelector('[data-pq-assigned-project="motor-current"] a[href*="motor-current.html"]')?.getAttribute("href") || "";
          const schedText = document.querySelector('[data-pq-projects-schedule="cp2"]')?.innerText || "";
          const stepRows = [...document.querySelectorAll("[data-pq-step-row]")].map((el) => ({
            id: el.dataset.pqStepRow,
            text: el.innerText,
          }));
          const demosText = document.querySelector('[data-pq-project-demos-card="true"]')?.innerText || "";
          const gradeText = document.querySelector('[data-pq-project-grade-card="true"]')?.innerText || "";
          const gateAttr = document.querySelector("[data-pq-project-pass-gate]")?.dataset.pqProjectPassGate || "";
          const midDropText = document.querySelector('[data-pq-data-drop="drop-cp2-emre-mid"]')?.innerText || "";
          const finDropText = document.querySelector('[data-pq-data-drop="drop-cp2-emre-fin"]')?.innerText || "";
          const hasFinTimer = Boolean(document.querySelector('[data-pq-drop-timer="drop-cp2-emre-fin"]'));
          return {
            projLabFrozen: Boolean(globalThis.PQProjectLab && Object.isFrozen(PQProjectLab) && plDesc && plDesc.writable === false),
            catalogFrozen: Boolean(globalThis.PQ_CP2_PROJECTS && Object.isFrozen(PQ_CP2_PROJECTS) && catDesc && catDesc.writable === false),
            headerText,
            specHref,
            schedText,
            stepRows,
            demosText,
            gradeText,
            gateAttr,
            midDropText,
            finDropText,
            hasFinTimer,
          };
        });

        // Click "Load My Dataset" for w07_numpy_plot
        await page.click('[data-pq-load-dataset="w07_numpy_plot"]');
        await page.waitForFunction(
          () => (document.querySelector('[data-pq-step-workspace="w07_numpy_plot"]')?.innerText || "").includes("DATASET loaded"),
          { timeout: 10000 }
        );

        // Fill step code & click "Submit Step to Server"
        const cp2StepCode = [
          "def run_step(dataset):",
          "    vals = dataset['samples_a']",
          "    lim = dataset['overload_a']",
          "    return {",
          "        'mean_current_a': round(sum(vals) / len(vals), 4),",
          "        'overload_count': sum(1 for x in vals if x > lim),",
          "    }",
        ].join("\n");
        const stepTa = page.locator('[data-pq-step-workspace="w07_numpy_plot"] textarea');
        await stepTa.fill(cp2StepCode);
        await page.click('[data-pq-submit-step="w07_numpy_plot"]');
        await page.waitForFunction(
          () => document.querySelector('[data-pq-step-row="w07_numpy_plot"] [data-pq-step-status="on_time"]') !== null,
          { timeout: 12000 }
        );

        // Fill Live Data Drop code for Final drop & click "Run & Submit Live Output"
        const cp2DropCode = [
          "def run_step(dataset):",
          "    vals = dataset['samples_a']",
          "    lim = dataset['limit_a']",
          "    return {",
          "        'peak_a': max(vals),",
          "        'overload_count': sum(1 for x in vals if x > lim),",
          "    }",
        ].join("\n");
        const dropTa = page.locator('[data-pq-data-drop="drop-cp2-emre-fin"] textarea');
        await dropTa.fill(cp2DropCode);
        await page.click('[data-pq-submit-drop="drop-cp2-emre-fin"]');
        await page.waitForFunction(
          () => /Live output verified by server/i.test(document.querySelector('[data-pq-data-drop="drop-cp2-emre-fin"]')?.innerText || ""),
          { timeout: 12000 }
        );
        // Allow background refresh to settle cleanly before visual screenshot
        await page.waitForTimeout(350);

        const cp2AfterAudit = await page.evaluate(() => ({
          stepVerdict: document.querySelector('[data-pq-step-workspace="w07_numpy_plot"]')?.innerText || "",
          finDropText: document.querySelector('[data-pq-data-drop="drop-cp2-emre-fin"]')?.innerText || "",
          gradeText: document.querySelector('[data-pq-project-grade-card="true"]')?.innerText || "",
          stepRowStatus: document.querySelector('[data-pq-step-row="w07_numpy_plot"] [data-pq-step-status]')?.dataset.pqStepStatus || "",
        }));

        if (SCREENSHOT_DIR) {
          await page.evaluate(() => window.scrollTo(0, 0));
          const shotPath = path.join(SCREENSHOT_DIR, "step7-student-project-lab.png");
          await page.screenshot({ path: shotPath, fullPage: true });
          savedScreenshots.push(shotPath);
        }

        const cp2Rpcs = mock.rpcLog.slice(rpcIdxCp2).map((r) => r.rpcName);
        check(
          "step7-student-cp2-projects: renders assigned project, Variant #7, 30/30/40 policy, 6 calendar steps, Load Dataset, Submit Step, own Demos, Live Data Drop + Live change & mandatory final pass gate",
          cp2InitialAudit.projLabFrozen &&
            cp2InitialAudit.catalogFrozen &&
            cp2InitialAudit.schedText.includes("5 h / week") &&
            cp2InitialAudit.headerText.includes("Motor Current Anomaly Reporter") &&
            cp2InitialAudit.headerText.includes("Your Dataset Variant #7") &&
            cp2InitialAudit.headerText.includes("30% weekly steps") &&
            cp2InitialAudit.headerText.includes("30% random demos") &&
            cp2InitialAudit.headerText.includes("40% final live presentation") &&
            cp2InitialAudit.specHref.includes("spring/cp2/projects/motor-current.html") &&
            cp2InitialAudit.stepRows.length === 6 &&
            cp2InitialAudit.stepRows.every((r) => /Due /i.test(r.text)) &&
            cp2InitialAudit.demosText.includes("2/2") &&
            cp2InitialAudit.demosText.includes("1/2") &&
            cp2InitialAudit.demosText.includes("Explained CSV cleaning") &&
            !cp2InitialAudit.demosText.includes("Ömer") &&
            cp2InitialAudit.midDropText.includes("Live change: Yes") &&
            cp2InitialAudit.finDropText.includes("Live Data Drop Released — Final Presentation") &&
            cp2InitialAudit.hasFinTimer &&
            cp2InitialAudit.gateAttr === "final_required" &&
            cp2InitialAudit.gradeText.includes("Not passed — final live presentation required") &&
            cp2AfterAudit.stepRowStatus === "on_time" &&
            /Passed on time/i.test(cp2AfterAudit.stepVerdict) &&
            /Live output verified by server/i.test(cp2AfterAudit.finDropText) &&
            /Recorded elapsed time:/i.test(cp2AfterAudit.finDropText) &&
            cp2Rpcs.includes("get_my_project_status") &&
            cp2Rpcs.includes("get_project_step_dataset") &&
            cp2Rpcs.includes("submit_project_step") &&
            cp2Rpcs.includes("submit_project_data_drop") &&
            mon.consoleErrors.length === 0 &&
            mon.pageErrors.length === 0,
          `steps=${cp2InitialAudit.stepRows.length}, stepStatus=${cp2AfterAudit.stepRowStatus}, gate=${cp2InitialAudit.gateAttr}, rpcs=[${[...new Set(cp2Rpcs)].join(",")}], errs=${mon.consoleErrors.length + mon.pageErrors.length}`
        );

        await ctxCp2.close();

        // 12C. DSA #projects assigned student flow (5 steps, 3 h / week, Variant #12, Load -> Submit -> Passed gate)
        const ctxDsa = await browser.newContext({ viewport: { width: 1400, height: 960 } });
        await mock.installOnContext(ctxDsa, { sessionKey: "dsaStep6Google" });
        const pDsa = await ctxDsa.newPage();
        const monDsa = attachPageMonitors(pDsa);
        await pDsa.exposeFunction("__pqLocalHarnessDispatch", (cmd, spec) => pyWorker.dispatch(cmd, spec));

        await pDsa.goto(`${baseOrigin}/courses/pyquest/dsa/`, { waitUntil: "networkidle" });
        await pDsa.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
        await pDsa.waitForFunction(() => PQPlatform.getActiveCourseId() === "dsa", { timeout: 10000 });
        await dismissOnboardingIfOpen(pDsa);

        await pDsa.evaluate(() => {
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

        await pDsa.evaluate(() => { location.hash = "#projects"; });
        await pDsa.waitForSelector('[data-pq-assigned-project="robot-scheduler"]', { timeout: 12000 });
        await pDsa.waitForSelector('[data-pq-load-dataset="w07_improve1"]', { timeout: 10000 });

        await pDsa.click('[data-pq-load-dataset="w07_improve1"]');
        await pDsa.waitForFunction(
          () => (document.querySelector('[data-pq-step-workspace="w07_improve1"]')?.innerText || "").includes("DATASET loaded"),
          { timeout: 10000 }
        );
        const dsaStepCode = [
          "def run_step(dataset):",
          "    ordered = sorted(dataset['tasks'], key=lambda t: (t['priority'], t['task_id']))",
          "    return {'dispatched_ids': [t['task_id'] for t in ordered], 'duplicate_count': dataset['duplicates']}",
        ].join("\n");
        await pDsa.locator('[data-pq-step-workspace="w07_improve1"] textarea').fill(dsaStepCode);
        await pDsa.click('[data-pq-submit-step="w07_improve1"]');
        await pDsa.waitForFunction(
          () => document.querySelector('[data-pq-step-row="w07_improve1"] [data-pq-step-status="on_time"]') !== null,
          { timeout: 12000 }
        );

        const dsaProjAudit = await pDsa.evaluate(() => {
          const catDesc = Object.getOwnPropertyDescriptor(globalThis, "PQ_DSA_PROJECTS");
          return {
            catalogFrozen: Boolean(globalThis.PQ_DSA_PROJECTS && Object.isFrozen(PQ_DSA_PROJECTS) && catDesc && catDesc.writable === false),
            schedText: document.querySelector('[data-pq-projects-schedule="dsa"]')?.innerText || "",
            headerText: document.querySelector('[data-pq-assigned-project="robot-scheduler"]')?.innerText || "",
            stepCount: document.querySelectorAll("[data-pq-step-row]").length,
            demosText: document.querySelector('[data-pq-project-demos-card="true"]')?.innerText || "",
            gateAttr: document.querySelector("[data-pq-project-pass-gate]")?.dataset.pqProjectPassGate || "",
            stepStatus: document.querySelector('[data-pq-step-row="w07_improve1"] [data-pq-step-status]')?.dataset.pqStepStatus || "",
          };
        });

        check(
          "step7-student-dsa-projects: renders DSA Project Lab (3 h / week, 5 steps, Variant #12, Load & Submit Step, own Demos & Passed gate)",
          dsaProjAudit.catalogFrozen &&
            dsaProjAudit.schedText.includes("3 h / week") &&
            dsaProjAudit.headerText.includes("Priority Robot Task Scheduler") &&
            dsaProjAudit.headerText.includes("Your Dataset Variant #12") &&
            dsaProjAudit.stepCount === 5 &&
            dsaProjAudit.demosText.includes("2/2") &&
            dsaProjAudit.gateAttr === "passed" &&
            dsaProjAudit.stepStatus === "on_time" &&
            monDsa.consoleErrors.length === 0 &&
            monDsa.pageErrors.length === 0,
          `steps=${dsaProjAudit.stepCount}, stepStatus=${dsaProjAudit.stepStatus}, gate=${dsaProjAudit.gateAttr}, errs=${monDsa.consoleErrors.length + monDsa.pageErrors.length}`
        );

        await ctxDsa.close();
      } finally {
        pyWorker.close();
      }

      // 12D. Review-only student visiting CP2 #projects sees plain enrolled-only notice & ZERO graded submit controls
      {
        const ctxRev = await browser.newContext({ viewport: { width: 1400, height: 960 } });
        await mock.installOnContext(ctxRev, { sessionKey: "dsaReviewGoogle" });
        const pRev = await ctxRev.newPage();
        const monRev = attachPageMonitors(pRev);

        await pRev.goto(`${baseOrigin}/courses/pyquest/cp2/`, { waitUntil: "networkidle" });
        await pRev.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
        await pRev.waitForFunction(() => PQPlatform.getActiveCourseId() === "cp2", { timeout: 10000 });
        await dismissOnboardingIfOpen(pRev);

        const rpcIdxRev = mock.rpcLog.length;
        await pRev.evaluate(() => { location.hash = "#projects"; });
        await pRev.waitForSelector('[data-pq-project-review-only="true"]', { timeout: 10000 });

        const revProjAudit = await pRev.evaluate(() => ({
          text: document.querySelector('[data-pq-project-review-only="true"]')?.innerText || "",
          submitStepBtns: document.querySelectorAll("[data-pq-submit-step]").length,
          submitDropBtns: document.querySelectorAll("[data-pq-submit-drop]").length,
          loadDatasetBtns: document.querySelectorAll("[data-pq-load-dataset]").length,
        }));
        const revRpcs = mock.rpcLog.slice(rpcIdxRev).map((r) => r.rpcName);

        check(
          "step7-review-only-projects: review-only student visiting CP2 #projects sees plain enrolled-only notice with ZERO graded submit controls",
          /Term projects are for enrolled students only/i.test(revProjAudit.text) &&
            /review access/i.test(revProjAudit.text) &&
            revProjAudit.submitStepBtns === 0 &&
            revProjAudit.submitDropBtns === 0 &&
            revProjAudit.loadDatasetBtns === 0 &&
            !revRpcs.includes("submit_project_step") &&
            !revRpcs.includes("get_project_step_dataset") &&
            monRev.consoleErrors.length === 0 &&
            monRev.pageErrors.length === 0,
          `submitBtns=${revProjAudit.submitStepBtns + revProjAudit.submitDropBtns}, loadBtns=${revProjAudit.loadDatasetBtns}, errs=${monRev.consoleErrors.length + monRev.pageErrors.length}`
        );

        await ctxRev.close();
      }
    }

    // -----------------------------------------------------------------------
    // SUITE 13: Step 7 — Teacher Mode "Projects" Tab (CP1 notice, CP2 & DSA
    //           Policy Editor, Random Draw, Fair Demo Drawer, Live Data Drop,
    //           Student × Steps Grid & UTF-8 BOM Formula-Safe CSV)
    // -----------------------------------------------------------------------
    console.log('\n=== SUITE 13: STEP 7 (TEACHER MODE "PROJECTS" TAB & CSV EXPORT) ===');
    {
      const ctxT = await browser.newContext({ viewport: { width: 1440, height: 980 }, acceptDownloads: true });
      await mock.installOnContext(ctxT, { sessionKey: "teacher" });
      const page = await ctxT.newPage();
      const mon = attachPageMonitors(page);

      // 13A. CP1 #teacher "Projects" tab renders plain CP2/DSA notice
      await page.goto(`${baseOrigin}/courses/pyquest/cp1/#teacher`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide)", { timeout: 12000 });
      await dismissOnboardingIfOpen(page);
      await page.waitForSelector(".seg button", { timeout: 10000 });
      await page.locator(".seg button", { hasText: /^Projects$/ }).click();
      await page.waitForSelector('[data-project-notice="cp1"]', { timeout: 10000 });
      const cp1NoticeText = await page.locator('[data-project-notice="cp1"]').textContent();

      check(
        'step7-teacher-cp1-notice: CP1 #teacher "Projects" tab shows plain CP2 & DSA notice with quick course switchers',
        /Term Projects Apply to CP2 and DSA/i.test(cp1NoticeText || "") &&
          /Switch to CP2/i.test(cp1NoticeText || "") &&
          /Switch to DSA/i.test(cp1NoticeText || ""),
        `noticeLen=${(cp1NoticeText || "").length}`
      );

      // 13B. Switch to CP2 -> open #teacher "Projects" tab -> full workflow + screenshot + CSV
      await page.click('[data-action="switch-to-cp2"]');
      await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "cp2", { timeout: 12000 });
      await page.evaluate(() => { location.hash = "#teacher"; });
      await page.waitForSelector(".seg button", { timeout: 10000 });
      await page.locator(".seg button", { hasText: /^Projects$/ }).click();
      await page.waitForSelector(".pq-teacher-projects", { timeout: 10000 });

      // Select our seeded CP2 Google Section class
      await page.waitForSelector('.pq-teacher-projects select', { timeout: 10000 });
      await page.locator('.pq-teacher-projects select').first().selectOption(mock.CP2_GOOGLE_CLASS_ID);
      await page.waitForSelector('[data-section="project-policy"]', { timeout: 10000 });
      await page.waitForSelector('tr[data-project-student="s-cp2-step5"]', { timeout: 10000 });

      const rpcIdxT = mock.rpcLog.length;

      // Policy Editor: verify default 30/30/40 + late 0% + require_final_pass -> save 25/35/40 -> restore 30/30/40
      const initialPolicyVals = await page.evaluate(() => ({
        steps: document.querySelector('[data-project-policy="steps_weight_pct"]')?.value,
        demos: document.querySelector('[data-project-policy="demos_weight_pct"]')?.value,
        finalW: document.querySelector('[data-project-policy="final_weight_pct"]')?.value,
        late: document.querySelector('[data-project-policy="late_step_score_pct"]')?.value,
        reqFinal: document.querySelector('[data-project-policy="require_final_pass"]')?.checked,
        policyCardText: document.querySelector('[data-section="project-policy"]')?.innerText || "",
      }));
      await page.fill('[data-project-policy="steps_weight_pct"]', "25");
      await page.fill('[data-project-policy="demos_weight_pct"]', "35");
      await page.click('button[data-action="save-project-policy"]');
      await page.waitForFunction(
        () => /Project grading policy saved/i.test(document.querySelector(".pq-teacher-projects [role='status']")?.textContent || ""),
        { timeout: 10000 }
      );
      await page.fill('[data-project-policy="steps_weight_pct"]', "30");
      await page.fill('[data-project-policy="demos_weight_pct"]', "30");
      await page.click('button[data-action="save-project-policy"]');
      await page.waitForTimeout(250);

      // Assign Projects by Random Draw (assigns Defne Aksoy, leaving existing 3 intact)
      await page.click('button[data-action="assign-projects-random"]');
      await page.waitForFunction(
        () => /4 \/ 4 assigned/i.test(document.querySelector('[data-section="project-assignments"]')?.innerText || ""),
        { timeout: 10000 }
      );

      // Fair Demo Drawer: Draw 2 students -> score first card 2/2 -> Mark Absent & Redraw second card
      await page.fill('[data-field="demo-draw-count"]', "2");
      await page.fill('[data-field="demo-session-label"]', "Week 6 Lab");
      await page.click('button[data-action="draw-demo-students"]');
      await page.waitForFunction(
        () => document.querySelectorAll(".pq-proj-demo-card").length === 2,
        { timeout: 10000 }
      );
      const firstDrawId = await page.locator(".pq-proj-demo-card").first().getAttribute("data-demo-draw-id");
      const firstCard = page.locator(`.pq-proj-demo-card[data-demo-draw-id="${firstDrawId}"]`);
      await firstCard.locator('button[data-demo-score="2"]').click();
      await firstCard.locator('[data-field="demo-note"]').fill("Explained NumPy vectorization clearly");
      await firstCard.locator('button[data-action="save-demo-score"]').click();
      await page.waitForFunction(
        (id) => !document.querySelector(`.pq-proj-demo-card[data-demo-draw-id="${id}"]`),
        firstDrawId,
        { timeout: 10000 }
      );

      const secondDrawId = await page.locator(".pq-proj-demo-card").first().getAttribute("data-demo-draw-id");
      await page.locator(`.pq-proj-demo-card[data-demo-draw-id="${secondDrawId}"] button[data-action="mark-demo-absent"]`).click();
      await page.waitForFunction(
        (id) => !document.querySelector(`.pq-proj-demo-card[data-demo-draw-id="${id}"]`) && document.querySelectorAll(".pq-proj-demo-card").length === 1,
        secondDrawId,
        { timeout: 10000 }
      );
      const replacementDrawId = await page.locator(".pq-proj-demo-card").first().getAttribute("data-demo-draw-id");

      // Live Data Drop Control: Release Unseen Dataset (Midterm for Ömer) + Score Emre's submitted Final Drop
      await page.locator('[data-section="project-data-drops"] [data-field="drop-student"]').selectOption("s-cp2-p2");
      await page.locator('[data-section="project-data-drops"] [data-field="drop-phase"]').selectOption("midterm");
      await page.click('button[data-action="release-data-drop"]');
      await page.waitForFunction(
        () => /Released unseen dataset/i.test(document.querySelector(".pq-teacher-projects [role='status']")?.textContent || ""),
        { timeout: 10000 }
      );

      // Grade Emre's Final drop (Yes + 88 + Pass) -> flips Emre's grid badge to PASS while Ömer stays FAIL (Final required)
      const emreDropCard = page.locator('.pq-proj-drop-card[data-drop-id="drop-cp2-emre-fin"]');
      await emreDropCard.locator('[data-field="live-change-task"]').fill("Add stall RPM guard at 350 RPM");
      await emreDropCard.locator('button[data-live-change="yes"]').click();
      await emreDropCard.locator('[data-field="presentation-score"]').fill("88");
      await emreDropCard.locator('button[data-presentation-passed="pass"]').click();
      await emreDropCard.locator('[data-field="teacher-note"]').fill("Clean live edit and clear explanation");
      await emreDropCard.locator('button[data-action="save-drop-result"]').click();
      await page.waitForFunction(
        () => document.querySelector('tr[data-project-student="s-cp2-step5"] [data-project-passed="true"]') !== null,
        { timeout: 10000 }
      );

      if (SCREENSHOT_DIR) {
        await page.evaluate(() => window.scrollTo(0, 0));
        const shotPath = path.join(SCREENSHOT_DIR, "step7-teacher-project-manager.png");
        await page.screenshot({ path: shotPath, fullPage: true });
        savedScreenshots.push(shotPath);
      }

      const cp2GridAudit = await page.evaluate(() => ({
        emreBadge: document.querySelector('tr[data-project-student="s-cp2-step5"] [data-project-passed]')?.innerText || "",
        omerBadge: document.querySelector('tr[data-project-student="s-cp2-p2"] [data-project-passed]')?.innerText || "",
        defneRowText: document.querySelector('tr[data-project-student="s-cp2-p4"]')?.innerText || "",
        projectChipCount: document.querySelectorAll(".pq-proj-dist-chip").length,
        dropCardCount: document.querySelectorAll(".pq-proj-drop-card").length,
      }));

      // Download Project Grades CSV (UTF-8 BOM + formula-injection neutralization)
      const [projCsvDownload] = await Promise.all([
        page.waitForEvent("download"),
        page.click('button[data-action="download-project-csv"]'),
      ]);
      const projCsvBuf = fs.readFileSync(await projCsvDownload.path());
      const projCsvHasBom = projCsvBuf[0] === 0xef && projCsvBuf[1] === 0xbb && projCsvBuf[2] === 0xbf;
      const projCsvStr = projCsvBuf.toString("utf8").replace(/^\uFEFF/, "");

      const teacherRpcs = mock.rpcLog.slice(rpcIdxT).map((r) => r.rpcName);

      check(
        "step7-teacher-cp2-projects: Policy Editor, Random Draw, Fair Demo Drawer (score + Absent & Redraw), Live Data Drop (release + Yes/Pass save), PASS vs FAIL (Final required) grid & BOM/formula-safe CSV",
        initialPolicyVals.steps === "30" &&
          initialPolicyVals.demos === "30" &&
          initialPolicyVals.finalW === "40" &&
          initialPolicyVals.late === "0" &&
          initialPolicyVals.reqFinal === true &&
          initialPolicyVals.policyCardText.includes("0 means late steps earn 0 points") &&
          replacementDrawId !== secondDrawId &&
          cp2GridAudit.emreBadge === "PASS" &&
          cp2GridAudit.omerBadge === "FAIL (Final required)" &&
          !/Unassigned/i.test(cp2GridAudit.defneRowText) &&
          cp2GridAudit.projectChipCount === 12 &&
          cp2GridAudit.dropCardCount >= 4 &&
          projCsvHasBom &&
          projCsvStr.includes("student_no,full_name,project_slug,project_title,variant_index,w03_plan,") &&
          projCsvStr.includes("demos_count,demos_avg_2,midterm_drop,final_drop,final_live_change,final_passed,project_grade_pct,project_passed") &&
          projCsvStr.includes("'=SUM(1+1) Formula") &&
          projCsvStr.includes("Ömer Şahin") &&
          projCsvStr.includes("Emre Yildiz") &&
          [
            "teacher_set_project_policy",
            "teacher_assign_projects_random",
            "teacher_draw_demo_students",
            "teacher_score_demo",
            "teacher_mark_demo_absent_and_redraw",
            "teacher_release_data_drop",
            "teacher_score_data_drop",
            "teacher_get_project_grid",
          ].every((r) => teacherRpcs.includes(r)) &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `emre=${cp2GridAudit.emreBadge}, omer=${cp2GridAudit.omerBadge}, bom=${projCsvHasBom}, file=${projCsvDownload.suggestedFilename()}, errs=${mon.consoleErrors.length + mon.pageErrors.length}`
      );

      // 13C. DSA #teacher "Projects" tab renders 5 DSA step columns, 12 DSA projects & PASS vs FAIL (Final required)
      await page.goto(`${baseOrigin}/courses/pyquest/dsa/#teacher`, { waitUntil: "networkidle" });
      await page.waitForFunction(() => PQPlatform.getActiveCourseId() === "dsa", { timeout: 12000 });
      await page.waitForSelector(".seg button", { timeout: 10000 });
      await page.locator(".seg button", { hasText: /^Projects$/ }).click();
      await page.waitForSelector(".pq-teacher-projects select", { timeout: 10000 });
      await page.locator(".pq-teacher-projects select").first().selectOption(mock.DSA_REVIEW_CLASS_ID);
      await page.waitForSelector('tr[data-project-student="s-dsa-step6"]', { timeout: 10000 });

      const dsaGridAudit = await page.evaluate(() => ({
        stepCols: document.querySelectorAll(".pq-project-grid thead th.pq-proj-grid-step-col").length,
        projectChips: document.querySelectorAll(".pq-proj-dist-chip").length,
        keremBadge: document.querySelector('tr[data-project-student="s-dsa-step6"] [data-project-passed]')?.innerText || "",
        selinBadge: document.querySelector('tr[data-project-student="s-dsa-review"] [data-project-passed]')?.innerText || "",
      }));

      check(
        'step7-teacher-dsa-projects: DSA #teacher "Projects" tab renders 12 DSA projects, 5 milestone step columns & PASS vs FAIL (Final required) badges',
        dsaGridAudit.stepCols === 5 &&
          dsaGridAudit.projectChips === 12 &&
          dsaGridAudit.keremBadge === "PASS" &&
          dsaGridAudit.selinBadge === "FAIL (Final required)" &&
          mon.consoleErrors.length === 0 &&
          mon.pageErrors.length === 0,
        `stepCols=${dsaGridAudit.stepCols}, projects=${dsaGridAudit.projectChips}, kerem=${dsaGridAudit.keremBadge}, selin=${dsaGridAudit.selinBadge}`
      );

      await ctxT.close();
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
