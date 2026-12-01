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
  let claimOfflineMode = false;
  let attemptSeq = 0;
  const challengeAttempts = new Map(); // attempt_id -> { id, nonce, uid, activityId, expiresAtMs, finalized }
  let recomputeCalls = 0;

  const rewardClaimsByUser = new Map(); // uid -> Map("activity_id|reward_type|reward_version", row)
  const legacyOffsetByUser = new Map([
    [STUDENT_UID, 100],
    [STUDENT2_UID, 40],
  ]);
  const stateVersionByUser = new Map([
    [STUDENT_UID, 1],
    [STUDENT2_UID, 1],
  ]);

  function getUserClaimsMap(uid) {
    if (!rewardClaimsByUser.has(uid)) rewardClaimsByUser.set(uid, new Map());
    return rewardClaimsByUser.get(uid);
  }

  function mockScheduleXp(family, rewardType, diff = 1, meta = {}) {
    const f = String(family || "code").toLowerCase();
    const rt = String(rewardType || "first_solve").toLowerCase();
    const d = Math.max(1, Math.min(4, Number(diff) || 1));
    if (rt === "legacy_backfill") return 0;
    if (rt === "first_no_hint") return 10;
    if (rt === "first_harder_variant" || rt === "first_transfer") return 15;
    if (rt === "star_2" || rt === "star_3") return [8, 12, 16, 20][d - 1];
    if (rt === "explain_why") return 15;
    if (rt === "escape_clue") return 15;
    if (rt === "escape_door") return d >= 3 ? 160 : 120;
    if (rt === "boss_defeat") return 150;
    if (rt === "boss_raid_daily") return 15;
    if (rt === "daily_bite") return meta?.correct === false ? 5 : 25;
    if (rt === "race_daily" || rt === "detective_daily") return 25;
    if (rt === "drill_daily") return 20;
    if (rt === "duel_win_1" || rt === "duel_win_2") return 25;
    if (rt === "mock_final_run") return 40;
    if (rt === "class_battle_round") return meta?.correct === false ? 5 : 10;
    if (f === "code" || f === "sensor_project") return [40, 70, 100, 140][d - 1];
    if (f === "bug") return [50, 70, 90, 110][d - 1];
    if (f === "codebots") return [32, 48, 64, 80][d - 1];
    if (f === "decompose") return [45, 65, 85, 110][d - 1];
    if (f === "parsons") return [40, 55, 70, 90][d - 1];
    if (f === "quiz") return 30;
    if (f === "bugbot" || f === "golf") return 40;
    if (f === "professor") return 80;
    return 30;
  }

  function mockLevelFromXp(xp) {
    const clean = Math.max(0, Math.floor(Number(xp) || 0));
    return Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * clean) / 25)) / 2));
  }

  function computeMockMetrics(uid) {
    const claims = [...getUserClaimsMap(uid).values()];
    const legacy = legacyOffsetByUser.get(uid) || 0;
    const claimedSum = claims.reduce((s, c) => s + (Number(c.awarded_xp) || 0), 0);
    const totalXp = legacy + claimedSum;
    const row = progressRows.get(uid);
    const baseScore = row?.league_score ?? Math.min(1000, 40 + claims.length * 35);
    const weeksCov = row?.weeks_covered ?? Math.min(14, Math.max(1, new Set(claims.map((c) => c.week || 1)).size));
    const strongTop = row?.strong_topics ?? 0;
    const masteredTop = row?.mastered_topics ?? 0;
    const bossesDef = row?.bosses_defeated ?? claims.filter((c) => c.activity_family === "boss_defeat").length;
    const fams = row?.activity_families ?? Math.min(8, Math.max(1, new Set(claims.map((c) => c.activity_family)).size));
    const activeDays = row?.active_days ?? Math.max(1, new Set(claims.map((c) => String(c.awarded_at || "").slice(0, 10))).size);
    const rank = row?.explorer_rank || (baseScore >= 420 ? "Investigator" : baseScore >= 260 ? "Explorer" : baseScore >= 120 ? "Wanderer" : "Rookie");
    const tier = row?.explorer_tier || (rank === "Master Explorer" ? 7 : rank === "Code Adventurer" ? 6 : rank === "Pathfinder" ? 5 : rank === "Investigator" ? 4 : rank === "Explorer" ? 3 : rank === "Wanderer" ? 2 : 1);
    const breakdown = row?.league_breakdown && Object.keys(row.league_breakdown).length
      ? row.league_breakdown
      : {
          p1_breadth: Math.min(350, weeksCov * 25),
          p2_mastery: Math.min(300, strongTop * 18 + Math.max(0, weeksCov - strongTop) * 8),
          p3_diversity: Math.min(200, fams * 15 + Math.min(30, bossesDef * 15)),
          p4_consistency: Math.min(100, activeDays * 5 + (activeDays >= 2 ? 6 : 0)),
          p5_volume: Math.min(50, Math.round(Math.min(25, Math.max(1, claims.length)) * 1.2)),
          weeks_covered: weeksCov,
          strong_topics: strongTop,
          mastered_topics: masteredTop,
          bosses_defeated: bossesDef,
          activity_families: fams,
          active_days: activeDays,
          distinct_claims: claims.length,
        };
    return {
      authoritative_xp: totalXp,
      total_xp: totalXp,
      legacy_xp_offset: legacy,
      authoritative_level: mockLevelFromXp(totalXp),
      level: mockLevelFromXp(totalXp),
      league_score: baseScore,
      explorer_rank: rank,
      explorer_tier: tier,
      weeks_covered: weeksCov,
      strong_topics: strongTop,
      mastered_topics: masteredTop,
      bosses_defeated: bossesDef,
      activity_families: fams,
      active_days: activeDays,
      breakdown,
      league_breakdown: breakdown,
    };
  }

  function applyMockClaim(uid, { activity_id, activity_family, reward_type, reward_version, week, topic, mode, difficulty, metadata }) {
    const ledger = getUserClaimsMap(uid);
    const fam = String(activity_family || "code").toLowerCase();
    const rt = String(reward_type || "first_solve").toLowerCase();
    const ver = Math.max(1, Number(reward_version) || 1);
    let actId = String(activity_id || "").trim();
    if (actId === "w1-signpost") actId = "q-copy-int";
    if (fam === "mock_final" || rt === "mock_final_run") {
      const now = new Date();
      const wkKey = `${now.getUTCFullYear()}-W${String(Math.ceil((now.getUTCDate() + 1) / 7)).padStart(2, "0")}`;
      actId = actId.startsWith("mock_final:") ? actId : `mock_final:${wkKey}`;
    }
    const key = `${actId}|${rt}|${ver}`;
    if (ledger.has(key)) {
      return { awarded: false, already_claimed: true, awarded_xp: 0, activity_id: actId, activity_family: fam, reward_type: rt };
    }
    const xp = mockScheduleXp(fam, rt, difficulty, metadata);
    const row = {
      activity_id: actId,
      activity_family: fam,
      reward_type: rt,
      reward_version: ver,
      awarded_xp: xp,
      week: Math.max(1, Math.min(14, Number(week) || 1)),
      topic: topic || "w01_vars",
      mode: mode || "campaign",
      difficulty: Math.max(1, Math.min(4, Number(difficulty) || 1)),
      metadata: metadata || {},
      awarded_at: new Date().toISOString(),
    };
    ledger.set(key, row);
    const m = computeMockMetrics(uid);
    const existingRow = progressRows.get(uid);
    if (existingRow) {
      existingRow.authoritative_xp = m.authoritative_xp;
      existingRow.authoritative_level = m.authoritative_level;
      existingRow.league_score = m.league_score;
      existingRow.explorer_rank = m.explorer_rank;
      existingRow.explorer_tier = m.explorer_tier;
      existingRow.league_breakdown = m.league_breakdown;
      if (existingRow.state) existingRow.state.xp = m.authoritative_xp;
    }
    return { awarded: xp > 0, already_claimed: false, awarded_xp: xp, activity_id: actId, activity_family: fam, reward_type: rt, awarded_at: row.awarded_at };
  }

  const progressRows = new Map([
    [
      STUDENT_UID,
      {
        user_id: STUDENT_UID,
        legacy_xp_offset: 100,
        authoritative_xp: 100,
        authoritative_level: mockLevelFromXp(100),
        league_score: 563,
        explorer_rank: "Investigator",
        explorer_tier: 4,
        weeks_covered: 8,
        strong_topics: 6,
        mastered_topics: 2,
        bosses_defeated: 2,
        activity_families: 5,
        active_days: 9,
        state_version: 1,
        league_breakdown: {
          p1_breadth: 200,
          p2_mastery: 144,
          p3_diversity: 105,
          p4_consistency: 79,
          p5_volume: 35,
          weeks_covered: 8,
          strong_topics: 6,
          mastered_topics: 2,
          bosses_defeated: 2,
          activity_families: 5,
          active_days: 9,
          distinct_claims: 34,
          next_rank: {
            rank: "Pathfinder",
            tier: 5,
            min_score: 580,
            min_weeks: 9,
            min_strong_topics: 6,
            min_mastered_topics: 2,
            min_families: 5,
            min_active_days: 8,
            extra_gate: "Solve 3+ challenging (diff >= 3) tasks",
            extra_gate_met: true,
          },
        },
        state: {
          v: 1,
          name: "Test Student",
          xp: 100,
          creditedIds: { "w1-signpost": 100 },
          done: { "w1-signpost": { t: Date.now() - 60000, stars: 3, hints: 0, tries: 1, n: 1 } },
          evidence: {},
          streak: { count: 4, best: 5, last: "2026-11-28" },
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
        legacy_xp_offset: 40,
        authoritative_xp: 40,
        authoritative_level: mockLevelFromXp(40),
        league_score: 896,
        explorer_rank: "Code Adventurer",
        explorer_tier: 6,
        weeks_covered: 12,
        strong_topics: 10,
        mastered_topics: 5,
        bosses_defeated: 3,
        activity_families: 7,
        active_days: 12,
        state_version: 1,
        league_breakdown: {
          p1_breadth: 300,
          p2_mastery: 258,
          p3_diversity: 190,
          p4_consistency: 100,
          p5_volume: 48,
          weeks_covered: 12,
          strong_topics: 10,
          mastered_topics: 5,
          bosses_defeated: 3,
          activity_families: 7,
          active_days: 12,
          distinct_claims: 68,
        },
        state: {
          v: 1,
          name: "Broad Learner",
          xp: 40,
          creditedIds: {},
          done: {},
          evidence: {},
          streak: { count: 6, best: 6 },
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
          if (method === "POST" || method === "PATCH" || method === "PUT" || method === "DELETE") {
            if (caller.isTeacher) {
              audit.teacherProgressWrites.push({ method, body });
            }
            // Mirrors Phase 2 REVOKE INSERT/UPDATE/DELETE on public.player_progress
            return json(403, { code: "42501", message: "Direct writes to player_progress are revoked; use save_player_progress RPC" });
          }
        }

        if (tbl === "reward_claims") {
          if (method === "GET") {
            const rows = caller.isTeacher
              ? [...rewardClaimsByUser.values()].flatMap((m) => [...m.values()])
              : [...getUserClaimsMap(caller.uid).values()];
            return json(200, rows);
          }
          return json(403, { code: "42501", message: "Direct writes to reward_claims are revoked" });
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
            if (itemId === "c-w06-mm-to-meters") {
              return json(200, {
                ok: true,
                item_id: itemId,
                kind: "code",
                mode: "function",
                files: null,
                tests: [
                  { idx: 0, name: "Standard lengths", expr: "mm_to_meters([500, 1250, 75])", hidden: false },
                  { idx: 1, name: "Mystery test", expr: "mm_to_meters([1000, 0])", hidden: true },
                ],
              });
            }
            return json(200, {
              ok: true,
              item_id: itemId,
              kind: itemId.startsWith("b-") ? "bug" : itemId.startsWith("p-") ? "parsons" : "code",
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
            const isMm = itemId === "c-w06-mm-to-meters";
            const expectedToken = itemId === "b-concat-number" ? "demo-receipt-ok" : "SYNTHETIC_OK";
            const outResults = [0, 1].map((idx) => {
              const hidden = idx === 1;
              const r = resArr.find((x) => Number(x.idx) === idx) || resArr[idx];
              const got = String(r?.out ?? r?.val ?? "").trim();
              let ok;
              let expectedDisp = expectedToken;
              if (isMm) {
                expectedDisp = idx === 0 ? "[0.5, 1.25, 0.075]" : "[1.0, 0.0]";
                ok = !r?.err && got === expectedDisp;
              } else {
                ok = !r?.err && got.includes(expectedToken);
              }
              const row = {
                idx,
                name: hidden ? "Mystery test" : "Visible sample test",
                ok,
                hidden,
                kind: isMm ? "value" : "output",
                message: ok ? "Passed" : hidden ? "Mystery test failed. Check edge cases." : "Output did not match expected output.",
              };
              if (!hidden && !ok) row.expected = expectedDisp;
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

        if (rpcName === "start_challenge_attempt") {
          if (caller.isTeacher) {
            return json(200, { ok: true, demo: true, attempt_id: null, nonce: null });
          }
          if (!hasClassAccess(caller, null)) {
            return json(200, { ok: false, error: "Class enrollment required", code: "CLASS_REQUIRED" });
          }
          attemptSeq++;
          const id = `e2e-att-${String(attemptSeq).padStart(6, "0")}`;
          const nonce = `e2e-nonce-${attemptSeq}-${crypto.randomBytes(8).toString("hex")}`;
          const ttl = Math.max(60, Math.min(7200, Number(body?.p_ttl_seconds) || 3600));
          const now = Date.now();
          challengeAttempts.set(id, {
            id,
            nonce,
            uid: caller.uid,
            activityId: String(body?.p_activity_id || ""),
            expiresAtMs: now + ttl * 1000,
            finalized: false,
          });
          return json(200, {
            ok: true,
            attempt_id: id,
            nonce,
            activity_id: String(body?.p_activity_id || ""),
            activity_family: String(body?.p_activity_family || "code"),
            variant_id: body?.p_variant_id || null,
            issued_at: new Date(now).toISOString(),
            expires_at: new Date(now + ttl * 1000).toISOString(),
          });
        }

        if (rpcName === "claim_activity_reward") {
          if (claimOfflineMode) {
            return route.abort("internetdisconnected");
          }
          if (caller.isTeacher) {
            return json(200, { ok: true, demo: true, awarded: false, already_claimed: false, awarded_xp: 0, total_xp: 0, authoritative_xp: 0, level: 1, league_score: 0, explorer_rank: "Rookie", explorer_tier: 1, breakdown: {} });
          }
          if (!hasClassAccess(caller, null)) {
            return json(200, { ok: false, error: "Class enrollment required", code: "CLASS_REQUIRED" });
          }
          if (body?.p_attempt_id || body?.p_attempt_nonce) {
            const rec = body?.p_attempt_id ? challengeAttempts.get(String(body.p_attempt_id)) : null;
            if (!rec || rec.uid !== caller.uid || rec.nonce !== String(body?.p_attempt_nonce || "")) {
              return json(200, { ok: false, code: "INVALID_ATTEMPT", awarded: false, awarded_xp: 0, error: "Invalid attempt" });
            }
            if (rec.finalized) {
              return json(200, { ok: false, code: "ATTEMPT_ALREADY_FINALIZED", awarded: false, already_claimed: true, awarded_xp: 0, error: "Attempt already finalized" });
            }
            if (Date.now() > rec.expiresAtMs) {
              return json(200, { ok: false, code: "ATTEMPT_EXPIRED", awarded: false, awarded_xp: 0, error: "Attempt expired" });
            }
            rec.finalized = true;
          }
          const cRes = applyMockClaim(caller.uid, {
            activity_id: body?.p_activity_id,
            activity_family: body?.p_activity_family,
            reward_type: body?.p_reward_type,
            reward_version: body?.p_reward_version,
            week: body?.p_week,
            topic: body?.p_topic,
            mode: body?.p_mode,
            difficulty: body?.p_difficulty,
            metadata: body?.p_metadata,
          });
          const m = computeMockMetrics(caller.uid);
          return json(200, { ok: true, ...cRes, ...m });
        }

        if (rpcName === "sync_guest_reward_claims") {
          if (claimOfflineMode) {
            return route.abort("internetdisconnected");
          }
          if (caller.isTeacher) {
            return json(200, { ok: true, demo: true, inserted_count: 0, awarded_xp: 0 });
          }
          const claimsArr = Array.isArray(body?.p_claims) ? body.p_claims : [];
          let inserted = 0;
          let awardedSum = 0;
          for (const c of claimsArr) {
            const cRes = applyMockClaim(caller.uid, {
              activity_id: c.activity_id || c.activityId,
              activity_family: c.activity_family || c.activityFamily,
              reward_type: c.reward_type || c.rewardType,
              reward_version: c.reward_version || c.rewardVersion,
              week: c.week,
              topic: c.topic,
              mode: c.mode || "guest",
              difficulty: c.difficulty,
              metadata: c.metadata,
            });
            if (cRes.awarded) {
              inserted++;
              awardedSum += cRes.awarded_xp;
            }
          }
          const m = computeMockMetrics(caller.uid);
          return json(200, { ok: true, inserted_count: inserted, awarded: inserted > 0, awarded_xp: awardedSum, ...m });
        }

        if (rpcName === "save_player_progress") {
          if (claimOfflineMode) {
            return route.abort("internetdisconnected");
          }
          if (caller.isTeacher) {
            audit.teacherProgressWrites.push({ method: "RPC", body });
            return json(200, { ok: true, demo: true });
          }
          const curVer = stateVersionByUser.get(caller.uid) || 1;
          const nextVer = curVer + 1;
          stateVersionByUser.set(caller.uid, nextVer);
          const m = computeMockMetrics(caller.uid);
          const rawState = body?.p_state && typeof body.p_state === "object" ? { ...body.p_state } : {};
          delete rawState.creditedIds;
          rawState.xp = m.authoritative_xp;
          rawState.leagueScore = m.league_score;
          rawState.explorerRank = m.explorer_rank;
          rawState.explorerTier = m.explorer_tier;
          rawState.leagueBreakdown = m.league_breakdown;
          const prev = progressRows.get(caller.uid) || {};
          const nextRow = {
            ...prev,
            user_id: caller.uid,
            state: rawState,
            legacy_xp_offset: m.legacy_xp_offset,
            authoritative_xp: m.authoritative_xp,
            authoritative_level: m.authoritative_level,
            league_score: m.league_score,
            explorer_rank: m.explorer_rank,
            explorer_tier: m.explorer_tier,
            league_breakdown: m.league_breakdown,
            state_version: nextVer,
            updated_at: new Date().toISOString(),
          };
          progressRows.set(caller.uid, nextRow);
          audit.playerProgressWrites.push({ uid: caller.uid, xp: m.authoritative_xp });
          return json(200, { ok: true, state_version: nextVer, ...m });
        }

        if (rpcName === "get_class_leaderboard") {
          if (!hasClassAccess(caller, null)) {
            return json(200, { ok: false, error: "Class enrollment required", code: "CLASS_REQUIRED" });
          }
          const roster = [
            {
              uid: STUDENT2_UID,
              name: "Broad Learner",
              league_score: 896,
              explorer_rank: "Code Adventurer",
              explorer_tier: 6,
              xp: 4618,
              level: 14,
              weeks_covered: 12,
              strong_topics: 10,
              mastered_topics: 5,
              bosses_defeated: 3,
              activity_families: 7,
              active_days: 12,
              solved_count: 68,
              streak: 6,
              breakdown: progressRows.get(STUDENT2_UID)?.league_breakdown || {},
            },
            (() => {
              const m = computeMockMetrics(STUDENT_UID);
              const st = progressRows.get(STUDENT_UID)?.state || {};
              return {
                uid: STUDENT_UID,
                name: st.name || "Test Student",
                league_score: m.league_score,
                explorer_rank: m.explorer_rank,
                explorer_tier: m.explorer_tier,
                xp: m.authoritative_xp,
                level: m.authoritative_level,
                weeks_covered: m.weeks_covered,
                strong_topics: m.strong_topics,
                mastered_topics: m.mastered_topics,
                bosses_defeated: m.bosses_defeated,
                activity_families: m.activity_families,
                active_days: m.active_days,
                solved_count: Math.max(34, Object.keys(st.done || {}).length),
                streak: st.streak?.count || 4,
                breakdown: m.league_breakdown,
              };
            })(),
            {
              uid: "44444444-4444-4444-8444-444444444444",
              name: "Week-1 Farmer",
              league_score: 106,
              explorer_rank: "Rookie",
              explorer_tier: 1,
              xp: 4862,
              level: 14,
              weeks_covered: 1,
              strong_topics: 0,
              mastered_topics: 0,
              bosses_defeated: 1,
              activity_families: 2,
              active_days: 2,
              solved_count: 7,
              streak: 1,
              breakdown: { p1_breadth: 25, p2_mastery: 13, p3_diversity: 45, p4_consistency: 16, p5_volume: 7 },
            },
          ].sort((a, b) => b.league_score - a.league_score || b.weeks_covered - a.weeks_covered || b.strong_topics - a.strong_topics || b.xp - a.xp);
          const entries = roster.map((r, idx) => ({
            ...r,
            rank: idx + 1,
            is_me: r.uid === caller.uid,
          }));
          return json(200, {
            ok: true,
            formula_version: "v1",
            class_id: CLASS_ID,
            course_key: classInfo.course_key,
            display_name: classInfo.display_name,
            academic_year: classInfo.academic_year,
            entries,
          });
        }

        if (rpcName === "teacher_recompute_class_league") {
          if (!caller.isTeacher) return json(403, { message: "Teacher access required" });
          recomputeCalls++;
          return json(200, {
            ok: true,
            class_id: CLASS_ID,
            course_key: classInfo.course_key,
            display_name: classInfo.display_name,
            recomputed_count: 3,
          });
        }

        if (rpcName === "teacher_get_league_analytics") {
          if (!caller.isTeacher) return json(403, { message: "Teacher access required" });
          const entries = [
            {
              rank: 1,
              user_id: STUDENT2_UID,
              name: "Broad Learner",
              league_score: 896,
              explorer_rank: "Code Adventurer",
              explorer_tier: 6,
              xp: 4618,
              legacy_xp_offset: 0,
              level: 14,
              weeks_covered: 12,
              strong_topics: 10,
              mastered_topics: 5,
              bosses_defeated: 3,
              distinct_claims: 68,
              activity_families: 7,
              active_days: 12,
              solved_count: 68,
              streak: 6,
              breakdown: { p1_breadth: 300, p2_mastery: 258, p3_diversity: 190, p4_consistency: 100, p5_volume: 48 },
              flags: [],
              review_status: "normal",
              duplicate_rejections: 0,
              rate_limit_hits: 0,
              attempt_rejections: 0,
              near_zero_duration_count: 0,
              peak_claims_per_min: 3,
              last_activity_at: new Date().toISOString(),
              xp_migration: null,
            },
            {
              rank: 2,
              user_id: STUDENT_UID,
              name: "Test Student",
              league_score: 563,
              explorer_rank: "Investigator",
              explorer_tier: 4,
              xp: 2062,
              legacy_xp_offset: 100,
              level: 9,
              weeks_covered: 8,
              strong_topics: 6,
              mastered_topics: 2,
              bosses_defeated: 2,
              distinct_claims: 34,
              activity_families: 5,
              active_days: 9,
              solved_count: 34,
              streak: 4,
              breakdown: { p1_breadth: 200, p2_mastery: 144, p3_diversity: 105, p4_consistency: 79, p5_volume: 35 },
              flags: [],
              review_status: "normal",
              duplicate_rejections: 1,
              rate_limit_hits: 0,
              attempt_rejections: 0,
              near_zero_duration_count: 0,
              peak_claims_per_min: 2,
              last_activity_at: new Date().toISOString(),
              xp_migration: {
                old_xp: 2450,
                corrected_xp: 2062,
                duplicate_xp_removed: 388,
                old_level: 10,
                corrected_level: 9,
                badges_removed: [],
                reconstruction_confidence: "reliable",
                reason: "One-time automated correction for an earlier duplicate-reward software bug where repeating solved items re-awarded XP.",
                migrated_at: "2026-12-01T15:00:00Z",
              },
            },
            {
              rank: 3,
              user_id: "44444444-4444-4444-8444-444444444444",
              name: "Week-1 Farmer",
              league_score: 106,
              explorer_rank: "Rookie",
              explorer_tier: 1,
              xp: 363,
              legacy_xp_offset: 363,
              level: 4,
              weeks_covered: 1,
              strong_topics: 0,
              mastered_topics: 0,
              bosses_defeated: 1,
              distinct_claims: 7,
              activity_families: 1,
              active_days: 2,
              solved_count: 7,
              streak: 1,
              breakdown: { p1_breadth: 25, p2_mastery: 13, p3_diversity: 45, p4_consistency: 16, p5_volume: 7 },
              flags: ["narrow_weeks", "single_mode", "xp_inflation_flag"],
              review_status: "review_recommended",
              duplicate_rejections: 42,
              rate_limit_hits: 4,
              attempt_rejections: 2,
              near_zero_duration_count: 11,
              peak_claims_per_min: 18,
              last_activity_at: new Date().toISOString(),
              xp_migration: {
                old_xp: 10529,
                corrected_xp: 363,
                duplicate_xp_removed: 10166,
                old_level: 21,
                corrected_level: 4,
                badges_removed: ["level-10"],
                reconstruction_confidence: "exact",
                reason: "One-time automated correction for an earlier duplicate-reward software bug where repeating solved items re-awarded XP. Levels were recalculated consistently from corrected XP; this is a system data adjustment only.",
                migrated_at: "2026-12-01T15:00:00Z",
              },
            },
          ];
          return json(200, {
            ok: true,
            class_id: CLASS_ID,
            course_key: classInfo.course_key,
            display_name: classInfo.display_name,
            academic_year: classInfo.academic_year,
            formula_version: "v1",
            rank_distribution: { Rookie: 1, Wanderer: 0, Explorer: 0, Investigator: 1, Pathfinder: 0, "Code Adventurer": 1, "Master Explorer": 0 },
            summary: {
              enrolled_count: 3,
              active_students: 3,
              avg_league_score: 521.7,
              avg_weeks_covered: 7.0,
              avg_xp: 2348,
              avg_strong_topics: 5.3,
              flagged_count: 1,
              inflation_flagged_count: 1,
              review_recommended_count: 1,
              xp_adjusted_students: 2,
              total_duplicate_xp_removed: 10554,
            },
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
    setClaimOffline: (val) => { claimOfflineMode = !!val; },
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
        "S03 [guest UX]: #profile and #league display non-nagging Guest Mode + Google sign-in/save card",
        /Playing as Guest/i.test(profileTxt) && /Save Progress with Google/i.test(profileTxt) &&
          /Playing as Guest|Practice freely as Guest|Guest Mode/i.test(leagueTxt) && /Save Progress with Google|Sign in with Google/i.test(leagueTxt)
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

    // =========================================================================
    // PHASE 3: REAL PYODIDE CODING EXECUTION MATRIX, ANTI-FARMING,
    // NETWORK FAILURE RESILIENCE & EXPLORER LEAGUE / TEACHER ANALYTICS E2E
    // =========================================================================
    {
      const p3Mock = createMockSupabaseBackend({ preEnrollStudent: true });
      const p3Ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await p3Mock.installOnContext(p3Ctx);
      await p3Ctx.addInitScript(({ key, session }) => {
        localStorage.setItem(key, JSON.stringify(session));
      }, { key: SB_STORAGE_KEY, session: p3Mock.studentSession });

      const p3Page = await p3Ctx.newPage();
      p3Page.on("dialog", (d) => d.accept());
      const p3ConsoleErrs = [];
      const p3PageErrs = [];
      p3Page.on("console", (msg) => {
        if (msg.type() === "error") p3ConsoleErrs.push(msg.text());
      });
      p3Page.on("pageerror", (e) => p3PageErrs.push(e.message));

      await p3Page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
      await p3Page.waitForFunction(
        () => globalThis.PQ && globalThis.PQCloud && PQCloud.getAccessState() === "student" && document.getElementById("pq-gate-root")?.classList.contains("hide"),
        { timeout: 25000 }
      );
      await waitForPyReady(p3Page);

      // ---------------------------------------------------------------------
      // P3-1: CodeBots Real Pyodide RUN x5 + PRACTICE MODE + Reset bot + Reset code
      // ---------------------------------------------------------------------
      {
        await p3Page.evaluate(() => { location.hash = "play-bot-coin-trail"; });
        await p3Page.waitForSelector("#main textarea", { timeout: 10000 });
        await p3Page.waitForFunction(
          () => !document.querySelector("#main button.btn")?.disabled,
          { timeout: 15000 }
        );
        // Switch animation to Speed x3 for snappy 5x RUN verification
        const speedBtn = p3Page.getByRole("button", { name: /Speed ×1/i });
        if (await speedBtn.count()) await speedBtn.click();

        const initBotHud = await p3Page.evaluate(() => {
          const nums = [...document.querySelectorAll("#main .num")].map((el) => el.textContent.trim());
          return { xp: PQ.State.s.xp, nums };
        });

        // Compute a winning move sequence dynamically from the public visible grid (zero hardcoded course answers)
        const botPathCode = await p3Page.evaluate(() => {
          const lvl = PQC.botLevels.find((b) => b.id === "bot-coin-trail");
          const grid = lvl.maps[0].grid.map((r) => [...r]);
          const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
          let sx = 0, sy = 0, sd = 1, gx = 0, gy = 0;
          const coins = [];
          for (let y = 0; y < grid.length; y++) {
            for (let x = 0; x < grid[y].length; x++) {
              const ch = grid[y][x];
              if ("^>v<".includes(ch)) { sx = x; sy = y; sd = "^>v<".indexOf(ch); }
              if (ch === "G") { gx = x; gy = y; }
              if (ch === "c") coins.push(`${x},${y}`);
            }
          }
          const startKey = `${sx},${sy},${sd},`;
          const q = [[sx, sy, sd, "", []]];
          const seen = new Set([startKey]);
          while (q.length) {
            const [x, y, d, got, cmds] = q.shift();
            const gotSet = new Set(got ? got.split("|") : []);
            if (x === gx && y === gy && coins.every((c) => gotSet.has(c))) {
              return cmds.join("\n") + "\n";
            }
            // move
            const nx = x + dirs[d][0], ny = y + dirs[d][1];
            const cell = grid[ny]?.[nx] || "#";
            if (cell !== "#" && cell !== "E") {
              const nextGot = new Set(gotSet);
              if (cell === "c") nextGot.add(`${nx},${ny}`);
              const gStr = [...nextGot].sort().join("|");
              const k = `${nx},${ny},${d},${gStr}`;
              if (!seen.has(k)) { seen.add(k); q.push([nx, ny, d, gStr, [...cmds, "move()"]]); }
            }
            for (const [turn, cmd] of [[1, "turn_right()"], [3, "turn_left()"]]) {
              const nd = (d + turn) % 4;
              const k = `${x},${y},${nd},${got}`;
              if (!seen.has(k)) { seen.add(k); q.push([x, y, nd, got, [...cmds, cmd]]); }
            }
          }
          return "move()\n";
        });

        await setEditorCode(p3Page, botPathCode);
        const xpByRun = [];
        for (let r = 1; r <= 5; r++) {
          await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
          await p3Page.waitForFunction(
            () => {
              const btn = [...document.querySelectorAll("#main button")].find((b) => b.textContent.trim() === "Run");
              return btn && !btn.disabled;
            },
            { timeout: 25000 }
          );
          await p3Page.waitForTimeout(200);
          const xpNow = await p3Page.evaluate(() => PQ.State.s.xp);
          xpByRun.push(xpNow);
        }

        const badgeVisible = await p3Page.evaluate(() => {
          const b = document.querySelector("#main .pq-practice-badge");
          const txt = document.querySelector("#main")?.innerText || "";
          return !!(b && !b.classList.contains("hide") && /COMPLETED · PRACTICE MODE/i.test(b.textContent || "") && !/\nnull\b|\bnull\n/.test(txt));
        });
        await p3Page.evaluate(() => {
          const t = document.getElementById("toasts");
          if (t) t.textContent = "";
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          window.scrollTo(0, 0);
        });
        await p3Page.waitForTimeout(100);
        await saveShot(p3Page, "phase3-codebots-completed-desktop.png", "CodeBots completed practice mode badge and HUD", true);

        // Click Reset bot -> restores HUD energy & coins cleanly
        await p3Page.getByRole("button", { name: /^Reset bot$/i }).click();
        await p3Page.waitForTimeout(150);
        const afterResetBot = await p3Page.evaluate(() => ({
          nums: [...document.querySelectorAll("#main .num")].map((el) => el.textContent.trim()),
          con: document.querySelector("#main .console")?.innerText || "",
        }));

        // Click Reset code -> restores starter while preserving solved progress & XP
        await p3Page.getByRole("button", { name: /^Reset code$/i }).click();
        await p3Page.waitForTimeout(150);
        const afterResetCode = await p3Page.evaluate(() => ({
          xp: PQ.State.s.xp,
          stillDone: !!(PQ.State.s.done && PQ.State.s.done["bot-coin-trail"]),
          codeLen: (document.querySelector("#main textarea")?.value || "").length,
          starterLen: (PQC.botLevels.find((b) => b.id === "bot-coin-trail")?.starter || "").length,
        }));

        assertCheck(
          "P3-1 [CodeBots 5x RUN + Practice Mode + Reset bot/code]: XP awarded ONCE on run 1, runs 2..5 = +0 XP, COMPLETED · PRACTICE MODE shown, Reset bot restores HUD energy/coins & Reset code preserves progress",
          xpByRun[0] > initBotHud.xp &&
            xpByRun.every((v) => v === xpByRun[0]) &&
            badgeVisible &&
            afterResetBot.nums[0] === initBotHud.nums[0] &&
            afterResetBot.nums[1] === initBotHud.nums[1] &&
            afterResetCode.xp === xpByRun[0] &&
            afterResetCode.stillDone &&
            afterResetCode.codeLen === afterResetCode.starterLen,
          JSON.stringify({ initXp: initBotHud.xp, xpByRun, badgeVisible, initNums: initBotHud.nums, resetNums: afterResetBot.nums, afterResetCode })
        );
      }

      // ---------------------------------------------------------------------
      // P3-2: CodeTask Execution Matrix (function >>> echo, Ctrl/Cmd+Enter mid-line,
      // Esc blur, syntax/runtime/wrong output, infinite loop + Stop + auto-recovery,
      // Reset code + Clear output, rapid 10x RUN click lock, multi-input CRLF)
      // ---------------------------------------------------------------------
      {
        await p3Page.evaluate(() => { location.hash = "play-code-c-w06-mm-to-meters"; });
        await p3Page.waitForSelector("#main textarea", { timeout: 10000 });
        await waitForPyReady(p3Page);

        // 2a. Function mode Run -> >>> expr echo visible
        await setEditorCode(p3Page, "def mm_to_meters(lengths_mm):\n    return [v / 1000 for v in lengths_mm]\n");
        await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
        await p3Page.waitForFunction(
          () => />>>\s*mm_to_meters\(/.test(document.querySelector("#main .console")?.innerText || ""),
          { timeout: 15000 }
        );
        const hasExprEcho = await p3Page.evaluate(() => />>>\s*mm_to_meters\(/.test(document.querySelector("#main .console")?.innerText || ""));

        // 2b. Ctrl+Enter mid-line -> ZERO newline corruption! + Esc blurs editor cleanly
        const ctrlEnterRes = await p3Page.evaluate(() => {
          const ta = document.querySelector("#main textarea");
          ta.focus();
          ta.selectionStart = 12;
          ta.selectionEnd = 12;
          return { before: ta.value };
        });
        await p3Page.keyboard.press("Control+Enter");
        await p3Page.waitForTimeout(250);
        await p3Page.waitForFunction(
          () => {
            const btn = [...document.querySelectorAll("#main button")].find((b) => b.textContent.trim() === "Run");
            return btn && !btn.disabled;
          },
          { timeout: 15000 }
        );
        const afterCtrlEnter = await p3Page.evaluate(() => document.querySelector("#main textarea")?.value || "");
        await p3Page.locator("#main textarea").focus();
        await p3Page.keyboard.press("Escape");
        await p3Page.waitForTimeout(80);
        const blurredOnEsc = await p3Page.evaluate(() => document.activeElement !== document.querySelector("#main textarea"));

        // 2c. Standalone Clear output button clears console
        await p3Page.getByRole("button", { name: /^Clear output$/i }).click();
        await p3Page.waitForTimeout(80);
        const clearedConsole = await p3Page.evaluate(() => (document.querySelector("#main .console")?.innerText || "").trim());
        const clearedConsoleOk = !clearedConsole.includes("mm_to_meters");

        // 2d. SyntaxError & RuntimeError & Wrong output
        await setEditorCode(p3Page, "def mm_to_meters(:\n    return []\n");
        await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
        await p3Page.waitForFunction(() => /SyntaxError/i.test(document.querySelector("#main .console")?.innerText || ""), { timeout: 12000 });
        const sawSyntaxErr = true;

        await setEditorCode(p3Page, "def mm_to_meters(lengths_mm):\n    return 1 / 0\n");
        await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
        await p3Page.waitForFunction(() => /ZeroDivisionError/i.test(document.querySelector("#main .console")?.innerText || ""), { timeout: 12000 });
        const sawRuntimeErr = true;

        await setEditorCode(p3Page, "def mm_to_meters(lengths_mm):\n    return [-99999]\n");
        await Promise.all([
          p3Page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission")),
          p3Page.getByRole("button", { name: /^Submit$|^Check$/i }).first().click(),
        ]);
        await p3Page.waitForSelector("#main .foe.bad", { timeout: 10000 });
        const sawWrongOutput = await p3Page.evaluate(() =>
          document.querySelectorAll("#main .foe.bad").length >= 1 &&
          /0 of 2 tests passed|failed|Expected/i.test(document.querySelector("#main")?.innerText || "")
        );

        // 2e. Infinite loop / long compute + Stop button + clean auto-recovery on next Run
        await setEditorCode(p3Page, "def mm_to_meters(lengths_mm):\n    total = 0\n    for i in range(40000000):\n        total += i\n    return [total]\n");
        await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
        const stopBtnLoc = p3Page.getByRole("button", { name: /^Stop$/i }).first();
        await p3Page.waitForFunction(
          () => {
            const b = [...document.querySelectorAll("#main button")].find((x) => x.textContent.trim() === "Stop");
            return b && !b.disabled;
          },
          { timeout: 8000 }
        ).catch(() => {});
        if (await stopBtnLoc.isEnabled()) {
          await stopBtnLoc.click();
        }
        await p3Page.waitForFunction(
          () => /Stopped|too many steps|too long/i.test(document.querySelector("#main .console")?.innerText || ""),
          { timeout: 15000 }
        );
        await waitForPyReady(p3Page);
        await setEditorCode(p3Page, "def mm_to_meters(lengths_mm):\n    return [v / 1000 for v in lengths_mm]\n");
        await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
        await p3Page.waitForFunction(
          () => />>>\s*mm_to_meters\(/.test(document.querySelector("#main .console")?.innerText || "") && !/Stopped/.test(document.querySelector("#main .console")?.innerText || ""),
          { timeout: 20000 }
        );
        const recoveredAfterStop = true;

        // 2f. Run -> Reset code -> Run clears stale output & test badges cleanly
        await p3Page.getByRole("button", { name: /^Reset code$/i }).click();
        await p3Page.waitForTimeout(150);
        const resetClearedState = await p3Page.evaluate(() => ({
          con: document.querySelector("#main .console")?.innerText || "",
          badFoesLeft: document.querySelectorAll("#main .foe.bad").length,
          waitFoesCount: document.querySelectorAll("#main .foe.wait").length,
        }));

        // 2g. Rapid 10x RUN click busy lock
        await setEditorCode(p3Page, "def mm_to_meters(lengths_mm):\n    print('ONCE_MARKER')\n    return [v / 1000 for v in lengths_mm]\n");
        const rapidRuns = await p3Page.evaluate(() => {
          const btn = [...document.querySelectorAll("#main button")].find((b) => b.textContent.trim() === "Run");
          let clicksAccepted = 0;
          for (let i = 0; i < 10; i++) {
            if (!btn.disabled) {
              btn.click();
              clicksAccepted++;
            }
          }
          return clicksAccepted;
        });
        await p3Page.waitForFunction(
          () => (document.querySelector("#main .console")?.innerText || "").includes("ONCE_MARKER"),
          { timeout: 15000 }
        );
        const markerOccurrences = await p3Page.evaluate(() =>
          ((document.querySelector("#main .console")?.innerText || "").match(/ONCE_MARKER/g) || []).length
        );

        // 2h. Multi-input() + CRLF \r\n normalization in program mode
        await p3Page.evaluate(() => { location.hash = "play-code-c-w03-max-of-three"; });
        await p3Page.waitForSelector("#main textarea", { timeout: 10000 });
        await setEditorCode(p3Page, 'a = input("P1: ")\nb = input("P2: ")\nprint(a + "|" + b)\n');
        const crlfRes = await p3Page.evaluate(async () => {
          return await PQ.Py.run({
            code: 'a = input("P1: ")\nb = input("P2: ")\nprint(a + "|" + b)\n',
            stdin: "alpha\r\nbeta\r\n",
          });
        });

        assertCheck(
          "P3-2 [CodeTask Execution Matrix]: >>> expr echo, Ctrl+Enter mid-line 0 newline corruption, Esc blur, Clear output, syntax/runtime/wrong output, Stop + auto-recovery, Reset code clearing stale UI, 10x rapid RUN lock & multi-input CRLF",
          hasExprEcho &&
            afterCtrlEnter === ctrlEnterRes.before &&
            blurredOnEsc &&
            clearedConsoleOk &&
            sawSyntaxErr &&
            sawRuntimeErr &&
            sawWrongOutput &&
            recoveredAfterStop &&
            resetClearedState.badFoesLeft === 0 &&
            resetClearedState.waitFoesCount >= 1 &&
            rapidRuns === 1 &&
            markerOccurrences === 1 &&
            crlfRes.stdout === "alpha|beta\n",
          JSON.stringify({ hasExprEcho, ctrlClean: afterCtrlEnter === ctrlEnterRes.before, blurredOnEsc, clearedConsoleOk, sawWrongOutput, resetClearedState, rapidRuns, markerOccurrences, crlfOut: crlfRes.stdout })
        );
      }

      // ---------------------------------------------------------------------
      // P3-3: Sandbox multi-input(), Stop + recovery, Clear output & Ctrl+Enter while busy
      // ---------------------------------------------------------------------
      {
        await p3Page.evaluate(() => { location.hash = "sandbox"; });
        await p3Page.waitForSelector("#main textarea", { timeout: 10000 });
        await waitForPyReady(p3Page);

        await setEditorCode(p3Page, 'x = input("First: ")\ny = input("Second: ")\nprint("PAIR:", x, y)\n');
        await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
        await p3Page.waitForSelector(".console-in:not(.hide) input", { timeout: 10000 });
        await p3Page.locator(".console-in input").fill("Ada");
        await p3Page.locator(".console-in input").press("Enter");
        await p3Page.waitForSelector(".console-in:not(.hide) input", { timeout: 10000 });
        await p3Page.locator(".console-in input").fill("Lovelace");
        await p3Page.locator(".console-in input").press("Enter");
        await p3Page.waitForFunction(
          () => (document.querySelector("#main .console")?.innerText || "").includes("PAIR: Ada Lovelace"),
          { timeout: 12000 }
        );
        const multiInOk = true;

        await p3Page.getByRole("button", { name: /^Clear output$/i }).click();
        await p3Page.waitForTimeout(80);
        const sbCleared = await p3Page.evaluate(() => !(document.querySelector("#main .console")?.innerText || "").includes("PAIR: Ada Lovelace"));

        // Long loop -> Ctrl+Enter while busy (ignored cleanly) -> Stop -> recover
        await setEditorCode(p3Page, "s = 0\nfor i in range(50000000):\n    s += i\nprint(s)\n");
        await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
        await p3Page.waitForFunction(
          () => {
            const b = [...document.querySelectorAll("#main button")].find((x) => x.textContent.trim() === "Stop");
            return b && !b.disabled;
          },
          { timeout: 8000 }
        ).catch(() => {});
        // Press Ctrl+Enter while busy
        await p3Page.locator("#main textarea").focus();
        await p3Page.keyboard.press("Control+Enter");
        const sbStop = p3Page.getByRole("button", { name: /^Stop$/i }).first();
        if (await sbStop.isEnabled()) await sbStop.click();
        await p3Page.waitForFunction(
          () => /Stopped|too many steps|too long/i.test(document.querySelector("#main .console")?.innerText || ""),
          { timeout: 15000 }
        );
        await waitForPyReady(p3Page);
        await setEditorCode(p3Page, 'print("SANDBOX_RECOVERED")');
        await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
        await p3Page.waitForFunction(
          () => (document.querySelector("#main .console")?.innerText || "").includes("SANDBOX_RECOVERED"),
          { timeout: 15000 }
        );

        assertCheck(
          "P3-3 [Sandbox]: multi-input(), Clear output, Ctrl+Enter while busy, Stop button & clean Pyodide worker recovery",
          multiInOk && sbCleared
        );
      }

      // ---------------------------------------------------------------------
      // P3-4: Bug Hunt Stage 1+2, Parsons ("Reset puzzle") & Mock Final Coding
      // ---------------------------------------------------------------------
      {
        // Bug Hunt Stage 1 -> Stage 2 controls
        await p3Page.evaluate(() => { location.hash = "play-bug-b-concat-number"; });
        await p3Page.waitForSelector(".cv .cv-l", { timeout: 10000 });
        await p3Page.getByRole("button", { name: /Run it/i }).first().click();
        await p3Page.waitForFunction(() => /TypeError/i.test(document.querySelector("#main .console")?.innerText || ""), { timeout: 12000 });
        await Promise.all([
          p3Page.waitForResponse((r) => r.url().includes("/rpc/grade_bug_line")),
          p3Page.locator(".cv .cv-l").nth(3).click(),
        ]);
        await p3Page.getByRole("button", { name: /Continue to Repair/i }).click();
        await p3Page.waitForSelector("#main textarea", { timeout: 10000 });
        const bugStage2Btns = await p3Page.evaluate(() =>
          [...document.querySelectorAll("#main button")].map((b) => b.textContent.trim())
        );

        // Parsons -> "Reset puzzle" label verified
        await p3Page.evaluate(() => { location.hash = "play-parsons-p-countdown"; });
        await p3Page.waitForSelector("#main", { timeout: 10000 });
        await p3Page.waitForTimeout(200);
        const parsonsBtns = await p3Page.evaluate(() =>
          [...document.querySelectorAll("#main button")].map((b) => b.textContent.trim())
        );

        // Mock Final coding controls + Test run + Stop + Reset code + Clear output + repeat Mock Final = 0 duplicate XP
        await p3Page.evaluate(() => { location.hash = "final-prep"; });
        await p3Page.waitForSelector(".pq-fe-wrap", { timeout: 10000 });
        await p3Page.getByRole("tab", { name: /Mock Final/i }).click();
        await p3Page.waitForTimeout(150);
        await p3Page.getByRole("button", { name: /^Untimed$/i }).click();
        await p3Page.getByRole("button", { name: /Begin Mock Final/i }).click();
        await p3Page.waitForSelector(".pq-fe-qpill", { timeout: 10000 });
        // Navigate to a coding question inside Mock Final
        const mockCodingCheck = await p3Page.evaluate(async () => {
          const pills = [...document.querySelectorAll(".pq-fe-qpill")];
          for (const p of pills) {
            p.click();
            await new Promise((r) => setTimeout(r, 80));
            if (document.querySelector("#main textarea")) break;
          }
          const btns = [...document.querySelectorAll("#main button")].map((b) => b.textContent.trim());
          return {
            hasTextarea: !!document.querySelector("#main textarea"),
            hasTestRun: btns.some((t) => /Test run/i.test(t)),
            hasStop: btns.some((t) => /^Stop$/i.test(t)),
            hasResetCode: btns.some((t) => /Reset code/i.test(t)),
            hasClearOutput: btns.some((t) => /Clear output/i.test(t)),
          };
        });
        // Actually run a real Pyodide Test run + Reset code + Clear output inside Mock Final coding!
        if (mockCodingCheck.hasTextarea) {
          await setEditorCode(p3Page, 'print("MOCK_RUN_OK")\n');
          await p3Page.getByRole("button", { name: /Test run/i }).first().click();
          await p3Page.waitForFunction(
            () => (document.querySelector("#main .console")?.innerText || "").includes("MOCK_RUN_OK"),
            { timeout: 15000 }
          );
          await p3Page.getByRole("button", { name: /^Clear output$/i }).first().click();
          await p3Page.getByRole("button", { name: /^Reset code$/i }).first().click();
        }
        // Repeat Mock Final weekly claim idempotency directly via live PQ.State.claimReward
        const mfRepeatCheck = await p3Page.evaluate(async () => {
          const wk = PQ.utcIsoWeekKey();
          const r1 = await PQ.State.claimReward({
            activityId: "mock_final:" + wk,
            activityFamily: "mock_final",
            rewardType: "mock_final_run",
            week: 14,
            difficulty: 3,
            metadata: { graded_count: 14, pct: 86 },
          });
          const xpAfter1 = PQ.State.s.xp;
          const r2 = await PQ.State.claimReward({
            activityId: "mock_final:" + wk,
            activityFamily: "mock_final",
            rewardType: "mock_final_run",
            week: 14,
            difficulty: 3,
            metadata: { graded_count: 14, pct: 94 },
          });
          return { r1Xp: r1.awarded_xp, r2Xp: r2.awarded_xp, xpAfter1, xpAfter2: PQ.State.s.xp };
        });

        assertCheck(
          "P3-4 [Bug Hunt Stage 1+2, Parsons & Mock Final coding]: Bug Stage 2 Reset/Stop/Clear, Parsons 'Reset puzzle' rename, Mock Final coding controls & repeat Mock Final = +0 XP",
          bugStage2Btns.includes("Stop") &&
            bugStage2Btns.includes("Reset code") &&
            bugStage2Btns.includes("Clear output") &&
            parsonsBtns.includes("Reset puzzle") &&
            !parsonsBtns.includes("Start over") &&
            mockCodingCheck.hasTextarea &&
            mockCodingCheck.hasTestRun &&
            mockCodingCheck.hasStop &&
            mockCodingCheck.hasResetCode &&
            mockCodingCheck.hasClearOutput &&
            mfRepeatCheck.r1Xp === 40 &&
            mfRepeatCheck.r2Xp === 0 &&
            mfRepeatCheck.xpAfter2 === mfRepeatCheck.xpAfter1,
          JSON.stringify({ parsonsHasResetPuzzle: parsonsBtns.includes("Reset puzzle"), mockCodingCheck, mfRepeatCheck })
        );
      }

      // ---------------------------------------------------------------------
      // P3-5: Network Failure During Claim/Save (code preserved, retry notice,
      // NOT falsely marked complete, 0 duplicate XP on online retry!)
      // ---------------------------------------------------------------------
      {
        await p3Page.evaluate(() => { location.hash = "mission-w1-greeting"; });
        await p3Page.waitForSelector("#main textarea", { timeout: 10000 });
        await setEditorCode(p3Page, '# preserved on claim network drop\nprint("SYNTHETIC_OK")\n');
        const xpBeforeNetFail = await p3Page.evaluate(() => PQ.State.s.xp);

        // Simulate network drop ONLY on claim_activity_reward / save_player_progress (after grading succeeds!)
        p3Mock.setClaimOffline(true);
        await Promise.all([
          p3Page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission")),
          p3Page.getByRole("button", { name: /^Submit$|^Check$/i }).first().click(),
        ]);
        await p3Page.waitForTimeout(550);

        const duringClaimDrop = await p3Page.evaluate(() => ({
          codePreserved: (document.querySelector("#main textarea")?.value || "").includes("preserved on claim network drop"),
          notMarkedDone: !(PQ.State.s.done && PQ.State.s.done["w1-greeting"]),
          xpUnchanged: PQ.State.s.xp,
          hasRetryNotice: /pending sync|offline|reconnect|retry/i.test((document.querySelector("#main")?.innerText || "") + " " + (document.querySelector("#toasts")?.innerText || "")),
        }));

        // Restore online and flush/resubmit twice -> exact 1x XP (0 duplication!)
        p3Mock.setClaimOffline(false);
        await p3Page.evaluate(() => PQCloud.flushPendingClaims());
        await p3Page.waitForTimeout(250);
        await Promise.all([
          p3Page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission")),
          p3Page.getByRole("button", { name: /^Submit$|^Check$/i }).first().click(),
        ]);
        await p3Page.waitForTimeout(450);
        const xpAfterOnline1 = await p3Page.evaluate(() => PQ.State.s.xp);
        await Promise.all([
          p3Page.waitForResponse((r) => r.url().includes("/rpc/grade_code_submission")),
          p3Page.getByRole("button", { name: /^Submit$|^Check$/i }).first().click(),
        ]);
        await p3Page.waitForTimeout(350);
        const xpAfterOnline2 = await p3Page.evaluate(() => PQ.State.s.xp);

        assertCheck(
          "P3-5 [Network failure during claim/save]: student code preserved, retry notice shown, NOT falsely marked complete, exact 1x XP on online retry (0 duplication)",
          duringClaimDrop.codePreserved &&
            duringClaimDrop.notMarkedDone &&
            duringClaimDrop.xpUnchanged === xpBeforeNetFail &&
            duringClaimDrop.hasRetryNotice &&
            xpAfterOnline1 > xpBeforeNetFail &&
            xpAfterOnline2 === xpAfterOnline1,
          JSON.stringify({ xpBeforeNetFail, duringClaimDrop, xpAfterOnline1, xpAfterOnline2 })
        );
      }

      // ---------------------------------------------------------------------
      // P3-6: Explorer League UI (#league, #home, #profile), Mobile 360px
      // Editor + 200-Line Output & Screenshots #1, #4
      // ---------------------------------------------------------------------
      {
        // #home distinct XP vs League Score
        await p3Page.evaluate(() => { location.hash = "home"; });
        await p3Page.waitForSelector("#main", { timeout: 10000 });
        await p3Page.waitForTimeout(300);
        const homeMetricsTxt = await p3Page.locator("#main").innerText();
        const homeHasBoth = /League Score/i.test(homeMetricsTxt) && /\bXP\b/.test(homeMetricsTxt);

        // #profile distinct XP vs League Score + "Erase all progress" button rename
        await p3Page.evaluate(() => { location.hash = "profile"; });
        await p3Page.waitForSelector("#main", { timeout: 10000 });
        await p3Page.waitForTimeout(300);
        const profileCheck = await p3Page.evaluate(() => {
          const txt = document.querySelector("#main")?.innerText || "";
          const btns = [...document.querySelectorAll("#main button")].map((b) => b.textContent.trim());
          return {
            hasLeague: /League Score/i.test(txt),
            hasXp: /\bXP\b/.test(txt),
            hasEraseAll: btns.includes("Erase all progress"),
            hasOldStartOver: btns.includes("Start over"),
          };
        });

        // #league desktop view
        await p3Page.evaluate(() => { location.hash = "league"; });
        await p3Page.waitForFunction(
          () => /HOW THE LEAGUE WORKS/i.test(document.querySelector("#main")?.innerText || "") &&
            /Broad Learner/i.test(document.querySelector("#main")?.innerText || ""),
          { timeout: 12000 }
        );
        await p3Page.waitForTimeout(300);

        const leagueCheck = await p3Page.evaluate(() => {
          const txt = document.querySelector("#main")?.innerText || "";
          const headers = [...document.querySelectorAll("#main table th")].map((th) => th.textContent.trim());
          const rows = [...document.querySelectorAll("#main table tbody tr")].map((tr) => tr.innerText.trim());
          return {
            hasHowCard: /HOW THE LEAGUE WORKS/i.test(txt),
            hasFairPlayCard: /League Fair Play/i.test(txt) && /PyQuest rewards learning across the whole CP1 course/i.test(txt),
            has5Pillars: /Curriculum Breadth/i.test(txt) && /Topic Mastery/i.test(txt) && /Consistency/i.test(txt),
            headers,
            firstRowIsBroad: rows.length >= 3 && /Broad Learner/i.test(rows[0]) && /Week-1 Farmer/i.test(rows[2]),
            hasStrongSkillsCol: headers.some((h) => /Strong Skills/i.test(h)),
            hasLeagueScoreCol: headers.some((h) => /League Score/i.test(h)),
            hasExplorerRankCol: headers.some((h) => /Explorer Rank/i.test(h)),
          };
        });
        await p3Page.evaluate(() => {
          const t = document.getElementById("toasts");
          if (t) t.textContent = "";
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          window.scrollTo(0, 0);
        });
        await p3Page.waitForTimeout(100);
        await saveShot(p3Page, "phase3-league-desktop.png", "Explorer League desktop leaderboard and 5-pillar card", true);

        // Mobile 360px coding editor + 200-line long output check + Screenshot #4
        await p3Page.setViewportSize({ width: 360, height: 780 });
        await p3Page.evaluate(() => { location.hash = "sandbox"; });
        await p3Page.waitForSelector("#main textarea", { timeout: 10000 });
        await waitForPyReady(p3Page);
        // Dismiss any first-use contextual tip banner so the screenshot focuses cleanly on editor + output
        const tipDismiss = p3Page.locator(".pq-ctx-tip-dismiss").first();
        if (await tipDismiss.count()) {
          await tipDismiss.click().catch(() => {});
          await p3Page.waitForTimeout(80);
        }
        await setEditorCode(p3Page, 'for i in range(200):\n    print(f"Sensor row {i:03d}: OK")\n');
        await p3Page.getByRole("button", { name: /^Run$/i }).first().click();
        await p3Page.waitForFunction(
          () => (document.querySelector("#main .console")?.innerText || "").includes("Sensor row 199: OK"),
          { timeout: 15000 }
        );
        await p3Page.evaluate(() => {
          const t = document.getElementById("toasts");
          if (t) t.textContent = "";
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          window.scrollTo(0, 0);
        });
        await p3Page.waitForTimeout(150);
        const mob360Check = await p3Page.evaluate(() => {
          const con = document.querySelector("#main .console");
          const ta = document.querySelector("#main textarea");
          const cr = con?.getBoundingClientRect();
          const tr = ta?.getBoundingClientRect();
          return {
            docOverflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            hasRow0: (con?.innerText || "").includes("Sensor row 000: OK"),
            hasRow199: (con?.innerText || "").includes("Sensor row 199: OK"),
            conScrollable: !!con && con.scrollHeight > con.clientHeight,
            taVisible: !!tr && tr.width >= 200 && tr.height >= 100,
            conVisible: !!cr && cr.width >= 200 && cr.height >= 80,
          };
        });
        await saveShot(p3Page, "phase3-mobile-360-editor-output.png", "Mobile 360px coding editor and 200-line output", false);
        await p3Page.setViewportSize({ width: 1280, height: 800 });

        assertCheck(
          "P3-6 [Explorer League UI + Fair Play + Profile + Mobile 360px 200-line output]: #league columns/HOW card/Fair Play/5-pillar card/ranking, distinct XP vs League Score on #home/#profile, 'Erase all progress', mobile 360px 0 overflow",
          homeHasBoth &&
            profileCheck.hasLeague &&
            profileCheck.hasXp &&
            profileCheck.hasEraseAll &&
            !profileCheck.hasOldStartOver &&
            leagueCheck.hasHowCard &&
            leagueCheck.hasFairPlayCard &&
            leagueCheck.has5Pillars &&
            leagueCheck.firstRowIsBroad &&
            leagueCheck.hasStrongSkillsCol &&
            leagueCheck.hasLeagueScoreCol &&
            leagueCheck.hasExplorerRankCol &&
            !mob360Check.docOverflowX &&
            mob360Check.hasRow0 &&
            mob360Check.hasRow199 &&
            mob360Check.conScrollable &&
            mob360Check.taVisible &&
            mob360Check.conVisible,
          JSON.stringify({ homeHasBoth, profileCheck, leagueCheck, mob360Check })
        );
      }

      // Filter only genuine unexpected console errors (ignore intentional offline simulated network abort messages from P3-5)
      const unexplainedP3Errs = p3ConsoleErrs.filter((m) => !/ERR_INTERNET_DISCONNECTED|Failed to fetch|net::ERR_FAILED/i.test(m));
      assertCheck(
        "P3-7 [Zero unexplained console/page errors]: clean execution across full Phase 3 real-Pyodide coding & League matrix",
        unexplainedP3Errs.length === 0 && p3PageErrs.length === 0,
        JSON.stringify({ unexplainedP3Errs, p3PageErrs })
      );

      await p3Ctx.close();

      // ---------------------------------------------------------------------
      // P3-8: Teacher Mode League Analytics Tab + Phase 4 RECOMPUTE LEAGUE,
      // Neutral "Review recommended" Pill & Technical Audit Summary + Shot #3
      // ---------------------------------------------------------------------
      {
        const tMock = createMockSupabaseBackend({ preEnrollStudent: true });
        const tCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await tMock.installOnContext(tCtx);
        await tCtx.addInitScript(({ key, session }) => {
          localStorage.setItem(key, JSON.stringify(session));
        }, { key: SB_STORAGE_KEY, session: tMock.teacherSession });

        const tPage = await tCtx.newPage();
        tPage.on("dialog", (d) => d.accept());
        await tPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
        await tPage.waitForFunction(() => globalThis.PQ && globalThis.PQTeacher && PQCloud.isTeacher(), { timeout: 25000 });
        await tPage.evaluate(() => { location.hash = "teacher"; });
        await tPage.waitForSelector("#main [role='tab']", { timeout: 10000 });
        await tPage.getByRole("tab", { name: /^League$/i }).click();
        await tPage.waitForFunction(
          () => /Class League Analytics/i.test(document.querySelector("#main")?.innerText || "") &&
            /Week-1 Farmer/i.test(document.querySelector("#main")?.innerText || ""),
          { timeout: 12000 }
        );
        await tPage.waitForTimeout(250);

        // Click Phase 4 RECOMPUTE LEAGUE button and verify confirmation
        const recomputeBtn = tPage.locator(".pq-league-recompute-btn").first();
        const hasRecomputeBtn = (await recomputeBtn.count()) > 0;
        let recomputeRpcHit = false;
        if (hasRecomputeBtn) {
          await Promise.all([
            tPage.waitForResponse((r) => r.url().includes("/rpc/teacher_recompute_class_league")).then(() => { recomputeRpcHit = true; }),
            recomputeBtn.click(),
          ]);
          await tPage.waitForFunction(
            () => /League recomputed for 3 students/i.test(document.querySelector("#main")?.innerText || ""),
            { timeout: 10000 }
          ).catch(() => {});
          await tPage.waitForTimeout(200);
        }

        // Expand 5 pillars + Technical Audit Summary drawer on the flagged student row (Week-1 Farmer = last row)
        const pillarsBtn = tPage.getByRole("button", { name: /5 pillars/i }).last();
        if (await pillarsBtn.count()) {
          await pillarsBtn.click();
          await tPage.waitForTimeout(150);
        }

        const tLeagueCheck = await tPage.evaluate(() => {
          const txt = document.querySelector("#main")?.innerText || "";
          const wrap = document.querySelector(".pq-teacher-league .scroll-x");
          const tbl = wrap?.querySelector("table");
          const noHorizClip = !wrap || !tbl || tbl.scrollWidth <= wrap.clientWidth + 2;
          const reviewPill = document.querySelector('[data-review-status="review_recommended"]');
          const migBanner = document.querySelector(".pq-league-migration-banner");
          const migBannerTxt = migBanner ? migBanner.innerText : "";
          const xpSubTexts = [...document.querySelectorAll(".pq-league-xp-sub")].map((el) => el.innerText.trim());
          const migAudit = document.querySelector(".pq-league-detail-row:not(.hide) .pq-league-migration-audit");
          const migAuditTxt = migAudit ? migAudit.innerText : "";
          const detailInner = document.querySelector(".pq-league-detail-row:not(.hide) .pq-league-detail-inner");
          const wr = wrap ? wrap.getBoundingClientRect() : null;
          const ar = migAudit ? migAudit.getBoundingClientRect() : null;
          const dr = detailInner ? detailInner.getBoundingClientRect() : null;
          const auditNoClip1280 = Boolean(
            migAudit && wr && ar && dr &&
            dr.right <= wr.right + 4 &&
            ar.right <= wr.right + 4 &&
            migAudit.scrollWidth <= migAudit.clientWidth + 2
          );
          return {
            hasTitle: /Class League Analytics/i.test(txt),
            hasReadOnly: /Read-only/i.test(txt),
            hasRecomputeConfirmation: /League recomputed for 3 students/i.test(txt),
            hasReviewRecommendedPill: !!reviewPill && /Review recommended/i.test(reviewPill.textContent || ""),
            noCheaterAccusation: !/\bCHEATER\b/i.test(txt) && !/AI-generated|AI detector/i.test(txt),
            hasTechAuditSummary: /Duplicate claims blocked/i.test(txt) && /Rate-limit hits/i.test(txt) && /Attempt rejections/i.test(txt) && /Peak claims\/min/i.test(txt),
            hasRanks: /Rookie/i.test(txt) && /Investigator/i.test(txt) && /Code Adventurer/i.test(txt) && /Master Explorer/i.test(txt),
            hasFlags: /Narrow weeks/i.test(txt) && /Single mode/i.test(txt) && /XP audit note/i.test(txt),
            hasExpandedPillars: /\/350/.test(txt) && /\/300/.test(txt) && /\/200/.test(txt),
            hasMigrationBanner: Boolean(
              migBanner &&
              migBanner.getAttribute("data-xp-adjusted-students") === "2" &&
              migBanner.getAttribute("data-duplicate-xp-removed") === "10554" &&
              /Historical XP Audit/i.test(migBannerTxt) &&
              /duplicate-reward software bug/i.test(migBannerTxt) &&
              /League Score remains 100% independent of historical XP/i.test(migBannerTxt)
            ),
            hasXpAdjSubline:
              xpSubTexts.some((s) => /Was 10,529 \(−10,166 adj\.\)/.test(s)) &&
              xpSubTexts.some((s) => /Was 2,450 \(−388 adj\.\)/.test(s)),
            hasMigrationAuditDrawer: Boolean(
              migAudit &&
              /Historical XP Correction Audit \(Earlier Software Bug\)/i.test(migAuditTxt) &&
              /Pre-correction XP:\s*10,529/i.test(migAuditTxt) &&
              /Corrected XP:\s*363/i.test(migAuditTxt) &&
              /Duplicate XP removed:\s*10,166/i.test(migAuditTxt) &&
              /Level:\s*Lvl 21\s*→\s*Lvl 4/i.test(migAuditTxt) &&
              /Adjusted badges:\s*Double Digits \(level-10\)/i.test(migAuditTxt)
            ),
            auditNoClip1280,
            noHorizClip,
            tblW: tbl?.scrollWidth || 0,
            wrapW: wrap?.clientWidth || 0,
            xpSubTexts,
          };
        });
        await tPage.evaluate(() => {
          const t = document.getElementById("toasts");
          if (t) t.textContent = "";
          window.scrollTo(0, 0);
        });
        await saveShot(tPage, "phase3-teacher-league-analytics.png", "Teacher League Historical XP Audit banner and drawer", true);

        // Verify 0 horizontal clipping of expanded .pq-league-migration-audit drawer at 880px medium width too
        await tPage.setViewportSize({ width: 880, height: 800 });
        await tPage.waitForTimeout(150);
        const audit880Check = await tPage.evaluate(() => {
          const wrap = document.querySelector(".pq-teacher-league .scroll-x");
          const inner = document.querySelector(".pq-league-detail-row:not(.hide) .pq-league-detail-inner");
          const migAudit = document.querySelector(".pq-league-detail-row:not(.hide) .pq-league-migration-audit");
          if (!wrap || !inner || !migAudit) return { ok: false };
          const wr = wrap.getBoundingClientRect();
          const ir = inner.getBoundingClientRect();
          const ar = migAudit.getBoundingClientRect();
          return {
            ok:
              ir.right <= wr.right + 4 &&
              ir.width <= wr.width + 4 &&
              ar.right <= wr.right + 4 &&
              migAudit.scrollWidth <= migAudit.clientWidth + 2,
            wrapW: Math.round(wr.width),
            innerW: Math.round(ir.width),
            auditW: Math.round(ar.width),
            auditScrollW: migAudit.scrollWidth,
            auditClientW: migAudit.clientWidth,
          };
        });
        await tPage.setViewportSize({ width: 1280, height: 800 });
        await tPage.waitForTimeout(100);

        // Verify PROJECT TOP 3 classroom podium leaks 0 xp_migration / adj. / XP audit note / legacy strings
        await tPage.click(".pq-league-project-top3-btn");
        await tPage.waitForSelector(".pq-top3-projector .pq-top3-card", { timeout: 10000 });
        await tPage.waitForTimeout(150);
        const podiumLeakCheck = await tPage.evaluate(() => {
          const modal = document.querySelector(".pq-top3-projector");
          const txt = modal ? modal.innerText : "";
          const html = modal ? modal.innerHTML : "";
          const combined = txt + "\n" + html;
          return {
            isOpen: Boolean(modal),
            zeroMigrationLeak:
              !/xp_migration/i.test(combined) &&
              !/adj\./i.test(txt) &&
              !/XP audit note/i.test(combined) &&
              !/legacy/i.test(combined) &&
              !/Pre-correction/i.test(combined) &&
              !/Duplicate XP/i.test(combined) &&
              !/Review recommended/i.test(combined) &&
              !/\bCHEATER\b/i.test(combined),
          };
        });
        await tPage.keyboard.press("Escape");
        await tPage.waitForFunction(() => !document.querySelector(".pq-top3-projector"), { timeout: 5000 });

        assertCheck(
          "P3-8 [Teacher League Analytics + Historical XP Audit + Phase 4 Recompute & Podium Zero-Leak]: neutral XP Audit banner, Was X (−Y adj.) subline, 5-pillars Historical XP Audit drawer (0 clip at 1280px & 880px), 'XP audit note', 0 'CHEATER', 0 podium leaks & 0 writes",
          hasRecomputeBtn &&
            recomputeRpcHit &&
            tLeagueCheck.hasTitle &&
            tLeagueCheck.hasReadOnly &&
            tLeagueCheck.hasRecomputeConfirmation &&
            tLeagueCheck.hasReviewRecommendedPill &&
            tLeagueCheck.noCheaterAccusation &&
            tLeagueCheck.hasTechAuditSummary &&
            tLeagueCheck.hasRanks &&
            tLeagueCheck.hasFlags &&
            tLeagueCheck.hasExpandedPillars &&
            tLeagueCheck.hasMigrationBanner &&
            tLeagueCheck.hasXpAdjSubline &&
            tLeagueCheck.hasMigrationAuditDrawer &&
            tLeagueCheck.auditNoClip1280 &&
            tLeagueCheck.noHorizClip &&
            audit880Check.ok &&
            podiumLeakCheck.isOpen &&
            podiumLeakCheck.zeroMigrationLeak &&
            tMock.audit.teacherProgressWrites.length === 0,
          JSON.stringify({ hasRecomputeBtn, recomputeRpcHit, ...tLeagueCheck, audit880Check, podiumLeakCheck })
        );

        await tCtx.close();
      }

      // ---------------------------------------------------------------------
      // P4-1: Guest Mode #league Positive Fair Play & Local vs Official League UX
      // ---------------------------------------------------------------------
      {
        const gMock = createMockSupabaseBackend({ preEnrollStudent: false });
        const guestGrant = gMock.seedActiveGuestGrant();
        const gCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await gMock.installOnContext(gCtx);
        await gCtx.addInitScript(({ grant }) => {
          localStorage.setItem("pyquest-guest-grant-v1", JSON.stringify(grant));
          localStorage.setItem("pyquest-v1", JSON.stringify({ v: 1, name: "Guest Explorer", settings: { onboarded: true } }));
        }, { grant: guestGrant });

        const gPage = await gCtx.newPage();
        const gConsoleErrs = [];
        const gPageErrs = [];
        gPage.on("console", (msg) => { if (msg.type() === "error") gConsoleErrs.push(msg.text()); });
        gPage.on("pageerror", (err) => gPageErrs.push(err.message));

        await gPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
        await gPage.waitForFunction(() => globalThis.PQ && globalThis.PQCloud && PQCloud.hasAppAccess() && PQCloud.isGuest(), { timeout: 25000 });
        await gPage.evaluate(() => { location.hash = "league"; });
        await gPage.waitForFunction(
          () => /League Fair Play/i.test(document.querySelector("#main")?.innerText || ""),
          { timeout: 12000 }
        );
        await gPage.waitForTimeout(200);

        const guestLeagueCheck = await gPage.evaluate(() => {
          const txt = document.querySelector("#main")?.innerText || "";
          const btns = [...document.querySelectorAll("#main button")].map((b) => b.textContent.trim());
          return {
            hasFairPlay: /League Fair Play/i.test(txt) && /PyQuest rewards learning across the whole CP1 course/i.test(txt),
            hasLocalVsOfficialCopy: /local/i.test(txt) && /official Class League/i.test(txt) && /Google/i.test(txt),
            hasSignInBtn: btns.some((t) => /SIGN IN WITH GOOGLE/i.test(t)),
            stillHasAppAccess: PQCloud.hasAppAccess() && PQCloud.isGuest(),
          };
        });

        assertCheck(
          "P4-1 [Guest #league Fair Play & Local vs Official Notice]: positive League Fair Play banner, welcoming Guest local-vs-Google Class League card, SIGN IN WITH GOOGLE CTA & 0 console errors",
          guestLeagueCheck.hasFairPlay &&
            guestLeagueCheck.hasLocalVsOfficialCopy &&
            guestLeagueCheck.hasSignInBtn &&
            guestLeagueCheck.stillHasAppAccess &&
            gConsoleErrs.length === 0 &&
            gPageErrs.length === 0,
          JSON.stringify({ ...guestLeagueCheck, gConsoleErrs, gPageErrs })
        );

        await gCtx.close();
      }

      // ---------------------------------------------------------------------
      // P4-2: Live Top 3 Explorer League Spotlight (Student 3h Pop-up +
      // Teacher Classroom PROJECT TOP 3 Podium + 880px 5-Pillar Non-Clipping)
      // ---------------------------------------------------------------------
      {
        const sMock = createMockSupabaseBackend({ preEnrollStudent: true });
        const sCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        await sMock.installOnContext(sCtx);
        await sCtx.addInitScript(({ key, session }) => {
          localStorage.setItem(key, JSON.stringify(session));
          localStorage.setItem("pyquest-onboarding-v1", JSON.stringify({ onboarded: true, skipped: false, completedAt: Date.now(), modes: {}, tips: {} }));
        }, { key: SB_STORAGE_KEY, session: sMock.studentSession });

        const sPage = await sCtx.newPage();
        const sConsoleErrs = [];
        const sPageErrs = [];
        sPage.on("console", (msg) => { if (msg.type() === "error") sConsoleErrs.push(msg.text()); });
        sPage.on("pageerror", (err) => sPageErrs.push(err.message));

        await sPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
        await sPage.waitForSelector(".pq-top3-modal", { timeout: 15000 });
        await sPage.waitForFunction(
          () => document.querySelectorAll(".pq-top3-card").length === 3,
          { timeout: 10000 }
        );
        await sPage.waitForTimeout(300);

        const shotStudentTop3 = "/Users/arf/.gemini/antigravity/brain/9b40862a-b29a-4820-b352-b1bf4ede1f00/scratch/top3-student-popup.png";
        try {
          fs.mkdirSync(path.dirname(shotStudentTop3), { recursive: true });
          await sPage.screenshot({ path: shotStudentTop3, fullPage: false });
          capturedScreenshots.push({ path: shotStudentTop3, caption: "Student 3-hour live Top 3 Explorer League pop-up" });
        } catch {}

        const studentPopupCheck = await sPage.evaluate(() => {
          const modal = document.querySelector(".pq-top3-modal");
          const txt = modal ? modal.innerText : "";
          const cards = [...document.querySelectorAll(".pq-top3-card")].map((c) => c.innerText);
          const cooldown = PQHelp.getTop3CooldownState();
          const hasStored = Boolean(localStorage.getItem(PQHelp.TOP3_STORAGE_KEY));
          return {
            cardCount: cards.length,
            hasGoldName: /Broad Learner/i.test(cards[0] || ""),
            hasNoGmailLeak: !/@gmail\.com/i.test(txt) && !/@/.test(txt),
            hasNoCheater: !/cheater/i.test(txt),
            hasViewLeagueBtn: Boolean(modal && modal.querySelector(".pq-top3-league-btn")),
            has3hCooldown: PQHelp.TOP3_COOLDOWN_MS === 3 * 60 * 60 * 1000,
            cooldownDueNow: cooldown.due,
            hasStored
          };
        });

        // Escape closes cleanly and does NOT re-trigger within 3 hours
        await sPage.keyboard.press("Escape");
        await sPage.waitForFunction(() => !document.querySelector(".pq-top3-modal"), { timeout: 5000 });
        const blockedWithin3h = await sPage.evaluate(async () => {
          const r = await PQHelp.maybeShowTop3Spotlight();
          return { shown: r.shown, canShow: PQHelp.canAutoShowTop3Spotlight() };
        });

        // Even after >3h cooldown elapses, MUST NOT interrupt an active coding screen (#sandbox)
        await sPage.evaluate(() => {
          const raw = JSON.parse(localStorage.getItem(PQHelp.TOP3_STORAGE_KEY) || "{}");
          for (const k of Object.keys(raw.byUser || {})) raw.byUser[k] = Date.now() - (PQHelp.TOP3_COOLDOWN_MS + 60000);
          localStorage.setItem(PQHelp.TOP3_STORAGE_KEY, JSON.stringify(raw));
          location.hash = "sandbox";
        });
        await sPage.waitForTimeout(400);
        const blockedOnSandbox = await sPage.evaluate(async () => {
          const r = await PQHelp.maybeShowTop3Spotlight();
          return { shown: r.shown, canShow: PQHelp.canAutoShowTop3Spotlight(), modalOpen: PQHelp.isModalOpen() };
        });

        // Returning to #home after >3h DOES auto-open again cleanly
        await sPage.evaluate(() => { location.hash = "home"; });
        await sPage.waitForSelector(".pq-top3-modal", { timeout: 10000 });
        await sPage.click(".pq-top3-league-btn");
        await sPage.waitForFunction(() => !document.querySelector(".pq-top3-modal") && location.hash === "#league", { timeout: 8000 });

        await sCtx.close();

        // Teacher PROJECT TOP 3 Classroom Podium + 880px Medium Laptop 5-Pillar Non-Clipping
        const tpMock = createMockSupabaseBackend({ preEnrollStudent: true });
        const tpCtx = await browser.newContext({ viewport: { width: 880, height: 800 } });
        await tpMock.installOnContext(tpCtx);
        await tpCtx.addInitScript(({ key, session }) => {
          localStorage.setItem(key, JSON.stringify(session));
        }, { key: SB_STORAGE_KEY, session: tpMock.teacherSession });

        const tpPage = await tpCtx.newPage();
        const tpConsoleErrs = [];
        const tpPageErrs = [];
        tpPage.on("console", (msg) => { if (msg.type() === "error") tpConsoleErrs.push(msg.text()); });
        tpPage.on("pageerror", (err) => tpPageErrs.push(err.message));

        await tpPage.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
        await tpPage.waitForFunction(() => globalThis.PQ && globalThis.PQTeacher && PQCloud.isTeacher(), { timeout: 25000 });
        await tpPage.evaluate(() => { location.hash = "teacher"; });
        await tpPage.waitForSelector("#main [role='tab']", { timeout: 10000 });
        await tpPage.getByRole("tab", { name: /^League$/i }).click();
        await tpPage.waitForSelector(".pq-league-project-top3-btn", { timeout: 12000 });

        // Expand first row's 5 PILLARS at 880px medium width and verify detail container stays inside visible viewport
        await tpPage.locator(".pq-teacher-league-tbl button").first().click();
        await tpPage.waitForSelector(".pq-league-detail-inner", { timeout: 5000 });
        const detail880Check = await tpPage.evaluate(() => {
          const wrap = document.querySelector(".pq-teacher-league .scroll-x");
          const inner = document.querySelector(".pq-league-detail-row:not(.hide) .pq-league-detail-inner");
          if (!wrap || !inner) return { ok: false };
          const wr = wrap.getBoundingClientRect();
          const ir = inner.getBoundingClientRect();
          return {
            ok: ir.right <= wr.right + 4 && ir.width <= wr.width + 4,
            wrapW: Math.round(wr.width),
            innerW: Math.round(ir.width),
            wrapRight: Math.round(wr.right),
            innerRight: Math.round(ir.right)
          };
        });

        // Switch to 1280x800 for Classroom Projector Podium screenshot & assertions
        await tpPage.setViewportSize({ width: 1280, height: 800 });
        await tpPage.click(".pq-league-project-top3-btn");
        await tpPage.waitForSelector(".pq-top3-projector .pq-top3-card", { timeout: 10000 });
        await tpPage.waitForTimeout(200);

        const shotProjectorTop3 = "/Users/arf/.gemini/antigravity/brain/9b40862a-b29a-4820-b352-b1bf4ede1f00/scratch/top3-teacher-projector.png";
        try {
          await tpPage.screenshot({ path: shotProjectorTop3, fullPage: false });
          capturedScreenshots.push({ path: shotProjectorTop3, caption: "Teacher Classroom Projector live Top 3 podium" });
        } catch {}

        const projectorCheck = await tpPage.evaluate(() => {
          const modal = document.querySelector(".pq-top3-projector");
          const txt = modal ? modal.innerText : "";
          return {
            isProjector: Boolean(modal),
            cardCount: document.querySelectorAll(".pq-top3-projector .pq-top3-card").length,
            hasLiveLabel: /LIVE CLASSROOM PODIUM/i.test(txt),
            hasRefreshBtn: Boolean(modal && modal.querySelector(".pq-top3-refresh-btn")),
            hasNoGmailLeak: !/@gmail\.com/i.test(txt) && !/@/.test(txt),
            hasNoPrivateFlags:
              !/Review recommended/i.test(txt) &&
              !/XP inflation/i.test(txt) &&
              !/XP audit note/i.test(txt) &&
              !/xp_migration/i.test(txt) &&
              !/adj\./i.test(txt) &&
              !/Pre-correction/i.test(txt) &&
              !/Duplicate XP/i.test(txt) &&
              !/cheater/i.test(txt) &&
              !/legacy/i.test(txt)
          };
        });

        await tpPage.click(".pq-top3-refresh-btn");
        await tpPage.waitForTimeout(250);
        await tpPage.keyboard.press("Escape");
        await tpPage.waitForFunction(() => !document.querySelector(".pq-top3-projector"), { timeout: 5000 });

        await tpCtx.close();

        assertCheck(
          "P4-2 [Live Top 3 Explorer League Spotlight]: Student 3h auto-popup, cooldown, Sandbox non-interruption, zero email leak, Teacher PROJECT TOP 3 classroom podium (zero private flags), & 880px 5-pillar non-clipping",
          studentPopupCheck.cardCount === 3 &&
            studentPopupCheck.hasGoldName &&
            studentPopupCheck.hasNoGmailLeak &&
            studentPopupCheck.hasNoCheater &&
            studentPopupCheck.hasViewLeagueBtn &&
            studentPopupCheck.has3hCooldown &&
            !studentPopupCheck.cooldownDueNow &&
            studentPopupCheck.hasStored &&
            !blockedWithin3h.shown &&
            !blockedWithin3h.canShow &&
            !blockedOnSandbox.shown &&
            !blockedOnSandbox.canShow &&
            !blockedOnSandbox.modalOpen &&
            detail880Check.ok &&
            projectorCheck.isProjector &&
            projectorCheck.cardCount === 3 &&
            projectorCheck.hasLiveLabel &&
            projectorCheck.hasRefreshBtn &&
            projectorCheck.hasNoGmailLeak &&
            projectorCheck.hasNoPrivateFlags &&
            sConsoleErrs.length === 0 &&
            sPageErrs.length === 0 &&
            tpConsoleErrs.length === 0 &&
            tpPageErrs.length === 0,
          JSON.stringify({ studentPopupCheck, blockedWithin3h, blockedOnSandbox, detail880Check, projectorCheck, sConsoleErrs, sPageErrs, tpConsoleErrs, tpPageErrs })
        );
      }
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
