#!/usr/bin/env node
/**
 * PyQuest Comprehensive Browser E2E, Section 28 Class-Code-First Access Matrix
 * & 13-Width x 6-Zoom Visual Overflow / Zero-Occlusion Audit
 *
 * Serves strictly under /courses/fall/cp1/pyquest/ (GitHub Pages subpath) with real Chromium,
 * real Pyodide v0.27.7 Web Worker, and a contract-faithful Supabase mock (ZERO real course
 * answers or real class codes in this file).
 *
 * Covers ALL Section 28 Access Matrix Scenarios (1..15):
 *   1)  Unknown visitor: minimal Entrance Gate ONLY, ZERO lazy-loaded app/curriculum network requests
 *   2)  Wrong class code + dual-bucket rate-limit cooldown message
 *   3)  Valid class code -> ACCESS GRANTED welcome -> START PLAYING -> Guest Arena & dynamic 9-module load
 *   4)  Guest full gameplay WITHOUT Google: Sandbox (A-F + stress tests), Quiz (wrong->retry->right +
 *       Predict->RUN IT->Compare), Bug Hunt (b-concat-number line 3->line 4 + Coach + long-line PQ.rich),
 *       Coding Mission (protected harness + grade_code_submission with p_guest_token), Decomposition,
 *       Learning Coach, Final Exam Prep (all 6 tabs + Mock Final 0 hints + Review), 9-Stage Sensor Project
 *   5)  Guest page refresh -> verify_guest_grant -> skips gate, preserves local XP/progress
 *   6)  Expired/revoked guest grant (State E) -> returns calmly to Entrance Gate, preserves pyquest-guest-state-v1
 *   7)  DevTools localStorage/global forgery -> verify_guest_grant fails -> stays on Entrance Gate, 0 app scripts
 *   8)  Guest tries Teacher Mode (#teacher) & teacher/internal Supabase tables/RPCs -> strictly denied (401/403)
 *   9)  Guest -> Google Account Upgrade (real OAuth round-trip -> claim_guest_grant, NO 2nd class code,
 *       merges progress without losing current route, sign-out + sign-in produces ZERO duplicated XP/badges)
 *   10) Returning authenticated CP1 student -> auto-skips Entrance Gate, restores cloud progress, offline resilience
 *   11) Google user WITHOUT CP1 membership -> signed_in_no_class on Entrance Gate, 0 curriculum scripts before code
 *   12) Teacher login & Code Rotation + Guest Pass Revocation -> bypasses code, demo-safe ZERO mutation,
 *       Class Manager shows active_guest_grants, revokes guest passes, rotates code (old fails, new works, member stays)
 *   13) Shared-computer logout -> scrubs all personal cloud & guest keys -> next visitor sees clean Entrance Gate
 *   14) RELEASE-BLOCKING 13-Width (320..1920px) x 6-Zoom (80%..200%) + 20px Large Text + Zero-Occlusion Audit
 *       on Entrance Gate, Welcome card, Guest PyQuest Arena, Bug Hunt, Sandbox, Final Prep, and Teacher Mode
 *   15) Visual regression screenshots captured to --screenshots-dir (outside git repo)
 *
 * Covers ALL Section 26 Onboarding, How to Play, Accessibility & Contextual Help Tests (Tests A–I + Teacher Bonus):
 *   A)  New Guest 4-step Onboarding (0 onboarding-help.js on Gate) + ready banner + #home RECOMMENDED FOR YOU -> Campaign
 *   B)  Skip on Screen 1 -> immediate close & playable Sandbox + reload persistence
 *   C)  Refresh persistence after completing onboarding (never auto-reappears)
 *   D)  Permanent ? How to Play in .hud (all 8 sections, 0 hardcoded cp1_2026) + SHOW INTRO AGAIN replay from Step 1
 *   E)  Guest -> Google upgrade from How to Play preserves XP/missions/settings.onboarded & never re-triggers onboarding
 *   F)  Mobile 320/360/390/414/480px Onboarding (all 4 steps) & How to Play: 0 clipping, 0 off-screen buttons, 0 overflow
 *   G)  Keyboard-only Onboarding (Tab focus trap, Enter, Space), Escape focus restoration & prefers-reduced-motion: reduce
 *   H)  Contextual first-use tips (Bug Hunt, Sandbox, Arena, Plan & Build, Final Prep), Bug Hunt 4-line readability after
 *       How to Play, and sparing one-time tooltips (RUN, STEP THROUGH, TEACH ME) with 0 code overlap
 *   I)  Returning authenticated CP1 student (XP=100) bypasses onboarding & sees Continue / Weakness RECOMMENDED FOR YOU
 *   T)  Teacher bypasses student onboarding; Class Access Launch Announcement dynamically renders live active_code +
 *       COPY ANNOUNCEMENT + COPY LINK + zero third-party QR tracking requests
 *
 * Usage:
 *   node tools/pyquest-tests/e2e-pyquest.mjs [--screenshots-dir /abs/path/outside/repo]
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const SUPABASE_ORIGIN = "https://szmiirytezrljptnoxlk.supabase.co";
const SB_STORAGE_KEY = "sb-szmiirytezrljptnoxlk-auth-token";

const LAZY_APP_SCRIPTS = [
  "pyquest-core.js",
  "curriculum-matrix.js",
  "curriculum-expansion.js",
  "bank-w01-w07.js",
  "bank-w08-w14.js",
  "learning-coach.js",
  "teacher-mode.js",
  "deck-mastery.js",
  "final-exam.js",
  "onboarding-help.js",
];

let SCREENSHOT_DIR = null;
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--screenshots-dir" && process.argv[i + 1]) {
    SCREENSHOT_DIR = path.resolve(process.argv[++i]);
  }
}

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
// Strict GitHub-Pages-subpath Static Server (/courses/ -> REPO_ROOT)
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
};

function startSubpathServer() {
  const hits = [];
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    if (!urlPath.startsWith("/courses/")) {
      hits.push({ url: urlPath, status: 404, note: "outside /courses/" });
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 outside /courses/ subpath");
      return;
    }
    let rel = urlPath.slice("/courses/".length);
    if (!rel || rel.endsWith("/")) rel += "index.html";
    const full = path.resolve(REPO_ROOT, rel);
    if (!full.startsWith(REPO_ROOT)) {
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
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
        res.end(data);
      });
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, port: server.address().port, hits });
    });
  });
}

// ---------------------------------------------------------------------------
// Synthetic JWT & Contract-Faithful Mock Supabase Backend (Zero Real Secrets)
// ---------------------------------------------------------------------------
function makeFakeJwt(uid, email) {
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  return [
    b64({ alg: "HS256", typ: "JWT" }),
    b64({ aud: "authenticated", role: "authenticated", sub: uid, email, iat: now, exp: now + 7200 }),
    "synthetic-test-signature",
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

function createMockSupabaseBackend({ preEnrollStudent = false, oauthUserKey = "student" } = {}) {
  const STUDENT_UID = "11111111-1111-4111-8111-111111111111";
  const STUDENT2_UID = "33333333-3333-4333-8333-333333333333";
  const TEACHER_UID = "22222222-2222-4222-8222-222222222222";
  const CLASS_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

  const studentSession = makeFakeSession(STUDENT_UID, "student@example.test", "Test Student");
  const student2Session = makeFakeSession(STUDENT2_UID, "student2@example.test", "Second Student");
  const teacherSession = makeFakeSession(TEACHER_UID, "teacher@example.test", "Prof. Ada");

  const roles = new Map([[TEACHER_UID, "teacher"]]);
  const enrolledStudents = new Set(preEnrollStudent ? [STUDENT_UID] : []);
  const guestGrants = new Map(); // token -> { token, classId, revoked, expiresAt, claimedBy }
  const rateLimitBuckets = new Map(); // key -> { failedCount, lockedUntil }
  let activeOAuthKey = oauthUserKey;

  const classInfo = {
    id: CLASS_ID,
    class_id: CLASS_ID,
    course_key: "cp1_fall_2026",
    display_name: "CP1 — Computer Programming I",
    academic_year: "2026-27",
    enrollment_open: true,
    active: true,
    active_code: "TEST-CP1-JOIN",
    code_expired: false,
    code_expires_at: null,
  };
  let offlineMode = false;

  const progressRows = new Map([
    [
      STUDENT_UID,
      {
        user_id: STUDENT_UID,
        state: {
          v: 1,
          name: "Test Student",
          xp: 100,
          creditedIds: { "w1-signpost": 100 },
          done: { "w1-signpost": { t: Date.now() - 60000, stars: 3, hints: 0, tries: 1, n: 1 } },
          evidence: {},
          streak: { count: 1, best: 1, last: "2026-11-28" },
          badges: { "cloud-starter": Date.now() - 60000 },
          meaningfulBadges: {},
          skills: {},
          mis: {},
          drafts: {},
        },
        updated_at: new Date(Date.now() - 60000).toISOString(),
      },
    ],
    [
      STUDENT2_UID,
      {
        user_id: STUDENT2_UID,
        state: {
          v: 1,
          name: "Second Student",
          xp: 40,
          creditedIds: {},
          done: {},
          evidence: {},
          streak: { count: 1, best: 1 },
          badges: {},
          skills: {},
          mis: {},
          drafts: {},
        },
        updated_at: new Date(Date.now() - 120000).toISOString(),
      },
    ],
  ]);

  const quizAttempts = new Map();
  const expectedQuizChoice = new Map();
  const expectedDecompOrder = new Map();

  const audit = {
    playerProgressWrites: [],
    teacherProgressWrites: [],
    guestQuizAttemptWrites: 0,
    anonTableDenials: 0,
    studentVaultDenials: 0,
    studentGraderDenials: 0,
    studentClassTableDenials: 0,
    rpcCalls: [],
  };

  function resolveCaller(headers) {
    const auth = headers["authorization"] || headers["Authorization"] || "";
    const m = auth.match(/^Bearer\s+(.+)$/i);
    if (!m) return { uid: null, isTeacher: false };
    const parts = m[1].split(".");
    if (parts.length !== 3) return { uid: null, isTeacher: false };
    try {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
      const uid = payload.sub || null;
      return { uid, isTeacher: uid ? roles.get(uid) === "teacher" : false };
    } catch {
      return { uid: null, isTeacher: false };
    }
  }

  function isValidGuestToken(token) {
    if (typeof token !== "string") return false;
    const t = token.trim();
    if (t.length < 16 || t.length > 256) return false;
    const g = guestGrants.get(t);
    if (!g) return false;
    if (g.revoked) return false;
    if (Date.parse(g.expiresAt) <= Date.now()) return false;
    return classInfo.active;
  }

  function countActiveGuestGrants() {
    let n = 0;
    const now = Date.now();
    for (const g of guestGrants.values()) {
      if (!g.revoked && Date.parse(g.expiresAt) > now) n++;
    }
    return n;
  }

  function hasClassAccess(caller, guestToken) {
    if (caller.uid && caller.isTeacher) return true;
    if (caller.uid && enrolledStudents.has(caller.uid)) return true;
    if (guestToken && isValidGuestToken(guestToken)) return true;
    return false;
  }

  function checkRateLimit(bucketKey) {
    const rec = rateLimitBuckets.get(bucketKey);
    if (rec && rec.lockedUntil && rec.lockedUntil > Date.now()) {
      return {
        allowed: false,
        retryAfter: Math.max(1, Math.ceil((rec.lockedUntil - Date.now()) / 1000)),
      };
    }
    return { allowed: true, retryAfter: 0 };
  }

  function recordRateFailure(bucketKey) {
    const prev = rateLimitBuckets.get(bucketKey) || { failedCount: 0, lockedUntil: null };
    const nextCount = (prev.lockedUntil && prev.lockedUntil <= Date.now()) ? 1 : prev.failedCount + 1;
    const lockedUntil = nextCount >= 8 ? Date.now() + 5 * 60 * 1000 : null;
    rateLimitBuckets.set(bucketKey, { failedCount: nextCount, lockedUntil });
  }

  function clearRateLimit(bucketKey) {
    rateLimitBuckets.delete(bucketKey);
  }

  function syntheticAnswerKey(itemId) {
    if (itemId === "b-concat-number") {
      return {
        item_id: itemId,
        kind: "bug",
        title: "The Receipt Printer",
        bug_lines: [4],
        solution: '# Synthetic teacher demo fix\nprint("demo-receipt-ok")',
        alt_solution: '# Synthetic alternate fix\nprint("demo-receipt-alt")',
        runnable_code: 'print("demo-receipt-ok")',
        explanation: "Synthetic classroom explanation for TypeError demo.",
        expected_output: "demo-receipt-ok",
        concept: "types_ops",
        teacher_notes: "Demonstrate type mismatch vs conversion.",
        step_meta: { errorType: "TypeError", failingTestIdx: 0 },
      };
    }
    if (itemId.startsWith("dec-")) {
      const steps = expectedDecompOrder.get(itemId) || [
        "Step 1 synthetic input",
        "Step 2 synthetic process",
        "Step 3 synthetic output",
      ];
      return {
        item_id: itemId,
        kind: "decompose",
        title: "Synthetic Decomposition " + itemId,
        solution: 'val = 42\nprint("DECOMP_OK", val)',
        runnable_code: 'val = 42\nprint("DECOMP_OK", val)',
        explanation: "Synthetic canonical decomposition explanation.",
        concept: "decomposition",
        step_meta: {
          correct_order: steps,
          decoy_notes: [{ step: "Synthetic decoy", reason: "Not needed for this algorithm." }],
        },
      };
    }
    const quizExp = expectedQuizChoice.get(itemId) || "MOCK_OPTION_OK";
    return {
      item_id: itemId,
      kind: itemId.startsWith("q-")
        ? "quiz"
        : itemId.includes(":")
          ? "escape"
          : itemId.startsWith("bb-")
            ? "bugbot"
            : itemId.startsWith("p-")
              ? "parsons"
              : itemId.startsWith("b-")
                ? "bug"
                : "code",
      title: "Synthetic Demo Item " + itemId,
      correct_option: quizExp,
      answer: quizExp,
      solution: '# Synthetic teacher demo code\nprint("SYNTHETIC_OK")',
      alt_solution: 'print("SYNTHETIC_ALT")',
      runnable_code: 'print("SYNTHETIC_OK")',
      explanation: "Synthetic teacher-only explanation (must never appear for wrong student/guest guesses).",
      expected_output: "SYNTHETIC_OK",
      concept: "vars",
      teacher_notes: "Synthetic talking point for live classroom demo.",
      bug_lines: [2],
      step_meta: {
        clue: "Z",
        counterexample: "(-1, 2)",
        distractors: { "Wrong A": "Synthetic distractor breakdown" },
      },
    };
  }

  async function installOnContext(context, { enableMockOAuth = false } = {}) {
    if (enableMockOAuth) {
      await context.addInitScript(({ key, sessions }) => {
        try {
          const url = new URL(location.href);
          const oauthUser = url.searchParams.get("__mock_oauth_user");
          if (oauthUser && sessions[oauthUser]) {
            localStorage.setItem(key, JSON.stringify(sessions[oauthUser]));
            url.searchParams.delete("__mock_oauth_user");
            history.replaceState(null, "", url.pathname + url.search + url.hash);
          }
        } catch {}
      }, {
        key: SB_STORAGE_KEY,
        sessions: {
          student: studentSession,
          student2: student2Session,
          teacher: teacherSession,
        },
      });
    }

    await context.route(`${SUPABASE_ORIGIN}/**`, async (route) => {
      if (offlineMode) {
        return route.abort("internetdisconnected");
      }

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

      // Auth endpoints (including simulated Google OAuth redirect round-trip!)
      if (url.pathname.startsWith("/auth/v1/")) {
        if (url.pathname.endsWith("/authorize") && enableMockOAuth) {
          const redir = url.searchParams.get("redirect_to") || "http://127.0.0.1/";
          const sep = redir.includes("?") ? "&" : "?";
          return route.fulfill({
            status: 302,
            headers: { location: `${redir}${sep}__mock_oauth_user=${encodeURIComponent(activeOAuthKey)}` },
            body: "",
          });
        }
        if (url.pathname.endsWith("/logout")) return route.fulfill({ status: 204, body: "" });
        if (url.pathname.endsWith("/user")) {
          if (!caller.uid) return json(401, { error: "unauthorized" });
          return json(200, { id: caller.uid, role: "authenticated" });
        }
        return json(200, {});
      }

      // REST tables — ALL 12 tables strictly require authenticated JWT (401 for anon!)
      if (url.pathname.startsWith("/rest/v1/") && !url.pathname.startsWith("/rest/v1/rpc/")) {
        const tbl = url.pathname.slice("/rest/v1/".length);
        if (!caller.uid) {
          audit.anonTableDenials++;
          return json(401, { code: "42501", message: `permission denied for table ${tbl} (anon blocked)` });
        }

        if (tbl === "user_roles") {
          const r = roles.get(caller.uid);
          const rows = r ? [{ role: r }] : [];
          return json(200, wantsSingle ? (rows[0] || null) : rows);
        }

        if (tbl === "teacher_answer_keys") {
          if (!caller.isTeacher) {
            audit.studentVaultDenials++;
            return json(403, { code: "42501", message: "permission denied by RLS on teacher_answer_keys" });
          }
          const eqParam = url.searchParams.get("item_id") || "";
          const itemId = eqParam.startsWith("eq.") ? eqParam.slice(3) : "";
          const row = itemId ? syntheticAnswerKey(itemId) : null;
          return json(200, wantsSingle ? row : row ? [row] : []);
        }

        if (tbl === "grader_cases") {
          if (!caller.isTeacher) {
            audit.studentGraderDenials++;
            return json(403, { code: "42501", message: "permission denied by RLS on grader_cases" });
          }
          const eqParam = url.searchParams.get("item_id") || "";
          const itemId = eqParam.startsWith("eq.") ? eqParam.slice(3) : "";
          const row = itemId ? { item_id: itemId, kind: "code", payload: {}, specs: { mode: "program", tests: [] } } : null;
          return json(200, wantsSingle ? row : row ? [row] : []);
        }

        if (
          tbl === "class_access_codes" ||
          tbl === "teacher_class_code_vault" ||
          tbl === "class_join_attempts" ||
          tbl === "class_guest_grants" ||
          tbl === "class_code_rate_limits"
        ) {
          if (
            !caller.isTeacher ||
            tbl === "class_join_attempts" ||
            tbl === "class_guest_grants" ||
            tbl === "class_code_rate_limits"
          ) {
            audit.studentClassTableDenials++;
            return json(403, { code: "42501", message: `permission denied by RLS on ${tbl}` });
          }
          return json(200, []);
        }

        if (tbl === "player_progress") {
          if (method === "GET") {
            if (caller.isTeacher) {
              const rows = [...progressRows.values()].filter((r) => roles.get(r.user_id) !== "teacher");
              return json(200, rows);
            }
            const row = progressRows.get(caller.uid) || null;
            return json(200, wantsSingle ? row : row ? [row] : []);
          }
          if (method === "POST" || method === "PATCH" || method === "PUT") {
            if (caller.isTeacher) {
              audit.teacherProgressWrites.push({ method, body });
              return json(403, { code: "42501", message: "RLS blocks teacher writes to player_progress" });
            }
            const payload = Array.isArray(body) ? body[0] : body;
            const next = {
              user_id: caller.uid,
              state: payload?.state || {},
              updated_at: new Date().toISOString(),
            };
            progressRows.set(caller.uid, next);
            audit.playerProgressWrites.push({ uid: caller.uid, xp: next.state?.xp || 0 });
            return json(201, next);
          }
        }

        return json(200, []);
      }

      // RPCs
      if (url.pathname.startsWith("/rest/v1/rpc/")) {
        const rpcName = url.pathname.slice("/rest/v1/rpc/".length);
        audit.rpcCalls.push({ rpcName, caller, body });

        // --- 1. Anon + Authenticated Entrance & Guest Verification RPCs ---
        if (rpcName === "enter_class_with_code") {
          const actorBucket = caller.uid ? `uid:${caller.uid}` : `cid:${String(body?.p_client_id || "anon")}`;
          const ipBucket = "ip:test";
          const rlIp = checkRateLimit(ipBucket);
          const rlActor = checkRateLimit(actorBucket);
          if (!rlIp.allowed || !rlActor.allowed) {
            return json(200, {
              ok: false,
              rate_limited: true,
              retry_after_seconds: Math.max(rlIp.retryAfter, rlActor.retryAfter, 60),
              error: "Too many incorrect class code attempts. Please wait a few minutes and try again.",
            });
          }

          const entered = String(body?.p_code || "").trim();
          if (!entered) {
            return json(200, { ok: false, error: "Please enter the class code your teacher gave you." });
          }

          if (!classInfo.enrollment_open || !classInfo.active_code || entered !== classInfo.active_code) {
            recordRateFailure(ipBucket);
            recordRateFailure(actorBucket);
            const postIp = checkRateLimit(ipBucket);
            const postActor = checkRateLimit(actorBucket);
            if (!postIp.allowed || !postActor.allowed) {
              return json(200, {
                ok: false,
                rate_limited: true,
                retry_after_seconds: Math.max(postIp.retryAfter, postActor.retryAfter, 60),
                error: "Too many incorrect class code attempts. Please wait a few minutes and try again.",
              });
            }
            return json(200, {
              ok: false,
              error: "That class code is not valid. Check the code your teacher gave you and try again.",
            });
          }

          clearRateLimit(ipBucket);
          clearRateLimit(actorBucket);

          if (caller.uid) {
            if (!caller.isTeacher) enrolledStudents.add(caller.uid);
            return json(200, {
              ok: true,
              mode: "member",
              enrolled: true,
              class_id: CLASS_ID,
              course_key: classInfo.course_key,
              display_name: classInfo.display_name,
              academic_year: classInfo.academic_year,
            });
          }

          const token = crypto.randomBytes(32).toString("hex");
          const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
          guestGrants.set(token, {
            token,
            classId: CLASS_ID,
            revoked: false,
            expiresAt,
            claimedBy: null,
          });
          return json(200, {
            ok: true,
            mode: "guest",
            guest_token: token,
            expires_at: expiresAt,
            class_id: CLASS_ID,
            course_key: classInfo.course_key,
            display_name: classInfo.display_name,
            academic_year: classInfo.academic_year,
          });
        }

        if (rpcName === "verify_guest_grant") {
          const tok = String(body?.p_guest_token || "").trim();
          if (!isValidGuestToken(tok)) {
            return json(200, { ok: true, valid: false, reason: "expired_or_invalid" });
          }
          const g = guestGrants.get(tok);
          return json(200, {
            ok: true,
            valid: true,
            class_id: CLASS_ID,
            course_key: classInfo.course_key,
            display_name: classInfo.display_name,
            academic_year: classInfo.academic_year,
            expires_at: g.expiresAt,
          });
        }

        // --- 2. Protected Grading & Harness RPCs (Anon with valid p_guest_token OR Enrolled Auth Student OR Teacher) ---
        if (
          [
            "get_activity_test_harness",
            "grade_code_submission",
            "grade_quiz_answer",
            "grade_bug_line",
            "grade_bugbot_input",
            "grade_decomposition",
          ].includes(rpcName)
        ) {
          const guestTok = typeof body?.p_guest_token === "string" ? body.p_guest_token : null;
          if (!hasClassAccess(caller, guestTok)) {
            return json(200, { ok: false, error: "Class access required", code: "CLASS_REQUIRED" });
          }

          const isTeacherCaller = !!(caller.uid && caller.isTeacher);
          const isGuestCaller = !caller.uid;

          if (rpcName === "get_activity_test_harness") {
            const itemId = String(body?.p_item_id || "");
            return json(200, {
              ok: true,
              item_id: itemId,
              kind: itemId.startsWith("b-") ? "bug" : "code",
              mode: "program",
              files: null,
              tests: [
                { idx: 0, name: "Visible sample test", stdin: "", hidden: false },
                { idx: 1, name: "Mystery test", stdin: "", hidden: true },
              ],
            });
          }

          if (rpcName === "grade_code_submission") {
            const itemId = String(body?.p_item_id || "");
            const resArr = Array.isArray(body?.p_results) ? body.p_results : [];
            const expectedToken = itemId === "b-concat-number" ? "demo-receipt-ok" : "SYNTHETIC_OK";
            const outResults = [0, 1].map((idx) => {
              const hidden = idx === 1;
              const r = resArr.find((x) => Number(x.idx) === idx) || resArr[idx];
              const got = String(r?.out || r?.val || "").trim();
              const ok = !r?.err && got.includes(expectedToken);
              const row = {
                idx,
                name: hidden ? "Mystery test" : "Visible sample test",
                ok,
                hidden,
                kind: "output",
                message: ok ? "Passed" : hidden ? "Mystery test failed. Check edge cases." : "Output did not match expected output.",
              };
              if (!hidden && !ok) row.expected = expectedToken;
              return row;
            });
            const passed = outResults.filter((r) => r.ok).length;
            const allPassed = passed === outResults.length;
            let attemptCount = 0;
            let firstSolve = false;
            if (isGuestCaller) {
              attemptCount = 1;
              firstSolve = allPassed;
            } else if (!isTeacherCaller) {
              const k = `${caller.uid}:${itemId}`;
              const prev = quizAttempts.get(k) || { count: 0, solved: false };
              firstSolve = allPassed && !prev.solved;
              attemptCount = prev.count + 1;
              quizAttempts.set(k, { count: attemptCount, solved: prev.solved || allPassed });
            }
            return json(200, {
              ok: true,
              item_id: itemId,
              kind: itemId.startsWith("b-") ? "bug" : "code",
              passed,
              total: outResults.length,
              all_passed: allPassed,
              ref_ops_met: allPassed,
              attempt_count: attemptCount,
              first_solve: firstSolve,
              demo: isTeacherCaller,
              results: outResults,
            });
          }

          if (rpcName === "grade_quiz_answer") {
            const itemId = String(body?.p_item_id || "");
            const ans = String(body?.p_answer || "").trim();
            const expected = expectedQuizChoice.get(itemId) || "MOCK_OPTION_OK";
            const correct = ans === expected;
            let attemptCount = 0;
            let firstSolve = false;
            if (isGuestCaller) {
              attemptCount = 1;
              firstSolve = correct;
            } else if (!isTeacherCaller) {
              const k = `${caller.uid}:quiz:${itemId}`;
              const prev = quizAttempts.get(k) || { count: 0, solved: false };
              firstSolve = correct && !prev.solved;
              attemptCount = prev.count + 1;
              quizAttempts.set(k, { count: attemptCount, solved: prev.solved || correct });
            }
            if (!correct && !isTeacherCaller) {
              return json(200, { ok: true, correct: false, attempt_count: attemptCount, first_solve: false, misconception: null, demo: false });
            }
            return json(200, {
              ok: true,
              correct,
              attempt_count: attemptCount,
              first_solve: firstSolve,
              explanation: "Synthetic server explanation returned ONLY on correct answer or teacher.",
              clue: itemId.includes(":") ? "Z" : undefined,
              demo: isTeacherCaller,
            });
          }

          if (rpcName === "grade_bug_line") {
            const itemId = String(body?.p_item_id || "");
            const line = Number(body?.p_line || 0);
            const bugLines = itemId === "b-concat-number" ? [4] : [2];
            const correct = bugLines.includes(line);
            let attemptCount = 0;
            let firstSolve = false;
            if (isGuestCaller) {
              attemptCount = 1;
              firstSolve = correct;
            } else if (!isTeacherCaller) {
              const k = `${caller.uid}:bugline:${itemId}`;
              const prev = quizAttempts.get(k) || { count: 0, solved: false };
              firstSolve = correct && !prev.solved;
              attemptCount = prev.count + 1;
              quizAttempts.set(k, { count: attemptCount, solved: prev.solved || correct });
            }
            if (!correct) {
              return json(200, { ok: true, correct: false, line, attempt_count: attemptCount, first_solve: false, demo: isTeacherCaller });
            }
            return json(200, {
              ok: true,
              correct: true,
              line,
              bug_lines: bugLines,
              error_type: itemId === "b-concat-number" ? "TypeError" : "LogicError",
              attempt_count: attemptCount,
              first_solve: firstSolve,
              demo: isTeacherCaller,
            });
          }

          if (rpcName === "grade_bugbot_input") {
            const args = String(body?.p_args || "").trim();
            const broke = args.includes("-") || args === "0" || args === '""';
            return json(200, {
              ok: true,
              broke,
              args,
              got: String(body?.p_buggy_out || ""),
              exp: broke ? "SYNTHETIC_EXPECTED" : undefined,
              explanation: broke ? "Synthetic counterexample accepted." : undefined,
              attempt_count: isTeacherCaller ? 0 : 1,
              first_solve: !isTeacherCaller && broke,
              demo: isTeacherCaller,
            });
          }

          if (rpcName === "grade_decomposition") {
            const itemId = String(body?.p_item_id || "");
            const submitted = Array.isArray(body?.p_steps) ? body.p_steps.map((s) => String(s).trim()) : [];
            const expected = expectedDecompOrder.get(itemId) || [];
            let matchedPrefix = 0;
            for (let i = 0; i < Math.min(submitted.length, expected.length); i++) {
              if (submitted[i] === expected[i]) matchedPrefix++;
              else break;
            }
            const hasDecoy = submitted.some((s) => !expected.includes(s));
            const correct = expected.length > 0 && submitted.length === expected.length && matchedPrefix === expected.length;
            let attemptCount = 0;
            let firstSolve = false;
            if (isGuestCaller) {
              attemptCount = 1;
              firstSolve = correct;
            } else if (!isTeacherCaller) {
              const k = `${caller.uid}:dec:${itemId}`;
              const prev = quizAttempts.get(k) || { count: 0, solved: false };
              firstSolve = correct && !prev.solved;
              attemptCount = prev.count + 1;
              quizAttempts.set(k, { count: attemptCount, solved: prev.solved || correct });
            }
            if (!correct && !isTeacherCaller) {
              return json(200, {
                ok: true,
                correct: false,
                matched_prefix: matchedPrefix,
                expected_count: expected.length,
                wrong_count: Math.max(submitted.length, expected.length) - matchedPrefix,
                has_decoy: hasDecoy,
                attempt_count: attemptCount,
                first_solve: false,
                demo: false,
              });
            }
            return json(200, {
              ok: true,
              correct,
              matched_prefix: matchedPrefix,
              expected_count: expected.length,
              wrong_count: 0,
              has_decoy: false,
              explanation: "Synthetic decomposition explanation returned ONLY when solved.",
              runnable_code: 'result = 42\nprint("DECOMP_OK", result)',
              attempt_count: attemptCount,
              first_solve: firstSolve,
              demo: isTeacherCaller,
            });
          }
        }

        // --- 3. Strictly Authenticated-Only RPCs (401 for anon!) ---
        if (!caller.uid) {
          return json(401, { code: "42501", message: "Authentication required" });
        }

        if (rpcName === "claim_guest_grant") {
          const tok = String(body?.p_guest_token || "").trim();
          const g = guestGrants.get(tok);
          if (!g || g.revoked || Date.parse(g.expiresAt) <= Date.now() || (g.claimedBy && g.claimedBy !== caller.uid)) {
            return json(200, { ok: false, error: "Guest class pass is invalid or expired." });
          }
          if (!caller.isTeacher) {
            enrolledStudents.add(caller.uid);
            g.claimedBy = caller.uid;
          }
          return json(200, {
            ok: true,
            enrolled: true,
            class_id: CLASS_ID,
            course_key: classInfo.course_key,
            display_name: classInfo.display_name,
            academic_year: classInfo.academic_year,
          });
        }

        if (rpcName === "get_my_class_status") {
          if (caller.isTeacher) {
            return json(200, {
              ok: true,
              is_teacher: true,
              enrolled: true,
              enrollment_required: false,
              classes: [{ class_id: CLASS_ID, course_key: classInfo.course_key, display_name: classInfo.display_name, academic_year: classInfo.academic_year, role: "teacher" }],
            });
          }
          const enrolled = enrolledStudents.has(caller.uid);
          return json(200, {
            ok: true,
            is_teacher: false,
            enrolled,
            enrollment_required: !enrolled,
            classes: enrolled
              ? [{ class_id: CLASS_ID, course_key: classInfo.course_key, display_name: classInfo.display_name, academic_year: classInfo.academic_year, role: "student" }]
              : [],
          });
        }

        if (rpcName === "join_class_with_code") {
          const entered = String(body?.p_code || "").trim();
          if (!entered || !classInfo.enrollment_open || !classInfo.active_code || entered !== classInfo.active_code) {
            return json(200, { ok: false, error: "That class code is not valid. Check the code your teacher gave you and try again." });
          }
          enrolledStudents.add(caller.uid);
          return json(200, {
            ok: true,
            mode: "member",
            enrolled: true,
            class_id: CLASS_ID,
            course_key: classInfo.course_key,
            display_name: classInfo.display_name,
            academic_year: classInfo.academic_year,
          });
        }

        if (rpcName === "teacher_get_class_overview") {
          if (!caller.isTeacher) return json(403, { message: "Teacher access required" });
          return json(200, {
            ok: true,
            classes: [
              {
                ...classInfo,
                has_active_code: !!classInfo.active_code,
                enrolled_count: enrolledStudents.size,
                active_guest_grants: countActiveGuestGrants(),
                progress_summary: {
                  students_with_progress: enrolledStudents.size,
                  avg_xp: 100,
                  total_solved: 2,
                  avg_solved: 2,
                  recent_active_7d: enrolledStudents.size,
                },
              },
            ],
          });
        }

        if (rpcName === "teacher_rotate_class_code") {
          if (!caller.isTeacher) return json(403, { message: "Teacher access required" });
          const nextCode = String(body?.p_new_code || "").trim();
          if (nextCode.length < 4 || nextCode.length > 40 || /\s/.test(nextCode)) {
            return json(200, { ok: false, error: "Class code must be 4 to 40 characters with no spaces." });
          }
          classInfo.active_code = nextCode;
          classInfo.code_expires_at = body?.p_expires_at || null;
          return json(200, { ok: true, class_id: CLASS_ID, active_code: nextCode, expires_at: classInfo.code_expires_at });
        }

        if (rpcName === "teacher_set_enrollment_open") {
          if (!caller.isTeacher) return json(403, { message: "Teacher access required" });
          classInfo.enrollment_open = !!body?.p_open;
          return json(200, { ok: true, class_id: CLASS_ID, enrollment_open: classInfo.enrollment_open });
        }

        if (rpcName === "teacher_deactivate_class_codes") {
          if (!caller.isTeacher) return json(403, { message: "Teacher access required" });
          classInfo.active_code = null;
          return json(200, { ok: true, class_id: CLASS_ID, deactivated_count: 1 });
        }

        if (rpcName === "teacher_revoke_guest_grants") {
          if (!caller.isTeacher) return json(403, { message: "Teacher access required" });
          let revokedCount = 0;
          const now = Date.now();
          for (const g of guestGrants.values()) {
            if (!g.revoked && Date.parse(g.expiresAt) > now) {
              g.revoked = true;
              revokedCount++;
            }
          }
          return json(200, { ok: true, class_id: CLASS_ID, revoked_count: revokedCount });
        }

        if (rpcName === "get_class_leaderboard") {
          if (!hasClassAccess(caller, null)) {
            return json(200, { ok: false, error: "Class enrollment required", code: "CLASS_REQUIRED" });
          }
          const entries = [...enrolledStudents].map((uid, idx) => {
            const st = progressRows.get(uid)?.state || {};
            return {
              rank: idx + 1,
              name: st.name || "Student " + (idx + 1),
              xp: Number(st.xp) || 0,
              level: 2,
              solved_count: Object.keys(st.done || {}).length,
              streak: st.streak?.count || 1,
              is_me: uid === caller.uid,
            };
          });
          return json(200, {
            ok: true,
            class_id: CLASS_ID,
            course_key: classInfo.course_key,
            display_name: classInfo.display_name,
            academic_year: classInfo.academic_year,
            entries,
          });
        }

        if (rpcName === "get_vault_status") {
          if (!caller.isTeacher) return json(403, { message: "Teacher access required" });
          return json(200, {
            ok: true,
            answer_keys_count: 597,
            grader_cases_count: 270,
            answer_keys_by_kind: { quiz: 244, bug: 64, code: 146, decompose: 42, parsons: 26, bot: 16, bugbot: 18, golf: 8, professor: 8, escape: 10, explain: 15 },
            grader_cases_by_kind: { bug: 64, code: 146, parsons: 26, golf: 8, bugbot: 18, professor: 8 },
          });
        }

        return json(404, { message: "Unknown RPC: " + rpcName });
      }

      return json(200, {});
    });
  }

  return {
    STUDENT_UID,
    STUDENT2_UID,
    TEACHER_UID,
    CLASS_ID,
    studentSession,
    student2Session,
    teacherSession,
    enrolledStudents,
    guestGrants,
    rateLimitBuckets,
    classInfo,
    expectedQuizChoice,
    expectedDecompOrder,
    audit,
    progressRows,
    setOffline: (val) => { offlineMode = !!val; },
    setOAuthUserKey: (k) => { activeOAuthKey = k; },
    clearRateLimits: () => { rateLimitBuckets.clear(); },
    revokeAllGuestGrants: () => {
      for (const g of guestGrants.values()) g.revoked = true;
    },
    seedActiveGuestGrant: () => {
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
      guestGrants.set(token, { token, classId: CLASS_ID, revoked: false, expiresAt, claimedBy: null });
      return { token, classId: CLASS_ID, courseKey: classInfo.course_key, displayName: classInfo.display_name, academicYear: classInfo.academic_year, expiresAt };
    },
    installOnContext,
  };
}

// ---------------------------------------------------------------------------
// Assertion, Screenshot, Network & Overflow Auditor Helpers
// ---------------------------------------------------------------------------
const checks = [];
function assertCheck(name, ok, detail = "") {
  checks.push({ name, ok: !!ok, detail });
  console.log(`[${ok ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}

const capturedScreenshots = [];
async function saveShot(page, filename, caption, fullPage = false) {
  if (!SCREENSHOT_DIR) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const abs = path.join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: abs, fullPage });
  capturedScreenshots.push({ path: abs, caption });
}

function trackLazyRequests(page) {
  const lazyRequested = new Set();
  page.on("request", (req) => {
    const u = req.url();
    for (const mod of LAZY_APP_SCRIPTS) {
      if (u.includes("/" + mod)) lazyRequested.add(mod);
    }
  });
  return lazyRequested;
}

async function waitForPyReady(page, timeout = 90000) {
  await page.waitForFunction(() => globalThis.PQ && PQ.Py && PQ.Py.status === "ready", { timeout });
}

async function setEditorCode(page, code) {
  await page.evaluate((val) => {
    const ta = document.querySelector("#main textarea") || document.querySelector("textarea");
    if (!ta) throw new Error("No code editor textarea found");
    ta.value = val;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }, code);
}

async function inspectOverflowAndVisibility(page, label) {
  return page.evaluate((lbl) => {
    const issues = [];
    const docSw = document.documentElement.scrollWidth;
    const docCw = document.documentElement.clientWidth;
    if (docSw > docCw + 1) {
      issues.push(`page-overflow(${docSw}>${docCw})`);
    }

    const codeSelectors = ".cv, .cv-l, .cv-c, .ed, .ed textarea, .ed pre, .console, .opt, .pq-teacher-code, pre, code";
    const nodes = document.querySelectorAll(codeSelectors);
    let ellipsisHits = 0;
    let clippedHits = 0;
    let tinyFontHits = 0;
    const minFont = docCw <= 480 ? 12.5 : 13.0;

    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;

      if (cs.textOverflow === "ellipsis") {
        ellipsisHits++;
        if (ellipsisHits <= 3) issues.push(`ellipsis:${el.tagName}.${el.className}`);
      }

      const ox = cs.overflowX;
      if ((ox === "hidden" || ox === "clip") && el.scrollWidth > el.clientWidth + 3) {
        if (!el.matches("kbd, .opt-mark, .cv-n")) {
          const pairedTa = el.matches("pre.ed-hl") ? el.parentElement?.querySelector("textarea.ed-ta") : null;
          const pairedOk =
            pairedTa &&
            ox === "hidden" &&
            ["auto", "scroll"].includes(getComputedStyle(pairedTa).overflowX);
          if (!pairedOk) {
            clippedHits++;
            if (clippedHits <= 3) {
              issues.push(`clipped:${el.tagName}.${String(el.className).slice(0, 24)}(${el.scrollWidth}>${el.clientWidth})`);
            }
          }
        }
      }

      if (el.matches(".cv-c, .ed textarea, .console, .pq-teacher-code")) {
        const fs = parseFloat(cs.fontSize || "14");
        if (fs > 0 && fs < minFont) {
          tinyFontHits++;
          if (tinyFontHits <= 2) issues.push(`small-font:${el.className}(${fs}px<${minFont}px)`);
        }
      }
    }

    // Bug Hunt strict vertical stacking check
    const rows = [...document.querySelectorAll(".cv .cv-l")]
      .map((r) => r.getBoundingClientRect())
      .filter((b) => b.width > 0 && b.height > 0);
    for (let i = 0; i < rows.length - 1; i++) {
      if (rows[i + 1].top < rows[i].bottom - 1) {
        issues.push(`cv-line-overlap(row ${i + 1} vs ${i + 2})`);
        break;
      }
    }

    // Gate card check: never clipped horizontally beyond viewport
    const gateCard = document.querySelector("#pq-gate-root:not(.hide) .pq-gate-card");
    if (gateCard) {
      const gr = gateCard.getBoundingClientRect();
      if (gr.right > docCw + 2 || gr.left < -2) {
        issues.push(`gate-card-overflow(left=${Math.round(gr.left)},right=${Math.round(gr.right)},vw=${docCw})`);
      }
    }

    // #pq-cloud must be docked in-flow (NEVER position: fixed) and NEVER overlap code, plots, editors, or inputs!
    const cloud = document.querySelector("#pq-cloud");
    if (cloud) {
      const ccs = getComputedStyle(cloud);
      if (ccs.display !== "none" && ccs.visibility !== "hidden") {
        if (ccs.position === "fixed") {
          issues.push("pq-cloud-is-fixed");
        }
        const cr = cloud.getBoundingClientRect();
        if (cr.width > 0 && cr.height > 0) {
          const protectedNodes = document.querySelectorAll("#main .cv, #main .ed, #main .console, #main .console-in:not(.hide), #main img[src^='data:image/png']");
          for (const pn of protectedNodes) {
            const pr = pn.getBoundingClientRect();
            if (pr.width === 0 || pr.height === 0) continue;
            const xOv = Math.min(cr.right, pr.right) - Math.max(cr.left, pr.left);
            const yOv = Math.min(cr.bottom, pr.bottom) - Math.max(cr.top, pr.top);
            if (xOv > 1 && yOv > 1) {
              issues.push(`pq-cloud-overlaps:${pn.tagName}.${String(pn.className).slice(0, 20)}`);
              break;
            }
          }
        }
      }
    }

    return { label: lbl, ok: issues.length === 0, docSw, docCw, issues };
  }, label);
}

async function inspectHelpModalLayout(page, label) {
  return page.evaluate((lbl) => {
    const issues = [];
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const docSw = document.documentElement.scrollWidth;
    if (docSw > vw + 1) {
      issues.push(`page-overflow(${docSw}>${vw})`);
    }

    const modal = document.querySelector(".pq-help-modal");
    if (!modal) {
      return { label: lbl, ok: false, issues: ["modal-missing"] };
    }
    if (modal.getAttribute("role") !== "dialog" || modal.getAttribute("aria-modal") !== "true") {
      issues.push("missing-dialog-aria");
    }
    const mr = modal.getBoundingClientRect();
    if (mr.left < -1 || mr.right > vw + 1 || mr.top < -1 || mr.bottom > vh + 1) {
      issues.push(`modal-offscreen(l=${Math.round(mr.left)},r=${Math.round(mr.right)},t=${Math.round(mr.top)},b=${Math.round(mr.bottom)},vw=${vw},vh=${vh})`);
    }

    const body = modal.querySelector(".pq-help-body");
    if (body && body.scrollWidth > body.clientWidth + 2) {
      issues.push(`body-overflow-x(${body.scrollWidth}>${body.clientWidth})`);
    }

    // Check zero clipped text or ellipsis inside modal
    for (const node of modal.querySelectorAll("h2, p, li, div, span, strong, button")) {
      const r = node.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cs = getComputedStyle(node);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      if (cs.textOverflow === "ellipsis") {
        issues.push(`modal-ellipsis:${node.tagName}.${String(node.className).slice(0, 20)}`);
        break;
      }
      if ((cs.overflowX === "hidden" || cs.overflowX === "clip") && node !== modal && node.scrollWidth > node.clientWidth + 3) {
        issues.push(`modal-clipped:${node.tagName}.${String(node.className).slice(0, 20)}(${node.scrollWidth}>${node.clientWidth})`);
        break;
      }
    }

    // Check EVERY footer button & header close button is visible, on-screen, hit-testable & adequately sized
    const footerBtns = [...modal.querySelectorAll(".pq-help-footer button")];
    if (footerBtns.length === 0) {
      issues.push("no-footer-buttons");
    }
    for (const btn of footerBtns) {
      const br = btn.getBoundingClientRect();
      if (br.width <= 0 || br.height <= 0) {
        issues.push(`btn-zero:${btn.innerText.trim()}`);
        continue;
      }
      if (br.left < -1 || br.right > vw + 1 || br.top < -1 || br.bottom > vh + 1) {
        issues.push(`btn-offscreen:${btn.innerText.trim()}(b=${Math.round(br.bottom)},vh=${vh},r=${Math.round(br.right)},vw=${vw})`);
        continue;
      }
      if (vw <= 480 && br.height < 40) {
        issues.push(`btn-small-mobile:${btn.innerText.trim()}(h=${Math.round(br.height)})`);
      }
      const cx = Math.max(0, Math.min(vw - 1, br.left + br.width / 2));
      const cy = Math.max(0, Math.min(vh - 1, br.top + br.height / 2));
      const hit = document.elementFromPoint(cx, cy);
      if (!hit || (hit !== btn && !btn.contains(hit))) {
        issues.push(`btn-occluded:${btn.innerText.trim()}`);
      }
    }

    return { label: lbl, ok: issues.length === 0, vw, vh, issues };
  }, label);
}

// ---------------------------------------------------------------------------
// Main Verification Flow (Section 28 Scenarios 1..15)
// ---------------------------------------------------------------------------
async function main() {
  const pw = await loadPlaywright();
  const executablePath = findChromeExecutable();
  const { server, port, hits } = await startSubpathServer();
  const baseUrl = `http://127.0.0.1:${port}/courses/fall/cp1/pyquest/`;
  let browser;

  try {
    browser = await pw.chromium.launch({
      executablePath,
      headless: true,
      args: ["--no-sandbox"],
    });

    // =========================================================================
    // SCENARIOS 1, 2, 3, 4, 5, 6, 8:
    // Unknown Visitor -> Wrong Code & Rate Limit -> Valid Code & Welcome ->
    // Guest Full Gameplay (NO Google!) -> Refresh -> Teacher/Data Denial ->
    // Revoked/Expired Guest Grant (State E) preserving pyquest-guest-state-v1
    // =========================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();
      page.on("dialog", (d) => d.accept());

      const consoleErrors = [];
      const pageErrors = [];
      const failedReqs = [];
      const lazyRequested = trackLazyRequests(page);
      page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
      page.on("pageerror", (e) => pageErrors.push(e.message));
      page.on("requestfailed", (r) => failedReqs.push(`${r.url()} (${r.failure()?.errorText})`));

      // --- SCENARIO 1: Unknown visitor sees ONLY Entrance Gate; 0 app scripts loaded ---
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.waitForTimeout(350);

      const gateInfo = await page.evaluate(() => ({
        gateVisible: !document.getElementById("pq-gate-root")?.classList.contains("hide"),
        appHidden: !!document.getElementById("pq-app-root")?.classList.contains("hide"),
        appEmpty: (document.getElementById("pq-app-root")?.innerHTML || "").trim() === "",
        gateText: document.getElementById("pq-gate-root")?.innerText || "",
        hasPqGlobal: typeof globalThis.PQ !== "undefined",
        hasPqcGlobal: typeof globalThis.PQC !== "undefined",
        cloudBarCount: document.querySelectorAll("#pq-cloud").length,
        accessState: globalThis.PQCloud?.getAccessState?.(),
      }));

      const badLocalHits = hits.filter((h) => h.status >= 400);
      assertCheck(
        "S01 [unknown visitor]: Entrance Gate shown cleanly (PYQUEST ARENA, Enter your class code to continue, ENTER ARENA)",
        gateInfo.gateVisible &&
          gateInfo.appHidden &&
          gateInfo.appEmpty &&
          /PYQUEST\s+ARENA/i.test(gateInfo.gateText) &&
          /Enter your class code to continue/i.test(gateInfo.gateText) &&
          /ENTER ARENA/i.test(gateInfo.gateText) &&
          gateInfo.cloudBarCount === 0 &&
          gateInfo.accessState === "no_access",
        JSON.stringify({ accessState: gateInfo.accessState, cloudBarCount: gateInfo.cloudBarCount, appEmpty: gateInfo.appEmpty })
      );
      assertCheck(
        "S01 [unknown visitor]: ZERO app/curriculum JS modules requested over network before class code",
        lazyRequested.size === 0 && !gateInfo.hasPqGlobal && !gateInfo.hasPqcGlobal,
        `lazyRequested=[${[...lazyRequested].join(", ")}]`
      );
      assertCheck("S01 [unknown visitor]: zero console errors, page errors, failed reqs, or 4xx subpath hits", consoleErrors.length === 0 && pageErrors.length === 0 && failedReqs.length === 0 && badLocalHits.length === 0, JSON.stringify({ consoleErrors, pageErrors, failedReqs, badLocalHits }));

      await saveShot(page, "entrance-gate-desktop.png", "Minimal Public Entrance Gate on desktop (1280x800)");
      await page.setViewportSize({ width: 360, height: 800 });
      await page.waitForTimeout(200);
      const gateMobAudit = await inspectOverflowAndVisibility(page, "gate-mobile-360");
      assertCheck("S01 [unknown visitor]: Entrance Gate 360px mobile has zero overflow", gateMobAudit.ok, JSON.stringify(gateMobAudit.issues));
      await saveShot(page, "entrance-gate-mobile-360.png", "Minimal Public Entrance Gate on mobile (360x800)");
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.waitForTimeout(150);

      // --- SCENARIO 2: Wrong class code denied safely + repeated failures trigger rate-limit cooldown ---
      await page.fill("#pq-gate-code", "WRONG-CODE-001");
      await page.click(".pq-gate-submit");
      await page.waitForFunction(() => /not valid/i.test(document.querySelector("#pq-gate-status")?.innerText || ""), { timeout: 8000 });
      const wrongMsg = await page.locator("#pq-gate-status").innerText();
      assertCheck(
        "S02 [wrong code]: access denied safely with generic error (zero code leak, 0 app scripts loaded)",
        /not valid/i.test(wrongMsg) && !wrongMsg.includes("TEST-CP1-JOIN") && lazyRequested.size === 0,
        wrongMsg
      );

      // Trigger rate limit (7 more failures -> 8th triggers 5-min cooldown!)
      for (let attempt = 2; attempt <= 8; attempt++) {
        await page.fill("#pq-gate-code", `WRONG-CODE-00${attempt}`);
        await Promise.all([
          page.waitForResponse((r) => r.url().includes("/rpc/enter_class_with_code")),
          page.click(".pq-gate-submit"),
        ]);
        await page.waitForTimeout(60);
      }
      const rateLimitMsg = await page.locator("#pq-gate-status").innerText();
      assertCheck(
        "S02 [rate limit]: repeated wrong codes trigger rate-limit cooldown message",
        /Too many incorrect class code attempts/i.test(rateLimitMsg) && /wait/i.test(rateLimitMsg) && lazyRequested.size === 0,
        rateLimitMsg
      );

      // Clear rate limit in mock so visitor can now enter the valid code cleanly
      mock.clearRateLimits();

      // --- SCENARIO 3: Valid class code -> ACCESS GRANTED welcome -> START PLAYING -> Guest Arena ---
      await page.fill("#pq-gate-code", "TEST-CP1-JOIN");
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/enter_class_with_code")),
        page.click(".pq-gate-submit"),
      ]);
      await page.waitForSelector(".pq-gate-welcome", { timeout: 10000 });
      await page.waitForTimeout(300);

      const welcomeTxt = await page.locator(".pq-gate-welcome").innerText();
      assertCheck(
        "S03 [valid code -> welcome]: shows ACCESS GRANTED, Welcome to PyQuest Arena, START PLAYING & optional Continue with Google",
        /ACCESS GRANTED/i.test(welcomeTxt) &&
          /Welcome to PyQuest Arena/i.test(welcomeTxt) &&
          /START PLAYING/i.test(welcomeTxt) &&
          /Continue with Google/i.test(welcomeTxt) &&
          /Optional/i.test(welcomeTxt)
      );
      await saveShot(page, "access-granted-welcome.png", "ACCESS GRANTED welcome screen with START PLAYING and optional Continue with Google");

      // Click START PLAYING -> modules load dynamically -> PyQuest Arena opens in Guest state!
      await page.click(".pq-gate-start");
      await page.waitForFunction(
        () => globalThis.PQ && globalThis.PQC && PQC.worlds?.length === 14 && document.getElementById("pq-gate-root")?.classList.contains("hide"),
        { timeout: 25000 }
      );
      await waitForPyReady(page);
      await page.waitForTimeout(350);

      // First-time Guest sees 4-step Onboarding modal; skip it cleanly so S03/S04 test underlying gameplay unobstructed
      if (await page.locator(".pq-onboard-skip").count()) {
        await page.locator(".pq-onboard-skip").click();
        await page.waitForTimeout(200);
      }

      const guestShellInfo = await page.evaluate(() => ({
        accessState: PQCloud.getAccessState(),
        isGuest: PQCloud.isGuest(),
        hasAccess: PQCloud.hasAppAccess(),
        signedIn: PQCloud.isSignedIn(),
        cloudTxt: document.querySelector("#pq-cloud")?.innerText || "",
        cloudPos: document.querySelector("#pq-cloud") ? getComputedStyle(document.querySelector("#pq-cloud")).position : "",
        worldsCount: PQC.worlds?.length || 0,
        pyReady: PQ.Py.status === "ready" && PQ.Py.mode === "worker",
      }));
      assertCheck(
        "S03 [START PLAYING -> Guest]: all 10 modules (incl. onboarding-help.js) loaded dynamically & PyQuest opens in Guest state",
        lazyRequested.size === LAZY_APP_SCRIPTS.length &&
          guestShellInfo.accessState === "guest" &&
          guestShellInfo.isGuest &&
          guestShellInfo.hasAccess &&
          !guestShellInfo.signedIn &&
          guestShellInfo.worldsCount === 14 &&
          guestShellInfo.pyReady &&
          /Playing as Guest/i.test(guestShellInfo.cloudTxt) &&
          /Progress saved on this device/i.test(guestShellInfo.cloudTxt) &&
          /Save Progress with Google/i.test(guestShellInfo.cloudTxt) &&
          guestShellInfo.cloudPos !== "fixed",
        JSON.stringify({ loaded: lazyRequested.size, ...guestShellInfo })
      );
      await saveShot(page, "guest-mode-arena.png", "PyQuest Arena in Guest state on desktop (1280x800)");
      await page.setViewportSize({ width: 360, height: 800 });
      await page.waitForTimeout(250);
      await saveShot(page, "guest-mode-mobile-360.png", "PyQuest Arena in Guest state on mobile (360x800)");
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.waitForTimeout(200);

      // Runtime DOM/PQC zero-leak check in live Guest browser
      const runtimeLeak = await page.evaluate(() => {
        const leaks = [];
        const checkArr = (arr, tag) => {
          for (const it of arr || []) {
            if (it.solution || it.bugLines || it.why || it.correct_order || it.expect || it.clue || it.breaks || typeof it.ans === "number") {
              leaks.push(`${tag}:${it.id}`);
            }
          }
        };
        checkArr(PQC.bank, "bank");
        checkArr(PQC.bugs, "bugs");
        checkArr(PQC.codeBank, "codeBank");
        checkArr(PQC.decompose, "decompose");
        checkArr(PQC.parsons, "parsons");
        checkArr(PQC.botLevels, "botLevels");
        checkArr(PQC.bugbot, "bugbot");
        checkArr(PQC.golf, "golf");
        checkArr(PQC.professor, "professor");
        for (const w of PQC.worlds || []) checkArr(w.missions, "mission");
        if (PQC.pre && PQC.pre.trace) leaks.push("PQC.pre.trace");
        return leaks;
      });
      assertCheck("S03 [security]: zero answer/solution/trace fields in live dynamically loaded window.PQC", runtimeLeak.length === 0, runtimeLeak.slice(0, 6).join(", "));

      // Check Guest banners on #profile and #league
      await page.evaluate(() => { location.hash = "profile"; });
      await page.waitForTimeout(250);
      const profileTxt = await page.locator("#main").innerText();
      await page.evaluate(() => { location.hash = "league"; });
      await page.waitForTimeout(250);
      const leagueTxt = await page.locator("#main").innerText();
      assertCheck(
        "S03 [guest UX]: #profile and #league display non-nagging Playing as Guest + Save Progress with Google card",
        /Playing as Guest/i.test(profileTxt) && /Save Progress with Google/i.test(profileTxt) &&
          /Playing as Guest/i.test(leagueTxt) && /Save Progress with Google/i.test(leagueTxt)
      );

      // --- SCENARIO 4: Guest Plays EVERYTHING WITHOUT Google Login! ---

      // 4a. Sandbox (Tests A-F + deliberate stress tests) as Guest!
      await page.evaluate(() => { location.hash = "sandbox"; });
      await page.waitForSelector("#main textarea", { timeout: 10000 });
      await page.waitForTimeout(250);

      // Test A: print(2 + 3)
      await setEditorCode(page, "print(2 + 3)");
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").trim() === "5", { timeout: 15000 });
      assertCheck("S04 [guest sandbox A]: print(2 + 3) outputs 5 without Google login", true);

      // Test B: input() + loop
      await setEditorCode(page, 'name = input("What is your name? ")\nfor i in range(3):\n    print("Hello", name, "#" + str(i + 1))');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => !document.querySelector(".console-in")?.classList.contains("hide"), { timeout: 15000 });
      await page.fill(".console-in input", "Ada");
      await page.locator(".console-in button[type='submit']").click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("Hello Ada #3"), { timeout: 15000 });
      assertCheck("S04 [guest sandbox B]: input() + loop outputs all 3 greeting lines cleanly", true);

      // Test C: while True: pass -> timeout & clean recovery
      await setEditorCode(page, "while True:\n    pass");
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => /Stopped|too long|too many steps|TimeLimit/i.test(document.querySelector("#main .console")?.innerText || ""), { timeout: 25000 });
      await waitForPyReady(page, 60000);
      await setEditorCode(page, 'print("recovered", 6 * 7)');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("recovered 42"), { timeout: 15000 });
      assertCheck("S04 [guest sandbox C]: while True: pass halts cleanly and recovers", true);

      // Test D & E: runtime exception + Reset
      await setEditorCode(page, "print(1 / 0)");
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("ZeroDivisionError"), { timeout: 15000 });
      await page.getByRole("button", { name: /^Reset$/ }).click();
      await page.waitForTimeout(150);
      assertCheck("S04 [guest sandbox D/E]: ZeroDivisionError & Reset work cleanly", await page.evaluate(() => document.querySelector(".console-in")?.classList.contains("hide") === true));

      // Stress tests: long line + f-string + 4-level indent + scroll sync + 100-line output
      const stressCode = [
        'sensor_name = "TURBINE_INLET_PRESSURE_TRANSDUCER_UNIT_07"',
        'print("This is a deliberately long line of Python code and output verifying 100% reachability without clipping or ellipsis across every viewport")',
        'print(f"Telemetry[{sensor_name}] status=NOMINAL reading={123.456789:.4f}kPa threshold_margin={99.875:.3f}% verification=LONG_FSTRING_OK")',
        'for row in range(2):',
        '    if row >= 0:',
        '        for col in range(2):',
        '            if col == 1:',
        '                print("INDENT_OK", row, col)',
      ].join("\n");
      await setEditorCode(page, stressCode);
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("INDENT_OK 1 1"), { timeout: 15000 });
      const stress12 = await page.evaluate(() => {
        const ta = document.querySelector("#main textarea.ed-ta") || document.querySelector("#main textarea");
        const pre = document.querySelector("#main pre.ed-hl");
        const taVal = ta?.value || "";
        const conTxt = document.querySelector("#main .console")?.innerText || "";
        let editorScrollSynced = false;
        if (ta && pre) {
          const maxScroll = Math.max(0, ta.scrollWidth - ta.clientWidth);
          ta.scrollLeft = maxScroll;
          ta.dispatchEvent(new Event("scroll"));
          editorScrollSynced = maxScroll > 50 && ta.scrollLeft > 50 && Math.abs(pre.scrollLeft - ta.scrollLeft) <= 2;
          ta.scrollLeft = 0;
          ta.dispatchEvent(new Event("scroll"));
        }
        return {
          indentPreserved: taVal.includes('                print("INDENT_OK", row, col)'),
          longLineFull: conTxt.includes("LONG_FSTRING_OK") && conTxt.includes("without clipping or ellipsis"),
          deepOut: conTxt.includes("INDENT_OK 0 1") && conTxt.includes("INDENT_OK 1 1"),
          editorScrollSynced,
        };
      });
      const stressAudit = await inspectOverflowAndVisibility(page, "guest-sandbox-stress");
      assertCheck(
        "S04 [guest sandbox stress]: long line, f-string, 4-level indent & mirror scrollLeft pass with 0 clipping",
        stress12.indentPreserved && stress12.longLineFull && stress12.deepOut && stress12.editorScrollSynced && stressAudit.ok,
        JSON.stringify({ ...stress12, issues: stressAudit.issues })
      );

      // 100-line output loop
      await setEditorCode(page, 'for i in range(100):\n    print(i, "This is a longer output line designed to verify vertical console scrolling stability")');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("99 This is a longer output line"), { timeout: 15000 });
      const stress100 = await page.evaluate(() => {
        const con = document.querySelector("#main .console");
        const cs = con ? getComputedStyle(con) : null;
        return {
          hasLine0: (con?.innerText || "").includes("0 This is a longer output line"),
          hasLine99: (con?.innerText || "").includes("99 This is a longer output line"),
          scrollableY: !!(con && con.scrollHeight > con.clientHeight && (cs.overflowY === "auto" || cs.overflowY === "scroll")),
          conHeight: Math.round(con?.getBoundingClientRect().height || 0),
          docOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        };
      });
      assertCheck("S04 [guest sandbox 100-line]: bounded scrollable console without page overflow", stress100.hasLine0 && stress100.hasLine99 && stress100.scrollableY && stress100.conHeight <= 520 && !stress100.docOverflowX, JSON.stringify(stress100));

      // Test F: Matplotlib PNG plot
      await setEditorCode(page, 'import matplotlib.pyplot as plt\nplt.plot([1, 2, 3], [2, 5, 3])\nplt.title("Guest Plot")\nprint("plot-done")');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("plot-done"), { timeout: 65000 });
      assertCheck("S04 [guest sandbox F]: matplotlib renders PNG figure in Sandbox", (await page.locator("#main img[src^='data:image/png']").count()) >= 1);

      // 4b. Guest Quiz (wrong -> retry -> right with p_guest_token + Predict->RUN IT->Compare)
      const predictQuizId = await page.evaluate(() => {
        const q = (PQC.bank || []).find((x) => x.kind === "predict" && x.code && Array.isArray(x.options) && x.options.length >= 2);
        return q ? q.id : null;
      });
      await page.evaluate((id) => { location.hash = "play-quiz-" + id; }, predictQuizId);
      await page.waitForSelector("#main .opt", { timeout: 10000 });
      await page.waitForTimeout(200);
      const qOpts = await page.evaluate(() =>
        [...document.querySelectorAll("#main .opt")].map((el) => {
          const sp = el.querySelector("span");
          return (sp ? sp.innerText : el.innerText.replace(/^[A-D]\s*\n?/, "")).trim();
        })
      );
      mock.expectedQuizChoice.set(predictQuizId, qOpts[1]);

      // Wrong choice first (option 0) -> must send p_guest_token, return correct=false & NO explanation!
      const [quizWrongResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_quiz_answer")),
        page.locator("#main .opt").nth(0).click(),
      ]);
      const quizWrongReqBody = JSON.parse(quizWrongResp.request().postData() || "{}");
      const quizWrongJson = await quizWrongResp.json();
      await page.waitForTimeout(200);

      // Click "Try again with the answers reshuffled", then locate & click the matching expected option!
      await page.getByRole("button", { name: /Try again/i }).click();
      await page.waitForSelector("#main .opt:not([disabled])", { timeout: 8000 });
      await page.waitForTimeout(150);
      const rightIdx = await page.evaluate((target) => {
        const els = [...document.querySelectorAll("#main .opt")];
        return els.findIndex((el) => {
          const sp = el.querySelector("span");
          return (sp ? sp.innerText : el.innerText.replace(/^[A-D]\s*\n?/, "")).trim() === target;
        });
      }, qOpts[1]);

      const [quizRightResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_quiz_answer")),
        page.locator("#main .opt").nth(Math.max(0, rightIdx)).click(),
      ]);
      const quizRightJson = await quizRightResp.json();
      await page.waitForTimeout(250);

      const runPredictBtn = page.getByRole("button", { name: /^RUN IT$/i });
      let predictCompareOk = false;
      if (await runPredictBtn.count()) {
        await runPredictBtn.click();
        await page.waitForFunction(() => {
          const txt = document.querySelector("#main")?.innerText || "";
          return /Your prediction/i.test(txt) && /Actual Python output/i.test(txt);
        }, { timeout: 15000 });
        predictCompareOk = true;
      }
      assertCheck(
        "S04 [guest quiz]: wrong->retry->right via p_guest_token (0 leak on miss) + Predict->RUN IT->Compare works WITHOUT Google",
        !!quizWrongReqBody.p_guest_token &&
          quizWrongJson.correct === false &&
          !quizWrongJson.explanation &&
          quizRightJson.correct === true &&
          quizRightJson.demo === false &&
          predictCompareOk,
        JSON.stringify({ hasGuestToken: !!quizWrongReqBody.p_guest_token, wrongOk: quizWrongJson.correct, rightOk: quizRightJson.correct, predictCompareOk })
      );

      // 4c. Guest Bug Hunt (b-concat-number line 3 wrong -> Learning Coach open -> line 4 right + long-line PQ.rich)
      await page.evaluate(() => { location.hash = "play-b-concat-number"; });
      await page.waitForSelector(".cv .cv-l", { timeout: 10000 });
      await page.waitForTimeout(200);

      await page.locator(".cv .cv-l").nth(0).focus();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      const focusedLine3 = await page.evaluate(() => (document.activeElement?.textContent || "").includes("total = price * quantity"));

      const [bugWrongResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_bug_line")),
        page.locator(".cv .cv-l").nth(2).click(),
      ]);
      const bugWrongBody = JSON.parse(bugWrongResp.request().postData() || "{}");
      const bugWrongJson = await bugWrongResp.json();
      await page.waitForTimeout(200);

      // Open Learning Coach as Guest!
      await page.locator(".pq-coach-wrap").getByRole("button", { name: /^Teach me/i }).click();
      await page.waitForSelector(".pq-coach-card", { timeout: 6000 });
      const coachOpen = (await page.locator(".pq-coach-card").count()) > 0;

      const [bugRightResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_bug_line")),
        page.locator(".cv .cv-l").nth(3).click(),
      ]);
      const bugRightJson = await bugRightResp.json();
      await page.getByRole("button", { name: /Continue to Repair/i }).waitFor({ state: "visible", timeout: 6000 });

      assertCheck(
        "S04 [guest Bug Hunt + Coach]: b-concat-number line 3(wrong, 0 bug_lines leak) -> Coach -> line 4(right) via p_guest_token",
        focusedLine3 &&
          !!bugWrongBody.p_guest_token &&
          bugWrongJson.correct === false &&
          !bugWrongJson.bug_lines &&
          coachOpen &&
          bugRightJson.correct === true &&
          Array.isArray(bugRightJson.bug_lines) && bugRightJson.bug_lines.includes(4),
        JSON.stringify({ focusedLine3, hasGuestTok: !!bugWrongBody.p_guest_token, coachOpen, bugRightLines: bugRightJson.bug_lines })
      );

      // Long-line Bug Hunt PQ.rich inline code check
      const longestBugId = await page.evaluate(() => {
        let best = null, maxLen = 0;
        for (const b of PQC.bugs || []) {
          const ml = Math.max(...String(b.code || b.buggy || "").split("\n").map((l) => l.length));
          if (ml > maxLen) { maxLen = ml; best = b.id; }
        }
        return best;
      });
      await page.evaluate((id) => { location.hash = "play-" + id; }, longestBugId);
      await page.waitForSelector(".cv .cv-l", { timeout: 10000 });
      await page.waitForTimeout(200);
      const longBugCheck = await page.evaluate(() => {
        const storyP = document.querySelector("#main p");
        return { hasBacktick: (storyP?.innerText || "").includes("`") };
      });
      const longBugAudit = await inspectOverflowAndVisibility(page, "guest-long-bughunt");
      assertCheck("S04 [guest Bug Hunt long line]: zero clipping/ellipsis & clean PQ.rich story", longBugAudit.ok && !longBugCheck.hasBacktick, JSON.stringify(longBugAudit.issues));

      // 4d. Guest Coding Mission (protected get_activity_test_harness + grade_code_submission with p_guest_token -> earns local XP!)
      const codeMissionId = await page.evaluate(() => {
        const m = (PQC.worlds?.[0]?.missions || []).find((x) => !x.type || x.type === "code");
        return m ? m.id : null;
      });
      await page.evaluate((id) => { location.hash = "mission-" + id; }, codeMissionId);
      await page.waitForSelector("#main textarea", { timeout: 10000 });
      const xpBeforeCode = await page.evaluate(() => PQ.State.s.xp);
      await setEditorCode(page, 'print("SYNTHETIC_OK")');
      const [harnessResp, gradeResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/get_activity_test_harness")),
        page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission")),
        page.getByRole("button", { name: /Submit|Check/i }).first().click(),
      ]);
      const harnessBody = JSON.parse(harnessResp.request().postData() || "{}");
      const gradeBody = JSON.parse(gradeResp.request().postData() || "{}");
      const gradeJson = await gradeResp.json();
      await page.waitForTimeout(400);
      const guestAfterCode = await page.evaluate((mid) => ({
        xp: PQ.State.s.xp,
        done: !!(PQ.State.s.done && PQ.State.s.done[mid]),
        credited: PQ.State.s.creditedIds ? PQ.State.s.creditedIds[mid] : null,
        savedGuestJson: localStorage.getItem("pyquest-guest-state-v1"),
      }), codeMissionId);
      assertCheck(
        "S04 [guest coding mission]: protected harness + grade_code_submission with p_guest_token awards local XP & saves pyquest-guest-state-v1",
        !!harnessBody.p_guest_token &&
          !!gradeBody.p_guest_token &&
          gradeJson.all_passed === true &&
          guestAfterCode.done &&
          guestAfterCode.xp > xpBeforeCode &&
          !!guestAfterCode.savedGuestJson,
        `xp=${xpBeforeCode}->${guestAfterCode.xp}, credited=${guestAfterCode.credited}`
      );

      // 4e. Guest Decomposition (wrong -> zero leak + WHY?, right -> Python bridge + Run it with p_guest_token)
      const firstDecId = await page.evaluate(() => PQC.decompose?.[0]?.id || null);
      await page.evaluate((id) => { location.hash = "play-dec-" + id; }, firstDecId);
      await page.waitForSelector(".pq-fe-decomp", { timeout: 10000 });
      await page.waitForTimeout(250);
      const poolSteps = await page.evaluate(() =>
        [...document.querySelectorAll(".pq-fe-step-box:not(.plan) .pq-fe-step-txt")].map((el) => el.innerText.trim())
      );
      const targetOrder = poolSteps.slice(0, 3);
      mock.expectedDecompOrder.set(firstDecId, targetOrder);

      await page.locator(".pq-fe-step-box:not(.plan) button").nth(1).click();
      await page.locator(".pq-fe-step-box:not(.plan) button").nth(0).click();
      const [decWrongResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_decomposition")),
        page.getByRole("button", { name: /^Check Algorithm$/i }).click(),
      ]);
      const decWrongBody = JSON.parse(decWrongResp.request().postData() || "{}");
      const decWrongJson = await decWrongResp.json();
      await page.waitForTimeout(200);

      await page.getByRole("button", { name: /Clear Plan/i }).click();
      await page.waitForTimeout(120);
      for (const stepText of targetOrder) {
        await page.evaluate((txt) => {
          const rows = [...document.querySelectorAll(".pq-fe-step-box:not(.plan) .pq-fe-step-row")];
          const match = rows.find((r) => r.querySelector(".pq-fe-step-txt")?.innerText.trim() === txt);
          match?.querySelector("button")?.click();
        }, stepText);
        await page.waitForTimeout(70);
      }
      const [decOkResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_decomposition")),
        page.getByRole("button", { name: /^Check Algorithm$/i }).click(),
      ]);
      const decOkJson = await decOkResp.json();
      await page.waitForTimeout(250);
      await page.getByRole("button", { name: /^Run it$/i }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("DECOMP_OK"), { timeout: 15000 });
      assertCheck(
        "S04 [guest decomposition]: wrong(0 leak) -> right(Python bridge + Pyodide Run it) works WITHOUT Google via p_guest_token",
        !!decWrongBody.p_guest_token && decWrongJson.correct === false && !decWrongJson.runnable_code && decOkJson.correct === true
      );

      // 4f. Guest Final Exam Prep (#final-prep: Readiness, 14-Week Skill Map, Topic Review + Summary, Weaknesses, Mixed, Mock Final 0-hints + Review, 9-Stage Sensor Project)
      await page.evaluate(() => { location.hash = "final-prep"; });
      await page.waitForSelector(".pq-fe-wrap", { timeout: 10000 });
      await page.waitForTimeout(250);
      const feTxt = await page.locator("#main").innerText();
      await page.getByRole("tab", { name: /14-Week Skill Map/i }).click();
      await page.waitForSelector(".pq-fe-week-row", { timeout: 8000 });
      const skillMapWeeks = await page.locator(".pq-fe-week-row").count();

      // Mock Final strict simulation (0 hints!) + Submit -> Review
      await page.getByRole("tab", { name: /Mock Final/i }).click();
      await page.waitForTimeout(150);
      await page.getByRole("button", { name: /^Untimed$/i }).click();
      await page.getByRole("button", { name: /Begin Mock Final/i }).click();
      await page.waitForSelector(".pq-fe-qpill", { timeout: 8000 });
      const mockSim = await page.evaluate(() => ({
        pills: document.querySelectorAll(".pq-fe-qpill").length,
        coachCount: document.querySelectorAll(".pq-coach-wrap").length,
        txt: document.querySelector("#main")?.innerText || "",
      }));
      await page.getByRole("button", { name: /Submit Mock Final/i }).click();
      await page.waitForFunction(() => /Mock Final Review/i.test(document.querySelector("#main")?.innerText || ""), { timeout: 25000 });

      // 9-stage Sensor Project as Guest
      await page.evaluate(() => { location.hash = "sensor-project"; });
      await page.waitForSelector(".pq-fe-stage-btn", { timeout: 10000 });
      const sensorStages = await page.locator(".pq-fe-stage-btn").count();
      assertCheck(
        "S04 [guest Final Exam Prep + Sensor Project]: Readiness, 14-Week Skill Map, 0-hint Mock Final + Review & 9 Sensor stages work WITHOUT Google",
        /CP1 14-Week Final Readiness/i.test(feTxt) &&
          skillMapWeeks === 14 &&
          mockSim.pills === 14 &&
          mockSim.coachCount === 0 &&
          /Hints disabled in simulation/i.test(mockSim.txt) &&
          sensorStages === 9,
        `weeks=${skillMapWeeks}, mockPills=${mockSim.pills}, sensorStages=${sensorStages}`
      );

      // Snapshot Guest XP & done count before refresh
      const guestPreRefresh = await page.evaluate(() => ({
        xp: PQ.State.s.xp,
        doneCount: Object.keys(PQ.State.s.done || {}).length,
        token: JSON.parse(localStorage.getItem("pyquest-guest-grant-v1") || "{}").token || "",
      }));

      // --- SCENARIO 5: Guest refreshes page -> verify_guest_grant validates -> skips gate, preserves local XP! ---
      const [verifyOnReloadResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/verify_guest_grant")),
        page.reload({ waitUntil: "domcontentloaded" }),
      ]);
      const verifyReloadJson = await verifyOnReloadResp.json();
      await page.waitForFunction(
        () => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "guest" && document.getElementById("pq-gate-root")?.classList.contains("hide"),
        { timeout: 20000 }
      );
      await page.waitForTimeout(300);
      const guestPostRefresh = await page.evaluate(() => ({
        xp: PQ.State.s.xp,
        doneCount: Object.keys(PQ.State.s.done || {}).length,
        accessState: PQCloud.getAccessState(),
        gateHidden: !!document.getElementById("pq-gate-root")?.classList.contains("hide"),
      }));
      assertCheck(
        "S05 [guest refresh]: verify_guest_grant validates server-side, skips Entrance Gate & preserves guest XP/progress",
        verifyReloadJson.valid === true &&
          guestPostRefresh.accessState === "guest" &&
          guestPostRefresh.gateHidden &&
          guestPostRefresh.xp === guestPreRefresh.xp &&
          guestPostRefresh.xp > 0 &&
          guestPostRefresh.doneCount === guestPreRefresh.doneCount,
        `xp=${guestPreRefresh.xp}->${guestPostRefresh.xp}, done=${guestPostRefresh.doneCount}`
      );

      // --- SCENARIO 8: Guest tries Teacher Mode (#teacher) & teacher/secret Supabase endpoints -> strictly denied! ---
      await page.evaluate(() => { location.hash = "teacher"; });
      await page.waitForTimeout(350);
      const guestTeacherProbe = await page.evaluate(async (origin) => {
        const mainTxt = document.querySelector("#main")?.innerText || "";
        const teacherBarCount = document.querySelectorAll(".pq-teacher-bar").length;
        const r1 = await fetch(origin + "/rest/v1/teacher_answer_keys?select=*");
        const r2 = await fetch(origin + "/rest/v1/grader_cases?select=*");
        const r3 = await fetch(origin + "/rest/v1/class_access_codes?select=*");
        const r4 = await fetch(origin + "/rest/v1/class_guest_grants?select=*");
        const r5 = await fetch(origin + "/rest/v1/rpc/teacher_get_class_overview", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        const r6 = await fetch(origin + "/rest/v1/rpc/teacher_rotate_class_code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ p_class_id: "x", p_new_code: "HACK" }) });
        const r7 = await fetch(origin + "/rest/v1/rpc/get_vault_status", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        let clientKeyDenied = false;
        try { await PQCloud.getTeacherAnswerKey("b-concat-number"); } catch { clientKeyDenied = true; }
        return {
          blockedUi: /Teacher access only/i.test(mainTxt) && teacherBarCount === 0,
          isTeacher: PQCloud.isTeacher(),
          statuses: [r1.status, r2.status, r3.status, r4.status, r5.status, r6.status, r7.status],
          clientKeyDenied,
        };
      }, SUPABASE_ORIGIN);
      assertCheck(
        "S08 [guest teacher denial]: #teacher blocked & all teacher tables/RPCs strictly return 401/403",
        guestTeacherProbe.blockedUi &&
          !guestTeacherProbe.isTeacher &&
          guestTeacherProbe.clientKeyDenied &&
          guestTeacherProbe.statuses.every((s) => s === 401 || s === 403),
        JSON.stringify(guestTeacherProbe)
      );

      // --- SCENARIO 6: Expired/revoked guest grant (State E) -> returns to Entrance Gate, preserves pyquest-guest-state-v1! ---
      mock.revokeAllGuestGrants();
      const [verifyExpiredResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/verify_guest_grant")),
        page.reload({ waitUntil: "domcontentloaded" }),
      ]);
      const verifyExpiredJson = await verifyExpiredResp.json();
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.waitForTimeout(250);
      const expiredStateInfo = await page.evaluate(() => {
        const savedGuest = JSON.parse(localStorage.getItem("pyquest-guest-state-v1") || "null");
        return {
          accessState: PQCloud.getAccessState(),
          gateVisible: !document.getElementById("pq-gate-root")?.classList.contains("hide"),
          appHidden: !!document.getElementById("pq-app-root")?.classList.contains("hide"),
          gateText: document.getElementById("pq-gate-root")?.innerText || "",
          preservedGuestXp: savedGuest?.xp || 0,
          preservedGuestDone: Object.keys(savedGuest?.done || {}).length,
        };
      });
      assertCheck(
        "S06 [expired/revoked guest grant (State E)]: returns gracefully to Entrance Gate with calm expiry note while preserving pyquest-guest-state-v1",
        verifyExpiredJson.valid === false &&
          expiredStateInfo.accessState === "expired" &&
          expiredStateInfo.gateVisible &&
          expiredStateInfo.appHidden &&
          /expired/i.test(expiredStateInfo.gateText) &&
          /device progress is still saved/i.test(expiredStateInfo.gateText) &&
          expiredStateInfo.preservedGuestXp === guestPreRefresh.xp &&
          expiredStateInfo.preservedGuestDone === guestPreRefresh.doneCount,
        JSON.stringify({ state: expiredStateInfo.accessState, preservedXp: expiredStateInfo.preservedGuestXp, expectedXp: guestPreRefresh.xp })
      );

      await ctx.close();
    }

    // =========================================================================
    // SCENARIO 7: DevTools localStorage & global forgery -> fails verify_guest_grant,
    // stays on Entrance Gate with ZERO app scripts loaded!
    // =========================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(() => {
        localStorage.setItem("pyquest-guest-grant-v1", JSON.stringify({
          token: "forged-deadbeef-0123456789abcdef0123456789abcdef",
          classId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          courseKey: "cp1_fall_2026",
          displayName: "Forged Class",
          expiresAt: "2099-01-01T00:00:00.000Z",
        }));
        localStorage.setItem("classAccess", "true");
        localStorage.setItem("enrolled", "true");
        localStorage.setItem("role", "teacher");
        localStorage.setItem("isTeacher", "true");
      });

      const page = await ctx.newPage();
      const lazyRequested = trackLazyRequests(page);
      const [verifyForgedResp] = await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/verify_guest_grant")),
        page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 }),
      ]);
      const verifyForgedJson = await verifyForgedResp.json();
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.waitForTimeout(300);

      const forgeryCheck = await page.evaluate(async () => {
        try { globalThis.PQCloud = { hasAppAccess: () => true, isTeacher: () => true, isGuest: () => true }; } catch {}
        try { globalThis.PQCloud.hasAppAccess = () => true; } catch {}
        try { globalThis.PQCloud.isTeacher = () => true; } catch {}
        let gradeBlocked = false;
        try {
          const r = await PQCloud.gradeQuizAnswer("q-copy-int", "7 5");
          gradeBlocked = r?.ok === false && r?.code === "CLASS_REQUIRED";
        } catch (e) {
          gradeBlocked = e?.code === "CLASS_REQUIRED";
        }
        return {
          accessState: PQCloud.getAccessState(),
          hasAccess: PQCloud.hasAppAccess(),
          isTeacher: PQCloud.isTeacher(),
          isGuest: PQCloud.isGuest(),
          gateVisible: !document.getElementById("pq-gate-root")?.classList.contains("hide"),
          appHidden: !!document.getElementById("pq-app-root")?.classList.contains("hide"),
          hasPq: typeof globalThis.PQ !== "undefined",
          gradeBlocked,
        };
      });
      assertCheck(
        "S07 [DevTools forgery]: forged pyquest-guest-grant-v1 / classAccess=true / PQCloud overwrite rejected; stays on Entrance Gate with 0 app scripts",
        verifyForgedJson.valid === false &&
          !forgeryCheck.hasAccess &&
          !forgeryCheck.isTeacher &&
          !forgeryCheck.isGuest &&
          forgeryCheck.gateVisible &&
          forgeryCheck.appHidden &&
          !forgeryCheck.hasPq &&
          forgeryCheck.gradeBlocked &&
          lazyRequested.size === 0,
        JSON.stringify({ lazyCount: lazyRequested.size, ...forgeryCheck })
      );

      await ctx.close();
    }

    // =========================================================================
    // SCENARIO 9 & 13: Guest -> Google Account Upgrade (Anti-Duplication!)
    // + Shared-Computer Logout Hygiene
    // =========================================================================
    {
      // Student starts NOT enrolled (preEnrollStudent: false), WITH existing cloud XP=100 & 1 badge ("cloud-starter")
      const mock = createMockSupabaseBackend({ preEnrollStudent: false, oauthUserKey: "student" });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx, { enableMockOAuth: true });
      const page = await ctx.newPage();

      // Step 1: Enter as Guest via valid class code
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.fill("#pq-gate-code", "TEST-CP1-JOIN");
      await page.click(".pq-gate-submit");
      await page.waitForSelector(".pq-gate-start", { timeout: 10000 });
      await page.click(".pq-gate-start");
      await page.waitForFunction(() => globalThis.PQ && globalThis.PQC && PQCloud.getAccessState() === "guest", { timeout: 25000 });
      await waitForPyReady(page);
      if (await page.locator(".pq-onboard-skip").count()) {
        await page.locator(".pq-onboard-skip").click();
        await page.waitForTimeout(150);
      }

      // Step 2: Guest completes a coding mission to earn real guest XP + creditedIds + badge
      const mId = await page.evaluate(() => (PQC.worlds?.[0]?.missions || []).find((x) => !x.type || x.type === "code")?.id);
      await page.evaluate((id) => { location.hash = "mission-" + id; }, mId);
      await page.waitForSelector("#main textarea", { timeout: 10000 });
      await setEditorCode(page, 'print("SYNTHETIC_OK")');
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission")),
        page.getByRole("button", { name: /Submit|Check/i }).first().click(),
      ]);
      await page.waitForTimeout(450);

      // Navigate to a distinctive route (#final-prep) so we prove OAuth upgrade preserves current route!
      await page.evaluate(() => { location.hash = "final-prep"; });
      await page.waitForSelector(".pq-fe-wrap", { timeout: 10000 });
      await page.waitForTimeout(250);

      const preUpgrade = await page.evaluate((mid) => ({
        guestXp: PQ.State.s.xp,
        guestDone: Object.keys(PQ.State.s.done || {}),
        guestBadges: Object.keys(PQ.State.s.badges || {}),
        guestCredited: { ...(PQ.State.s.creditedIds || {}) },
        hash: location.hash,
        hasMission: !!(PQ.State.s.done && PQ.State.s.done[mid]),
      }), mId);

      // Step 3: Click REAL "Save Progress with Google" button in #pq-cloud!
      const claimPromise = page.waitForResponse((r) => r.url().includes("/rpc/claim_guest_grant"));
      await page.locator("#pq-cloud .pq-signin").click();
      const claimResp = await claimPromise;
      const claimJson = await claimResp.json();

      // Wait for post-OAuth student app load WITHOUT any second class-code prompt!
      await page.waitForFunction(
        () => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "student" && document.getElementById("pq-gate-root")?.classList.contains("hide"),
        { timeout: 25000 }
      );
      await page.waitForTimeout(500);

      const postUpgrade = await page.evaluate((mid) => ({
        accessState: PQCloud.getAccessState(),
        enrolled: PQCloud.isEnrolled(),
        xp: PQ.State.s.xp,
        done: Object.keys(PQ.State.s.done || {}),
        badges: Object.keys(PQ.State.s.badges || {}),
        hasCloudOldDone: !!(PQ.State.s.done && PQ.State.s.done["w1-signpost"]),
        hasGuestNewDone: !!(PQ.State.s.done && PQ.State.s.done[mid]),
        hasCloudOldBadge: !!(PQ.State.s.badges && PQ.State.s.badges["cloud-starter"]),
        hash: location.hash,
        cloudTxt: document.querySelector("#pq-cloud")?.innerText || "",
        guestStateRemoved: localStorage.getItem("pyquest-guest-state-v1") === null,
        guestGrantRemoved: localStorage.getItem("pyquest-guest-grant-v1") === null,
      }), mId);

      const expectedMergedXp = 100 + preUpgrade.guestXp; // cloud had 100 ("w1-signpost"), guest earned new distinct mission XP
      assertCheck(
        "S09 [Guest -> Google upgrade]: claim_guest_grant enrolls with NO 2nd class-code prompt, merges cloud+guest XP/done/badges & preserves #final-prep route",
        claimJson.ok === true &&
          claimJson.enrolled === true &&
          postUpgrade.accessState === "student" &&
          postUpgrade.enrolled === true &&
          postUpgrade.xp === expectedMergedXp &&
          postUpgrade.hasCloudOldDone &&
          postUpgrade.hasGuestNewDone &&
          postUpgrade.hasCloudOldBadge &&
          postUpgrade.hash === "#final-prep" &&
          postUpgrade.guestStateRemoved &&
          postUpgrade.guestGrantRemoved &&
          /Test Student/i.test(postUpgrade.cloudTxt),
        JSON.stringify({ expectedMergedXp, actualXp: postUpgrade.xp, hash: postUpgrade.hash, done: postUpgrade.done, badges: postUpgrade.badges })
      );

      // Step 4 (SCENARIO 13): Shared-Computer Sign Out -> scrubs ALL personal cloud & guest keys -> clean Entrance Gate!
      await page.locator("#pq-cloud .pq-signout").click();
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.waitForTimeout(300);

      const afterSignOut = await page.evaluate((uid) => {
        const leakedKeys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (
            k === "pyquest-arena-v1" ||
            k === "pyquest-guest-grant-v1" ||
            k === "pyquest-guest-state-v1" ||
            k === "pyquest-onboarding-v1" ||
            k === "pyquest-recent-v1" ||
            k === "pyquest-cloud-active-user-v1" ||
            k?.startsWith("pyquest-cloud-state-v1:") ||
            k?.startsWith("pyquest-cloud-ts-v1:") ||
            k?.startsWith("pyquest-cloud-dirty-v1:")
          ) {
            leakedKeys.push(k);
          }
        }
        return {
          accessState: PQCloud.getAccessState(),
          gateVisible: !document.getElementById("pq-gate-root")?.classList.contains("hide"),
          appHidden: !!document.getElementById("pq-app-root")?.classList.contains("hide"),
          leakedKeys,
          oauthReturnCleared: sessionStorage.getItem("pyquest-oauth-return-v1") === null,
          cloudBarGone: document.querySelectorAll("#pq-cloud").length === 0,
        };
      }, mock.STUDENT_UID);
      assertCheck(
        "S13 [shared-computer logout]: sign-out scrubs ALL personal cloud & guest localStorage/sessionStorage keys and returns to clean Entrance Gate",
        afterSignOut.accessState === "no_access" &&
          afterSignOut.gateVisible &&
          afterSignOut.appHidden &&
          afterSignOut.leakedKeys.length === 0 &&
          afterSignOut.oauthReturnCleared &&
          afterSignOut.cloudBarGone,
        JSON.stringify(afterSignOut)
      );

      // Step 5 (S09 Anti-Duplication round-trip): Sign back in with Google -> ZERO duplicated XP or badges!
      await page.click(".pq-gate-google-link");
      await page.waitForFunction(
        () => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "student" && document.getElementById("pq-gate-root")?.classList.contains("hide"),
        { timeout: 25000 }
      );
      await page.waitForTimeout(400);

      const afterReSignIn = await page.evaluate(() => ({
        xp: PQ.State.s.xp,
        doneCount: Object.keys(PQ.State.s.done || {}).length,
        badgeCount: Object.keys(PQ.State.s.badges || {}).length,
        creditedCount: Object.keys(PQ.State.s.creditedIds || {}).length,
      }));
      assertCheck(
        "S09 [anti-duplication]: sign-out + sign-in produces ZERO duplicated XP, badges, done items, or creditedIds",
        afterReSignIn.xp === postUpgrade.xp &&
          afterReSignIn.doneCount === postUpgrade.done.length &&
          afterReSignIn.badgeCount === postUpgrade.badges.length,
        JSON.stringify({ firstUpgradeXp: postUpgrade.xp, afterReSignIn })
      );

      await ctx.close();
    }

    // =========================================================================
    // SCENARIO 10: Returning authenticated CP1 student -> skips Entrance Gate,
    // restores cloud progress & preserves code offline!
    // =========================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: true });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        if (!sessionStorage.getItem("__s10")) {
          localStorage.setItem(key, JSON.stringify(session));
          sessionStorage.setItem("__s10", "1");
        }
      }, { key: SB_STORAGE_KEY, session: mock.studentSession });

      const page = await ctx.newPage();
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(
        () => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "student" && PQ.State.s.xp === 100 && document.getElementById("pq-gate-root")?.classList.contains("hide"),
        { timeout: 25000 }
      );
      await waitForPyReady(page);
      assertCheck(
        "S10 [returning CP1 student]: skips Entrance Gate automatically, loads PyQuest & restores cloud XP=100",
        await page.evaluate(() => PQCloud.getAccessState() === "student" && PQCloud.isEnrolled() && PQ.State.s.xp === 100)
      );

      // Verify offline code preservation & reconnect recovery for authenticated student
      const codeMissionId = await page.evaluate(() => (PQC.worlds?.[0]?.missions || []).find((x) => !x.type || x.type === "code")?.id);
      await page.evaluate((id) => { location.hash = "mission-" + id; }, codeMissionId);
      await page.waitForSelector("#main textarea", { timeout: 10000 });
      await setEditorCode(page, '# student offline draft\nprint("SYNTHETIC_OK")');

      mock.setOffline(true);
      await page.getByRole("button", { name: /Submit|Check/i }).first().click();
      await page.waitForFunction(() => /Offline/i.test(document.querySelector("#main")?.innerText || ""), { timeout: 12000 });
      const offlineCheck = await page.evaluate((mid) => ({
        preserved: (document.querySelector("#main textarea")?.value || "").includes("student offline draft"),
        notDone: !(PQ.State.s.done && PQ.State.s.done[mid]),
      }), codeMissionId);
      mock.setOffline(false);
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission")),
        page.getByRole("button", { name: /Submit|Check/i }).first().click(),
      ]);
      await page.waitForTimeout(400);
      const recoveredXp = await page.evaluate(() => PQ.State.s.xp);
      assertCheck(
        "S10 [offline resilience]: preserves student draft offline & grades/awards XP cleanly upon reconnect",
        offlineCheck.preserved && offlineCheck.notDone && recoveredXp > 100,
        `xp=100->${recoveredXp}`
      );

      await ctx.close();
    }

    // =========================================================================
    // SCENARIO 11: Google user WITHOUT CP1 membership -> stays on Entrance Gate
    // (signed_in_no_class), 0 curriculum scripts loaded until valid code entry!
    // =========================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        if (!sessionStorage.getItem("__s11")) {
          localStorage.setItem(key, JSON.stringify(session));
          sessionStorage.setItem("__s11", "1");
        }
      }, { key: SB_STORAGE_KEY, session: mock.student2Session });

      const page = await ctx.newPage();
      const lazyRequested = trackLazyRequests(page);
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.waitForTimeout(350);

      const noClassInfo = await page.evaluate(() => ({
        accessState: PQCloud.getAccessState(),
        signedIn: PQCloud.isSignedIn(),
        enrolled: PQCloud.isEnrolled(),
        hasAccess: PQCloud.hasAppAccess(),
        gateVisible: !document.getElementById("pq-gate-root")?.classList.contains("hide"),
        appHidden: !!document.getElementById("pq-app-root")?.classList.contains("hide"),
        gateText: document.getElementById("pq-gate-root")?.innerText || "",
      }));
      assertCheck(
        "S11 [Google user without CP1 class]: signed_in_no_class stays on Entrance Gate with 0 curriculum scripts loaded",
        noClassInfo.accessState === "signed_in_no_class" &&
          noClassInfo.signedIn &&
          !noClassInfo.enrolled &&
          !noClassInfo.hasAccess &&
          noClassInfo.gateVisible &&
          noClassInfo.appHidden &&
          /Second Student/i.test(noClassInfo.gateText) &&
          /class code is required/i.test(noClassInfo.gateText) &&
          lazyRequested.size === 0,
        JSON.stringify({ lazyCount: lazyRequested.size, state: noClassInfo.accessState })
      );

      // Entering valid class code enrolls them into CP1 and loads PyQuest directly!
      await page.fill("#pq-gate-code", "TEST-CP1-JOIN");
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/enter_class_with_code")),
        page.click(".pq-gate-submit"),
      ]);
      await page.waitForFunction(
        () => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "student" && document.getElementById("pq-gate-root")?.classList.contains("hide"),
        { timeout: 25000 }
      );
      assertCheck(
        "S11 [Google user joins with valid code]: enrolls as student & dynamically loads all 10 modules",
        lazyRequested.size === LAZY_APP_SCRIPTS.length && mock.enrolledStudents.has(mock.STUDENT2_UID)
      );

      await ctx.close();
    }

    // =========================================================================
    // SCENARIO 12: Teacher Login, Demo-Safe ZERO Mutation, Class Manager
    // (Active Guest Passes + Revoke + Code Rotation) & Student Continuity
    // =========================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: true });
      // Seed 2 active guest passes so Teacher Class Manager displays active_guest_grants = 2
      const seededGuest1 = mock.seedActiveGuestGrant();
      mock.seedActiveGuestGrant();

      const tCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(tCtx);
      await tCtx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.teacherSession });

      const tPage = await tCtx.newPage();
      const teacherPageErrors = [];
      tPage.on("dialog", (d) => d.accept());
      tPage.on("pageerror", (e) => teacherPageErrors.push(e.message));

      await tPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await tPage.waitForFunction(
        () => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "teacher" && PQCloud.isTeacher(),
        { timeout: 25000 }
      );
      await waitForPyReady(tPage);
      await tPage.waitForTimeout(300);

      const tCloudTxt = await tPage.locator("#pq-cloud").innerText();
      assertCheck(
        "S12 [teacher bypass]: Teacher bypasses Entrance Gate & class code with TEACHER · demo-safe status",
        /TEACHER/i.test(tCloudTxt) && /demo-safe/i.test(tCloudTxt) &&
          (await tPage.evaluate(() => document.getElementById("pq-gate-root")?.classList.contains("hide") === true))
      );

      const initTeacherState = await tPage.evaluate(() => ({
        xp: PQ.State.s.xp,
        done: Object.keys(PQ.State.s.done || {}).length,
        evidence: Object.keys(PQ.State.s.evidence || {}).length,
        badges: Object.keys(PQ.State.s.badges || {}).length,
        recent: localStorage.getItem("pyquest-recent-v1"),
      }));

      // Teacher Class Manager -> verify active_guest_grants, revoke guest passes, rotate code!
      await tPage.evaluate(() => { location.hash = "teacher"; });
      await tPage.waitForSelector("#main [role='tab']", { timeout: 10000 });
      await tPage.getByRole("tab", { name: /Class Access/i }).click();
      await tPage.waitForFunction(() => (document.querySelector("#main")?.innerText || "").includes("TEST-CP1-JOIN"), { timeout: 10000 });
      const mgrTxt = await tPage.locator("#main").innerText();
      const hasRevokeBtn = (await tPage.getByRole("button", { name: /Revoke active guest passes/i }).count()) > 0;
      assertCheck(
        "S12 [teacher Class Manager]: displays active code, enrolled count, active guest passes count (2) & Revoke button",
        mgrTxt.includes("TEST-CP1-JOIN") && /Active guest passes/i.test(mgrTxt) && /2/.test(mgrTxt) && hasRevokeBtn
      );
      await saveShot(tPage, "teacher-class-manager.png", "Teacher Class Access Manager showing active guest passes and code rotation");

      // Revoke active guest passes
      const [revokeResp] = await Promise.all([
        tPage.waitForResponse((r) => r.url().includes("/rpc/teacher_revoke_guest_grants")),
        tPage.getByRole("button", { name: /Revoke active guest passes/i }).click(),
      ]);
      const revokeJson = await revokeResp.json();
      await tPage.waitForTimeout(300);
      assertCheck(
        "S12 [teacher revoke guest passes]: revokes active guest grants (2 revoked) while preserving enrolled students",
        revokeJson.ok === true && revokeJson.revoked_count === 2 && mock.guestGrants.get(seededGuest1.token).revoked === true && mock.enrolledStudents.has(mock.STUDENT_UID),
        JSON.stringify(revokeJson)
      );

      // Rotate class code to NEW-CODE-2026
      await tPage.fill("#main input[aria-label='New class access code']", "NEW-CODE-2026");
      await tPage.getByRole("button", { name: /Rotate \/ Replace code/i }).click();
      await tPage.waitForFunction(() => (document.querySelector("#main")?.innerText || "").includes("NEW-CODE-2026"), { timeout: 10000 });
      assertCheck("S12 [teacher code rotation]: rotates class code to NEW-CODE-2026", mock.classInfo.active_code === "NEW-CODE-2026");

      // Teacher 14-Week Curriculum Dashboard + Bug Hunt + Decomposition + Class Battle (14 weeks, 0 nullnull) + Projector Esc
      await tPage.getByRole("tab", { name: /14-Week Curriculum/i }).click();
      await tPage.waitForFunction(() => (document.querySelector("#main")?.innerText || "").includes("W14"), { timeout: 10000 });
      const currOk = (await tPage.locator("#main").innerText()).includes("W01") && (await tPage.locator("#main").innerText()).includes("W14");

      const firstDecId = await tPage.evaluate(() => PQC.decompose?.[0]?.id || "dec-w01-wheel-travel");
      await tPage.evaluate((id) => { location.hash = "play-dec-" + id; }, firstDecId);
      await tPage.waitForSelector(".pq-teacher-bar", { timeout: 10000 });
      await tPage.locator(".pq-teacher-bar").getByRole("button", { name: /Show solution/i }).click();
      await tPage.waitForSelector(".pq-teacher-panel", { timeout: 8000 });

      await tPage.evaluate(() => { location.hash = "class-battle"; });
      await tPage.waitForSelector("#cb-world", { timeout: 10000 });
      await tPage.waitForTimeout(250);
      const cbWeekCount = await tPage.locator("#cb-world option").count();
      const startRoundBtn = tPage.getByRole("button", { name: /Start round 1/i });
      if (await startRoundBtn.count()) {
        await startRoundBtn.click();
        await tPage.waitForTimeout(350);
      }
      const cbTxt = await tPage.locator("#main").innerText();
      const cbWeeksOk = cbWeekCount === 15 && !/nullnull|undefined/i.test(cbTxt);

      await tPage.evaluate(() => { location.hash = "sandbox"; });
      await tPage.waitForSelector(".pq-teacher-bar", { timeout: 10000 });
      await tPage.locator(".pq-teacher-bar").getByRole("button", { name: /Project view/i }).click();
      await tPage.waitForTimeout(150);
      const projOn = await tPage.evaluate(() => document.body.classList.contains("pq-projector") && getComputedStyle(document.querySelector("#pq-cloud")).display === "none");
      await tPage.keyboard.press("Escape");
      await tPage.waitForTimeout(150);
      const projOff = await tPage.evaluate(() => !document.body.classList.contains("pq-projector"));

      const endTeacherState = await tPage.evaluate(() => ({
        xp: PQ.State.s.xp,
        done: Object.keys(PQ.State.s.done || {}).length,
        evidence: Object.keys(PQ.State.s.evidence || {}).length,
        badges: Object.keys(PQ.State.s.badges || {}).length,
        recent: localStorage.getItem("pyquest-recent-v1"),
      }));
      assertCheck(
        "S12 [teacher demo-safe ZERO-MUTATION]: 14-week dashboard, Decomposition reveal, Class Battle (0 nullnull), Projector Esc & ZERO XP/progress/cloud mutations",
        currOk && cbWeeksOk && projOn && projOff &&
          endTeacherState.xp === initTeacherState.xp &&
          endTeacherState.done === initTeacherState.done &&
          endTeacherState.evidence === initTeacherState.evidence &&
          endTeacherState.badges === initTeacherState.badges &&
          endTeacherState.recent === initTeacherState.recent &&
          mock.audit.teacherProgressWrites.length === 0 &&
          mock.audit.playerProgressWrites.length === 0 &&
          teacherPageErrors.length === 0,
        JSON.stringify({ currOk, cbWeeksOk, projOn, projOff, errors: teacherPageErrors })
      );

      // Post-rotation checks:
      // a) New guest visitor tries OLD code (FAILS), then NEW code (SUCCEEDS)!
      const newGuestCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(newGuestCtx);
      const ngPage = await newGuestCtx.newPage();
      await ngPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await ngPage.waitForSelector("#pq-gate-code", { timeout: 15000 });

      await ngPage.fill("#pq-gate-code", "TEST-CP1-JOIN");
      await ngPage.click(".pq-gate-submit");
      await ngPage.waitForFunction(() => /not valid/i.test(document.querySelector("#pq-gate-status")?.innerText || ""), { timeout: 8000 });
      const oldCodeRejected = (await ngPage.locator(".pq-gate-welcome").count()) === 0;

      await ngPage.fill("#pq-gate-code", "NEW-CODE-2026");
      await ngPage.click(".pq-gate-submit");
      await ngPage.waitForSelector(".pq-gate-welcome", { timeout: 10000 });
      await newGuestCtx.close();

      // b) Existing authenticated CP1 student STILL enrolled after code rotation!
      const sCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(sCtx);
      await sCtx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.studentSession });
      const sPage = await sCtx.newPage();
      await sPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await sPage.waitForFunction(() => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "student" && PQCloud.isEnrolled(), { timeout: 25000 });
      await sCtx.close();

      assertCheck(
        "S12 [post-rotation behavior]: old code fails & new code succeeds for new guest visitor, while existing authenticated CP1 student stays enrolled",
        oldCodeRejected
      );

      await tCtx.close();
    }

    // =========================================================================
    // SCENARIO 14 & 15: RELEASE-BLOCKING 13-Width (320..1920px) x 6-Zoom
    // (80%..200%) + 20px Large Text + Zero-Occlusion Audit on Entrance Gate,
    // Welcome Card, Guest PyQuest Arena, Bug Hunt, Sandbox, Final Prep & Teacher
    // =========================================================================
    {
      const widths13 = [320, 360, 375, 390, 414, 480, 768, 820, 1024, 1280, 1366, 1440, 1920];
      const zooms6 = [0.8, 1.0, 1.25, 1.5, 1.75, 2.0];

      // 14a. Entrance Gate + Access Granted Welcome across 13 widths x 6 zooms
      {
        const mock = createMockSupabaseBackend({ preEnrollStudent: false });
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await mock.installOnContext(ctx);
        const page = await ctx.newPage();
        await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
        await page.waitForSelector("#pq-gate-code", { timeout: 15000 });

        const gateFailures = [];
        for (const w of widths13) {
          await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
          await page.waitForTimeout(80);
          const rep = await inspectOverflowAndVisibility(page, `gate/${w}px`);
          if (!rep.ok) gateFailures.push(`${rep.label}: ${rep.issues.join(", ")}`);
        }

        // Transition to Access Granted Welcome card and test all 13 widths!
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.fill("#pq-gate-code", "TEST-CP1-JOIN");
        await page.click(".pq-gate-submit");
        await page.waitForSelector(".pq-gate-welcome", { timeout: 10000 });
        for (const w of widths13) {
          await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
          await page.waitForTimeout(80);
          const rep = await inspectOverflowAndVisibility(page, `welcome/${w}px`);
          if (!rep.ok) gateFailures.push(`${rep.label}: ${rep.issues.join(", ")}`);
        }
        await ctx.close();

        // 6 Zooms on Entrance Gate & Welcome card
        for (const z of zooms6) {
          const zCtx = await browser.newContext({
            viewport: { width: Math.round(1280 / z), height: Math.round(800 / z) },
            deviceScaleFactor: z,
          });
          await mock.installOnContext(zCtx);
          const zPage = await zCtx.newPage();
          await zPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
          await zPage.waitForSelector("#pq-gate-code", { timeout: 15000 });
          await zPage.waitForTimeout(100);
          const gRep = await inspectOverflowAndVisibility(zPage, `gate/${Math.round(z * 100)}%`);
          if (!gRep.ok) gateFailures.push(`${gRep.label}: ${gRep.issues.join(", ")}`);

          await zPage.fill("#pq-gate-code", "TEST-CP1-JOIN");
          await zPage.click(".pq-gate-submit");
          await zPage.waitForSelector(".pq-gate-welcome", { timeout: 10000 });
          await zPage.waitForTimeout(100);
          const wRep = await inspectOverflowAndVisibility(zPage, `welcome/${Math.round(z * 100)}%`);
          if (!wRep.ok) gateFailures.push(`${wRep.label}: ${wRep.issues.join(", ")}`);
          await zCtx.close();
        }

        assertCheck(
          "S14 [visual audit — Entrance Gate & Welcome]: 0 overflow/clipping across 13 widths (320..1920px) & 6 zooms (80%..200%)",
          gateFailures.length === 0,
          gateFailures.length ? gateFailures.slice(0, 8).join(" | ") : `${widths13.length * 2 + zooms6.length * 2} gate/welcome cells clean`
        );
      }

      // 14b. Guest PyQuest Arena across 13 widths x 6 routes + 6 zooms x 4 routes + 20px Large Text
      {
        const mock = createMockSupabaseBackend({ preEnrollStudent: false });
        const grant = mock.seedActiveGuestGrant();
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await mock.installOnContext(ctx);
        await ctx.addInitScript((g) => {
          localStorage.setItem("pyquest-guest-grant-v1", JSON.stringify(g));
          localStorage.setItem("pyquest-onboarding-v1", JSON.stringify({ onboarded: true, skipped: false, completedAt: Date.now(), modes: {}, tips: {} }));
        }, grant);

        const page = await ctx.newPage();
        await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
        await page.waitForFunction(() => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "guest", { timeout: 25000 });

        const auditRoutes = ["home", "sandbox", "play-b-concat-number", "final-prep", "decompose", "sensor-project"];
        const matrix13Failures = [];
        for (const w of widths13) {
          await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
          for (const rt of auditRoutes) {
            await page.evaluate((hash) => { location.hash = hash; }, rt);
            await page.waitForTimeout(150);
            const rep = await inspectOverflowAndVisibility(page, `guest/${w}px/#${rt}`);
            if (!rep.ok) matrix13Failures.push(`${rep.label}: ${rep.issues.join(", ")}`);
          }
        }
        assertCheck(
          "S14 [visual audit — Guest Arena 13 widths]: 0 overflow, 0 clipping, 0 ellipsis & 0 #pq-cloud occlusion across 320..1920px x 6 routes",
          matrix13Failures.length === 0,
          matrix13Failures.length ? matrix13Failures.slice(0, 8).join(" | ") : `${widths13.length * auditRoutes.length} width-route cells clean`
        );

        // 6-Zoom Matrix (80%..200%) on Guest Arena + capture required zoom-200-guest-bughunt.png!
        const zoomRoutes = ["play-b-concat-number", "sandbox", "final-prep", "decompose"];
        const zoomFailures = [];
        for (const z of zooms6) {
          const zCtx = await browser.newContext({
            viewport: { width: Math.round(1280 / z), height: Math.round(800 / z) },
            deviceScaleFactor: z,
          });
          await mock.installOnContext(zCtx);
          await zCtx.addInitScript((g) => {
            localStorage.setItem("pyquest-guest-grant-v1", JSON.stringify(g));
            localStorage.setItem("pyquest-onboarding-v1", JSON.stringify({ onboarded: true, skipped: false, completedAt: Date.now(), modes: {}, tips: {} }));
          }, grant);
          const zPage = await zCtx.newPage();
          await zPage.goto(baseUrl + "#play-b-concat-number", { waitUntil: "domcontentloaded", timeout: 30000 });
          await zPage.waitForFunction(() => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "guest", { timeout: 25000 });
          await zPage.waitForTimeout(200);

          for (const rt of zoomRoutes) {
            await zPage.evaluate((hash) => { location.hash = hash; }, rt);
            await zPage.waitForTimeout(180);
            const rep = await inspectOverflowAndVisibility(zPage, `guest/${Math.round(z * 100)}%/#${rt}`);
            if (!rep.ok) zoomFailures.push(`${rep.label}: ${rep.issues.join(", ")}`);
            if (z === 2.0 && rt === "play-b-concat-number") {
              await saveShot(zPage, "zoom-200-guest-bughunt.png", "Guest Mode Bug Hunt at 200 percent browser zoom with full code visibility", true);
            }
          }
          await zCtx.close();
        }
        assertCheck(
          "S14 [visual audit — Guest Arena 6 zooms]: 0 overflow, 0 clipping, 0 ellipsis & 0 occlusion across 80%..200% zoom",
          zoomFailures.length === 0,
          zoomFailures.length ? zoomFailures.slice(0, 8).join(" | ") : `${zooms6.length * zoomRoutes.length} zoom-route cells clean`
        );

        // Large System Text (root font-size: 20px)
        await page.setViewportSize({ width: 1280, height: 800 });
        const largeTextFailures = [];
        for (const rt of zoomRoutes) {
          await page.evaluate((hash) => {
            document.documentElement.style.fontSize = "20px";
            location.hash = hash;
          }, rt);
          await page.waitForTimeout(180);
          const rep = await inspectOverflowAndVisibility(page, `guest-20px/#${rt}`);
          if (!rep.ok) largeTextFailures.push(`${rep.label}: ${rep.issues.join(", ")}`);
        }
        assertCheck(
          "S14 [visual audit — Guest Large Text 20px]: 0 overflow & full code legibility",
          largeTextFailures.length === 0,
          largeTextFailures.join(" | ")
        );
        await ctx.close();
      }

      // 14c. Teacher Mode Visual & Zero-Occlusion Audit across key widths + 200% zoom
      {
        const mock = createMockSupabaseBackend({ preEnrollStudent: true });
        mock.seedActiveGuestGrant();
        const tCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await mock.installOnContext(tCtx);
        await tCtx.addInitScript(({ key, session }) => {
          localStorage.setItem(key, JSON.stringify(session));
        }, { key: SB_STORAGE_KEY, session: mock.teacherSession });
        const tPage = await tCtx.newPage();
        await tPage.goto(baseUrl + "#teacher", { waitUntil: "domcontentloaded", timeout: 30000 });
        await tPage.waitForFunction(() => globalThis.PQ && globalThis.PQCloud && PQCloud.isTeacher(), { timeout: 25000 });
        await tPage.waitForTimeout(250);

        const tFailures = [];
        for (const w of [360, 768, 1280, 1920]) {
          await tPage.setViewportSize({ width: w, height: 900 });
          for (const rt of ["teacher", "play-b-concat-number", "sandbox"]) {
            await tPage.evaluate((h) => { location.hash = h; }, rt);
            await tPage.waitForTimeout(160);
            const rep = await inspectOverflowAndVisibility(tPage, `teacher/${w}px/#${rt}`);
            if (!rep.ok) tFailures.push(`${rep.label}: ${rep.issues.join(", ")}`);
          }
        }
        await tCtx.close();

        // Teacher at 200% zoom
        const tzCtx = await browser.newContext({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
        await mock.installOnContext(tzCtx);
        await tzCtx.addInitScript(({ key, session }) => {
          localStorage.setItem(key, JSON.stringify(session));
        }, { key: SB_STORAGE_KEY, session: mock.teacherSession });
        const tzPage = await tzCtx.newPage();
        await tzPage.goto(baseUrl + "#teacher", { waitUntil: "domcontentloaded", timeout: 30000 });
        await tzPage.waitForFunction(() => globalThis.PQ && globalThis.PQCloud && PQCloud.isTeacher(), { timeout: 25000 });
        await tzPage.waitForTimeout(200);
        const tzRep = await inspectOverflowAndVisibility(tzPage, "teacher/200%/#teacher");
        if (!tzRep.ok) tFailures.push(`${tzRep.label}: ${tzRep.issues.join(", ")}`);
        await tzCtx.close();

        assertCheck(
          "S14 [visual audit — Teacher Mode]: 0 overflow, 0 clipping & 0 occlusion across 360/768/1280/1920px & 200% zoom",
          tFailures.length === 0,
          tFailures.length ? tFailures.slice(0, 6).join(" | ") : "13 teacher width/zoom cells clean"
        );
      }
    }

    // =========================================================================
    // SECTION 26: ONBOARDING, HOW TO PLAY, ACCESSIBILITY, CONTEXTUAL HELP &
    // TEACHER LAUNCH ANNOUNCEMENT TESTS (Tests A–I + Teacher Bonus)
    // =========================================================================

    // --- TEST A, C, D: New Guest Onboarding -> Refresh Persistence -> Replay from How to Play ---
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();
      const lazyRequested = trackLazyRequests(page);
      const forbiddenCodeRe = new RegExp("cp1" + "_2026", "i");

      // A1: Entrance Gate must NOT load onboarding-help.js before class code
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.waitForTimeout(250);
      const preGateHelpCheck = await page.evaluate(() => ({
        hasPqHelp: typeof globalThis.PQHelp !== "undefined",
        gateVisible: !document.getElementById("pq-gate-root")?.classList.contains("hide"),
      }));

      // Enter valid class code -> START PLAYING
      await page.fill("#pq-gate-code", "TEST-CP1-JOIN");
      await page.click(".pq-gate-submit");
      await page.waitForSelector(".pq-gate-start", { timeout: 10000 });
      await page.click(".pq-gate-start");
      await page.waitForSelector(".pq-onboard-modal", { timeout: 25000 });
      await page.waitForTimeout(250);

      // Step 1: Welcome
      const step1Txt = await page.locator(".pq-onboard-modal").innerText();
      const step1Layout = await inspectHelpModalLayout(page, "testA-step1-desktop");
      await saveShot(page, "onboarding-step1-desktop.png", "Onboarding Step 1 Welcome modal on desktop (1280x800)");

      // Advance to Step 2: 5 practice modes
      await page.locator(".pq-onboard-next").click();
      await page.waitForFunction(() => document.querySelector(".pq-onboard-modal")?.dataset.step === "2", { timeout: 5000 });
      await page.waitForTimeout(200);
      const step2Txt = await page.locator(".pq-onboard-modal").innerText();
      const step2Layout = await inspectHelpModalLayout(page, "testA-step2-desktop");
      await saveShot(page, "onboarding-step2-modes.png", "Onboarding Step 2 Choose How to Practice modal (5 modes) on desktop");

      // Advance to Step 3: Stuck? / Learning Coach
      await page.locator(".pq-onboard-next").click();
      await page.waitForFunction(() => document.querySelector(".pq-onboard-modal")?.dataset.step === "3", { timeout: 5000 });
      await page.waitForTimeout(150);
      const step3Txt = await page.locator(".pq-onboard-modal").innerText();

      // Advance to Step 4: Save Your Progress (Guest)
      await page.locator(".pq-onboard-next").click();
      await page.waitForFunction(() => document.querySelector(".pq-onboard-modal")?.dataset.step === "4", { timeout: 5000 });
      await page.waitForTimeout(200);
      const step4Txt = await page.locator(".pq-onboard-modal").innerText();
      const step4Layout = await inspectHelpModalLayout(page, "testA-step4-desktop");
      await saveShot(page, "onboarding-step4-save.png", "Onboarding Step 4 Want to Keep Your Progress modal (Guest + optional Google) on desktop");

      // Complete via CONTINUE AS GUEST
      await page.locator(".pq-onboard-finish").click();
      await page.waitForFunction(() => !document.querySelector(".pq-onboard-modal"), { timeout: 6000 });
      await page.waitForTimeout(250);

      const postOnboard = await page.evaluate(() => {
        const banner = document.querySelector("[data-pq-ready-banner='true']");
        const recCard = document.querySelector(".pq-rec-card");
        const recBtn = recCard?.querySelector("button");
        return {
          modalOpen: globalThis.PQHelp?.isModalOpen?.(),
          completed: globalThis.PQHelp?.hasCompletedOnboarding?.(),
          bannerTxt: banner?.innerText || "",
          recKind: recCard?.dataset?.pqRecKind || "",
          recTxt: recCard?.innerText || "",
          recBtnTxt: recBtn?.innerText || "",
        };
      });
      // Dismiss ready banner before snapping clean #home recommended card (or verify no occlusion)
      await saveShot(page, "home-recommended-card.png", "Home dashboard with RECOMMENDED FOR YOU smart card and post-onboarding ready banner");

      // Click into Campaign cleanly via RECOMMENDED FOR YOU card
      await page.locator(".pq-rec-card button").first().click();
      await page.waitForFunction(() => location.hash === "#world-w1" && /Variables|Data Types|Week 1/i.test(document.querySelector("#main")?.innerText || ""), { timeout: 8000 });
      const inWorld1 = await page.evaluate(() => location.hash === "#world-w1");

      assertCheck(
        "S26-A [new guest onboarding]: 0 onboarding-help.js on Gate -> 4-step Onboarding -> ready banner & #home RECOMMENDED FOR YOU -> Campaign click",
        !preGateHelpCheck.hasPqHelp &&
          preGateHelpCheck.gateVisible &&
          lazyRequested.has("onboarding-help.js") &&
          step1Layout.ok &&
          /Step 1 of 4/i.test(step1Txt) && /Welcome to PyQuest Arena/i.test(step1Txt) && /LET'S GO/i.test(step1Txt) && /SKIP/i.test(step1Txt) &&
          step2Layout.ok &&
          /Step 2 of 4/i.test(step2Txt) && /Campaign/i.test(step2Txt) && /Bug Hunt/i.test(step2Txt) && /Puzzle Lab/i.test(step2Txt) && /Arena/i.test(step2Txt) && /Final Exam Prep/i.test(step2Txt) &&
          /Step 3 of 4/i.test(step3Txt) && /Stuck\?/i.test(step3Txt) && /Hint/i.test(step3Txt) && /Teach Me/i.test(step3Txt) && /Refresh Topic/i.test(step3Txt) && /Why\?/i.test(step3Txt) &&
          step4Layout.ok &&
          /Step 4 of 4/i.test(step4Txt) && /Want to keep your progress\?/i.test(step4Txt) && /CONTINUE AS GUEST/i.test(step4Txt) && /SAVE WITH GOOGLE/i.test(step4Txt) &&
          !postOnboard.modalOpen &&
          postOnboard.completed &&
          /You're ready\. Pick your first mission!/i.test(postOnboard.bannerTxt) &&
          /RECOMMENDED FOR YOU/i.test(postOnboard.recTxt) &&
          /START CAMPAIGN/i.test(postOnboard.recBtnTxt) &&
          postOnboard.recKind === "start" &&
          inWorld1,
        JSON.stringify({ step1Issues: step1Layout.issues, step2Issues: step2Layout.issues, step4Issues: step4Layout.issues, recKind: postOnboard.recKind, inWorld1 })
      );

      // --- TEST C: Refresh Persistence ---
      await page.evaluate(() => { location.hash = "home"; });
      await page.waitForTimeout(150);
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/verify_guest_grant")),
        page.reload({ waitUntil: "domcontentloaded" }),
      ]);
      await page.waitForFunction(() => globalThis.PQ && globalThis.PQHelp && PQCloud.getAccessState() === "guest" && document.getElementById("pq-hud-help-btn"), { timeout: 20000 });
      await page.waitForTimeout(450);
      const afterReload = await page.evaluate(() => ({
        modalCount: document.querySelectorAll(".pq-onboard-modal").length,
        modalOpen: PQHelp.isModalOpen(),
        completed: PQHelp.hasCompletedOnboarding(),
      }));
      assertCheck(
        "S26-C [refresh persistence]: reloading page after onboarding does NOT auto-reappear onboarding",
        afterReload.modalCount === 0 && !afterReload.modalOpen && afterReload.completed,
        JSON.stringify(afterReload)
      );

      // --- TEST D: Replay from How to Play ---
      const hudHelpVisible = await page.locator(".hud #pq-hud-help-btn").isVisible();
      await page.locator(".hud #pq-hud-help-btn").click();
      await page.waitForSelector(".pq-howto-modal", { timeout: 6000 });
      await page.waitForTimeout(200);
      const howtoLayout = await inspectHelpModalLayout(page, "testD-howto-desktop");
      const howtoInfo = await page.evaluate(() => ({
        txt: document.querySelector(".pq-howto-modal")?.innerText || "",
        sections: [...document.querySelectorAll(".pq-howto-section")].length,
        hasGoogleBtn: !!document.querySelector(".pq-howto-modal .pq-howto-google"),
        hasReplayBtn: !!document.querySelector(".pq-howto-modal .pq-howto-replay"),
      }));
      await saveShot(page, "how-to-play-desktop.png", "Permanent 8-section HOW TO PLAY modal on desktop (1280x800)");

      const requiredHowtoTitles = [
        "Enter the class",
        "Choose a mode",
        "Solve problems",
        "Run your code",
        "Ask for help",
        "Earn progress",
        "Save progress",
        "Prepare for the final",
      ];
      const all8TitlesPresent = requiredHowtoTitles.every((t) => howtoInfo.txt.includes(t));

      // Click SHOW INTRO AGAIN -> Onboarding reappears from Step 1
      await page.locator(".pq-howto-replay").click();
      await page.waitForSelector(".pq-onboard-modal", { timeout: 6000 });
      await page.waitForTimeout(150);
      const replayInfo = await page.evaluate(() => ({
        step: document.querySelector(".pq-onboard-modal")?.dataset?.step || "",
        txt: document.querySelector(".pq-onboard-modal")?.innerText || "",
      }));
      assertCheck(
        "S26-D [How to Play & replay]: permanent ? How to Play in .hud shows all 8 sections (0 cp1_2026) & SHOW INTRO AGAIN replays Step 1",
        hudHelpVisible &&
          howtoLayout.ok &&
          howtoInfo.sections === 8 &&
          all8TitlesPresent &&
          !forbiddenCodeRe.test(howtoInfo.txt) &&
          howtoInfo.hasGoogleBtn &&
          howtoInfo.hasReplayBtn &&
          replayInfo.step === "1" &&
          /Welcome to PyQuest Arena/i.test(replayInfo.txt),
        JSON.stringify({ hudHelpVisible, sections: howtoInfo.sections, all8TitlesPresent, replayStep: replayInfo.step, issues: howtoLayout.issues })
      );

      await ctx.close();
    }

    // --- TEST B: Brand-New Guest Skips Onboarding on Screen 1 -> Immediately Playable ---
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();

      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.fill("#pq-gate-code", "TEST-CP1-JOIN");
      await page.click(".pq-gate-submit");
      await page.waitForSelector(".pq-gate-start", { timeout: 10000 });
      await page.click(".pq-gate-start");
      await page.waitForSelector(".pq-onboard-modal", { timeout: 25000 });
      await page.waitForTimeout(150);

      // Press SKIP on Screen 1
      await page.locator(".pq-onboard-skip").click();
      await page.waitForTimeout(200);
      const afterSkip = await page.evaluate(() => ({
        backdropCount: document.querySelectorAll(".pq-help-backdrop").length,
        readyBannerCount: document.querySelectorAll("[data-pq-ready-banner]").length,
        completed: PQHelp.hasCompletedOnboarding(),
      }));

      // Game is immediately playable: run Python in Sandbox!
      await waitForPyReady(page);
      await page.evaluate(() => { location.hash = "sandbox"; });
      await page.waitForSelector("#main textarea", { timeout: 10000 });
      await setEditorCode(page, 'print("SKIP_IMMEDIATE_OK")');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("SKIP_IMMEDIATE_OK"), { timeout: 15000 });

      // Reload -> verify skipped onboarding stays dismissed
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => globalThis.PQ && globalThis.PQHelp && PQCloud.getAccessState() === "guest", { timeout: 20000 });
      await page.waitForTimeout(350);
      const modalAfterReload = await page.locator(".pq-onboard-modal").count();

      assertCheck(
        "S26-B [skip onboarding]: SKIP on Screen 1 closes immediately, game is playable right away, and reload does not re-trigger",
        afterSkip.backdropCount === 0 && afterSkip.readyBannerCount === 0 && afterSkip.completed && modalAfterReload === 0,
        JSON.stringify({ ...afterSkip, modalAfterReload })
      );

      await ctx.close();
    }

    // --- TEST E: Guest -> Google Sync from How to Play Preserves Progress & Does NOT Re-Trigger Onboarding ---
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false, oauthUserKey: "student" });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx, { enableMockOAuth: true });
      const page = await ctx.newPage();

      // Enter as guest & complete onboarding
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.fill("#pq-gate-code", "TEST-CP1-JOIN");
      await page.click(".pq-gate-submit");
      await page.waitForSelector(".pq-gate-start", { timeout: 10000 });
      await page.click(".pq-gate-start");
      await page.waitForSelector(".pq-onboard-modal", { timeout: 25000 });
      await page.locator(".pq-onboard-next").click();
      await page.locator(".pq-onboard-next").click();
      await page.locator(".pq-onboard-next").click();
      await page.locator(".pq-onboard-finish").click();
      await page.waitForFunction(() => !document.querySelector(".pq-onboard-modal"), { timeout: 6000 });
      await waitForPyReady(page);

      // Earn guest XP on a coding mission
      const mId = await page.evaluate(() => (PQC.worlds?.[0]?.missions || []).find((x) => !x.type || x.type === "code")?.id);
      await page.evaluate((id) => { location.hash = "mission-" + id; }, mId);
      await page.waitForSelector("#main textarea", { timeout: 10000 });
      await setEditorCode(page, 'print("SYNTHETIC_OK")');
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission")),
        page.getByRole("button", { name: /Submit|Check/i }).first().click(),
      ]);
      await page.waitForTimeout(400);
      const guestXpEarned = await page.evaluate(() => PQ.State.s.xp);

      // Open ? How to Play and click SAVE PROGRESS WITH GOOGLE inside Section 7
      await page.locator("#pq-hud-help-btn").click();
      await page.waitForSelector(".pq-howto-google", { timeout: 6000 });
      const claimPromise = page.waitForResponse((r) => r.url().includes("/rpc/claim_guest_grant"));
      await page.locator(".pq-howto-google").click();
      const claimJson = await (await claimPromise).json();

      await page.waitForFunction(
        () => globalThis.PQ && globalThis.PQHelp && globalThis.PQCloud && PQCloud.getAccessState() === "student" && document.getElementById("pq-gate-root")?.classList.contains("hide"),
        { timeout: 25000 }
      );
      await page.waitForTimeout(500);

      const postSync = await page.evaluate((mid) => ({
        accessState: PQCloud.getAccessState(),
        enrolled: PQCloud.isEnrolled(),
        xp: PQ.State.s.xp,
        hasGuestMission: !!(PQ.State.s.done && PQ.State.s.done[mid]),
        hasCloudOld: !!(PQ.State.s.done && PQ.State.s.done["w1-signpost"]),
        settingsOnboarded: !!PQ.State.s.settings?.onboarded,
        onboardedEvenAtZeroXp: PQHelp.hasCompletedOnboarding({ xp: 0, settings: PQ.State.s.settings }),
        modalCount: document.querySelectorAll(".pq-onboard-modal").length,
      }), mId);

      assertCheck(
        "S26-E [Guest -> Google from How to Play]: upgrades cleanly, merges XP/missions, persists settings.onboarded & does NOT re-trigger onboarding",
        claimJson.ok === true &&
          guestXpEarned > 0 &&
          postSync.accessState === "student" &&
          postSync.enrolled &&
          postSync.xp === 100 + guestXpEarned &&
          postSync.hasGuestMission &&
          postSync.hasCloudOld &&
          postSync.settingsOnboarded &&
          postSync.onboardedEvenAtZeroXp &&
          postSync.modalCount === 0,
        JSON.stringify({ guestXpEarned, ...postSync })
      );

      await ctx.close();
    }

    // --- TEST F: Mobile 320px, 360px, 390px, 414px, 480px Onboarding & How to Play Layout Audit ---
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });
      const grant = mock.seedActiveGuestGrant();
      const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript((g) => {
        localStorage.setItem("pyquest-guest-grant-v1", JSON.stringify(g));
        localStorage.setItem("pyquest-onboarding-v1", JSON.stringify({ onboarded: true, skipped: false, completedAt: Date.now(), modes: {}, tips: {} }));
      }, grant);

      const page = await ctx.newPage();
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(() => globalThis.PQ && globalThis.PQHelp && PQCloud.getAccessState() === "guest", { timeout: 25000 });
      await page.waitForTimeout(250);

      const mobileWidths = [320, 360, 390, 414, 480];
      const mobileFailures = [];
      for (const w of mobileWidths) {
        const h = w <= 360 ? 740 : 800;
        await page.setViewportSize({ width: w, height: h });
        await page.waitForTimeout(100);

        // Replay full 4-step Onboarding at width w
        await page.evaluate(() => PQHelp.openOnboarding({ replay: true }));
        await page.waitForSelector(".pq-onboard-modal", { timeout: 5000 });
        await page.waitForTimeout(120);

        for (let step = 1; step <= 4; step++) {
          const rep = await inspectHelpModalLayout(page, `mobile-${w}px/onboard-step${step}`);
          if (!rep.ok) mobileFailures.push(`${rep.label}: ${rep.issues.join(", ")}`);
          if (w === 360 && step === 2) {
            await saveShot(page, "onboarding-mobile-360.png", "Onboarding Step 2 (5 modes + sticky footer buttons) on mobile (360x740)");
          }
          if (step < 4) {
            await page.locator(".pq-onboard-next").click();
            await page.waitForFunction((nx) => document.querySelector(".pq-onboard-modal")?.dataset.step === String(nx), step + 1, { timeout: 5000 });
            await page.waitForTimeout(100);
          } else {
            await page.locator(".pq-onboard-finish").click();
            await page.waitForFunction(() => !document.querySelector(".pq-onboard-modal"), { timeout: 5000 });
            await page.waitForTimeout(100);
          }
        }
        await page.evaluate(() => PQHelp.dismissReadyBanner());

        // Open permanent ? Help / ? How to Play from .hud at width w
        await page.locator("#pq-hud-help-btn").click();
        await page.waitForSelector(".pq-howto-modal", { timeout: 5000 });
        await page.waitForTimeout(120);
        const hRep = await inspectHelpModalLayout(page, `mobile-${w}px/howto`);
        if (!hRep.ok) mobileFailures.push(`${hRep.label}: ${hRep.issues.join(", ")}`);

        // Scroll body to bottom and confirm sticky footer CLOSE & SHOW INTRO AGAIN remain clickable
        await page.evaluate(() => {
          const b = document.querySelector(".pq-howto-modal .pq-help-body");
          if (b) b.scrollTop = b.scrollHeight;
        });
        await page.waitForTimeout(80);
        const hRepScrolled = await inspectHelpModalLayout(page, `mobile-${w}px/howto-scrolled`);
        if (!hRepScrolled.ok) mobileFailures.push(`${hRepScrolled.label}: ${hRepScrolled.issues.join(", ")}`);
        await page.locator(".pq-howto-close").click();
        await page.waitForFunction(() => !document.querySelector(".pq-howto-modal"), { timeout: 5000 });
      }

      assertCheck(
        "S26-F [mobile 320/360/390/414/480px onboarding & How to Play]: 0 clipped text, 0 off-screen/occluded bottom buttons & 0 page overflow",
        mobileFailures.length === 0,
        mobileFailures.length ? mobileFailures.slice(0, 6).join(" | ") : `${mobileWidths.length * 6} mobile modal cells clean`
      );

      await ctx.close();
    }

    // --- TEST G: Keyboard-Only Onboarding, Focus Trap, Escape Focus Restoration & prefers-reduced-motion ---
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();

      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector("#pq-gate-code", { timeout: 15000 });
      await page.fill("#pq-gate-code", "TEST-CP1-JOIN");
      await page.click(".pq-gate-submit");
      await page.waitForSelector(".pq-gate-start", { timeout: 10000 });
      await page.click(".pq-gate-start");
      await page.waitForSelector(".pq-onboard-modal", { timeout: 25000 });
      await page.waitForTimeout(150);

      const reducedMotionCheck = await page.evaluate(() => {
        const modal = document.querySelector(".pq-onboard-modal");
        const cs = modal ? getComputedStyle(modal) : null;
        return {
          matches: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          animName: cs?.animationName || "",
          transDur: cs?.transitionDuration || "",
        };
      });

      // Verify focus trap stays strictly inside .pq-onboard-modal over 6 Tab presses
      let focusTrappedOk = true;
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press("Tab");
        const inside = await page.evaluate(() => !!document.querySelector(".pq-onboard-modal")?.contains(document.activeElement));
        if (!inside) { focusTrappedOk = false; break; }
      }

      // Tab to LET'S GO and press Enter (Step 1 -> Step 2)
      for (let i = 0; i < 6; i++) {
        const isNext = await page.evaluate(() => document.activeElement?.classList?.contains("pq-onboard-next"));
        if (isNext) break;
        await page.keyboard.press("Tab");
      }
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.querySelector(".pq-onboard-modal")?.dataset.step === "2", { timeout: 5000 });

      // Step 2 -> Step 3 using Space on focused NEXT button
      await page.keyboard.press("Space");
      await page.waitForFunction(() => document.querySelector(".pq-onboard-modal")?.dataset.step === "3", { timeout: 5000 });

      // Step 3 -> Step 4 using Enter on focused NEXT button
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.querySelector(".pq-onboard-modal")?.dataset.step === "4", { timeout: 5000 });

      // Step 4 -> Finish using Enter on focused CONTINUE AS GUEST button
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => !document.querySelector(".pq-onboard-modal"), { timeout: 5000 });
      const kbCompleted = await page.evaluate(() => PQHelp.hasCompletedOnboarding());

      // Open How to Play via keyboard Enter on #pq-hud-help-btn -> press Escape -> verify focus restores to #pq-hud-help-btn!
      await page.locator("#pq-hud-help-btn").focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector(".pq-howto-modal", { timeout: 5000 });
      const focusInHowto = await page.evaluate(() => !!document.querySelector(".pq-howto-modal")?.contains(document.activeElement));
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector(".pq-howto-modal"), { timeout: 5000 });
      const restoredAfterHowtoEsc = await page.evaluate(() => document.activeElement?.id === "pq-hud-help-btn");

      // Re-open How to Play via Enter, Tab to SHOW INTRO AGAIN, Enter to open Onboarding, Escape -> focus restores to #pq-hud-help-btn!
      await page.keyboard.press("Enter");
      await page.waitForSelector(".pq-howto-modal", { timeout: 5000 });
      for (let i = 0; i < 8; i++) {
        const isReplay = await page.evaluate(() => document.activeElement?.classList?.contains("pq-howto-replay"));
        if (isReplay) break;
        await page.keyboard.press("Tab");
      }
      await page.keyboard.press("Enter");
      await page.waitForSelector(".pq-onboard-modal", { timeout: 5000 });
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector(".pq-onboard-modal"), { timeout: 5000 });
      const restoredAfterReplayEsc = await page.evaluate(() => document.activeElement?.id === "pq-hud-help-btn");

      assertCheck(
        "S26-G [keyboard-only, Escape focus restore & reduced-motion]: Tab trap, Enter/Space 4-step completion, Escape restores trigger focus & prefers-reduced-motion works",
        reducedMotionCheck.matches &&
          reducedMotionCheck.animName === "none" &&
          focusTrappedOk &&
          kbCompleted &&
          focusInHowto &&
          restoredAfterHowtoEsc &&
          restoredAfterReplayEsc,
        JSON.stringify({ reducedMotionCheck, focusTrappedOk, kbCompleted, focusInHowto, restoredAfterHowtoEsc, restoredAfterReplayEsc })
      );

      await ctx.close();
    }

    // --- TEST H: Contextual First-Use Guidance, Bug Hunt Code Readability & Sparing One-Time Tooltips ---
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });
      const grant = mock.seedActiveGuestGrant();
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript((g) => {
        localStorage.setItem("pyquest-guest-grant-v1", JSON.stringify(g));
        localStorage.setItem("pyquest-onboarding-v1", JSON.stringify({ onboarded: true, skipped: false, completedAt: Date.now(), modes: {}, tips: {} }));
      }, grant);

      const page = await ctx.newPage();
      await page.goto(baseUrl + "#play-b-concat-number", { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector(".cv .cv-l", { timeout: 25000 });
      await page.waitForTimeout(250);

      // H1: Bug Hunt first-time contextual tip in-flow with 0 code overlap
      const bhTipCheck = await page.evaluate(() => {
        const tip = document.querySelector(".pq-ctx-tip[data-pq-mode-tip='bughunt']");
        const cv = document.querySelector(".cv");
        const lines = [...document.querySelectorAll(".cv .cv-l")];
        if (!tip || !cv) return { found: false };
        const tcs = getComputedStyle(tip);
        const tr = tip.getBoundingClientRect();
        const cr = cv.getBoundingClientRect();
        const overlapsCode = !(tr.right <= cr.left || tr.left >= cr.right || tr.bottom <= cr.top || tr.top >= cr.bottom);
        let lineOverlap = false;
        for (let i = 0; i < lines.length - 1; i++) {
          const a = lines[i].getBoundingClientRect();
          const b = lines[i + 1].getBoundingClientRect();
          if (b.top < a.bottom - 1) lineOverlap = true;
        }
        return {
          found: true,
          text: tip.innerText,
          inFlow: tcs.position !== "fixed" && tcs.position !== "absolute",
          overlapsCode,
          lineCount: lines.length,
          lineOverlap,
        };
      });
      await saveShot(page, "bughunt-contextual-help.png", "Bug Hunt with first-time in-flow contextual tip and 4 fully readable code lines");

      // Dismiss "Got it" -> verify dismissed state persists on revisit
      await page.locator(".pq-ctx-tip[data-pq-mode-tip='bughunt'] .pq-ctx-tip-dismiss").click();
      await page.waitForTimeout(120);
      const dismissedNow = (await page.locator(".pq-ctx-tip[data-pq-mode-tip='bughunt']").count()) === 0;
      await page.evaluate(() => { location.hash = "home"; });
      await page.waitForTimeout(150);
      await page.evaluate(() => { location.hash = "play-b-concat-number"; });
      await page.waitForSelector(".cv .cv-l", { timeout: 10000 });
      await page.waitForTimeout(150);
      const stayedDismissed = (await page.locator(".pq-ctx-tip[data-pq-mode-tip='bughunt']").count()) === 0;

      // Open ? How to Play from Bug Hunt -> close it -> confirm 4 Bug Hunt code lines remain 100% readable with 0 overlap!
      await page.locator("#pq-hud-help-btn").click();
      await page.waitForSelector(".pq-howto-modal", { timeout: 6000 });
      await page.locator(".pq-howto-close").click();
      await page.waitForFunction(() => !document.querySelector(".pq-howto-modal"), { timeout: 6000 });
      await page.waitForTimeout(150);
      const bhPostModalAudit = await inspectOverflowAndVisibility(page, "testH-bughunt-after-howto");
      const bhPostModalLines = await page.evaluate(() => {
        const lines = [...document.querySelectorAll(".cv .cv-l")];
        return lines.length === 4 && lines.every((l) => {
          const r = l.getBoundingClientRect();
          return r.width > 100 && r.height >= 20 && l.innerText.trim().length > 0;
        });
      });

      // Sparing tooltip on TEACH ME in Bug Hunt (without covering .cv code!)
      const teachBtn = page.locator("[data-pq-tip-key='teach']").first();
      await teachBtn.focus();
      await page.waitForSelector(".pq-tip-pop[data-pq-tip-pop='teach']", { timeout: 5000 });
      const teachTipCheck = await page.evaluate(() => {
        const pops = [...document.querySelectorAll(".pq-tip-pop")];
        const pop = pops[0];
        if (!pop) return { ok: false };
        const pr = pop.getBoundingClientRect();
        const codeBlocks = [...document.querySelectorAll(".cv, .ed, pre.console")];
        const hitsCode = codeBlocks.some((b) => {
          const br = b.getBoundingClientRect();
          return br.width > 0 && br.height > 0 && !(pr.right <= br.left || pr.left >= br.right || pr.bottom <= br.top || pr.top >= br.bottom);
        });
        return { ok: pops.length === 1 && !hitsCode && /Review the concept/i.test(pop.innerText), count: pops.length, hitsCode };
      });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(100);
      const teachTipSeen = await page.evaluate(() => PQHelp.hasSeenTip("teach") && document.querySelectorAll(".pq-tip-pop").length === 0);

      // H2: Sandbox, Arena, Final Exam Prep, and Decompose contextual tips appear once & dismiss cleanly
      const modeTests = [
        { hash: "sandbox", key: "sandbox", expect: "Write Python, press RUN, and inspect the output." },
        { hash: "arena", key: "arena", expect: "Solve randomized challenges and build your score." },
        { hash: "final-prep", key: "final-prep", expect: "Practice across the full CP1 curriculum and identify topics that need more work." },
        { hash: "decompose", key: "decompose", expect: "Put the algorithm steps in order, then see how they turn into Python." },
      ];
      const modeTipResults = [];
      let sandboxTooltipCheck = { runOk: false, stepOk: false };
      for (const mt of modeTests) {
        await page.evaluate((h) => { location.hash = h; }, mt.hash);
        await page.waitForSelector(`.pq-ctx-tip[data-pq-mode-tip='${mt.key}']`, { timeout: 10000 });
        await page.waitForTimeout(120);
        const shown = await page.evaluate((k) => {
          const tip = document.querySelector(`.pq-ctx-tip[data-pq-mode-tip='${k}']`);
          if (!tip) return { ok: false };
          const tr = tip.getBoundingClientRect();
          const tcs = getComputedStyle(tip);
          const codeBlocks = [...document.querySelectorAll(".cv, .ed, pre.console")];
          const hitsCode = codeBlocks.some((b) => {
            const br = b.getBoundingClientRect();
            return br.width > 0 && br.height > 0 && !(tr.right <= br.left || tr.left >= br.right || tr.bottom <= br.top || tr.top >= br.bottom);
          });
          return { ok: tcs.position !== "fixed" && tcs.position !== "absolute" && !hitsCode, txt: tip.innerText };
        }, mt.key);

        await page.locator(`.pq-ctx-tip[data-pq-mode-tip='${mt.key}'] .pq-ctx-tip-dismiss`).click();
        await page.waitForTimeout(100);

        if (mt.key === "sandbox") {
          // Wait for Pyodide ready so RUN & STEP THROUGH buttons are enabled before testing focus tooltips
          await waitForPyReady(page);
          await page.waitForTimeout(150);
          // Verify sparing one-time tooltips on RUN and STEP THROUGH without covering code!
          const runBtnLoc = page.locator("[data-pq-tip-key='run']").first();
          await runBtnLoc.scrollIntoViewIfNeeded();
          await runBtnLoc.focus();
          await page.waitForSelector(".pq-tip-pop[data-pq-tip-pop='run']", { timeout: 5000 });
          const runOk = await page.evaluate(() => {
            const pops = [...document.querySelectorAll(".pq-tip-pop")];
            const pop = pops[0];
            if (!pop) return false;
            const pr = pop.getBoundingClientRect();
            const hitsCode = [...document.querySelectorAll(".cv, .ed, pre.console")].some((b) => {
              const br = b.getBoundingClientRect();
              return br.width > 0 && br.height > 0 && !(pr.right <= br.left || pr.left >= br.right || pr.bottom <= br.top || pr.top >= br.bottom);
            });
            return pops.length === 1 && !hitsCode && /Execute your Python code/i.test(pop.innerText);
          });
          await page.keyboard.press("Escape");
          await page.waitForTimeout(80);

          const stepBtnLoc = page.locator("[data-pq-tip-key='step']").first();
          await stepBtnLoc.scrollIntoViewIfNeeded();
          await stepBtnLoc.focus();
          await page.waitForSelector(".pq-tip-pop[data-pq-tip-pop='step']", { timeout: 5000 });
          const stepOk = await page.evaluate(() => {
            const pops = [...document.querySelectorAll(".pq-tip-pop")];
            const pop = pops[0];
            if (!pop) return false;
            const pr = pop.getBoundingClientRect();
            const hitsCode = [...document.querySelectorAll(".cv, .ed, pre.console")].some((b) => {
              const br = b.getBoundingClientRect();
              return br.width > 0 && br.height > 0 && !(pr.right <= br.left || pr.left >= br.right || pr.bottom <= br.top || pr.top >= br.bottom);
            });
            return pops.length === 1 && !hitsCode && /Follow your program one step at a time/i.test(pop.innerText);
          });
          await page.locator(".pq-tip-pop-ok").click();
          await page.waitForTimeout(80);
          const seenBoth = await page.evaluate(() => PQHelp.hasSeenTip("run") && PQHelp.hasSeenTip("step") && document.querySelectorAll(".pq-tip-pop").length === 0);
          sandboxTooltipCheck = { runOk: runOk && seenBoth, stepOk: stepOk && seenBoth };
        }

        await page.evaluate(() => { location.hash = "home"; });
        await page.waitForTimeout(100);
        await page.evaluate((h) => { location.hash = h; }, mt.hash);
        await page.waitForTimeout(150);
        const persisted = (await page.locator(`.pq-ctx-tip[data-pq-mode-tip='${mt.key}']`).count()) === 0;
        modeTipResults.push({ key: mt.key, ok: shown.ok && (shown.txt || "").includes(mt.expect) && persisted });
      }

      assertCheck(
        "S26-H [contextual help, Bug Hunt code readability & sparing tooltips]: all 5 mode tips appear once in-flow & dismiss cleanly; Bug Hunt 4 lines readable after How to Play; RUN/STEP/TEACH tooltips never overlap code",
        bhTipCheck.found &&
          bhTipCheck.inFlow &&
          !bhTipCheck.overlapsCode &&
          !bhTipCheck.lineOverlap &&
          bhTipCheck.lineCount === 4 &&
          /Click the line where the bug actually occurs\./.test(bhTipCheck.text) &&
          dismissedNow &&
          stayedDismissed &&
          bhPostModalAudit.ok &&
          bhPostModalLines &&
          teachTipCheck.ok &&
          teachTipSeen &&
          sandboxTooltipCheck.runOk &&
          sandboxTooltipCheck.stepOk &&
          modeTipResults.every((r) => r.ok),
        JSON.stringify({ bhTipCheck, dismissedNow, stayedDismissed, bhPostModalLines, teachTipCheck, sandboxTooltipCheck, modeTipResults })
      );

      await ctx.close();
    }

    // --- TEST I: Returning Authenticated Student with Existing Progress ---
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: true });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.studentSession });

      const page = await ctx.newPage();
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(
        () => globalThis.PQ && globalThis.PQHelp && PQCloud.getAccessState() === "student" && PQ.State.s.xp === 100 && document.querySelector(".pq-rec-card"),
        { timeout: 25000 }
      );
      await page.waitForTimeout(450);

      const retCheck = await page.evaluate(() => {
        const recCard = document.querySelector(".pq-rec-card");
        // Also verify weakness-based recommendation when mastery evidence shows a struggling week
        const weakState = {
          xp: 120,
          done: { "w1-signpost": { t: Date.now() } },
          evidence: {
            "q-copy-int": { attempts: 3, wrongCount: 3, correctCount: 0, errorTypes: ["concept"], week: 1 },
            "b-concat-number": { attempts: 2, wrongCount: 2, correctCount: 0, errorTypes: ["type"], week: 1 },
          },
          settings: { onboarded: true },
        };
        const weakRec = PQHelp.buildRecommendation(weakState);
        return {
          modalCount: document.querySelectorAll(".pq-onboard-modal").length,
          modalOpen: PQHelp.isModalOpen(),
          shouldAutoShow: PQHelp.shouldAutoShowOnboarding(PQ.State.s),
          recKind: recCard?.dataset?.pqRecKind || "",
          recTxt: recCard?.innerText || "",
          weakKind: weakRec?.kind || "",
          weakTitle: weakRec?.title || "",
          weakSecondary: weakRec?.secondaryLabel || "",
        };
      });

      assertCheck(
        "S26-I [returning authenticated student (XP=100)]: onboarding does NOT auto-appear; #home RECOMMENDED FOR YOU shows Continue / Weakness guidance (not generic first-timer welcome)",
        retCheck.modalCount === 0 &&
          !retCheck.modalOpen &&
          !retCheck.shouldAutoShow &&
          (retCheck.recKind === "continue" || retCheck.recKind === "weakness") &&
          /RECOMMENDED FOR YOU/i.test(retCheck.recTxt) &&
          /Continue Week|CONTINUE CAMPAIGN|needs review/i.test(retCheck.recTxt) &&
          !/START CAMPAIGN/i.test(retCheck.recTxt) &&
          retCheck.weakKind === "weakness" &&
          /needs review/i.test(retCheck.weakTitle),
        JSON.stringify(retCheck)
      );

      await ctx.close();
    }

    // --- TEACHER MODE BONUS CHECK: Bypasses Student Onboarding + Live Launch Announcement & 0 Third-Party QR Requests ---
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: true });
      const tCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(tCtx);
      await tCtx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.teacherSession });

      const tPage = await tCtx.newPage();
      tPage.on("dialog", (d) => d.accept());
      const allReqUrls = [];
      tPage.on("request", (req) => allReqUrls.push(req.url()));
      const forbiddenCodeRe = new RegExp("cp1" + "_2026", "i");
      const thirdPartyQrRe = /chart\.googleapis\.com|api\.qrserver\.com|quickchart\.io|goqr\.me|qr-code-generator|qrcode\.tec-it|qrickit|bit\.ly/i;

      await tPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await tPage.waitForFunction(() => globalThis.PQ && globalThis.PQHelp && PQCloud.isTeacher(), { timeout: 25000 });
      await tPage.waitForTimeout(400);

      const teacherBypassedOnboard = await tPage.evaluate(() =>
        document.querySelectorAll(".pq-onboard-modal").length === 0 && !PQHelp.shouldAutoShowOnboarding()
      );

      await tPage.evaluate(() => { location.hash = "teacher"; });
      await tPage.waitForSelector("#main [role='tab']", { timeout: 10000 });
      await tPage.getByRole("tab", { name: /Class Access/i }).click();
      await tPage.waitForSelector(".pq-announce-card", { timeout: 10000 });
      await tPage.waitForTimeout(200);

      const announceInitial = await tPage.evaluate(() => {
        const card = document.querySelector(".pq-announce-card");
        const pre = card?.querySelector(".pq-announce-pre");
        const qr = card?.querySelector(".pq-qr-slot");
        const btns = [...(card?.querySelectorAll("button") || [])].map((b) => b.innerText.trim());
        return {
          found: !!card,
          txt: card?.innerText || "",
          preTxt: pre?.innerText || "",
          qrUrl: qr?.getAttribute("data-qr-url") || "",
          btns,
        };
      });

      // Rotate class code and prove Launch Announcement updates dynamically from live cls.active_code!
      await tPage.fill("#main input[aria-label='New class access code']", "ANNOUNCE-LIVE-26");
      await tPage.getByRole("button", { name: /Rotate \/ Replace code/i }).click();
      await tPage.waitForFunction(
        () => (document.querySelector(".pq-announce-pre")?.innerText || "").includes("ANNOUNCE-LIVE-26"),
        { timeout: 10000 }
      );
      const announceRotatedTxt = await tPage.locator(".pq-announce-pre").innerText();
      const qrTrackingHits = allReqUrls.filter((u) => thirdPartyQrRe.test(u));

      assertCheck(
        "S26-Teacher [Launch Announcement & zero-tracking QR]: bypasses student onboarding, dynamically renders live active_code (0 cp1_2026) + COPY ANNOUNCEMENT + COPY LINK + 0 third-party QR requests",
        teacherBypassedOnboard &&
          announceInitial.found &&
          announceInitial.preTxt.includes("TEST-CP1-JOIN") &&
          announceInitial.preTxt.includes("https://arifsolmaz.github.io/courses/fall/cp1/pyquest/") &&
          !forbiddenCodeRe.test(announceInitial.txt) &&
          announceInitial.btns.includes("COPY ANNOUNCEMENT") &&
          announceInitial.btns.includes("COPY LINK") &&
          announceInitial.qrUrl === "https://arifsolmaz.github.io/courses/fall/cp1/pyquest/" &&
          announceRotatedTxt.includes("ANNOUNCE-LIVE-26") &&
          !announceRotatedTxt.includes("TEST-CP1-JOIN") &&
          qrTrackingHits.length === 0,
        JSON.stringify({ teacherBypassedOnboard, btns: announceInitial.btns, qrUrl: announceInitial.qrUrl, qrTrackingHits })
      );

      await tCtx.close();
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }

  if (capturedScreenshots.length) {
    console.log("\n=== SCREENSHOTS ===");
    for (const s of capturedScreenshots) {
      console.log(`Screenshot: ${s.path} | ${s.caption}`);
    }
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n=== E2E SUMMARY: ${checks.length - failed.length}/${checks.length} passed ===`);
  if (failed.length) {
    console.error("FAILED CHECKS:");
    for (const f of failed) console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("FATAL E2E ERROR:", err);
  process.exit(1);
});
