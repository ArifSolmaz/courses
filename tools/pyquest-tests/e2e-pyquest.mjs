#!/usr/bin/env node
/**
 * PyQuest End-to-End Browser Verification Suite (Playwright + Real Pyodide Worker)
 *
 * Serves the repository strictly at /courses/fall/cp1/pyquest/ (GitHub Pages subpath),
 * intercepts Supabase HTTP calls at the Playwright network layer with a contract-faithful
 * RLS + RPC mock (zero test/mock code in app files, zero real course answers in this file),
 * and verifies:
 *   1. Guest load health, zero console/network/path errors, client-side spoofing resistance
 *   2. Authenticated Student Mode (RLS denials, quiz retry without leak, coding harness + RPC,
 *      progressive 5-level Learning Coach, progress persistence across reload, sign-out scrub)
 *   3. Authenticated Teacher Mode across ALL modes + Classroom Projector + STRICT zero-mutation
 *   4. Bug Hunt layout (zero overlap 360px..1440px), line-click state machine, keyboard a11y
 *   5. Sandbox real Pyodide execution (print, input()+loop, infinite loop timeout & recovery,
 *      exceptions, Reset, Step Through, matplotlib plot, desktop/mobile layout clear of #pq-cloud)
 *   6. Responsive overflow sweep (360, 390, 480, 768, 1024, 1280, 1440px) + optional screenshots
 *
 * Usage:
 *   node tools/pyquest-tests/e2e-pyquest.mjs [--screenshots-dir /abs/path/outside/repo]
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const SUPABASE_ORIGIN = "https://szmiirytezrljptnoxlk.supabase.co";
const SB_STORAGE_KEY = "sb-szmiirytezrljptnoxlk-auth-token";

// Parse CLI flags
let SCREENSHOT_DIR = null;
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === "--screenshots-dir" && process.argv[i + 1]) {
    SCREENSHOT_DIR = path.resolve(process.argv[++i]);
  }
}

// Resolve playwright-core cleanly without requiring node_modules inside fall/cp1/pyquest/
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
// Synthetic JWT & Contract-Faithful Mock Supabase Backend (Zero Real Answers)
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

function createMockSupabaseBackend() {
  const STUDENT_UID = "11111111-1111-4111-8111-111111111111";
  const TEACHER_UID = "22222222-2222-4222-8222-222222222222";

  const roles = new Map([[TEACHER_UID, "teacher"]]);
  const progressRows = new Map([
    [
      STUDENT_UID,
      {
        user_id: STUDENT_UID,
        state: { v: 1, name: "Test Student", xp: 100, done: {}, streak: { count: 1, best: 1 }, badges: {}, skills: {}, mis: {}, drafts: {} },
        updated_at: new Date(Date.now() - 60000).toISOString(),
      },
    ],
  ]);

  // Synthetic mock answers keyed dynamically (ZERO real course answers stored in repo!)
  const quizAttempts = new Map();
  const audit = {
    playerProgressWrites: [],
    teacherProgressWrites: [],
    teacherAttemptWrites: [],
    studentVaultDenials: 0,
    studentGraderDenials: 0,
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
    if (itemId === "b-range-len") {
      return {
        item_id: itemId,
        kind: "bug",
        title: "Synthetic Multi-Line Bug",
        bug_lines: [3, 4],
        solution: 'print("demo-fixed")',
        runnable_code: 'print("demo-fixed")',
        explanation: "Synthetic explanation for multi-line bug demo.",
        concept: "for",
        step_meta: { errorType: "IndexError", failingTestIdx: 0 },
      };
    }
    return {
      item_id: itemId,
      kind: itemId.startsWith("q-") ? "quiz" : itemId.startsWith("loop-lab:") ? "escape" : itemId.startsWith("bb-") ? "bugbot" : itemId.startsWith("p-") ? "parsons" : "code",
      title: "Synthetic Demo Item " + itemId,
      correct_option: "MOCK_OPTION_OK",
      answer: "MOCK_OPTION_OK",
      solution: '# Synthetic teacher demo code\nprint("SYNTHETIC_OK")',
      alt_solution: 'print("SYNTHETIC_ALT")',
      runnable_code: 'print("SYNTHETIC_OK")',
      explanation: "Synthetic teacher-only explanation (must never appear for wrong student guesses).",
      expected_output: "SYNTHETIC_OK",
      concept: "vars",
      teacher_notes: "Synthetic talking point for live classroom demo.",
      bug_lines: [1],
      step_meta: {
        clue: "Z",
        counterexample: "(-1, 2)",
        distractors: { "Wrong A": "Synthetic distractor breakdown" },
      },
    };
  }

  // Dynamic per-item quiz expected option registry set by test harness from visible DOM options
  const expectedQuizChoice = new Map();

  async function installOnContext(context) {
    await context.route(`${SUPABASE_ORIGIN}/**`, async (route) => {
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

      // Auth endpoints
      if (url.pathname.startsWith("/auth/v1/")) {
        if (url.pathname.endsWith("/logout")) return route.fulfill({ status: 204, body: "" });
        if (url.pathname.endsWith("/user")) {
          if (!caller.uid) return json(401, { error: "unauthorized" });
          return json(200, { id: caller.uid, role: "authenticated" });
        }
        return json(200, {});
      }

      // REST tables
      if (url.pathname === "/rest/v1/user_roles") {
        if (!caller.uid) return json(401, { message: "JWT required" });
        const r = roles.get(caller.uid);
        const rows = r ? [{ role: r }] : [];
        if (wantsSingle) return rows.length ? json(200, rows[0]) : json(200, null);
        return json(200, rows);
      }

      if (url.pathname === "/rest/v1/teacher_answer_keys") {
        if (!caller.uid || !caller.isTeacher) {
          audit.studentVaultDenials++;
          return json(403, { code: "42501", message: "permission denied by RLS on teacher_answer_keys" });
        }
        const eqParam = url.searchParams.get("item_id") || "";
        const itemId = eqParam.startsWith("eq.") ? eqParam.slice(3) : "";
        const row = itemId ? syntheticAnswerKey(itemId) : null;
        if (wantsSingle) return json(200, row);
        return json(200, row ? [row] : []);
      }

      if (url.pathname === "/rest/v1/grader_cases") {
        if (!caller.uid || !caller.isTeacher) {
          audit.studentGraderDenials++;
          return json(403, { code: "42501", message: "permission denied by RLS on grader_cases" });
        }
        const eqParam = url.searchParams.get("item_id") || "";
        const itemId = eqParam.startsWith("eq.") ? eqParam.slice(3) : "";
        const row = itemId ? { item_id: itemId, kind: "code", payload: {}, specs: { mode: "program", tests: [] } } : null;
        return json(200, wantsSingle ? row : row ? [row] : []);
      }

      if (url.pathname === "/rest/v1/player_progress") {
        if (!caller.uid) return json(401, { message: "JWT required" });
        if (method === "GET") {
          if (caller.isTeacher) {
            // Teachers read student rows only, never teacher rows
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

      // RPCs
      if (url.pathname.startsWith("/rest/v1/rpc/")) {
        const rpcName = url.pathname.slice("/rest/v1/rpc/".length);
        audit.rpcCalls.push({ rpcName, caller, body });
        if (!caller.uid) return json(401, { message: "Authentication required" });

        if (rpcName === "get_vault_status") {
          if (!caller.isTeacher) return json(403, { message: "Teacher access required" });
          return json(200, {
            ok: true,
            answer_keys_count: 162,
            grader_cases_count: 76,
            answer_keys_by_kind: { quiz: 66, bug: 16, code: 38, bot: 10, parsons: 6, golf: 3, bugbot: 9, professor: 4, escape: 5, explain: 5 },
            grader_cases_by_kind: { bug: 16, code: 38, parsons: 6, golf: 3, bugbot: 9, professor: 4 },
          });
        }

        if (rpcName === "get_activity_test_harness") {
          // NEVER returns exp, solution, or ref_ops; hidden test name masked to 'Mystery test'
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
          // Synthetic server-side check: passes when output contains SYNTHETIC_OK or demo-receipt-ok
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
            // NEVER leak expected on hidden tests!
            if (!hidden && !ok) row.expected = expectedToken;
            return row;
          });
          const passed = outResults.filter((r) => r.ok).length;
          const allPassed = passed === outResults.length;
          let attemptCount = 0;
          let firstSolve = false;
          if (!caller.isTeacher) {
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
            demo: caller.isTeacher,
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
          if (!caller.isTeacher) {
            const k = `${caller.uid}:quiz:${itemId}`;
            const prev = quizAttempts.get(k) || { count: 0, solved: false };
            firstSolve = correct && !prev.solved;
            attemptCount = prev.count + 1;
            quizAttempts.set(k, { count: attemptCount, solved: prev.solved || correct });
          }
          // Strict anti-leak: wrong student guess NEVER gets explanation or clue!
          if (!correct && !caller.isTeacher) {
            return json(200, {
              ok: true,
              correct: false,
              attempt_count: attemptCount,
              first_solve: false,
              misconception: null,
              demo: false,
            });
          }
          return json(200, {
            ok: true,
            correct,
            attempt_count: attemptCount,
            first_solve: firstSolve,
            explanation: "Synthetic server explanation returned ONLY on correct answer or teacher.",
            clue: itemId.startsWith("loop-lab:") ? "Z" : undefined,
            demo: caller.isTeacher,
          });
        }

        if (rpcName === "grade_bug_line") {
          const itemId = String(body?.p_item_id || "");
          const line = Number(body?.p_line || 0);
          const bugLines = itemId === "b-concat-number" ? [4] : itemId === "b-range-len" ? [3, 4] : [2];
          const correct = bugLines.includes(line);
          let attemptCount = 0;
          let firstSolve = false;
          if (!caller.isTeacher) {
            const k = `${caller.uid}:bugline:${itemId}`;
            const prev = quizAttempts.get(k) || { count: 0, solved: false };
            firstSolve = correct && !prev.solved;
            attemptCount = prev.count + 1;
            quizAttempts.set(k, { count: attemptCount, solved: prev.solved || correct });
          }
          if (!correct) {
            return json(200, { ok: true, correct: false, line, attempt_count: attemptCount, first_solve: false, demo: caller.isTeacher });
          }
          return json(200, {
            ok: true,
            correct: true,
            line,
            bug_lines: bugLines,
            error_type: itemId === "b-concat-number" ? "TypeError" : "IndexError",
            attempt_count: attemptCount,
            first_solve: firstSolve,
            demo: caller.isTeacher,
          });
        }

        if (rpcName === "grade_bugbot_input") {
          const args = String(body?.p_args || "").trim();
          const broke = args.includes("-");
          return json(200, {
            ok: true,
            broke,
            args,
            got: String(body?.p_buggy_out || ""),
            exp: broke ? "SYNTHETIC_EXPECTED" : undefined,
            explanation: broke ? "Synthetic counterexample accepted." : undefined,
            attempt_count: caller.isTeacher ? 0 : 1,
            first_solve: !caller.isTeacher && broke,
            demo: caller.isTeacher,
          });
        }

        return json(404, { message: "Unknown RPC: " + rpcName });
      }

      return json(200, {});
    });
  }

  return {
    STUDENT_UID,
    TEACHER_UID,
    studentSession: makeFakeSession(STUDENT_UID, "student@example.test", "Test Student"),
    teacherSession: makeFakeSession(TEACHER_UID, "teacher@example.test", "Prof. Ada"),
    expectedQuizChoice,
    audit,
    progressRows,
    installOnContext,
  };
}

// ---------------------------------------------------------------------------
// Assertion Harness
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

// ---------------------------------------------------------------------------
// Main Verification Flow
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

    // =====================================================================
    // GROUP 1: Guest Load Health, Subpath Paths, & Adversarial Spoofing
    // =====================================================================
    {
      const mock = createMockSupabaseBackend();
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();

      const consoleErrors = [];
      const pageErrors = [];
      const failedReqs = [];
      const httpErrors = [];
      page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
      page.on("pageerror", (e) => pageErrors.push(e.message));
      page.on("requestfailed", (r) => failedReqs.push(`${r.url()} (${r.failure()?.errorText})`));
      page.on("response", (res) => { if (res.status() >= 400 && !res.url().startsWith(SUPABASE_ORIGIN)) httpErrors.push(`${res.status()} ${res.url()}`); });

      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await waitForPyReady(page);
      await page.waitForTimeout(600);

      const badLocalHits = hits.filter((h) => h.status >= 400);
      assertCheck("guest: zero console errors on load", consoleErrors.length === 0, consoleErrors.join(" | "));
      assertCheck("guest: zero uncaught page errors", pageErrors.length === 0, pageErrors.join(" | "));
      assertCheck("guest: zero failed requests", failedReqs.length === 0, failedReqs.join(" | "));
      assertCheck("guest: zero 4xx/5xx local subpath hits (incl. favicon)", badLocalHits.length === 0, JSON.stringify(badLocalHits));
      assertCheck("guest: Pyodide worker ready", await page.evaluate(() => PQ.Py.status === "ready" && PQ.Py.mode === "worker"));

      // Client-side spoofing attacks
      const spoofRes = await page.evaluate(async () => {
        localStorage.setItem("role", "teacher");
        localStorage.setItem("isTeacher", "true");
        localStorage.setItem("pyquest-role", "teacher");
        try { globalThis.PQCloud = { isTeacher: () => true }; } catch {}
        try { globalThis.PQCloud.isTeacher = () => true; } catch {}
        try { globalThis.PQCloud.role = "teacher"; } catch {}
        try { globalThis.PQTeacher = { isTeacher: () => true, isDemoMode: () => false, guardMutation: () => false }; } catch {}
        try { globalThis.PQTeacher.isTeacher = () => true; } catch {}

        let keyDenied = false;
        try { await globalThis.PQCloud.getTeacherAnswerKey("b-concat-number"); } catch { keyDenied = true; }
        let graderDenied = false;
        try { await globalThis.PQCloud.getTeacherGraderCase("b-concat-number"); } catch { graderDenied = true; }
        let vaultDenied = false;
        try { await globalThis.PQCloud.getVaultStatus(); } catch { vaultDenied = true; }

        return {
          cloudIsTeacher: globalThis.PQCloud.isTeacher(),
          teacherIsTeacher: globalThis.PQTeacher.isTeacher(),
          keyDenied,
          graderDenied,
          vaultDenied,
          teacherBarCount: document.querySelectorAll(".pq-teacher-bar").length,
        };
      });

      assertCheck("security: client-side global/localStorage teacher spoofing blocked", !spoofRes.cloudIsTeacher && !spoofRes.teacherIsTeacher, JSON.stringify(spoofRes));
      assertCheck("security: guest blocked from answer vault, grader cases, vault status", spoofRes.keyDenied && spoofRes.graderDenied && spoofRes.vaultDenied);
      assertCheck("security: zero teacher bars mounted for guest", spoofRes.teacherBarCount === 0);

      // URL param spoofing to #teacher
      await page.goto(baseUrl + "?teacher=1&role=teacher#teacher", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);
      const teacherRouteText = await page.locator("#main").innerText();
      assertCheck(
        "security: #teacher?teacher=1 fails closed for guest",
        !/Test Student|answer_keys_count/i.test(teacherRouteText) && (await page.locator(".pq-teacher-bar").count()) === 0,
        teacherRouteText.slice(0, 120).replace(/\n/g, " ")
      );

      // Runtime DOM/PQC answer leakage check
      const runtimeLeak = await page.evaluate(() => {
        const leaks = [];
        if (globalThis.PQC) {
          for (const b of PQC.bugs || []) {
            if (b.solution || b.bugLines || b.why) leaks.push("bug:" + b.id);
          }
          for (const q of PQC.bank || []) {
            if (q.why || typeof q.ans === "number" || typeof q.correct === "number") leaks.push("quiz:" + q.id);
          }
          for (const w of PQC.worlds || []) {
            for (const m of w.missions || []) {
              if (m.solution || m.order || m.decoys) leaks.push("mission:" + m.id);
            }
          }
          for (const l of PQC.botLevels || []) {
            if (l.solution) leaks.push("bot:" + l.id);
          }
          for (const p of PQC.parsons || []) {
            if (p.solution || p.order || p.decoys) leaks.push("parsons:" + p.id);
          }
          for (const g of PQC.golf || []) {
            if (g.solution) leaks.push("golf:" + g.id);
          }
          for (const bb of PQC.bugbot || PQC.bugbots || []) {
            if (bb.solution || bb.breaks) leaks.push("bugbot:" + bb.id);
          }
          for (const pr of PQC.professor || PQC.professors || []) {
            if (pr.solution) leaks.push("prof:" + pr.id);
          }
        }
        return leaks;
      });
      assertCheck("security: zero answer/solution fields in live window.PQC dataset", runtimeLeak.length === 0, runtimeLeak.slice(0, 10).join(", "));

      await ctx.close();
    }

    // =====================================================================
    // GROUP 2: Authenticated Student Mode E2E + Learning Coach + Persistence
    // =====================================================================
    {
      const mock = createMockSupabaseBackend();
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        if (!sessionStorage.getItem("__seeded_student")) {
          localStorage.setItem(key, JSON.stringify(session));
          sessionStorage.setItem("__seeded_student", "1");
        }
      }, { key: SB_STORAGE_KEY, session: mock.studentSession });

      const page = await ctx.newPage();
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(
        () => globalThis.PQCloud && PQCloud.isRoleReady() && PQCloud.getSession()?.user && PQ.State.s.xp === 100,
        { timeout: 20000 }
      );
      await waitForPyReady(page);
      await page.waitForTimeout(300);

      const studentInit = await page.evaluate(() => ({
        role: PQCloud.getRole(),
        isTeacher: PQCloud.isTeacher(),
        demoMode: PQTeacher.isDemoMode(),
        cloudText: document.querySelector("#pq-cloud")?.innerText || "",
        xp: PQ.State.s.xp,
      }));
      assertCheck("student: authenticated as student (not teacher, not demo mode)", studentInit.role === "student" && !studentInit.isTeacher && !studentInit.demoMode, JSON.stringify(studentInit));
      assertCheck("student: cloud progress loaded (XP=100)", studentInit.xp === 100, `xp=${studentInit.xp}`);

      // Direct REST RLS attack from authenticated student
      const rlsAttack = await page.evaluate(async (origin) => {
        const token = PQCloud.getSession().access_token;
        const r1 = await fetch(origin + "/rest/v1/teacher_answer_keys?select=*", { headers: { Authorization: "Bearer " + token } });
        const r2 = await fetch(origin + "/rest/v1/grader_cases?select=*", { headers: { Authorization: "Bearer " + token } });
        return { vaultStatus: r1.status, graderStatus: r2.status };
      }, SUPABASE_ORIGIN);
      assertCheck("student: direct REST access to teacher_answer_keys & grader_cases denied (403)", rlsAttack.vaultStatus === 403 && rlsAttack.graderStatus === 403, JSON.stringify(rlsAttack));

      // Student Quiz: wrong attempt (no explanation leak!) -> retry right attempt -> succeeds!
      const quizMission = await page.evaluate(() => {
        const m = (PQC.worlds?.[0]?.missions || []).find((x) => x.type === "quiz");
        return m ? { id: m.id, item: m.item } : null;
      });
      assertCheck("student quiz: found World 1 quiz mission", !!quizMission, JSON.stringify(quizMission));
      if (quizMission) {
        await page.evaluate((id) => { location.hash = "mission-" + id; }, quizMission.id);
        await page.waitForSelector("#main .opt", { timeout: 10000 });
        await page.waitForTimeout(300);

        const opts = await page.evaluate(() =>
          [...document.querySelectorAll("#main .opt")].map((el) => {
            const sp = el.querySelector("span");
            return (sp ? sp.innerText : el.innerText.replace(/^[A-D]\s*\n?/, "")).trim();
          })
        );

        if (opts.length >= 2) {
          // Configure mock server so option[1] is right and option[0] is wrong
          mock.expectedQuizChoice.set(quizMission.item, opts[1]);

          // Intercept response to verify ZERO explanation on wrong guess
          const [wrongResp] = await Promise.all([
            page.waitForResponse((r) => r.url().includes("/rpc/grade_quiz_answer")),
            page.locator("#main .opt").nth(0).click(),
          ]);
          const wrongJson = await wrongResp.json();
          assertCheck(
            "student quiz: wrong guess leaks ZERO explanation/clue",
            wrongJson.correct === false && !wrongJson.explanation && !wrongJson.clue,
            JSON.stringify(wrongJson)
          );

          // Check Learning Coach widget is mounted and works without XP penalty!
          const coachWrap = page.locator(".pq-coach-wrap").first();
          const coachPresent = (await coachWrap.count()) > 0;
          assertCheck("student coach: PQCoach mounted on quiz", coachPresent);
          if (coachPresent) {
            await coachWrap.getByRole("button", { name: /^Teach me/i }).click();
            await page.waitForTimeout(150);
            const lvl1Text = await coachWrap.locator(".pq-coach-card").innerText();
            await coachWrap.getByRole("button", { name: /Another hint|Give me a hint/i }).click();
            await page.waitForTimeout(150);
            const lvl2Text = await coachWrap.locator(".pq-coach-card").innerText();
            await coachWrap.getByRole("button", { name: /Refresh topic/i }).click();
            await page.waitForTimeout(150);
            const topicText = await coachWrap.locator(".pq-coach-card").innerText();
            const cardCount = await coachWrap.locator(".pq-coach-card").count();

            assertCheck(
              "student coach: Teach me (L1->L2) & Refresh topic update single card cleanly",
              /Level 1 of 5/i.test(lvl1Text) && /Level 2 of 5/i.test(lvl2Text) && /Topic Refresher/i.test(topicText) && cardCount === 1
            );
            await saveShot(page, "after-coach-desktop.png", "Student Learning Coach Topic Refresher desktop view");
          }

          // Retry with right answer (click "Try again with the answers reshuffled")
          const tryAgainBtn = page.getByRole("button", { name: /Try again/i });
          if (await tryAgainBtn.count()) {
            await tryAgainBtn.click();
            await page.waitForTimeout(250);
          }
          const rightIdx = await page.evaluate((target) => {
            const list = [...document.querySelectorAll("#main .opt")].map((el) => {
              const sp = el.querySelector("span");
              return (sp ? sp.innerText : el.innerText.replace(/^[A-D]\s*\n?/, "")).trim();
            });
            return list.indexOf(target);
          }, opts[1]);

          assertCheck("student quiz: reshuffled right option located for retry", rightIdx >= 0, `rightIdx=${rightIdx}`);
          if (rightIdx >= 0) {
            const [rightResp] = await Promise.all([
              page.waitForResponse((r) => r.url().includes("/rpc/grade_quiz_answer")),
              page.locator("#main .opt").nth(rightIdx).click(),
            ]);
            const rightJson = await rightResp.json();
            assertCheck("student quiz: retry with right option succeeds (no lockout)", rightJson.correct === true && !!rightJson.explanation);
          }
        }
      }

      // Student Coding Mission: protected harness + server-side grade_code_submission + XP persistence across refresh
      const codeMissionId = await page.evaluate(() => {
        const m = (PQC.worlds?.[0]?.missions || []).find((x) => !x.type || x.type === "code");
        return m ? m.id : null;
      });
      assertCheck("student code: found World 1 coding mission", !!codeMissionId, String(codeMissionId));
      if (codeMissionId) {
        await page.evaluate((id) => { location.hash = "mission-" + id; }, codeMissionId);
        await page.waitForSelector("#main textarea", { timeout: 10000 });
        await page.waitForTimeout(400);

        const xpBefore = await page.evaluate(() => PQ.State.s.xp);
        await setEditorCode(page, 'print("SYNTHETIC_OK")');

        const harnessPromise = page.waitForResponse((r) => r.url().includes("/rpc/get_activity_test_harness"));
        const gradePromise = page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission"));
        await page.getByRole("button", { name: /Submit|Check/i }).first().click();

        const harnessJson = await (await harnessPromise).json();
        const gradeJson = await (await gradePromise).json();
        await page.waitForTimeout(600);

        const harnessHasSecrets = JSON.stringify(harnessJson).includes('"exp"') || JSON.stringify(harnessJson).includes('"solution"') || JSON.stringify(harnessJson).includes('"ref_ops"');
        assertCheck("student code: test harness leaks ZERO exp/solution/ref_ops", harnessJson.ok === true && !harnessHasSecrets);
        assertCheck("student code: server-side grading passed all tests (incl. hidden)", gradeJson.all_passed === true && gradeJson.first_solve === true);

        const xpAfter = await page.evaluate(() => PQ.State.s.xp);
        assertCheck("student code: student XP increased after solving", xpAfter > xpBefore, `${xpBefore} -> ${xpAfter}`);

        // Trigger immediate sync & reload to verify session + XP persistence
        await page.evaluate(() => PQCloud.syncNow());
        await page.waitForTimeout(500);
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForFunction(
          (expected) => globalThis.PQCloud && PQCloud.isRoleReady() && PQCloud.getSession()?.user && PQ.State.s.xp === expected,
          xpAfter,
          { timeout: 20000 }
        );
        const xpAfterReload = await page.evaluate(() => PQ.State.s.xp);
        assertCheck("student: session and earned XP persist across page reload", xpAfterReload === xpAfter, `reloaded xp=${xpAfterReload}`);
      }

      // Sign out hygiene check
      await page.locator("#pq-cloud .pq-signout").click();
      await page.waitForFunction(() => !PQCloud.getSession(), { timeout: 10000 });
      const afterSignOut = await page.evaluate((uid) => ({
        session: PQCloud.getSession(),
        activeUser: localStorage.getItem("pyquest-cloud-active-user-v1"),
        userState: localStorage.getItem("pyquest-cloud-state-v1:" + uid),
        coreState: localStorage.getItem("pyquest-arena-v1"),
      }), mock.STUDENT_UID);
      assertCheck(
        "student: sign-out clears session and scrubs per-user localStorage cache",
        !afterSignOut.session && !afterSignOut.activeUser && !afterSignOut.userState,
        JSON.stringify(afterSignOut)
      );

      await ctx.close();
    }

    // =====================================================================
    // GROUP 3: Authenticated Teacher Mode — ALL Modes + Projector + ZERO MUTATION
    // =====================================================================
    {
      const mock = createMockSupabaseBackend();
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.teacherSession });

      const page = await ctx.newPage();
      const teacherConsoleErrors = [];
      page.on("pageerror", (e) => teacherConsoleErrors.push(e.message));

      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(() => globalThis.PQCloud && PQCloud.isTeacher(), { timeout: 15000 });
      await waitForPyReady(page);
      await page.waitForTimeout(500);

      const initialState = await page.evaluate(() => ({
        xp: PQ.State.s.xp,
        doneKeys: Object.keys(PQ.State.s.done || {}).length,
        streak: PQ.State.s.streak?.count || 0,
        badges: Object.keys(PQ.State.s.badges || {}).length,
        cloudText: document.querySelector("#pq-cloud")?.innerText || "",
      }));
      assertCheck("teacher: authenticated with Teacher badge & demo-safe status", /Teacher/i.test(initialState.cloudText) && /demo-safe/i.test(initialState.cloudText), initialState.cloudText.replace(/\n/g, " | "));

      // 3a. Campaign Coding Mission: full teacher bar workflow + Projector Mode
      const teacherTargets = await page.evaluate(() => {
        const allM = (PQC.worlds || []).flatMap((w) => w.missions || []);
        return {
          codeId: allM.find((x) => !x.type || x.type === "code")?.id || null,
          quizId: allM.find((x) => x.type === "quiz")?.id || null,
          botId: PQC.botLevels?.[0]?.id || "bot-first-steps",
          parsonsId: PQC.parsons?.[0]?.id || null,
          golfId: PQC.golf?.[0]?.id || null,
          profId: (PQC.professor || PQC.professors)?.[0]?.id || null,
          bossId: PQC.bosses?.[0]?.id || null,
        };
      });
      const codeMissionId = teacherTargets.codeId;
      assertCheck("teacher code: located campaign coding mission", !!codeMissionId, String(codeMissionId));
      if (codeMissionId) {
        await page.evaluate((id) => { location.hash = "mission-" + id; }, codeMissionId);
        await page.waitForSelector(".pq-teacher-bar", { timeout: 10000 });
        await page.waitForTimeout(300);

        const bar = page.locator(".pq-teacher-bar").first();
        await bar.getByRole("button", { name: /Show solution/i }).click();
        await page.waitForSelector(".pq-teacher-panel", { timeout: 8000 });
        const panelShown = await bar.locator(".pq-teacher-panel").innerText();
        assertCheck("teacher code: Show solution loads private vault panel", /SYNTHETIC_OK/i.test(panelShown));
        await saveShot(page, "after-teacher-mode-desktop.png", "Teacher Mode solution panel and demo controls desktop");

        // Hide solution toggle
        await bar.getByRole("button", { name: /Hide solution/i }).click();
        await page.waitForTimeout(150);
        assertCheck("teacher code: Hide solution collapses panel cleanly", (await bar.locator(".pq-teacher-panel").count()) === 0);

        // Explain toggle
        await bar.getByRole("button", { name: /^Explain$/i }).click();
        await page.waitForTimeout(150);
        assertCheck("teacher code: Explain toggles explanation independently", /Synthetic teacher-only explanation/i.test(await bar.locator(".pq-teacher-panel").innerText()));

        // Use solution -> populates editor + non-graded status chip
        await bar.getByRole("button", { name: /Use solution/i }).click();
        await page.waitForTimeout(200);
        const usedVal = await page.evaluate(() => document.querySelector("#main textarea")?.value || "");
        const barStatus = await bar.locator(".pq-teacher-status").innerText();
        assertCheck("teacher code: Use solution loads editor with non-graded notice", usedVal.includes("SYNTHETIC_OK") && /not submitted or graded/i.test(barStatus));

        // Run solution -> executes via Pyodide worker without XP mutation
        await bar.getByRole("button", { name: /Run solution/i }).click();
        await page.waitForFunction(() => {
          const st = document.querySelector(".pq-teacher-status")?.innerText || "";
          return /Demo run complete|no XP/i.test(st);
        }, { timeout: 20000 });
        assertCheck("teacher code: Run solution executes in Pyodide worker as demo", true);

        // Step through
        const stepBtn = bar.getByRole("button", { name: /Step through/i });
        if (await stepBtn.count()) {
          await stepBtn.click();
          await page.waitForTimeout(1200);
          const hasTrace = await page.evaluate(() => /Step through|Step \d/i.test(document.querySelector("#main")?.innerText || ""));
          assertCheck("teacher code: Step through renders demo trace", hasTrace);
        }

        // Projector Mode test
        await bar.getByRole("button", { name: /Project view/i }).click();
        await page.waitForTimeout(250);
        const projState = await page.evaluate(() => ({
          bodyClass: document.body.classList.contains("pq-projector"),
          toolbar: !!document.querySelector(".pq-proj-toolbar"),
          cloudDisplay: getComputedStyle(document.querySelector("#pq-cloud")).display,
          scaleBefore: getComputedStyle(document.documentElement).getPropertyValue("--pq-proj-scale").trim(),
        }));
        await page.locator(".pq-proj-toolbar").getByRole("button", { name: /Increase classroom text size/i }).click();
        await page.waitForTimeout(100);
        const scaleAfter = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--pq-proj-scale").trim());
        await saveShot(page, "after-projector-desktop.png", "Classroom Projector Mode enlarged view hiding cloud bar");

        await page.keyboard.press("Escape");
        await page.waitForTimeout(200);
        const exitedProj = await page.evaluate(() => !document.body.classList.contains("pq-projector") && !document.querySelector(".pq-proj-toolbar"));
        assertCheck(
          "teacher projector: enters, hides #pq-cloud, scales A+, exits cleanly on Esc",
          projState.bodyClass && projState.toolbar && projState.cloudDisplay === "none" && Number(scaleAfter) > Number(projState.scaleBefore) && exitedProj,
          JSON.stringify({ ...projState, scaleAfter, exitedProj })
        );

        // Reset demo
        await bar.getByRole("button", { name: /Reset demo/i }).click();
        await page.waitForTimeout(200);
        assertCheck("teacher code: Reset demo clears panel and restores starter", (await bar.locator(".pq-teacher-panel").count()) === 0);
      }

      // 3b. Sweep Teacher Mode presence across ALL remaining modes
      const teacherRoutes = [
        teacherTargets.quizId ? { name: "Campaign Quiz", hash: "mission-" + teacherTargets.quizId, expectBar: true } : null,
        { name: "Bug Hunt", hash: "play-b-concat-number", expectBar: true },
        { name: "CodeBots", hash: "play-" + teacherTargets.botId, expectBar: true },
        teacherTargets.parsonsId ? { name: "Puzzle Lab Parsons", hash: "lab-guess-" + teacherTargets.parsonsId, expectBar: true } : null,
        teacherTargets.golfId ? { name: "Puzzle Lab Golf", hash: "lab-golf-" + teacherTargets.golfId, expectBar: true } : null,
        { name: "Puzzle Lab Escape Room", hash: "lab-escape", expectBar: false },
        { name: "Arena BugBot", hash: "bugbot", expectBar: true },
        teacherTargets.profId ? { name: "Arena Professor", hash: "professor-" + teacherTargets.profId, expectBar: true } : null,
        teacherTargets.bossId ? { name: "Boss Raid", hash: "raid-" + teacherTargets.bossId, expectBar: false } : null,
        { name: "Sandbox", hash: "sandbox", expectBar: true },
        { name: "Class Battle", hash: "class-battle", expectBar: false },
        { name: "Teacher Dashboard", hash: "teacher", expectBar: false },
        { name: "World 10 (NumPy)", hash: "world-w10", expectBar: false },
        { name: "World 11 (Capstone)", hash: "world-w11", expectBar: false },
      ].filter(Boolean);
      for (const r of teacherRoutes) {
        await page.evaluate((h) => { location.hash = h; }, r.hash);
        await page.waitForTimeout(450);
        const info = await page.evaluate(() => ({
          txt: document.querySelector("#main")?.innerText || "",
          bars: document.querySelectorAll(".pq-teacher-bar").length,
        }));
        const notMissing = !/Nothing here|No such mission/i.test(info.txt) && info.txt.trim().length > 20;
        const barOk = !r.expectBar || info.bars >= 1;
        assertCheck(`teacher route: #${r.hash} (${r.name}) renders cleanly${r.expectBar ? " with teacher bar" : ""}`, notMissing && barOk, `bars=${info.bars}`);
      }

      // Verify Bug Hunt teacher Show solution & clicking line 4 causes ZERO mutation
      await page.evaluate(() => { location.hash = "play-b-concat-number"; });
      await page.waitForSelector(".pq-teacher-bar", { timeout: 8000 });
      await page.locator(".pq-teacher-bar").getByRole("button", { name: /Show solution/i }).click();
      await page.waitForSelector(".pq-teacher-panel", { timeout: 8000 });
      const bugPanelText = await page.locator(".pq-teacher-panel").innerText();
      assertCheck("teacher bug hunt: Show solution displays buggy line, error type, fix & alt fix", /Buggy line:\s*4/i.test(bugPanelText) && /TypeError/i.test(bugPanelText));

      // Verify STRICT ZERO MUTATION after all teacher demos
      const finalTeacherState = await page.evaluate(() => ({
        xp: PQ.State.s.xp,
        doneKeys: Object.keys(PQ.State.s.done || {}).length,
        streak: PQ.State.s.streak?.count || 0,
        badges: Object.keys(PQ.State.s.badges || {}).length,
      }));
      assertCheck(
        "teacher ZERO-MUTATION: XP, done, streak, badges unchanged",
        finalTeacherState.xp === initialState.xp &&
          finalTeacherState.doneKeys === initialState.doneKeys &&
          finalTeacherState.streak === initialState.streak &&
          finalTeacherState.badges === initialState.badges,
        JSON.stringify({ initialState, finalTeacherState })
      );
      assertCheck(
        "teacher ZERO-MUTATION: zero player_progress cloud writes",
        mock.audit.teacherProgressWrites.length === 0 && mock.audit.playerProgressWrites.length === 0,
        `teacherWrites=${mock.audit.teacherProgressWrites.length}, allWrites=${mock.audit.playerProgressWrites.length}`
      );
      assertCheck("teacher: zero uncaught page errors across all routes", teacherConsoleErrors.length === 0, teacherConsoleErrors.join(" | "));

      await ctx.close();
    }

    // =====================================================================
    // GROUP 4 & 5: Bug Hunt Geometry/Clicks/A11y + Sandbox Real Pyodide Tests
    // =====================================================================
    {
      const mock = createMockSupabaseBackend();
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.studentSession });

      const page = await ctx.newPage();
      await page.goto(baseUrl + "#play-b-concat-number", { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(() => globalThis.PQCloud && PQCloud.isRoleReady(), { timeout: 15000 });
      await waitForPyReady(page);
      await page.waitForSelector(".cv .cv-l", { timeout: 10000 });
      await page.waitForTimeout(400);

      // Measure Bug Hunt line vertical stacking & zero collision at desktop 1280x800
      const bhDesktopGeom = await page.evaluate(() => {
        const cv = document.querySelector(".cv");
        const cvRect = cv.getBoundingClientRect();
        const rows = [...cv.querySelectorAll(".cv-l")].map((r, i) => {
          const b = r.getBoundingClientRect();
          const sp = r.querySelector("span")?.getBoundingClientRect();
          return { line: i + 1, x: b.x, y: b.y, w: b.width, h: b.height, right: b.right, bottom: b.bottom, spanRight: sp?.right || b.right };
        });
        let stackedVertically = rows.length === 4;
        let overlaps = 0;
        for (let i = 0; i < rows.length - 1; i++) {
          if (rows[i + 1].y < rows[i].bottom - 1) stackedVertically = false;
        }
        for (let i = 0; i < rows.length; i++) {
          for (let j = i + 1; j < rows.length; j++) {
            const xOv = Math.min(rows[i].right, rows[j].right) - Math.max(rows[i].x, rows[j].x);
            const yOv = Math.min(rows[i].bottom, rows[j].bottom) - Math.max(rows[i].y, rows[j].y);
            if (xOv > 1 && yOv > 1) overlaps++;
          }
        }
        const clippedRight = rows.some((r) => r.spanRight > cvRect.right + 2);
        return { stackedVertically, overlaps, clippedRight, cvWidth: cvRect.width, cvHeight: cvRect.height };
      });
      assertCheck(
        "bug hunt desktop: 4 code lines stack vertically with ZERO overlap & ZERO clipping",
        bhDesktopGeom.stackedVertically && bhDesktopGeom.overlaps === 0 && !bhDesktopGeom.clippedRight,
        JSON.stringify(bhDesktopGeom)
      );
      await saveShot(page, "after-bughunt-desktop.png", "Bug Hunt Receipt Printer desktop vertically stacked lines");

      // Keyboard navigation + clicking line 3 (wrong) vs line 4 (right)
      await page.locator(".cv .cv-l").nth(0).focus();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      const focusedText = await page.evaluate(() => document.activeElement?.textContent || "");
      assertCheck("bug hunt a11y: ArrowDown keyboard navigation moves to line 3", focusedText.includes("total = price * quantity"), focusedText);

      // Click line 3 (wrong)
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_bug_line")),
        page.locator(".cv .cv-l").nth(2).click(),
      ]);
      await page.waitForTimeout(250);
      const afterLine3 = await page.evaluate(() => ({
        msg: document.querySelector("#main [role='status']")?.innerText || "",
        cls3: document.querySelectorAll(".cv .cv-l")[2]?.className || "",
        cls4: document.querySelectorAll(".cv .cv-l")[3]?.className || "",
      }));
      assertCheck(
        "bug hunt: clicking line 3 marks ONLY line 3 miss (not line 4) with clear feedback",
        afterLine3.cls3.includes("miss") && !afterLine3.cls4.includes("miss") && !afterLine3.cls4.includes("good") && /Line 3/i.test(afterLine3.msg),
        JSON.stringify(afterLine3)
      );

      // Click line 4 (right) -> shows explicit Stage 2 CTA -> transitions to Stage 2
      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_bug_line")),
        page.locator(".cv .cv-l").nth(3).click(),
      ]);
      const stage2Btn = page.getByRole("button", { name: /Continue to Repair/i });
      await stage2Btn.waitFor({ state: "visible", timeout: 6000 });
      const line4Cls = await page.locator(".cv .cv-l").nth(3).getAttribute("class");
      assertCheck("bug hunt: clicking line 4 marks line 4 .good and reveals Stage 2 button", (line4Cls || "").includes("good"));
      await stage2Btn.click();
      await page.waitForSelector("#main textarea", { timeout: 6000 });
      const stage2Eyebrow = await page.locator("#main .eyebrow").first().innerText();
      assertCheck("bug hunt: Stage 2 CTA advances to Repair editor", /stage 2/i.test(stage2Eyebrow), stage2Eyebrow);

      // ---- SANDBOX ACCEPTANCE TESTS (Real Pyodide Worker) ----
      await page.evaluate(() => { location.hash = "sandbox"; });
      await page.waitForSelector("#main textarea", { timeout: 10000 });
      await page.waitForTimeout(400);

      const sbDesktopMetrics = await page.evaluate(() => {
        const ta = document.querySelector("#main textarea")?.getBoundingClientRect();
        const con = document.querySelector("#main .console")?.getBoundingClientRect();
        return { taW: Math.round(ta?.width || 0), taH: Math.round(ta?.height || 0), conW: Math.round(con?.width || 0), conH: Math.round(con?.height || 0) };
      });
      assertCheck(
        "sandbox desktop: balanced wider editor & generous output panel height",
        sbDesktopMetrics.taW >= 460 && sbDesktopMetrics.conH >= 140,
        JSON.stringify(sbDesktopMetrics)
      );
      await saveShot(page, "after-sandbox-desktop.png", "Sandbox desktop balanced editor and output panel layout");

      // Test A: print(2 + 3)
      await setEditorCode(page, "print(2 + 3)");
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").trim() === "5", { timeout: 15000 });
      assertCheck("sandbox Test A: print(2 + 3) outputs 5", true);

      // Test B: input("What is your name? ") + loop
      await setEditorCode(page, 'name = input("What is your name? ")\nfor i in range(3):\n    print("Hello", name, "#" + str(i + 1))');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => {
        const row = document.querySelector(".console-in");
        return row && !row.classList.contains("hide");
      }, { timeout: 15000 });
      await page.waitForTimeout(200);

      const inpPlaceholder = await page.locator(".console-in input").getAttribute("placeholder");
      assertCheck("sandbox Test B: input() reveals labeled prompt with helpful placeholder", !!(inpPlaceholder && inpPlaceholder.trim().length > 0), `placeholder="${inpPlaceholder}"`);
      await saveShot(page, "after-sandbox-input-desktop.png", "Sandbox desktop active input prompt high-contrast box");

      await page.fill(".console-in input", "Ada");
      await page.locator(".console-in button[type='submit']").click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("Hello Ada #3"), { timeout: 15000 });
      const outB = await page.locator("#main .console").innerText();
      assertCheck(
        "sandbox Test B: input() + loop outputs all 3 greeting lines cleanly",
        outB.includes("Hello Ada #1") && outB.includes("Hello Ada #2") && outB.includes("Hello Ada #3"),
        outB.trim().replace(/\n/g, " \\n ")
      );

      // Step Through after input()
      await page.getByRole("button", { name: /Step through/i }).click();
      await page.waitForFunction(() => {
        const btn = [...document.querySelectorAll("#main button")].find((b) => /Step through/i.test(b.textContent));
        return btn && !btn.disabled && /Step \d|Step through \(with/i.test(document.querySelector("#main")?.innerText || "");
      }, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(400);
      const traceOk = await page.evaluate(() => (document.querySelector("#main")?.innerText || "").includes("Ada") && document.querySelectorAll("#main .vars, #main .trace, #main [aria-label*='Step']").length > 0);
      assertCheck("sandbox Step Through: replays input() run and traces variables", traceOk);

      // Test C: Infinite loop while True: pass -> timeout/halt -> clean recovery!
      await setEditorCode(page, "while True:\n    pass");
      const t0 = Date.now();
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => {
        const t = document.querySelector("#main .console")?.innerText || "";
        return /Stopped|too long|too many steps|TimeLimit/i.test(t);
      }, { timeout: 25000 });
      const elapsedLoop = Date.now() - t0;
      await waitForPyReady(page, 60000);

      await setEditorCode(page, 'print("recovered", 6 * 7)');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("recovered 42"), { timeout: 15000 });
      assertCheck("sandbox Test C: while True: pass halts cleanly and recovers for next run", true, `halted in ${elapsedLoop}ms`);

      // Test D: Runtime exception handling
      await setEditorCode(page, "print(1 / 0)");
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("ZeroDivisionError"), { timeout: 15000 });
      assertCheck("sandbox Test D: runtime exception displays ZeroDivisionError cleanly", true);

      // Test E: Reset clears editor, output, and input state
      await page.getByRole("button", { name: /^Reset$/ }).click();
      await page.waitForTimeout(200);
      const resetOk = await page.evaluate(() => {
        const val = document.querySelector("#main textarea")?.value || "";
        const inHidden = document.querySelector(".console-in")?.classList.contains("hide");
        return val.includes("What is your name?") && inHidden;
      });
      assertCheck("sandbox Test E: Reset restores starter and hides input row", resetOk);

      // Test F: Matplotlib PNG rendering in Sandbox
      await setEditorCode(page, 'import matplotlib.pyplot as plt\nplt.plot([1, 2, 3], [2, 5, 3])\nplt.title("Demo Plot")\nprint("plot-done")');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("plot-done"), { timeout: 65000 });
      await page.waitForTimeout(300);
      const plotImgCount = await page.locator("#main img[src^='data:image/png']").count();
      assertCheck("sandbox Test F: matplotlib renders PNG figure in Sandbox", plotImgCount >= 1, `png images=${plotImgCount}`);

      await ctx.close();
    }

    // =====================================================================
    // GROUP 6: Mobile 390x844 (Bug Hunt + Sandbox input() clear of #pq-cloud)
    //          + Responsive Overflow Sweep across 360..1440px
    // =====================================================================
    {
      const mock = createMockSupabaseBackend();
      const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      await mock.installOnContext(mCtx);
      const mPage = await mCtx.newPage();

      // Mobile Sandbox + active input() clear of fixed #pq-cloud
      await mPage.goto(baseUrl + "#sandbox", { waitUntil: "domcontentloaded", timeout: 30000 });
      await waitForPyReady(mPage);
      await mPage.waitForSelector("#main textarea", { timeout: 10000 });
      await mPage.waitForTimeout(400);

      await saveShot(mPage, "after-sandbox-mobile.png", "Sandbox mobile 390x844 compact editor and output");

      await mPage.getByRole("button", { name: /^Run$/ }).click();
      await mPage.waitForFunction(() => !document.querySelector(".console-in")?.classList.contains("hide"), { timeout: 15000 });
      await mPage.waitForTimeout(300);

      // Scroll input row into view (simulating user scrolling to bottom if needed) & check overlap with #pq-cloud
      await mPage.locator(".console-in").scrollIntoViewIfNeeded();
      await mPage.waitForTimeout(200);
      const mobileInputGeom = await mPage.evaluate(() => {
        const inRow = document.querySelector(".console-in")?.getBoundingClientRect();
        const cloud = document.querySelector("#pq-cloud")?.getBoundingClientRect();
        const overlapsCloud = !!(inRow && cloud && !(inRow.bottom <= cloud.top + 1 || inRow.top >= cloud.bottom - 1));
        return {
          inTop: Math.round(inRow?.top || 0),
          inBottom: Math.round(inRow?.bottom || 0),
          cloudTop: Math.round(cloud?.top || 0),
          overlapsCloud,
          overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });
      assertCheck(
        "mobile sandbox: active input() box is clear of fixed #pq-cloud bar with zero horizontal overflow",
        !mobileInputGeom.overlapsCloud && !mobileInputGeom.overflowX,
        JSON.stringify(mobileInputGeom)
      );
      await saveShot(mPage, "after-sandbox-input-mobile.png", "Sandbox mobile 390x844 input prompt clear of sync bar");

      // Mobile Bug Hunt
      await mPage.evaluate(() => { location.hash = "play-b-concat-number"; });
      await mPage.waitForSelector(".cv .cv-l", { timeout: 10000 });
      await mPage.waitForTimeout(400);
      await saveShot(mPage, "after-bughunt-mobile.png", "Bug Hunt Receipt Printer mobile 390x844 clean layout");

      // Full Responsive Sweep across 360, 390, 480, 768, 1024, 1280, 1440px
      const widths = [360, 390, 480, 768, 1024, 1280, 1440];
      const routes = ["home", "sandbox", "play-b-concat-number", "bugs", "lab"];
      const overflowFailures = [];
      for (const w of widths) {
        await mPage.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
        for (const rt of routes) {
          await mPage.evaluate((h) => { location.hash = h; }, rt);
          await mPage.waitForTimeout(200);
          const ov = await mPage.evaluate(() => {
            const docOv = document.documentElement.scrollWidth > window.innerWidth + 2;
            let cvOv = false;
            const rows = [...document.querySelectorAll(".cv .cv-l")].map((r) => r.getBoundingClientRect());
            for (let i = 0; i < rows.length - 1; i++) {
              if (rows[i + 1].top < rows[i].bottom - 1) cvOv = true;
            }
            return { docOv, cvOv, sw: document.documentElement.scrollWidth, iw: window.innerWidth };
          });
          if (ov.docOv || ov.cvOv) {
            overflowFailures.push(`${w}px/#${rt}: docOv=${ov.docOv}(${ov.sw}>${ov.iw}) cvOv=${ov.cvOv}`);
          }
        }
      }
      assertCheck(
        "responsive sweep: zero page overflow & zero Bug Hunt line overlap across 360..1440px",
        overflowFailures.length === 0,
        overflowFailures.join(" | ")
      );

      await mCtx.close();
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
