#!/usr/bin/env node
/**
 * PyQuest Arena — Comprehensive Step 1 + Step 2 Multi-Course Platform Playwright E2E Suite
 *
 * Exclusively owned by Step 2 QA (`tools/platform-tests/e2e-platform.mjs`).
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
 *   5. Teacher Mode:
 *      - Course Switcher (`CP1` / `CP2` / `DSA`), Create Class (default `'pin'`),
 *        Sign-in Method segmented control (`PIN` / `Google` / `Both`),
 *        Class List import, roster table rendering, `New PIN`, Print PIN slips
 *        (checks dynamic `/courses/pyquest/<course>/` URL & class code),
 *        PINs CSV & Results CSV (UTF-8 BOM + formula-injection neutralization),
 *        and Delete class list confirmation (`DELETE`, preserving multi-class students).
 *
 * Usage:
 *   node tools/platform-tests/e2e-platform.mjs [--screenshots-dir /abs/path/outside/repo]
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

const MOCK_SUPABASE_HOST = "mock-pyquest-step2.supabase.co";
const MOCK_SUPABASE_ORIGIN = `https://${MOCK_SUPABASE_HOST}`;
const MOCK_SB_STORAGE_KEY = "sb-mock-pyquest-step2-auth-token";
const MOCK_ANON_KEY = "mock_platform_anon_key_step2_qa";

const LAZY_APP_OR_PACK_MARKERS = [
  "/packs/registry.js",
  "/engine/pyquest-core.js",
  "/engine/learning-coach.js",
  "/engine/teacher-mode.js",
  "/engine/deck-mastery.js",
  "/engine/final-exam.js",
  "/engine/onboarding-help.js",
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
    teacher: "44444444-4444-4444-8444-000000000099",
  };

  const sessions = {
    multiGoogle: makeFakeSession(UIDS.multiGoogle, "deniz.multi@example.test", "Deniz Multi"),
    cp1OnlyGoogle: makeFakeSession(UIDS.cp1OnlyGoogle, "ali.cp1@example.test", "Ali Single"),
    googleToLink: makeFakeSession(UIDS.googleToLink, "zeynep.google@example.test", "Zeynep Kaya"),
    pinReturnGoogle: makeFakeSession(UIDS.pinReturnGoogle, "mert.newgoogle@example.test", "Mert Demir"),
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
  ]);

  // Active PIN/roster guest tokens: token -> { student_id, class_id, expires_at }
  const guestTokens = new Map();

  // Per-(student_id, course_id) progress store
  const progressStore = new Map();
  const rpcLog = [];
  const oauthRedirects = [];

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

        return json(200, { ok: true });
      }

      return json(404, { error: "mock route not found: " + url.pathname });
    });
  }

  return { installOnContext, sessions, rpcLog, oauthRedirects, students, classes, progressStore };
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
