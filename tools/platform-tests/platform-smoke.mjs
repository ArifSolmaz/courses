#!/usr/bin/env node
/**
 * PyQuest Arena — Step 1 Multi-Course Platform Smoke & E2E Verification Suite
 *
 * Exclusively owned by Step 1 QA (`tools/platform-tests/platform-smoke.mjs`).
 * Contains ZERO real course answers, solutions, hidden tests, or production keys.
 *
 * Verifies:
 *   1. Hard Rule Safety Check:
 *      - `git diff main -- fall/cp1/ aa/` is completely empty (0 bytes changed)
 *      - ZERO occurrences of legacy CP1 Supabase project ID (`szmiirytezrljptnoxlk`)
 *        or legacy CP1 publishable key anywhere in `pyquest/`
 *      - ZERO answer keys, solutions, hidden tests, or hardcoded class codes anywhere in `pyquest/`
 *      - `.gitignore` ignores `.private/` and `pyquest/.private/`
 *      - `node --check` passes on every `.js` file (and inline HTML scripts) under `pyquest/`
 *      - `spring/cp2/web/{CP2_Course_Dashboard.html,CP2_Syllabus.html}` link to `../../../pyquest/cp2/`
 *      - `spring/dsa-14w/web/{DSA_Course_Dashboard.html,DSA_Syllabus.html}` link to `../../../pyquest/dsa/`
 *   2. Original CP1 Security Scan (`node tools/pyquest-tests/security-scan.mjs`) passes 100% unchanged
 *   3. Real Local HTTP + Playwright Browser E2E Verification under `/courses/pyquest/`:
 *      - Minimal Entrance Gate across ALL 4 URLs (`/courses/pyquest/`, `/cp1/`, `/cp2/`, `/dsa/`):
 *        0 app/pack JS scripts loaded before access, 0 console/page errors, 0 failed local asset 404s
 *      - Auto-enter single course (1 active `cp1`, 0 review -> straight into CP1: 14 weeks, 11 modes, 584 items)
 *      - Course Home ("Your courses" + "Review"): active `cp2` + `dsa`, review `cp1` ("Open for review"),
 *        non-ranked overall summary line, "← All courses" rail link, separate localStorage keys per course
 *      - Direct course bookmarks: `/cp1/`, `/cp2/`, `/dsa/` enter directly when authorized, plain notice when unauthorized
 *      - DSA isolation: DSA-native navigation, ZERO Bug Hunt / CodeBots / Sensor Project
 *      - Teacher Mode Course Switcher: server-verified teacher sees `CP1 | CP2 | DSA` switcher in rail AND `#teacher` Hub,
 *        switches `CP1 -> CP2 -> DSA -> CP1` in-place with 0 errors and dynamic `/courses/pyquest/<id>/` launch URLs
 *
 * Usage:
 *   node tools/platform-tests/platform-smoke.mjs [--screenshots-dir /abs/path/outside/repo]
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const PYQUEST_DIR = path.join(REPO_ROOT, "pyquest");

const MOCK_SUPABASE_HOST = "mock-pyquest-platform.supabase.co";
const MOCK_SUPABASE_ORIGIN = `https://${MOCK_SUPABASE_HOST}`;
const MOCK_SB_STORAGE_KEY = "sb-mock-pyquest-platform-auth-token";
const MOCK_ANON_KEY = "mock_platform_anon_key_step1_qa";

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
  const icon = pass ? "PASS" : "FAIL";
  console.log(`[${icon}] ${name}${detail ? " — " + detail : ""}`);
}

function listFiles(dir, { skipPrivate = true } = {}) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".DS_Store") continue;
    if (skipPrivate && ent.name === ".private") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...listFiles(full, { skipPrivate }));
    else out.push(full);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Playwright Loader (matches tools/pyquest-tests/e2e-pyquest.mjs)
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
// Strict GitHub-Pages-Subpath Local HTTP Server (`/courses/` -> REPO_ROOT)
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
      hits.push({ url: urlPath, status: 404, note: "outside /courses/" });
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 outside /courses/ subpath");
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
        clearHits: () => {
          hits.length = 0;
        },
      });
    });
  });
}

// ---------------------------------------------------------------------------
// Synthetic JWT & Lightweight Multi-Course Mock Supabase Backend
// ---------------------------------------------------------------------------
function makeFakeJwt(uid, email) {
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  return [
    b64({ alg: "HS256", typ: "JWT" }),
    b64({ aud: "authenticated", role: "authenticated", sub: uid, email, iat: now, exp: now + 7200 }),
    "synthetic-platform-qa-sig",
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

function createPlatformMockSupabase() {
  const SINGLE_UID = "11111111-1111-4111-8111-111111111111";
  const MULTI_UID = "22222222-2222-4222-8222-222222222222";
  const MULTI_CLOUD_UID = "33333333-3333-4333-8333-333333333333";
  const TEACHER_UID = "44444444-4444-4444-8444-444444444444";

  const sessions = {
    single: makeFakeSession(SINGLE_UID, "single.student@example.test", "Ada Single"),
    multi: makeFakeSession(MULTI_UID, "multi.student@example.test", "Deniz Multi"),
    multiCloud: makeFakeSession(MULTI_CLOUD_UID, "multicloud.student@example.test", "Ece Cloud"),
    teacher: makeFakeSession(TEACHER_UID, "prof.ada@example.test", "Prof. Ada"),
  };

  const roles = new Map([[TEACHER_UID, "teacher"]]);

  const classCatalog = {
    cp1: {
      id: "aaaa0001-0001-4001-8001-000000000001",
      class_id: "aaaa0001-0001-4001-8001-000000000001",
      course_id: "cp1",
      course_key: "CP1",
      display_name: "CP1 — Computer Programming I",
      academic_year: "2026-27 Fall",
      enrollment_open: true,
      active: true,
      active_code: "MOCK-CP1-JOIN",
      code_expired: false,
      code_expires_at: null,
      enrolled_count: 42,
      active_guest_grants: 5,
      review_courses: [],
    },
    cp2: {
      id: "aaaa0002-0002-4002-8002-000000000002",
      class_id: "aaaa0002-0002-4002-8002-000000000002",
      course_id: "cp2",
      course_key: "CP2",
      display_name: "CP2 — Computer Programming II",
      academic_year: "2026-27 Spring",
      enrollment_open: true,
      active: true,
      active_code: "MOCK-CP2-JOIN",
      code_expired: false,
      code_expires_at: null,
      enrolled_count: 38,
      active_guest_grants: 2,
      review_courses: ["cp1"],
    },
    dsa: {
      id: "aaaa0003-0003-4003-8003-000000000003",
      class_id: "aaaa0003-0003-4003-8003-000000000003",
      course_id: "dsa",
      course_key: "DSA",
      display_name: "DSA — Data Structures and Algorithms",
      academic_year: "2026-27 Spring",
      enrollment_open: true,
      active: true,
      active_code: "MOCK-DSA-JOIN",
      code_expired: false,
      code_expires_at: null,
      enrolled_count: 35,
      active_guest_grants: 1,
      review_courses: [],
    },
  };

  const progressRows = new Map([
    [
      SINGLE_UID,
      {
        user_id: SINGLE_UID,
        state: {
          v: 1,
          name: "Ada Single",
          xp: 120,
          done: { "q-copy-int": { t: 1700000000000, tries: 1 } },
          evidence: { "q-copy-int": { week: 1, topicId: "w01_vars", solvedAt: 1700000000000 } },
          settings: { onboarded: true },
        },
        updated_at: new Date().toISOString(),
        state_version: 1,
        authoritative_xp: 120,
        authoritative_level: 3,
        league_score: 90,
        explorer_rank: "Rookie",
        explorer_tier: 1,
      },
    ],
    [
      MULTI_CLOUD_UID,
      {
        user_id: MULTI_CLOUD_UID,
        state: {
          v: 1,
          name: "Ece Cloud",
          xp: 160,
          done: { "cp2-cloud-sentinel": { t: 1700000000000, tries: 1 } },
          drafts: { "cp2-cloud-draft": "def cp2_only(): return 2" },
          settings: { onboarded: true },
        },
        updated_at: new Date().toISOString(),
        state_version: 1,
        authoritative_xp: 160,
        authoritative_level: 3,
        league_score: 110,
        explorer_rank: "Rookie",
        explorer_tier: 1,
      },
    ],
  ]);

  function resolveCaller(headers) {
    const auth = headers["authorization"] || headers["Authorization"] || "";
    const m = /^Bearer\s+(.+)$/i.exec(auth);
    if (!m) return { uid: null, isTeacher: false };
    const tok = m[1];
    const parts = tok.split(".");
    if (parts.length !== 3) return { uid: null, isTeacher: false };
    try {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
      const uid = payload.sub || null;
      return { uid, isTeacher: !!(uid && roles.get(uid) === "teacher") };
    } catch {
      return { uid: null, isTeacher: false };
    }
  }

  async function installOnContext(context, { sessionKey = null, configureBackend = true } = {}) {
    if (configureBackend) {
      await context.addInitScript(
        ({ supabaseUrl, anonKey, storageKey, sessionObj }) => {
          globalThis.PQ_PLATFORM_CONFIG = {
            supabaseUrl,
            supabasePublishableKey: anonKey,
            platformName: "PyQuest Arena",
          };
          if (sessionObj) {
            try {
              localStorage.setItem(storageKey, JSON.stringify(sessionObj));
            } catch {}
          }
        },
        {
          supabaseUrl: MOCK_SUPABASE_ORIGIN,
          anonKey: MOCK_ANON_KEY,
          storageKey: MOCK_SB_STORAGE_KEY,
          sessionObj: sessionKey ? sessions[sessionKey] : null,
        }
      );
    }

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
        try {
          body = JSON.parse(rawBody);
        } catch {
          body = rawBody;
        }
      }

      const json = (status, data) =>
        route.fulfill({
          status,
          contentType: "application/json",
          headers: { "access-control-allow-origin": "*" },
          body: JSON.stringify(data),
        });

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
        if (!caller.uid) {
          return json(401, { code: "42501", message: `anon blocked on ${tbl}` });
        }

        if (tbl === "user_roles") {
          const r = roles.get(caller.uid);
          const rows = r ? [{ role: r }] : [];
          return json(200, wantsSingle ? rows[0] || null : rows);
        }

        if (tbl === "player_progress") {
          if (method === "GET") {
            if (caller.isTeacher) {
              return json(200, [...progressRows.values()]);
            }
            const row = progressRows.get(caller.uid) || null;
            return json(200, wantsSingle ? row : row ? [row] : []);
          }
          return json(403, { code: "42501", message: "Direct writes revoked" });
        }

        if (tbl === "reward_claims") {
          return method === "GET" ? json(200, []) : json(403, { code: "42501", message: "Direct writes revoked" });
        }

        return json(200, []);
      }

      if (url.pathname.startsWith("/rest/v1/rpc/")) {
        const rpcName = url.pathname.slice("/rest/v1/rpc/".length);

        if (rpcName === "get_my_class_status") {
          if (!caller.uid) return json(401, { error: "auth required" });
          if (caller.isTeacher) {
            return json(200, {
              ok: true,
              is_teacher: true,
              enrolled: true,
              enrollment_required: false,
              classes: [classCatalog.cp1, classCatalog.cp2, classCatalog.dsa],
              review_courses: [],
            });
          }
          if (caller.uid === SINGLE_UID) {
            return json(200, {
              ok: true,
              is_teacher: false,
              enrolled: true,
              enrollment_required: false,
              classes: [classCatalog.cp1],
              review_courses: [],
            });
          }
          if (caller.uid === MULTI_UID || caller.uid === MULTI_CLOUD_UID) {
            return json(200, {
              ok: true,
              is_teacher: false,
              enrolled: true,
              enrollment_required: false,
              classes: [classCatalog.cp2, classCatalog.dsa],
              review_courses: ["cp1"],
            });
          }
          return json(200, {
            ok: true,
            is_teacher: false,
            enrolled: false,
            enrollment_required: true,
            classes: [],
            review_courses: [],
          });
        }

        if (rpcName === "save_player_progress") {
          if (!caller.uid) return json(401, { error: "auth required" });
          if (caller.isTeacher) return json(200, { ok: true, demo: true });
          const prev = progressRows.get(caller.uid);
          const nextVer = (prev ? Number(prev.state_version) || 1 : 0) + 1;
          const nextRow = {
            user_id: caller.uid,
            state: body?.p_state || {},
            updated_at: new Date().toISOString(),
            state_version: nextVer,
            authoritative_xp: prev ? prev.authoritative_xp : 0,
            authoritative_level: prev ? prev.authoritative_level : 1,
            league_score: prev ? prev.league_score : 0,
            explorer_rank: prev ? prev.explorer_rank : "Rookie",
            explorer_tier: prev ? prev.explorer_tier : 1,
          };
          progressRows.set(caller.uid, nextRow);
          return json(200, {
            ok: true,
            state_version: nextVer,
            authoritative_xp: nextRow.authoritative_xp,
            authoritative_level: nextRow.authoritative_level,
            league_score: nextRow.league_score,
            explorer_rank: nextRow.explorer_rank,
            explorer_tier: nextRow.explorer_tier,
          });
        }

        if (rpcName === "get_vault_status") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          return json(200, { ok: true, answer_keys_count: 597, grader_cases_count: 270 });
        }

        if (rpcName === "teacher_get_class_overview") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          return json(200, {
            ok: true,
            classes: [
              { ...classCatalog.cp1, progress_summary: { recent_active_7d: 29, avg_solved: 48 } },
              { ...classCatalog.cp2, progress_summary: { recent_active_7d: 18, avg_solved: 12 } },
              { ...classCatalog.dsa, progress_summary: { recent_active_7d: 14, avg_solved: 9 } },
            ],
          });
        }

        if (rpcName === "teacher_get_league_analytics") {
          if (!caller.isTeacher) return json(403, { error: "teacher required" });
          return json(200, {
            ok: true,
            summary: { student_count: 2, avg_score: 100, median_score: 100, review_count: 0 },
            students: [],
            audit_summary: { recent_rate_limits: 0, recent_flags: 0 },
          });
        }

        if (rpcName === "get_class_leaderboard") {
          return json(200, { ok: true, entries: [], my_rank: null });
        }

        if (rpcName === "enter_class_with_code") {
          const code = String(body?.p_code || "").trim();
          const match = Object.values(classCatalog).find((c) => c.active_code === code);
          if (!match) {
            return json(200, { ok: false, error: "That class code is not valid." });
          }
          const tok = crypto.randomBytes(16).toString("hex");
          return json(200, {
            ok: true,
            mode: "guest",
            guest_token: tok,
            class_id: match.class_id,
            course_id: match.course_id,
            course_key: match.course_key,
            display_name: match.display_name,
            academic_year: match.academic_year,
            review_courses: match.review_courses,
            expires_at: new Date(Date.now() + 7 * 86400 * 1000).toISOString(),
          });
        }

        if (rpcName === "verify_guest_grant") {
          return json(200, { ok: true, valid: false, reason: "missing" });
        }

        return json(200, { ok: true });
      }

      return json(404, { error: "mock route not found: " + url.pathname });
    });
  }

  return { installOnContext, sessions };
}

// ===========================================================================
// PART 1: HARD RULE SAFETY CHECK
// ===========================================================================
function runHardRuleSafetyChecks() {
  console.log("\n=== PART 1: HARD RULE SAFETY CHECKS ===");

  // 1a. git diff main -- fall/cp1/ aa/ is completely empty (0 bytes)
  const diffOut = execFileSync("git", ["-C", REPO_ROOT, "diff", "main", "--", "fall/cp1/", "aa/"], {
    encoding: "utf8",
  });
  check(
    "hard-rule: git diff main -- fall/cp1/ aa/ is 0 bytes",
    diffOut.length === 0,
    diffOut.length === 0 ? "0 bytes changed" : `${diffOut.length} bytes changed`
  );

  const statusOut = execFileSync("git", ["-C", REPO_ROOT, "status", "--porcelain", "--", "fall/cp1/", "aa/"], {
    encoding: "utf8",
  }).trim();
  check(
    "hard-rule: zero modified or untracked files under fall/cp1/ or aa/",
    statusOut === "",
    statusOut || "clean"
  );

  // 1b. Scan ALL public files under pyquest/
  const pyquestFiles = listFiles(PYQUEST_DIR, { skipPrivate: true });
  const textFiles = pyquestFiles.filter((f) => /\.(js|mjs|html|css|json|sql|md)$/i.test(f));
  check(
    "hard-rule: pyquest/ contains public platform files",
    textFiles.length >= 20,
    `${textFiles.length} files found`
  );

  // Legacy CP1 Supabase project ID & publishable key scan (constructed dynamically)
  const legacyProjId = ["szmiiry", "tezrljpt", "noxlk"].join("");
  const legacyPubPrefix = ["sb", "publishable", ""].join("_");
  const legacyClassCode = ["cp1", "2026"].join("_");
  const legacyKeyRe = new RegExp(`${legacyProjId}|${legacyPubPrefix}[A-Za-z0-9_-]{8,}`, "g");
  const legacyCodeRe = new RegExp(legacyClassCode, "gi");

  const legacyHits = [];
  const classCodeHits = [];
  for (const full of textFiles) {
    const rel = path.relative(REPO_ROOT, full);
    const src = fs.readFileSync(full, "utf8");
    if (legacyKeyRe.test(src)) legacyHits.push(rel);
    legacyKeyRe.lastIndex = 0;
    if (legacyCodeRe.test(src)) classCodeHits.push(rel);
    legacyCodeRe.lastIndex = 0;
  }
  check(
    "hard-rule: ZERO occurrences of legacy CP1 Supabase project ID or publishable key in pyquest/",
    legacyHits.length === 0,
    legacyHits.length ? `found in: ${legacyHits.join(", ")}` : `0 hits across ${textFiles.length} files`
  );
  check(
    "hard-rule: ZERO hardcoded class codes (cp1_2026) anywhere in pyquest/",
    classCodeHits.length === 0,
    classCodeHits.length ? `found in: ${classCodeHits.join(", ")}` : `0 hits across ${textFiles.length} files`
  );

  // config.js placeholder check
  const cfgPath = path.join(PYQUEST_DIR, "config.js");
  const cfgSrc = fs.existsSync(cfgPath) ? fs.readFileSync(cfgPath, "utf8") : "";
  check(
    "hard-rule: pyquest/config.js has empty placeholder supabaseUrl and supabasePublishableKey",
    /supabaseUrl\s*:\s*["']["']/.test(cfgSrc) &&
      /supabasePublishableKey\s*:\s*["']["']/.test(cfgSrc) &&
      !/https?:\/\/[a-z0-9-]+\.supabase\.co/i.test(cfgSrc),
    "clean placeholder config"
  );

  // Answer keys, solutions, hidden tests & secrets scan across pyquest/
  const forbiddenDataPatterns = [
    { label: "bugLines literal array", re: /(?:^|[{,\n]\s*)["']?bugLines["']?\s*:\s*\[/gm },
    { label: "bug_lines literal array", re: /(?:^|[{,\n]\s*)["']?bug_lines["']?\s*:\s*\[/gm },
    { label: "correct_option literal value", re: /(?:^|[{,\n]\s*)["']?correct_option["']?\s*:\s*["'`]/gm },
    { label: "solution template literal", re: /(?:^|[{,\n]\s*)["']?solution["']?\s*:\s*py`/gm },
    { label: "solution string literal", re: /(?:^|[{,\n]\s*)["']?solution["']?\s*:\s*["'`][^"'`]{3,}/gm },
    { label: "alt_solution literal", re: /(?:^|[{,\n]\s*)["']?alt_solution["']?\s*:\s*["'`]/gm },
    { label: "correct_order literal array", re: /(?:^|[{,\n]\s*)["']?correct_order["']?\s*:\s*\[/gm },
    { label: "correctIndex/answerIndex literal", re: /(?:^|[{,\n]\s*)["']?(?:correctIndex|answerIndex)["']?\s*:\s*\d/gm },
    { label: "Escape Room expect answer literal", re: /(?:^|[{,\n]\s*)["']?expect["']?\s*:\s*["'][^"']+["']/gm },
    { label: "Escape Room clue char literal", re: /(?:^|[{,\n]\s*)["']?clue["']?\s*:\s*["'][0-9A-Za-z]+["']/gm },
    { label: "Parsons decoys index array", re: /(?:^|[{,\n]\s*)["']?decoys["']?\s*:\s*\[\s*\d/gm },
    { label: "Parsons/decompose order array", re: /(?:^|[{,\n]\s*)["']?order["']?\s*:\s*\[\s*\d/gm },
    { label: "BugBot breaks predicate", re: /(?:^|[{,\n]\s*)["']?breaks["']?\s*:\s*(?:function|\([^)]*\)\s*=>|["'])/gm },
    { label: "Hidden test expected value", re: /["']?hidden["']?\s*:\s*true[^}]{0,220}["']?(?:exp|expected)["']?\s*:/g },
    { label: "Quiz why answer disclosure", re: /(?:^|[{,\n]\s*)["']?why["']?\s*:\s*["'][^"']{15,}["']/gm },
    { label: "PQC.pre.trace precomputed trace", re: /PQC\.pre\.trace|"trace"\s*:\s*\{/g },
    { label: "teacher_answer_keys INSERT seed", re: /insert\s+into\s+[^\n]*teacher_answer_keys/gi },
    { label: "Supabase service_role or sb_secret or JWT", re: /\b(?:service_role|sb_secret_|eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{30,})/g },
    { label: "Hardcoded Escape Room password 1491625", re: /1491625/g },
    { label: "Bug Hunt Receipt Printer fix string", re: /print\s*\(\s*["']Total:\s*["']\s*\+\s*str\s*\(\s*total\s*\)/g },
  ];

  const leakFindings = [];
  for (const full of textFiles) {
    const rel = path.relative(REPO_ROOT, full);
    const src = fs.readFileSync(full, "utf8");
    for (const pat of forbiddenDataPatterns) {
      const m = [...src.matchAll(pat.re)];
      if (m.length > 0) {
        const line = src.slice(0, m[0].index).split("\n").length;
        leakFindings.push(`${rel}:${line} (${pat.label})`);
      }
    }
    // Packs and HTML shells must never even reference answer-vault table/column names
    if (rel.startsWith("pyquest/packs/") || rel.endsWith(".html")) {
      if (/\b(?:teacher_answer_keys|correct_option|bug_lines)\b/.test(src)) {
        leakFindings.push(`${rel} (vault identifier in pack/html)`);
      }
    }
  }
  check(
    "hard-rule: ZERO answer keys, solutions, hidden tests, or vault seeds anywhere in pyquest/",
    leakFindings.length === 0,
    leakFindings.length ? leakFindings.slice(0, 5).join("; ") : `0 leaks across ${textFiles.length} files`
  );

  // 1c. .gitignore ignores .private/ and pyquest/.private/
  const giSrc = fs.readFileSync(path.join(REPO_ROOT, ".gitignore"), "utf8");
  const giHasRootPrivate = /^\s*\.private\/\s*$/m.test(giSrc);
  const giHasPyquestPrivate = /^\s*pyquest\/\.private\/\s*$/m.test(giSrc);
  let gitCheckIgnoreOk = false;
  try {
    const out1 = execFileSync("git", ["-C", REPO_ROOT, "check-ignore", ".private/test-secret.sql"], { encoding: "utf8" }).trim();
    const out2 = execFileSync("git", ["-C", REPO_ROOT, "check-ignore", "pyquest/.private/test-secret.sql"], { encoding: "utf8" }).trim();
    gitCheckIgnoreOk = Boolean(out1 && out2);
  } catch {
    gitCheckIgnoreOk = false;
  }
  check(
    "hard-rule: .gitignore ignores .private/ and pyquest/.private/ (verified via git check-ignore)",
    giHasRootPrivate && giHasPyquestPrivate && gitCheckIgnoreOk,
    `root=${giHasRootPrivate}, pyquest=${giHasPyquestPrivate}, check-ignore=${gitCheckIgnoreOk}`
  );

  // 1d. node --check on EVERY .js file under pyquest/ + inline <script> blocks in all 4 HTML shells
  const jsFiles = pyquestFiles.filter((f) => f.endsWith(".js"));
  let syntaxFailures = [];
  for (const f of jsFiles) {
    try {
      execFileSync(process.execPath, ["--check", f], { stdio: "pipe" });
    } catch (e) {
      syntaxFailures.push(`${path.relative(REPO_ROOT, f)}: ${(e.stderr || e.message).toString().trim().slice(0, 120)}`);
    }
  }
  check(
    `hard-rule: node --check passes on all ${jsFiles.length} .js files under pyquest/`,
    syntaxFailures.length === 0,
    syntaxFailures.length ? syntaxFailures.join("; ") : `${jsFiles.length}/${jsFiles.length} passed`
  );

  const htmlShells = ["index.html", "cp1/index.html", "cp2/index.html", "dsa/index.html"];
  let inlineFailures = [];
  let inlineCount = 0;
  for (const rel of htmlShells) {
    const src = fs.readFileSync(path.join(PYQUEST_DIR, rel), "utf8");
    const blocks = [...src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(
      (m) => !/\bsrc\s*=/.test(m[1]) && m[2].trim().length > 0
    );
    for (const b of blocks) {
      inlineCount++;
      const tmp = path.join(os.tmpdir(), `pq-plat-inline-${process.pid}-${inlineCount}.js`);
      try {
        fs.writeFileSync(tmp, b[2], "utf8");
        execFileSync(process.execPath, ["--check", tmp], { stdio: "pipe" });
      } catch (e) {
        inlineFailures.push(`${rel}: ${(e.stderr || e.message).toString().trim().slice(0, 100)}`);
      } finally {
        try { fs.unlinkSync(tmp); } catch {}
      }
    }
  }
  check(
    `hard-rule: inline <script> syntax passes on all 4 entry shells`,
    inlineFailures.length === 0 && inlineCount === 4,
    inlineFailures.length ? inlineFailures.join("; ") : `${inlineCount}/4 inline scripts valid`
  );

  // 1e. Spring course dashboards & syllabi link to ../../../pyquest/{cp2,dsa}/
  const springLinks = [
    ["spring/cp2/web/CP2_Course_Dashboard.html", "../../../pyquest/cp2/"],
    ["spring/cp2/web/CP2_Syllabus.html", "../../../pyquest/cp2/"],
    ["spring/dsa-14w/web/DSA_Course_Dashboard.html", "../../../pyquest/dsa/"],
    ["spring/dsa-14w/web/DSA_Syllabus.html", "../../../pyquest/dsa/"],
  ];
  for (const [relFile, expectedHref] of springLinks) {
    const full = path.join(REPO_ROOT, relFile);
    const src = fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "";
    const hasHref = src.includes(`href="${expectedHref}"`) || src.includes(`href='${expectedHref}'`);
    const resolvedTarget = path.resolve(path.dirname(full), expectedHref, "index.html");
    const targetExists = fs.existsSync(resolvedTarget);
    check(
      `hard-rule: ${relFile} links to ${expectedHref}`,
      hasHref && targetExists,
      `href=${hasHref}, targetExists=${targetExists}`
    );
  }
}

// ===========================================================================
// PART 2: ORIGINAL CP1 SECURITY SCAN (UNCHANGED)
// ===========================================================================
function runOriginalCp1SecurityScan() {
  console.log("\n=== PART 2: ORIGINAL CP1 SECURITY SCAN ===");
  try {
    const out = execFileSync(process.execPath, [path.join(REPO_ROOT, "tools/pyquest-tests/security-scan.mjs")], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      maxBuffer: 10 * 1024 * 1024,
    });
    const summaryMatch = out.match(/SECURITY & SQL SCAN SUMMARY:\s*(\d+)\/(\d+)\s*passed/);
    const passed = summaryMatch ? Number(summaryMatch[1]) : 0;
    const total = summaryMatch ? Number(summaryMatch[2]) : 0;
    check(
      "cp1-regression: node tools/pyquest-tests/security-scan.mjs passes 100%",
      passed > 0 && passed === total,
      summaryMatch ? `${passed}/${total} passed` : "exited 0"
    );
  } catch (err) {
    const tail = String(err.stdout || err.stderr || err.message).slice(-300);
    check("cp1-regression: node tools/pyquest-tests/security-scan.mjs passes 100%", false, tail);
  }
}

// ===========================================================================
// PART 3: REAL LOCAL HTTP + PLAYWRIGHT BROWSER E2E VERIFICATION
// ===========================================================================
function attachPageErrorWatchers(page, localOrigin) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedLocal = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message || String(err));
  });
  page.on("response", (res) => {
    const u = res.url();
    if (u.startsWith(localOrigin) && res.status() >= 400) {
      failedLocal.push(`${res.status()} ${u}`);
    }
  });
  page.on("requestfailed", (req) => {
    const u = req.url();
    if (u.startsWith(localOrigin)) {
      failedLocal.push(`FAILED ${u} (${req.failure()?.errorText || "unknown"})`);
    }
  });

  return { consoleErrors, pageErrors, failedLocal };
}

async function dismissOnboardingIfOpen(page) {
  try {
    const skipBtn = page.locator(".pq-help-backdrop button:has-text('Skip'), .pq-help-backdrop button:has-text('Close'), .pq-help-modal button:has-text('Skip')").first();
    if (await skipBtn.isVisible({ timeout: 400 })) {
      await skipBtn.click();
    }
  } catch {}
}

async function runBrowserE2E() {
  console.log("\n=== PART 3: LOCAL HTTP + PLAYWRIGHT BROWSER E2E ===");

  const pw = await loadPlaywright();
  const executablePath = findChromeExecutable();
  const srv = await startSubpathServer();
  const baseOrigin = `http://127.0.0.1:${srv.port}`;
  const baseUrl = `${baseOrigin}/courses/pyquest`;
  const mockSupabase = createPlatformMockSupabase();

  const browser = await pw.chromium.launch({
    headless: true,
    executablePath,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    // -----------------------------------------------------------------------
    // E2E-1: Minimal Entrance Gate across ALL 4 URLs (default config + mock backend)
    // -----------------------------------------------------------------------
    {
      const urls = [
        ["/courses/pyquest/", `${baseUrl}/`],
        ["/courses/pyquest/cp1/", `${baseUrl}/cp1/`],
        ["/courses/pyquest/cp2/", `${baseUrl}/cp2/`],
        ["/courses/pyquest/dsa/", `${baseUrl}/dsa/`],
      ];

      for (const [label, fullUrl] of urls) {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await mockSupabase.installOnContext(ctx, { sessionKey: null, configureBackend: true });
        const page = await ctx.newPage();
        const errs = attachPageErrorWatchers(page, baseOrigin);
        srv.clearHits();

        await page.goto(fullUrl, { waitUntil: "networkidle" });
        await page.waitForSelector("#pq-gate-code", { state: "visible", timeout: 10000 });

        const gateState = await page.evaluate(() => {
          const gateVisible = !document.getElementById("pq-gate-root")?.classList.contains("hide");
          const appHidden = document.getElementById("pq-app-root")?.classList.contains("hide");
          const coursesHidden = document.getElementById("pq-course-home-root")?.classList.contains("hide");
          const privacyHref = document.querySelector(".pq-gate-privacy-link")?.getAttribute("href") || "";
          const platformFrozen = Object.isFrozen(window.PQPlatform);
          const matrixDesc = Object.getOwnPropertyDescriptor(window, "PQC_MATRIX");
          const matrixWeeks = window.PQC_MATRIX ? window.PQC_MATRIX.WEEKS.length : -1;
          return {
            gateVisible,
            appHidden,
            coursesHidden,
            privacyHref,
            platformFrozen,
            matrixNonConfigurable: matrixDesc ? matrixDesc.configurable === false : false,
            matrixWeeks,
          };
        });

        // Verify privacy.html link resolves cleanly to HTTP 200
        let privacyOk = false;
        if (gateState.privacyHref) {
          const privRes = await ctx.request.get(gateState.privacyHref);
          privacyOk = privRes.status() === 200 && gateState.privacyHref.endsWith("/courses/pyquest/privacy.html");
        }

        const localHits = srv.hits.slice();
        const status404s = localHits.filter((h) => h.status >= 400);
        const lazyHits = localHits.filter((h) => LAZY_APP_OR_PACK_MARKERS.some((m) => h.url.includes(m)));
        const requiredAssets = [
          "/courses/pyquest/engine/fonts.css",
          "/courses/pyquest/engine/pyquest-ui.css",
          "/courses/pyquest/config.js",
          "/courses/pyquest/engine/cloud-sync.js",
          "/courses/pyquest/engine/platform-shell.js",
        ];
        const missingAssets = requiredAssets.filter(
          (a) => !localHits.some((h) => h.url === a && h.status === 200)
        );

        check(
          `e2e-gate (${label}): minimal Entrance Gate visible, 0 lazy app/pack loads`,
          gateState.gateVisible && gateState.appHidden && gateState.coursesHidden && lazyHits.length === 0,
          lazyHits.length
            ? `lazy loaded: ${lazyHits.map((h) => h.url).join(", ")}`
            : `gate=true, lazy=0`
        );
        check(
          `e2e-gate (${label}): all local shell assets + privacy.html resolve HTTP 200, 0 404s`,
          missingAssets.length === 0 && status404s.length === 0 && privacyOk,
          missingAssets.length
            ? `missing: ${missingAssets.join(", ")}`
            : status404s.length
              ? `404s: ${status404s.map((h) => h.url).join(", ")}`
              : `assets=5/5, privacy=200`
        );
        check(
          `e2e-gate (${label}): PQPlatform frozen, PQC_MATRIX non-configurable empty, 0 console/page errors`,
          gateState.platformFrozen &&
            gateState.matrixNonConfigurable &&
            gateState.matrixWeeks === 0 &&
            errs.consoleErrors.length === 0 &&
            errs.pageErrors.length === 0 &&
            errs.failedLocal.length === 0,
          errs.consoleErrors.length || errs.pageErrors.length || errs.failedLocal.length
            ? `console=${errs.consoleErrors.join("|")} page=${errs.pageErrors.join("|")} net=${errs.failedLocal.join("|")}`
            : "clean"
        );

        await ctx.close();
      }

      // Also verify unmodified pyquest/config.js (empty supabaseUrl) renders Entrance Gate cleanly with 0 errors
      const ctxDefault = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const pageDefault = await ctxDefault.newPage();
      const errsDefault = attachPageErrorWatchers(pageDefault, baseOrigin);
      await pageDefault.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      await pageDefault.waitForSelector("#pq-gate-code", { state: "visible", timeout: 10000 });
      check(
        "e2e-gate (unmodified config.js): empty-placeholder config renders Entrance Gate with 0 console/page errors",
        errsDefault.consoleErrors.length === 0 && errsDefault.pageErrors.length === 0 && errsDefault.failedLocal.length === 0,
        errsDefault.consoleErrors.length || errsDefault.pageErrors.length
          ? `console=${errsDefault.consoleErrors.join("|")} page=${errsDefault.pageErrors.join("|")}`
          : "clean"
      );
      await ctxDefault.close();
    }

    // -----------------------------------------------------------------------
    // E2E-2: Auto-enter single course (1 active cp1, 0 review) on /courses/pyquest/
    // -----------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mockSupabase.installOnContext(ctx, { sessionKey: "single", configureBackend: true });
      const page = await ctx.newPage();
      const errs = attachPageErrorWatchers(page, baseOrigin);
      srv.clearHits();

      await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide) .shell", { timeout: 15000 });
      await dismissOnboardingIfOpen(page);

      const info = await page.evaluate(() => {
        const courseHomeHidden = document.getElementById("pq-course-home-root")?.classList.contains("hide");
        const activeId = window.PQPlatform?.getActiveCourseId();
        const pack = window.PQPlatform?.getActivePack();
        const weeks = window.PQC_MATRIX?.WEEKS?.length || 0;
        const worlds = window.PQC?.worlds?.length || 0;
        const packItems = Array.isArray(pack?.items) ? pack.items.length : 0;
        const masteryItems = window.PQMastery?.collectAllItems ? window.PQMastery.collectAllItems().length : 0;
        const navLabels = [...document.querySelectorAll(".nav a.nav-i:not(.hide)")].map((a) =>
          a.textContent.trim()
        );
        const allCoursesHidden = document.querySelector(".pq-all-courses-link")?.classList.contains("hide");
        const railSwitcherVisible = !document.getElementById("pq-rail-course-switcher")?.classList.contains("hide");
        return {
          courseHomeHidden,
          activeId,
          weeks,
          worlds,
          packItems,
          masteryItems,
          navLabels,
          allCoursesHidden,
          railSwitcherVisible,
        };
      });

      const expectedCp1Modes = [
        "Campaign",
        "Final Exam Prep",
        "Plan & Build",
        "Sensor Project",
        "Arena",
        "Puzzle Lab",
        "Bug Hunt",
        "CodeBots",
        "Boss Raid",
        "League",
        "Sandbox",
      ];
      const missingModes = expectedCp1Modes.filter((m) => !info.navLabels.includes(m));
      const teacherHidden = !info.navLabels.includes("Teacher");

      check(
        "e2e-auto-enter: 1 active course (cp1) + 0 review goes straight into CP1 without Course Home",
        info.courseHomeHidden && info.activeId === "cp1" && info.allCoursesHidden === true,
        `activeId=${info.activeId}, courseHomeHidden=${info.courseHomeHidden}, allCoursesLinkHidden=${info.allCoursesHidden}`
      );
      check(
        "e2e-auto-enter: CP1 hydrated with all 14 weeks, all 11 CP1 modes, and 584 items",
        info.weeks === 14 && info.worlds === 14 && missingModes.length === 0 && info.packItems === 584,
        `weeks=${info.weeks}, worlds=${info.worlds}, packItems=${info.packItems}, masteryItems=${info.masteryItems}, missingModes=[${missingModes.join(",")}]`
      );
      check(
        "e2e-auto-enter: student does NOT see Teacher nav or Teacher Course Switcher; 0 errors",
        teacherHidden &&
          !info.railSwitcherVisible &&
          errs.consoleErrors.length === 0 &&
          errs.pageErrors.length === 0 &&
          errs.failedLocal.length === 0,
        errs.consoleErrors.length || errs.pageErrors.length || errs.failedLocal.length
          ? `console=${errs.consoleErrors.join("|")} page=${errs.pageErrors.join("|")} net=${errs.failedLocal.join("|")}`
          : "clean"
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // E2E-3: Course Home ("Your courses" + "Review") & per-course storage isolation
    // -----------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mockSupabase.installOnContext(ctx, { sessionKey: "multi", configureBackend: true });
      // Pre-seed realistic CP1 review progress + onboarding flags so Course Home shows non-zero overall summary
      await ctx.addInitScript(() => {
        try {
          localStorage.setItem(
            "pyquest-platform-state-v1:cp1",
            JSON.stringify({
              v: 1,
              name: "Deniz Multi",
              xp: 210,
              done: {
                "q-copy-int": { t: 1700000001000, tries: 1 },
                "c-w06-mm-to-meters": { t: 1700000002000, tries: 1 },
              },
              evidence: {
                "q-copy-int": { week: 1, topicId: "w01_vars", solvedAt: 1700000001000 },
                "c-w06-mm-to-meters": { week: 6, topicId: "w06_lists", solvedAt: 1700000002000 },
              },
              drafts: { "cp1-seed": "x = 1" },
              settings: { onboarded: true },
            })
          );
          localStorage.setItem("pyquest-platform-onboarding-v1:cp1", JSON.stringify({ completed: true }));
          localStorage.setItem("pyquest-platform-onboarding-v1:cp2", JSON.stringify({ completed: true }));
          localStorage.setItem("pyquest-platform-onboarding-v1:dsa", JSON.stringify({ completed: true }));
        } catch {}
      });

      const page = await ctx.newPage();
      const errs = attachPageErrorWatchers(page, baseOrigin);

      await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-course-home-root:not(.hide) .pq-courses-container", { timeout: 15000 });

      const homeInfo = await page.evaluate(() => {
        const yourSection = document.querySelector('section[aria-labelledby="pq-your-courses-heading"]');
        const reviewSection = document.querySelector('section[aria-labelledby="pq-review-courses-heading"]');
        const yourHeading = document.getElementById("pq-your-courses-heading")?.textContent?.trim() || "";
        const reviewHeading = document.getElementById("pq-review-courses-heading")?.textContent?.trim() || "";
        const yourIds = [...(yourSection?.querySelectorAll(".pq-course-card") || [])].map((n) => n.dataset.courseId);
        const reviewCards = [...(reviewSection?.querySelectorAll(".pq-course-card") || [])].map((n) => ({
          id: n.dataset.courseId,
          pill: n.querySelector(".pq-course-pill-review")?.textContent?.trim() || "",
        }));
        const summaryText = document.querySelector(".pq-courses-summary")?.textContent?.trim() || "";
        const appHidden = document.getElementById("pq-app-root")?.classList.contains("hide");
        const lsKeys = Object.keys(localStorage).sort();
        const cp1Raw = localStorage.getItem("pyquest-platform-state-v1:cp1");
        const cp1Prog = window.PQPlatform?.getCourseProgressSummary?.("cp1");
        return { yourHeading, reviewHeading, yourIds, reviewCards, summaryText, appHidden, lsKeys, cp1Raw, cp1Prog };
      });

      check(
        'e2e-course-home: shows "Your courses" (cp2, dsa) and "Review" (cp1 labelled "Open for review")',
        homeInfo.appHidden &&
          homeInfo.yourHeading === "Your courses" &&
          homeInfo.reviewHeading === "Review" &&
          homeInfo.yourIds.includes("cp2") &&
          homeInfo.yourIds.includes("dsa") &&
          !homeInfo.yourIds.includes("cp1") &&
          homeInfo.reviewCards.length === 1 &&
          homeInfo.reviewCards[0].id === "cp1" &&
          homeInfo.reviewCards[0].pill === "Open for review",
        `your=[${homeInfo.yourIds.join(",")}], review=${JSON.stringify(homeInfo.reviewCards)}`
      );

      const summaryNonRanked =
        /\b3 courses\b/i.test(homeInfo.summaryText) &&
        /\b2 missions completed\b/i.test(homeInfo.summaryText) &&
        !/rank|leaderboard|tier|xp|#/i.test(homeInfo.summaryText);
      check(
        "e2e-course-home: shows non-ranked overall summary line",
        summaryNonRanked,
        `summary="${homeInfo.summaryText}"`
      );

      if (SCREENSHOT_DIR) {
        fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
        const shotPath = path.join(SCREENSHOT_DIR, "course-home.png");
        await page.screenshot({ path: shotPath, fullPage: false });
        savedScreenshots.push({ path: shotPath, caption: "Course Home with Your courses and Review sections" });
      }

      // Open CP2 from Course Home, verify "← All courses" rail link, write CP2 draft
      await page.click('.pq-course-card[data-course-id="cp2"] button');
      await page.waitForSelector("#pq-app-root:not(.hide) .shell", { timeout: 15000 });
      await dismissOnboardingIfOpen(page);

      const cp2State = await page.evaluate(() => {
        const allCourses = document.querySelector(".pq-all-courses-link");
        const visible = allCourses ? !allCourses.classList.contains("hide") : false;
        const text = allCourses ? allCourses.textContent.trim() : "";
        if (window.PQ?.State?.s) {
          window.PQ.State.s.drafts = window.PQ.State.s.drafts || {};
          window.PQ.State.s.drafts["cp2-only-probe"] = "def cp2_val(): return 2";
          window.PQ.State.persistNow?.();
        }
        return {
          activeId: window.PQPlatform?.getActiveCourseId(),
          allCoursesVisible: visible,
          allCoursesText: text,
        };
      });

      check(
        'e2e-course-home: entering CP2 displays "← All courses" rail link',
        cp2State.activeId === "cp2" && cp2State.allCoursesVisible && cp2State.allCoursesText.includes("All courses"),
        `activeId=${cp2State.activeId}, link="${cp2State.allCoursesText}", visible=${cp2State.allCoursesVisible}`
      );

      // Click "← All courses" to return to Course Home, then open DSA and write DSA draft
      await page.click(".pq-all-courses-link");
      await page.waitForSelector("#pq-course-home-root:not(.hide) .pq-courses-container", { timeout: 10000 });
      await page.click('.pq-course-card[data-course-id="dsa"] button');
      await page.waitForSelector('#pq-app-root:not(.hide) .shell', { timeout: 15000 });
      await page.waitForFunction(() => window.PQPlatform?.getActiveCourseId() === "dsa", { timeout: 10000 });
      await dismissOnboardingIfOpen(page);

      await page.evaluate(() => {
        if (window.PQ?.State?.s) {
          window.PQ.State.s.drafts = window.PQ.State.s.drafts || {};
          window.PQ.State.s.drafts["dsa-only-probe"] = "class Node: pass";
          window.PQ.State.persistNow?.();
        }
      });

      // Return to Course Home and open CP1 (Review)
      await page.click(".pq-all-courses-link");
      await page.waitForSelector("#pq-course-home-root:not(.hide) .pq-courses-container", { timeout: 10000 });
      await page.click('.pq-course-card[data-course-id="cp1"] button');
      await page.waitForFunction(() => window.PQPlatform?.getActiveCourseId() === "cp1", { timeout: 15000 });
      await dismissOnboardingIfOpen(page);

      const storageIsolation = await page.evaluate(() => {
        const read = (k) => {
          try {
            return JSON.parse(localStorage.getItem(k) || "null");
          } catch {
            return null;
          }
        };
        const sCp1 = read("pyquest-platform-state-v1:cp1");
        const sCp2 = read("pyquest-platform-state-v1:cp2");
        const sDsa = read("pyquest-platform-state-v1:dsa");
        return {
          cp1Key: window.PQPlatform?.storageKey("state", "cp1"),
          cp2Key: window.PQPlatform?.storageKey("state", "cp2"),
          dsaKey: window.PQPlatform?.storageKey("state", "dsa"),
          cp1HasSeed: Boolean(sCp1?.drafts?.["cp1-seed"]),
          cp1HasCp2: Boolean(sCp1?.drafts?.["cp2-only-probe"]),
          cp1HasDsa: Boolean(sCp1?.drafts?.["dsa-only-probe"]),
          cp2HasCp2: Boolean(sCp2?.drafts?.["cp2-only-probe"]),
          cp2HasDsa: Boolean(sCp2?.drafts?.["dsa-only-probe"]),
          dsaHasDsa: Boolean(sDsa?.drafts?.["dsa-only-probe"]),
          dsaHasCp2: Boolean(sDsa?.drafts?.["cp2-only-probe"]),
          dsaHasCp1: Boolean(sDsa?.drafts?.["cp1-seed"]),
          cp1Items: window.PQPlatform?.getActivePack()?.items?.length || 0,
        };
      });

      check(
        "e2e-course-home: separate localStorage keys per course with zero cross-course bleed",
        storageIsolation.cp1Key === "pyquest-platform-state-v1:cp1" &&
          storageIsolation.cp2Key === "pyquest-platform-state-v1:cp2" &&
          storageIsolation.dsaKey === "pyquest-platform-state-v1:dsa" &&
          storageIsolation.cp1HasSeed &&
          !storageIsolation.cp1HasCp2 &&
          !storageIsolation.cp1HasDsa &&
          storageIsolation.cp2HasCp2 &&
          !storageIsolation.cp2HasDsa &&
          storageIsolation.dsaHasDsa &&
          !storageIsolation.dsaHasCp2 &&
          !storageIsolation.dsaHasCp1 &&
          storageIsolation.cp1Items === 584,
        JSON.stringify(storageIsolation)
      );
      check(
        "e2e-course-home: 0 console/page/network errors across CP2 -> Course Home -> DSA -> Course Home -> CP1",
        errs.consoleErrors.length === 0 && errs.pageErrors.length === 0 && errs.failedLocal.length === 0,
        errs.consoleErrors.length || errs.pageErrors.length || errs.failedLocal.length
          ? `console=${errs.consoleErrors.join("|")} page=${errs.pageErrors.join("|")} net=${errs.failedLocal.join("|")}`
          : "clean"
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // E2E-3b: Multi-course cloud-restore bleed probe (opening DSA first when cloud had CP2 state)
    // -----------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mockSupabase.installOnContext(ctx, { sessionKey: "multiCloud", configureBackend: true });
      const page = await ctx.newPage();
      const errs = attachPageErrorWatchers(page, baseOrigin);

      await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-course-home-root:not(.hide) .pq-courses-container", { timeout: 15000 });
      await page.click('.pq-course-card[data-course-id="dsa"] button');
      await page.waitForSelector("#pq-app-root:not(.hide) .shell", { timeout: 15000 });
      await page.waitForFunction(() => window.PQPlatform?.getActiveCourseId() === "dsa", { timeout: 10000 });

      const bleedCheck = await page.evaluate(() => {
        const dsaMemHasCp2 = Boolean(
          window.PQ?.State?.s?.done?.["cp2-cloud-sentinel"] ||
            window.PQ?.State?.s?.drafts?.["cp2-cloud-draft"]
        );
        let dsaStorageHasCp2 = false;
        try {
          const raw = localStorage.getItem("pyquest-platform-state-v1:dsa") || "";
          dsaStorageHasCp2 = raw.includes("cp2-cloud-sentinel") || raw.includes("cp2-cloud-draft");
        } catch {}
        return { dsaMemHasCp2, dsaStorageHasCp2 };
      });

      check(
        "e2e-storage-bleed: opening DSA first on multi-course cloud account does NOT inherit CP2 pending cloud state",
        !bleedCheck.dsaMemHasCp2 && !bleedCheck.dsaStorageHasCp2 && errs.pageErrors.length === 0,
        JSON.stringify(bleedCheck)
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // E2E-4: Direct course bookmarks (authorized + unauthorized plain notice)
    // -----------------------------------------------------------------------
    {
      // Authorized direct bookmarks for multiStudent (cp1 review, cp2 active, dsa active)
      for (const cid of ["cp1", "cp2", "dsa"]) {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await mockSupabase.installOnContext(ctx, { sessionKey: "multi", configureBackend: true });
        const page = await ctx.newPage();
        const errs = attachPageErrorWatchers(page, baseOrigin);

        await page.goto(`${baseUrl}/${cid}/`, { waitUntil: "networkidle" });
        await page.waitForSelector("#pq-app-root:not(.hide) .shell", { timeout: 15000 });
        await page.waitForFunction((id) => window.PQPlatform?.getActiveCourseId() === id, cid, { timeout: 10000 });

        const directOk = await page.evaluate((id) => {
          return {
            activeId: window.PQPlatform?.getActiveCourseId(),
            courseHomeHidden: document.getElementById("pq-course-home-root")?.classList.contains("hide"),
            matrixCourse: window.PQC_MATRIX?.COURSE,
            expectedKey: id.toUpperCase(),
          };
        }, cid);

        check(
          `e2e-direct (/courses/pyquest/${cid}/): enters ${cid.toUpperCase()} directly when authorized`,
          directOk.activeId === cid &&
            directOk.courseHomeHidden === true &&
            directOk.matrixCourse === directOk.expectedKey &&
            errs.consoleErrors.length === 0 &&
            errs.pageErrors.length === 0 &&
            errs.failedLocal.length === 0,
          `activeId=${directOk.activeId}, matrix=${directOk.matrixCourse}`
        );

        await ctx.close();
      }

      // Unauthorized direct bookmark: singleStudent (CP1 only) opens /courses/pyquest/dsa/
      {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await mockSupabase.installOnContext(ctx, { sessionKey: "single", configureBackend: true });
        const page = await ctx.newPage();
        const errs = attachPageErrorWatchers(page, baseOrigin);
        srv.clearHits();

        await page.goto(`${baseUrl}/dsa/`, { waitUntil: "networkidle" });
        await page.waitForSelector("#pq-course-home-root:not(.hide) .pq-gate-notice", { timeout: 15000 });

        const unauth = await page.evaluate(() => ({
          noticeText: document.querySelector("#pq-course-home-root .pq-gate-notice")?.textContent?.trim() || "",
          appHidden: document.getElementById("pq-app-root")?.classList.contains("hide"),
          activeId: window.PQPlatform?.getActiveCourseId(),
        }));
        const dsaPackFetched = srv.hits.some((h) => h.url.includes("/packs/dsa/"));

        check(
          "e2e-direct (unauthorized /courses/pyquest/dsa/): shows plain notice, does NOT enter or load DSA pack",
          unauth.appHidden === true &&
            unauth.activeId === null &&
            /not enrolled in DSA/i.test(unauth.noticeText) &&
            !dsaPackFetched &&
            errs.consoleErrors.length === 0 &&
            errs.pageErrors.length === 0 &&
            errs.failedLocal.length === 0,
          `notice="${unauth.noticeText}", dsaPackFetched=${dsaPackFetched}`
        );

        await ctx.close();
      }
    }

    // -----------------------------------------------------------------------
    // E2E-5: DSA Isolation
    // -----------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mockSupabase.installOnContext(ctx, { sessionKey: "multi", configureBackend: true });
      await ctx.addInitScript(() => {
        try {
          localStorage.setItem("pyquest-platform-onboarding-v1:dsa", JSON.stringify({ completed: true }));
        } catch {}
      });
      const page = await ctx.newPage();
      const errs = attachPageErrorWatchers(page, baseOrigin);

      await page.goto(`${baseUrl}/dsa/`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide) .shell", { timeout: 15000 });
      await dismissOnboardingIfOpen(page);

      const dsaSnap = await page.evaluate(() => {
        const navLabels = [...document.querySelectorAll(".nav a.nav-i:not(.hide)")].map((a) =>
          a.textContent.trim()
        );
        const bodyText = document.getElementById("pq-app-root")?.innerText || "";
        const accent = getComputedStyle(document.documentElement).getPropertyValue("--pq-course-accent").trim();
        const matrixCourse = window.PQC_MATRIX?.COURSE || "";
        const weekCount = window.PQC_MATRIX?.WEEKS?.length || 0;
        return { navLabels, bodyText, accent, matrixCourse, weekCount };
      });

      const requiredDsaNav = [
        "DSA Campaign",
        "Structure Lab",
        "Trace It",
        "Complexity Lab",
        "Algorithm Arena",
        "Graph Quest",
        "Boss Problems",
        "Exam Prep",
        "DSA League",
        "Sandbox",
      ];
      const missingDsaNav = requiredDsaNav.filter((lbl) => !dsaSnap.navLabels.includes(lbl));
      const forbiddenRe = /\b(?:Bug Hunt|CodeBots|Sensor Project)\b/i;
      const forbiddenNavHit = dsaSnap.navLabels.filter((lbl) => forbiddenRe.test(lbl));
      const forbiddenHomeHit = forbiddenRe.test(dsaSnap.bodyText);

      check(
        "e2e-dsa: shows all 10 DSA-native navigation items + 14-week DSA matrix + purple accent",
        missingDsaNav.length === 0 &&
          dsaSnap.matrixCourse === "DSA" &&
          dsaSnap.weekCount === 14 &&
          dsaSnap.accent.toLowerCase() === "#6d28d9",
        `missing=[${missingDsaNav.join(",")}], course=${dsaSnap.matrixCourse}, weeks=${dsaSnap.weekCount}, accent=${dsaSnap.accent}`
      );
      check(
        "e2e-dsa: ZERO Bug Hunt, CodeBots, or Sensor Project in DSA navigation or #home",
        forbiddenNavHit.length === 0 && !forbiddenHomeHit,
        forbiddenNavHit.length
          ? `nav hits: ${forbiddenNavHit.join(",")}`
          : forbiddenHomeHit
            ? "found forbidden CP1 mode label in #home text"
            : "0 leaks"
      );

      // Walk key DSA routes + How to Play modal + verify #sensor-project does not render CP1 capstone
      const dsaRoutes = ["structure-lab", "trace-it", "complexity-lab", "algo-arena", "graph-quest", "final-prep", "sandbox"];
      const routeLeaks = [];
      for (const r of dsaRoutes) {
        await page.evaluate((hash) => {
          location.hash = hash;
        }, r);
        await page.waitForTimeout(120);
        const txt = await page.evaluate(() => document.getElementById("main")?.innerText || "");
        if (!txt.trim()) routeLeaks.push(`#${r}:empty`);
        if (forbiddenRe.test(txt)) routeLeaks.push(`#${r}:cp1-label`);
      }

      // Check How to Play modal in DSA has ZERO Bug Hunt / CodeBots / Sensor Project
      await page.click("#pq-hud-help-btn");
      await page.waitForSelector(".pq-help-modal", { state: "visible", timeout: 5000 });
      const helpTxt = await page.evaluate(() => document.querySelector(".pq-help-modal")?.innerText || "");
      const helpLeak = forbiddenRe.test(helpTxt);
      await page.keyboard.press("Escape");

      // Check #sensor-project is NOT mounted as a CP1 Sensor Project in DSA
      await page.evaluate(() => {
        location.hash = "sensor-project";
      });
      await page.waitForTimeout(120);
      const sensorTxt = await page.evaluate(() => document.getElementById("main")?.innerText || "");
      const sensorBlocked = !/Guided Week 14 Sensor Log Project/i.test(sensorTxt);

      check(
        "e2e-dsa: all DSA routes + How to Play + #sensor-project isolation pass with 0 errors",
        routeLeaks.length === 0 &&
          !helpLeak &&
          sensorBlocked &&
          errs.consoleErrors.length === 0 &&
          errs.pageErrors.length === 0 &&
          errs.failedLocal.length === 0,
        routeLeaks.length
          ? `route issues: ${routeLeaks.join(",")}`
          : helpLeak
            ? "forbidden CP1 label in DSA How to Play"
            : !sensorBlocked
              ? "CP1 Sensor Project rendered inside DSA"
              : errs.consoleErrors.length || errs.pageErrors.length
                ? `console=${errs.consoleErrors.join("|")} page=${errs.pageErrors.join("|")}`
                : "7/7 routes + help + isolation clean"
      );

      await ctx.close();
    }

    // -----------------------------------------------------------------------
    // E2E-6: Teacher Mode Course Switcher (rail + #teacher Hub, CP1 -> CP2 -> DSA -> CP1)
    // -----------------------------------------------------------------------
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mockSupabase.installOnContext(ctx, { sessionKey: "teacher", configureBackend: true });
      const page = await ctx.newPage();
      const errs = attachPageErrorWatchers(page, baseOrigin);

      await page.goto(`${baseUrl}/cp1/#teacher`, { waitUntil: "networkidle" });
      await page.waitForSelector("#pq-app-root:not(.hide) .shell", { timeout: 15000 });
      await page.waitForSelector("#pq-teacher-course-switcher .pq-course-switcher", { timeout: 10000 });
      await page.waitForSelector("#pq-rail-course-switcher .pq-course-switcher", { timeout: 10000 });

      const initialTeacher = await page.evaluate(() => {
        const railBtns = [...document.querySelectorAll("#pq-rail-course-switcher button")].map((b) =>
          b.textContent.trim()
        );
        const hubBtns = [...document.querySelectorAll("#pq-teacher-course-switcher button")].map((b) =>
          b.textContent.trim()
        );
        const isTeacher = window.PQCloud?.isTeacher() === true && window.PQ?.isTeacher() === true;
        return { railBtns, hubBtns, isTeacher, hash: location.hash };
      });

      check(
        "e2e-teacher: server-verified teacher sees CP1 | CP2 | DSA switcher in rail AND #teacher Hub",
        initialTeacher.isTeacher &&
          ["CP1", "CP2", "DSA"].every((k) => initialTeacher.railBtns.includes(k)) &&
          ["CP1", "CP2", "DSA"].every((k) => initialTeacher.hubBtns.includes(k)),
        `rail=[${initialTeacher.railBtns.join("|")}], hub=[${initialTeacher.hubBtns.join("|")}]`
      );

      // Click Class Access tab on CP1 and verify dynamic /courses/pyquest/cp1/ launch URL
      const inspectClassAccessLaunchUrl = async (expectedCourseId) => {
        const accessTab = page.locator('[role="tablist"] button[role="tab"]:has-text("Class Access")');
        await accessTab.waitFor({ state: "visible", timeout: 10000 });
        await accessTab.click();
        await page.waitForSelector(".pq-qr-slot[data-qr-url]", { timeout: 10000 });
        return page.evaluate((cid) => {
          const h1 = document.querySelector("#main h1")?.textContent?.trim() || "";
          const launchUrl = document.querySelector(".pq-qr-slot")?.getAttribute("data-qr-url") || "";
          const announceText = document.querySelector(".pq-announce-pre")?.textContent || "";
          const railActive =
            document.querySelector("#pq-rail-course-switcher button[aria-pressed='true']")?.textContent?.trim() || "";
          const hubActive =
            document.querySelector("#pq-teacher-course-switcher button[aria-pressed='true']")?.textContent?.trim() || "";
          const navLabels = [...document.querySelectorAll(".nav a.nav-i:not(.hide)")].map((a) =>
            a.textContent.trim()
          );
          return {
            cid,
            hash: location.hash,
            activeId: window.PQPlatform?.getActiveCourseId(),
            h1,
            launchUrl,
            announceHasUrl: announceText.includes(launchUrl),
            hasLegacyFallUrl: launchUrl.includes("fall/cp1/pyquest") || announceText.includes("fall/cp1/pyquest"),
            railActive,
            hubActive,
            navLabels,
            weeks: window.PQC_MATRIX?.WEEKS?.length || 0,
            packItems: window.PQPlatform?.getActivePack()?.items?.length || 0,
          };
        }, expectedCourseId);
      };

      const cp1Step = await inspectClassAccessLaunchUrl("cp1");
      check(
        "e2e-teacher (CP1): #teacher Class Access renders dynamic /courses/pyquest/cp1/ launch URL",
        cp1Step.activeId === "cp1" &&
          cp1Step.hash === "#teacher" &&
          cp1Step.h1.includes("CP1 Instructor Hub") &&
          cp1Step.launchUrl.endsWith("/courses/pyquest/cp1/") &&
          cp1Step.announceHasUrl &&
          !cp1Step.hasLegacyFallUrl &&
          cp1Step.railActive === "CP1" &&
          cp1Step.hubActive === "CP1",
        `url=${cp1Step.launchUrl}, h1="${cp1Step.h1}"`
      );

      // Capture crisp screenshot #2 on #teacher showing Rail switcher + Hub switcher + Class Access launch URL
      if (SCREENSHOT_DIR) {
        fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
        const shotPath = path.join(SCREENSHOT_DIR, "teacher-course-switcher.png");
        await page.screenshot({ path: shotPath, fullPage: false });
        savedScreenshots.push({ path: shotPath, caption: "Teacher Hub with rail and hub course switchers" });
      }

      // Switch CP1 -> CP2 via Hub switcher
      await page.click('#pq-teacher-course-switcher button:has-text("CP2")');
      await page.waitForFunction(() => window.PQPlatform?.getActiveCourseId() === "cp2", { timeout: 15000 });
      await page.waitForSelector("#pq-teacher-course-switcher button[aria-pressed='true']:has-text('CP2')", {
        timeout: 10000,
      });
      const cp2Step = await inspectClassAccessLaunchUrl("cp2");
      check(
        "e2e-teacher (CP1 -> CP2): in-place switch stays on #teacher, syncs rail & hub, URL /courses/pyquest/cp2/",
        cp2Step.activeId === "cp2" &&
          cp2Step.hash === "#teacher" &&
          cp2Step.h1.includes("CP2 Instructor Hub") &&
          cp2Step.launchUrl.endsWith("/courses/pyquest/cp2/") &&
          !cp2Step.hasLegacyFallUrl &&
          cp2Step.railActive === "CP2" &&
          cp2Step.hubActive === "CP2",
        `url=${cp2Step.launchUrl}, rail=${cp2Step.railActive}, hub=${cp2Step.hubActive}`
      );

      // Switch CP2 -> DSA via Hub switcher
      await page.click('#pq-teacher-course-switcher button:has-text("DSA")');
      await page.waitForFunction(() => window.PQPlatform?.getActiveCourseId() === "dsa", { timeout: 15000 });
      await page.waitForSelector("#pq-teacher-course-switcher button[aria-pressed='true']:has-text('DSA')", {
        timeout: 10000,
      });
      const dsaStep = await inspectClassAccessLaunchUrl("dsa");
      const dsaNavClean =
        dsaStep.navLabels.includes("DSA Campaign") &&
        !dsaStep.navLabels.includes("Bug Hunt") &&
        !dsaStep.navLabels.includes("CodeBots") &&
        !dsaStep.navLabels.includes("Sensor Project");
      check(
        "e2e-teacher (CP2 -> DSA): in-place switch stays on #teacher, DSA nav isolated, URL /courses/pyquest/dsa/",
        dsaStep.activeId === "dsa" &&
          dsaStep.hash === "#teacher" &&
          dsaStep.h1.includes("DSA Instructor Hub") &&
          dsaStep.launchUrl.endsWith("/courses/pyquest/dsa/") &&
          !dsaStep.hasLegacyFallUrl &&
          dsaStep.railActive === "DSA" &&
          dsaStep.hubActive === "DSA" &&
          dsaNavClean,
        `url=${dsaStep.launchUrl}, dsaNavClean=${dsaNavClean}`
      );

      // Switch DSA -> CP1 via Rail switcher (testing BOTH switcher surfaces!)
      await page.click('#pq-rail-course-switcher button:has-text("CP1")');
      await page.waitForFunction(() => window.PQPlatform?.getActiveCourseId() === "cp1", { timeout: 15000 });
      await page.waitForSelector("#pq-teacher-course-switcher button[aria-pressed='true']:has-text('CP1')", {
        timeout: 10000,
      });
      const cp1Back = await inspectClassAccessLaunchUrl("cp1");
      check(
        "e2e-teacher (DSA -> CP1 via rail): clean round-trip re-hydrates CP1 (14w, 584 items), URL /courses/pyquest/cp1/",
        cp1Back.activeId === "cp1" &&
          cp1Back.hash === "#teacher" &&
          cp1Back.weeks === 14 &&
          cp1Back.packItems === 584 &&
          cp1Back.launchUrl.endsWith("/courses/pyquest/cp1/") &&
          cp1Back.railActive === "CP1" &&
          cp1Back.hubActive === "CP1",
        `weeks=${cp1Back.weeks}, items=${cp1Back.packItems}, url=${cp1Back.launchUrl}`
      );

      check(
        "e2e-teacher: ZERO console/page/network errors across CP1 -> CP2 -> DSA -> CP1 switches",
        errs.consoleErrors.length === 0 && errs.pageErrors.length === 0 && errs.failedLocal.length === 0,
        errs.consoleErrors.length || errs.pageErrors.length || errs.failedLocal.length
          ? `console=${errs.consoleErrors.join("|")} page=${errs.pageErrors.join("|")} net=${errs.failedLocal.join("|")}`
          : "clean"
      );

      await ctx.close();
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => srv.server.close(resolve));
  }
}

// ===========================================================================
// MAIN
// ===========================================================================
async function main() {
  runHardRuleSafetyChecks();
  runOriginalCp1SecurityScan();
  await runBrowserE2E();

  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass);
  console.log(`\n=== PLATFORM SMOKE SUMMARY: ${passed}/${results.length} passed (${failed.length} failed) ===`);
  if (savedScreenshots.length) {
    for (const s of savedScreenshots) {
      console.log(`Screenshot: ${s.path} | ${s.caption}`);
    }
  }
  if (failed.length > 0) {
    console.error("\nFailed checks:");
    for (const f of failed) {
      console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
