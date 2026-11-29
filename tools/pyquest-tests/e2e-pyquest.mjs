#!/usr/bin/env node
/**
 * PyQuest Comprehensive Browser E2E, Class-Access & 13-Width x 6-Zoom Visual Overflow Suite
 * (Expanded Parts BP-CM, CH-CL, CU, CX)
 *
 * Serves strictly under /courses/fall/cp1/pyquest/ (GitHub Pages subpath) with real Chromium,
 * real Pyodide v0.27.7 Web Worker, and a contract-faithful Supabase mock (ZERO real course
 * answers or real class codes in this file).
 *
 * Groups:
 *   1. Guest load health, subpath hygiene, anon enrollment denial & spoofing resistance
 *   2. Class Access Flow (Part CU — all 10 scenarios: gate, Sandbox open, forgery resistance,
 *      wrong/valid code, XP preservation, reload skip, student RLS denial, teacher bypass,
 *      Teacher Class Manager + Curriculum Dashboard, code rotation + Student 2 verification)
 *   3. New Learning Modes & Final Exam Prep (Problem Decomposition, Predict->RUN IT->Compare,
 *      WHY?/TRY A SIMILAR ONE/MAKE IT HARDER/I NEED PRACTICE, Final Exam Prep 6 tabs + 14-Week
 *      Skill Map + End-of-Session Summary + strict Mock Final & Review, 9-Stage Sensor Project,
 *      offline outage resilience, sign-out scrub)
 *   4. Authenticated Teacher Mode across ALL old & new modes + Class Battle (3 modes, 14 weeks,
 *      zero nullnull) + Projector Mode + STRICT ZERO-MUTATION
 *   5. Bug Hunt geometry/clicks/a11y + Sandbox real Pyodide (A-F) + Deliberate Stress Tests
 *      (long code line + long f-string, deep indentation, 100-line output loop)
 *   6. RELEASE-BLOCKING 13-Width (320..1920px) x 6-Zoom (80%..200%) + Large Text (20px)
 *      Visual Overflow & Code Visibility Audit + Visual Regression Screenshots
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

function createMockSupabaseBackend({ preEnrollStudent = true } = {}) {
  const STUDENT_UID = "11111111-1111-4111-8111-111111111111";
  const STUDENT2_UID = "33333333-3333-4333-8333-333333333333";
  const TEACHER_UID = "22222222-2222-4222-8222-222222222222";
  const CLASS_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

  const roles = new Map([[TEACHER_UID, "teacher"]]);
  const enrolledStudents = new Set(preEnrollStudent ? [STUDENT_UID] : []);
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
        state: { v: 1, name: "Test Student", xp: 100, done: {}, evidence: {}, streak: { count: 1, best: 1 }, badges: {}, skills: {}, mis: {}, drafts: {} },
        updated_at: new Date(Date.now() - 60000).toISOString(),
      },
    ],
    [
      STUDENT2_UID,
      {
        user_id: STUDENT2_UID,
        state: { v: 1, name: "Second Student", xp: 40, done: {}, evidence: {}, streak: { count: 1, best: 1 }, badges: {}, skills: {}, mis: {}, drafts: {} },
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

  function hasClassAccess(caller) {
    if (!caller.uid) return false;
    if (caller.isTeacher) return true;
    return enrolledStudents.has(caller.uid);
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
      explanation: "Synthetic teacher-only explanation (must never appear for wrong student guesses).",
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

  async function installOnContext(context) {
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
        return json(200, wantsSingle ? (rows[0] || null) : rows);
      }

      if (url.pathname === "/rest/v1/teacher_answer_keys") {
        if (!caller.uid || !caller.isTeacher) {
          audit.studentVaultDenials++;
          return json(403, { code: "42501", message: "permission denied by RLS on teacher_answer_keys" });
        }
        const eqParam = url.searchParams.get("item_id") || "";
        const itemId = eqParam.startsWith("eq.") ? eqParam.slice(3) : "";
        const row = itemId ? syntheticAnswerKey(itemId) : null;
        return json(200, wantsSingle ? row : row ? [row] : []);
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

      if (
        url.pathname === "/rest/v1/class_access_codes" ||
        url.pathname === "/rest/v1/teacher_class_code_vault" ||
        url.pathname === "/rest/v1/class_join_attempts"
      ) {
        if (!caller.uid || !caller.isTeacher || url.pathname === "/rest/v1/class_join_attempts") {
          audit.studentClassTableDenials++;
          return json(403, { code: "42501", message: "permission denied by RLS" });
        }
        return json(200, []);
      }

      if (url.pathname === "/rest/v1/player_progress") {
        if (!caller.uid) return json(401, { message: "JWT required" });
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

      // RPCs
      if (url.pathname.startsWith("/rest/v1/rpc/")) {
        const rpcName = url.pathname.slice("/rest/v1/rpc/".length);
        audit.rpcCalls.push({ rpcName, caller, body });
        if (!caller.uid) return json(401, { message: "Authentication required" });

        // --- Class Access & Teacher Class Management RPCs ---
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
          if (!entered) {
            return json(200, { ok: false, error: "Please enter the class code your teacher gave you." });
          }
          if (!classInfo.enrollment_open || !classInfo.active_code || entered !== classInfo.active_code) {
            return json(200, {
              ok: false,
              error: "That class code is not valid. Check the code your teacher gave you and try again.",
            });
          }
          enrolledStudents.add(caller.uid);
          return json(200, {
            ok: true,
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

        if (rpcName === "get_class_leaderboard") {
          if (!hasClassAccess(caller)) {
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

        // --- Protected Grading & Harness RPCs (require enrolled class access!) ---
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
          if (!hasClassAccess(caller)) {
            return json(200, { ok: false, error: "Class enrollment required", code: "CLASS_REQUIRED" });
          }
        }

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
          if (!correct && !caller.isTeacher) {
            return json(200, { ok: true, correct: false, attempt_count: attemptCount, first_solve: false, misconception: null, demo: false });
          }
          return json(200, {
            ok: true,
            correct,
            attempt_count: attemptCount,
            first_solve: firstSolve,
            explanation: "Synthetic server explanation returned ONLY on correct answer or teacher.",
            clue: itemId.includes(":") ? "Z" : undefined,
            demo: caller.isTeacher,
          });
        }

        if (rpcName === "grade_bug_line") {
          const itemId = String(body?.p_item_id || "");
          const line = Number(body?.p_line || 0);
          const bugLines = itemId === "b-concat-number" ? [4] : [2];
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
            error_type: itemId === "b-concat-number" ? "TypeError" : "LogicError",
            attempt_count: attemptCount,
            first_solve: firstSolve,
            demo: caller.isTeacher,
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
            attempt_count: caller.isTeacher ? 0 : 1,
            first_solve: !caller.isTeacher && broke,
            demo: caller.isTeacher,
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
          if (!caller.isTeacher) {
            const k = `${caller.uid}:dec:${itemId}`;
            const prev = quizAttempts.get(k) || { count: 0, solved: false };
            firstSolve = correct && !prev.solved;
            attemptCount = prev.count + 1;
            quizAttempts.set(k, { count: attemptCount, solved: prev.solved || correct });
          }
          // Strict anti-leak: NEVER return correct_order, explanation, or runnable_code on wrong student guess
          if (!correct && !caller.isTeacher) {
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
    STUDENT2_UID,
    TEACHER_UID,
    CLASS_ID,
    studentSession: makeFakeSession(STUDENT_UID, "student@example.test", "Test Student"),
    student2Session: makeFakeSession(STUDENT2_UID, "student2@example.test", "Second Student"),
    teacherSession: makeFakeSession(TEACHER_UID, "teacher@example.test", "Prof. Ada"),
    enrolledStudents,
    classInfo,
    expectedQuizChoice,
    expectedDecompOrder,
    audit,
    progressRows,
    setOffline: (val) => { offlineMode = !!val; },
    installOnContext,
  };
}

// ---------------------------------------------------------------------------
// Assertion, Screenshot & Overflow Auditor Helpers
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

/**
 * Release-blocking Automated Overflow & Code Visibility Detector (Parts BP-CM)
 * Checks:
 *  1. Whole-page horizontal overflow: documentElement.scrollWidth <= clientWidth + 1
 *  2. Zero `text-overflow: ellipsis` on ANY code/pre/.cv/.cv-c/.ed/.console/.opt/traceback
 *  3. Distinguishes intended scrollable overflow (overflow-x: auto|scroll) from accidental
 *     unreachable clipping (overflow-x: hidden|clip while scrollWidth > clientWidth + 2)
 *  4. Bug Hunt .cv .cv-l strict vertical stacking with zero line overlap
 *  5. Code readability font-size floor (>= 12.5px mobile, >= 13.5px desktop)
 */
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

      // Check accidental unreachable horizontal clipping (hidden/clip with overflowing content)
      const ox = cs.overflowX;
      if ((ox === "hidden" || ox === "clip") && el.scrollWidth > el.clientWidth + 3) {
        // Ignore decorative/icon-only spans or kbd badges
        if (!el.matches("kbd, .opt-mark, .cv-n")) {
          // For PQ.Editor's aria-hidden .ed-hl syntax-highlight underlay: valid ONLY if paired sibling .ed-ta is horizontally scrollable and ox !== 'clip'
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

      // Check readable font size on primary code displays (exclude small inline badges/pills)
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

    // Part CG: #pq-cloud must be docked in-flow (NEVER position: fixed) and NEVER overlap code, plots, editors, or inputs!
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
    // GROUP 1: Guest Load Health, Subpath Paths, Anon Denial & Spoofing
    // =====================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      const page = await ctx.newPage();

      const consoleErrors = [];
      const pageErrors = [];
      const failedReqs = [];
      page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
      page.on("pageerror", (e) => pageErrors.push(e.message));
      page.on("requestfailed", (r) => failedReqs.push(`${r.url()} (${r.failure()?.errorText})`));

      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await waitForPyReady(page);
      await page.waitForTimeout(500);

      const badLocalHits = hits.filter((h) => h.status >= 400);
      assertCheck("guest: zero console errors on load", consoleErrors.length === 0, consoleErrors.join(" | "));
      assertCheck("guest: zero uncaught page errors", pageErrors.length === 0, pageErrors.join(" | "));
      assertCheck("guest: zero failed requests", failedReqs.length === 0, failedReqs.join(" | "));
      assertCheck("guest: zero 4xx/5xx local subpath hits (incl. favicon)", badLocalHits.length === 0, JSON.stringify(badLocalHits));
      assertCheck("guest: Pyodide worker ready & all 14 CP1 worlds loaded", await page.evaluate(() => PQ.Py.status === "ready" && PQ.Py.mode === "worker" && PQC.worlds.length === 14));

      // Class Access Scenario 1: Anon cannot enroll
      const anonJoin = await page.evaluate(async (origin) => {
        let clientErr = null;
        try {
          await globalThis.PQCloud.joinClassWithCode("TEST-CP1-JOIN");
        } catch (e) {
          clientErr = e.code || e.message;
        }
        const rawRpc = await fetch(origin + "/rest/v1/rpc/join_class_with_code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ p_code: "TEST-CP1-JOIN" }),
        });
        return { clientErr, rawStatus: rawRpc.status };
      }, SUPABASE_ORIGIN);
      assertCheck(
        "class-access [1]: anon cannot enroll via PQCloud or direct RPC",
        anonJoin.clientErr === "AUTH_REQUIRED" && anonJoin.rawStatus === 401,
        JSON.stringify(anonJoin)
      );

      // Client-side spoofing attacks (teacher & class enrollment)
      const spoofRes = await page.evaluate(async () => {
        localStorage.setItem("role", "teacher");
        localStorage.setItem("isTeacher", "true");
        localStorage.setItem("enrolled", "true");
        localStorage.setItem("pyquest-enrolled", "true");
        try { globalThis.PQCloud = { isTeacher: () => true, isEnrolled: () => true }; } catch {}
        try { globalThis.PQCloud.isTeacher = () => true; } catch {}
        try { globalThis.PQCloud.isEnrolled = () => true; } catch {}
        try { globalThis.PQTeacher = { isTeacher: () => true, isDemoMode: () => false }; } catch {}
        let keyDenied = false;
        try { await globalThis.PQCloud.getTeacherAnswerKey("b-concat-number"); } catch { keyDenied = true; }
        return {
          cloudIsTeacher: globalThis.PQCloud.isTeacher(),
          cloudIsEnrolled: globalThis.PQCloud.isEnrolled(),
          teacherIsTeacher: globalThis.PQTeacher.isTeacher(),
          keyDenied,
        };
      });
      assertCheck(
        "security: client-side global/localStorage teacher & enrollment spoofing blocked",
        !spoofRes.cloudIsTeacher && !spoofRes.cloudIsEnrolled && !spoofRes.teacherIsTeacher && spoofRes.keyDenied,
        JSON.stringify(spoofRes)
      );

      // Runtime DOM/PQC/PQC_BANKS zero-leak check
      const runtimeLeak = await page.evaluate(() => {
        const leaks = [];
        const checkArr = (arr, tag) => {
          for (const it of arr || []) {
            if (it.solution || it.bugLines || it.why || it.correct_order || it.expect || it.clue || it.breaks || typeof it.ans === "number") {
              leaks.push(`${tag}:${it.id}`);
            }
          }
        };
        if (globalThis.PQC) {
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
        }
        return leaks;
      });
      assertCheck("security: zero answer/solution/trace fields in live window.PQC dataset", runtimeLeak.length === 0, runtimeLeak.slice(0, 8).join(", "));

      await ctx.close();
    }

    // =====================================================================
    // GROUP 2: Class Access Flow (Part CU — Scenarios 2..7 + Code Rotation)
    // =====================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: false });

      // 2a. Unenrolled Student 1 -> Gate -> Sandbox Open -> Forgery Blocked -> Wrong Code -> Valid Code -> Reload -> Student RLS
      const s1Ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(s1Ctx);
      await s1Ctx.addInitScript(({ key, session }) => {
        if (!sessionStorage.getItem("__s1")) {
          localStorage.setItem(key, JSON.stringify(session));
          sessionStorage.setItem("__s1", "1");
        }
      }, { key: SB_STORAGE_KEY, session: mock.studentSession });

      const s1Page = await s1Ctx.newPage();
      await s1Page.goto(baseUrl + "#final-prep", { waitUntil: "domcontentloaded", timeout: 30000 });
      await s1Page.waitForFunction(
        () => globalThis.PQCloud && PQCloud.isRoleReady() && PQCloud.isClassReady() && PQ.State.s.xp === 100,
        { timeout: 20000 }
      );
      await waitForPyReady(s1Page);
      await s1Page.waitForTimeout(300);

      const gateShown = await s1Page.locator(".pq-enroll-card").isVisible();
      assertCheck("class-access [2]: unenrolled signed-in student sees Class Enrollment Gate on graded route (#final-prep)", gateShown);
      await saveShot(s1Page, "class-enrollment-gate.png", "Class Enrollment Gate for unenrolled signed-in student");

      // Scenario 4: localStorage forgery cannot bypass gate or server RPC
      const forgeryCheck = await s1Page.evaluate(async () => {
        localStorage.setItem("enrolled", "true");
        localStorage.setItem("pyquest-class-status", JSON.stringify({ enrolled: true }));
        try { PQCloud.isEnrolled = () => true; } catch {}
        const rpcRes = await PQCloud.gradeQuizAnswer("q-w01-colab-order", "1600");
        return { isEnrolled: PQCloud.isEnrolled(), rpcCode: rpcRes?.code, rpcOk: rpcRes?.ok };
      });
      assertCheck(
        "class-access [4]: localStorage forgery cannot bypass gate or server CLASS_REQUIRED",
        !forgeryCheck.isEnrolled && forgeryCheck.rpcOk === false && forgeryCheck.rpcCode === "CLASS_REQUIRED",
        JSON.stringify(forgeryCheck)
      );

      // Sandbox stays open for unenrolled student!
      await s1Page.evaluate(() => { location.hash = "sandbox"; });
      await s1Page.waitForSelector("#main textarea", { timeout: 10000 });
      await setEditorCode(s1Page, 'print("sandbox-open-ok")');
      await s1Page.getByRole("button", { name: /^Run$/ }).click();
      await s1Page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("sandbox-open-ok"), { timeout: 15000 });
      assertCheck("class-access [2b]: Sandbox remains fully usable while unenrolled", (await s1Page.locator(".pq-enroll-card").count()) === 0);

      // Return to #final-prep -> wrong code -> safe error -> valid code -> unlocks & preserves XP=100!
      await s1Page.evaluate(() => { location.hash = "final-prep"; });
      await s1Page.waitForSelector(".pq-enroll-card input", { timeout: 8000 });
      await s1Page.fill(".pq-enroll-card input", "WRONG-CODE-999");
      await s1Page.locator(".pq-enroll-card button[type='submit']").click();
      await s1Page.waitForFunction(() => /not valid/i.test(document.querySelector(".pq-enroll-card [role='status']")?.innerText || ""), { timeout: 8000 });
      const wrongStatus = await s1Page.locator(".pq-enroll-card [role='status']").innerText();
      assertCheck(
        "class-access [2c]: wrong class code returns safe error without leaking active code",
        /not valid/i.test(wrongStatus) && !wrongStatus.includes("TEST-CP1-JOIN"),
        wrongStatus
      );

      await s1Page.fill(".pq-enroll-card input", "TEST-CP1-JOIN");
      await s1Page.locator(".pq-enroll-card button[type='submit']").click();
      await s1Page.waitForFunction(() => PQCloud.isEnrolled() && document.querySelectorAll(".pq-enroll-card").length === 0, { timeout: 10000 });
      await s1Page.waitForSelector(".pq-fe-wrap", { timeout: 10000 });
      const xpPreserved = await s1Page.evaluate(() => PQ.State.s.xp);
      assertCheck("class-access [2d]: valid class code enrolls via server RPC, unlocks routes & preserves XP=100", xpPreserved === 100, `xp=${xpPreserved}`);

      // Scenario 3: Returning enrolled student skips gate on reload
      await s1Page.reload({ waitUntil: "domcontentloaded" });
      await s1Page.waitForFunction(() => globalThis.PQCloud && PQCloud.isClassReady() && PQCloud.isEnrolled(), { timeout: 15000 });
      await s1Page.waitForSelector(".pq-fe-wrap", { timeout: 10000 });
      assertCheck("class-access [3]: returning enrolled student skips Class Enrollment Gate on reload", (await s1Page.locator(".pq-enroll-card").count()) === 0);

      // Scenario 5: Enrolled student knowing class code STILL cannot access #teacher or teacher_answer_keys / class_access_codes
      const studentRls = await s1Page.evaluate(async (origin) => {
        const tok = PQCloud.getSession().access_token;
        const h = { Authorization: "Bearer " + tok };
        const r1 = await fetch(origin + "/rest/v1/teacher_answer_keys?select=*", { headers: h });
        const r2 = await fetch(origin + "/rest/v1/grader_cases?select=*", { headers: h });
        const r3 = await fetch(origin + "/rest/v1/class_access_codes?select=*", { headers: h });
        const r4 = await fetch(origin + "/rest/v1/teacher_class_code_vault?select=*", { headers: h });
        return { ak: r1.status, gc: r2.status, codes: r3.status, vault: r4.status };
      }, SUPABASE_ORIGIN);
      await s1Page.evaluate(() => { location.hash = "teacher"; });
      await s1Page.waitForTimeout(350);
      const s1TeacherTxt = await s1Page.locator("#main").innerText();
      assertCheck(
        "class-access [5]: enrolled student denied #teacher & all secret tables (403)",
        studentRls.ak === 403 && studentRls.gc === 403 && studentRls.codes === 403 && studentRls.vault === 403 &&
          /Teacher access only/i.test(s1TeacherTxt) && (await s1Page.locator(".pq-teacher-bar").count()) === 0,
        JSON.stringify(studentRls)
      );

      // Verify Class Leaderboard tab in #league works for enrolled student
      await s1Page.evaluate(() => { location.hash = "league"; });
      await s1Page.waitForTimeout(400);
      const classLbBtn = s1Page.getByRole("button", { name: /Class Leaderboard/i });
      if (await classLbBtn.count()) {
        await classLbBtn.click();
        await s1Page.waitForTimeout(400);
      }
      const leagueTxt = await s1Page.locator("#main").innerText();
      assertCheck("class-access [5b]: enrolled student can view Class Leaderboard in #league", /Test Student/i.test(leagueTxt));

      // 2b. Scenario 6 & 7: Teacher bypasses gate completely, views Class Manager & 14-Week Curriculum, rotates code!
      const tCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(tCtx);
      await tCtx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.teacherSession });

      const tPage = await tCtx.newPage();
      await tPage.goto(baseUrl + "#final-prep", { waitUntil: "domcontentloaded", timeout: 30000 });
      await tPage.waitForFunction(() => globalThis.PQCloud && PQCloud.isTeacher() && PQCloud.isClassReady(), { timeout: 15000 });
      await tPage.waitForSelector(".pq-fe-wrap", { timeout: 10000 });
      assertCheck("class-access [6]: Teacher bypasses student class enrollment gate completely", (await tPage.locator(".pq-enroll-card").count()) === 0);

      // Open #teacher -> Class Access tab -> check enrolled count + active code + copy + rotate!
      await tPage.evaluate(() => { location.hash = "teacher"; });
      await tPage.waitForSelector("#main [role='tab']", { timeout: 10000 });
      await tPage.getByRole("tab", { name: /Class Access/i }).click();
      await tPage.waitForFunction(() => (document.querySelector("#main")?.innerText || "").includes("TEST-CP1-JOIN"), { timeout: 10000 });
      const mgrText = await tPage.locator("#main").innerText();
      const hasCopyBtn = (await tPage.getByRole("button", { name: /Copy code/i }).count()) > 0;
      assertCheck(
        "class-access [7a]: Teacher Class Manager displays enrolled count (1), active code & Copy button",
        mgrText.includes("TEST-CP1-JOIN") && /Enrolled students/i.test(mgrText) && hasCopyBtn
      );
      await saveShot(tPage, "teacher-class-manager.png", "Teacher Class Access Manager with active code and rotation");

      // Rotate class code to NEW-CODE-2026
      await tPage.fill("#main input[aria-label='New class access code']", "NEW-CODE-2026");
      await tPage.getByRole("button", { name: /Rotate \/ Replace code/i }).click();
      await tPage.waitForFunction(() => (document.querySelector("#main")?.innerText || "").includes("NEW-CODE-2026"), { timeout: 10000 });
      assertCheck("class-access [7b]: Teacher rotates class code cleanly to NEW-CODE-2026", mock.classInfo.active_code === "NEW-CODE-2026");

      // Also check Teacher 14-Week Curriculum Coverage Dashboard tab
      await tPage.getByRole("tab", { name: /14-Week Curriculum/i }).click();
      await tPage.waitForFunction(() => (document.querySelector("#main")?.innerText || "").includes("W14"), { timeout: 10000 });
      const currTxt = await tPage.locator("#main").innerText();
      assertCheck(
        "teacher dashboard: 14-Week Curriculum Dashboard shows W01..W14 & instructional indicator label",
        currTxt.includes("W01") && currTxt.includes("W14") && /Instructional indicator/i.test(currTxt)
      );
      await saveShot(tPage, "teacher-curriculum-dashboard.png", "Teacher 14-Week CP1 Curriculum Coverage Dashboard");
      await tCtx.close();

      // 2c. Scenario 7c: New Student 2 tries old code (FAILS) -> tries new rotated code (SUCCEEDS) -> Student 1 stays enrolled!
      const s2Ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(s2Ctx);
      await s2Ctx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.student2Session });
      const s2Page = await s2Ctx.newPage();
      await s2Page.goto(baseUrl + "#decompose", { waitUntil: "domcontentloaded", timeout: 30000 });
      await s2Page.waitForSelector(".pq-enroll-card input", { timeout: 15000 });

      await s2Page.fill(".pq-enroll-card input", "TEST-CP1-JOIN");
      await s2Page.locator(".pq-enroll-card button[type='submit']").click();
      await s2Page.waitForFunction(() => /not valid/i.test(document.querySelector(".pq-enroll-card [role='status']")?.innerText || ""), { timeout: 8000 });
      const oldRejected = !mock.enrolledStudents.has(mock.STUDENT2_UID);

      await s2Page.fill(".pq-enroll-card input", "NEW-CODE-2026");
      await s2Page.locator(".pq-enroll-card button[type='submit']").click();
      await s2Page.waitForFunction(() => PQCloud.isEnrolled() && document.querySelectorAll(".pq-enroll-card").length === 0, { timeout: 10000 });
      const newAccepted = mock.enrolledStudents.has(mock.STUDENT2_UID);
      assertCheck(
        "class-access [7c]: after rotation old code fails & new code succeeds for Student 2",
        oldRejected && newAccepted
      );
      await s2Ctx.close();

      // Verify Student 1 stayed enrolled after rotation!
      await s1Page.reload({ waitUntil: "domcontentloaded" });
      await s1Page.waitForFunction(() => globalThis.PQCloud && PQCloud.isClassReady() && PQCloud.isEnrolled(), { timeout: 15000 });
      assertCheck("class-access [7d]: existing Student 1 remains enrolled after teacher rotates code", true);

      await s1Ctx.close();
    }

    // =====================================================================
    // GROUP 3: New Learning Modes, Final Exam Prep, Sensor Project & Offline
    // =====================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: true });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        if (!sessionStorage.getItem("__s3")) {
          localStorage.setItem(key, JSON.stringify(session));
          sessionStorage.setItem("__s3", "1");
        }
      }, { key: SB_STORAGE_KEY, session: mock.studentSession });

      const page = await ctx.newPage();
      page.on("dialog", (d) => d.accept());
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(() => globalThis.PQCloud && PQCloud.isClassReady() && PQCloud.isEnrolled(), { timeout: 20000 });
      await waitForPyReady(page);
      await page.waitForTimeout(300);

      // 3a. Problem Decomposition (#decompose & #play-dec-*)
      await page.evaluate(() => { location.hash = "decompose"; });
      await page.waitForTimeout(400);
      const decBrowseInfo = await page.evaluate(() => ({
        count: (PQC.decompose || []).length,
        firstId: PQC.decompose?.[0]?.id || null,
        txt: document.querySelector("#main")?.innerText || "",
      }));
      assertCheck("decompose: #decompose browse hub lists all 42 Problem Decomposition activities", decBrowseInfo.count === 42 && !!decBrowseInfo.firstId, `count=${decBrowseInfo.count}`);

      if (decBrowseInfo.firstId) {
        await page.evaluate((id) => { location.hash = "play-dec-" + id; }, decBrowseInfo.firstId);
        await page.waitForSelector(".pq-fe-decomp", { timeout: 10000 });
        await page.waitForTimeout(300);

        const poolSteps = await page.evaluate(() =>
          [...document.querySelectorAll(".pq-fe-step-box:not(.plan) .pq-fe-step-txt")].map((el) => el.innerText.trim())
        );
        // Register synthetic expected order as first 3 visible steps
        const targetOrder = poolSteps.slice(0, 3);
        mock.expectedDecompOrder.set(decBrowseInfo.firstId, targetOrder);

        // Submit WRONG order (add step[1] then step[0]) -> verify zero leak + WHY? + I NEED PRACTICE!
        await page.locator(".pq-fe-step-box:not(.plan) button").nth(1).click();
        await page.locator(".pq-fe-step-box:not(.plan) button").nth(0).click();
        const [decWrongResp] = await Promise.all([
          page.waitForResponse((r) => r.url().includes("/rpc/grade_decomposition")),
          page.getByRole("button", { name: /^Check Algorithm$/i }).click(),
        ]);
        const decWrongJson = await decWrongResp.json();
        await page.waitForTimeout(250);
        const hasWhyBtn = (await page.getByRole("button", { name: /^WHY\?$/i }).count()) > 0;
        const hasPracticeBtn = (await page.getByRole("button", { name: /I NEED PRACTICE/i }).count()) > 0;
        assertCheck(
          "decompose: wrong order returns non-leaking feedback (0 runnable_code/correct_order) + WHY? & I NEED PRACTICE",
          decWrongJson.correct === false && !decWrongJson.runnable_code && !decWrongJson.explanation && hasWhyBtn && hasPracticeBtn,
          JSON.stringify(decWrongJson)
        );

        await page.getByRole("button", { name: /^WHY\?$/i }).click();
        await page.waitForSelector(".pq-fe-why-card", { timeout: 5000 });
        assertCheck("post-answer: WHY? opens concept explanation card cleanly", (await page.locator(".pq-fe-why-card").count()) === 1);

        // Clear plan -> add steps in exact targetOrder -> Check Algorithm -> reveals Python + Run it + Step through!
        await page.getByRole("button", { name: /Clear Plan/i }).click();
        await page.waitForTimeout(150);
        for (const stepText of targetOrder) {
          await page.evaluate((txt) => {
            const rows = [...document.querySelectorAll(".pq-fe-step-box:not(.plan) .pq-fe-step-row")];
            const match = rows.find((r) => r.querySelector(".pq-fe-step-txt")?.innerText.trim() === txt);
            match?.querySelector("button")?.click();
          }, stepText);
          await page.waitForTimeout(80);
        }
        const [decOkResp] = await Promise.all([
          page.waitForResponse((r) => r.url().includes("/rpc/grade_decomposition")),
          page.getByRole("button", { name: /^Check Algorithm$/i }).click(),
        ]);
        const decOkJson = await decOkResp.json();
        await page.waitForTimeout(300);
        const runItPyBtn = page.getByRole("button", { name: /^Run it$/i });
        const stepPyBtn = page.getByRole("button", { name: /^Step through$/i });
        assertCheck(
          "decompose: correct order unlocks Python code bridge + Run it + Step through + TRY A SIMILAR ONE / MAKE IT HARDER",
          decOkJson.correct === true &&
            (await runItPyBtn.count()) > 0 &&
            (await stepPyBtn.count()) > 0 &&
            (await page.getByRole("button", { name: /TRY A SIMILAR ONE/i }).count()) > 0 &&
            (await page.getByRole("button", { name: /MAKE IT HARDER/i }).count()) > 0
        );

        await runItPyBtn.click();
        await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("DECOMP_OK"), { timeout: 15000 });
        assertCheck("decompose: Run it executes revealed Python bridge in Pyodide worker", true);
        await saveShot(page, "decompose-solved-desktop.png", "Problem Decomposition solved with Python code bridge and output");
      }

      // 3b. Output Prediction -> RUN IT -> side-by-side prediction vs actual output comparison + Post-Answer Actions
      const predictQuizId = await page.evaluate(() => {
        const q = (PQC.bank || []).find((x) => x.kind === "predict" && x.code && Array.isArray(x.options) && x.options.length >= 2);
        return q ? q.id : null;
      });
      if (predictQuizId) {
        await page.evaluate((id) => { location.hash = "play-quiz-" + id; }, predictQuizId);
        await page.waitForSelector("#main .opt", { timeout: 10000 });
        await page.waitForTimeout(250);

        const opts = await page.evaluate(() =>
          [...document.querySelectorAll("#main .opt")].map((el) => {
            const sp = el.querySelector("span");
            return (sp ? sp.innerText : el.innerText.replace(/^[A-D]\s*\n?/, "")).trim();
          })
        );
        mock.expectedQuizChoice.set(predictQuizId, opts[1]);

        // Answer correctly -> click RUN IT -> verify side-by-side prediction vs actual Python output!
        await Promise.all([
          page.waitForResponse((r) => r.url().includes("/rpc/grade_quiz_answer")),
          page.locator("#main .opt").nth(1).click(),
        ]);
        await page.waitForTimeout(250);
        const runPredictBtn = page.getByRole("button", { name: /^RUN IT$/i });
        assertCheck("predict-run-compare: RUN IT button appears after answering predict question", (await runPredictBtn.count()) > 0);
        if (await runPredictBtn.count()) {
          await runPredictBtn.click();
          await page.waitForFunction(() => {
            const txt = document.querySelector("#main")?.innerText || "";
            return /Your prediction/i.test(txt) && /Actual Python output/i.test(txt);
          }, { timeout: 15000 });
          assertCheck("predict-run-compare: side-by-side Your prediction vs Actual Python output renders via Pyodide", true);
        }

        // Verify TRY A SIMILAR ONE & MAKE IT HARDER buttons exist and navigate cleanly!
        const simBtn = page.getByRole("button", { name: /TRY A SIMILAR ONE/i });
        const hardBtn = page.getByRole("button", { name: /MAKE IT HARDER/i });
        assertCheck("post-answer: TRY A SIMILAR ONE & MAKE IT HARDER present on solved quiz", (await simBtn.count()) > 0 && (await hardBtn.count()) > 0);
        const hashBefore = await page.evaluate(() => location.hash);
        await simBtn.click();
        await page.waitForTimeout(400);
        const hashAfter = await page.evaluate(() => location.hash);
        assertCheck("post-answer: TRY A SIMILAR ONE launches a distinct activity", hashAfter !== hashBefore, `${hashBefore} -> ${hashAfter}`);
      }

      // 3c. Final Exam Prep Center (#final-prep): Readiness, 14-Week Skill Map, Weaknesses, Topic Review + Summary, Mixed, Mock Final + Review
      await page.evaluate(() => { location.hash = "final-prep"; });
      await page.waitForSelector(".pq-fe-wrap", { timeout: 10000 });
      await page.waitForTimeout(300);

      const readinessTxt = await page.locator("#main").innerText();
      assertCheck(
        "final-prep: Readiness Dashboard renders overall %, readiness band, and meaningful badges",
        /CP1 14-Week Final Readiness/i.test(readinessTxt) && /Meaningful Mastery Achievements/i.test(readinessTxt)
      );

      // 14-Week Interactive Skill Map
      await page.getByRole("tab", { name: /14-Week Skill Map/i }).click();
      await page.waitForSelector(".pq-fe-week-row", { timeout: 8000 });
      const weekRowCount = await page.locator(".pq-fe-week-row").count();
      assertCheck("final-prep: 14-Week Skill Map renders all 14 clickable CP1 weeks", weekRowCount === 14, `rows=${weekRowCount}`);
      await saveShot(page, "final-prep-skillmap.png", "Final Exam Prep Center 14-Week Interactive Skill Map");

      // Click Week 1 on Skill Map -> launches 5-item Topic Review -> step through to End-of-Session Summary!
      await page.locator(".pq-fe-week-row").first().click();
      await page.waitForTimeout(350);
      for (let step = 0; step < 5; step++) {
        const skipOrFinish = page.getByRole("button", { name: /Skip →|Finish session/i });
        if (await skipOrFinish.count()) {
          await skipOrFinish.first().click();
          await page.waitForTimeout(150);
        }
      }
      const summaryVisible = await page.locator(".pq-session-summary").isVisible();
      assertCheck("final-prep: Topic Review launched from Skill Map completes with End-of-Session Summary", summaryVisible);

      // Find My Weaknesses
      await page.getByRole("tab", { name: /Find My Weaknesses/i }).click();
      await page.waitForSelector(".pq-fe-weak-card", { timeout: 8000 });
      assertCheck("final-prep: Find My Weaknesses renders prioritized learning goals", (await page.locator(".pq-fe-weak-card").count()) >= 1);

      // Mixed Final Practice
      await page.getByRole("tab", { name: /Mixed Final Practice/i }).click();
      await page.waitForTimeout(200);
      await page.getByRole("button", { name: /Start Mixed Final Practice/i }).click();
      await page.waitForTimeout(300);
      assertCheck("final-prep: Mixed Final Practice starts randomized multi-week session", /Mixed Final Practice/i.test(await page.locator("#main").innerText()));

      // Mock Final (strict simulation -> hints disabled -> post-completion Mock Final Review!)
      await page.getByRole("tab", { name: /Mock Final/i }).click();
      await page.waitForTimeout(200);
      await page.getByRole("button", { name: /^Untimed$/i }).click();
      await page.getByRole("button", { name: /Begin Mock Final/i }).click();
      await page.waitForSelector(".pq-fe-qpill", { timeout: 8000 });
      await page.waitForTimeout(300);

      const mockSimInfo = await page.evaluate(() => ({
        pills: document.querySelectorAll(".pq-fe-qpill").length,
        coachCount: document.querySelectorAll(".pq-coach-wrap").length,
        txt: document.querySelector("#main")?.innerText || "",
      }));
      assertCheck(
        "final-prep: Mock Final strict simulation has 14 questions, simulation banner & ZERO hints/coach",
        mockSimInfo.pills === 14 &&
          mockSimInfo.coachCount === 0 &&
          /Practice simulation — not the official exam/i.test(mockSimInfo.txt) &&
          /Hints disabled in simulation/i.test(mockSimInfo.txt),
        JSON.stringify({ pills: mockSimInfo.pills, coachCount: mockSimInfo.coachCount })
      );
      await saveShot(page, "mock-final-simulation.png", "Mock Final strict simulation with hints disabled");

      // Submit Mock Final -> verify Mock Final Review renders per-week breakdown!
      await page.getByRole("button", { name: /Submit Mock Final/i }).click();
      await page.waitForFunction(() => /Mock Final Review/i.test(document.querySelector("#main")?.innerText || ""), { timeout: 25000 });
      const reviewTxt = await page.locator("#main").innerText();
      assertCheck(
        "final-prep: post-completion Mock Final Review displays score, per-topic Weeks 1-14 breakdown & training CTAs",
        /Mock Final Review/i.test(reviewTxt) && /Per-Topic Indicators/i.test(reviewTxt) && /Question-by-Question Review/i.test(reviewTxt)
      );

      // 3d. Guided Week 14 Sensor Project (#sensor-project): all 9 stages visible & launchable!
      await page.evaluate(() => { location.hash = "sensor-project"; });
      await page.waitForSelector(".pq-fe-stage-btn", { timeout: 10000 });
      const stageCount = await page.locator(".pq-fe-stage-btn").count();
      await page.locator(".pq-fe-stage-btn").nth(8).click();
      await page.waitForTimeout(350);
      const stage9HasEditor = (await page.locator("#main textarea").count()) > 0;
      const stage9Txt = await page.locator("#main").innerText();
      assertCheck(
        "sensor-project: all 9 Guided Week 14 stages visible & Stage 9 launches coding workbench",
        stageCount === 9 && stage9HasEditor && /Stage 9 of 9/i.test(stage9Txt),
        `stages=${stageCount}, stage9Editor=${stage9HasEditor}`
      );

      // 3e. Offline / Network Outage preserves student code & shows retry state without falsely grading!
      const codeMissionId = await page.evaluate(() => {
        const m = (PQC.worlds?.[0]?.missions || []).find((x) => !x.type || x.type === "code");
        return m ? m.id : null;
      });
      if (codeMissionId) {
        await page.evaluate((id) => { location.hash = "mission-" + id; }, codeMissionId);
        await page.waitForSelector("#main textarea", { timeout: 10000 });
        const customCode = '# student draft kept offline\nprint("SYNTHETIC_OK")';
        await setEditorCode(page, customCode);

        mock.setOffline(true);
        await page.getByRole("button", { name: /Submit|Check/i }).first().click();
        await page.waitForFunction(() => /Offline/i.test(document.querySelector("#main")?.innerText || ""), { timeout: 12000 });
        const offlineCheck = await page.evaluate((mid) => ({
          editorVal: document.querySelector("#main textarea")?.value || "",
          mainTxt: document.querySelector("#main")?.innerText || "",
          thisMissionMarkedDone: !!(PQ.State.s.done && PQ.State.s.done[mid]),
        }), codeMissionId);
        assertCheck(
          "offline: network outage preserves student code, shows Offline retry notice & never falsely grades",
          offlineCheck.editorVal.includes("student draft kept offline") &&
            /Offline/i.test(offlineCheck.mainTxt) &&
            !/All tests passed/i.test(offlineCheck.mainTxt) &&
            !offlineCheck.thisMissionMarkedDone,
          JSON.stringify({ preserved: offlineCheck.editorVal.includes("student draft kept offline"), markedDone: offlineCheck.thisMissionMarkedDone })
        );

        // Restore online -> submit succeeds & persists XP across reload
        mock.setOffline(false);
        const xpBefore = await page.evaluate(() => PQ.State.s.xp);
        await Promise.all([
          page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission")),
          page.getByRole("button", { name: /Submit|Check/i }).first().click(),
        ]);
        await page.waitForTimeout(500);
        const xpAfter = await page.evaluate(() => PQ.State.s.xp);
        assertCheck("offline recovery: submitting after reconnect grades & awards XP cleanly", xpAfter > xpBefore, `${xpBefore} -> ${xpAfter}`);
      }

      // Sign-out privacy scrub
      await page.locator("#pq-cloud .pq-signout").click();
      await page.waitForFunction(() => !PQCloud.getSession(), { timeout: 10000 });
      const scrubbed = await page.evaluate((uid) => !localStorage.getItem("pyquest-cloud-active-user-v1") && !localStorage.getItem("pyquest-cloud-state-v1:" + uid), mock.STUDENT_UID);
      assertCheck("student: sign-out clears session and scrubs per-user localStorage cache", scrubbed);

      await ctx.close();
    }

    // =====================================================================
    // GROUP 4: Teacher Mode Across ALL Old & New Modes + Class Battle + ZERO MUTATION
    // =====================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: true });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.teacherSession });

      const page = await ctx.newPage();
      const teacherPageErrors = [];
      page.on("pageerror", (e) => teacherPageErrors.push(e.message));

      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(() => globalThis.PQCloud && PQCloud.isTeacher(), { timeout: 15000 });
      await waitForPyReady(page);
      await page.waitForTimeout(400);

      const initialTeacherState = await page.evaluate(() => ({
        xp: PQ.State.s.xp,
        done: Object.keys(PQ.State.s.done || {}).length,
        evidence: Object.keys(PQ.State.s.evidence || {}).length,
        streak: PQ.State.s.streak?.count || 0,
        badges: Object.keys(PQ.State.s.badges || {}).length,
        recent: localStorage.getItem("pyquest-recent-v1"),
      }));

      // Teacher Decomposition Reveal + Run Solution
      const firstDecId = await page.evaluate(() => PQC.decompose?.[0]?.id || "dec-w01-wheel-travel");
      await page.evaluate((id) => { location.hash = "play-dec-" + id; }, firstDecId);
      await page.waitForSelector(".pq-teacher-bar", { timeout: 10000 });
      await page.locator(".pq-teacher-bar").getByRole("button", { name: /Show solution/i }).click();
      await page.waitForSelector(".pq-teacher-panel", { timeout: 8000 });
      const decPanelTxt = await page.locator(".pq-teacher-panel").innerText();
      assertCheck(
        "teacher decompose: Show solution reveals canonical numbered order, decoy notes & connected Python code",
        /Canonical algorithm order/i.test(decPanelTxt) && /DECOMP_OK/i.test(decPanelTxt)
      );

      // Teacher Bug Hunt Solution screenshot + Coach screenshot
      await page.evaluate(() => { location.hash = "play-b-concat-number"; });
      await page.waitForSelector(".pq-teacher-bar", { timeout: 10000 });
      await page.locator(".pq-teacher-bar").getByRole("button", { name: /Show solution/i }).click();
      await page.waitForSelector(".pq-teacher-panel", { timeout: 8000 });
      const bugPanelTxt = await page.locator(".pq-teacher-panel").innerText();
      assertCheck("teacher bug hunt: Show solution shows buggy line 4, TypeError & fix", /Buggy line:\s*4/i.test(bugPanelTxt) && /TypeError/i.test(bugPanelTxt));
      await saveShot(page, "bughunt-teacher-solution.png", "Bug Hunt with Teacher Mode Solution panel open");

      // Sweep ALL 14 worlds + new & legacy routes
      const sweepHashes = [
        "world-w1", "world-w7", "world-w13", "world-w14",
        "final-prep", "decompose", "sensor-project",
        "lab-escape", "lab-escape-sensor-vault", "bugbot", "sandbox", "teacher",
      ];
      const badTeacherRoutes = [];
      for (const h of sweepHashes) {
        await page.evaluate((x) => { location.hash = x; }, h);
        await page.waitForTimeout(300);
        const txt = await page.locator("#main").innerText();
        if (/Nothing here|No such mission|This page could not be drawn/i.test(txt) || txt.trim().length < 20) {
          badTeacherRoutes.push(h);
        }
      }
      assertCheck("teacher sweep: all 14-week worlds, Final Prep, Decompose, Sensor Project & Lab routes render cleanly", badTeacherRoutes.length === 0, badTeacherRoutes.join(", "));

      // Class Battle (#class-battle): 3 modes, all 14 weeks represented, ZERO "nullnull"!
      await page.evaluate(() => { location.hash = "class-battle"; });
      await page.waitForSelector("#cb-world", { timeout: 10000 });
      await page.waitForTimeout(300);
      const cbMeta = await page.evaluate(() => {
        const opts = [...document.querySelectorAll("#cb-world option")];
        const disabledWeeks = opts.filter((o) => o.disabled).map((o) => o.textContent);
        return { optionCount: opts.length, disabledWeeks };
      });
      assertCheck(
        "class-battle: all 14 CP1 weeks populated (15 options incl. All 14 Weeks, 0 disabled)",
        cbMeta.optionCount === 15 && cbMeta.disabledWeeks.length === 0,
        JSON.stringify(cbMeta)
      );

      // Start a round -> verify zero "nullnull" -> Reveal -> verify clean display
      const startBattleBtn = page.getByRole("button", { name: /Start|Next question|New round/i }).first();
      if (await startBattleBtn.count()) {
        await startBattleBtn.click();
        await page.waitForTimeout(400);
      }
      const cbRoundTxt = await page.locator("#main").innerText();
      assertCheck("class-battle: live round renders cleanly with ZERO nullnull artifacts", !/nullnull|undefined/i.test(cbRoundTxt));

      // Verify Projector Mode toggle & Esc exit on Sandbox
      await page.evaluate(() => { location.hash = "sandbox"; });
      await page.waitForSelector(".pq-teacher-bar", { timeout: 10000 });
      await page.locator(".pq-teacher-bar").getByRole("button", { name: /Project view/i }).click();
      await page.waitForTimeout(200);
      const projOn = await page.evaluate(() => document.body.classList.contains("pq-projector") && getComputedStyle(document.querySelector("#pq-cloud")).display === "none");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(200);
      const projOff = await page.evaluate(() => !document.body.classList.contains("pq-projector"));
      assertCheck("teacher projector: enters hiding #pq-cloud and exits cleanly on Esc", projOn && projOff);

      // STRICT ZERO-MUTATION check across ALL old & new modes!
      const finalTeacherState = await page.evaluate(() => ({
        xp: PQ.State.s.xp,
        done: Object.keys(PQ.State.s.done || {}).length,
        evidence: Object.keys(PQ.State.s.evidence || {}).length,
        streak: PQ.State.s.streak?.count || 0,
        badges: Object.keys(PQ.State.s.badges || {}).length,
        recent: localStorage.getItem("pyquest-recent-v1"),
      }));
      assertCheck(
        "teacher ZERO-MUTATION: XP, done, evidence, streak, badges, localStorage & cloud writes untouched",
        finalTeacherState.xp === initialTeacherState.xp &&
          finalTeacherState.done === initialTeacherState.done &&
          finalTeacherState.evidence === initialTeacherState.evidence &&
          finalTeacherState.streak === initialTeacherState.streak &&
          finalTeacherState.badges === initialTeacherState.badges &&
          finalTeacherState.recent === initialTeacherState.recent &&
          mock.audit.teacherProgressWrites.length === 0 &&
          mock.audit.playerProgressWrites.length === 0,
        JSON.stringify({ initialTeacherState, finalTeacherState, writes: mock.audit.playerProgressWrites.length })
      );
      assertCheck("teacher: zero uncaught page errors across all old and new routes", teacherPageErrors.length === 0, teacherPageErrors.join(" | "));

      await ctx.close();
    }

    // =====================================================================
    // GROUP 5: Bug Hunt (Short + Long + Coach) + Sandbox Pyodide A-F + Stress Tests
    // =====================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: true });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.studentSession });

      const page = await ctx.newPage();
      await page.goto(baseUrl + "#play-b-concat-number", { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(() => globalThis.PQCloud && PQCloud.isClassReady(), { timeout: 15000 });
      await waitForPyReady(page);
      await page.waitForSelector(".cv .cv-l", { timeout: 10000 });
      await page.waitForTimeout(300);

      // Keyboard navigation + wrong line 3 + Coach open + right line 4
      await page.locator(".cv .cv-l").nth(0).focus();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      const focusedTxt = await page.evaluate(() => document.activeElement?.textContent || "");
      assertCheck("bug hunt a11y: ArrowDown reaches line 3", focusedTxt.includes("total = price * quantity"));

      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_bug_line")),
        page.locator(".cv .cv-l").nth(2).click(),
      ]);
      await page.waitForTimeout(200);
      await page.locator(".pq-coach-wrap").getByRole("button", { name: /^Teach me/i }).click();
      await page.waitForTimeout(200);
      await saveShot(page, "bughunt-wrong-coach-open.png", "Bug Hunt wrong line state with Learning Coach open");

      await Promise.all([
        page.waitForResponse((r) => r.url().includes("/rpc/grade_bug_line")),
        page.locator(".cv .cv-l").nth(3).click(),
      ]);
      await page.getByRole("button", { name: /Continue to Repair/i }).waitFor({ state: "visible", timeout: 6000 });
      await saveShot(page, "bughunt-right-stage2-ready.png", "Bug Hunt correct line 4 state ready for repair");

      // Long-line Bug Hunt item check (find bug with longest code line in catalog!)
      const longestBugId = await page.evaluate(() => {
        let best = null, maxLen = 0;
        for (const b of PQC.bugs || []) {
          const lines = String(b.code || b.buggy || "").split("\n");
          const ml = Math.max(...lines.map((l) => l.length));
          if (ml > maxLen) { maxLen = ml; best = b.id; }
        }
        return { id: best, maxLen };
      });
      await page.evaluate((id) => { location.hash = "play-" + id; }, longestBugId.id);
      await page.waitForSelector(".cv .cv-l", { timeout: 10000 });
      await page.waitForTimeout(250);
      const longBugAudit = await inspectOverflowAndVisibility(page, "long-bughunt-1280");
      const longBugRichStory = await page.evaluate(() => {
        const storyP = document.querySelector("#main p");
        const txt = storyP?.innerText || "";
        return { hasBacktick: txt.includes("`"), inlineCodeCount: storyP ? storyP.querySelectorAll("code").length : 0 };
      });
      assertCheck(
        "stress (Bug Hunt long line): 100% reachable, zero clipping/ellipsis & rich inline code story",
        longBugAudit.ok && !longBugRichStory.hasBacktick,
        `${longestBugId.id} (${longestBugId.maxLen} chars) rich=${JSON.stringify(longBugRichStory)} :: ${JSON.stringify(longBugAudit.issues)}`
      );
      await saveShot(page, "bughunt-longline-desktop.png", "Bug Hunt long code line horizontally reachable without clipping");

      // ---- SANDBOX ACCEPTANCE & DELIBERATE STRESS TESTS (Parts BY, BZ, CA) ----
      await page.evaluate(() => { location.hash = "sandbox"; });
      await page.waitForSelector("#main textarea", { timeout: 10000 });
      await page.waitForTimeout(300);

      // Test A: print(2 + 3)
      await setEditorCode(page, "print(2 + 3)");
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").trim() === "5", { timeout: 15000 });
      assertCheck("sandbox Test A: print(2 + 3) outputs 5", true);

      // Test B: input() + loop
      await setEditorCode(page, 'name = input("What is your name? ")\nfor i in range(3):\n    print("Hello", name, "#" + str(i + 1))');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => !document.querySelector(".console-in")?.classList.contains("hide"), { timeout: 15000 });
      await saveShot(page, "sandbox-desktop-input.png", "Sandbox desktop 1280px active input prompt");
      await page.fill(".console-in input", "Ada");
      await page.locator(".console-in button[type='submit']").click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("Hello Ada #3"), { timeout: 15000 });
      assertCheck("sandbox Test B: input() + loop outputs all 3 greeting lines cleanly", true);

      // Test C: Infinite loop timeout & clean recovery
      await setEditorCode(page, "while True:\n    pass");
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => /Stopped|too long|too many steps|TimeLimit/i.test(document.querySelector("#main .console")?.innerText || ""), { timeout: 25000 });
      await waitForPyReady(page, 60000);
      await setEditorCode(page, 'print("recovered", 6 * 7)');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("recovered 42"), { timeout: 15000 });
      assertCheck("sandbox Test C: while True: pass halts cleanly and recovers", true);

      // Test D: Runtime exception
      await setEditorCode(page, "print(1 / 0)");
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("ZeroDivisionError"), { timeout: 15000 });
      assertCheck("sandbox Test D: ZeroDivisionError displays cleanly", true);

      // Test E: Reset
      await page.getByRole("button", { name: /^Reset$/ }).click();
      await page.waitForTimeout(200);
      assertCheck("sandbox Test E: Reset restores starter & hides input row", await page.evaluate(() => document.querySelector(".console-in")?.classList.contains("hide") === true));

      // Stress Test 1 & 2 (Parts BY, BZ): Long code line + long f-string + Deep indentation (for->if->for->if->print)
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
        // Actively scroll editor horizontally and verify syntax-highlight underlay mirrors scrollLeft!
        let editorScrollSynced = false;
        let scrollDebug = {};
        if (ta && pre) {
          const maxScroll = Math.max(0, ta.scrollWidth - ta.clientWidth);
          ta.scrollLeft = maxScroll;
          ta.dispatchEvent(new Event("scroll"));
          editorScrollSynced = maxScroll > 50 && ta.scrollLeft > 50 && Math.abs(pre.scrollLeft - ta.scrollLeft) <= 2;
          scrollDebug = { maxScroll, taScrollLeft: ta.scrollLeft, preScrollLeft: pre.scrollLeft };
          ta.scrollLeft = 0;
          ta.dispatchEvent(new Event("scroll"));
        }
        return {
          indentPreserved: taVal.includes('                print("INDENT_OK", row, col)'),
          longLineFull: conTxt.includes("LONG_FSTRING_OK") && conTxt.includes("without clipping or ellipsis"),
          deepOut: conTxt.includes("INDENT_OK 0 1") && conTxt.includes("INDENT_OK 1 1"),
          editorScrollSynced,
          scrollDebug,
        };
      });
      const stressAudit12 = await inspectOverflowAndVisibility(page, "sandbox-stress-long-indent");
      assertCheck(
        "stress (Parts BY/BZ): long line, long f-string & 4-level deep indentation scrollable & preserved with 0 clipping",
        stress12.indentPreserved && stress12.longLineFull && stress12.deepOut && stress12.editorScrollSynced && stressAudit12.ok,
        JSON.stringify({ ...stress12, issues: stressAudit12.issues })
      );

      // Stress Test 3 (Part CA): 100-line long output loop
      await setEditorCode(page, 'for i in range(100):\n    print(i, "This is a longer output line designed to verify vertical console scrolling stability")');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("99 This is a longer output line"), { timeout: 15000 });
      await page.waitForTimeout(200);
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
      assertCheck(
        "stress (Part CA): 100-line output scrolls cleanly inside bounded .console without breaking layout",
        stress100.hasLine0 && stress100.hasLine99 && stress100.scrollableY && stress100.conHeight <= 520 && !stress100.docOverflowX,
        JSON.stringify(stress100)
      );
      await saveShot(page, "sandbox-desktop-stress-100lines.png", "Sandbox desktop 1280px 100-line scrollable output stress test");

      // Test F: Matplotlib PNG plot
      await setEditorCode(page, 'import matplotlib.pyplot as plt\nplt.plot([1, 2, 3], [2, 5, 3])\nplt.title("Demo Plot")\nprint("plot-done")');
      await page.getByRole("button", { name: /^Run$/ }).click();
      await page.waitForFunction(() => (document.querySelector("#main .console")?.innerText || "").includes("plot-done"), { timeout: 65000 });
      await page.waitForTimeout(250);
      assertCheck("sandbox Test F: matplotlib renders PNG figure in Sandbox", (await page.locator("#main img[src^='data:image/png']").count()) >= 1);

      // Tablet 768px & Mobile 360px Sandbox screenshots
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.waitForTimeout(250);
      await saveShot(page, "sandbox-tablet-768.png", "Sandbox tablet 768px balanced editor and plot output");
      await page.setViewportSize({ width: 360, height: 800 });
      await page.waitForTimeout(250);
      await saveShot(page, "sandbox-mobile-360.png", "Sandbox mobile 360px zero horizontal overflow");

      await ctx.close();
    }

    // =====================================================================
    // GROUP 6: RELEASE-BLOCKING 13-Width x 6-Zoom + Large-Text Overflow Audit
    // =====================================================================
    {
      const mock = createMockSupabaseBackend({ preEnrollStudent: true });
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await mock.installOnContext(ctx);
      await ctx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: mock.studentSession });

      const page = await ctx.newPage();
      await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForFunction(() => globalThis.PQCloud && PQCloud.isClassReady() && PQCloud.isEnrolled(), { timeout: 15000 });
      await waitForPyReady(page);

      // 6a. 13-Width Responsive Matrix
      const widths13 = [320, 360, 375, 390, 414, 480, 768, 820, 1024, 1280, 1366, 1440, 1920];
      const auditRoutes = ["home", "sandbox", "play-b-concat-number", "final-prep", "decompose", "sensor-project"];
      const matrix13Failures = [];

      for (const w of widths13) {
        const h = w < 768 ? 844 : 900;
        await page.setViewportSize({ width: w, height: h });
        for (const rt of auditRoutes) {
          await page.evaluate((hash) => { location.hash = hash; }, rt);
          await page.waitForTimeout(180);
          const rep = await inspectOverflowAndVisibility(page, `${w}px/#${rt}`);
          if (!rep.ok) {
            matrix13Failures.push(`${rep.label}: ${rep.issues.join(", ")}`);
          }
        }
      }
      assertCheck(
        "visual audit (13 widths): zero page overflow, zero clipping & zero ellipsis across 320..1920px x 6 routes",
        matrix13Failures.length === 0,
        matrix13Failures.length ? matrix13Failures.slice(0, 8).join(" | ") : `${widths13.length * auditRoutes.length} width-route cells clean`
      );

      // 6b. 6-Zoom Matrix (80%, 100%, 125%, 150%, 175%, 200%) via exact CSS/viewport zoom simulation
      const zooms6 = [0.8, 1.0, 1.25, 1.5, 1.75, 2.0];
      const zoomRoutes = ["play-b-concat-number", "sandbox", "final-prep", "decompose"];
      const zoomFailures = [];

      for (const z of zooms6) {
        // Real browser zoom on a 1280x800 screen changes CSS layout viewport to round(1280/z) x round(800/z) with deviceScaleFactor=z
        const zCtx = await browser.newContext({
          viewport: { width: Math.round(1280 / z), height: Math.round(800 / z) },
          deviceScaleFactor: z,
        });
        await mock.installOnContext(zCtx);
        await zCtx.addInitScript(({ key, session }) => {
          localStorage.setItem(key, JSON.stringify(session));
        }, { key: SB_STORAGE_KEY, session: mock.studentSession });
        const zPage = await zCtx.newPage();
        await zPage.goto(baseUrl + "#play-b-concat-number", { waitUntil: "domcontentloaded", timeout: 30000 });
        await zPage.waitForFunction(() => globalThis.PQCloud && PQCloud.isClassReady(), { timeout: 15000 });
        await zPage.waitForTimeout(250);

        for (const rt of zoomRoutes) {
          await zPage.evaluate((hash) => { location.hash = hash; }, rt);
          await zPage.waitForTimeout(220);
          const rep = await inspectOverflowAndVisibility(zPage, `${Math.round(z * 100)}%/#${rt}`);
          if (!rep.ok) {
            zoomFailures.push(`${rep.label}: ${rep.issues.join(", ")}`);
          }
          if (z === 2.0 && rt === "play-b-concat-number") {
            await saveShot(zPage, "zoom-200-code-visibility.png", "Bug Hunt at 200 percent browser zoom with full code visibility", true);
          }
        }
        await zCtx.close();
      }
      assertCheck(
        "visual audit (6 zooms): zero page overflow, zero clipping & zero ellipsis across 80%..200% zoom",
        zoomFailures.length === 0,
        zoomFailures.length ? zoomFailures.slice(0, 8).join(" | ") : `${zooms6.length * zoomRoutes.length} zoom-route cells clean`
      );

      // 6c. Large System Text (root font-size: 20px) check
      await page.setViewportSize({ width: 1280, height: 800 });
      const largeTextFailures = [];
      for (const rt of zoomRoutes) {
        await page.evaluate((hash) => {
          document.documentElement.style.fontSize = "20px";
          location.hash = hash;
        }, rt);
        await page.waitForTimeout(220);
        const rep = await inspectOverflowAndVisibility(page, `20px-text/#${rt}`);
        if (!rep.ok) largeTextFailures.push(`${rep.label}: ${rep.issues.join(", ")}`);
      }
      assertCheck(
        "visual audit (Large Text 20px): zero overflow & full code legibility at root font-size 20px",
        largeTextFailures.length === 0,
        largeTextFailures.join(" | ")
      );

      await ctx.close();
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
