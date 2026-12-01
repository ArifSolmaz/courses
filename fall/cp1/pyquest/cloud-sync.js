(() => {
  "use strict";

  const SUPABASE_URL = "https://szmiirytezrljptnoxlk.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_L5HlEh7pmNg7pgqOtWDd5A_22f0pOwO";
  const CORE_KEY = "pyquest-arena-v1";
  const GUEST_GRANT_KEY = "pyquest-guest-grant-v1";
  const GUEST_STATE_KEY = "pyquest-guest-state-v1";
  const GUEST_CLAIMS_KEY = "pyquest-guest-claims-v1";
  const PENDING_CLAIMS_KEY = "pyquest-pending-claims-v1";
  const CLIENT_ID_KEY = "pyquest-client-id-v1";
  const OAUTH_RETURN_KEY = "pyquest-oauth-return-v1";
  const RECENT_KEY = "pyquest-recent-v1";
  const ONBOARDING_KEY = "pyquest-onboarding-v1";
  const TOP3_SPOTLIGHT_KEY = "pyquest-top3-spotlight-v1";
  const ACTIVE_USER_KEY = "pyquest-cloud-active-user-v1";
  const USER_STATE_PREFIX = "pyquest-cloud-state-v1:";
  const USER_TS_PREFIX = "pyquest-cloud-ts-v1:";
  const USER_DIRTY_PREFIX = "pyquest-cloud-dirty-v1:";
  const REDIRECT_URL = location.origin + location.pathname;
  const MAX_RECENT_ITEMS = 40;
  const MAX_STORED_CLAIMS = 500;
  const MAX_SYNC_CLAIMS_BATCH = 150;
  const OAUTH_RETURN_TTL_MS = 30 * 60 * 1000;

  // Private closure state — never writable from console/globals.
  let client = null;
  let session = null;
  let role = "student";
  let roleReady = false;
  let classStatus = null;
  let classReady = false;
  let accessState = "loading"; // 'loading' | 'no_access' | 'expired' | 'signed_in_no_class' | 'guest' | 'student' | 'teacher'
  let activeGuestToken = null;
  let guestGrantMeta = null; // { classId, courseKey, displayName, academicYear, expiresAt }
  let pendingReturnHash = "";
  let pendingRestoredState = null;
  let appAttached = false;
  let applyingRemote = false;
  let syncTimer = null;
  let retryTimer = null;
  let retryBackoffMs = 8000;
  let syncInFlight = false;
  let pendingSync = false;
  let lastKnownVersion = null;
  let syncStatus = "idle"; // 'idle' | 'syncing' | 'synced' | 'offline-retry' | 'conflict-retry' | 'error'
  const inFlightClaims = new Map();
  const activeAttempts = new Map();
  const inFlightAttempts = new Map();
  let flushPendingPromise = null;
  let reconcileGen = 0;
  let reconcileQueue = Promise.resolve();
  let activeReconcileUid = null;
  let reconciledUid = null;
  let statusText = "Checking class access…";
  let statusKind = "local";
  let ui = null;

  // Access listeners registered before or after window.PQ loads
  const accessListeners = new Set();

  // -------------------------------------------------------------------------
  // Pure Helpers & Storage Hygiene
  // -------------------------------------------------------------------------

  function cloneState(state) {
    return JSON.parse(JSON.stringify(state == null ? {} : state));
  }

  function snapshot() {
    if (globalThis.PQ && PQ.State && PQ.State.s) {
      return cloneState(PQ.State.s);
    }
    const stored = readJson(CORE_KEY);
    return stored && typeof stored === "object" ? cloneState(stored) : {};
  }

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function removeKey(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  }

  function readSessionJson(key) {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeSessionJson(key, value) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function removeSessionKey(key) {
    try {
      sessionStorage.removeItem(key);
    } catch {}
  }

  function getOrCreateClientId() {
    try {
      let cid = localStorage.getItem(CLIENT_ID_KEY);
      if (cid && cid.length >= 12) return cid;
      if (globalThis.crypto && typeof crypto.getRandomValues === "function") {
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        cid = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      } else {
        cid = "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
      }
      localStorage.setItem(CLIENT_ID_KEY, cid);
      return cid;
    } catch {
      return null;
    }
  }

  function userStateKey(uid) {
    return USER_STATE_PREFIX + uid;
  }

  function userTsKey(uid) {
    return USER_TS_PREFIX + uid;
  }

  function userDirtyKey(uid) {
    return USER_DIRTY_PREFIX + uid;
  }

  function markDirty(uid, dirty) {
    if (!uid || isTeacher()) return;
    try {
      if (dirty) localStorage.setItem(userDirtyKey(uid), "1");
      else localStorage.removeItem(userDirtyKey(uid));
    } catch {}
  }

  function isDirty(uid) {
    if (!uid) return false;
    try {
      return localStorage.getItem(userDirtyKey(uid)) === "1";
    } catch {
      return false;
    }
  }

  function scrubAllPersonalAndGuestStorage(uid) {
    try {
      const toRemove = [
        ACTIVE_USER_KEY,
        CORE_KEY,
        GUEST_GRANT_KEY,
        GUEST_STATE_KEY,
        GUEST_CLAIMS_KEY,
        PENDING_CLAIMS_KEY,
        RECENT_KEY,
        ONBOARDING_KEY,
        TOP3_SPOTLIGHT_KEY
      ];
      if (uid) {
        toRemove.push(userStateKey(uid), userTsKey(uid), userDirtyKey(uid));
      }
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (
          k.startsWith(USER_STATE_PREFIX) ||
          k.startsWith(USER_TS_PREFIX) ||
          k.startsWith(USER_DIRTY_PREFIX)
        ) {
          toRemove.push(k);
        }
      }
      for (const k of toRemove) {
        try { localStorage.removeItem(k); } catch {}
      }
    } catch {}
    removeSessionKey(OAUTH_RETURN_KEY);
  }

  // -------------------------------------------------------------------------
  // Guest Claim Ledger (pyquest-guest-claims-v1) & Offline Retry Queue
  // -------------------------------------------------------------------------

  const FORBIDDEN_TIMING_META_KEYS = new Set([
    "completed_in",
    "completedin",
    "elapsed_ms",
    "elapsedms",
    "elapsed_sec",
    "elapsedsec",
    "intime",
    "in_time",
    "speed_bonus",
    "speedbonus",
    "awarded_xp",
    "awardedxp",
    "client_xp",
    "clientxp",
    "xp"
  ]);

  function sanitizeClaimMetadata(meta) {
    if (!meta || typeof meta !== "object" || Array.isArray(meta)) return {};
    const cloned = cloneState(meta);
    const out = {};
    for (const [k, v] of Object.entries(cloned)) {
      if (FORBIDDEN_TIMING_META_KEYS.has(String(k).toLowerCase())) continue;
      out[k] = v;
    }
    return out;
  }

  function normalizeClaimIntent(claim, { stripXp = false } = {}) {
    if (!claim || typeof claim !== "object") return null;
    const activityId = String(claim.activity_id || claim.activityId || "").trim().slice(0, 120);
    if (!activityId) return null;
    const activityFamily = String(claim.activity_family || claim.activityFamily || "code").trim().toLowerCase() || "code";
    const rewardType = String(claim.reward_type || claim.rewardType || "first_solve").trim().toLowerCase() || "first_solve";
    const rewardVersion = Math.max(1, Math.round(Number(claim.reward_version ?? claim.rewardVersion) || 1));
    const rawWk = Number(claim.week);
    const week = Number.isFinite(rawWk) && rawWk >= 1 && rawWk <= 14 ? Math.round(rawWk) : 1;
    const rawTopic = claim.topic || claim.topicId || null;
    const topic = rawTopic ? String(rawTopic).trim().slice(0, 48) : null;
    const mode = String(claim.mode || "campaign").trim().slice(0, 48) || "campaign";
    const rawDiff = Number(claim.difficulty ?? claim.diff);
    const difficulty = Number.isFinite(rawDiff) && rawDiff >= 1 && rawDiff <= 4 ? Math.round(rawDiff) : 1;
    const metadata = sanitizeClaimMetadata(claim.metadata);
    const out = {
      activity_id: activityId,
      activity_family: activityFamily,
      reward_type: rewardType,
      reward_version: rewardVersion,
      week,
      topic,
      mode,
      difficulty,
      metadata,
      awarded_at: claim.awarded_at || claim.awardedAt || new Date().toISOString()
    };
    if (!stripXp && (claim.awarded_xp != null || claim.awardedXp != null)) {
      out.awarded_xp = Math.max(0, Math.min(300, Math.round(Number(claim.awarded_xp ?? claim.awardedXp) || 0)));
    }
    return out;
  }

  function claimKeyOf(claim) {
    return String(claim.activity_id) + "|" + String(claim.reward_type) + "|" + String(claim.reward_version || 1);
  }

  function readClaimsList(storageKey, { stripXp = false } = {}) {
    const raw = readJson(storageKey);
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      const norm = normalizeClaimIntent(item, { stripXp });
      if (!norm) continue;
      const key = claimKeyOf(norm);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(norm);
    }
    return out;
  }

  function getGuestClaims() {
    return readClaimsList(GUEST_CLAIMS_KEY);
  }

  function recordGuestClaim(claim) {
    if (isTeacher()) {
      return { ok: true, demo: true, recorded: false, duplicate: false, count: 0 };
    }
    const norm = normalizeClaimIntent(claim);
    if (!norm) {
      return { ok: false, recorded: false, duplicate: false, error: "Invalid reward claim." };
    }
    const list = getGuestClaims();
    const key = claimKeyOf(norm);
    if (list.some((c) => claimKeyOf(c) === key)) {
      return { ok: true, recorded: false, duplicate: true, claim: norm, count: list.length };
    }
    list.push(norm);
    const bounded = list.length > MAX_STORED_CLAIMS ? list.slice(list.length - MAX_STORED_CLAIMS) : list;
    writeJson(GUEST_CLAIMS_KEY, bounded);
    return { ok: true, recorded: true, duplicate: false, claim: norm, count: bounded.length };
  }

  function clearGuestClaims() {
    removeKey(GUEST_CLAIMS_KEY);
  }

  function readPendingClaims() {
    return readClaimsList(PENDING_CLAIMS_KEY, { stripXp: true });
  }

  function enqueuePendingClaim(claim) {
    if (isTeacher()) return false;
    const norm = normalizeClaimIntent(claim, { stripXp: true });
    if (!norm) return false;
    const list = readPendingClaims();
    const key = claimKeyOf(norm);
    if (list.some((c) => claimKeyOf(c) === key)) return true;
    list.push(norm);
    const bounded = list.length > MAX_STORED_CLAIMS ? list.slice(list.length - MAX_STORED_CLAIMS) : list;
    return writeJson(PENDING_CLAIMS_KEY, bounded);
  }

  function removePendingClaimByKey(key) {
    const list = readPendingClaims();
    const next = list.filter((c) => claimKeyOf(c) !== key);
    if (!next.length) {
      removeKey(PENDING_CLAIMS_KEY);
    } else if (next.length !== list.length) {
      writeJson(PENDING_CLAIMS_KEY, next);
    }
  }

  function clearPendingClaims() {
    removeKey(PENDING_CLAIMS_KEY);
  }

  function inferLegacyClaimFamily(id, ev) {
    const raw = String((ev && ev.kind) || "").toLowerCase();
    const low = String(id || "").toLowerCase();
    if (/^sp-0?[1-9]-/.test(low)) return "sensor_project";
    if (raw === "bot" || raw === "codebots" || low.startsWith("bot-")) return "codebots";
    if (raw === "bug" || low.startsWith("b-")) return "bug";
    if (raw === "decompose" || low.startsWith("dec-")) return "decompose";
    if (raw === "parsons" || low.startsWith("p-")) return "parsons";
    if (raw === "golf" || low.startsWith("golf-")) return "golf";
    if (raw === "professor" || low.startsWith("prof-")) return "professor";
    if (raw === "bugbot" || low.startsWith("bb-")) return "bugbot";
    if (raw === "explain" || low.endsWith(":why")) return "explain";
    if (raw === "predict" || raw === "concept" || raw === "quiz" || raw === "exception" || raw === "pattern" || raw === "detective" || low.startsWith("q-")) {
      return "quiz";
    }
    return "code";
  }

  function extractLegacyGuestClaims(guestState, existingClaims) {
    const out = [];
    if (!guestState || typeof guestState !== "object") return out;
    const seen = new Set((existingClaims || []).map((c) => claimKeyOf(c)));
    const evMap = guestState.evidence && typeof guestState.evidence === "object" ? guestState.evidence : {};
    const M = globalThis.PQMastery;

    const add = (raw) => {
      const norm = normalizeClaimIntent(raw, { stripXp: true });
      if (!norm) return;
      const key = claimKeyOf(norm);
      if (seen.has(key)) return;
      seen.add(key);
      out.push(norm);
    };

    for (const [id, doneRec] of Object.entries(guestState.done || {})) {
      if (!doneRec || typeof id !== "string" || !id.trim()) continue;
      const cleanId = id.trim();
      // Skip legacy timestamp/random-seed/counter farming keys
      if (/^(?:lab-race:|lab-det:|duel:|duel-friend:|raid:|battle:)/i.test(cleanId)) continue;
      if (cleanId.endsWith(":why")) {
        add({
          activity_id: cleanId,
          activity_family: "explain",
          reward_type: "explain_why",
          week: M ? M.resolveItemWeek({ id: cleanId.slice(0, -4) }) : 1,
          topic: M ? M.resolveItemTopicId({ id: cleanId.slice(0, -4) }) : null,
          mode: "guest",
          difficulty: 1,
          awarded_at: doneRec.t ? new Date(doneRec.t).toISOString() : undefined,
          metadata: { from_legacy_guest_done: true }
        });
        continue;
      }
      const ev = evMap[cleanId] || null;
      const family = inferLegacyClaimFamily(cleanId, ev);
      const week = (ev && Number(ev.week)) || (M ? M.resolveItemWeek({ id: cleanId }) : 1);
      const topic = (ev && ev.topicId) || (M ? M.resolveItemTopicId({ id: cleanId, week }) : null);
      const diff = (ev && Number(ev.diff)) || 1;
      add({
        activity_id: cleanId,
        activity_family: family,
        reward_type: "first_solve",
        week,
        topic,
        mode: "guest",
        difficulty: diff,
        awarded_at: doneRec.t ? new Date(doneRec.t).toISOString() : undefined,
        metadata: { from_legacy_guest_done: true }
      });
    }

    for (const [bossId, b] of Object.entries(guestState.bosses || {})) {
      if (!b || !b.down || !bossId) continue;
      add({
        activity_id: bossId.startsWith("boss:") ? bossId : ("boss:" + bossId),
        activity_family: "boss_defeat",
        reward_type: "boss_defeat",
        week: 1,
        topic: null,
        mode: "campaign",
        difficulty: 3,
        awarded_at: typeof b.down === "number" ? new Date(b.down).toISOString() : undefined,
        metadata: { from_legacy_guest_done: true }
      });
    }

    return out;
  }

  function writeUserLocal(uid, state, timestamp) {
    if (!uid || !state || isTeacher()) return;
    writeJson(userStateKey(uid), state);
    try {
      localStorage.setItem(userTsKey(uid), String(timestamp || Date.now()));
    } catch {}
  }

  function readUserLocal(uid) {
    if (!uid) return null;
    const state = readJson(userStateKey(uid));
    let timestamp = 0;
    try {
      timestamp = Number(localStorage.getItem(userTsKey(uid)) || 0);
    } catch {}
    return state ? { state, timestamp } : null;
  }

  function readStoredGuestGrant() {
    const raw = readJson(GUEST_GRANT_KEY);
    if (!raw || typeof raw !== "object") return null;
    const tok = typeof raw.token === "string" ? raw.token.trim() : "";
    if (!tok) return null;
    return {
      token: tok,
      classId: raw.classId || raw.class_id || null,
      courseKey: raw.courseKey || raw.course_key || null,
      displayName: raw.displayName || raw.display_name || null,
      academicYear: raw.academicYear || raw.academic_year || null,
      expiresAt: raw.expiresAt || raw.expires_at || null
    };
  }

  function saveStoredGuestGrant(grant) {
    if (!grant || !grant.token) return;
    writeJson(GUEST_GRANT_KEY, {
      token: String(grant.token),
      classId: grant.classId || grant.class_id || null,
      courseKey: grant.courseKey || grant.course_key || null,
      displayName: grant.displayName || grant.display_name || null,
      academicYear: grant.academicYear || grant.academic_year || null,
      expiresAt: grant.expiresAt || grant.expires_at || null
    });
  }

  function persistGuestProgress(state) {
    if (isTeacher()) return;
    const payload = state && typeof state === "object" ? state : snapshot();
    if (payload && typeof payload === "object" && Object.keys(payload).length) {
      writeJson(GUEST_STATE_KEY, payload);
    }
  }

  function readGuestProgress() {
    const g = readJson(GUEST_STATE_KEY);
    return g && typeof g === "object" ? g : null;
  }

  function readOAuthReturn() {
    const raw = readSessionJson(OAUTH_RETURN_KEY);
    if (!raw || typeof raw !== "object") return null;
    const ts = Number(raw.ts) || 0;
    if (ts > 0 && Date.now() - ts > OAUTH_RETURN_TTL_MS) {
      removeSessionKey(OAUTH_RETURN_KEY);
      return null;
    }
    return {
      hash: typeof raw.hash === "string" ? raw.hash : "",
      guestToken: typeof raw.guestToken === "string" && raw.guestToken.trim() ? raw.guestToken.trim() : null,
      ts
    };
  }

  function meaningful(state) {
    if (!state || typeof state !== "object") return false;
    if ((Number(state.xp) || 0) > 0) return true;
    if (Object.keys(state.done || {}).length) return true;
    if (Object.keys(state.evidence || {}).length) return true;
    if (Object.keys(state.badges || {}).length) return true;
    if (Object.keys(state.meaningfulBadges || {}).length) return true;
    if (Object.keys(state.creditedIds || {}).length) return true;
    if ((state.arena && ((state.arena.wins || 0) + (state.arena.losses || 0))) > 0) return true;
    if (state.arena && Object.keys(state.arena.broke || {}).length) return true;
    if (Object.keys(state.bots || {}).length || Object.keys(state.golf || {}).length) return true;
    if (Object.keys(state.prof || {}).length || Object.keys(state.rooms || {}).length) return true;
    if (Object.keys(state.daily || {}).length || Object.keys(state.bosses || {}).length) return true;
    if (Object.keys(state.lab || {}).length) return true;
    if (Array.isArray(state.mockFinals) && state.mockFinals.length) return true;
    if (state.mockFinals && typeof state.mockFinals === "object" && Object.keys(state.mockFinals).length) return true;
    return false;
  }

  function hasHelpPrefs(state) {
    if (!state || typeof state !== "object") return false;
    const s = state.settings;
    if (!s || typeof s !== "object") return false;
    if (s.onboarded) return true;
    const hs = s.helpSeen;
    if (hs && typeof hs === "object") {
      if (hs.modes && typeof hs.modes === "object" && Object.keys(hs.modes).length > 0) return true;
      if (hs.tips && typeof hs.tips === "object" && Object.keys(hs.tips).length > 0) return true;
    }
    return false;
  }

  function googleName(user) {
    const m = (user && user.user_metadata) || {};
    return m.full_name || m.name || (user && user.email ? user.email.split("@")[0] : "");
  }

  // -------------------------------------------------------------------------
  // Pure Deterministic Anti-Duplication Guest -> Cloud Merger
  // -------------------------------------------------------------------------

  function minPositive(a, b) {
    const na = typeof a === "number" && Number.isFinite(a) && a > 0 ? a : null;
    const nb = typeof b === "number" && Number.isFinite(b) && b > 0 ? b : null;
    if (na != null && nb != null) return Math.min(na, nb);
    return na != null ? na : nb;
  }

  function mergePlainMap(cloudMap, guestMap, combineFn) {
    const c = cloudMap && typeof cloudMap === "object" && !Array.isArray(cloudMap) ? cloudMap : {};
    const g = guestMap && typeof guestMap === "object" && !Array.isArray(guestMap) ? guestMap : {};
    const out = {};
    const keys = new Set([...Object.keys(c), ...Object.keys(g)]);
    for (const k of keys) {
      const hasC = Object.prototype.hasOwnProperty.call(c, k);
      const hasG = Object.prototype.hasOwnProperty.call(g, k);
      if (hasC && hasG) {
        out[k] = combineFn ? combineFn(c[k], g[k], k) : cloneState(c[k]);
      } else if (hasC) {
        out[k] = cloneState(c[k]);
      } else {
        out[k] = cloneState(g[k]);
      }
    }
    return out;
  }

  function mergeRecentStoresFallback(storeA, storeB) {
    const a = storeA && typeof storeA === "object" ? storeA : {};
    const b = storeB && typeof storeB === "object" ? storeB : {};
    const out = {};
    const buckets = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const bucket of buckets) {
      const la = Array.isArray(a[bucket]) ? a[bucket] : [];
      const lb = Array.isArray(b[bucket]) ? b[bucket] : [];
      const combined = [];
      const seen = new Set();
      // Keep most recent order without duplicates (walk from end so latest position wins)
      const joined = [...la, ...lb];
      for (let i = joined.length - 1; i >= 0; i--) {
        const id = String(joined[i] || "").trim();
        if (!id || seen.has(id)) continue;
        seen.add(id);
        combined.push(id);
      }
      combined.reverse();
      out[bucket] = combined.length > MAX_RECENT_ITEMS
        ? combined.slice(combined.length - MAX_RECENT_ITEMS)
        : combined;
    }
    return out;
  }

  function mergeRecentStores(storeA, storeB) {
    if (globalThis.PQDeck && typeof PQDeck.mergeRecentStores === "function") {
      try {
        return PQDeck.mergeRecentStores(storeA, storeB);
      } catch {}
    }
    return mergeRecentStoresFallback(storeA, storeB);
  }

  function mergeGuestIntoCloud(cloudState, guestState) {
    const c = cloudState && typeof cloudState === "object" ? cloneState(cloudState) : {};
    const g = guestState && typeof guestState === "object" ? cloneState(guestState) : {};

    const merged = {
      ...g,
      ...c,
      v: 1,
      pid: c.pid || g.pid || Math.random().toString(36).slice(2, 10),
      name: c.name || g.name || "",
      skin: c.skin && c.skin !== "classic" ? c.skin : (g.skin || c.skin || "classic"),
      title: c.title || g.title || "",
      created: minPositive(c.created, g.created) || Date.now()
    };

    // 1) Union done map by stable activity ID (idempotent: max counts/stars, earliest timestamp)
    merged.done = mergePlainMap(c.done, g.done, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      return {
        ...gv,
        ...cv,
        t: minPositive(cv.t, gv.t) || Math.max(Number(cv.t) || 0, Number(gv.t) || 0) || Date.now(),
        stars: Math.max(Number(cv.stars) || 0, Number(gv.stars) || 0),
        hints: Math.min(
          cv.hints != null ? Number(cv.hints) : 999,
          gv.hints != null ? Number(gv.hints) : 999
        ),
        tries: Math.max(Number(cv.tries) || 1, Number(gv.tries) || 1),
        n: Math.max(Number(cv.n) || 1, Number(gv.n) || 1)
      };
    });

    // 2) Union mastery evidence map by stable item ID (idempotent)
    merged.evidence = mergePlainMap(c.evidence, g.evidence, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      const errSet = [];
      for (const e of [...(Array.isArray(cv.errorTypes) ? cv.errorTypes : []), ...(Array.isArray(gv.errorTypes) ? gv.errorTypes : [])]) {
        if (typeof e === "string" && e.trim() && !errSet.includes(e.trim())) {
          errSet.push(e.trim());
        }
      }
      const bothSolved = !!(cv.solvedAt && gv.solvedAt);
      return {
        ...gv,
        ...cv,
        week: cv.week || gv.week || 0,
        topicId: cv.topicId || gv.topicId || null,
        kind: cv.kind || gv.kind || "code",
        diff: Math.max(Number(cv.diff) || 1, Number(gv.diff) || 1),
        solvedAt: minPositive(cv.solvedAt, gv.solvedAt) || cv.solvedAt || gv.solvedAt || null,
        independent: Boolean(cv.independent || gv.independent),
        attempts: Math.max(Number(cv.attempts) || 0, Number(gv.attempts) || 0),
        correctCount: Math.max(Number(cv.correctCount) || 0, Number(gv.correctCount) || 0),
        hintsUsed: bothSolved
          ? Math.min(Number(cv.hintsUsed) || 0, Number(gv.hintsUsed) || 0)
          : Math.max(Number(cv.hintsUsed) || 0, Number(gv.hintsUsed) || 0),
        errorTypes: errSet.slice(-10),
        cognitive: cv.cognitive || gv.cognitive || null,
        coreSyllabus: cv.coreSyllabus !== undefined ? !!cv.coreSyllabus : (gv.coreSyllabus !== false)
      };
    });

    // 3) Union badges & meaningfulBadges (earliest unlock timestamp)
    merged.badges = mergePlainMap(c.badges, g.badges, (cv, gv) => minPositive(cv, gv) || cv || gv);
    merged.meaningfulBadges = mergePlainMap(c.meaningfulBadges, g.meaningfulBadges, (cv, gv) => minPositive(cv, gv) || cv || gv);

    // 4) Union rooms, bots, golf, prof, daily, bosses, lab, cls, duels, drafts
    merged.rooms = mergePlainMap(c.rooms, g.rooms, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      return {
        ...gv,
        ...cv,
        out: Boolean(cv.out || gv.out),
        solved: mergePlainMap(cv.solved, gv.solved, (a, b) => a || b)
      };
    });

    merged.bots = mergePlainMap(c.bots, g.bots, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      return {
        ...gv,
        ...cv,
        win: Boolean(cv.win || gv.win),
        stars: Math.max(Number(cv.stars) || 0, Number(gv.stars) || 0),
        best: minPositive(cv.best, gv.best) || cv.best || gv.best || null
      };
    });

    merged.golf = mergePlainMap(c.golf, g.golf, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      return {
        ...gv,
        ...cv,
        readable: Boolean(cv.readable || gv.readable),
        shortest: Boolean(cv.shortest || gv.shortest),
        bestLen: minPositive(cv.bestLen, gv.bestLen) || cv.bestLen || gv.bestLen || null,
        bestOps: minPositive(cv.bestOps, gv.bestOps) || cv.bestOps || gv.bestOps || null
      };
    });

    merged.prof = mergePlainMap(c.prof, g.prof, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      return {
        ...gv,
        ...cv,
        beat: Boolean(cv.beat || gv.beat),
        bestOps: minPositive(cv.bestOps, gv.bestOps) || cv.bestOps || gv.bestOps || null
      };
    });

    merged.daily = mergePlainMap(c.daily, g.daily, (cv, gv) => Math.max(Number(cv) || 0, Number(gv) || 0));

    merged.bosses = mergePlainMap(c.bosses, g.bosses, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      return {
        ...gv,
        ...cv,
        dmg: Math.max(Number(cv.dmg) || 0, Number(gv.dmg) || 0),
        raids: Math.max(Number(cv.raids) || 0, Number(gv.raids) || 0),
        down: minPositive(cv.down, gv.down) || cv.down || gv.down || undefined,
        seen: { ...(gv.seen || {}), ...(cv.seen || {}) }
      };
    });

    merged.lab = mergePlainMap(c.lab, g.lab, (cv, gv) => (cv && typeof cv === "object" && gv && typeof gv === "object" ? { ...gv, ...cv } : cv || gv));
    merged.cls = mergePlainMap(c.cls, g.cls, (cv, gv) => (cv && typeof cv === "object" && gv && typeof gv === "object" ? { ...gv, ...cv } : cv || gv));
    merged.duels = mergePlainMap(c.duels, g.duels, (cv, gv) => (cv && typeof cv === "object" && gv && typeof gv === "object" ? { ...gv, ...cv } : cv || gv));
    merged.drafts = mergePlainMap(c.drafts, g.drafts, (cv, gv) => (cv && String(cv).trim() ? cv : gv));

    // 5) Arena merge (idempotent; union broke map and deduplicate log)
    const ca = c.arena && typeof c.arena === "object" ? c.arena : {};
    const ga = g.arena && typeof g.arena === "object" ? g.arena : {};
    const logSeen = new Set();
    const mergedLog = [];
    for (const entry of [...(Array.isArray(ca.log) ? ca.log : []), ...(Array.isArray(ga.log) ? ga.log : [])]) {
      if (!entry || typeof entry !== "object") continue;
      const sig = String(entry.id || "") + ":" + String(entry.t || "") + ":" + String(entry.bot || "") + ":" + String(entry.win || "");
      if (logSeen.has(sig)) continue;
      logSeen.add(sig);
      mergedLog.push(cloneState(entry));
    }
    mergedLog.sort((a, b) => (Number(b.t) || 0) - (Number(a.t) || 0));
    merged.arena = {
      rating: Math.max(Number(ca.rating) || 1000, Number(ga.rating) || 1000),
      wins: Math.max(Number(ca.wins) || 0, Number(ga.wins) || 0),
      losses: Math.max(Number(ca.losses) || 0, Number(ga.losses) || 0),
      log: mergedLog.slice(0, 50),
      broke: mergePlainMap(ca.broke, ga.broke, (cv, gv) => cv || gv),
      fast: Boolean(ca.fast || ga.fast),
      beatAlgo: Boolean(ca.beatAlgo || ga.beatAlgo)
    };

    // 6) mockFinals merge (supports either array of attempt objects or object map)
    if (Array.isArray(c.mockFinals) || Array.isArray(g.mockFinals)) {
      const arrC = Array.isArray(c.mockFinals) ? c.mockFinals : [];
      const arrG = Array.isArray(g.mockFinals) ? g.mockFinals : [];
      const seenMf = new Set();
      const mfOut = [];
      for (const item of [...arrC, ...arrG]) {
        if (!item || typeof item !== "object") continue;
        const key = String(item.id || item.completedAt || item.startedAt || item.ts || JSON.stringify(item));
        if (seenMf.has(key)) continue;
        seenMf.add(key);
        mfOut.push(cloneState(item));
      }
      merged.mockFinals = mfOut;
    } else if ((c.mockFinals && typeof c.mockFinals === "object") || (g.mockFinals && typeof g.mockFinals === "object")) {
      merged.mockFinals = mergePlainMap(c.mockFinals, g.mockFinals);
    }

    // 7) Skills, misconceptions, streak, counters, bests, settings
    merged.skills = mergePlainMap(c.skills, g.skills, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      const cn = Number(cv.n) || 0;
      const gn = Number(gv.n) || 0;
      if (gn > cn) return cloneState(gv);
      if (cn > gn) return cloneState(cv);
      return (Number(gv.m) || 0) > (Number(cv.m) || 0) ? cloneState(gv) : cloneState(cv);
    });

    merged.mis = mergePlainMap(c.mis, g.mis, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      return (Number(gv.t) || 0) > (Number(cv.t) || 0) ? cloneState(gv) : cloneState(cv);
    });

    const cs = c.streak && typeof c.streak === "object" ? c.streak : {};
    const gs = g.streak && typeof g.streak === "object" ? g.streak : {};
    const cLast = cs.last || "";
    const gLast = gs.last || "";
    const pickGuestStreak = gLast > cLast;
    merged.streak = {
      last: (pickGuestStreak ? gLast : cLast) || null,
      count: cLast && cLast === gLast
        ? Math.max(Number(cs.count) || 0, Number(gs.count) || 0)
        : Number(pickGuestStreak ? gs.count : cs.count) || 0,
      best: Math.max(Number(cs.best) || 0, Number(gs.best) || 0),
      freezeWeek: (pickGuestStreak ? gs.freezeWeek : cs.freezeWeek) || cs.freezeWeek || gs.freezeWeek || null
    };

    const cc = c.counters && typeof c.counters === "object" ? c.counters : {};
    const gc = g.counters && typeof g.counters === "object" ? g.counters : {};
    merged.counters = {
      noHintRun: Math.max(Number(cc.noHintRun) || 0, Number(gc.noHintRun) || 0),
      noHintBest: Math.max(Number(cc.noHintBest) || 0, Number(gc.noHintBest) || 0),
      mystery: Math.max(Number(cc.mystery) || 0, Number(gc.mystery) || 0)
    };

    const cb = c.bests && typeof c.bests === "object" ? c.bests : {};
    const gb = g.bests && typeof g.bests === "object" ? g.bests : {};
    merged.bests = {
      bestAccuracy: Math.max(Number(cb.bestAccuracy) || 0, Number(gb.bestAccuracy) || 0),
      fastestSolveSec: minPositive(cb.fastestSolveSec, gb.fastestSolveSec) || null,
      bestMockPct: Math.max(Number(cb.bestMockPct) || 0, Number(gb.bestMockPct) || 0),
      totalDecompose: Math.max(Number(cb.totalDecompose) || 0, Number(gb.totalDecompose) || 0)
    };

    const cSettings = c.settings && typeof c.settings === "object" ? c.settings : {};
    const gSettings = g.settings && typeof g.settings === "object" ? g.settings : {};
    const cHelp = cSettings.helpSeen && typeof cSettings.helpSeen === "object" ? cSettings.helpSeen : {};
    const gHelp = gSettings.helpSeen && typeof gSettings.helpSeen === "object" ? gSettings.helpSeen : {};
    const mergedHelpModes = mergePlainMap(cHelp.modes, gHelp.modes, (a, b) => Boolean(a || b));
    const mergedHelpTips = mergePlainMap(cHelp.tips, gHelp.tips, (a, b) => Boolean(a || b));
    const includeHelpSeen =
      Boolean(cSettings.helpSeen || gSettings.helpSeen) ||
      Object.keys(mergedHelpModes).length > 0 ||
      Object.keys(mergedHelpTips).length > 0;
    merged.settings = {
      ...gSettings,
      ...cSettings,
      onboarded: Boolean(cSettings.onboarded || gSettings.onboarded),
      ...(includeHelpSeen
        ? {
            helpSeen: {
              modes: mergedHelpModes,
              tips: mergedHelpTips
            }
          }
        : {})
    };

    // 8) Server-Authoritative XP & League Preservation (ZERO client XP addition!)
    //    Guest reward claims are synced idempotently via `sync_guest_reward_claims` RPC
    //    so Postgres deduplicates and computes authoritative total_xp & league_score.
    const cloudXp = Math.max(0, Math.round(Number(c.xp) || 0));
    merged.xp = cloudXp;
    merged.creditedIds = c.creditedIds && typeof c.creditedIds === "object" && !Array.isArray(c.creditedIds)
      ? cloneState(c.creditedIds)
      : {};
    merged.rewardClaims = mergePlainMap(c.rewardClaims, g.rewardClaims, (cv, gv) => cloneState(cv || gv));

    // Preserve server-owned League metrics from cloud state only (never fabricated from guest state)
    if (c.leagueScore !== undefined) merged.leagueScore = Number(c.leagueScore) || 0;
    else delete merged.leagueScore;
    if (c.explorerRank !== undefined) merged.explorerRank = String(c.explorerRank || "Rookie");
    else delete merged.explorerRank;
    if (c.explorerTier !== undefined) merged.explorerTier = Number(c.explorerTier) || 1;
    else delete merged.explorerTier;
    if (c.leagueBreakdown && typeof c.leagueBreakdown === "object") {
      merged.leagueBreakdown = cloneState(c.leagueBreakdown);
    } else {
      delete merged.leagueBreakdown;
    }
    if (c.legacyXpOffset !== undefined) merged.legacyXpOffset = Math.max(0, Math.round(Number(c.legacyXpOffset) || 0));

    // 9) Weekly counters merge (monotonic non-XP counters; week.xp stays server-authoritative)
    const cw = c.week && typeof c.week === "object" ? c.week : null;
    const gw = g.week && typeof g.week === "object" ? g.week : null;
    if (cw && gw && cw.key && gw.key && cw.key === gw.key) {
      merged.week = {
        key: cw.key,
        xp: Math.max(0, Math.round(Number(cw.xp) || 0)),
        solved: Math.max(Number(cw.solved) || 0, Number(gw.solved) || 0),
        bugs: Math.max(Number(cw.bugs) || 0, Number(gw.bugs) || 0),
        wins: Math.max(Number(cw.wins) || 0, Number(gw.wins) || 0)
      };
    } else if (gw && (!cw || String(gw.key || "") > String(cw.key || ""))) {
      merged.week = {
        key: gw.key,
        xp: 0,
        solved: Math.max(0, Number(gw.solved) || 0),
        bugs: Math.max(0, Number(gw.bugs) || 0),
        wins: Math.max(0, Number(gw.wins) || 0)
      };
    } else if (cw) {
      merged.week = cloneState(cw);
    }

    // Also preserve deck recent history cleanly if either state carries it
    if (c.recentHistory || g.recentHistory) {
      merged.recentHistory = mergeRecentStores(c.recentHistory, g.recentHistory);
    }

    return merged;
  }

  // Multi-tab VERSION_CONFLICT merger: merges monotonic maps from server & local
  // while explicitly preserving active editor drafts from the current tab.
  function mergeConflictState(serverState, localState) {
    const s = serverState && typeof serverState === "object" ? serverState : {};
    const l = localState && typeof localState === "object" ? localState : {};
    const merged = mergeGuestIntoCloud(s, l);
    const sDrafts = s.drafts && typeof s.drafts === "object" && !Array.isArray(s.drafts) ? s.drafts : {};
    const lDrafts = l.drafts && typeof l.drafts === "object" && !Array.isArray(l.drafts) ? l.drafts : {};
    merged.drafts = mergePlainMap(sDrafts, lDrafts, (sv, lv) => (lv && String(lv).trim() ? lv : sv));
    return merged;
  }

  // -------------------------------------------------------------------------
  // Access State Machine & Observers
  // -------------------------------------------------------------------------

  function isTeacher() {
    return roleReady && role === "teacher";
  }

  function getRole() {
    return role;
  }

  function isRoleReady() {
    return roleReady;
  }

  function isSignedIn() {
    return !!(session && session.user);
  }

  function isEnrolled() {
    if (isTeacher()) return true;
    return !!(classReady && classStatus && classStatus.enrolled === true);
  }

  function isClassReady() {
    return classReady;
  }

  function getClassStatus() {
    return classStatus ? cloneState(classStatus) : null;
  }

  function getGuestGrant() {
    return guestGrantMeta ? cloneState(guestGrantMeta) : null;
  }

  function getAccessState() {
    return accessState;
  }

  function hasAppAccess() {
    return accessState === "guest" || accessState === "student" || accessState === "teacher";
  }

  function isGuest() {
    return accessState === "guest";
  }

  function buildClassInfo() {
    if (accessState === "guest" && guestGrantMeta) {
      return {
        class_id: guestGrantMeta.classId,
        course_key: guestGrantMeta.courseKey,
        display_name: guestGrantMeta.displayName,
        academic_year: guestGrantMeta.academicYear,
        expires_at: guestGrantMeta.expiresAt
      };
    }
    if (classStatus && Array.isArray(classStatus.classes) && classStatus.classes.length) {
      const first = classStatus.classes[0];
      return {
        class_id: first.class_id || first.id || null,
        course_key: first.course_key || null,
        display_name: first.display_name || null,
        academic_year: first.academic_year || null
      };
    }
    return null;
  }

  function buildAccessPayload() {
    const u = session && session.user ? {
      id: session.user.id,
      email: session.user.email || "",
      name: googleName(session.user)
    } : null;
    return {
      state: accessState,
      hasAccess: hasAppAccess(),
      isGuest: accessState === "guest",
      isStudent: accessState === "student",
      isTeacher: accessState === "teacher",
      enrolled: isEnrolled(),
      user: u,
      classInfo: buildClassInfo(),
      guestGrant: getGuestGrant(),
      returnHash: pendingReturnHash || ""
    };
  }

  function notifyAccessChange() {
    const payload = buildAccessPayload();
    renderUi();
    for (const cb of accessListeners) {
      try { cb(payload); } catch (err) { console.error("PyQuest access listener error", err); }
    }
    if (globalThis.PQ && typeof PQ.emit === "function") {
      try { PQ.emit("auth-access", payload); } catch {}
    }
  }

  function setAccessState(nextState, forceEmit = false) {
    const changed = accessState !== nextState;
    accessState = nextState;
    if (changed || forceEmit) {
      notifyAccessChange();
    } else {
      renderUi();
    }
  }

  function onAccessChange(cb) {
    if (typeof cb !== "function") return () => {};
    accessListeners.add(cb);
    try { cb(buildAccessPayload()); } catch (err) { console.error("PyQuest access listener error", err); }
    return () => { accessListeners.delete(cb); };
  }

  function consumeReturnHash() {
    const h = pendingReturnHash || "";
    pendingReturnHash = "";
    removeSessionKey(OAUTH_RETURN_KEY);
    return h;
  }

  function isBrowserOffline() {
    return typeof navigator !== "undefined" && navigator.onLine === false;
  }

  function isNetworkError(err) {
    if (isBrowserOffline()) return true;
    if (!err) return false;
    const msg = String(err.message || err.details || err.hint || err);
    const status = Number(err.status || err.statusCode || 0);
    if (status === 0 && (err.name === "TypeError" || /fetch|network|offline|timeout|abort|load failed|connection/i.test(msg))) {
      return true;
    }
    if (status === 502 || status === 503 || status === 504 || (status >= 520 && status <= 524)) {
      return true;
    }
    return /failed to fetch|networkerror|network request failed|load failed|fetch failed|err_internet_disconnected|err_network|timeout|aborted/i.test(msg);
  }

  function makeOfflineError(customMsg) {
    const err = new Error(
      customMsg ||
      "Offline — could not reach the PyQuest grader right now. Your progress is saved locally; try again when you're back online."
    );
    err.code = "NETWORK_OFFLINE";
    err.offline = true;
    return err;
  }

  function getSyncStatus() {
    return syncStatus;
  }

  function setSyncState(nextSyncStatus, text, kind) {
    if (nextSyncStatus) syncStatus = nextSyncStatus;
    if (text !== undefined) {
      statusText = text;
      if (kind !== undefined) statusKind = kind;
    }
    renderUi();
    if (globalThis.PQ && typeof PQ.emit === "function") {
      try {
        PQ.emit("sync-status", {
          syncStatus,
          statusText,
          statusKind,
          pendingClaims: readPendingClaims().length
        });
      } catch {}
    }
  }

  function scheduleRetry() {
    clearTimeout(retryTimer);
    if (!session || !session.user || isTeacher() || !roleReady) return;
    const delay = retryBackoffMs;
    retryBackoffMs = Math.min(60000, Math.round(retryBackoffMs * 1.8));
    retryTimer = setTimeout(() => {
      if (!session || !session.user || isTeacher() || !roleReady || isBrowserOffline()) return;
      if (!classReady) {
        refreshClassStatus().catch(() => {});
      }
      if (readPendingClaims().length > 0) {
        flushPendingClaims().catch(() => {});
      }
      if (isDirty(session.user.id)) {
        pushCloud(snapshot());
      }
    }, delay);
  }

  function noteOfflineFailure() {
    if (session && session.user && !isTeacher()) {
      const uid = session.user.id;
      writeUserLocal(uid, snapshot(), Date.now());
      markDirty(uid, true);
      setSyncState("offline-retry", "Offline — local changes saved, will retry", "warn");
      scheduleRetry();
    } else if (isTeacher()) {
      setStatus("Offline — Supabase unreachable", "warn");
    } else if (accessState === "guest") {
      persistGuestProgress(snapshot());
      setStatus("Offline — guest progress saved on this device", "warn");
    }
  }

  function publishRole(nextRole, ready = true) {
    role = nextRole === "teacher" ? "teacher" : "student";
    roleReady = !!ready;
    renderUi();
    if (globalThis.PQ && typeof PQ.emit === "function") {
      PQ.emit("auth-role", { role, ready: roleReady, isTeacher: isTeacher() });
    }
  }

  function publishClassStatus(nextStatus, ready = true) {
    classStatus = nextStatus ? cloneState(nextStatus) : null;
    classReady = !!ready;
    renderUi();
    if (globalThis.PQ && typeof PQ.emit === "function") {
      PQ.emit("auth-class", {
        ready: classReady,
        enrolled: isEnrolled(),
        enrollmentRequired: !!(classReady && !isTeacher() && classStatus && classStatus.enrollment_required === true),
        isTeacher: isTeacher(),
        status: getClassStatus()
      });
    }
  }

  async function fetchRole(uid) {
    // Fail closed: no row, missing table, network error, or denied access => student.
    if (!client || !uid) return "student";
    try {
      const res = await client
        .from("user_roles")
        .select("role")
        .eq("user_id", uid)
        .maybeSingle();
      if (res.error) throw res.error;
      return res.data && res.data.role === "teacher" ? "teacher" : "student";
    } catch (err) {
      console.warn("PyQuest role lookup failed; using student access.", err);
      return "student";
    }
  }

  async function fetchClassStatus(resolvedRole) {
    const teacherAccount = resolvedRole === "teacher" || isTeacher();
    if (!client || !session || !session.user) {
      return { ok: false, offline: false, data: null };
    }
    try {
      const res = await client.rpc("get_my_class_status");
      if (res.error) throw res.error;
      const data = res.data;
      if (data && data.ok) {
        if (teacherAccount) {
          return {
            ok: true,
            offline: false,
            data: {
              ...data,
              is_teacher: true,
              enrolled: true,
              enrollment_required: false,
              classes: Array.isArray(data.classes) ? data.classes : []
            }
          };
        }
        return {
          ok: true,
          offline: false,
          data: {
            ...data,
            is_teacher: false,
            enrolled: data.enrolled === true,
            enrollment_required: data.enrollment_required === true,
            classes: Array.isArray(data.classes) ? data.classes : []
          }
        };
      }
      throw new Error("Invalid class status response");
    } catch (err) {
      if (teacherAccount) {
        return {
          ok: true,
          offline: isNetworkError(err),
          data: {
            ok: true,
            is_teacher: true,
            enrolled: true,
            enrollment_required: false,
            classes: []
          }
        };
      }
      const offline = isNetworkError(err);
      console.warn("PyQuest class status lookup failed.", err);
      return {
        ok: false,
        offline,
        data: {
          ok: false,
          is_teacher: false,
          enrolled: false,
          enrollment_required: false,
          offline,
          classes: []
        }
      };
    }
  }

  async function refreshClassStatus() {
    if (!client || !session || !session.user) {
      publishClassStatus(null, false);
      return null;
    }
    const res = await fetchClassStatus(role);
    publishClassStatus(res.data, res.ok);
    if (isTeacher()) {
      setAccessState("teacher");
    } else if (isEnrolled()) {
      setAccessState("student");
    } else {
      setAccessState("signed_in_no_class");
    }
    return getClassStatus();
  }

  function requireClient() {
    if (!client) {
      const err = new Error("PyQuest cloud client is not initialized.");
      err.code = "CLIENT_UNAVAILABLE";
      throw err;
    }
  }

  function requireSignedIn(msg) {
    if (!client || !session || !session.user) {
      const err = new Error(msg || "Sign in with Google to continue.");
      err.code = "AUTH_REQUIRED";
      throw err;
    }
  }

  function requireAppAccess(msg) {
    requireClient();
    if (!hasAppAccess()) {
      const err = new Error(msg || "Enter your class code to continue.");
      err.code = "CLASS_REQUIRED";
      throw err;
    }
  }

  function requireTeacher() {
    if (!client || !session || !session.user || !isTeacher()) {
      const err = new Error("Teacher access required.");
      err.code = "TEACHER_REQUIRED";
      throw err;
    }
  }

  function handleMidSessionClassRequired() {
    if (accessState === "guest") {
      // Preserve guest local progress cleanly and transition to State E ('expired')
      persistGuestProgress(snapshot());
      activeGuestToken = null;
      setStatus("Guest class pass expired", "warn");
      setAccessState("expired", true);
      return;
    }
    if (session && session.user && !isTeacher()) {
      refreshClassStatus().catch(() => {});
    }
  }

  async function callProtectedRpc(fnName, params, offlineMsg) {
    requireClient();
    if (isBrowserOffline()) {
      noteOfflineFailure();
      throw makeOfflineError(offlineMsg);
    }
    try {
      const res = await client.rpc(fnName, params || {});
      if (res.error) {
        if (isNetworkError(res.error)) {
          noteOfflineFailure();
          throw makeOfflineError(offlineMsg);
        }
        throw res.error;
      }
      const data = res.data || null;
      if (data && data.ok === false && data.code === "CLASS_REQUIRED") {
        handleMidSessionClassRequired();
      }
      return data;
    } catch (err) {
      if (err && err.code === "NETWORK_OFFLINE") throw err;
      if (isNetworkError(err)) {
        noteOfflineFailure();
        throw makeOfflineError(offlineMsg);
      }
      throw err;
    }
  }

  function guestTokenParam() {
    return (!session || !session.user) && activeGuestToken ? activeGuestToken : null;
  }

  // -------------------------------------------------------------------------
  // Class-Code-First Guest Access, Verification & Claim RPC Wrappers
  // -------------------------------------------------------------------------

  async function enterClassWithCode(code) {
    requireClient();
    const cid = (!session || !session.user) ? getOrCreateClientId() : null;
    const data = await callProtectedRpc(
      "enter_class_with_code",
      {
        p_code: String(code == null ? "" : code),
        p_client_id: cid
      },
      "Offline — could not verify your class code right now. Try again when you're back online."
    );

    if (!data || !data.ok) {
      return data || { ok: false, error: "Could not verify class code." };
    }

    if (data.mode === "guest" && data.guest_token) {
      activeGuestToken = String(data.guest_token);
      guestGrantMeta = {
        classId: data.class_id || null,
        courseKey: data.course_key || null,
        displayName: data.display_name || null,
        academicYear: data.academic_year || null,
        expiresAt: data.expires_at || null
      };
      saveStoredGuestGrant({
        token: activeGuestToken,
        ...guestGrantMeta
      });
      setStatus("Progress saved on this device", "local");
      setAccessState("guest", true);
      return data;
    }

    if (data.enrolled) {
      activeGuestToken = null;
      guestGrantMeta = null;
      removeKey(GUEST_GRANT_KEY);

      const existingClasses = (classStatus && Array.isArray(classStatus.classes)) ? classStatus.classes.slice() : [];
      const joinedEntry = {
        class_id: data.class_id,
        course_key: data.course_key,
        display_name: data.display_name,
        academic_year: data.academic_year,
        role: isTeacher() ? "teacher" : "student",
        joined_at: new Date().toISOString()
      };
      const filtered = existingClasses.filter((c) => c && c.class_id !== data.class_id);
      filtered.push(joinedEntry);
      publishClassStatus({
        ok: true,
        is_teacher: isTeacher(),
        enrolled: true,
        enrollment_required: false,
        classes: filtered
      }, true);

      setAccessState(isTeacher() ? "teacher" : "student", true);

      fetchClassStatus(role).then((fresh) => {
        if (fresh && fresh.ok && fresh.data) {
          publishClassStatus(fresh.data, true);
        }
      }).catch(() => {});

      if (!isTeacher() && session && session.user) {
        if (readPendingClaims().length > 0) {
          flushPendingClaims().catch(() => {});
        }
        if (isDirty(session.user.id)) {
          pushCloud(snapshot());
        } else {
          setSyncState("synced", "✓ Synced", "ok");
        }
      }
    }

    return data;
  }

  async function verifyGuestGrant(tokenOverride) {
    requireClient();
    const stored = readStoredGuestGrant();
    const token = typeof tokenOverride === "string" && tokenOverride.trim()
      ? tokenOverride.trim()
      : (activeGuestToken || (stored && stored.token) || "");

    if (!token) {
      activeGuestToken = null;
      guestGrantMeta = null;
      if (!session || !session.user) {
        setAccessState("no_access");
      }
      return { ok: true, valid: false, reason: "missing" };
    }

    const data = await callProtectedRpc(
      "verify_guest_grant",
      { p_guest_token: token },
      "Offline — could not verify your guest class pass right now."
    );

    if (data && data.ok && data.valid === true) {
      activeGuestToken = token;
      guestGrantMeta = {
        classId: data.class_id || (stored && stored.classId) || null,
        courseKey: data.course_key || (stored && stored.courseKey) || null,
        displayName: data.display_name || (stored && stored.displayName) || null,
        academicYear: data.academic_year || (stored && stored.academicYear) || null,
        expiresAt: data.expires_at || (stored && stored.expiresAt) || null
      };
      saveStoredGuestGrant({ token, ...guestGrantMeta });
      if (!session || !session.user) {
        setStatus("Progress saved on this device", "local");
        setAccessState("guest");
      }
      return data;
    }

    activeGuestToken = null;
    guestGrantMeta = null;
    if (!session || !session.user) {
      setStatus("Guest class pass expired", "warn");
      setAccessState("expired");
    }
    return data || { ok: true, valid: false, reason: "expired_or_invalid" };
  }

  async function claimGuestGrant(tokenOverride) {
    requireSignedIn("Sign in with Google to link your guest pass.");
    const stored = readStoredGuestGrant();
    const oauthRet = readOAuthReturn();
    const token = typeof tokenOverride === "string" && tokenOverride.trim()
      ? tokenOverride.trim()
      : (activeGuestToken || (oauthRet && oauthRet.guestToken) || (stored && stored.token) || "");

    if (!token) {
      return { ok: false, error: "No guest class pass to claim." };
    }

    const data = await callProtectedRpc(
      "claim_guest_grant",
      { p_guest_token: token },
      "Offline — could not claim your guest class pass right now."
    );

    if (data && data.ok && data.enrolled) {
      activeGuestToken = null;
      guestGrantMeta = null;
      removeKey(GUEST_GRANT_KEY);

      const existingClasses = (classStatus && Array.isArray(classStatus.classes)) ? classStatus.classes.slice() : [];
      const joinedEntry = {
        class_id: data.class_id,
        course_key: data.course_key,
        display_name: data.display_name,
        academic_year: data.academic_year,
        role: isTeacher() ? "teacher" : "student",
        joined_at: new Date().toISOString()
      };
      const filtered = existingClasses.filter((c) => c && c.class_id !== data.class_id);
      filtered.push(joinedEntry);
      publishClassStatus({
        ok: true,
        is_teacher: isTeacher(),
        enrolled: true,
        enrollment_required: false,
        classes: filtered
      }, true);
    }

    return data || { ok: false, error: "Guest class pass is invalid or expired." };
  }

  async function joinClassWithCode(code) {
    requireSignedIn("Sign in with Google to join your class.");
    return enterClassWithCode(code);
  }

  async function getClassLeaderboard(classId) {
    requireSignedIn("Sign in with Google to view the class leaderboard.");
    if (!isTeacher() && classReady && !isEnrolled()) {
      const err = new Error("Join your class with Google to view the official Class League.");
      err.code = "CLASS_REQUIRED";
      throw err;
    }
    return callProtectedRpc(
      "get_class_leaderboard",
      { p_class_id: classId ? String(classId) : null },
      "Offline — class leaderboard is temporarily unavailable."
    );
  }

  // -------------------------------------------------------------------------
  // Protected Grading & Harness RPC Wrappers (Guest + Student + Teacher)
  // -------------------------------------------------------------------------

  async function getActivityTestHarness(itemId) {
    requireAppAccess("Enter your class code to run graded tests.");
    return callProtectedRpc("get_activity_test_harness", {
      p_item_id: String(itemId),
      p_guest_token: guestTokenParam()
    });
  }

  async function gradeCodeSubmission(itemId, results, ops, opts) {
    requireAppAccess("Enter your class code to submit your code.");
    const demo = isTeacher() ? true : false;
    return callProtectedRpc("grade_code_submission", {
      p_item_id: String(itemId),
      p_results: Array.isArray(results) ? results : [],
      p_ops: Math.max(0, Math.round(Number(ops) || 0)),
      p_demo: demo,
      p_guest_token: guestTokenParam()
    });
  }

  async function gradeQuizAnswer(itemId, answer, opts) {
    requireAppAccess("Enter your class code to submit your answer.");
    const mode = opts && opts.mode ? String(opts.mode) : "quiz";
    const demo = isTeacher() ? true : false;
    return callProtectedRpc("grade_quiz_answer", {
      p_item_id: String(itemId),
      p_answer: String(answer),
      p_mode: mode,
      p_demo: demo,
      p_guest_token: guestTokenParam()
    });
  }

  async function gradeBugLine(itemId, line, opts) {
    requireAppAccess("Enter your class code to check this line.");
    const demo = isTeacher() ? true : false;
    return callProtectedRpc("grade_bug_line", {
      p_item_id: String(itemId),
      p_line: Math.round(Number(line) || 0),
      p_demo: demo,
      p_guest_token: guestTokenParam()
    });
  }

  async function gradeBugbotInput(itemId, argsText, buggyOut, buggyErr, opts) {
    requireAppAccess("Enter your class code to test BugBot.");
    const demo = isTeacher() ? true : false;
    return callProtectedRpc("grade_bugbot_input", {
      p_item_id: String(itemId),
      p_args: String(argsText == null ? "" : argsText),
      p_buggy_out: String(buggyOut == null ? "" : buggyOut),
      p_buggy_err: buggyErr == null || buggyErr === "" ? null : String(buggyErr),
      p_demo: demo,
      p_guest_token: guestTokenParam()
    });
  }

  async function gradeDecomposition(itemId, steps, opts) {
    requireAppAccess("Enter your class code to check your algorithm plan.");
    const demo = isTeacher() ? true : false;
    return callProtectedRpc("grade_decomposition", {
      p_item_id: String(itemId),
      p_steps: Array.isArray(steps) ? steps.map((s) => String(s)) : [],
      p_demo: demo,
      p_guest_token: guestTokenParam()
    });
  }

  // -------------------------------------------------------------------------
  // Server-Issued Challenge Attempts, Authoritative Reward Claims & Guest Sync
  // -------------------------------------------------------------------------

  const PERMANENT_ATTEMPT_REJECTION_CODES = new Set([
    "ATTEMPT_EXPIRED",
    "ATTEMPT_ALREADY_FINALIZED",
    "INVALID_ATTEMPT"
  ]);

  function getCachedAttempt(activityId) {
    const key = String(activityId || "").trim();
    if (!key) return null;
    const entry = activeAttempts.get(key);
    if (!entry) return null;
    if (entry.expiresAtMs && entry.expiresAtMs <= Date.now() + 15000) {
      activeAttempts.delete(key);
      return null;
    }
    return entry;
  }

  async function startChallengeAttempt(payload = {}) {
    if (isTeacher()) {
      return { ok: true, demo: true, attempt_id: null, nonce: null, attemptId: null, attemptNonce: null };
    }
    if (!client || !session || !session.user) {
      return { ok: true, guest: true, attempt_id: null, nonce: null, attemptId: null, attemptNonce: null };
    }
    const cleanId = String(payload.activityId || payload.activity_id || "").trim().slice(0, 120);
    if (!cleanId) {
      return { ok: false, error: "Invalid activityId.", attempt_id: null, nonce: null };
    }
    const cleanFamily = String(payload.activityFamily || payload.activity_family || "code").trim().toLowerCase() || "code";
    const variantId = payload.variantId ?? payload.variant_id ?? null;
    const cleanVariant = variantId != null && String(variantId).trim() ? String(variantId).trim().slice(0, 120) : null;
    const ttlSeconds = Math.max(60, Math.min(7200, Math.round(Number(payload.ttlSeconds ?? payload.ttl_seconds) || 3600)));
    const forceNew = payload.forceNew === true || cleanFamily === "mock_final";

    if (!forceNew) {
      const cached = getCachedAttempt(cleanId);
      if (cached && (!cleanVariant || cached.variant_id === cleanVariant)) {
        return {
          ok: true,
          cached: true,
          attempt_id: cached.attempt_id,
          attemptId: cached.attempt_id,
          nonce: cached.nonce,
          attemptNonce: cached.nonce,
          activity_id: cached.activity_id,
          activity_family: cached.activity_family,
          variant_id: cached.variant_id,
          issued_at: cached.issued_at,
          expires_at: cached.expires_at
        };
      }
    }

    const inflightKey = cleanId + "|" + (cleanVariant || "");
    if (!forceNew && inFlightAttempts.has(inflightKey)) {
      return inFlightAttempts.get(inflightKey);
    }

    const runPromise = (async () => {
      if (isBrowserOffline()) {
        return { ok: false, offline: true, attempt_id: null, nonce: null, attemptId: null, attemptNonce: null };
      }
      try {
        const res = await client.rpc("start_challenge_attempt", {
          p_activity_id: cleanId,
          p_activity_family: cleanFamily,
          p_variant_id: cleanVariant,
          p_ttl_seconds: ttlSeconds,
          p_metadata: sanitizeClaimMetadata(payload.metadata)
        });
        if (res.error) {
          if (isNetworkError(res.error)) {
            return { ok: false, offline: true, attempt_id: null, nonce: null, attemptId: null, attemptNonce: null };
          }
          throw res.error;
        }
        const data = res.data || { ok: false };
        if (data && data.ok === false && data.code === "CLASS_REQUIRED") {
          handleMidSessionClassRequired();
          return data;
        }
        if (data && data.ok === false && data.code === "RATE_LIMITED") {
          const waitSec = Math.max(1, Math.round(Number(data.retry_after_sec) || 15));
          return {
            ...data,
            ok: false,
            code: "RATE_LIMITED",
            attempt_id: null,
            nonce: null,
            message: "Taking a short pause (" + waitSec + "s) — your code is safe."
          };
        }
        if (data && data.ok && data.attempt_id) {
          const expiresAtMs = Date.parse(data.expires_at || "") || (Date.now() + ttlSeconds * 1000);
          const rec = {
            attempt_id: String(data.attempt_id),
            nonce: data.nonce ? String(data.nonce) : null,
            activity_id: data.activity_id ? String(data.activity_id) : cleanId,
            activity_family: data.activity_family ? String(data.activity_family) : cleanFamily,
            variant_id: data.variant_id || cleanVariant,
            issued_at: data.issued_at || null,
            expires_at: data.expires_at || null,
            expiresAtMs
          };
          activeAttempts.set(cleanId, rec);
          if (rec.activity_id !== cleanId) {
            activeAttempts.set(rec.activity_id, rec);
          }
          return {
            ...data,
            attemptId: rec.attempt_id,
            attemptNonce: rec.nonce
          };
        }
        return data;
      } catch (err) {
        if (isNetworkError(err)) {
          return { ok: false, offline: true, attempt_id: null, nonce: null, attemptId: null, attemptNonce: null };
        }
        console.warn("PyQuest start_challenge_attempt warning", err);
        return { ok: false, attempt_id: null, nonce: null, error: (err && err.message) || "Could not start attempt." };
      }
    })();

    inFlightAttempts.set(inflightKey, runPromise);
    try {
      return await runPromise;
    } finally {
      if (inFlightAttempts.get(inflightKey) === runPromise) {
        inFlightAttempts.delete(inflightKey);
      }
    }
  }

  async function claimActivityReward(payload) {
    if (isTeacher()) {
      return { ok: true, demo: true, awarded: false, already_claimed: false, awarded_xp: 0 };
    }
    const norm = normalizeClaimIntent(payload, { stripXp: true });
    if (!norm) {
      return { ok: false, awarded: false, awarded_xp: 0, error: "Invalid reward claim payload." };
    }
    if (!client || !session || !session.user) {
      return { ok: false, guest: true, code: "GUEST_LOCAL", awarded: false, awarded_xp: 0 };
    }

    // Attach explicit or cached server-issued attempt token (never client speed/XP)
    const explicitAttemptId = payload && (payload.attemptId || payload.attempt_id) ? String(payload.attemptId || payload.attempt_id) : null;
    const explicitAttemptNonce = payload && (payload.attemptNonce || payload.attempt_nonce) ? String(payload.attemptNonce || payload.attempt_nonce) : null;
    const cachedAttempt = (!explicitAttemptId && !explicitAttemptNonce) ? getCachedAttempt(norm.activity_id) : null;
    const attemptId = explicitAttemptId || (cachedAttempt ? cachedAttempt.attempt_id : null);
    const attemptNonce = explicitAttemptNonce || (cachedAttempt ? cachedAttempt.nonce : null);

    const dedupKey = claimKeyOf(norm);
    if (inFlightClaims.has(dedupKey)) {
      return inFlightClaims.get(dedupKey);
    }

    const runPromise = (async () => {
      if (isBrowserOffline()) {
        enqueuePendingClaim(norm);
        noteOfflineFailure();
        return {
          ok: false,
          offline: true,
          queued: true,
          awarded: false,
          awarded_xp: 0,
          error: "Offline — reward claim saved locally and will sync when you're back online."
        };
      }

      try {
        const res = await client.rpc("claim_activity_reward", {
          p_activity_id: norm.activity_id,
          p_activity_family: norm.activity_family,
          p_reward_type: norm.reward_type,
          p_week: norm.week,
          p_topic: norm.topic,
          p_mode: norm.mode,
          p_difficulty: norm.difficulty,
          p_metadata: sanitizeClaimMetadata(norm.metadata),
          p_reward_version: norm.reward_version,
          p_attempt_id: attemptId,
          p_attempt_nonce: attemptNonce
        });

        if (res.error) {
          if (isNetworkError(res.error)) {
            enqueuePendingClaim(norm);
            noteOfflineFailure();
            return {
              ok: false,
              offline: true,
              queued: true,
              awarded: false,
              awarded_xp: 0,
              error: "Offline — reward claim saved locally and will sync when you're back online."
            };
          }
          throw res.error;
        }

        const data = res.data || { ok: false };
        if (data && data.ok === false && data.code === "CLASS_REQUIRED") {
          handleMidSessionClassRequired();
          return data;
        }
        if (data && data.ok === false && data.code === "RATE_LIMITED") {
          const waitSec = Math.max(1, Math.round(Number(data.retry_after_sec) || 30));
          const friendly = "Too many reward requests in a short window — please wait " + waitSec + "s and try again. Your code is safe.";
          setStatus("Paused briefly — try again in " + waitSec + "s", "warn");
          return {
            ...data,
            ok: false,
            code: "RATE_LIMITED",
            awarded: false,
            awarded_xp: 0,
            queued: false,
            retry_after_sec: waitSec,
            message: friendly,
            error: data.error || friendly
          };
        }
        const clearAttemptEverywhere = (canonicalId) => {
          activeAttempts.delete(norm.activity_id);
          if (canonicalId) activeAttempts.delete(String(canonicalId));
          if (globalThis.PQ && PQ.State && typeof PQ.State.clearActiveAttempt === "function") {
            try {
              PQ.State.clearActiveAttempt(norm.activity_id, norm.activity_family);
              if (canonicalId) PQ.State.clearActiveAttempt(String(canonicalId), norm.activity_family);
            } catch {}
          }
        };

        if (data && data.ok === false && PERMANENT_ATTEMPT_REJECTION_CODES.has(data.code)) {
          clearAttemptEverywhere(data.activity_id);
          removePendingClaimByKey(dedupKey);
          const msgMap = {
            ATTEMPT_EXPIRED: "This activity session expired before submission — your code is preserved, please run it again to record your attempt.",
            ATTEMPT_ALREADY_FINALIZED: "This attempt was already recorded — repeating it awards +0 XP.",
            INVALID_ATTEMPT: "Could not verify the active attempt token — your code is safe, please try submitting again."
          };
          const friendly = msgMap[data.code] || "Could not verify attempt.";
          return {
            ...data,
            ok: false,
            awarded: false,
            awarded_xp: 0,
            queued: false,
            message: friendly,
            error: data.error || friendly
          };
        }
        if (data && data.ok) {
          clearAttemptEverywhere(data.activity_id);
          removePendingClaimByKey(dedupKey);
          syncServerMetricsIntoState(data);
        }
        return data;
      } catch (err) {
        if (isNetworkError(err)) {
          enqueuePendingClaim(norm);
          noteOfflineFailure();
          return {
            ok: false,
            offline: true,
            queued: true,
            awarded: false,
            awarded_xp: 0,
            error: "Offline — reward claim saved locally and will sync when you're back online."
          };
        }
        throw err;
      }
    })();

    inFlightClaims.set(dedupKey, runPromise);
    try {
      return await runPromise;
    } finally {
      if (inFlightClaims.get(dedupKey) === runPromise) {
        inFlightClaims.delete(dedupKey);
      }
    }
  }

  async function syncGuestRewardClaims(claims, guestToken) {
    if (isTeacher()) {
      return { ok: true, demo: true, accepted_count: 0, skipped_duplicates: 0, added_xp: 0 };
    }
    requireSignedIn("Sign in with Google to sync guest rewards.");
    const list = Array.isArray(claims) ? claims : [];
    const seen = new Set();
    const sanitized = [];
    for (const c of list) {
      const norm = normalizeClaimIntent(c, { stripXp: true });
      if (!norm) continue;
      const key = claimKeyOf(norm);
      if (seen.has(key)) continue;
      seen.add(key);
      sanitized.push({
        activity_id: norm.activity_id,
        activity_family: norm.activity_family,
        reward_type: norm.reward_type,
        reward_version: norm.reward_version,
        week: norm.week,
        topic: norm.topic,
        mode: norm.mode,
        difficulty: norm.difficulty,
        metadata: sanitizeClaimMetadata(norm.metadata),
        awarded_at: norm.awarded_at
      });
    }

    if (!sanitized.length) {
      return { ok: true, accepted_count: 0, skipped_duplicates: 0, added_xp: 0 };
    }

    let acceptedTotal = 0;
    let skippedTotal = 0;
    let addedXpTotal = 0;
    let lastData = null;

    for (let i = 0; i < sanitized.length; i += MAX_SYNC_CLAIMS_BATCH) {
      const batch = sanitized.slice(i, i + MAX_SYNC_CLAIMS_BATCH);
      const data = await callProtectedRpc(
        "sync_guest_reward_claims",
        {
          p_claims: batch,
          p_guest_token: guestToken ? String(guestToken) : null
        },
        "Offline — could not sync guest reward claims right now."
      );
      if (!data || !data.ok) {
        return data || { ok: false, error: "Could not sync guest reward claims." };
      }
      lastData = data;
      acceptedTotal += Number(data.accepted_count) || 0;
      skippedTotal += Number(data.skipped_duplicates) || 0;
      addedXpTotal += Number(data.added_xp) || 0;
    }

    if (lastData) {
      syncServerMetricsIntoState(lastData);
      return {
        ...lastData,
        accepted_count: acceptedTotal,
        skipped_duplicates: skippedTotal,
        added_xp: addedXpTotal
      };
    }
    return { ok: true, accepted_count: 0, skipped_duplicates: 0, added_xp: 0 };
  }

  async function flushPendingClaims() {
    if (!client || !session || !session.user || isTeacher() || !roleReady || isBrowserOffline()) {
      return { ok: false, skipped: true, flushed: 0 };
    }
    const queue = readPendingClaims();
    if (!queue.length) {
      return { ok: true, flushed: 0, remaining: 0 };
    }
    if (flushPendingPromise) {
      return flushPendingPromise;
    }

    flushPendingPromise = (async () => {
      let flushed = 0;
      let offlineHit = false;
      for (const item of queue) {
        const key = claimKeyOf(item);
        try {
          const res = await claimActivityReward(item);
          if (res && (res.offline || res.code === "RATE_LIMITED")) {
            offlineHit = true;
            break;
          }
          if (
            res &&
            (res.ok ||
              res.code === "ALREADY_CLAIMED" ||
              res.code === "CAP_REACHED" ||
              res.code === "BOSS_ALREADY_DEFEATED" ||
              PERMANENT_ATTEMPT_REJECTION_CODES.has(res.code) ||
              res.demo)
          ) {
            removePendingClaimByKey(key);
            flushed++;
          } else if (res && res.code === "PROOF_REQUIRED") {
            // Try batch sync fallback once for guest-originated claims that lacked server quiz_attempts proof
            try {
              const syncRes = await syncGuestRewardClaims([item], null);
              if (syncRes && syncRes.ok) {
                removePendingClaimByKey(key);
                flushed++;
              }
            } catch (syncErr) {
              if (isNetworkError(syncErr) || (syncErr && syncErr.offline)) {
                offlineHit = true;
                break;
              }
            }
          }
        } catch (err) {
          if (isNetworkError(err) || (err && err.offline)) {
            offlineHit = true;
            break;
          }
          // Non-network permanent rejection -> drop corrupt item so queue never blocks forever
          console.warn("PyQuest pending claim dropped after non-network error:", key, err);
          removePendingClaimByKey(key);
        }
      }
      const remaining = readPendingClaims().length;
      if (offlineHit && remaining > 0) {
        scheduleRetry();
      }
      return { ok: !offlineHit, flushed, remaining };
    })();

    try {
      return await flushPendingPromise;
    } finally {
      flushPendingPromise = null;
    }
  }

  // -------------------------------------------------------------------------
  // Teacher-Only Class Management, Vault & Dashboard Methods (RLS-enforced)
  // -------------------------------------------------------------------------

  async function teacherGetClassOverview() {
    requireTeacher();
    return callProtectedRpc(
      "teacher_get_class_overview",
      {},
      "Offline — could not load class overview right now."
    );
  }

  async function teacherGetLeagueAnalytics(classId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_get_league_analytics",
      { p_class_id: classId ? String(classId) : null },
      "Offline — could not load class league analytics right now."
    );
  }

  async function teacherRecomputeClassLeague(classId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_recompute_class_league",
      { p_class_id: classId ? String(classId) : null },
      "Offline — could not recompute class league right now."
    );
  }

  async function teacherRotateClassCode(classId, newCode, expiresAt) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_rotate_class_code",
      {
        p_class_id: String(classId),
        p_new_code: String(newCode == null ? "" : newCode),
        p_expires_at: expiresAt ? String(expiresAt) : null
      },
      "Offline — could not update the class code right now."
    );
  }

  async function teacherSetEnrollmentOpen(classId, open) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_set_enrollment_open",
      {
        p_class_id: String(classId),
        p_open: !!open
      },
      "Offline — could not update enrollment status right now."
    );
  }

  async function teacherDeactivateClassCodes(classId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_deactivate_class_codes",
      {
        p_class_id: String(classId)
      },
      "Offline — could not deactivate class codes right now."
    );
  }

  async function teacherRevokeGuestGrants(classId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_revoke_guest_grants",
      {
        p_class_id: String(classId)
      },
      "Offline — could not revoke active guest passes right now."
    );
  }

  async function getClassProgress() {
    requireTeacher();
    const res = await client
      .from("player_progress")
      .select("user_id,state,updated_at")
      .order("updated_at", { ascending: false });
    if (res.error) throw res.error;
    const myUid = session.user.id;
    return (res.data || []).filter((row) => row && row.user_id !== myUid);
  }

  async function getTeacherAnswerKey(itemId) {
    requireTeacher();
    const res = await client
      .from("teacher_answer_keys")
      .select(
        "item_id,kind,title,solution,answer,correct_option,explanation," +
        "alt_solution,expected_output,teacher_notes,concept,runnable_code," +
        "step_meta,bug_lines,updated_at"
      )
      .eq("item_id", String(itemId))
      .maybeSingle();
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function getTeacherGraderCase(itemId) {
    requireTeacher();
    const res = await client
      .from("grader_cases")
      .select("item_id,kind,payload,specs,updated_at")
      .eq("item_id", String(itemId))
      .maybeSingle();
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function getVaultStatus() {
    requireTeacher();
    const res = await client.rpc("get_vault_status");
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function upsertAnswerKeys(rows) {
    requireTeacher();
    if (!Array.isArray(rows) || !rows.length) return 0;
    const uid = session.user.id;
    const prepared = rows.map((row) => ({
      ...row,
      updated_by: row.updated_by || uid
    }));
    const res = await client
      .from("teacher_answer_keys")
      .upsert(prepared, { onConflict: "item_id" });
    if (res.error) throw res.error;
    return prepared.length;
  }

  async function upsertGraderCases(rows) {
    requireTeacher();
    if (!Array.isArray(rows) || !rows.length) return 0;
    const res = await client
      .from("grader_cases")
      .upsert(rows, { onConflict: "item_id" });
    if (res.error) throw res.error;
    return rows.length;
  }

  // -------------------------------------------------------------------------
  // Accessible Docked Account & Sync Status Widget (#pq-cloud)
  // Renders ONLY inside the active app shell ('guest' | 'student' | 'teacher').
  // Never renders a stray bar on the minimal Entrance Gate.
  // -------------------------------------------------------------------------

  function setStatus(text, kind) {
    statusText = text;
    statusKind = kind || "local";
    renderUi();
  }

  function findMountSlot() {
    const slot = document.getElementById("pq-cloud-slot");
    if (slot) return slot;
    return document.querySelector(".rail-foot") || null;
  }

  function ensureCloudStyle() {
    if (document.getElementById("pq-cloud-style")) return;
    const style = document.createElement("style");
    style.id = "pq-cloud-style";
    style.textContent = [
      "#pq-cloud{position:static;width:100%;max-width:100%;min-width:0;box-sizing:border-box;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}",
      "#pq-cloud .pq-cloud-box{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 10px;width:100%;max-width:100%;min-width:0;box-sizing:border-box;padding:9px 11px;border:1px solid rgba(148,163,184,.32);border-radius:12px;background:rgba(20,23,30,.94);color:#f8fafc;box-shadow:0 4px 12px rgba(0,0,0,.14)}",
      "#pq-cloud .pq-cloud-main{min-width:0;flex:1 1 140px}",
      "#pq-cloud .pq-cloud-head{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}",
      "#pq-cloud .pq-cloud-title{font-size:12.5px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}",
      "#pq-cloud .pq-cloud-badge{flex:none;font-size:10px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:2px 6px;border-radius:999px;background:#f6c63c;color:#141a33}",
      "#pq-cloud .pq-cloud-badge-guest{background:rgba(143,211,255,.2);color:#9fdcff;border:1px solid rgba(143,211,255,.4)}",
      "#pq-cloud .pq-cloud-status{font-size:11px;line-height:1.3;color:rgba(241,245,249,.86);margin-top:2px;overflow-wrap:anywhere}",
      "#pq-cloud button{border:0;border-radius:8px;min-height:38px;padding:6px 11px;font:600 12px system-ui;cursor:pointer;flex:0 0 auto;max-width:100%;transition:opacity .15s}",
      "#pq-cloud button:focus-visible{outline:2px solid #8fd3ff;outline-offset:2px}",
      "#pq-cloud .pq-signin{background:#fff;color:#111827}",
      "#pq-cloud .pq-signout{background:rgba(255,255,255,.14);color:#fff}",
      "#pq-cloud[data-kind='ok'] .pq-cloud-status{color:#9ff0b1}",
      "#pq-cloud[data-kind='warn'] .pq-cloud-status{color:#ffd479}",
      "#pq-cloud[data-kind='error'] .pq-cloud-status{color:#ff9c9c}",
      "@media(min-width:821px){.rail #pq-cloud button{width:100%}}",
      "@media(max-width:560px){#pq-cloud .pq-cloud-box{padding:8px 10px}#pq-cloud button{min-height:40px;padding:7px 12px}}",
      "@media print{#pq-cloud{display:none!important}}"
    ].join("\n");
    const firstSheet = document.head.querySelector("link[rel='stylesheet'], style");
    if (firstSheet) document.head.insertBefore(style, firstSheet);
    else document.head.appendChild(style);
  }

  function makeUi() {
    ensureCloudStyle();
    if (!ui) {
      ui = document.createElement("div");
      ui.id = "pq-cloud";
      ui.className = "pq-cloud-bar";
      ui.setAttribute("role", "region");
      ui.setAttribute("aria-label", "Account and sync status");
    }
    renderUi();
    return ui;
  }

  function renderUi() {
    if (!hasAppAccess()) {
      if (ui && ui.parentNode) {
        ui.parentNode.removeChild(ui);
      }
      return;
    }

    const slot = findMountSlot();
    if (!slot) return;

    ensureCloudStyle();
    if (!ui) {
      ui = document.createElement("div");
      ui.id = "pq-cloud";
      ui.className = "pq-cloud-bar";
      ui.setAttribute("role", "region");
      ui.setAttribute("aria-label", "Account and sync status");
    }
    if (ui.parentNode !== slot) {
      slot.appendChild(ui);
    }

    ui.dataset.kind = statusKind;
    ui.dataset.access = accessState;
    ui.dataset.role = accessState === "teacher" ? "teacher" : (accessState === "student" ? "student" : "guest");
    ui.dataset.enrolled = isEnrolled() ? "true" : "false";
    ui.replaceChildren();

    const box = document.createElement("div");
    box.className = "pq-cloud-box" + (accessState === "teacher" ? " pq-cloud-teacher" : accessState === "guest" ? " pq-cloud-guest" : "");

    const main = document.createElement("div");
    main.className = "pq-cloud-main";

    const head = document.createElement("div");
    head.className = "pq-cloud-head";

    const title = document.createElement("div");
    title.className = "pq-cloud-title";
    head.appendChild(title);

    if (accessState === "teacher") {
      const badge = document.createElement("span");
      badge.className = "pq-cloud-badge";
      badge.textContent = "TEACHER";
      head.appendChild(badge);
    } else if (accessState === "guest") {
      const badge = document.createElement("span");
      badge.className = "pq-cloud-badge pq-cloud-badge-guest";
      badge.textContent = "Guest";
      head.appendChild(badge);
    }

    const st = document.createElement("div");
    st.className = "pq-cloud-status";
    st.setAttribute("aria-live", "polite");
    st.setAttribute("aria-atomic", "true");

    if (accessState === "guest") {
      title.textContent = "Playing as Guest";
      st.textContent = statusText && statusKind === "warn" ? statusText : "Progress saved on this device";
      main.append(head, st);
      box.appendChild(main);

      const btn = document.createElement("button");
      btn.className = "pq-signin";
      btn.type = "button";
      btn.textContent = "Save Progress with Google";
      btn.addEventListener("click", () => signIn());
      box.appendChild(btn);
    } else if (accessState === "teacher" && session && session.user) {
      title.textContent = googleName(session.user) || session.user.email || "Teacher";
      st.textContent = statusText || "✓ Teacher mode · demo-safe";
      main.append(head, st);
      box.appendChild(main);

      const out = document.createElement("button");
      out.className = "pq-signout";
      out.type = "button";
      out.textContent = "Sign out";
      out.addEventListener("click", () => signOut());
      box.appendChild(out);
    } else if (session && session.user) {
      title.textContent = googleName(session.user) || session.user.email || "Signed in";
      st.textContent = statusText || "✓ Synced";
      main.append(head, st);
      box.appendChild(main);

      const out = document.createElement("button");
      out.className = "pq-signout";
      out.type = "button";
      out.textContent = "Sign out";
      out.addEventListener("click", () => signOut());
      box.appendChild(out);
    }

    ui.appendChild(box);
  }

  // -------------------------------------------------------------------------
  // Student Cloud Progress Sync (Strictly Disabled for Teachers & Guests)
  // -------------------------------------------------------------------------

  function extractAuthoritativeMetrics(data) {
    if (!data || typeof data !== "object") return null;
    const xpRaw = data.authoritative_xp !== undefined ? data.authoritative_xp : data.total_xp;
    const levelRaw = data.authoritative_level !== undefined ? data.authoritative_level : data.level;
    const scoreRaw = data.league_score !== undefined ? data.league_score : data.leagueScore;
    const rankRaw = data.explorer_rank !== undefined ? data.explorer_rank : data.explorerRank;
    const tierRaw = data.explorer_tier !== undefined ? data.explorer_tier : data.explorerTier;
    const breakdownRaw = data.league_breakdown !== undefined
      ? data.league_breakdown
      : (data.breakdown !== undefined ? data.breakdown : data.leagueBreakdown);
    const legacyRaw = data.legacy_xp_offset !== undefined ? data.legacy_xp_offset : data.legacyXpOffset;

    if (
      xpRaw === undefined &&
      levelRaw === undefined &&
      scoreRaw === undefined &&
      rankRaw === undefined &&
      tierRaw === undefined &&
      breakdownRaw === undefined
    ) {
      return null;
    }

    return {
      authoritative_xp: xpRaw !== undefined ? Math.max(0, Math.round(Number(xpRaw) || 0)) : undefined,
      total_xp: xpRaw !== undefined ? Math.max(0, Math.round(Number(xpRaw) || 0)) : undefined,
      authoritative_level: levelRaw !== undefined ? Math.max(1, Math.round(Number(levelRaw) || 1)) : undefined,
      level: levelRaw !== undefined ? Math.max(1, Math.round(Number(levelRaw) || 1)) : undefined,
      league_score: scoreRaw !== undefined ? Math.max(0, Math.min(1000, Math.round(Number(scoreRaw) || 0))) : undefined,
      explorer_rank: rankRaw !== undefined && rankRaw !== null ? String(rankRaw) : undefined,
      explorer_tier: tierRaw !== undefined ? Math.max(1, Math.min(7, Math.round(Number(tierRaw) || 1))) : undefined,
      league_breakdown: breakdownRaw && typeof breakdownRaw === "object" ? cloneState(breakdownRaw) : undefined,
      breakdown: breakdownRaw && typeof breakdownRaw === "object" ? cloneState(breakdownRaw) : undefined,
      legacy_xp_offset: legacyRaw !== undefined ? Math.max(0, Math.round(Number(legacyRaw) || 0)) : undefined
    };
  }

  function applyAuthoritativeMetricsToStateObj(targetState, metrics) {
    if (!targetState || typeof targetState !== "object" || !metrics) return targetState;
    if (metrics.authoritative_xp !== undefined) targetState.xp = metrics.authoritative_xp;
    if (metrics.authoritative_level !== undefined) targetState.level = metrics.authoritative_level;
    if (metrics.league_score !== undefined) targetState.leagueScore = metrics.league_score;
    if (metrics.explorer_rank !== undefined) targetState.explorerRank = metrics.explorer_rank;
    if (metrics.explorer_tier !== undefined) targetState.explorerTier = metrics.explorer_tier;
    if (metrics.league_breakdown !== undefined) targetState.leagueBreakdown = cloneState(metrics.league_breakdown);
    if (metrics.legacy_xp_offset !== undefined) targetState.legacyXpOffset = metrics.legacy_xp_offset;
    return targetState;
  }

  function syncServerMetricsIntoState(data) {
    const metrics = extractAuthoritativeMetrics(data);
    if (!metrics || isTeacher()) return null;
    applyingRemote = true;
    try {
      if (globalThis.PQ && PQ.State) {
        if (typeof PQ.State.applyAuthoritativeMetrics === "function") {
          PQ.State.applyAuthoritativeMetrics(metrics);
        } else if (PQ.State.s && typeof PQ.State.s === "object") {
          applyAuthoritativeMetricsToStateObj(PQ.State.s, metrics);
          if (typeof PQ.State.persistNow === "function") PQ.State.persistNow();
        }
      } else {
        const stored = readJson(CORE_KEY);
        if (stored && typeof stored === "object") {
          applyAuthoritativeMetricsToStateObj(stored, metrics);
          writeJson(CORE_KEY, stored);
        }
      }
      if (session && session.user) {
        writeUserLocal(session.user.id, snapshot(), Date.now());
      }
      if (globalThis.PQ && typeof PQ.emit === "function") {
        try { PQ.emit("metrics-synced", metrics); } catch {}
      }
    } finally {
      applyingRemote = false;
    }
    return metrics;
  }

  function restoreState(state, opts) {
    if (!state || typeof state !== "object") return;
    const trustedRemote = !opts || opts.trustedRemote !== false;
    writeJson(CORE_KEY, state);
    if (!globalThis.PQ || !PQ.State || typeof PQ.State.restore !== "function" || typeof PQ.pack !== "function") {
      pendingRestoredState = cloneState(state);
      return;
    }
    applyingRemote = true;
    try {
      PQ.State.restore("PQB." + PQ.pack(state), { trustedRemote });
      pendingRestoredState = null;
    } catch (err) {
      console.warn("PyQuest state restore warning", err);
    } finally {
      applyingRemote = false;
    }
  }

  function resetState(opts) {
    if (!globalThis.PQ || !PQ.State) return;
    const memoryOnly = !!(opts && opts.memoryOnly);
    applyingRemote = true;
    try {
      if (memoryOnly && typeof PQ.State.resetInMemory === "function") {
        PQ.State.resetInMemory();
      } else if (typeof PQ.State.reset === "function") {
        PQ.State.reset();
      }
    } finally {
      applyingRemote = false;
    }
    if (memoryOnly) {
      removeKey(CORE_KEY);
      removeKey(GUEST_STATE_KEY);
    }
  }

  async function fetchCloud(uid) {
    let res = await client
      .from("player_progress")
      .select("state,updated_at,state_version,authoritative_xp,authoritative_level,league_score,explorer_rank,explorer_tier,league_breakdown,legacy_xp_offset")
      .eq("user_id", uid)
      .maybeSingle();

    if (res.error && /column|does not exist/i.test(String(res.error.message || ""))) {
      res = await client
        .from("player_progress")
        .select("state,updated_at")
        .eq("user_id", uid)
        .maybeSingle();
    }

    if (res.error) throw res.error;
    const row = res.data || null;
    if (row && row.state_version != null) {
      lastKnownVersion = Number(row.state_version);
    } else if (!row) {
      lastKnownVersion = null;
    }
    if (row && row.state && typeof row.state === "object") {
      const metrics = extractAuthoritativeMetrics(row);
      if (metrics) {
        row.state = applyAuthoritativeMetricsToStateObj(cloneState(row.state), metrics);
      }
    }
    return row;
  }

  async function pushCloud(state) {
    // Teacher Demo Cloud Isolation & Guest Local Isolation:
    // never write teacher or guest state to player_progress.
    if (!session || !session.user || !client || isTeacher() || !roleReady) return;
    const uid = session.user.id;
    let payload = cloneState(state || snapshot());

    writeUserLocal(uid, payload, Date.now());
    markDirty(uid, true);

    if (isBrowserOffline()) {
      setSyncState("offline-retry", "Offline — local changes saved, will retry", "warn");
      scheduleRetry();
      return;
    }

    if (syncInFlight) {
      pendingSync = true;
      return;
    }

    syncInFlight = true;
    setSyncState("syncing", "Syncing…", "local");

    try {
      let res = await client.rpc("save_player_progress", {
        p_state: payload,
        p_expected_version: lastKnownVersion
      });

      if (res.error) throw res.error;

      let data = res.data || null;
      if (data && data.demo === true) {
        return;
      }

      // Optimistic concurrency conflict resolution (anti multi-tab clobber!):
      // merge monotonic maps + preserve active local editor drafts and retry ONCE cleanly.
      if (data && data.ok === false && data.code === "VERSION_CONFLICT") {
        setSyncState("conflict-retry", "Syncing changes from another tab…", "local");
        if (data.state_version != null) {
          lastKnownVersion = Number(data.state_version);
        }
        const serverState = data.server_state && typeof data.server_state === "object" ? data.server_state : {};
        payload = mergeConflictState(serverState, payload);

        res = await client.rpc("save_player_progress", {
          p_state: payload,
          p_expected_version: lastKnownVersion
        });
        if (res.error) throw res.error;
        data = res.data || null;

        if (!data || data.ok === false) {
          throw Object.assign(
            new Error((data && data.error) || "Progress version conflict after retry."),
            { code: (data && data.code) || "VERSION_CONFLICT" }
          );
        }

        // Apply merged monotonic maps (including other tab's completions + our drafts) locally
        const mergedMetrics = extractAuthoritativeMetrics(data);
        if (mergedMetrics) {
          applyAuthoritativeMetricsToStateObj(payload, mergedMetrics);
        }
        restoreState(payload, { trustedRemote: true });
      } else if (!data || data.ok === false) {
        if (data && data.code === "CLASS_REQUIRED") {
          handleMidSessionClassRequired();
        }
        throw Object.assign(
          new Error((data && data.error) || "Could not save progress."),
          { code: (data && data.code) || "SAVE_FAILED" }
        );
      }

      if (data.state_version != null) {
        lastKnownVersion = Number(data.state_version);
      }

      const syncedMetrics = syncServerMetricsIntoState(data);
      if (syncedMetrics) {
        applyAuthoritativeMetricsToStateObj(payload, syncedMetrics);
      }

      const now = Date.now();
      writeUserLocal(uid, payload, now);
      markDirty(uid, false);
      clearTimeout(retryTimer);
      retryBackoffMs = 8000;
      try { localStorage.setItem(ACTIVE_USER_KEY, uid); } catch {}

      const needsClass = !!(classReady && classStatus && classStatus.enrollment_required && !isEnrolled());
      setSyncState(
        "synced",
        needsClass ? "Class code required" : "✓ Synced",
        needsClass ? "warn" : "ok"
      );

      if (readPendingClaims().length > 0) {
        flushPendingClaims().catch(() => {});
      }
    } catch (err) {
      console.error("PyQuest cloud save failed", err);
      writeUserLocal(uid, payload, Date.now());
      markDirty(uid, true);
      setSyncState("offline-retry", "Offline — local changes saved, will retry", "warn");
      scheduleRetry();
    } finally {
      syncInFlight = false;
      if (pendingSync) {
        pendingSync = false;
        scheduleSync(250);
      }
    }
  }

  function scheduleSync(delay) {
    if (!session || !session.user || applyingRemote || isTeacher() || !roleReady) return;
    const uid = session.user.id;
    const state = snapshot();
    writeUserLocal(uid, state, Date.now());
    markDirty(uid, true);

    clearTimeout(syncTimer);
    if (isBrowserOffline()) {
      setSyncState("offline-retry", "Offline — local changes saved, will retry", "warn");
      scheduleRetry();
      return;
    }
    syncTimer = setTimeout(() => pushCloud(snapshot()), delay == null ? 1200 : delay);
    setStatus("Saved locally · syncing soon", "local");
  }

  // -------------------------------------------------------------------------
  // App Attachment (called by index.html right after dynamic PQBootApp())
  // -------------------------------------------------------------------------

  function attachApp() {
    if (globalThis.PQ && PQ.State && PQ.on && !appAttached) {
      appAttached = true;

      if (pendingRestoredState && !isTeacher()) {
        restoreState(pendingRestoredState);
      } else if (accessState === "guest") {
        const savedGuest = readGuestProgress();
        const cur = snapshot();
        if (savedGuest && (meaningful(savedGuest) || hasHelpPrefs(savedGuest)) && !meaningful(cur)) {
          restoreState(savedGuest);
        } else if (meaningful(cur) || hasHelpPrefs(cur)) {
          persistGuestProgress(cur);
        }
      }

      PQ.on("change", () => {
        if (applyingRemote || isTeacher()) return;
        if (session && session.user && roleReady) {
          scheduleSync();
        } else if (accessState === "guest") {
          persistGuestProgress(snapshot());
        }
      });
    }

    renderUi();

    if (globalThis.PQ && typeof PQ.emit === "function") {
      try {
        PQ.emit("auth-role", { role, ready: roleReady, isTeacher: isTeacher() });
        PQ.emit("auth-class", {
          ready: classReady,
          enrolled: isEnrolled(),
          enrollmentRequired: !!(classReady && !isTeacher() && classStatus && classStatus.enrollment_required === true),
          isTeacher: isTeacher(),
          status: getClassStatus()
        });
        PQ.emit("auth-access", buildAccessPayload());
      } catch {}
    }
  }

  // -------------------------------------------------------------------------
  // Serialized, Race-Free Auth & Guest Boot Reconciliation
  // -------------------------------------------------------------------------

  async function bootWithoutSession(gen) {
    if (gen !== reconcileGen) return;

    session = null;
    reconciledUid = null;
    activeReconcileUid = null;
    lastKnownVersion = null;
    inFlightClaims.clear();
    activeAttempts.clear();
    inFlightAttempts.clear();
    syncStatus = "idle";
    clearTimeout(syncTimer);
    clearTimeout(retryTimer);
    publishRole("student", false);
    publishClassStatus(null, false);

    const stored = readStoredGuestGrant();
    if (!stored || !stored.token) {
      activeGuestToken = null;
      guestGrantMeta = null;
      setStatus("Class code required", "local");
      setAccessState("no_access", true);
      return;
    }

    try {
      const res = await verifyGuestGrant(stored.token);
      if (gen !== reconcileGen) return;
      if (res && res.ok && res.valid === true) {
        const savedGuest = readGuestProgress();
        if (savedGuest && (meaningful(savedGuest) || hasHelpPrefs(savedGuest))) {
          writeJson(CORE_KEY, savedGuest);
          if (globalThis.PQ && PQ.State) {
            restoreState(savedGuest);
          }
        }
        setStatus("Progress saved on this device", "local");
        setAccessState("guest", true);
      } else {
        activeGuestToken = null;
        guestGrantMeta = null;
        setStatus("Guest class pass expired", "warn");
        setAccessState("expired", true);
      }
    } catch (err) {
      if (gen !== reconcileGen) return;
      console.warn("PyQuest guest grant verification failed", err);
      activeGuestToken = null;
      guestGrantMeta = null;
      setStatus("Could not verify guest class pass", "warn");
      setAccessState("expired", true);
    }
  }

  async function doReconcile(gen, nextSession) {
    if (gen !== reconcileGen) return;

    session = nextSession || null;

    if (!session || !session.user) {
      await bootWithoutSession(gen);
      return;
    }

    const uid = session.user.id;
    const user = session.user;
    activeReconcileUid = uid;
    lastKnownVersion = null;

    publishRole("student", false);
    publishClassStatus(null, false);
    setStatus("Checking account role…", "local");

    const oauthRet = readOAuthReturn();
    if (oauthRet && oauthRet.hash) {
      pendingReturnHash = oauthRet.hash;
    }

    const storedGrant = readStoredGuestGrant();
    const guestTokenCandidate =
      activeGuestToken ||
      (oauthRet && oauthRet.guestToken) ||
      (storedGrant && storedGrant.token) ||
      null;

    const resolvedRole = await fetchRole(uid);
    if (gen !== reconcileGen) return;

    publishRole(resolvedRole, true);
    reconciledUid = uid;
    activeReconcileUid = null;

    // Teacher accounts bypass class codes & never sync to player_progress.
    if (resolvedRole === "teacher") {
      clearTimeout(syncTimer);
      clearTimeout(retryTimer);
      pendingSync = false;
      activeGuestToken = null;
      guestGrantMeta = null;
      const classRes = await fetchClassStatus("teacher");
      if (gen !== reconcileGen) return;
      publishClassStatus(classRes.data, classRes.ok);
      setStatus("✓ Teacher mode · demo-safe", "ok");
      setAccessState("teacher", true);
      return;
    }

    // Student account: check class status & auto-claim any valid guest pass!
    let classRes = await fetchClassStatus("student");
    if (gen !== reconcileGen) return;

    const alreadyEnrolled = !!(classRes && classRes.ok && classRes.data && classRes.data.enrolled === true);
    if (!alreadyEnrolled && guestTokenCandidate) {
      try {
        const claimRes = await client.rpc("claim_guest_grant", { p_guest_token: guestTokenCandidate });
        if (gen !== reconcileGen) return;
        if (claimRes && !claimRes.error && claimRes.data && claimRes.data.ok && claimRes.data.enrolled) {
          removeKey(GUEST_GRANT_KEY);
          activeGuestToken = null;
          guestGrantMeta = null;
          classRes = await fetchClassStatus("student");
          if (gen !== reconcileGen) return;
        }
      } catch (err) {
        console.warn("PyQuest guest grant claim warning", err);
      }
    } else if (alreadyEnrolled && guestTokenCandidate) {
      // Already an enrolled CP1 member; clear superseded guest token cleanly
      removeKey(GUEST_GRANT_KEY);
      activeGuestToken = null;
      guestGrantMeta = null;
    }

    publishClassStatus(classRes.data, classRes.ok);

    // Reconcile cloud progress + any local guest progress with zero-duplication server claim sync
    setStatus("Checking cloud save…", "local");

    let cloudRow = null;
    try {
      cloudRow = await fetchCloud(uid);
    } catch (err) {
      if (gen !== reconcileGen) return;
      console.error("PyQuest cloud load failed", err);
      const local = readUserLocal(uid);
      if (local && local.state) {
        restoreState(local.state);
      }
      setSyncState("offline-retry", "Offline — local changes saved, will retry", "warn");
      scheduleRetry();
      setAccessState(isEnrolled() ? "student" : "signed_in_no_class", true);
      return;
    }

    if (gen !== reconcileGen) return;

    const specific = readUserLocal(uid);
    const hasDirtyLocal = isDirty(uid);
    const activeUser = (() => {
      try { return localStorage.getItem(ACTIVE_USER_KEY); } catch { return null; }
    })();

    let cloudBase = null;
    let shouldUpload = false;

    if (hasDirtyLocal && specific && specific.state) {
      // Merge dirty local non-XP changes with authoritative cloud state so server XP/League stay intact
      cloudBase = cloudRow && cloudRow.state
        ? mergeConflictState(cloudRow.state, specific.state)
        : specific.state;
      shouldUpload = true;
    } else if (cloudRow && cloudRow.state) {
      const cloudTs = Date.parse(cloudRow.updated_at || "") || 0;
      if (specific && specific.state && specific.timestamp > cloudTs + 1500) {
        cloudBase = mergeConflictState(cloudRow.state, specific.state);
        shouldUpload = true;
      } else {
        cloudBase = cloudRow.state;
      }
    } else if (specific && specific.state) {
      cloudBase = specific.state;
      shouldUpload = true;
    } else if (activeUser === uid) {
      const curSnap = snapshot();
      if (meaningful(curSnap)) {
        cloudBase = curSnap;
        shouldUpload = true;
      }
    }

    // Check for Guest progress, guest reward claims, or help/onboarding preferences to upgrade into this Google account
    let guestProgress = readGuestProgress();
    if (!meaningful(guestProgress) && !hasHelpPrefs(guestProgress) && guestTokenCandidate) {
      const browserSnap = snapshot();
      if (!activeUser && (meaningful(browserSnap) || hasHelpPrefs(browserSnap))) {
        guestProgress = browserSnap;
      }
    }

    const storedGuestClaims = getGuestClaims();
    const legacyGuestClaims = guestProgress ? extractLegacyGuestClaims(guestProgress, storedGuestClaims) : [];
    const guestClaimsToSync = [...storedGuestClaims, ...legacyGuestClaims];

    let chosen = null;
    const hasGuestToMerge = !!(
      (guestProgress && (meaningful(guestProgress) || hasHelpPrefs(guestProgress))) ||
      guestClaimsToSync.length > 0
    );

    if (hasGuestToMerge) {
      chosen = mergeGuestIntoCloud(cloudBase || {}, guestProgress || {});
      shouldUpload = true;

      // Merge deck recent history cleanly without duplicates
      const curRecent = readJson(RECENT_KEY);
      if (curRecent && typeof curRecent === "object") {
        const mergedRecent = mergeRecentStores(
          (cloudBase && cloudBase.recentHistory) || {},
          curRecent
        );
        writeJson(RECENT_KEY, mergedRecent);
        chosen.recentHistory = mergedRecent;
      }

      // Sync guest reward claims idempotently on Postgres (ZERO client XP addition!)
      if (guestClaimsToSync.length > 0 && isEnrolled()) {
        try {
          const syncRes = await syncGuestRewardClaims(guestClaimsToSync, guestTokenCandidate);
          if (gen !== reconcileGen) return;
          if (syncRes && syncRes.ok) {
            const metrics = extractAuthoritativeMetrics(syncRes);
            if (metrics) {
              applyAuthoritativeMetricsToStateObj(chosen, metrics);
            }
            clearGuestClaims();
          } else {
            for (const c of guestClaimsToSync) enqueuePendingClaim(c);
            clearGuestClaims();
          }
        } catch (err) {
          console.warn("PyQuest guest reward claims sync deferred:", err);
          for (const c of guestClaimsToSync) enqueuePendingClaim(c);
          clearGuestClaims();
        }
      } else if (guestClaimsToSync.length > 0) {
        // Student signed in but not yet enrolled -> queue claims so they sync right after class join
        for (const c of guestClaimsToSync) enqueuePendingClaim(c);
        clearGuestClaims();
      } else {
        clearGuestClaims();
      }

      // Remove consumed guest state & grant so repeat sign-ins NEVER re-merge
      removeKey(GUEST_STATE_KEY);
      removeKey(GUEST_GRANT_KEY);
      activeGuestToken = null;
      guestGrantMeta = null;
    } else if (cloudBase) {
      chosen = cloneState(cloudBase);
      if (chosen.recentHistory && typeof chosen.recentHistory === "object") {
        const mergedRecent = mergeRecentStores(chosen.recentHistory, readJson(RECENT_KEY) || {});
        writeJson(RECENT_KEY, mergedRecent);
      }
    } else {
      resetState();
      chosen = snapshot();
      shouldUpload = true;
    }

    if (gen !== reconcileGen) return;

    chosen = cloneState(chosen);
    if (!chosen.name) chosen.name = googleName(user);

    restoreState(chosen, { trustedRemote: true });
    writeUserLocal(uid, chosen, cloudRow && cloudRow.updated_at ? Date.parse(cloudRow.updated_at) : Date.now());
    try { localStorage.setItem(ACTIVE_USER_KEY, uid); } catch {}

    const nextState = isEnrolled() ? "student" : "signed_in_no_class";

    if (nextState === "student" && readPendingClaims().length > 0) {
      await flushPendingClaims().catch(() => {});
      if (gen !== reconcileGen) return;
      chosen = snapshot();
    }

    if (shouldUpload) {
      await pushCloud(chosen);
    } else if (nextState === "signed_in_no_class") {
      setStatus("Class code required", "warn");
    } else {
      setSyncState("synced", "✓ Synced", "ok");
    }

    if (gen !== reconcileGen) return;
    setAccessState(nextState, true);
  }

  function enqueueReconcile(nextSession, force = false) {
    const nextUid = nextSession && nextSession.user ? nextSession.user.id : null;

    if (!force && nextUid) {
      if (activeReconcileUid === nextUid || (reconciledUid === nextUid && roleReady)) {
        session = nextSession;
        renderUi();
        return reconcileQueue;
      }
    }
    if (!force && !nextUid && !session && !activeReconcileUid && reconciledUid === null && accessState !== "loading") {
      return reconcileQueue;
    }

    const gen = ++reconcileGen;
    reconcileQueue = reconcileQueue
      .then(() => doReconcile(gen, nextSession))
      .catch((err) => console.error("PyQuest auth reconcile failed", err));
    return reconcileQueue;
  }

  async function signIn(opts) {
    if (!client) return;
    try {
      const currentHash = (opts && typeof opts.returnHash === "string")
        ? opts.returnHash
        : (location.hash || "");

      if (!isTeacher()) {
        const snap = snapshot();
        if (meaningful(snap) || hasHelpPrefs(snap)) {
          writeJson(CORE_KEY, snap);
          if (accessState === "guest" || readStoredGuestGrant()) {
            persistGuestProgress(snap);
          }
        }
      }

      const stored = readStoredGuestGrant();
      const guestToken = activeGuestToken || (stored && stored.token) || null;
      writeSessionJson(OAUTH_RETURN_KEY, {
        hash: currentHash,
        guestToken,
        ts: Date.now()
      });

      setStatus("Opening Google sign-in…", "local");

      const res = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: REDIRECT_URL
        }
      });
      if (res.error) throw res.error;
    } catch (err) {
      console.error("PyQuest Google sign-in failed", err);
      setStatus("Google sign-in failed", "error");
    }
  }

  async function signOut() {
    const uid = session && session.user ? session.user.id : reconciledUid;
    const wasTeacher = isTeacher();

    clearTimeout(syncTimer);
    clearTimeout(retryTimer);
    pendingSync = false;

    if (client && session && session.user && !wasTeacher && roleReady && !isBrowserOffline()) {
      if (readPendingClaims().length > 0) {
        await flushPendingClaims().catch(() => {});
      }
      const cur = snapshot();
      if (meaningful(cur) || isDirty(uid)) {
        writeUserLocal(uid, cur, Date.now());
        await pushCloud(cur);
      }
    }

    // Invalidate any in-flight reconcile before signing out.
    reconcileGen++;
    activeReconcileUid = null;
    reconciledUid = null;
    lastKnownVersion = null;
    inFlightClaims.clear();
    activeAttempts.clear();
    inFlightAttempts.clear();
    syncStatus = "idle";

    if (client && session && session.user) {
      try {
        const res = await client.auth.signOut({ scope: "local" });
        if (res.error) throw res.error;
      } catch (err) {
        console.error("PyQuest sign-out warning", err);
      }
    }

    // Shared-computer hygiene: reset in-memory state (cancelling any pending saveTimer)
    // and scrub ALL personal cloud, guest, and pending-claim keys so ZERO student data remains.
    session = null;
    activeGuestToken = null;
    guestGrantMeta = null;
    pendingReturnHash = "";
    pendingRestoredState = null;

    resetState({ memoryOnly: true });
    scrubAllPersonalAndGuestStorage(uid);
    publishRole("student", false);
    publishClassStatus(null, false);
    setStatus("Signed out", "local");
    setAccessState("no_access", true);
    scrubAllPersonalAndGuestStorage(uid);
  }

  // -------------------------------------------------------------------------
  // Public Frozen API (`window.PQCloud`)
  // -------------------------------------------------------------------------

  function exposeApi() {
    const api = {
      // Access state machine & lifecycle
      getAccessState,
      hasAppAccess,
      isGuest,
      isSignedIn,
      isEnrolled,
      isClassReady,
      isTeacher,
      getRole,
      isRoleReady,
      getClassStatus,
      getGuestGrant,
      getSession: () => session,
      getSyncStatus,
      getLastKnownVersion: () => lastKnownVersion,
      onAccessChange,
      consumeReturnHash,
      attachApp,
      mountUi: attachApp,
      // Auth & Class-Code flows
      enterClassWithCode,
      verifyGuestGrant,
      claimGuestGrant,
      joinClassWithCode,
      refreshClassStatus,
      signIn,
      signOut,
      syncNow: () => pushCloud(snapshot()),
      mergeGuestIntoCloud,
      // Server-Issued Challenge Attempts, Authoritative Reward Claims & Queues
      startChallengeAttempt,
      claimActivityReward,
      syncGuestRewardClaims,
      getGuestClaims,
      recordGuestClaim,
      clearGuestClaims,
      getPendingClaims: readPendingClaims,
      flushPendingClaims,
      // Protected grading & harness RPC wrappers (Guest + Student + Teacher)
      getActivityTestHarness,
      gradeCodeSubmission,
      gradeQuizAnswer,
      gradeBugLine,
      gradeBugbotInput,
      gradeDecomposition,
      getClassLeaderboard,
      // Teacher-only class management, answer vault & dashboard wrappers
      teacherGetClassOverview,
      teacherGetLeagueAnalytics,
      teacherRecomputeClassLeague,
      teacherRotateClassCode,
      teacherSetEnrollmentOpen,
      teacherDeactivateClassCodes,
      teacherRevokeGuestGrants,
      getTeacherAnswerKey,
      getAnswerKey: getTeacherAnswerKey,
      getTeacherGraderCase,
      getVaultStatus,
      getClassProgress,
      upsertAnswerKeys,
      upsertGraderCases
    };

    Object.defineProperties(api, {
      role: {
        get: getRole,
        enumerable: true,
        configurable: false
      },
      roleReady: {
        get: isRoleReady,
        enumerable: true,
        configurable: false
      },
      enrolled: {
        get: isEnrolled,
        enumerable: true,
        configurable: false
      },
      classReady: {
        get: isClassReady,
        enumerable: true,
        configurable: false
      },
      accessState: {
        get: getAccessState,
        enumerable: true,
        configurable: false
      },
      hasAccess: {
        get: hasAppAccess,
        enumerable: true,
        configurable: false
      },
      guest: {
        get: isGuest,
        enumerable: true,
        configurable: false
      },
      syncStatus: {
        get: getSyncStatus,
        enumerable: true,
        configurable: false
      }
    });

    Object.freeze(api);

    try {
      Object.defineProperty(globalThis, "PQCloud", {
        value: api,
        writable: false,
        configurable: false,
        enumerable: true
      });
    } catch {
      globalThis.PQCloud = api;
    }
  }

  async function init() {
    if (!globalThis.supabase || !globalThis.supabase.createClient) {
      exposeApi();
      setStatus("Cloud library could not load", "error");
      setAccessState("no_access", true);
      return;
    }

    client = globalThis.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: "pkce"
        }
      }
    );

    exposeApi();

    // If PQ already exists (e.g. legacy order or unit test), attach immediately
    if (globalThis.PQ && PQ.State && PQ.on) {
      attachApp();
    }

    window.addEventListener("online", () => {
      clearTimeout(retryTimer);
      retryBackoffMs = 8000;
      if (session && session.user) {
        if (!classReady) {
          refreshClassStatus().catch(() => {});
        }
        if (!isTeacher() && roleReady) {
          if (readPendingClaims().length > 0) {
            flushPendingClaims().catch(() => {});
          }
          scheduleSync(150);
        } else if (isTeacher()) {
          setStatus("✓ Teacher mode · demo-safe", "ok");
        }
      } else if (accessState === "guest") {
        setStatus("Progress saved on this device", "local");
      }
    });

    window.addEventListener("offline", () => {
      if (session && session.user && !isTeacher()) {
        setSyncState("offline-retry", "Offline — local changes saved, will retry", "warn");
      } else if (isTeacher()) {
        setStatus("Offline — Supabase unreachable", "warn");
      } else if (accessState === "guest") {
        setStatus("Offline — guest progress saved on this device", "warn");
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "hidden" || isTeacher()) return;
      if (session && session.user && roleReady) {
        writeUserLocal(session.user.id, snapshot(), Date.now());
        markDirty(session.user.id, true);
        if (!isBrowserOffline()) scheduleSync(0);
      } else if (accessState === "guest") {
        persistGuestProgress(snapshot());
      }
    });

    client.auth.onAuthStateChange((event, nextSession) => {
      setTimeout(() => {
        if (event === "SIGNED_OUT") {
          const prevUid = session && session.user ? session.user.id : reconciledUid;
          reconcileGen++;
          activeReconcileUid = null;
          reconciledUid = null;
          lastKnownVersion = null;
          inFlightClaims.clear();
          activeAttempts.clear();
          inFlightAttempts.clear();
          syncStatus = "idle";
          clearTimeout(syncTimer);
          clearTimeout(retryTimer);
          pendingSync = false;
          session = null;
          activeGuestToken = null;
          guestGrantMeta = null;
          pendingReturnHash = "";
          pendingRestoredState = null;
          resetState({ memoryOnly: true });
          scrubAllPersonalAndGuestStorage(prevUid);
          publishRole("student", false);
          publishClassStatus(null, false);
          setStatus("Signed out", "local");
          setAccessState("no_access", true);
          scrubAllPersonalAndGuestStorage(prevUid);
          return;
        }
        if (event === "TOKEN_REFRESHED" && nextSession && nextSession.user) {
          if (session && session.user && session.user.id === nextSession.user.id && roleReady) {
            session = nextSession;
            return;
          }
        }
        if (nextSession && nextSession.user) {
          enqueueReconcile(nextSession, event === "USER_UPDATED");
        }
      }, 0);
    });

    try {
      const res = await client.auth.getSession();
      if (res.error) throw res.error;
      await enqueueReconcile(res.data.session, true);
    } catch (err) {
      console.error("PyQuest auth initialization failed", err);
      await enqueueReconcile(null, true);
    }
  }

  init();
})();
