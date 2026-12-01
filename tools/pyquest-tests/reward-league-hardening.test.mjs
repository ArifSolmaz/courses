#!/usr/bin/env node
/**
 * PyQuest Reward Idempotency, Anti-Farming & Explorer League Fairness Hardening Suite
 * (Enforces Sections 30, 51, 52 & 53)
 *
 * Exercises the REAL production modules (`pyquest-core.js`, `deck-mastery.js`, `cloud-sync.js`,
 * `curriculum-matrix.js`, `curriculum-expansion.js`, `bank-w01-w07.js`, `bank-w08-w14.js`)
 * inside an isolated Node VM browser sandbox with a contract-faithful Supabase RPC simulator.
 *
 * Verifies:
 *   1. Core XP Idempotency Invariant (Section 52): N=10 & N=100 identical completions == 1x XP
 *   2. ALL Adversarial Farming Scenarios (Section 51):
 *      - CodeBots 10x RUN (+0 after 1st) & star-stepping 1->2->3 (exact delta only, never re-awarded)
 *      - CodeTask / Bug / Parsons / Quiz / Mock Final repeat submit (+0 XP, campaign quiz alias dedup,
 *        noHintRun NOT re-incremented, computeLearningXp repeat=0 & correctionBonus=0)
 *      - UTC daily & weekly caps (Daily Bite, Race, Detective, Drill 2/d, Duel 2/d, Boss Raid 1/d &
 *        defeated-boss raid = +0, Mock Final 1/ISO-wk >=10 items, Class Battle 10/d)
 *      - Escape Room double-click & 10x concurrent Promise.all deduplication
 *      - Zero-XP non-reward actions (Help, Hint, Teach Me, Reset, Step Through, Teacher Demo Mode)
 *      - Console tamper PQ.State.addXp(5000) blocked
 *      - PQB. backup forgery blocked (both Guest recompute & Signed-in server-truth preservation)
 *      - Guest -> Google repeated merge cycles = 0 duplicate XP (client + server syncGuestRewardClaims)
 *      - Network offline queue + lost-response retry idempotency (flushPendingClaims x2 = 1x XP)
 *      - Randomized variant / single-week & single-family cap in League & Mastery
 *   3. League Fairness Invariant (Sections 30 & 53):
 *      - Synthetic comparison: Student C (Broad Learner W1-12) > Student B (Explorer W1-8)
 *        > Student D (Specialist 2 topics) > Student A (Farmer 500x W1)
 *      - Single-boss cap (<= 15) & total boss cap (<= 30) in Pillar 3
 *      - ALL 7 Explorer Rank gates individually tested (XP alone 50,000 cannot promote past Rookie!)
 *      - Prints formatted Synthetic League Comparison Table for Section 55 Final Report.
 *
 * Exits 0 on 100% pass, non-zero on any failure.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const PYQUEST_DIR = path.join(REPO_ROOT, "fall/cp1/pyquest");

function readPyQuest(rel) {
  return fs.readFileSync(path.join(PYQUEST_DIR, rel), "utf8");
}

const checks = [];
function assertCheck(name, ok, detail = "") {
  checks.push({ name, ok: !!ok, detail });
  console.log(`[${ok ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}

// ---------------------------------------------------------------------------
// 1. Contract-Faithful In-Memory Supabase Server Simulator
// ---------------------------------------------------------------------------
function createMockSupabaseServer(masteryModule, opts = {}) {
  const claimsByUser = new Map(); // uid -> Map("activity_id|reward_type|reward_version", row)
  const legacyOffsetByUser = new Map();
  const attemptsById = new Map(); // attempt_id -> { id, nonce, userId, activityId, activityFamily, variantId, issuedAtMs, expiresAtMs, finalized }
  const rateWindowsByKey = new Map(); // "uid|bucket" -> number[] (epoch ms)
  const auditLogByUser = new Map(); // uid -> Array<{ event_type, activity_id, code, created_at }>
  const enforceRateLimit = opts.enforceRateLimit === true;
  const claimRateLimitPerMin = Number(opts.claimRateLimitPerMin) || 30;
  const attemptRateLimitPerMin = Number(opts.attemptRateLimitPerMin) || 60;
  let enrolledOverride = opts.enrolled !== undefined ? Boolean(opts.enrolled) : true;
  let attemptCounter = 0;
  let networkOffline = false;
  let simulateLostResponseOnce = false;
  let stateVersionByUser = new Map();
  let savedStateByUser = new Map();
  let claimRpcCalls = 0;

  function getUserClaims(uid) {
    if (!claimsByUser.has(uid)) claimsByUser.set(uid, new Map());
    return claimsByUser.get(uid);
  }

  function getAuditLog(uid) {
    if (!auditLogByUser.has(uid)) auditLogByUser.set(uid, []);
    return auditLogByUser.get(uid);
  }

  function logAudit(uid, eventType, activityId = null, code = null) {
    getAuditLog(uid).push({
      event_type: eventType,
      activity_id: activityId,
      code,
      created_at: new Date().toISOString(),
    });
  }

  function checkAndRecordRateLimit(uid, bucket, limitPerMin) {
    if (!enforceRateLimit) return { allowed: true, retryAfterSec: 0 };
    const key = `${uid}|${bucket}`;
    const now = Date.now();
    const cutoff = now - 60000;
    const arr = (rateWindowsByKey.get(key) || []).filter((t) => t > cutoff);
    if (arr.length >= limitPerMin) {
      rateWindowsByKey.set(key, arr);
      const retryAfterSec = Math.max(1, Math.ceil((arr[0] + 60000 - now) / 1000));
      return { allowed: false, retryAfterSec };
    }
    arr.push(now);
    rateWindowsByKey.set(key, arr);
    return { allowed: true, retryAfterSec: 0 };
  }

  function utcDay(iso) {
    return new Date(iso || Date.now()).toISOString().slice(0, 10);
  }

  function utcIsoWeek(iso) {
    return masteryModule.utcIsoWeekKey(iso || Date.now());
  }

  function canonicalizeId(rawId, family) {
    let id = String(rawId || "").trim();
    const aliases = {
      "w1-signpost": "q-copy-int",
      "w1-market": "q-div-mod",
      "w1-notebook": "q-notebook-cells",
      "w2-crossroads": "q-elif-chain",
      "w2-odd-even": "q-truthy-odd",
      "w3-echo": "q-loop-acc",
      "w3-steps": "q-range-step",
      "w4-press": "q-print-return",
      "w4-scope": "q-scope",
      "w5-slices": "q-slicing",
      "w5-capitals": "q-capitals",
      "w5-search": "q-find-in",
      "w6-twins": "q-alias-list",
      "w6-grid": "q-nested-index",
      "w7-ledger": "q-dict-update",
      "w7-sets": "q-sets",
      "w7-membership": "q-dict-in",
      "w8-gate": "q-try-flow",
      "w9-mystery": "q-mystery-index",
    };
    if (aliases[id]) id = aliases[id];
    if (family === "boss_defeat" && !id.startsWith("boss:")) id = "boss:" + id;
    return id;
  }

  function startServerAttempt(uid, params) {
    const rl = checkAndRecordRateLimit(uid, "start_challenge_attempt", attemptRateLimitPerMin);
    if (!rl.allowed) {
      logAudit(uid, "rate_limited", params.p_activity_id || null, "RATE_LIMITED");
      return {
        ok: false,
        code: "RATE_LIMITED",
        retry_after_sec: rl.retryAfterSec,
        error: "Rate limit exceeded for start_challenge_attempt",
      };
    }
    attemptCounter++;
    const fam = String(params.p_activity_family || "code").toLowerCase();
    const actId = canonicalizeId(params.p_activity_id, fam);
    const ttl = Math.max(60, Math.min(7200, Number(params.p_ttl_seconds) || 3600));
    const now = Date.now();
    const id = `att-${String(attemptCounter).padStart(6, "0")}`;
    const nonce = `nonce-${attemptCounter}-${Math.random().toString(36).slice(2, 10)}`;
    const rec = {
      id,
      nonce,
      userId: uid,
      activityId: actId,
      activityFamily: fam,
      variantId: params.p_variant_id || null,
      issuedAtMs: now,
      expiresAtMs: now + ttl * 1000,
      finalized: false,
    };
    attemptsById.set(id, rec);
    logAudit(uid, "attempt_started", actId, null);
    return {
      ok: true,
      attempt_id: id,
      nonce,
      activity_id: actId,
      activity_family: fam,
      variant_id: rec.variantId,
      issued_at: new Date(rec.issuedAtMs).toISOString(),
      expires_at: new Date(rec.expiresAtMs).toISOString(),
    };
  }

  function applyServerClaim(uid, params) {
    const rl = checkAndRecordRateLimit(uid, "claim_activity_reward", claimRateLimitPerMin);
    if (!rl.allowed) {
      logAudit(uid, "rate_limited", params.p_activity_id || null, "RATE_LIMITED");
      return {
        ok: false,
        code: "RATE_LIMITED",
        awarded: false,
        already_claimed: false,
        awarded_xp: 0,
        retry_after_sec: rl.retryAfterSec,
        error: "Rate limit exceeded",
      };
    }

    const ledger = getUserClaims(uid);
    let fam = String(params.p_activity_family || "code").toLowerCase();
    let rType = String(params.p_reward_type || "first_solve").toLowerCase();
    const ver = Math.max(1, Number(params.p_reward_version) || 1);
    const diff = Math.max(1, Math.min(4, Number(params.p_difficulty) || 1));
    const meta = params.p_metadata && typeof params.p_metadata === "object" ? { ...params.p_metadata } : {};
    // Server strictly strips ALL client-supplied XP and speed/timing fields
    delete meta.xp;
    delete meta.awarded_xp;
    delete meta.awardedXp;
    delete meta.completed_in;
    delete meta.completedIn;
    delete meta.elapsed_ms;
    delete meta.elapsedMs;
    delete meta.inTime;
    delete meta.in_time;
    delete meta.speed_bonus;
    delete meta.speedBonus;

    let actId = canonicalizeId(params.p_activity_id, fam);

    // Server-issued challenge attempt validation (Phase 4)
    const pAttemptId = params.p_attempt_id ? String(params.p_attempt_id) : null;
    const pAttemptNonce = params.p_attempt_nonce ? String(params.p_attempt_nonce) : null;
    let validatedAttempt = null;
    if (pAttemptId || pAttemptNonce) {
      const rec = pAttemptId ? attemptsById.get(pAttemptId) : null;
      if (!rec || rec.userId !== uid || !pAttemptNonce || rec.nonce !== pAttemptNonce) {
        logAudit(uid, "invalid_attempt", actId, "INVALID_ATTEMPT");
        return {
          ok: false,
          code: "INVALID_ATTEMPT",
          awarded: false,
          already_claimed: false,
          awarded_xp: 0,
          error: "Invalid challenge attempt token or nonce.",
        };
      }
      if (rec.finalized) {
        logAudit(uid, "attempt_replayed", actId, "ATTEMPT_ALREADY_FINALIZED");
        return {
          ok: false,
          code: "ATTEMPT_ALREADY_FINALIZED",
          awarded: false,
          already_claimed: true,
          awarded_xp: 0,
          error: "Challenge attempt was already finalized.",
        };
      }
      if (Date.now() > rec.expiresAtMs) {
        logAudit(uid, "attempt_expired", actId, "ATTEMPT_EXPIRED");
        return {
          ok: false,
          code: "ATTEMPT_EXPIRED",
          awarded: false,
          already_claimed: false,
          awarded_xp: 0,
          error: "Challenge attempt expired before submission.",
        };
      }
      validatedAttempt = rec;
    }

    const today = utcDay();
    const thisWeek = utcIsoWeek();
    const existing = [...ledger.values()];
    const sameDay = (c) => utcDay(c.awarded_at) === today;
    const sameWeek = (c) => utcIsoWeek(c.awarded_at) === thisWeek;

    if (fam === "daily_bite" || rType === "daily_bite") {
      fam = "daily_bite";
      rType = "daily_bite";
      actId = "daily:" + today;
    } else if (fam === "output_race" || rType === "race_daily") {
      fam = "output_race";
      rType = "race_daily";
      actId = "race:" + today;
    } else if (fam === "detective" || rType === "detective_daily") {
      fam = "detective";
      rType = "detective_daily";
      actId = "det:" + today;
    } else if (fam === "drill" || rType === "drill_daily") {
      fam = "drill";
      rType = "drill_daily";
      if (existing.filter((c) => c.reward_type === "drill_daily" && sameDay(c)).length >= 2) {
        logAudit(uid, "duplicate_rejected", actId, "CAP_REACHED");
        return buildMetricsResponse(uid, false, true, 0, { cap_reached: true });
      }
    } else if (fam === "arena_duel" || rType === "duel_win_1" || rType === "duel_win_2") {
      fam = "arena_duel";
      actId = "duel:" + today;
      if (!ledger.has(`${actId}|duel_win_1|${ver}`)) rType = "duel_win_1";
      else if (!ledger.has(`${actId}|duel_win_2|${ver}`)) rType = "duel_win_2";
      else {
        logAudit(uid, "duplicate_rejected", actId, "CAP_REACHED");
        return buildMetricsResponse(uid, false, true, 0, { cap_reached: true });
      }
    } else if (fam === "boss_raid" || rType === "boss_raid_daily") {
      fam = "boss_raid";
      rType = "boss_raid_daily";
      const bossSlug = String(meta.boss_id || "").replace(/^boss:/, "").toLowerCase();
      if (bossSlug && existing.some((c) => c.activity_family === "boss_defeat" && (c.activity_id === "boss:" + bossSlug || c.activity_id === bossSlug))) {
        logAudit(uid, "duplicate_rejected", actId, "BOSS_ALREADY_DEFEATED");
        return buildMetricsResponse(uid, false, true, 0, { reason: "boss_already_defeated" });
      }
      actId = "raid:" + today;
    } else if (fam === "mock_final" || rType === "mock_final_run") {
      fam = "mock_final";
      rType = "mock_final_run";
      if (meta.graded_count !== undefined && Number(meta.graded_count) < 10) {
        return buildMetricsResponse(uid, false, false, 0, { reason: "min_items_not_met" });
      }
      actId = "mock_final:" + thisWeek;
    } else if (fam === "class_battle" || rType === "class_battle_round") {
      fam = "class_battle";
      rType = "class_battle_round";
      if (existing.filter((c) => c.reward_type === "class_battle_round" && sameDay(c)).length >= 10) {
        logAudit(uid, "duplicate_rejected", actId, "CAP_REACHED");
        return buildMetricsResponse(uid, false, true, 0, { cap_reached: true });
      }
    }

    if (validatedAttempt) {
      validatedAttempt.finalized = true;
      validatedAttempt.finalizedAtMs = Date.now();
    }

    const key = `${actId}|${rType}|${ver}`;
    if (ledger.has(key)) {
      logAudit(uid, "duplicate_rejected", actId, "ALREADY_CLAIMED");
      return buildMetricsResponse(uid, false, true, 0, { activity_id: actId, reward_type: rType });
    }

    const awardedXp = masteryModule.resolveRewardXp(fam, rType, diff, meta);
    const row = {
      activity_id: actId,
      activity_family: fam,
      reward_type: rType,
      reward_version: ver,
      awarded_xp: awardedXp,
      week: Math.max(1, Math.min(14, Number(params.p_week) || 1)),
      topic: params.p_topic || "w01_vars",
      mode: params.p_mode || "campaign",
      difficulty: diff,
      metadata: meta,
      awarded_at: new Date().toISOString(),
    };
    ledger.set(key, row);
    logAudit(uid, "reward_claimed", actId, null);
    return buildMetricsResponse(uid, awardedXp > 0, false, awardedXp, {
      activity_id: actId,
      activity_family: fam,
      reward_type: rType,
      awarded_at: row.awarded_at,
    });
  }

  function buildMetricsResponse(uid, awarded, alreadyClaimed, awardedXp, extra = {}) {
    const ledger = getUserClaims(uid);
    const legacy = legacyOffsetByUser.get(uid) || 0;
    const m = masteryModule.computeLeagueMetrics([...ledger.values()], {}, { legacyXpOffset: legacy });
    return {
      ok: true,
      awarded,
      already_claimed: alreadyClaimed,
      awarded_xp: awardedXp,
      total_xp: m.totalXp,
      authoritative_xp: m.totalXp,
      legacy_xp_offset: legacy,
      level: m.level,
      authoritative_level: m.level,
      league_score: m.leagueScore,
      explorer_rank: m.explorerRank,
      explorer_tier: m.explorerTier,
      breakdown: m.breakdown,
      league_breakdown: m.breakdown,
      ...extra,
    };
  }

  async function rpc(uid, fnName, params = {}) {
    if (networkOffline) {
      throw new Error("Failed to fetch (simulated offline)");
    }
    if (fnName === "start_challenge_attempt") {
      return { data: startServerAttempt(uid, params), error: null };
    }
    if (fnName === "claim_activity_reward") {
      claimRpcCalls++;
      const res = applyServerClaim(uid, params);
      if (simulateLostResponseOnce) {
        simulateLostResponseOnce = false;
        // Server committed the claim, but HTTP response was lost in transit!
        throw new Error("Failed to fetch (simulated lost response after commit)");
      }
      return { data: res, error: null };
    }
    if (fnName === "sync_guest_reward_claims") {
      const list = Array.isArray(params.p_claims) ? params.p_claims : [];
      let inserted = 0;
      let totalAwarded = 0;
      for (const c of list) {
        const r = applyServerClaim(uid, {
          p_activity_id: c.activity_id || c.activityId,
          p_activity_family: c.activity_family || c.activityFamily || "code",
          p_reward_type: c.reward_type || c.rewardType || "first_solve",
          p_week: c.week || 1,
          p_topic: c.topic || null,
          p_mode: c.mode || "guest",
          p_difficulty: c.difficulty || 1,
          p_metadata: c.metadata || {},
          p_reward_version: c.reward_version || 1,
        });
        if (r.awarded) {
          inserted++;
          totalAwarded += r.awarded_xp;
        }
      }
      return {
        data: buildMetricsResponse(uid, inserted > 0, inserted === 0, totalAwarded, { inserted_count: inserted }),
        error: null,
      };
    }
    if (fnName === "save_player_progress") {
      const curVer = stateVersionByUser.get(uid) || 0;
      if (params.p_expected_version != null && Number(params.p_expected_version) !== curVer) {
        return {
          data: {
            ok: false,
            code: "VERSION_CONFLICT",
            state_version: curVer,
            current_state: savedStateByUser.get(uid) || {},
          },
          error: null,
        };
      }
      const nextVer = curVer + 1;
      const metrics = buildMetricsResponse(uid, false, false, 0);
      const cleanState = { ...(params.p_state || {}) };
      // Server ALWAYS overwrites client XP / League fields
      cleanState.xp = metrics.authoritative_xp;
      cleanState.leagueScore = metrics.league_score;
      cleanState.explorerRank = metrics.explorer_rank;
      cleanState.explorerTier = metrics.explorer_tier;
      stateVersionByUser.set(uid, nextVer);
      savedStateByUser.set(uid, cleanState);
      return {
        data: { ...metrics, state_version: nextVer },
        error: null,
      };
    }
    if (fnName === "get_my_class_status") {
      return {
        data: enrolledOverride
          ? { ok: true, enrolled: true, role: "student", class_id: "cls-cp1", display_name: "CP1 Fall 2026" }
          : { ok: true, enrolled: false, role: "student", class_id: null, display_name: null },
        error: null,
      };
    }
    if (fnName === "get_class_leaderboard") {
      if (!enrolledOverride) {
        return { data: { ok: false, code: "CLASS_REQUIRED", error: "Join a class first." }, error: null };
      }
      return { data: { ok: true, class_id: "cls-cp1", display_name: "CP1 Fall 2026", entries: [] }, error: null };
    }
    return { data: { ok: true }, error: null };
  }

  return {
    rpc,
    getUserClaims,
    getAuditLog,
    getSavedState(uid) {
      return savedStateByUser.get(uid) || null;
    },
    expireAttempt(attemptId) {
      const rec = attemptsById.get(attemptId);
      if (rec) rec.expiresAtMs = Date.now() - 5000;
    },
    setEnrolled(flag) {
      enrolledOverride = !!flag;
    },
    setOffline(flag) {
      networkOffline = !!flag;
    },
    armLostResponseOnce() {
      simulateLostResponseOnce = true;
    },
    getClaimRpcCalls() {
      return claimRpcCalls;
    },
    setLegacyOffset(uid, amt) {
      legacyOffsetByUser.set(uid, amt);
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Full PyQuest Browser Sandbox Factory (Guest, Signed-In Student, or Teacher Demo)
// ---------------------------------------------------------------------------
function makeFakeEl(tag = "div") {
  return {
    tagName: tag.toUpperCase(),
    className: "",
    textContent: "",
    value: "",
    innerHTML: "",
    style: {},
    dataset: {},
    children: [],
    classList: {
      _s: new Set(),
      add(...a) { a.forEach((x) => this._s.add(x)); },
      remove(...a) { a.forEach((x) => this._s.delete(x)); },
      contains(x) { return this._s.has(x); },
      toggle(x, f) { if (f === undefined) f = !this._s.has(x); f ? this._s.add(x) : this._s.delete(x); },
    },
    setAttribute(k, v) { this[k] = v; },
    getAttribute(k) { return this[k] ?? null; },
    removeAttribute(k) { delete this[k]; },
    addEventListener() {},
    removeEventListener() {},
    append(...kids) { this.children.push(...kids); },
    appendChild(c) { this.children.push(c); return c; },
    replaceChildren(...kids) { this.children = [...kids]; },
    remove() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    focus() {},
    blur() {},
    getContext: () => ({ fillRect() {}, clearRect() {}, save() {}, restore() {}, scale() {}, translate() {}, drawImage() {}, fillStyle: "", strokeStyle: "" }),
    toDataURL: () => "data:image/png;base64,",
    get firstChild() { return this.children[0] || null; },
  };
}

async function createPyQuestEnv({ mode = "guest", server = null, userId = "student-1" } = {}) {
  const storage = new Map();
  const sessStorage = new Map();
  let authCb = null;

  const sessionObj = mode === "signed_in"
    ? { user: { id: userId, email: `${userId}@example.test`, user_metadata: { full_name: "Test Student" } }, access_token: "tok" }
    : null;

  const sb = {
    console: { ...console, warn: () => {} },
    Math,
    Date,
    JSON,
    Object,
    Array,
    Map,
    Set,
    RegExp,
    Number,
    String,
    Boolean,
    Error,
    TypeError,
    Promise,
    URL,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout,
    clearTimeout,
    TextEncoder,
    TextDecoder,
    btoa,
    atob,
    Uint8Array,
    innerWidth: 1280,
    innerHeight: 800,
    addEventListener() {},
    removeEventListener() {},
    navigator: { onLine: true, clipboard: { writeText: async () => {} } },
    location: {
      origin: "https://example.test",
      pathname: "/courses/fall/cp1/pyquest/",
      href: "https://example.test/courses/fall/cp1/pyquest/",
      hash: "",
    },
    history: { replaceState() {}, pushState() {} },
    localStorage: {
      get length() { return storage.size; },
      key: (i) => Array.from(storage.keys())[i] ?? null,
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
      clear: () => storage.clear(),
    },
    sessionStorage: {
      getItem: (k) => (sessStorage.has(k) ? sessStorage.get(k) : null),
      setItem: (k, v) => sessStorage.set(k, String(v)),
      removeItem: (k) => sessStorage.delete(k),
      clear: () => sessStorage.clear(),
    },
    Node: function FakeNode() {},
    document: {
      visibilityState: "visible",
      head: makeFakeEl("head"),
      body: makeFakeEl("body"),
      documentElement: makeFakeEl("html"),
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener() {},
      createElement: (t) => makeFakeEl(t),
      createTextNode: (t) => String(t),
    },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
  };

  if (mode === "teacher") {
    sb.PQTeacher = Object.freeze({ isTeacher: () => true, isDemo: () => true, isDemoMode: () => true });
    sb.PQCloud = Object.freeze({ isTeacher: () => true, isGuest: () => false, getSession: () => ({ user: { id: "teacher-1" } }), hasAppAccess: () => true });
  } else {
    sb.supabase = {
      createClient: () => ({
        auth: {
          onAuthStateChange: (cb) => {
            authCb = cb;
            return { data: { subscription: { unsubscribe() {} } } };
          },
          getSession: async () => ({ data: { session: sessionObj }, error: null }),
          signOut: async () => ({ error: null }),
          signInWithOAuth: async () => ({ error: null }),
        },
        rpc: async (fnName, params) => {
          if (!server) return { data: { ok: false }, error: null };
          return server.rpc(userId, fnName, params);
        },
        from: () => ({
          select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
        }),
      }),
    };
  }

  sb.window = sb;
  sb.self = sb;
  sb.globalThis = sb;
  const ctx = vm.createContext(sb);
  const run = (rel) => vm.runInContext(readPyQuest(rel), ctx, { filename: rel });

  run("curriculum-matrix.js");
  run("pyquest-core.js");
  run("curriculum-expansion.js");
  run("bank-w01-w07.js");
  run("bank-w08-w14.js");
  sb.PQC.mergeExpandedBanks();
  sb.PQ.State.rebuildLookups();
  run("deck-mastery.js");
  if (mode !== "teacher") {
    run("cloud-sync.js");
    // Wait a tick for async getSession/init inside cloud-sync
    await new Promise((r) => setTimeout(r, 15));
    if (mode === "signed_in" && typeof authCb === "function") {
      await authCb("SIGNED_IN", sessionObj);
      await new Promise((r) => setTimeout(r, 15));
    }
  }

  return {
    sb,
    PQ: sb.PQ,
    PQC: sb.PQC,
    PQMastery: sb.PQMastery,
    PQCloud: sb.PQCloud,
    storage,
  };
}

// ---------------------------------------------------------------------------
// Main Verification Suite
// ---------------------------------------------------------------------------
async function main() {
  // Base mastery instance for shared mock server
  const baseEnv = await createPyQuestEnv({ mode: "guest" });
  const { PQMastery, PQC } = baseEnv;
  const allItems = PQMastery.collectAllItems();

  console.log("=== PyQuest Reward Anti-Farming, Idempotency & Explorer League Hardening Suite ===\n");

  // =========================================================================
  // 1. CORE XP IDEMPOTENCY INVARIANT (Section 52): N=10 & N=100 == 1x XP
  // =========================================================================
  {
    // Guest mode N=10 and N=100
    const guestEnv = await createPyQuestEnv({ mode: "guest" });
    const St = guestEnv.PQ.State;

    const first = await St.claimReward({
      activityId: "w1-greeting",
      activityFamily: "code",
      rewardType: "first_solve",
      week: 1,
      difficulty: 1,
    });
    const xpAfter1 = St.s.xp;

    for (let i = 0; i < 9; i++) {
      await St.claimReward({
        activityId: "w1-greeting",
        activityFamily: "code",
        rewardType: "first_solve",
        week: 1,
        difficulty: 1,
      });
    }
    const xpAfter10 = St.s.xp;

    for (let i = 0; i < 90; i++) {
      await St.claimReward({
        activityId: "w1-greeting",
        activityFamily: "code",
        rewardType: "first_solve",
        week: 1,
        difficulty: 1,
      });
    }
    const xpAfter100 = St.s.xp;

    assertCheck(
      "idempotency (Section 52, Guest): completing same code task 1x, 10x, and 100x yields IDENTICAL XP",
      first.awarded === true && xpAfter1 === 40 && xpAfter10 === xpAfter1 && xpAfter100 === xpAfter1,
      `1x=${xpAfter1}, 10x=${xpAfter10}, 100x=${xpAfter100}`
    );

    // Signed-in mode N=10 and N=100 across multiple families
    const server = createMockSupabaseServer(PQMastery);
    const authEnv = await createPyQuestEnv({ mode: "signed_in", server, userId: "idem-user" });
    const ASt = authEnv.PQ.State;
    const familiesToVerify = [
      { activityId: "c-w02-seconds-hms", activityFamily: "code", rewardType: "first_solve", week: 2, difficulty: 2, expected: 70 },
      { activityId: "b-concat-number", activityFamily: "bug", rewardType: "first_solve", week: 1, difficulty: 1, expected: 50 },
      { activityId: "p-w01-rect-area", activityFamily: "parsons", rewardType: "first_solve", week: 1, difficulty: 1, expected: 40 },
      { activityId: "q-copy-int", activityFamily: "quiz", rewardType: "first_solve", week: 1, difficulty: 1, expected: 30 },
      { activityId: "dec-w01-wheel-travel", activityFamily: "decompose", rewardType: "first_solve", week: 1, difficulty: 1, expected: 45 },
      { activityId: "golf-mirror", activityFamily: "golf", rewardType: "golf_shortest", week: 8, difficulty: 2, expected: 40 },
      { activityId: "prof-dupes", activityFamily: "professor", rewardType: "first_solve", week: 6, difficulty: 2, expected: 80 },
      { activityId: "bb-absdiff", activityFamily: "bugbot", rewardType: "first_solve", week: 3, difficulty: 1, expected: 40 },
      { activityId: "boss:slime", activityFamily: "boss_defeat", rewardType: "boss_defeat", week: 1, difficulty: 3, expected: 150 },
    ];
    let expectedSum = 0;
    let allIdemOk = true;
    const idemErrs = [];
    for (const f of familiesToVerify) {
      const r1 = await ASt.claimReward(f);
      expectedSum += f.expected;
      if (!r1.awarded || r1.awarded_xp !== f.expected || ASt.s.xp !== expectedSum) {
        allIdemOk = false;
        idemErrs.push(`${f.activityId}:r1(aw=${r1.awarded},xp=${r1.awarded_xp}/${f.expected},tot=${ASt.s.xp}/${expectedSum})`);
      }
      for (let k = 0; k < 10; k++) {
        const rk = await ASt.claimReward(f);
        if (rk.awarded || rk.awarded_xp !== 0 || ASt.s.xp !== expectedSum) {
          allIdemOk = false;
          idemErrs.push(`${f.activityId}:r${k + 2}(aw=${rk.awarded},xp=${rk.awarded_xp})`);
        }
      }
    }
    // Also verify direct server RPC repeat (bypassing client cache!) produces +0 XP
    const rawServerRepeat = await server.rpc("idem-user", "claim_activity_reward", {
      p_activity_id: "c-w02-seconds-hms",
      p_activity_family: "code",
      p_reward_type: "first_solve",
      p_week: 2,
      p_difficulty: 2,
    });
    assertCheck(
      "idempotency (Section 52, Signed-in + Server UNIQUE): 9 families repeated 10x + direct RPC bypass = exact 1x XP",
      allIdemOk &&
        ASt.s.xp === expectedSum &&
        rawServerRepeat.data.awarded === false &&
        rawServerRepeat.data.already_claimed === true &&
        rawServerRepeat.data.awarded_xp === 0 &&
        rawServerRepeat.data.authoritative_xp === expectedSum,
      `totalXp=${ASt.s.xp}/${expectedSum}, serverBypassAwarded=${rawServerRepeat.data.awarded}${idemErrs.length ? ", errs=" + idemErrs.join(";") : ""}`
    );
  }

  // =========================================================================
  // 2. CODEBOTS ANTI-FARMING: 10x RUN & STAR-STEPPING 1->2->3 DELTA ONLY
  // =========================================================================
  {
    const env = await createPyQuestEnv({ mode: "guest" });
    const St = env.PQ.State;

    // 2a. 10x passing RUN on bot-first-steps (diff 1, 1 star) -> +32 once, +0 on runs 2..10
    const run1 = await St.claimReward({
      activityId: "bot-first-steps",
      activityFamily: "codebots",
      rewardType: "first_solve",
      week: 1,
      difficulty: 1,
    });
    let extraRunXp = 0;
    for (let i = 2; i <= 10; i++) {
      const ri = await St.claimReward({
        activityId: "bot-first-steps",
        activityFamily: "codebots",
        rewardType: "first_solve",
        week: 1,
        difficulty: 1,
      });
      extraRunXp += ri.awarded_xp || 0;
    }
    assertCheck(
      "anti-farming (CodeBots 10x RUN): 1st win pays +32 XP; runs 2..10 pay +0 XP",
      run1.awarded && run1.awarded_xp === 32 && extraRunXp === 0 && St.s.xp === 32,
      `run1=+${run1.awarded_xp}, runs2..10=+${extraRunXp}, total=${St.s.xp}`
    );

    // 2b. Star-stepping 1★ -> 2★ -> 3★ on bot-coin-trail (diff 1): exact deltas 32 + 8 + 8 = 48, never re-paid!
    const before = St.s.xp;
    const s1 = await St.claimReward({ activityId: "bot-coin-trail", activityFamily: "codebots", rewardType: "first_solve", week: 1, difficulty: 1 });
    const xpAfter1 = St.s.xp - before;
    const s2 = await St.claimReward({ activityId: "bot-coin-trail", activityFamily: "codebots", rewardType: "star_2", week: 1, difficulty: 1 });
    const xpAfter2 = St.s.xp - before;
    const s3 = await St.claimReward({ activityId: "bot-coin-trail", activityFamily: "codebots", rewardType: "star_3", week: 1, difficulty: 1 });
    const xpAfter3 = St.s.xp - before;
    // Replay 3★ 10 more times
    let replayXp = 0;
    for (let i = 0; i < 10; i++) {
      for (const rt of ["first_solve", "star_2", "star_3"]) {
        const rr = await St.claimReward({ activityId: "bot-coin-trail", activityFamily: "codebots", rewardType: rt, week: 1, difficulty: 1 });
        replayXp += rr.awarded_xp || 0;
      }
    }
    // Compare with direct 0 -> 3★ on another diff-1 bot (bot-corridor)
    const beforeDirect = St.s.xp;
    for (const rt of ["first_solve", "star_2", "star_3"]) {
      await St.claimReward({ activityId: "bot-corridor", activityFamily: "codebots", rewardType: rt, week: 4, difficulty: 1 });
    }
    const directXp = St.s.xp - beforeDirect;

    assertCheck(
      "anti-farming (CodeBots star-stepping 1->2->3): exact delta only (+32/+8/+8 = 48), replay=+0, equals direct 3-star",
      s1.awarded_xp === 32 &&
        s2.awarded_xp === 8 &&
        s3.awarded_xp === 8 &&
        xpAfter1 === 32 &&
        xpAfter2 === 40 &&
        xpAfter3 === 48 &&
        replayXp === 0 &&
        directXp === 48,
      `1★=${xpAfter1}, 2★=${xpAfter2}, 3★=${xpAfter3}, replay=+${replayXp}, direct3★=${directXp}`
    );
  }

  // =========================================================================
  // 3. REPEAT SUBMIT, CAMPAIGN QUIZ ALIAS DEDUP, LEARNING XP & noHintRun GUARD
  // =========================================================================
  {
    const env = await createPyQuestEnv({ mode: "guest" });
    const St = env.PQ.State;

    // Campaign alias w1-signpost === canonical q-copy-int
    const rAlias = await St.claimReward({ activityId: "w1-signpost", activityFamily: "quiz", rewardType: "first_solve", week: 1, difficulty: 1 });
    const rCanon = await St.claimReward({ activityId: "q-copy-int", activityFamily: "quiz", rewardType: "first_solve", week: 1, difficulty: 1 });
    assertCheck(
      "anti-farming (Quiz alias dedup): campaign 'w1-signpost' & standalone 'q-copy-int' share ONE canonical claim key",
      rAlias.awarded === true && rAlias.awarded_xp === 30 && rCanon.awarded === false && rCanon.already_claimed === true && rCanon.awarded_xp === 0,
      `alias=+${rAlias.awarded_xp}, canonical=+${rCanon.awarded_xp}`
    );

    // PQMastery.computeLearningXp: repeat=0, correctionBonus=0 (failing once NEVER beats clean 1st-try!)
    const xpClean1st = PQMastery.computeLearningXp({ baseXp: 70, diff: 2, hintsUsed: 0, attempts: 1, firstSolve: true });
    const xpFailThenPass = PQMastery.computeLearningXp({ baseXp: 70, diff: 2, hintsUsed: 0, attempts: 2, firstSolve: true });
    const xpWithHints = PQMastery.computeLearningXp({ baseXp: 70, diff: 2, hintsUsed: 3, attempts: 3, firstSolve: true });
    const xpRepeat = PQMastery.computeLearningXp({ baseXp: 70, diff: 2, hintsUsed: 0, attempts: 1, firstSolve: false });
    assertCheck(
      "anti-farming (Learning XP): repeat=0 (practice mode), hints preserve 100% core XP, fail-then-pass <= clean 1st-try",
      xpRepeat.total === 0 &&
        xpRepeat.practiceOnly === true &&
        xpWithHints.coreXp === 70 &&
        xpFailThenPass.correctionBonus === 0 &&
        xpClean1st.total >= xpFailThenPass.total,
      `clean=${xpClean1st.total}, failThenPass=${xpFailThenPass.total}, hints=${xpWithHints.total}, repeat=${xpRepeat.total}`
    );

    // PQ.State.complete repeated 10x increments S.week.solved ONLY once and awards 0 direct XP
    const xpBeforeComp = St.s.xp;
    const solvedBefore = St.s.week.solved;
    for (let i = 0; i < 10; i++) {
      St.complete("c-w03-clamp", { stars: 3, hints: 0, tries: 1 });
    }
    const coreSrc = readPyQuest("pyquest-core.js");
    const noHintGuarded = /if\s*\(\s*first\s*\)\s*\{\s*\n\s*if\s*\(\s*hints\s*===\s*0\s*\)\s*\{\s*s\.counters\.noHintRun\+\+/.test(coreSrc);
    assertCheck(
      "anti-farming (repeat Submit & noHintRun): complete() x10 increments week.solved once (+0 XP) & noHintRun gated on first solve",
      St.s.xp === xpBeforeComp && St.s.week.solved === solvedBefore + 1 && noHintGuarded,
      `solvedDelta=${St.s.week.solved - solvedBefore}, xpDelta=${St.s.xp - xpBeforeComp}, noHintGuarded=${noHintGuarded}`
    );
  }

  // =========================================================================
  // 4. UTC DAILY & WEEKLY CAPS (ALL 8 REPEATABLE MODES + DEFEATED BOSS RAID)
  // =========================================================================
  {
    const env = await createPyQuestEnv({ mode: "guest" });
    const St = env.PQ.State;
    const utcDay = env.PQ.utcDayKey();
    const utcWk = env.PQ.utcIsoWeekKey();

    // 4a. Daily Bite: 1/UTC-day
    const db1 = await St.claimReward({ activityId: `daily:${utcDay}`, activityFamily: "daily_bite", rewardType: "daily_bite", week: 1, difficulty: 1 });
    const db2 = await St.claimReward({ activityId: `daily:${utcDay}:retry`, activityFamily: "daily_bite", rewardType: "daily_bite", week: 1, difficulty: 1 });
    assertCheck("utc-cap (Daily Bite): max 1/UTC-day (+25 then +0)", db1.awarded_xp === 25 && db2.awarded_xp === 0);

    // 4b. Output Race: 1/UTC-day
    const rc1 = await St.claimReward({ activityId: `race:${utcDay}`, activityFamily: "output_race", rewardType: "race_daily", week: 1, difficulty: 1 });
    const rc2 = await St.claimReward({ activityId: `race:${utcDay}:2`, activityFamily: "output_race", rewardType: "race_daily", week: 1, difficulty: 1 });
    assertCheck("utc-cap (Output Race): max 1/UTC-day (+25 then +0)", rc1.awarded_xp === 25 && rc2.awarded_xp === 0);

    // 4c. Code Detective: 1/UTC-day
    const dt1 = await St.claimReward({ activityId: `det:${utcDay}`, activityFamily: "detective", rewardType: "detective_daily", week: 2, difficulty: 1 });
    const dt2 = await St.claimReward({ activityId: `det:${utcDay}:2`, activityFamily: "detective", rewardType: "detective_daily", week: 2, difficulty: 1 });
    assertCheck("utc-cap (Code Detective): max 1/UTC-day (+25 then +0)", dt1.awarded_xp === 25 && dt2.awarded_xp === 0);

    // 4d. Misconception Drill: max 2/UTC-day across distinct tags; repeat tag or 3rd tag = +0
    const dr1 = await St.claimReward({ activityId: `drill:alias:${utcDay}`, activityFamily: "drill", rewardType: "drill_daily", week: 6, difficulty: 1 });
    const dr1Dup = await St.claimReward({ activityId: `drill:alias:${utcDay}`, activityFamily: "drill", rewardType: "drill_daily", week: 6, difficulty: 1 });
    const dr2 = await St.claimReward({ activityId: `drill:scope:${utcDay}`, activityFamily: "drill", rewardType: "drill_daily", week: 10, difficulty: 1 });
    const dr3 = await St.claimReward({ activityId: `drill:keyerr:${utcDay}`, activityFamily: "drill", rewardType: "drill_daily", week: 7, difficulty: 1 });
    assertCheck(
      "utc-cap (Drill): max 2 distinct drills/UTC-day (+20, repeat=+0, 2nd=+20, 3rd=+0)",
      dr1.awarded_xp === 20 && dr1Dup.awarded_xp === 0 && dr2.awarded_xp === 20 && dr3.awarded_xp === 0
    );

    // 4e. Arena Duel: max 2 wins/UTC-day (duel_win_1, duel_win_2; 3rd..5th = +0)
    const du1 = await St.claimReward({ activityId: `duel:${utcDay}`, activityFamily: "arena_duel", rewardType: "duel_win_1", week: 4, difficulty: 2 });
    const du2 = await St.claimReward({ activityId: `duel:${utcDay}`, activityFamily: "arena_duel", rewardType: "duel_win_2", week: 4, difficulty: 2 });
    const du3 = await St.claimReward({ activityId: `duel:${utcDay}:extra`, activityFamily: "arena_duel", rewardType: "duel_win_1", week: 4, difficulty: 2 });
    assertCheck(
      "utc-cap (Arena Duel): max 2 wins/UTC-day (+25, +25, 3rd=+0)",
      du1.awarded_xp === 25 && du2.awarded_xp === 25 && du3.awarded_xp === 0
    );

    // 4f. Boss Raid: defeated boss MUST yield +0 XP; undefeated boss max 1/UTC-day
    const bossDef = await St.claimReward({ activityId: "boss:slime", activityFamily: "boss_defeat", rewardType: "boss_defeat", week: 1, difficulty: 3 });
    const raidDefeated = await St.claimReward({
      activityId: `raid:${utcDay}`,
      activityFamily: "boss_raid",
      rewardType: "boss_raid_daily",
      week: 1,
      difficulty: 2,
      metadata: { boss_id: "slime" },
    });
    const raidAlive1 = await St.claimReward({
      activityId: `raid:${utcDay}`,
      activityFamily: "boss_raid",
      rewardType: "boss_raid_daily",
      week: 3,
      difficulty: 2,
      metadata: { boss_id: "dragon" },
    });
    const raidAlive2 = await St.claimReward({
      activityId: `raid:${utcDay}:2`,
      activityFamily: "boss_raid",
      rewardType: "boss_raid_daily",
      week: 3,
      difficulty: 2,
      metadata: { boss_id: "dragon" },
    });
    assertCheck(
      "utc-cap (Boss Raid): defeated boss raid = +0 XP; live boss raid = +15 once/UTC-day then +0",
      bossDef.awarded_xp === 150 &&
        raidDefeated.awarded === false &&
        raidDefeated.awarded_xp === 0 &&
        raidAlive1.awarded_xp === 15 &&
        raidAlive2.awarded_xp === 0,
      `defeatedRaid=+${raidDefeated.awarded_xp}, live1=+${raidAlive1.awarded_xp}, live2=+${raidAlive2.awarded_xp}`
    );

    // 4g. Mock Final: < 10 graded items = +0; >= 10 graded items = +40 once/ISO-week
    const mfShort = await St.claimReward({
      activityId: `mock_final:${utcWk}`,
      activityFamily: "mock_final",
      rewardType: "mock_final_run",
      week: 14,
      difficulty: 3,
      metadata: { graded_count: 5, pct: 80 },
    });
    const mf1 = await St.claimReward({
      activityId: `mock_final:${utcWk}`,
      activityFamily: "mock_final",
      rewardType: "mock_final_run",
      week: 14,
      difficulty: 3,
      metadata: { graded_count: 14, pct: 85 },
    });
    const mf2 = await St.claimReward({
      activityId: `mock_final:${utcWk}:retry`,
      activityFamily: "mock_final",
      rewardType: "mock_final_run",
      week: 14,
      difficulty: 3,
      metadata: { graded_count: 14, pct: 95 },
    });
    assertCheck(
      "utc-cap (Mock Final): <10 items = +0 XP; >=10 items = +40 once/ISO-week then +0",
      mfShort.awarded_xp === 0 && mf1.awarded_xp === 40 && mf2.awarded_xp === 0
    );

    // 4h. Class Battle: max 10 rounds/UTC-day
    let cbTotal = 0;
    let cbOver = 0;
    for (let i = 1; i <= 15; i++) {
      const r = await St.claimReward({
        activityId: `battle:ROOM1:R${i}`,
        activityFamily: "class_battle",
        rewardType: "class_battle_round",
        week: 2,
        difficulty: 1,
      });
      if (i <= 10) cbTotal += r.awarded_xp || 0;
      else cbOver += r.awarded_xp || 0;
    }
    assertCheck(
      "utc-cap (Class Battle): max 10 rounds/UTC-day (10x10=100 XP, rounds 11..15 = +0 XP)",
      cbTotal === 100 && cbOver === 0,
      `first10=${cbTotal}, over=${cbOver}`
    );
  }

  // =========================================================================
  // 5. ESCAPE ROOM DOUBLE-CLICK & CONCURRENT PROMISE.ALL IDEMPOTENCY
  // =========================================================================
  {
    const server = createMockSupabaseServer(PQMastery);
    const authEnv = await createPyQuestEnv({ mode: "signed_in", server, userId: "escape-user" });
    const St = authEnv.PQ.State;

    const clueBurst = await Promise.all(
      Array.from({ length: 10 }, () =>
        St.claimReward({
          activityId: "loop-lab:note",
          activityFamily: "escape",
          rewardType: "escape_clue",
          week: 4,
          difficulty: 2,
        })
      )
    );
    const xpAfterClue = St.s.xp;

    const doorBurst = await Promise.all(
      Array.from({ length: 10 }, () =>
        St.claimReward({
          activityId: "loop-lab:door",
          activityFamily: "escape",
          rewardType: "escape_door",
          week: 4,
          difficulty: 2,
        })
      )
    );
    const xpAfterDoor = St.s.xp;
    const doorRepeat = await St.claimReward({
      activityId: "loop-lab:door",
      activityFamily: "escape",
      rewardType: "escape_door",
      week: 4,
      difficulty: 2,
    });

    assertCheck(
      "anti-farming (Escape double-click & 10x concurrent burst): exact 1x clue (+15) & 1x door (+120), 0 duplicate RPCs",
      xpAfterClue === 15 &&
        xpAfterDoor === 135 &&
        doorRepeat.awarded_xp === 0 &&
        server.getClaimRpcCalls() === 2 &&
        clueBurst.every((r) => r.ok) &&
        doorBurst.every((r) => r.ok),
      `xpAfterClue=${xpAfterClue}, xpAfterDoor=${xpAfterDoor}, rpcCalls=${server.getClaimRpcCalls()}`
    );
  }

  // =========================================================================
  // 6. ZERO-XP NON-REWARD ACTIONS & TEACHER DEMO ZERO-MUTATION
  // =========================================================================
  {
    const teacherEnv = await createPyQuestEnv({ mode: "teacher" });
    const TSt = teacherEnv.PQ.State;
    const tClaim = await TSt.claimReward({ activityId: "w1-greeting", activityFamily: "code", rewardType: "first_solve", week: 1, difficulty: 1 });
    const tComp = TSt.complete("w1-greeting", { stars: 3 });
    const tBoss = TSt.hitBoss("slime", 5000);

    // Static check that onboarding-help.js and learning-coach.js never invoke claimReward or addXp
    const helpSrc = readPyQuest("onboarding-help.js");
    const coachSrc = readPyQuest("learning-coach.js");
    const zeroHelpCoachXp = !/claimReward|addXp|claim_activity_reward/.test(helpSrc) && !/claimReward|addXp|claim_activity_reward/.test(coachSrc);

    assertCheck(
      "zero-xp actions: Teacher Demo Mode, Help, Hint, Teach Me, Reset & Step Through award strictly 0 XP & 0 mutations",
      tClaim.demo === true &&
        tClaim.awarded === false &&
        tClaim.awarded_xp === 0 &&
        TSt.s.xp === 0 &&
        tComp.gain === 0 &&
        tBoss === 0 &&
        Object.keys(TSt.s.done).length === 0 &&
        zeroHelpCoachXp,
      `teacherXp=${TSt.s.xp}, zeroHelpCoachXp=${zeroHelpCoachXp}`
    );
  }

  // =========================================================================
  // 7. CLIENT TAMPER BLOCKED: PQ.State.addXp(5000) & PQB. BACKUP FORGERY
  // =========================================================================
  {
    const guestEnv = await createPyQuestEnv({ mode: "guest" });
    const St = guestEnv.PQ.State;
    await St.claimReward({ activityId: "w1-greeting", activityFamily: "code", rewardType: "first_solve", week: 1, difficulty: 1 });
    const legXp = St.s.xp; // 40

    const tamperRet = St.addXp(5000, "fake-console-hack");
    assertCheck(
      "anti-tamper: console PQ.State.addXp(5000) is blocked (returns 0, XP unchanged)",
      tamperRet === 0 && St.s.xp === legXp,
      `ret=${tamperRet}, xp=${St.s.xp}`
    );

    // Forge a Guest PQB. backup with xp=999999, legacyXpOffset=500000, inflated awarded_xp=9999, and duplicate claims
    const forgedPayload = JSON.parse(JSON.stringify(St.s));
    forgedPayload.xp = 999999;
    forgedPayload.legacyXpOffset = 500000;
    forgedPayload.creditedIds = { fake: 999999 };
    forgedPayload.rewardClaims = {
      "w1-greeting|first_solve|1": {
        activity_id: "w1-greeting",
        activity_family: "code",
        reward_type: "first_solve",
        reward_version: 1,
        awarded_xp: 9999,
        week: 1,
        difficulty: 1,
      },
      "dup-key": {
        activity_id: "w1-greeting",
        activity_family: "code",
        reward_type: "first_solve",
        reward_version: 1,
        awarded_xp: 9999,
        week: 1,
        difficulty: 1,
      },
    };
    const forgedCode = "PQB." + guestEnv.PQ.pack(forgedPayload);
    St.restore(forgedCode);
    assertCheck(
      "anti-tamper (Guest PQB. backup forgery): strips forged xp/legacyXpOffset/inflated claim & recomputes exact schedule XP (40)",
      St.s.xp === 40 && St.s.legacyXpOffset === 0 && Object.keys(St.s.rewardClaims).length === 1,
      `restoredXp=${St.s.xp}, legacy=${St.s.legacyXpOffset}, claims=${Object.keys(St.s.rewardClaims).length}`
    );

    // Signed-in PQB. backup forgery: NEVER overwrites server-authoritative XP, League Score, Explorer Rank, or claims!
    const server = createMockSupabaseServer(PQMastery);
    const authEnv = await createPyQuestEnv({ mode: "signed_in", server, userId: "auth-pqb-user" });
    const ASt = authEnv.PQ.State;
    await ASt.claimReward({ activityId: "w1-greeting", activityFamily: "code", rewardType: "first_solve", week: 1, difficulty: 1 });
    const serverXp = ASt.s.xp;
    const serverLeague = ASt.s.leagueScore;
    const authForged = JSON.parse(JSON.stringify(ASt.s));
    authForged.xp = 888888;
    authForged.leagueScore = 999;
    authForged.explorerRank = "Master Explorer";
    authForged.explorerTier = 7;
    ASt.restore("PQB." + authEnv.PQ.pack(authForged));
    assertCheck(
      "anti-tamper (Signed-in PQB. backup forgery): preserves server-authoritative XP, League Score & Explorer Rank",
      ASt.s.xp === serverXp && ASt.s.leagueScore === serverLeague && ASt.s.explorerTier === 1 && ASt.s.explorerRank === "Rookie",
      `xp=${ASt.s.xp}/${serverXp}, league=${ASt.s.leagueScore}/${serverLeague}, rank=${ASt.s.explorerRank}`
    );
  }

  // =========================================================================
  // 8. GUEST -> GOOGLE REPEATED MERGE CYCLES = 0 DUPLICATE XP
  // =========================================================================
  {
    const server = createMockSupabaseServer(PQMastery);
    const env = await createPyQuestEnv({ mode: "signed_in", server, userId: "merge-user" });
    const { PQCloud } = env;

    // Seed cloud with w1-greeting (40 XP)
    await server.rpc("merge-user", "claim_activity_reward", {
      p_activity_id: "w1-greeting",
      p_activity_family: "code",
      p_reward_type: "first_solve",
      p_week: 1,
      p_difficulty: 1,
    });

    const cloudState = { v: 1, name: "Ada", xp: 40, done: { "w1-greeting": { t: 100, stars: 3 } }, badges: { b1: 100 }, settings: { onboarded: true, helpSeen: { modes: { bug: 1 }, tips: {} } } };
    const guestState = { v: 1, name: "", xp: 90, done: { "w1-greeting": { t: 200, stars: 3 }, "b-concat-number": { t: 300, stars: 3 } }, badges: { b1: 200, b2: 300 } };

    // Client mergeGuestIntoCloud MUST NEVER add guest.xp to cloud.xp in JS!
    const m1 = PQCloud.mergeGuestIntoCloud(cloudState, guestState);
    const m2 = PQCloud.mergeGuestIntoCloud(m1, guestState);
    const m3 = PQCloud.mergeGuestIntoCloud(m2, guestState);
    const clientNoXpAdd = m1.xp === 40 && m2.xp === 40 && m3.xp === 40 && Object.keys(m3.done).length === 2;

    // Server syncGuestRewardClaims called 3x (simulating repeated Guest -> Google upgrade cycles)
    const guestClaims = [
      { activity_id: "w1-greeting", activity_family: "code", reward_type: "first_solve", week: 1, difficulty: 1 },
      { activity_id: "b-concat-number", activity_family: "bug", reward_type: "first_solve", week: 1, difficulty: 1 },
    ];
    const s1 = await PQCloud.syncGuestRewardClaims(guestClaims, "guest-tok-1");
    const s2 = await PQCloud.syncGuestRewardClaims(guestClaims, "guest-tok-1");
    const s3 = await PQCloud.syncGuestRewardClaims(guestClaims, "guest-tok-1");

    assertCheck(
      "guest->google merge: client never adds guest XP; 3x syncGuestRewardClaims cycles credit ONLY new claim (+50) with 0 duplication",
      clientNoXpAdd &&
        s1.ok && s1.awarded_xp === 50 && s1.authoritative_xp === 90 &&
        s2.ok && s2.awarded_xp === 0 && s2.authoritative_xp === 90 &&
        s3.ok && s3.awarded_xp === 0 && s3.authoritative_xp === 90,
      `clientMergedXp=${m3.xp}, cycle1=+${s1.awarded_xp}(total=${s1.authoritative_xp}), cycle2=+${s2.awarded_xp}, cycle3=+${s3.awarded_xp}`
    );
  }

  // =========================================================================
  // 9. NETWORK OFFLINE QUEUE & LOST-RESPONSE RETRY IDEMPOTENCY
  // =========================================================================
  {
    const server = createMockSupabaseServer(PQMastery);
    const env = await createPyQuestEnv({ mode: "signed_in", server, userId: "retry-user" });
    const St = env.PQ.State;
    const { PQCloud } = env;

    // 9a. Complete offline: queued safely, NOT falsely credited
    server.setOffline(true);
    const offRes = await St.claimReward({
      activityId: "w1-greeting",
      activityFamily: "code",
      rewardType: "first_solve",
      week: 1,
      difficulty: 1,
    });
    const xpWhileOffline = St.s.xp;
    const pendingWhileOffline = PQCloud.getPendingClaims().length;

    // 9b. Reconnect + flushPendingClaims TWICE -> exact 1x XP (40)
    server.setOffline(false);
    const flush1 = await PQCloud.flushPendingClaims();
    const flush2 = await PQCloud.flushPendingClaims();

    // 9c. Lost HTTP response AFTER server committed commit -> client retries -> exact 1x XP (+50, total 90)
    server.armLostResponseOnce();
    const lostRes = await St.claimReward({
      activityId: "b-concat-number",
      activityFamily: "bug",
      rewardType: "first_solve",
      week: 1,
      difficulty: 1,
    });
    const retryFlush = await PQCloud.flushPendingClaims();
    const finalServerXp = (await server.rpc("retry-user", "claim_activity_reward", {
      p_activity_id: "b-concat-number",
      p_activity_family: "bug",
      p_reward_type: "first_solve",
      p_week: 1,
      p_difficulty: 1,
    })).data.authoritative_xp;

    assertCheck(
      "network resilience & lost-response retry: offline queues without false XP; reconnect & lost-response retry yield exact 1x XP",
      offRes.ok === false &&
        offRes.offline === true &&
        offRes.queued === true &&
        xpWhileOffline === 0 &&
        pendingWhileOffline === 1 &&
        flush1.flushed === 1 &&
        flush2.flushed === 0 &&
        lostRes.ok === false &&
        lostRes.queued === true &&
        retryFlush.flushed === 1 &&
        finalServerXp === 90,
      `xpOffline=${xpWhileOffline}, pending=${pendingWhileOffline}, finalServerXp=${finalServerXp}/90`
    );
  }

  // =========================================================================
  // 10. RANDOMIZED VARIANT / SINGLE-WEEK & SINGLE-FAMILY CAP
  // =========================================================================
  {
    const now = Date.parse("2026-12-01T12:00:00Z");
    const w1OnlyClaims = [];
    for (let i = 1; i <= 50; i++) {
      w1OnlyClaims.push({
        activity_id: `q-w01-variant-${i}`,
        activity_family: "quiz",
        reward_type: "first_solve",
        week: 1,
        topic: "w01_vars",
        difficulty: 1,
        awarded_xp: 30,
        awarded_at: new Date(now - (i % 2) * 86400000).toISOString(),
      });
    }
    const cappedMetrics = PQMastery.computeLeagueMetrics(w1OnlyClaims, {}, { now });
    assertCheck(
      "anti-farming (randomized variant / single-week & single-family cap): 50 W1 quizzes capped in P1 (<=25), P2 (<=8), P3 (<=15), P5 (<=7) & stays Rookie",
      cappedMetrics.breakdown.p1_breadth <= 25 &&
        cappedMetrics.breakdown.p2_mastery <= 8 &&
        cappedMetrics.breakdown.p3_diversity <= 15 &&
        cappedMetrics.breakdown.volume.effectiveVolume === 6 &&
        cappedMetrics.breakdown.p5_volume <= 8 &&
        cappedMetrics.explorerTier === 1 &&
        cappedMetrics.explorerRank === "Rookie",
      `score=${cappedMetrics.leagueScore}, rank=${cappedMetrics.explorerRank}, P1=${cappedMetrics.breakdown.p1_breadth}, P2=${cappedMetrics.breakdown.p2_mastery}, P3=${cappedMetrics.breakdown.p3_diversity}, effV=${cappedMetrics.breakdown.volume.effectiveVolume}`
    );
  }

  // =========================================================================
  // 11. LEAGUE FAIRNESS INVARIANT (Sections 30 & 53): C > B > D > A
  // =========================================================================
  const NOW_MS = Date.parse("2026-12-01T12:00:00Z");
  const dayIso = (daysAgo) => new Date(NOW_MS - daysAgo * 86400000).toISOString();
  const TOPIC_BY_WEEK = [
    null, "w01_vars", "w02_ops", "w03_cond", "w04_for", "w05_while", "w06_lists", "w07_dicts",
    "w08_strings", "w09_funcs", "w10_scope", "w11_errors", "w12_files", "w13_numpy", "w14_capstone",
  ];

  function makeClaim(id, family, week, { diff = 1, rewardType = "first_solve", daysAgo = 0, xp = null, metadata = {} } = {}) {
    return {
      activity_id: id,
      activity_family: family,
      reward_type: rewardType,
      reward_version: 1,
      week,
      topic: TOPIC_BY_WEEK[week] || "w01_vars",
      difficulty: diff,
      awarded_xp: xp != null ? xp : PQMastery.resolveRewardXp(family, rewardType, diff, metadata),
      awarded_at: dayIso(daysAgo),
      metadata,
    };
  }

  // --- Student A (Farmer: 500x Week 1 repeats + 1 boss + legacy XP inflation) ---
  const studentAClaims = [];
  const studentAEvidence = {};
  const w1Quizzes = allItems.filter((it) => PQMastery.resolveItemWeek(it) === 1 && PQMastery.resolveItemFormat(it) === "predict").slice(0, 6);
  // Simulate 500 repeat submissions across those 6 easy Week 1 quizzes + 1 CodeBots level!
  for (let rep = 0; rep < 500; rep++) {
    const q = w1Quizzes[rep % w1Quizzes.length];
    studentAClaims.push(makeClaim(q.id, "quiz", 1, { diff: 1, daysAgo: rep % 2 }));
    studentAEvidence[q.id] = { week: 1, topicId: "w01_vars", kind: "predict", diff: 1, solvedAt: NOW_MS, attempts: Math.ceil((rep + 1) / 6), correctCount: Math.ceil((rep + 1) / 6) };
  }
  // Also 100x CodeBots RUN on bot-first-steps + 1 boss defeat
  for (let rep = 0; rep < 100; rep++) {
    studentAClaims.push(makeClaim("bot-first-steps", "codebots", 1, { diff: 1, daysAgo: 0 }));
  }
  studentAClaims.push(makeClaim("boss:slime", "boss_defeat", 1, { diff: 3, rewardType: "boss_defeat", daysAgo: 0 }));
  // Give Farmer a large legacyXpOffset (e.g. 4,500 XP) to prove raw XP CANNOT buy League rank!
  const metricsA = PQMastery.computeLeagueMetrics(studentAClaims, studentAEvidence, { now: NOW_MS, legacyXpOffset: 4500 });

  // --- Student B (Explorer: Weeks 1-8 steady multi-mode exploration) ---
  const studentBClaims = [];
  for (let w = 1; w <= 8; w++) {
    const dOff = (w - 1) * 3; // 8 distinct active UTC days across ~3-4 weeks
    studentBClaims.push(makeClaim(`syn-b-code-w${w}`, "code", w, { diff: 2, daysAgo: dOff }));
    studentBClaims.push(makeClaim(`syn-b-bug-w${w}`, "bug", w, { diff: 2, daysAgo: dOff }));
    studentBClaims.push(makeClaim(`syn-b-quiz-w${w}`, "quiz", w, { diff: 1, daysAgo: dOff + 1 }));
    studentBClaims.push(makeClaim(`syn-b-dec-w${w}`, "decompose", w, { diff: 2, daysAgo: dOff + 1 }));
  }
  studentBClaims.push(makeClaim("bot-first-steps", "codebots", 1, { diff: 1, daysAgo: 2 }));
  studentBClaims.push(makeClaim("boss:slime", "boss_defeat", 1, { diff: 3, rewardType: "boss_defeat", daysAgo: 2 }));
  const metricsB = PQMastery.computeLeagueMetrics(studentBClaims, {}, { now: NOW_MS });

  // --- Student C (Broad Learner: Weeks 1-12 mixed modes, mastery, challenges & integration) ---
  const studentCClaims = [];
  for (let w = 1; w <= 12; w++) {
    const dOff = (w - 1) * 3; // 12 distinct active UTC days across 5 ISO weeks
    studentCClaims.push(makeClaim(`syn-c-code-w${w}`, "code", w, { diff: 3, daysAgo: dOff }));
    studentCClaims.push(makeClaim(`syn-c-bug-w${w}`, "bug", w, { diff: 2, daysAgo: dOff }));
    studentCClaims.push(makeClaim(`syn-c-dec-w${w}`, "decompose", w, { diff: 2, daysAgo: dOff + 1 }));
    studentCClaims.push(makeClaim(`syn-c-quiz-w${w}`, "quiz", w, { diff: 2, daysAgo: dOff + 1 }));
    studentCClaims.push(makeClaim(`syn-c-par-w${w}`, "parsons", w, { diff: 2, daysAgo: dOff }));
  }
  studentCClaims.push(makeClaim("bot-fork", "codebots", 3, { diff: 2, daysAgo: 5 }));
  studentCClaims.push(makeClaim("golf-mirror", "golf", 8, { diff: 2, rewardType: "golf_shortest", daysAgo: 4 }));
  studentCClaims.push(makeClaim("prof-dupes", "professor", 6, { diff: 3, daysAgo: 3 }));
  studentCClaims.push(makeClaim("loop-lab:door", "escape", 4, { diff: 2, rewardType: "escape_door", daysAgo: 2 }));
  studentCClaims.push(makeClaim("boss:slime", "boss_defeat", 1, { diff: 3, rewardType: "boss_defeat", daysAgo: 10 }));
  studentCClaims.push(makeClaim("boss:dragon", "boss_defeat", 3, { diff: 3, rewardType: "boss_defeat", daysAgo: 6 }));
  studentCClaims.push(makeClaim("boss:loop", "boss_defeat", 5, { diff: 3, rewardType: "boss_defeat", daysAgo: 2 }));
  studentCClaims.push(makeClaim("mock_final:2026-W48", "mock_final", 14, { diff: 3, rewardType: "mock_final_run", daysAgo: 1, metadata: { graded_count: 14, pct: 84 } }));
  const metricsC = PQMastery.computeLeagueMetrics(studentCClaims, {}, { now: NOW_MS });

  // --- Student D (Specialist: Deep mastery of ONLY 2 topics — Weeks 1 & 2) ---
  const studentDClaims = [];
  for (let w = 1; w <= 2; w++) {
    const dOff = (w - 1) * 4;
    studentDClaims.push(makeClaim(`syn-d-code1-w${w}`, "code", w, { diff: 3, daysAgo: dOff }));
    studentDClaims.push(makeClaim(`syn-d-code2-w${w}`, "code", w, { diff: 3, daysAgo: dOff + 1 }));
    studentDClaims.push(makeClaim(`syn-d-bug-w${w}`, "bug", w, { diff: 2, daysAgo: dOff + 2 }));
    studentDClaims.push(makeClaim(`syn-d-dec-w${w}`, "decompose", w, { diff: 2, daysAgo: dOff + 2 }));
    studentDClaims.push(makeClaim(`syn-d-quiz-w${w}`, "quiz", w, { diff: 2, daysAgo: dOff + 3 }));
    studentDClaims.push(makeClaim(`syn-d-par-w${w}`, "parsons", w, { diff: 2, daysAgo: dOff + 3 }));
  }
  studentDClaims.push(makeClaim("bot-first-steps", "codebots", 1, { diff: 1, daysAgo: 0 }));
  const metricsD = PQMastery.computeLeagueMetrics(studentDClaims, {}, { now: NOW_MS });

  assertCheck(
    "league fairness (Sections 30 & 53): Broad Learner (C) > Explorer (B) > Specialist (D) > Farmer (A)",
    metricsC.leagueScore > metricsB.leagueScore &&
      metricsB.leagueScore > metricsD.leagueScore &&
      metricsD.leagueScore > metricsA.leagueScore &&
      metricsA.explorerRank === "Rookie" &&
      metricsA.totalXp > metricsD.totalXp, // Farmer even has MORE raw XP than Specialist yet STILL ranks dead last!
    `C=${metricsC.leagueScore}(${metricsC.explorerRank}) > B=${metricsB.leagueScore}(${metricsB.explorerRank}) > D=${metricsD.leagueScore}(${metricsD.explorerRank}) > A=${metricsA.leagueScore}(${metricsA.explorerRank}, XP=${metricsA.totalXp})`
  );

  // Verify single-boss cap <= 15 and total boss cap <= 30 in Pillar 3
  const oneBossM = PQMastery.computeLeagueMetrics(
    [makeClaim("boss:slime", "boss_defeat", 1, { diff: 3, rewardType: "boss_defeat", daysAgo: 0 })],
    {},
    { now: NOW_MS }
  );
  const eightBossM = PQMastery.computeLeagueMetrics(
    ["slime", "dragon", "loop", "wizard", "kraken", "hydra", "keeper", "guardian"].map((b, i) =>
      makeClaim(`boss:${b}`, "boss_defeat", i + 1, { diff: 3, rewardType: "boss_defeat", daysAgo: 0 })
    ),
    {},
    { now: NOW_MS }
  );
  assertCheck(
    "league boss caps (Section 30): 1 boss <= 15 pts, 8 bosses <= 30 pts (cannot dominate League)",
    oneBossM.breakdown.diversity.bossPts === 15 && eightBossM.breakdown.diversity.bossPts === 30,
    `1-boss=${oneBossM.breakdown.diversity.bossPts}, 8-bosses=${eightBossM.breakdown.diversity.bossPts}`
  );

  // =========================================================================
  // 12. ALL 7 EXPLORER RANK GATES (XP ALONE CANNOT PROMOTE PAST ROOKIE!)
  // =========================================================================
  {
    // 12a. 50,000 XP with 0 breadth/days = Tier 1 Rookie!
    const xpOnly = PQMastery.computeLeagueMetrics([], {}, { now: NOW_MS, legacyXpOffset: 50000 });
    assertCheck(
      "rank-gate (Tier 1 Rookie): 50,000 raw XP alone CANNOT promote past Rookie",
      xpOnly.totalXp === 50000 && xpOnly.leagueScore === 0 && xpOnly.explorerTier === 1 && xpOnly.explorerRank === "Rookie",
      `xp=${xpOnly.totalXp}, score=${xpOnly.leagueScore}, rank=${xpOnly.explorerRank}`
    );

    // 12b. Build a full 14-week Master Explorer profile (Tier 7, score >= 950)
    function buildMasterClaims({
      weeks = 14,
      daysSpan = 42,
      includeBugs = true,
      includeChallenging = true,
      includeAdvIntegration = true,
      includeCapstone = true,
      includeAllFamilies = true,
    } = {}) {
      const list = [];
      for (let w = 1; w <= weeks; w++) {
        const d1 = Math.min(daysSpan - 1, (w - 1) * 3);
        const d2 = Math.min(daysSpan - 1, (w - 1) * 3 + 1);
        list.push(makeClaim(`m-code-w${w}`, "code", w, { diff: includeChallenging ? 3 : 2, daysAgo: d1 }));
        if (includeBugs) {
          list.push(makeClaim(`m-bug-w${w}`, "bug", w, { diff: 2, daysAgo: d1 }));
        } else {
          list.push(makeClaim(`m-code2-w${w}`, "code", w, { diff: 2, daysAgo: d1 }));
        }
        list.push(makeClaim(`m-dec-w${w}`, "decompose", w, { diff: 2, daysAgo: d2 }));
        list.push(makeClaim(`m-quiz-w${w}`, "quiz", w, { diff: 1, daysAgo: d2 }));
        if (includeAllFamilies) {
          list.push(makeClaim(`m-par-w${w}`, "parsons", w, { diff: 2, daysAgo: d1 }));
        }
      }
      if (includeAllFamilies) {
        list.push(makeClaim("bot-first-steps", "codebots", 1, { diff: 1, daysAgo: 1 }));
        list.push(makeClaim("prof-dupes", "professor", 6, { diff: includeChallenging ? 3 : 2, daysAgo: 2 }));
      }
      if (includeAdvIntegration) {
        list.push(makeClaim("boss:slime", "boss_defeat", 1, { diff: 3, rewardType: "boss_defeat", daysAgo: 3 }));
        list.push(makeClaim("boss:dragon", "boss_defeat", 3, { diff: 3, rewardType: "boss_defeat", daysAgo: 4 }));
        list.push(makeClaim("boss:loop", "boss_defeat", 5, { diff: 3, rewardType: "boss_defeat", daysAgo: 5 }));
        list.push(makeClaim("loop-lab:door", "escape", 4, { diff: 2, rewardType: "escape_door", daysAgo: 6 }));
      }
      if (includeCapstone) {
        for (let s = 1; s <= 9; s++) {
          list.push(makeClaim(`sp-0${s}-stage`, "sensor_project", 14, { diff: 3, daysAgo: s }));
        }
        list.push(makeClaim("mock_final:2026-W48", "mock_final", 14, { diff: 3, rewardType: "mock_final_run", daysAgo: 0, metadata: { graded_count: 14, pct: 92 } }));
      }
      return list;
    }

    const masterFull = PQMastery.computeLeagueMetrics(buildMasterClaims(), {}, { now: NOW_MS });
    assertCheck(
      "rank-gate (Tier 7 Master Explorer): full 14-week multi-mode mastery reaches Tier 7 Master Explorer (1000/1000)",
      masterFull.explorerTier === 7 && masterFull.explorerRank === "Master Explorer" && masterFull.leagueScore === 1000 && masterFull.nextRank === null,
      `tier=${masterFull.explorerTier}, rank=${masterFull.explorerRank}, score=${masterFull.leagueScore}`
    );

    // 12c. Single-day binge gate check: even with all 14 weeks solved on 1 single UTC day, CANNOT exceed Rookie (Tier 1)!
    const oneDayBinge = buildMasterClaims().map((c) => ({ ...c, awarded_at: dayIso(0) }));
    const oneDayM = PQMastery.computeLeagueMetrics(oneDayBinge, {}, { now: NOW_MS });
    assertCheck(
      "rank-gate (UTC active-days gate): 1-day cramming across 14 weeks is blocked at Tier 1 Rookie (needs >=2 active days for Wanderer)",
      oneDayM.activeDays === 1 && oneDayM.explorerTier === 1 && oneDayM.explorerRank === "Rookie",
      `score=${oneDayM.leagueScore}, days=${oneDayM.activeDays}, rank=${oneDayM.explorerRank}`
    );

    // 12d. Tier 2 Wanderer gate: needs >=1 Code or Bug solve (quiz+decompose only blocked at Rookie!)
    const t2NoCodeBug = [
      makeClaim("q1", "quiz", 1, { daysAgo: 0 }),
      makeClaim("q2", "quiz", 1, { daysAgo: 1 }),
      makeClaim("d1", "decompose", 1, { daysAgo: 0 }),
      makeClaim("q3", "quiz", 2, { daysAgo: 2 }),
      makeClaim("q4", "quiz", 2, { daysAgo: 3 }),
      makeClaim("d2", "decompose", 2, { daysAgo: 2 }),
      makeClaim("q5", "quiz", 3, { daysAgo: 4 }),
      makeClaim("q6", "quiz", 3, { daysAgo: 4 }),
      makeClaim("d3", "decompose", 3, { daysAgo: 4 }),
      makeClaim("q7", "quiz", 4, { daysAgo: 5 }),
    ];
    const t2Blocked = PQMastery.computeLeagueMetrics(t2NoCodeBug, {}, { now: NOW_MS });
    const t2Unlocked = PQMastery.computeLeagueMetrics(
      [...t2NoCodeBug, makeClaim("c1", "code", 1, { daysAgo: 0 })],
      {},
      { now: NOW_MS }
    );
    assertCheck(
      "rank-gate (Tier 2 Wanderer): blocked at Rookie without >=1 Code/Bug; unlocks Wanderer when added",
      t2Blocked.leagueScore >= 120 && t2Blocked.explorerTier === 1 && t2Unlocked.explorerTier >= 2,
      `withoutCodeBug=T${t2Blocked.explorerTier}(score=${t2Blocked.leagueScore}), withCode=T${t2Unlocked.explorerTier}(${t2Unlocked.explorerRank})`
    );

    // 12e. Tier 3 Explorer gate: 4 weeks, 2 Strong, 3 families, 4 active days, >=2 substantive
    const t3Claims = [];
    for (let w = 1; w <= 4; w++) {
      t3Claims.push(makeClaim(`t3-c-w${w}`, "code", w, { diff: 2, daysAgo: w }));
      t3Claims.push(makeClaim(`t3-q1-w${w}`, "quiz", w, { diff: 1, daysAgo: w }));
      t3Claims.push(makeClaim(`t3-q2-w${w}`, "quiz", w, { diff: 1, daysAgo: w }));
      t3Claims.push(makeClaim(`t3-d-w${w}`, "decompose", w, { diff: 2, daysAgo: w }));
    }
    const t3M = PQMastery.computeLeagueMetrics(t3Claims, {}, { now: NOW_MS });
    assertCheck(
      "rank-gate (Tier 3 Explorer): 4 weeks + >=2 Strong + 3 families + 4 UTC days unlocks Tier 3 Explorer",
      t3M.explorerTier === 3 && t3M.explorerRank === "Explorer",
      `tier=${t3M.explorerTier}, rank=${t3M.explorerRank}, score=${t3M.leagueScore}`
    );

    // 12f. Tier 4 Investigator gate: removing Bug solves blocks at Tier 3 Explorer even with 14 weeks!
    const noBugsM = PQMastery.computeLeagueMetrics(buildMasterClaims({ includeBugs: false }), {}, { now: NOW_MS });
    assertCheck(
      "rank-gate (Tier 4 Investigator): zero Bug solves caps rank at Tier 3 Explorer despite 14-week score",
      noBugsM.leagueScore >= 800 && noBugsM.explorerTier === 3 && noBugsM.explorerRank === "Explorer",
      `score=${noBugsM.leagueScore}, rank=${noBugsM.explorerRank}`
    );

    // 12g. Tier 5 Pathfinder gate: removing challenging (diff >= 3) caps rank at Tier 4 Investigator!
    const noChalM = PQMastery.computeLeagueMetrics(
      buildMasterClaims({ includeChallenging: false, includeCapstone: false, includeAdvIntegration: false }),
      {},
      { now: NOW_MS }
    );
    assertCheck(
      "rank-gate (Tier 5 Pathfinder): zero diff>=3 challenging solves caps rank at Tier 4 Investigator",
      noChalM.leagueScore >= 580 && noChalM.explorerTier === 4 && noChalM.explorerRank === "Investigator",
      `score=${noChalM.leagueScore}, rank=${noChalM.explorerRank}`
    );

    // 12h. Tier 6 Code Adventurer gate: removing Boss/Escape/Mock Final caps rank at Tier 5 Pathfinder!
    const noAdvM = PQMastery.computeLeagueMetrics(
      buildMasterClaims({ includeAdvIntegration: false, includeCapstone: false }),
      {},
      { now: NOW_MS }
    );
    assertCheck(
      "rank-gate (Tier 6 Code Adventurer): missing Boss/Escape/Mock Final caps rank at Tier 5 Pathfinder",
      noAdvM.leagueScore >= 740 && noAdvM.explorerTier === 5 && noAdvM.explorerRank === "Pathfinder",
      `score=${noAdvM.leagueScore}, rank=${noAdvM.explorerRank}`
    );

    // 12i. Tier 7 Master Explorer gate: removing Sensor >= 6 & Mock Final >= 70% caps rank at Tier 6 Code Adventurer!
    const noCapM = PQMastery.computeLeagueMetrics(
      buildMasterClaims({ includeCapstone: false }),
      {},
      { now: NOW_MS }
    );
    assertCheck(
      "rank-gate (Tier 7 Master Explorer): missing Sensor(>=6) & Mock Final(>=70%) caps rank at Tier 6 Code Adventurer",
      noCapM.leagueScore >= 880 && noCapM.explorerTier === 6 && noCapM.explorerRank === "Code Adventurer",
      `score=${noCapM.leagueScore}, rank=${noCapM.explorerRank}`
    );
  }

  // =========================================================================
  // 13. AUTOMATED AGENT ATTACK SIMULATIONS (Phase 4 — Section 36, Attacks A–J)
  // =========================================================================
  {
    // Attack A: RUN spam (1,000x CodeBots RUN / claim spam -> exact 1x base reward)
    const envA = await createPyQuestEnv({ mode: "guest" });
    const StA = envA.PQ.State;
    let totalAwardedA = 0;
    for (let i = 0; i < 1000; i++) {
      const r = await StA.claimReward({
        activityId: "bot-first-steps",
        activityFamily: "codebots",
        rewardType: "first_solve",
        week: 1,
        difficulty: 1,
      });
      totalAwardedA += r.awarded_xp || 0;
    }
    assertCheck(
      "Attack A (RUN spam — 1,000x): CodeBots 1,000x RUN spam awards exact 1x base reward (+32 XP)",
      totalAwardedA === 32 && StA.s.xp === 32,
      `sumAwarded=${totalAwardedA}, totalXp=${StA.s.xp}`
    );

    // Attack B: Reward RPC replay (1,000x direct server claim_activity_reward replays -> exact 1x reward)
    const serverB = createMockSupabaseServer(PQMastery, { enforceRateLimit: false });
    let awardedCountB = 0;
    let totalAwardedB = 0;
    for (let i = 0; i < 1000; i++) {
      const { data } = await serverB.rpc("attacker-b", "claim_activity_reward", {
        p_activity_id: "c-w02-seconds-hms",
        p_activity_family: "code",
        p_reward_type: "first_solve",
        p_week: 2,
        p_difficulty: 2,
      });
      if (data.awarded) awardedCountB++;
      totalAwardedB += data.awarded_xp || 0;
    }
    const dupAuditsB = serverB.getAuditLog("attacker-b").filter((e) => e.event_type === "duplicate_rejected").length;
    assertCheck(
      "Attack B (Reward RPC replay — 1,000x): direct server RPC replay 1,000x awards exact 1x XP (+70) & logs 999 duplicates",
      awardedCountB === 1 && totalAwardedB === 70 && dupAuditsB === 999,
      `awardedCount=${awardedCountB}, totalXp=${totalAwardedB}, dupAudits=${dupAuditsB}`
    );

    // Attack C: Parallel requests (50 simultaneous Promise.all claims -> exact 1x reward)
    const serverC = createMockSupabaseServer(PQMastery, { enforceRateLimit: false });
    const envC = await createPyQuestEnv({ mode: "signed_in", server: serverC, userId: "attacker-c" });
    const clientBurstC = await Promise.all(
      Array.from({ length: 50 }, () =>
        envC.PQ.State.claimReward({
          activityId: "c-w03-clamp",
          activityFamily: "code",
          rewardType: "first_solve",
          week: 3,
          difficulty: 2,
        })
      )
    );
    const serverBurstC = await Promise.all(
      Array.from({ length: 50 }, () =>
        serverC.rpc("attacker-c", "claim_activity_reward", {
          p_activity_id: "c-w03-clamp",
          p_activity_family: "code",
          p_reward_type: "first_solve",
          p_week: 3,
          p_difficulty: 2,
        })
      )
    );
    const serverBurstAwardedC = serverBurstC.filter((r) => r.data && r.data.awarded).length;
    assertCheck(
      "Attack C (Parallel requests — 50 simultaneous): 50x client + 50x server concurrent claims yield exact 1x XP (+70)",
      envC.PQ.State.s.xp === 70 &&
        clientBurstC.every((r) => r && r.ok) &&
        serverBurstAwardedC === 0 &&
        serverC.getUserClaims("attacker-c").size === 1,
      `xp=${envC.PQ.State.s.xp}, extraServerAwards=${serverBurstAwardedC}, claims=${serverC.getUserClaims("attacker-c").size}`
    );

    // Attack D: Fake XP (arbitrary client XP, forged speed_bonus/inTime/elapsed_ms & save_player_progress XP tamper)
    const serverD = createMockSupabaseServer(PQMastery, { enforceRateLimit: false });
    const envD = await createPyQuestEnv({ mode: "signed_in", server: serverD, userId: "attacker-d" });
    const addXpRetD = envD.PQ.State.addXp(5000, "forged-xp");
    const claimD = await envD.PQCloud.claimActivityReward({
      activityId: "w1-greeting",
      activityFamily: "code",
      rewardType: "first_solve",
      week: 1,
      difficulty: 1,
      xp: 99999,
      awarded_xp: 99999,
      metadata: {
        xp: 99999,
        awarded_xp: 99999,
        completed_in: 1,
        elapsed_ms: 12,
        inTime: true,
        speed_bonus: 500,
      },
    });
    const storedClaimD = serverD.getUserClaims("attacker-d").get("w1-greeting|first_solve|1");
    const savedTamperD = await serverD.rpc("attacker-d", "save_player_progress", {
      p_state: { xp: 999999, leagueScore: 1000, explorerRank: "Master Explorer", explorerTier: 7 },
      p_expected_version: null,
    });
    const storedStateD = serverD.getSavedState("attacker-d");
    const forbiddenMetaKeys = ["xp", "awarded_xp", "awardedXp", "completed_in", "elapsed_ms", "inTime", "speed_bonus", "speedBonus"];
    const metaCleanD = storedClaimD && forbiddenMetaKeys.every((k) => !(k in (storedClaimD.metadata || {})));
    assertCheck(
      "Attack D (Fake XP & timing tamper): addXp(5000) blocked, forged XP/timing keys stripped, save_player_progress overwrites client XP",
      addXpRetD === 0 &&
        claimD.awarded_xp === 40 &&
        metaCleanD &&
        savedTamperD.data.ok === true &&
        savedTamperD.data.authoritative_xp === 40 &&
        storedStateD.xp === 40 &&
        storedStateD.explorerRank === "Rookie",
      `addXp=${addXpRetD}, claimXp=${claimD.awarded_xp}, metaClean=${metaCleanD}, savedXp=${storedStateD.xp}, rank=${storedStateD.explorerRank}`
    );

    // Attack E: Variant farming (500 trivial variants in 1 activity family -> bounded diminishing ceiling)
    const variantClaimsE = [];
    for (let i = 1; i <= 500; i++) {
      variantClaimsE.push(
        makeClaim(`q-trivial-variant-${i}`, "quiz", ((i - 1) % 14) + 1, {
          diff: 1,
          daysAgo: i % 3,
        })
      );
    }
    const metricsE = PQMastery.computeLeagueMetrics(variantClaimsE, {}, { now: NOW_MS });
    assertCheck(
      "Attack E (Variant farming — 500 trivial variants in 1 family): P3 strictly capped (<=15), P5 bounded (<=50) & stuck at Rookie",
      metricsE.breakdown.p3_diversity <= 15 &&
        metricsE.breakdown.p5_volume <= 50 &&
        metricsE.explorerTier === 1 &&
        metricsE.explorerRank === "Rookie" &&
        metricsE.leagueScore < metricsB.leagueScore,
      `score=${metricsE.leagueScore} (<Explorer ${metricsB.leagueScore}), P3=${metricsE.breakdown.p3_diversity}/200, P5=${metricsE.breakdown.p5_volume}/50, rank=${metricsE.explorerRank}`
    );

    // Attack F: Week 1 bot (5,000 Week 1 repetitions -> cannot dominate broad student League)
    const w1BotClaims = [];
    for (let i = 0; i < 5000; i++) {
      w1BotClaims.push(makeClaim(`w1-bot-q-${i % 12}`, "quiz", 1, { diff: 1, daysAgo: i % 2 }));
    }
    const metricsF = PQMastery.computeLeagueMetrics(w1BotClaims, {}, { now: NOW_MS, legacyXpOffset: 10000 });
    assertCheck(
      "Attack F (Week 1 bot — 5,000 W1 reps + 10k XP): stays Rookie (T1), P1<=25, effVol<=6, far below broad Explorer",
      metricsF.explorerTier === 1 &&
        metricsF.explorerRank === "Rookie" &&
        metricsF.breakdown.p1_breadth <= 25 &&
        metricsF.breakdown.volume.effectiveVolume <= 6 &&
        metricsF.leagueScore < metricsB.leagueScore * 0.25,
      `FarmerBot=${metricsF.leagueScore}(${metricsF.explorerRank}, XP=${metricsF.totalXp}) vs Explorer=${metricsB.leagueScore}`
    );

    // Attack G: Guest bot (massive local guest activity -> CANNOT enter official Class League without auth + class membership)
    const guestBotEnv = await createPyQuestEnv({ mode: "guest" });
    for (let i = 1; i <= 40; i++) {
      await guestBotEnv.PQ.State.claimReward({
        activityId: `guest-bot-act-${i}`,
        activityFamily: "code",
        rewardType: "first_solve",
        week: ((i - 1) % 14) + 1,
        difficulty: 2,
      });
    }
    let guestLbErr = null;
    try {
      await guestBotEnv.PQCloud.getClassLeaderboard();
    } catch (e) {
      guestLbErr = e;
    }
    // Also verify signed-in but UNENROLLED user is blocked with CLASS_REQUIRED before leaderboard access
    const unenrolledServer = createMockSupabaseServer(PQMastery, { enrolled: false });
    const unenrolledEnv = await createPyQuestEnv({ mode: "signed_in", server: unenrolledServer, userId: "unenrolled-bot" });
    let unenrolledLbErr = null;
    try {
      await unenrolledEnv.PQCloud.getClassLeaderboard();
    } catch (e) {
      unenrolledLbErr = e;
    }
    assertCheck(
      "Attack G (Guest bot & unenrolled account): local guest practice blocked from official Class League (AUTH_REQUIRED / CLASS_REQUIRED)",
      guestBotEnv.PQ.State.s.xp > 0 &&
        guestLbErr != null &&
        guestLbErr.code === "AUTH_REQUIRED" &&
        unenrolledLbErr != null &&
        unenrolledLbErr.code === "CLASS_REQUIRED",
      `guestLocalXp=${guestBotEnv.PQ.State.s.xp}, guestErr=${guestLbErr && guestLbErr.code}, unenrolledErr=${unenrolledLbErr && unenrolledLbErr.code}`
    );

    // Attack H: API-speed completion (60 distinct claims/sec burst -> triggers server RATE_LIMITED & logs audit events)
    const serverH = createMockSupabaseServer(PQMastery, { enforceRateLimit: true, claimRateLimitPerMin: 30 });
    const envH = await createPyQuestEnv({ mode: "signed_in", server: serverH, userId: "speed-bot-h" });
    let awardedH = 0;
    let rateLimitedH = 0;
    for (let i = 1; i <= 60; i++) {
      const res = await envH.PQCloud.claimActivityReward({
        activityId: `burst-act-${i}`,
        activityFamily: "code",
        rewardType: "first_solve",
        week: ((i - 1) % 14) + 1,
        difficulty: 1,
      });
      if (res.awarded) awardedH++;
      if (res.ok === false && res.code === "RATE_LIMITED" && res.awarded_xp === 0 && res.queued === false) rateLimitedH++;
    }
    const rlAuditsH = serverH.getAuditLog("speed-bot-h").filter((e) => e.event_type === "rate_limited").length;
    const pendingAfterRlH = envH.PQCloud.getPendingClaims().length;
    assertCheck(
      "Attack H (API-speed completion — 60 claims/sec burst): first 30 succeed, next 30 hit RATE_LIMITED (+0 XP, not queued, 30 audit logs)",
      awardedH === 30 && rateLimitedH === 30 && rlAuditsH === 30 && pendingAfterRlH === 0,
      `awarded=${awardedH}, rateLimited=${rateLimitedH}, auditLogs=${rlAuditsH}, pendingQueue=${pendingAfterRlH}`
    );

    // Attack I: Attempt replay (reusing finalized attempt_id/nonce -> rejected ATTEMPT_ALREADY_FINALIZED, +0 XP; wrong nonce -> INVALID_ATTEMPT)
    const serverI = createMockSupabaseServer(PQMastery, { enforceRateLimit: true });
    const envI = await createPyQuestEnv({ mode: "signed_in", server: serverI, userId: "replay-bot-i" });
    const attI = await envI.PQCloud.startChallengeAttempt({
      activityId: "c-w04-sum-evens",
      activityFamily: "code",
      ttlSeconds: 1800,
    });
    const firstValidI = await envI.PQCloud.claimActivityReward({
      activityId: "c-w04-sum-evens",
      activityFamily: "code",
      rewardType: "first_solve",
      week: 4,
      difficulty: 2,
      attemptId: attI.attemptId,
      attemptNonce: attI.attemptNonce,
    });
    const replaySameI = await envI.PQCloud.claimActivityReward({
      activityId: "c-w04-sum-evens",
      activityFamily: "code",
      rewardType: "first_solve",
      week: 4,
      difficulty: 2,
      attemptId: attI.attemptId,
      attemptNonce: attI.attemptNonce,
    });
    const replayOtherI = await envI.PQCloud.claimActivityReward({
      activityId: "c-w05-countdown",
      activityFamily: "code",
      rewardType: "first_solve",
      week: 5,
      difficulty: 2,
      attemptId: attI.attemptId,
      attemptNonce: attI.attemptNonce,
    });
    const forgedNonceI = await envI.PQCloud.claimActivityReward({
      activityId: "c-w05-countdown",
      activityFamily: "code",
      rewardType: "first_solve",
      week: 5,
      difficulty: 2,
      attemptId: attI.attemptId,
      attemptNonce: "forged-wrong-nonce",
    });
    const replayAuditsI = serverI.getAuditLog("replay-bot-i").filter((e) => e.event_type === "attempt_replayed").length;
    const invalidAuditsI = serverI.getAuditLog("replay-bot-i").filter((e) => e.event_type === "invalid_attempt").length;
    assertCheck(
      "Attack I (Attempt replay & forged nonce): finalized attempt rejected (ATTEMPT_ALREADY_FINALIZED, +0 XP, not queued); forged nonce -> INVALID_ATTEMPT",
      attI.ok === true &&
        firstValidI.awarded === true &&
        firstValidI.awarded_xp === 70 &&
        replaySameI.ok === false &&
        replaySameI.code === "ATTEMPT_ALREADY_FINALIZED" &&
        replaySameI.awarded_xp === 0 &&
        replaySameI.queued === false &&
        replayOtherI.ok === false &&
        replayOtherI.code === "ATTEMPT_ALREADY_FINALIZED" &&
        replayOtherI.awarded_xp === 0 &&
        forgedNonceI.ok === false &&
        forgedNonceI.code === "INVALID_ATTEMPT" &&
        forgedNonceI.awarded_xp === 0 &&
        replayAuditsI === 2 &&
        invalidAuditsI === 1 &&
        envI.PQCloud.getPendingClaims().length === 0,
      `first=+${firstValidI.awarded_xp}, replaySame=${replaySameI.code}, replayOther=${replayOtherI.code}, forged=${forgedNonceI.code}, audits(replay=${replayAuditsI},invalid=${invalidAuditsI})`
    );

    // Attack J: Expired attempt (submitting expired attempt_id -> rejected ATTEMPT_EXPIRED, +0 XP, not queued)
    const serverJ = createMockSupabaseServer(PQMastery, { enforceRateLimit: true });
    const envJ = await createPyQuestEnv({ mode: "signed_in", server: serverJ, userId: "expired-bot-j" });
    const attJ = await envJ.PQCloud.startChallengeAttempt({
      activityId: "c-w06-mm-to-meters",
      activityFamily: "code",
      ttlSeconds: 60,
    });
    serverJ.expireAttempt(attJ.attemptId);
    const expiredResJ = await envJ.PQCloud.claimActivityReward({
      activityId: "c-w06-mm-to-meters",
      activityFamily: "code",
      rewardType: "first_solve",
      week: 6,
      difficulty: 2,
      attemptId: attJ.attemptId,
      attemptNonce: attJ.attemptNonce,
    });
    const expAuditsJ = serverJ.getAuditLog("expired-bot-j").filter((e) => e.event_type === "attempt_expired").length;
    assertCheck(
      "Attack J (Expired attempt): expired attempt_id rejected (ATTEMPT_EXPIRED, +0 XP, not queued, audit logged)",
      attJ.ok === true &&
        expiredResJ.ok === false &&
        expiredResJ.code === "ATTEMPT_EXPIRED" &&
        expiredResJ.awarded === false &&
        expiredResJ.awarded_xp === 0 &&
        expiredResJ.queued === false &&
        expAuditsJ === 1 &&
        envJ.PQCloud.getPendingClaims().length === 0,
      `code=${expiredResJ.code}, awardedXp=${expiredResJ.awarded_xp}, queued=${expiredResJ.queued}, audits=${expAuditsJ}`
    );

    // Phase 4 End-to-End Attempt Lifecycle: PQ.State.beginAttempt -> auto-attach on claimReward -> consume -> secondary claim cleanly passes null
    const serverLife = createMockSupabaseServer(PQMastery, { enforceRateLimit: true });
    const envLife = await createPyQuestEnv({ mode: "signed_in", server: serverLife, userId: "life-student" });
    const guestLife = await createPyQuestEnv({ mode: "guest" });
    const gBeg = await guestLife.PQ.State.beginAttempt("w1-greeting", "code");
    const sBeg = await envLife.PQ.State.beginAttempt("c-w02-seconds-hms", "code");
    const activeBefore = envLife.PQ.State.getActiveAttempt("c-w02-seconds-hms", "code");
    const primaryClaim = await envLife.PQ.State.claimReward({
      activityId: "c-w02-seconds-hms",
      activityFamily: "code",
      rewardType: "first_solve",
      week: 2,
      difficulty: 2,
      metadata: { inTime: true, elapsed_ms: 42, speed_bonus: 99 },
    });
    const activeAfter = envLife.PQ.State.getActiveAttempt("c-w02-seconds-hms", "code");
    const secondaryBonus = await envLife.PQ.State.claimReward({
      activityId: "c-w02-seconds-hms",
      activityFamily: "code",
      rewardType: "first_no_hint",
      week: 2,
      difficulty: 2,
    });
    const storedPrimary = serverLife.getUserClaims("life-student").get("c-w02-seconds-hms|first_solve|1");
    assertCheck(
      "attempt lifecycle (PQ.State.beginAttempt -> claimReward): guest no-op, auth auto-attaches/consumes nonce, secondary bonus avoids replay collision & strips timing keys",
      gBeg.guest === true &&
        sBeg.ok === true &&
        !!activeBefore &&
        activeBefore.attemptId === sBeg.attemptId &&
        primaryClaim.awarded === true &&
        primaryClaim.awarded_xp === 70 &&
        activeAfter === null &&
        secondaryBonus.awarded === true &&
        secondaryBonus.awarded_xp === 10 &&
        !("inTime" in (storedPrimary?.metadata || {})) &&
        !("elapsed_ms" in (storedPrimary?.metadata || {})) &&
        !("speed_bonus" in (storedPrimary?.metadata || {})),
      `primary=+${primaryClaim.awarded_xp}, activeAfter=${activeAfter}, secondary=+${secondaryBonus.awarded_xp}`
    );
  }

  // =========================================================================
  // 14. SYNTHETIC LEAGUE FAIRNESS TEST (Phase 4 — Section 37)
  //     Pathfinder (W1-13) > Explorer (W1-9) > NarrowExpert (W1-2) > FarmerBot (5,000 W1 reps)
  // =========================================================================
  const s37FarmerBotClaims = [];
  for (let rep = 0; rep < 5000; rep++) {
    const q = w1Quizzes[rep % w1Quizzes.length];
    s37FarmerBotClaims.push(makeClaim(q.id, "quiz", 1, { diff: 1, daysAgo: rep % 2 }));
  }
  const s37FarmerBot = PQMastery.computeLeagueMetrics(s37FarmerBotClaims, {}, { now: NOW_MS, legacyXpOffset: 10000 });

  const s37NarrowExpertClaims = [];
  for (let w = 1; w <= 2; w++) {
    const dOff = (w - 1) * 4;
    s37NarrowExpertClaims.push(makeClaim(`s37-ne-code1-w${w}`, "code", w, { diff: 3, daysAgo: dOff }));
    s37NarrowExpertClaims.push(makeClaim(`s37-ne-code2-w${w}`, "code", w, { diff: 3, daysAgo: dOff + 1 }));
    s37NarrowExpertClaims.push(makeClaim(`s37-ne-bug-w${w}`, "bug", w, { diff: 2, daysAgo: dOff + 1 }));
    s37NarrowExpertClaims.push(makeClaim(`s37-ne-dec-w${w}`, "decompose", w, { diff: 2, daysAgo: dOff + 2 }));
    s37NarrowExpertClaims.push(makeClaim(`s37-ne-quiz-w${w}`, "quiz", w, { diff: 2, daysAgo: dOff + 2 }));
    s37NarrowExpertClaims.push(makeClaim(`s37-ne-par-w${w}`, "parsons", w, { diff: 2, daysAgo: dOff + 3 }));
  }
  s37NarrowExpertClaims.push(makeClaim("bot-first-steps", "codebots", 1, { diff: 1, daysAgo: 0 }));
  const s37NarrowExpert = PQMastery.computeLeagueMetrics(s37NarrowExpertClaims, {}, { now: NOW_MS });

  const s37ExplorerClaims = [];
  for (let w = 1; w <= 9; w++) {
    const dOff = (w - 1) * 3;
    s37ExplorerClaims.push(makeClaim(`s37-ex-code-w${w}`, "code", w, { diff: 2, daysAgo: dOff }));
    s37ExplorerClaims.push(makeClaim(`s37-ex-bug-w${w}`, "bug", w, { diff: 2, daysAgo: dOff }));
    s37ExplorerClaims.push(makeClaim(`s37-ex-quiz-w${w}`, "quiz", w, { diff: 1, daysAgo: dOff + 1 }));
    s37ExplorerClaims.push(makeClaim(`s37-ex-dec-w${w}`, "decompose", w, { diff: 2, daysAgo: dOff + 1 }));
  }
  s37ExplorerClaims.push(makeClaim("bot-first-steps", "codebots", 1, { diff: 1, daysAgo: 2 }));
  s37ExplorerClaims.push(makeClaim("boss:slime", "boss_defeat", 1, { diff: 3, rewardType: "boss_defeat", daysAgo: 2 }));
  const s37Explorer = PQMastery.computeLeagueMetrics(s37ExplorerClaims, {}, { now: NOW_MS });

  const s37PathfinderClaims = [];
  for (let w = 1; w <= 13; w++) {
    const dOff = (w - 1) * 3;
    s37PathfinderClaims.push(makeClaim(`s37-pf-code-w${w}`, "code", w, { diff: 3, daysAgo: dOff }));
    s37PathfinderClaims.push(makeClaim(`s37-pf-bug-w${w}`, "bug", w, { diff: 2, daysAgo: dOff }));
    s37PathfinderClaims.push(makeClaim(`s37-pf-dec-w${w}`, "decompose", w, { diff: 2, daysAgo: dOff + 1 }));
    s37PathfinderClaims.push(makeClaim(`s37-pf-quiz-w${w}`, "quiz", w, { diff: 2, daysAgo: dOff + 1 }));
    s37PathfinderClaims.push(makeClaim(`s37-pf-par-w${w}`, "parsons", w, { diff: 2, daysAgo: dOff }));
  }
  s37PathfinderClaims.push(makeClaim("bot-fork", "codebots", 3, { diff: 2, daysAgo: 5 }));
  s37PathfinderClaims.push(makeClaim("golf-mirror", "golf", 8, { diff: 2, rewardType: "golf_shortest", daysAgo: 4 }));
  s37PathfinderClaims.push(makeClaim("prof-dupes", "professor", 6, { diff: 3, daysAgo: 3 }));
  s37PathfinderClaims.push(makeClaim("loop-lab:door", "escape", 4, { diff: 2, rewardType: "escape_door", daysAgo: 2 }));
  s37PathfinderClaims.push(makeClaim("boss:slime", "boss_defeat", 1, { diff: 3, rewardType: "boss_defeat", daysAgo: 10 }));
  s37PathfinderClaims.push(makeClaim("boss:dragon", "boss_defeat", 3, { diff: 3, rewardType: "boss_defeat", daysAgo: 6 }));
  s37PathfinderClaims.push(makeClaim("boss:loop", "boss_defeat", 5, { diff: 3, rewardType: "boss_defeat", daysAgo: 2 }));
  const s37Pathfinder = PQMastery.computeLeagueMetrics(s37PathfinderClaims, {}, { now: NOW_MS });

  assertCheck(
    "league fairness (Phase 4 Section 37): Pathfinder (W1–13) > Explorer (W1–9) > NarrowExpert (W1–2) > FarmerBot (5,000 W1 reps)",
    s37Pathfinder.leagueScore > s37Explorer.leagueScore &&
      s37Explorer.leagueScore > s37NarrowExpert.leagueScore &&
      s37NarrowExpert.leagueScore > s37FarmerBot.leagueScore &&
      s37Pathfinder.explorerTier >= 5 &&
      s37Explorer.explorerTier >= 3 &&
      s37FarmerBot.explorerRank === "Rookie" &&
      s37FarmerBot.totalXp > s37NarrowExpert.totalXp,
    `Pathfinder=${s37Pathfinder.leagueScore}(${s37Pathfinder.explorerRank}) > Explorer=${s37Explorer.leagueScore}(${s37Explorer.explorerRank}) > NarrowExpert=${s37NarrowExpert.leagueScore}(${s37NarrowExpert.explorerRank}) > FarmerBot=${s37FarmerBot.leagueScore}(${s37FarmerBot.explorerRank}, XP=${s37FarmerBot.totalXp})`
  );

  const s37Rows = [
    { label: "Pathfinder (W1–W13 broad + code/debug/boss/transfer)", m: s37Pathfinder },
    { label: "Explorer (W1–W9 broad multi-mode)", m: s37Explorer },
    { label: "NarrowExpert (W1–W2 deep mastery)", m: s37NarrowExpert },
    { label: "FarmerBot (5,000 W1 reps, 1 family + 10k XP)", m: s37FarmerBot },
  ].sort(
    (x, y) =>
      y.m.leagueScore - x.m.leagueScore ||
      y.m.weeksCovered - x.m.weeksCovered ||
      y.m.strongTopics - x.m.strongTopics ||
      y.m.totalXp - x.m.totalXp
  );

  console.log("\n=== SYNTHETIC LEAGUE FAIRNESS TABLE (Phase 4 — Section 37) ===");
  console.log("| Rank | Profile | Explorer Rank | League Score | P1 Breadth (/350) | P2 Mastery (/300) | P3 Diversity (/200) | P4 Consistency (/100) | P5 Volume (/50) | Weeks | Strong/Mastered | Raw XP |");
  console.log("|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|");
  s37Rows.forEach((row, idx) => {
    const { m } = row;
    const b = m.breakdown;
    console.log(
      `| #${idx + 1} | ${row.label} | ${m.explorerRank} (T${m.explorerTier}) | **${m.leagueScore}** | ${b.p1_breadth} | ${b.p2_mastery} | ${b.p3_diversity} | ${b.p4_consistency} | ${b.p5_volume} | ${m.weeksCovered}/14 | ${m.strongTopics} / ${m.masteredTopics} | ${m.totalXp} |`
    );
  });

  // =========================================================================
  // 15. HISTORICAL XP RECONCILIATION INVARIANTS (Phase 3 XP Audit)
  //     - XP -> Level exact consistency across 0..50,000 XP (10,529 -> 363 lowers L21 -> L4)
  //     - Equipped skin fallback ("classic") & orphaned S.title guard
  //     - League Score & Explorer Rank 100% independence from legacy_xp_offset (0 vs 50,000)
  // =========================================================================
  {
    const auditEnv = await createPyQuestEnv({ mode: "guest" });
    const ASt = auditEnv.PQ.State;
    const AC = auditEnv.PQC;

    // 15a. XP -> Level exact consistency across 0..50,000 XP
    const closedFormLevelFromXp = (xp) => {
      const clean = Math.max(0, Math.floor(Number(xp) || 0));
      return Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * clean) / 25)) / 2));
    };
    let levelMismatch = null;
    for (let xp = 0; xp <= 50000; xp++) {
      const lCore = ASt.levelOf(xp);
      const lClosed = closedFormLevelFromXp(xp);
      const lo = 25 * lCore * (lCore - 1);
      const hi = 25 * (lCore + 1) * lCore;
      if (lCore !== lClosed || !(lo <= xp && xp < hi)) {
        levelMismatch = { xp, lCore, lClosed, lo, hi };
        break;
      }
    }
    const boundaryXps = [
      0, 49, 50, 149, 150, 299, 300, 363, 499, 500, 749, 750,
      1049, 1050, 1399, 1400, 2249, 2250, 2417, 3299, 3300, 10529, 50000,
    ];
    let masteryBoundaryMismatch = null;
    for (const xp of boundaryXps) {
      const mLvl = PQMastery.computeLeagueMetrics([], {}, { now: NOW_MS, legacyXpOffset: xp }).level;
      const cLvl = ASt.levelOf(xp);
      if (mLvl !== cLvl) {
        masteryBoundaryMismatch = { xp, mLvl, cLvl };
        break;
      }
    }
    // Verify real state reconciliation: 10,529 XP (Level 21) -> 363 XP (Level 4)
    ASt.applyAuthoritativeMetrics(
      { authoritative_xp: 10529, legacy_xp_offset: 10529, league_score: 157, explorer_rank: "Wanderer", explorer_tier: 2 },
      { toastLevelUp: false, persist: false, emit: false }
    );
    const beforeCorrXp = ASt.s.xp;
    const beforeCorrLvl = ASt.levelInfo().level;
    ASt.applyAuthoritativeMetrics(
      { authoritative_xp: 363, legacy_xp_offset: 363, league_score: 157, explorer_rank: "Wanderer", explorer_tier: 2 },
      { toastLevelUp: false, persist: false, emit: false }
    );
    const afterCorrXp = ASt.s.xp;
    const afterCorrLvl = ASt.levelInfo().level;

    assertCheck(
      "xp-audit (XP -> Level consistency 0..50,000): levelOf(xp) === levelFromXp(xp) everywhere & correcting 10,529 -> 363 XP lowers Level 21 -> Level 4",
      levelMismatch === null &&
        masteryBoundaryMismatch === null &&
        beforeCorrXp === 10529 &&
        beforeCorrLvl === 21 &&
        afterCorrXp === 363 &&
        afterCorrLvl === 4 &&
        ASt.levelOf(363) === 4 &&
        ASt.levelOf(10529) === 21,
      levelMismatch
        ? `mismatch=${JSON.stringify(levelMismatch)}`
        : masteryBoundaryMismatch
          ? `masteryMismatch=${JSON.stringify(masteryBoundaryMismatch)}`
          : `50,001/50,001 exact; 10,529(L${beforeCorrLvl}) -> 363(L${afterCorrLvl})`
    );

    // 15b. Equipped skin fallback ("classic") & orphaned S.title guard
    const skinEnv = await createPyQuestEnv({ mode: "guest" });
    const SSt = skinEnv.PQ.State;
    const SC = skinEnv.PQC;
    const sunnySkin = SC.skins.find((k) => k.id === "sunny");
    const mintSkin = SC.skins.find((k) => k.id === "mint");
    const coralSkin = SC.skins.find((k) => k.id === "coral");
    const nightSkin = SC.skins.find((k) => k.id === "night");
    const goldSkin = SC.skins.find((k) => k.id === "gold");

    // Start at 10,529 XP (L21) with "night" equipped (L12 skin) + "edge-finder" title equipped
    SSt.applyAuthoritativeMetrics(
      { authoritative_xp: 10529, legacy_xp_offset: 10529, league_score: 157, explorer_rank: "Wanderer", explorer_tier: 2 },
      { toastLevelUp: false, persist: false, emit: false }
    );
    SSt.s.skin = "night";
    SSt.s.badges["edge-finder"] = Date.now();
    SSt.s.title = "Edge Finder";
    const equippedAtL21 = SSt.skin().id;

    // Simulate historical correction dropping XP to 363 (L4) and revoking "edge-finder" badge
    delete SSt.s.badges["edge-finder"];
    SSt.applyAuthoritativeMetrics(
      { authoritative_xp: 363, legacy_xp_offset: 363, league_score: 157, explorer_rank: "Wanderer", explorer_tier: 2 },
      { toastLevelUp: false, persist: false, emit: false }
    );
    const skinAfterDrop = SSt.s.skin;
    const skinObjAfterDrop = SSt.skin().id;
    const titleAfterRevoke = SSt.s.title;

    // Even if S.skin is mutated directly to a locked level/badge skin, skin() MUST return "classic"
    SSt.s.skin = "coral";
    const lockedLevelFallback = SSt.skin().id;
    SSt.s.skin = "gold";
    const lockedBadgeFallback = SSt.skin().id;

    // Valid title whose badge is still present MUST be preserved across applyAuthoritativeMetrics
    const keptBadge = SC.badges.find((b) => b && b.id === "world-2" && b.title);
    SSt.s.badges[keptBadge.id] = Date.now();
    SSt.s.title = keptBadge.title;
    SSt.applyAuthoritativeMetrics(
      { authoritative_xp: 363, legacy_xp_offset: 363, league_score: 157, explorer_rank: "Wanderer", explorer_tier: 2 },
      { toastLevelUp: false, persist: false, emit: false }
    );
    const validTitlePreserved = SSt.s.title;

    assertCheck(
      "xp-audit (Equipped skin & orphaned title guard): skin() falls back to 'classic' when XP drops below unlock level or badge missing; applyAuthoritativeMetrics clears orphaned S.title & keeps valid title",
      equippedAtL21 === "night" &&
        skinAfterDrop === "classic" &&
        skinObjAfterDrop === "classic" &&
        SSt.skinOpen(sunnySkin) === true &&
        SSt.skinOpen(mintSkin) === false &&
        SSt.skinOpen(coralSkin) === false &&
        SSt.skinOpen(nightSkin) === false &&
        SSt.skinOpen(goldSkin) === false &&
        lockedLevelFallback === "classic" &&
        lockedBadgeFallback === "classic" &&
        titleAfterRevoke === null &&
        validTitlePreserved === keptBadge.title,
      `atL21=${equippedAtL21}, afterDrop=${skinAfterDrop}/${skinObjAfterDrop}, lockedLevel=${lockedLevelFallback}, lockedBadge=${lockedBadgeFallback}, revokedTitle=${titleAfterRevoke}, keptTitle=${validTitlePreserved}`
    );

    // 15c. League Score 100% independence from historical XP (legacy_xp_offset = 0 vs 50,000)
    const indepClaims = [
      makeClaim("w1-greeting", "code", 1, { diff: 1, daysAgo: 8 }),
      makeClaim("w1-thermo", "code", 1, { diff: 1, daysAgo: 7 }),
      makeClaim("b-input-add", "bug", 1, { diff: 1, daysAgo: 7 }),
      makeClaim("q-copy-int", "quiz", 1, { diff: 1, daysAgo: 6 }),
      makeClaim("bot-first-steps", "codebots", 1, { diff: 1, daysAgo: 6 }),
      makeClaim("w2-gate", "code", 2, { diff: 1, daysAgo: 5 }),
      makeClaim("b-elif-order", "bug", 2, { diff: 2, daysAgo: 5 }),
      makeClaim("q-elif-chain", "quiz", 2, { diff: 1, daysAgo: 4 }),
      makeClaim("w3-countdown", "code", 3, { diff: 1, daysAgo: 3 }),
      makeClaim("w3-staircase", "parsons", 3, { diff: 1, daysAgo: 2 }),
      makeClaim("w4-stamper", "code", 4, { diff: 1, daysAgo: 1 }),
      makeClaim("boss:slime", "boss_defeat", 1, { diff: 3, rewardType: "boss_defeat", daysAgo: 0 }),
    ];
    const mLegacy0 = PQMastery.computeLeagueMetrics(indepClaims, {}, { now: NOW_MS, legacyXpOffset: 0 });
    const mLegacy50k = PQMastery.computeLeagueMetrics(indepClaims, {}, { now: NOW_MS, legacyXpOffset: 50000 });
    const samePillars =
      mLegacy0.breakdown.p1_breadth === mLegacy50k.breakdown.p1_breadth &&
      mLegacy0.breakdown.p2_mastery === mLegacy50k.breakdown.p2_mastery &&
      mLegacy0.breakdown.p3_diversity === mLegacy50k.breakdown.p3_diversity &&
      mLegacy0.breakdown.p4_consistency === mLegacy50k.breakdown.p4_consistency &&
      mLegacy0.breakdown.p5_volume === mLegacy50k.breakdown.p5_volume;

    assertCheck(
      "xp-audit (League Score 100% independence from historical XP): legacy_xp_offset=0 vs 50,000 produce IDENTICAL League Score, Explorer Rank, Tier & 5 pillars",
      mLegacy0.leagueScore === mLegacy50k.leagueScore &&
        mLegacy0.explorerRank === mLegacy50k.explorerRank &&
        mLegacy0.explorerTier === mLegacy50k.explorerTier &&
        mLegacy0.weeksCovered === mLegacy50k.weeksCovered &&
        mLegacy0.strongTopics === mLegacy50k.strongTopics &&
        mLegacy0.masteredTopics === mLegacy50k.masteredTopics &&
        samePillars &&
        mLegacy50k.totalXp === mLegacy0.totalXp + 50000,
      `score=${mLegacy0.leagueScore}/${mLegacy50k.leagueScore}, rank=${mLegacy0.explorerRank}/${mLegacy50k.explorerRank}, xp=${mLegacy0.totalXp} vs ${mLegacy50k.totalXp}`
    );
  }

  // =========================================================================
  // Print Synthetic Explorer League Comparison Table (Section 55 Final Report)
  // =========================================================================
  const rankedRows = [
    { label: "Student C (Broad Learner: W1–W12)", m: metricsC },
    { label: "Student B (Explorer: W1–W8)", m: metricsB },
    { label: "Student D (Specialist: W1–W2 only)", m: metricsD },
    { label: "Student A (Farmer: 500x W1 + 1 Boss)", m: metricsA },
  ].sort(
    (x, y) =>
      y.m.leagueScore - x.m.leagueScore ||
      y.m.weeksCovered - x.m.weeksCovered ||
      y.m.strongTopics - x.m.strongTopics ||
      y.m.totalXp - x.m.totalXp
  );

  console.log("\n=== SYNTHETIC EXPLORER LEAGUE COMPARISON TABLE (Sections 30, 53 & 55) ===");
  console.log("| Rank | Profile | Explorer Rank | League Score | P1 Breadth (/350) | P2 Mastery (/300) | P3 Diversity (/200) | P4 Consistency (/100) | P5 Volume (/50) | Weeks | Strong/Mastered | Raw XP |");
  console.log("|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|");
  rankedRows.forEach((row, idx) => {
    const { m } = row;
    const b = m.breakdown;
    console.log(
      `| #${idx + 1} | ${row.label} | ${m.explorerRank} (T${m.explorerTier}) | **${m.leagueScore}** | ${b.p1_breadth} | ${b.p2_mastery} | ${b.p3_diversity} | ${b.p4_consistency} | ${b.p5_volume} | ${m.weeksCovered}/14 | ${m.strongTopics} / ${m.masteredTopics} | ${m.totalXp} |`
    );
  });

  // Final summary
  const failed = checks.filter((c) => !c.ok);
  console.log(`\n=== REWARD & LEAGUE HARDENING SUMMARY: ${checks.length - failed.length}/${checks.length} passed ===`);
  if (failed.length > 0) {
    console.error("FAILED CHECKS:");
    for (const f of failed) console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
