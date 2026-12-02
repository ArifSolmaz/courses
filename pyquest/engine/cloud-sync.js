(() => {
  "use strict";

  // -------------------------------------------------------------------------
  // PyQuest Arena — Multi-Course Cloud Sync, Access Gate & Auth Client
  // Reads configuration exclusively from window.PQ_PLATFORM_CONFIG.
  // Contains zero hardcoded Supabase project URLs, keys, answers, or secrets.
  // -------------------------------------------------------------------------

  const PLATFORM_PREFIX = "pyquest-platform-";
  const GUEST_GRANT_KEY = "pyquest-platform-guest-grant-v1";
  const CLIENT_ID_KEY = "pyquest-platform-client-id-v1";
  const OAUTH_RETURN_KEY = "pyquest-platform-oauth-return-v1";
  const ACTIVE_USER_KEY = "pyquest-platform-active-user-v1";
  const USER_STATE_PREFIX = "pyquest-platform-cloud-state-v1:";
  const USER_TS_PREFIX = "pyquest-platform-cloud-ts-v1:";
  const USER_DIRTY_PREFIX = "pyquest-platform-cloud-dirty-v1:";
  const REDIRECT_URL = location.origin + location.pathname;
  const MAX_RECENT_ITEMS = 40;
  const MAX_STORED_CLAIMS = 500;
  const MAX_SYNC_CLAIMS_BATCH = 150;
  const OAUTH_RETURN_TTL_MS = 30 * 60 * 1000;
  const DEFAULT_COURSE_LIST = Object.freeze(["cp1", "cp2", "dsa"]);

  // Private closure state — never writable from console/globals.
  let client = null;
  let backendConfigured = false;
  let platformName = "PyQuest Arena";
  let session = null;
  let role = "student";
  let roleReady = false;
  let classStatus = null;
  let classReady = false;
  let accessState = "loading"; // 'loading' | 'no_access' | 'expired' | 'signed_in_no_class' | 'guest' | 'student' | 'teacher'
  let activeGuestToken = null;
  let guestGrantMeta = null; // { classId, courseId, courseKey, displayName, academicYear, expiresAt, roster, studentId, studentNo, fullName, hasGoogle, hasPin, enrolledCourses, reviewCourses }
  let activeCourseId = null;
  let pendingReturnHash = "";
  let pendingRestoredState = null;
  let pendingGoogleLink = null; // { studentNo, courseId } set after PIN -> Google OAuth return
  let suppressSignOutScrub = false;
  let appAttached = false;
  let applyingRemote = false;
  let syncTimer = null;
  let rosterSyncTimer = null;
  let rosterSyncInFlight = false;
  let rosterPendingSync = false;
  let rosterDirtyCourseId = null;
  let retryTimer = null;
  let retryBackoffMs = 8000;
  let syncInFlight = false;
  let pendingSync = false;
  let lastKnownVersion = null;
  const lastKnownVersionByCourse = new Map();
  let syncStatus = "idle"; // 'idle' | 'syncing' | 'synced' | 'offline-retry' | 'conflict-retry' | 'error'
  const inFlightClaims = new Map();
  const activeAttempts = new Map();
  const inFlightAttempts = new Map();
  const pacingCacheByCourse = new Map();
  const pacingInFlightByCourse = new Map();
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
  // Config & Course Normalization Helpers
  // -------------------------------------------------------------------------

  function readPlatformConfig() {
    const cfg =
      globalThis.PQ_PLATFORM_CONFIG && typeof globalThis.PQ_PLATFORM_CONFIG === "object"
        ? globalThis.PQ_PLATFORM_CONFIG
        : {};
    const url = typeof cfg.supabaseUrl === "string" ? cfg.supabaseUrl.trim() : "";
    const key = typeof cfg.supabasePublishableKey === "string" ? cfg.supabasePublishableKey.trim() : "";
    const name =
      typeof cfg.platformName === "string" && cfg.platformName.trim()
        ? cfg.platformName.trim()
        : "PyQuest Arena";
    return { supabaseUrl: url, supabasePublishableKey: key, platformName: name };
  }

  function normalizeCourseId(raw) {
    if (!raw) return null;
    if (globalThis.PQCourseRegistry && typeof PQCourseRegistry.resolveId === "function") {
      const resolved = PQCourseRegistry.resolveId(raw);
      if (resolved) return resolved;
    }
    const clean = String(raw).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    return clean || null;
  }

  function courseKeyOf(courseId) {
    const cid = normalizeCourseId(courseId);
    if (!cid) return null;
    if (globalThis.PQCourseRegistry && typeof PQCourseRegistry.get === "function") {
      const entry = PQCourseRegistry.get(cid);
      if (entry && entry.course_key) return entry.course_key;
    }
    return cid.toUpperCase();
  }

  function resolveEffectiveCourseId(courseIdOverride) {
    const explicit = normalizeCourseId(courseIdOverride);
    if (explicit) return explicit;
    if (activeCourseId) return activeCourseId;
    const bootEntry =
      globalThis.__PQ_BOOT__ && typeof globalThis.__PQ_BOOT__ === "object"
        ? normalizeCourseId(globalThis.__PQ_BOOT__.entryCourse)
        : null;
    if (bootEntry) return bootEntry;
    const enrolled = getEnrolledCourses();
    if (enrolled.length && enrolled[0].course_id) return enrolled[0].course_id;
    return "cp1";
  }

  function courseScopedKey(kind, courseIdOverride) {
    const cid = resolveEffectiveCourseId(courseIdOverride);
    if (globalThis.PQPlatform && typeof PQPlatform.storageKey === "function") {
      return PQPlatform.storageKey(kind, cid);
    }
    const cleanKind = String(kind || "state").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "") || "state";
    return PLATFORM_PREFIX + cleanKind + "-v1:" + cid;
  }

  function coreKey(cid) {
    return courseScopedKey("state", cid);
  }

  function guestStateKey(cid) {
    return courseScopedKey("guest", cid);
  }

  function guestClaimsKey(cid) {
    return courseScopedKey("guest-claims", cid);
  }

  function pendingClaimsKey(cid) {
    return courseScopedKey("pending-claims", cid);
  }

  function recentKey(cid) {
    return courseScopedKey("recent", cid);
  }

  function userStateKey(uid, cid) {
    return USER_STATE_PREFIX + uid + ":" + resolveEffectiveCourseId(cid);
  }

  function userTsKey(uid, cid) {
    return USER_TS_PREFIX + uid + ":" + resolveEffectiveCourseId(cid);
  }

  function userDirtyKey(uid, cid) {
    return USER_DIRTY_PREFIX + uid + ":" + resolveEffectiveCourseId(cid);
  }

  function getVersionForCourse(cid) {
    const norm = resolveEffectiveCourseId(cid);
    return lastKnownVersionByCourse.has(norm) ? lastKnownVersionByCourse.get(norm) : null;
  }

  function setVersionForCourse(cid, ver) {
    const norm = resolveEffectiveCourseId(cid);
    const val = ver == null ? null : Number(ver);
    if (val == null || Number.isNaN(val)) {
      lastKnownVersionByCourse.delete(norm);
    } else {
      lastKnownVersionByCourse.set(norm, val);
    }
    if (norm === resolveEffectiveCourseId(null)) {
      lastKnownVersion = val == null || Number.isNaN(val) ? null : val;
    }
  }

  function getKnownCourseIds() {
    const seen = new Set(DEFAULT_COURSE_LIST);
    if (globalThis.PQCourseRegistry && typeof PQCourseRegistry.list === "function") {
      try {
        for (const c of PQCourseRegistry.list()) {
          const id = normalizeCourseId(c && (c.course_id || c.course_key));
          if (id) seen.add(id);
        }
      } catch {}
    }
    for (const c of getEnrolledCourses()) {
      if (c && c.course_id) seen.add(c.course_id);
    }
    for (const c of getReviewCourses()) {
      if (c && c.course_id) seen.add(c.course_id);
    }
    if (activeCourseId) seen.add(activeCourseId);
    return [...seen];
  }

  function getActiveClassId(courseIdOverride) {
    const cid = resolveEffectiveCourseId(courseIdOverride);
    if (!cid) return null;
    const enrolled = getEnrolledCourses();
    const match = enrolled.find((c) => c && c.course_id === cid && c.class_id);
    if (match && match.class_id) return String(match.class_id);
    if (accessState === "guest" && guestGrantMeta && guestGrantMeta.classId) {
      const gCid = normalizeCourseId(guestGrantMeta.courseId || guestGrantMeta.courseKey);
      if (gCid === cid) return String(guestGrantMeta.classId);
    }
    return null;
  }

  function getActiveCourseId() {
    return activeCourseId;
  }

  function setActiveCourseId(nextId) {
    const norm = normalizeCourseId(nextId);
    const prev = activeCourseId;
    if (prev && norm && prev !== norm) {
      // Flush pending local state cleanly before switching course context
      if (!isTeacher()) {
        if (isRosterStudent() && rosterSyncTimer) {
          clearTimeout(rosterSyncTimer);
          rosterSyncTimer = null;
          pushRosterProgress(snapshot(prev), prev).catch(() => {});
        } else if (session && session.user && roleReady && syncTimer) {
          clearTimeout(syncTimer);
          syncTimer = null;
          const prevSnap = snapshot(prev);
          writeUserLocal(session.user.id, prevSnap, Date.now(), prev);
          markDirty(session.user.id, true, prev);
          if (!isBrowserOffline()) {
            pushCloud(prevSnap, prev).catch(() => {});
          }
        } else if (accessState === "guest" && !isRosterStudent()) {
          persistGuestProgress(snapshot(prev), prev);
        }
      }
      inFlightClaims.clear();
      activeAttempts.clear();
      inFlightAttempts.clear();
    }
    activeCourseId = norm;
    lastKnownVersion = norm ? getVersionForCourse(norm) : null;
    renderUi();
    if (globalThis.PQ && typeof PQ.emit === "function") {
      try { PQ.emit("cloud-course-change", { courseId: activeCourseId }); } catch {}
    }
    return activeCourseId;
  }

  // -------------------------------------------------------------------------
  // Pure Helpers & Storage Hygiene
  // -------------------------------------------------------------------------

  function cloneState(state) {
    return JSON.parse(JSON.stringify(state == null ? {} : state));
  }

  function snapshot(courseIdOverride) {
    const cid = resolveEffectiveCourseId(courseIdOverride);
    const isCurrentCourse = !courseIdOverride || cid === resolveEffectiveCourseId(null);
    if (isCurrentCourse && globalThis.PQ && PQ.State && PQ.State.s) {
      return cloneState(PQ.State.s);
    }
    const stored = readJson(coreKey(cid));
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

  function markDirty(uid, dirty, cid) {
    if (!uid || isTeacher()) return;
    try {
      if (dirty) localStorage.setItem(userDirtyKey(uid, cid), "1");
      else localStorage.removeItem(userDirtyKey(uid, cid));
    } catch {}
  }

  function isDirty(uid, cid) {
    if (!uid) return false;
    try {
      return localStorage.getItem(userDirtyKey(uid, cid)) === "1";
    } catch {
      return false;
    }
  }

  function scrubCourseLocalState(courseIds) {
    const ids = Array.isArray(courseIds) && courseIds.length ? courseIds : getKnownCourseIds();
    for (const cid of ids) {
      removeKey(coreKey(cid));
      removeKey(guestStateKey(cid));
      removeKey(guestClaimsKey(cid));
      removeKey(pendingClaimsKey(cid));
      removeKey(recentKey(cid));
    }
    removeSessionKey("pq_review_return_ctx_v1");
    try {
      if (globalThis.PQReviewBridge && typeof PQReviewBridge.clearReturnContext === "function") {
        PQReviewBridge.clearReturnContext();
      }
    } catch {}
  }

  function scrubAllPersonalAndGuestStorage(uid) {
    try {
      const toRemove = [
        ACTIVE_USER_KEY,
        GUEST_GRANT_KEY
      ];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || k === CLIENT_ID_KEY) continue;
        if (
          k.startsWith(PLATFORM_PREFIX) ||
          k.startsWith(USER_STATE_PREFIX) ||
          k.startsWith(USER_TS_PREFIX) ||
          k.startsWith(USER_DIRTY_PREFIX)
        ) {
          toRemove.push(k);
        }
      }
      if (uid) {
        for (const cid of getKnownCourseIds()) {
          toRemove.push(userStateKey(uid, cid), userTsKey(uid, cid), userDirtyKey(uid, cid));
        }
      }
      for (const k of toRemove) {
        try { localStorage.removeItem(k); } catch {}
      }
    } catch {}
    removeSessionKey(OAUTH_RETURN_KEY);
    removeSessionKey("pq_review_return_ctx_v1");
    try {
      if (globalThis.PQReviewBridge && typeof PQReviewBridge.clearReturnContext === "function") {
        PQReviewBridge.clearReturnContext();
      }
    } catch {}
  }

  // -------------------------------------------------------------------------
  // Enrolled & Review Course Lists
  // -------------------------------------------------------------------------

  function normalizeReviewList(rawList) {
    if (!Array.isArray(rawList)) return [];
    const out = [];
    const seen = new Set();
    for (const item of rawList) {
      const cid = normalizeCourseId(typeof item === "string" ? item : (item && (item.course_id || item.course_key)));
      if (!cid || seen.has(cid)) continue;
      seen.add(cid);
      out.push(cid);
    }
    return out;
  }

  function normalizeCourseEntry(raw, { isReview = false } = {}) {
    if (!raw) return null;
    if (typeof raw === "string") {
      const cid = normalizeCourseId(raw);
      if (!cid) return null;
      return {
        course_id: cid,
        course_key: courseKeyOf(cid),
        class_id: null,
        display_name: null,
        academic_year: null,
        review_courses: [],
        is_review: !!isReview
      };
    }
    if (typeof raw !== "object") return null;
    const cid = normalizeCourseId(raw.course_id || raw.courseId || raw.course_key || raw.courseKey);
    if (!cid) return null;
    return {
      course_id: cid,
      course_key: String(raw.course_key || raw.courseKey || courseKeyOf(cid) || cid.toUpperCase()).toUpperCase(),
      class_id: raw.class_id || raw.classId || raw.id || null,
      display_name: raw.display_name || raw.displayName || null,
      academic_year: raw.academic_year || raw.academicYear || null,
      review_courses: normalizeReviewList(raw.review_courses || raw.reviewCourses),
      is_review: !!isReview
    };
  }

  function getEnrolledCourses() {
    if (isTeacher()) {
      const regList =
        globalThis.PQCourseRegistry && typeof PQCourseRegistry.list === "function"
          ? PQCourseRegistry.list()
          : DEFAULT_COURSE_LIST.map((id) => ({ course_id: id, course_key: id.toUpperCase() }));
      const dbClasses = (classStatus && Array.isArray(classStatus.classes)) ? classStatus.classes : [];
      const byCourse = new Map();
      for (const cls of dbClasses) {
        const norm = normalizeCourseEntry(cls);
        if (norm && !byCourse.has(norm.course_id)) byCourse.set(norm.course_id, norm);
      }
      const out = [];
      const seen = new Set();
      for (const item of regList) {
        const cid = normalizeCourseId(item.course_id || item.course_key);
        if (!cid || seen.has(cid)) continue;
        seen.add(cid);
        const matched = byCourse.get(cid);
        out.push({
          course_id: cid,
          course_key: item.course_key || cid.toUpperCase(),
          class_id: matched ? matched.class_id : null,
          display_name: (matched && matched.display_name) || item.title || item.course_key || cid.toUpperCase(),
          academic_year: matched ? matched.academic_year : null,
          review_courses: matched ? matched.review_courses : [],
          is_review: false
        });
      }
      for (const [cid, cls] of byCourse.entries()) {
        if (!seen.has(cid)) {
          seen.add(cid);
          out.push(cls);
        }
      }
      return out;
    }

    const out = [];
    const seen = new Set();
    const pushUnique = (raw) => {
      const entry = normalizeCourseEntry(raw, { isReview: false });
      if (!entry || seen.has(entry.course_id)) return;
      seen.add(entry.course_id);
      out.push(entry);
    };

    if (accessState === "guest" && guestGrantMeta) {
      if (Array.isArray(guestGrantMeta.enrolledCourses) && guestGrantMeta.enrolledCourses.length) {
        for (const c of guestGrantMeta.enrolledCourses) pushUnique(c);
      } else {
        pushUnique({
          course_id: guestGrantMeta.courseId || guestGrantMeta.courseKey,
          course_key: guestGrantMeta.courseKey,
          class_id: guestGrantMeta.classId,
          display_name: guestGrantMeta.displayName,
          academic_year: guestGrantMeta.academicYear,
          review_courses: guestGrantMeta.reviewCourses
        });
      }
      return out;
    }

    if (
      (accessState === "student" || (session && session.user && classStatus && classStatus.enrolled === true)) &&
      classStatus
    ) {
      const list = Array.isArray(classStatus.enrolled_courses) && classStatus.enrolled_courses.length
        ? classStatus.enrolled_courses
        : Array.isArray(classStatus.classes)
          ? classStatus.classes
          : [];
      for (const c of list) pushUnique(c);
      return out;
    }

    return out;
  }

  function getReviewCourses() {
    if (isTeacher()) return [];
    if (!hasAppAccess() && !(session && session.user && classStatus && classStatus.enrolled === true)) return [];
    const enrolled = getEnrolledCourses();
    const enrolledSet = new Set(enrolled.map((c) => c.course_id));
    const reviewIds = [];
    const seen = new Set();

    const addReviewId = (raw) => {
      const cid = normalizeCourseId(typeof raw === "string" ? raw : (raw && (raw.course_id || raw.course_key)));
      if (!cid || enrolledSet.has(cid) || seen.has(cid)) return;
      seen.add(cid);
      reviewIds.push(cid);
    };

    for (const c of enrolled) {
      if (Array.isArray(c.review_courses)) {
        for (const r of c.review_courses) addReviewId(r);
      }
    }
    if (accessState === "guest" && guestGrantMeta && Array.isArray(guestGrantMeta.reviewCourses)) {
      for (const r of guestGrantMeta.reviewCourses) addReviewId(r);
    }
    if (classStatus && Array.isArray(classStatus.review_courses)) {
      for (const r of classStatus.review_courses) addReviewId(r);
    }

    return reviewIds.map((cid) => ({
      course_id: cid,
      course_key: courseKeyOf(cid) || cid.toUpperCase(),
      class_id: null,
      display_name: null,
      academic_year: null,
      review_courses: [],
      is_review: true,
      label: "Open for review"
    }));
  }

  function hasCourseAccess(courseId) {
    if (!hasAppAccess()) return false;
    const cid = normalizeCourseId(courseId);
    if (!cid) return false;
    if (isTeacher()) return true;
    const enrolled = getEnrolledCourses();
    if (enrolled.some((c) => c.course_id === cid)) return true;
    const review = getReviewCourses();
    return review.some((c) => c.course_id === cid);
  }

  function isReviewOnlyCourse(courseId) {
    if (!hasAppAccess() || isTeacher()) return false;
    const cid = normalizeCourseId(courseId || activeCourseId);
    if (!cid) return false;
    const enrolled = getEnrolledCourses();
    if (enrolled.some((c) => c.course_id === cid)) return false;
    const cachedPacing = pacingCacheByCourse.get(cid);
    if (cachedPacing && cachedPacing.is_review === true) return true;
    const review = getReviewCourses();
    return review.some((c) => c.course_id === cid);
  }

  function getGrantingClassForReview(reviewCourseId) {
    const cid = normalizeCourseId(reviewCourseId || activeCourseId);
    if (!cid || isTeacher()) return null;
    const enrolled = getEnrolledCourses();
    const cachedPacing = pacingCacheByCourse.get(cid);
    const serverGranting = (cachedPacing && Array.isArray(cachedPacing.granting_classes))
      ? cachedPacing.granting_classes
      : [];

    // 1. Prefer the active return-context source class/course if the student jumped from it
    try {
      if (globalThis.PQReviewBridge && typeof PQReviewBridge.getReturnContext === "function") {
        const ret = PQReviewBridge.getReturnContext(cid);
        if (ret) {
          if (ret.fromClassId) {
            const matchSrv = serverGranting.find((g) => g && String(g.class_id) === String(ret.fromClassId));
            if (matchSrv) return { ...matchSrv };
            const matchEnr = enrolled.find((c) => c && String(c.class_id) === String(ret.fromClassId));
            if (matchEnr && (!matchEnr.review_courses.length || matchEnr.review_courses.includes(cid))) {
              return {
                class_id: matchEnr.class_id,
                course_id: matchEnr.course_id,
                course_key: matchEnr.course_key,
                display_name: matchEnr.display_name
              };
            }
          }
          if (ret.fromCourseId) {
            const matchSrv = serverGranting.find((g) => g && normalizeCourseId(g.course_id) === normalizeCourseId(ret.fromCourseId));
            if (matchSrv) return { ...matchSrv };
            const matchEnr = enrolled.find((c) => c && c.course_id === normalizeCourseId(ret.fromCourseId));
            if (matchEnr && matchEnr.class_id) {
              return {
                class_id: matchEnr.class_id,
                course_id: matchEnr.course_id,
                course_key: matchEnr.course_key,
                display_name: matchEnr.display_name
              };
            }
          }
        }
      }
    } catch {}

    // 2. Server-confirmed granting_classes from get_my_course_pacing
    if (serverGranting.length && serverGranting[0] && serverGranting[0].class_id) {
      const g = serverGranting[0];
      return {
        class_id: g.class_id,
        course_id: normalizeCourseId(g.course_id) || g.course_id,
        course_key: g.course_key || courseKeyOf(g.course_id),
        display_name: g.display_name || null
      };
    }

    // 3. Enrolled course carrying review_courses grant for cid
    for (const c of enrolled) {
      if (c && c.class_id && Array.isArray(c.review_courses) && c.review_courses.includes(cid)) {
        return {
          class_id: c.class_id,
          course_id: c.course_id,
          course_key: c.course_key,
          display_name: c.display_name
        };
      }
    }

    // 4. Fallback when review grant came from top-level review_courses list
    const review = getReviewCourses();
    if (review.some((r) => r.course_id === cid)) {
      const firstWithClass = enrolled.find((c) => c && c.class_id);
      if (firstWithClass) {
        return {
          class_id: firstWithClass.class_id,
          course_id: firstWithClass.course_id,
          course_key: firstWithClass.course_key,
          display_name: firstWithClass.display_name
        };
      }
    }
    return null;
  }

  // -------------------------------------------------------------------------
  // Guest Claim Ledger & Offline Retry Queue (Course-Scoped)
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

  function maxCourseWeeks() {
    const m = globalThis.PQC_MATRIX;
    const n = m && Array.isArray(m.WEEKS) ? m.WEEKS.length : 14;
    return Math.max(14, n);
  }

  function normalizeClaimIntent(claim, { stripXp = false } = {}) {
    if (!claim || typeof claim !== "object") return null;
    const activityId = String(claim.activity_id || claim.activityId || "").trim().slice(0, 120);
    if (!activityId) return null;
    const activityFamily = String(claim.activity_family || claim.activityFamily || "code").trim().toLowerCase() || "code";
    const rewardType = String(claim.reward_type || claim.rewardType || "first_solve").trim().toLowerCase() || "first_solve";
    const rewardVersion = Math.max(1, Math.round(Number(claim.reward_version ?? claim.rewardVersion) || 1));
    const rawWk = Number(claim.week);
    const week = Number.isFinite(rawWk) && rawWk >= 1 && rawWk <= maxCourseWeeks() ? Math.round(rawWk) : 1;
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

  function getGuestClaims(cid) {
    return readClaimsList(guestClaimsKey(cid));
  }

  function recordGuestClaim(claim, cid) {
    if (isTeacher()) {
      return { ok: true, demo: true, recorded: false, duplicate: false, count: 0 };
    }
    const norm = normalizeClaimIntent(claim);
    if (!norm) {
      return { ok: false, recorded: false, duplicate: false, error: "Invalid reward claim." };
    }
    const list = getGuestClaims(cid);
    const key = claimKeyOf(norm);
    if (list.some((c) => claimKeyOf(c) === key)) {
      return { ok: true, recorded: false, duplicate: true, claim: norm, count: list.length };
    }
    list.push(norm);
    const bounded = list.length > MAX_STORED_CLAIMS ? list.slice(list.length - MAX_STORED_CLAIMS) : list;
    writeJson(guestClaimsKey(cid), bounded);
    return { ok: true, recorded: true, duplicate: false, claim: norm, count: bounded.length };
  }

  function clearGuestClaims(cid) {
    removeKey(guestClaimsKey(cid));
  }

  function readPendingClaims(cid) {
    return readClaimsList(pendingClaimsKey(cid), { stripXp: true });
  }

  function enqueuePendingClaim(claim, cid) {
    if (isTeacher()) return false;
    const norm = normalizeClaimIntent(claim, { stripXp: true });
    if (!norm) return false;
    const list = readPendingClaims(cid);
    const key = claimKeyOf(norm);
    if (list.some((c) => claimKeyOf(c) === key)) return true;
    list.push(norm);
    const bounded = list.length > MAX_STORED_CLAIMS ? list.slice(list.length - MAX_STORED_CLAIMS) : list;
    return writeJson(pendingClaimsKey(cid), bounded);
  }

  function removePendingClaimByKey(key, cid) {
    const list = readPendingClaims(cid);
    const next = list.filter((c) => claimKeyOf(c) !== key);
    if (!next.length) {
      removeKey(pendingClaimsKey(cid));
    } else if (next.length !== list.length) {
      writeJson(pendingClaimsKey(cid), next);
    }
  }

  function clearPendingClaims(cid) {
    removeKey(pendingClaimsKey(cid));
  }

  function inferLegacyClaimFamily(id, ev) {
    const activePack = globalThis.PQPlatform && typeof PQPlatform.getActivePack === "function"
      ? PQPlatform.getActivePack()
      : null;
    if (activePack && activePack.hooks && typeof activePack.hooks.resolveActivityFamily === "function") {
      try {
        const fam = activePack.hooks.resolveActivityFamily({ id, kind: ev && ev.kind });
        if (fam) return String(fam);
      } catch {}
    }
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

  function writeUserLocal(uid, state, timestamp, cid) {
    if (!uid || !state || isTeacher()) return;
    writeJson(userStateKey(uid, cid), state);
    try {
      localStorage.setItem(userTsKey(uid, cid), String(timestamp || Date.now()));
    } catch {}
  }

  function readUserLocal(uid, cid) {
    if (!uid) return null;
    const state = readJson(userStateKey(uid, cid));
    let timestamp = 0;
    try {
      timestamp = Number(localStorage.getItem(userTsKey(uid, cid)) || 0);
    } catch {}
    return state ? { state, timestamp } : null;
  }

  function readStoredGuestGrant() {
    const raw = readJson(GUEST_GRANT_KEY);
    if (!raw || typeof raw !== "object") return null;
    const tok = typeof raw.token === "string" ? raw.token.trim() : "";
    if (!tok) return null;
    const courseKey = raw.courseKey || raw.course_key || null;
    const courseId = normalizeCourseId(raw.courseId || raw.course_id || courseKey);
    return {
      token: tok,
      classId: raw.classId || raw.class_id || null,
      courseId,
      courseKey,
      displayName: raw.displayName || raw.display_name || null,
      academicYear: raw.academicYear || raw.academic_year || null,
      expiresAt: raw.expiresAt || raw.expires_at || null,
      roster: raw.roster === true || !!(raw.studentNo || raw.student_no),
      studentId: raw.studentId || raw.student_id || null,
      studentNo: raw.studentNo || raw.student_no || null,
      fullName: raw.fullName || raw.full_name || null,
      hasGoogle: raw.hasGoogle === true || raw.has_google === true,
      hasPin: raw.hasPin === true || raw.has_pin === true || raw.roster === true || !!(raw.studentNo || raw.student_no),
      enrolledCourses: Array.isArray(raw.enrolledCourses || raw.enrolled_courses)
        ? (raw.enrolledCourses || raw.enrolled_courses)
        : null,
      reviewCourses: normalizeReviewList(raw.reviewCourses || raw.review_courses)
    };
  }

  function saveStoredGuestGrant(grant) {
    if (!grant || !grant.token) return;
    const courseKey = grant.courseKey || grant.course_key || null;
    const courseId = normalizeCourseId(grant.courseId || grant.course_id || courseKey);
    writeJson(GUEST_GRANT_KEY, {
      token: String(grant.token),
      classId: grant.classId || grant.class_id || null,
      courseId,
      courseKey,
      displayName: grant.displayName || grant.display_name || null,
      academicYear: grant.academicYear || grant.academic_year || null,
      expiresAt: grant.expiresAt || grant.expires_at || null,
      roster: grant.roster === true || !!(grant.studentNo || grant.student_no),
      studentId: grant.studentId || grant.student_id || null,
      studentNo: grant.studentNo || grant.student_no || null,
      fullName: grant.fullName || grant.full_name || null,
      hasGoogle: grant.hasGoogle === true || grant.has_google === true,
      hasPin: grant.hasPin === true || grant.has_pin === true || grant.roster === true || !!(grant.studentNo || grant.student_no),
      enrolledCourses: Array.isArray(grant.enrolledCourses || grant.enrolled_courses)
        ? (grant.enrolledCourses || grant.enrolled_courses)
        : null,
      reviewCourses: normalizeReviewList(grant.reviewCourses || grant.review_courses)
    });
  }

  function persistGuestProgress(state, cid) {
    if (isTeacher() || isRosterStudent()) return;
    const payload = state && typeof state === "object" ? state : snapshot(cid);
    if (payload && typeof payload === "object" && Object.keys(payload).length) {
      writeJson(guestStateKey(cid), payload);
    }
  }

  function readGuestProgress(cid) {
    const g = readJson(guestStateKey(cid));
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
      courseId: normalizeCourseId(raw.courseId),
      pendingClassCode: typeof raw.pendingClassCode === "string" && raw.pendingClassCode.trim()
        ? raw.pendingClassCode.trim()
        : null,
      linkRoster: raw.linkRoster === true,
      linkStudentNo: typeof raw.linkStudentNo === "string" && raw.linkStudentNo.trim()
        ? raw.linkStudentNo.trim()
        : "",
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

    merged.badges = mergePlainMap(c.badges, g.badges, (cv, gv) => minPositive(cv, gv) || cv || gv);
    merged.meaningfulBadges = mergePlainMap(c.meaningfulBadges, g.meaningfulBadges, (cv, gv) => minPositive(cv, gv) || cv || gv);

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

    merged.itemFailures = mergePlainMap(c.itemFailures, g.itemFailures, (cv, gv) => Math.max(Number(cv) || 0, Number(gv) || 0));
    merged.reviewActivity = mergePlainMap(c.reviewActivity, g.reviewActivity, (cv, gv) => {
      if (!cv || typeof cv !== "object") return cloneState(gv);
      if (!gv || typeof gv !== "object") return cloneState(cv);
      return {
        ...cloneState(gv),
        ...cloneState(cv),
        visited: Math.max(Number(cv.visited) || 0, Number(gv.visited) || 0),
        completed: Boolean(cv.completed || gv.completed),
        lastAt: Math.max(Number(cv.lastAt) || 0, Number(gv.lastAt) || 0)
      };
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

    // Server-authoritative XP & League preservation (zero client XP addition)
    const cloudXp = Math.max(0, Math.round(Number(c.xp) || 0));
    merged.xp = cloudXp;
    merged.creditedIds = c.creditedIds && typeof c.creditedIds === "object" && !Array.isArray(c.creditedIds)
      ? cloneState(c.creditedIds)
      : {};
    merged.rewardClaims = mergePlainMap(c.rewardClaims, g.rewardClaims, (cv, gv) => cloneState(cv || gv));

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

    if (c.recentHistory || g.recentHistory) {
      merged.recentHistory = mergeRecentStores(c.recentHistory, g.recentHistory);
    }

    return merged;
  }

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

  function isRosterStudent() {
    return !!(accessState === "guest" && guestGrantMeta && (guestGrantMeta.roster === true || !!guestGrantMeta.studentNo));
  }

  function isIdentifiedStudent() {
    if (isTeacher()) return false;
    return !!(isRosterStudent() || (session && session.user));
  }

  function getRosterIdentity() {
    if (!isRosterStudent() || !guestGrantMeta) return null;
    return {
      studentId: guestGrantMeta.studentId || null,
      studentNo: guestGrantMeta.studentNo || "",
      fullName: guestGrantMeta.fullName || "",
      hasGoogle: guestGrantMeta.hasGoogle === true,
      hasPin: guestGrantMeta.hasPin !== false
    };
  }

  function getStudentIdentity() {
    if (isTeacher() && session && session.user) {
      return {
        authMode: "teacher",
        studentId: null,
        studentNo: null,
        fullName: googleName(session.user) || session.user.email || "Teacher",
        email: session.user.email || "",
        hasGoogle: true,
        hasPin: false
      };
    }
    if (session && session.user) {
      const sno = (classStatus && classStatus.student_no) || null;
      const fname = (classStatus && classStatus.full_name) || googleName(session.user) || "";
      const hasPin = !!(classStatus && (classStatus.has_pin === true || sno));
      return {
        authMode: "google",
        studentId: (classStatus && classStatus.student_id) || null,
        studentNo: sno,
        fullName: fname,
        email: session.user.email || "",
        hasGoogle: true,
        hasPin
      };
    }
    if (isRosterStudent() && guestGrantMeta) {
      return {
        authMode: "pin",
        studentId: guestGrantMeta.studentId || null,
        studentNo: guestGrantMeta.studentNo || "",
        fullName: guestGrantMeta.fullName || "",
        email: "",
        hasGoogle: guestGrantMeta.hasGoogle === true,
        hasPin: true
      };
    }
    if (accessState === "guest") {
      return {
        authMode: "guest",
        studentId: null,
        studentNo: null,
        fullName: "",
        email: "",
        hasGoogle: false,
        hasPin: false
      };
    }
    return {
      authMode: "none",
      studentId: null,
      studentNo: null,
      fullName: "",
      email: "",
      hasGoogle: false,
      hasPin: false
    };
  }

  function getPendingGoogleLink() {
    return pendingGoogleLink ? { ...pendingGoogleLink } : null;
  }

  function clearPendingGoogleLink() {
    pendingGoogleLink = null;
    notifyAccessChange();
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
        course_id: guestGrantMeta.courseId || normalizeCourseId(guestGrantMeta.courseKey),
        course_key: guestGrantMeta.courseKey,
        display_name: guestGrantMeta.displayName,
        academic_year: guestGrantMeta.academicYear,
        expires_at: guestGrantMeta.expiresAt,
        roster: guestGrantMeta.roster === true,
        student_no: guestGrantMeta.studentNo || null,
        full_name: guestGrantMeta.fullName || null
      };
    }
    if (classStatus && Array.isArray(classStatus.classes) && classStatus.classes.length) {
      const targetCid = activeCourseId;
      const matched = targetCid
        ? classStatus.classes.find((c) => normalizeCourseId(c && (c.course_id || c.course_key)) === targetCid)
        : null;
      const first = matched || classStatus.classes[0];
      return {
        class_id: first.class_id || first.id || null,
        course_id: normalizeCourseId(first.course_id || first.course_key),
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
      isRoster: isRosterStudent(),
      isStudent: accessState === "student",
      isTeacher: accessState === "teacher",
      enrolled: isEnrolled(),
      backendConfigured,
      user: u,
      rosterIdentity: getRosterIdentity(),
      identity: getStudentIdentity(),
      pendingGoogleLink: getPendingGoogleLink(),
      classInfo: buildClassInfo(),
      guestGrant: getGuestGrant(),
      activeCourseId,
      enrolledCourses: getEnrolledCourses(),
      reviewCourses: getReviewCourses(),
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
    } else if (isRosterStudent()) {
      setStatus("Offline — will save when back online", "warn");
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
        status: getClassStatus(),
        enrolledCourses: getEnrolledCourses(),
        reviewCourses: getReviewCourses()
      });
    }
  }

  async function fetchRole(uid) {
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
      const err = new Error(
        backendConfigured
          ? "PyQuest cloud client is not initialized."
          : "This PyQuest platform backend is not connected yet. Check back once your instructor opens the course."
      );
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
      if (!isRosterStudent()) {
        persistGuestProgress(snapshot());
      }
      activeGuestToken = null;
      setStatus("Class pass expired", "warn");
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

  function isRpcMissingError(err) {
    if (!err) return false;
    const code = String(err.code || "");
    const msg = String(err.message || err.details || err.hint || "");
    return (
      code === "PGRST202" ||
      code === "42883" ||
      /could not find the function|function .* does not exist/i.test(msg)
    );
  }

  function guestTokenParam() {
    return (!session || !session.user) && activeGuestToken ? activeGuestToken : null;
  }

  // -------------------------------------------------------------------------
  // Class-Code, Roster PIN, Account Linking & Verification RPC Wrappers
  // -------------------------------------------------------------------------

  function applyEnrolledClassResult(data) {
    activeGuestToken = null;
    guestGrantMeta = null;
    removeKey(GUEST_GRANT_KEY);

    const serverClasses = Array.isArray(data.enrolled_courses) && data.enrolled_courses.length
      ? data.enrolled_courses
      : Array.isArray(data.classes) && data.classes.length
        ? data.classes
        : null;

    let classes;
    if (serverClasses) {
      classes = serverClasses.slice();
    } else {
      const existingClasses = (classStatus && Array.isArray(classStatus.classes)) ? classStatus.classes.slice() : [];
      const joinedEntry = {
        class_id: data.class_id,
        course_id: normalizeCourseId(data.course_id || data.course_key),
        course_key: data.course_key,
        display_name: data.display_name,
        academic_year: data.academic_year,
        sign_in_method: data.sign_in_method || null,
        review_courses: normalizeReviewList(data.review_courses),
        role: isTeacher() ? "teacher" : "student",
        joined_at: new Date().toISOString()
      };
      classes = existingClasses.filter((c) => c && c.class_id !== data.class_id);
      classes.push(joinedEntry);
    }

    const prevStatus = classStatus && typeof classStatus === "object" ? classStatus : {};
    publishClassStatus({
      ...prevStatus,
      ok: true,
      is_teacher: isTeacher(),
      enrolled: true,
      enrollment_required: false,
      student_id: data.student_id || prevStatus.student_id || null,
      student_no: data.student_no !== undefined ? data.student_no : (prevStatus.student_no || null),
      full_name: data.full_name !== undefined ? data.full_name : (prevStatus.full_name || null),
      has_google: true,
      has_pin: data.has_pin !== undefined ? !!data.has_pin : !!(prevStatus.has_pin || prevStatus.student_no),
      classes,
      enrolled_courses: classes,
      review_courses: normalizeReviewList(
        data.review_courses !== undefined ? data.review_courses : prevStatus.review_courses
      )
    }, true);

    setAccessState(isTeacher() ? "teacher" : "student", true);

    fetchClassStatus(role).then((fresh) => {
      if (fresh && fresh.ok && fresh.data) {
        publishClassStatus(fresh.data, true);
      }
    }).catch(() => {});

    if (!isTeacher() && session && session.user) {
      const cid = resolveEffectiveCourseId(data.course_id || data.course_key);
      if (readPendingClaims(cid).length > 0) {
        flushPendingClaims().catch(() => {});
      }
      if (isDirty(session.user.id, cid)) {
        pushCloud(snapshot(cid), cid);
      } else {
        setSyncState("synced", "✓ Synced", "ok");
      }
    }
  }

  async function enterClassWithCode(code) {
    if (!client) {
      return {
        ok: false,
        code: "CLIENT_UNAVAILABLE",
        error: backendConfigured
          ? "Access service is still starting. Please try again in a moment."
          : "This PyQuest platform backend is not connected yet. Check back once your instructor opens the course."
      };
    }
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
      // If caller is already signed in with Google and the server signaled google/both, enroll via join_class_with_code
      if (
        data &&
        session &&
        session.user &&
        !isTeacher() &&
        (data.requires_google === true || data.sign_in_method === "google" || data.sign_in_method === "both")
      ) {
        try {
          const joined = await joinClassWithCode(code);
          if (joined && joined.ok) return joined;
        } catch {}
      }
      return data || { ok: false, error: "Could not verify class code." };
    }

    if (data.mode === "guest" && data.guest_token) {
      const courseId = normalizeCourseId(data.course_id || data.course_key);
      activeGuestToken = String(data.guest_token);
      guestGrantMeta = {
        classId: data.class_id || null,
        courseId,
        courseKey: data.course_key || courseKeyOf(courseId),
        displayName: data.display_name || null,
        academicYear: data.academic_year || null,
        expiresAt: data.expires_at || null,
        roster: data.roster === true || !!data.student_no,
        studentId: data.student_id || null,
        studentNo: data.student_no || null,
        fullName: data.full_name || null,
        hasGoogle: data.has_google === true,
        hasPin: data.has_pin === true || data.roster === true || !!data.student_no,
        enrolledCourses: Array.isArray(data.enrolled_courses) ? data.enrolled_courses : null,
        reviewCourses: normalizeReviewList(data.review_courses)
      };
      saveStoredGuestGrant({ token: activeGuestToken, ...guestGrantMeta });
      setStatus(
        guestGrantMeta.roster ? "✓ Saved" : "Progress saved on this device",
        guestGrantMeta.roster ? "ok" : "local"
      );
      setAccessState("guest", true);
      return data;
    }

    if (data.enrolled) {
      applyEnrolledClassResult(data);
    }

    return data;
  }

  async function enterClassWithRoster(code, studentNo, pin) {
    if (!client) {
      return {
        ok: false,
        code: "CLIENT_UNAVAILABLE",
        error: "This PyQuest platform backend is not connected yet."
      };
    }
    const wasGoogle = !!(session && session.user);
    if (wasGoogle && isTeacher()) {
      return { ok: false, error: "Teachers sign in with Google. Sign out first to test a student account." };
    }

    const cid = wasGoogle ? null : getOrCreateClientId();
    const data = await callProtectedRpc(
      "enter_class_with_roster",
      {
        p_code: String(code == null ? "" : code),
        p_student_no: String(studentNo == null ? "" : studentNo),
        p_pin: String(pin == null ? "" : pin),
        p_client_id: cid
      },
      "Offline — could not verify your student number and PIN right now."
    );

    if (!data || !data.ok) {
      return data || { ok: false, error: "Could not sign in with student number and PIN." };
    }

    if (data.guest_token) {
      // If a non-teacher Google user signed in via PIN, clear Google auth locally without wiping the new roster token.
      if (wasGoogle && client && session && session.user) {
        suppressSignOutScrub = true;
        try {
          await client.auth.signOut({ scope: "local" });
        } catch {}
        session = null;
        reconciledUid = null;
        activeReconcileUid = null;
        publishRole("student", false);
        publishClassStatus(null, false);
        setTimeout(() => { suppressSignOutScrub = false; }, 120);
      }

      clearTimeout(syncTimer);
      clearTimeout(rosterSyncTimer);
      clearTimeout(retryTimer);
      lastKnownVersionByCourse.clear();
      lastKnownVersion = null;
      pacingCacheByCourse.clear();
      pacingInFlightByCourse.clear();
      pendingGoogleLink = null;

      // Shared lab PC hygiene: strictly zero cross-student local guest merging.
      // Scrub all local per-course state & guest keys and reset in-memory state BEFORE loading server state.
      scrubCourseLocalState();
      resetState({ memoryOnly: true });

      const courseId = normalizeCourseId(data.course_id || data.course_key);
      activeGuestToken = String(data.guest_token);
      guestGrantMeta = {
        classId: data.class_id || null,
        courseId,
        courseKey: data.course_key || courseKeyOf(courseId),
        displayName: data.display_name || null,
        academicYear: data.academic_year || null,
        expiresAt: data.expires_at || null,
        roster: true,
        studentId: data.student_id || null,
        studentNo: data.student_no || null,
        fullName: data.full_name || null,
        hasGoogle: data.has_google === true,
        hasPin: true,
        enrolledCourses: Array.isArray(data.enrolled_courses) ? data.enrolled_courses : null,
        reviewCourses: normalizeReviewList(data.review_courses)
      };
      saveStoredGuestGrant({ token: activeGuestToken, ...guestGrantMeta });
      setStatus("✓ Saved", "ok");

      // Preload this student's server progress for the target course before mounting app
      const targetCid = resolveEffectiveCourseId(courseId);
      await loadCourseProgress(targetCid).catch(() => {});
      setAccessState("guest", true);
    }

    return data;
  }

  async function linkGoogleWithPin(studentNo, pin) {
    requireSignedIn("Sign in with Google first to link your student number.");
    if (isTeacher()) {
      return { ok: false, error: "Teacher accounts cannot be linked to a student number." };
    }
    const cleanNo = String(studentNo == null ? "" : studentNo).trim();
    const cleanPin = String(pin == null ? "" : pin).trim();
    if (!cleanNo || !cleanPin) {
      return { ok: false, error: "Enter your student number and 6-digit PIN." };
    }

    const data = await callProtectedRpc(
      "link_google_with_pin",
      {
        p_student_no: cleanNo,
        p_pin: cleanPin
      },
      "Offline — could not link your student number and Google account right now."
    );

    if (!data || !data.ok) {
      return data || { ok: false, error: "Could not link your student number and PIN." };
    }

    pendingGoogleLink = null;
    activeGuestToken = null;
    guestGrantMeta = null;
    removeKey(GUEST_GRANT_KEY);
    removeSessionKey(OAUTH_RETURN_KEY);

    const fresh = await fetchClassStatus(role);
    if (fresh && fresh.ok && fresh.data) {
      publishClassStatus(fresh.data, true);
    } else {
      const prev = classStatus && typeof classStatus === "object" ? classStatus : {};
      const nextClasses = Array.isArray(data.enrolled_courses) && data.enrolled_courses.length
        ? data.enrolled_courses
        : (Array.isArray(prev.classes) ? prev.classes : []);
      publishClassStatus({
        ...prev,
        ok: true,
        is_teacher: false,
        enrolled: nextClasses.length > 0 || prev.enrolled === true,
        enrollment_required: false,
        student_id: data.student_id || prev.student_id || null,
        student_no: data.student_no || cleanNo,
        full_name: data.full_name || prev.full_name || null,
        has_google: true,
        has_pin: true,
        classes: nextClasses,
        enrolled_courses: nextClasses,
        review_courses: normalizeReviewList(
          data.review_courses !== undefined ? data.review_courses : prev.review_courses
        )
      }, true);
    }

    const targetCid = resolveEffectiveCourseId(activeCourseId);
    lastKnownVersionByCourse.delete(targetCid);
    const mergedState = await loadCourseProgress(targetCid).catch(() => null);
    if (mergedState && typeof mergedState === "object") {
      restoreState(mergedState, { trustedRemote: true, courseId: targetCid });
    }

    setAccessState(isEnrolled() ? "student" : "signed_in_no_class", true);
    setSyncState("synced", "✓ Synced", "ok");
    return data;
  }

  async function startLinkGoogleAccount() {
    if (!isRosterStudent() || !guestGrantMeta || !guestGrantMeta.studentNo) {
      return { ok: false, error: "Sign in with your student number and PIN first." };
    }
    if (client && activeGuestToken && !isBrowserOffline()) {
      clearTimeout(rosterSyncTimer);
      rosterSyncTimer = null;
      await pushRosterProgress(snapshot(), rosterDirtyCourseId || activeCourseId).catch(() => {});
    }
    await signIn({
      returnHash: "#profile",
      linkRoster: true,
      linkStudentNo: guestGrantMeta.studentNo
    });
    return { ok: true };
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
      "Offline — could not verify your class pass right now."
    );

    if (data && data.ok && data.valid === true) {
      const courseKey = data.course_key || (stored && stored.courseKey) || null;
      const courseId = normalizeCourseId(data.course_id || courseKey || (stored && stored.courseId));
      const isRoster = data.roster === true || !!(stored && stored.roster) || !!(data.student_no);
      activeGuestToken = token;
      guestGrantMeta = {
        classId: data.class_id || (stored && stored.classId) || null,
        courseId,
        courseKey,
        displayName: data.display_name || (stored && stored.displayName) || null,
        academicYear: data.academic_year || (stored && stored.academicYear) || null,
        expiresAt: data.expires_at || (stored && stored.expiresAt) || null,
        roster: isRoster,
        studentId: data.student_id || (stored && stored.studentId) || null,
        studentNo: data.student_no || (stored && stored.studentNo) || null,
        fullName: data.full_name || (stored && stored.fullName) || null,
        hasGoogle: data.has_google === true || (data.has_google === undefined && !!(stored && stored.hasGoogle)),
        hasPin: data.has_pin === true || isRoster,
        enrolledCourses: Array.isArray(data.enrolled_courses)
          ? data.enrolled_courses
          : (stored && stored.enrolledCourses) || null,
        reviewCourses: normalizeReviewList(
          data.review_courses !== undefined ? data.review_courses : (stored && stored.reviewCourses)
        )
      };
      saveStoredGuestGrant({ token, ...guestGrantMeta });
      if (!session || !session.user) {
        setStatus(
          guestGrantMeta.roster ? "✓ Saved" : "Progress saved on this device",
          guestGrantMeta.roster ? "ok" : "local"
        );
        setAccessState("guest");
      }
      return data;
    }

    activeGuestToken = null;
    guestGrantMeta = null;
    if (!session || !session.user) {
      setStatus("Class pass expired", "warn");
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
      : (activeGuestToken || (oauthRet && oauthRet.guestToken) || (stored && !stored.roster && stored.token) || "");

    if (!token) {
      return { ok: false, error: "No guest class pass to claim." };
    }

    const data = await callProtectedRpc(
      "claim_guest_grant",
      { p_guest_token: token },
      "Offline — could not claim your guest class pass right now."
    );

    if (data && data.ok && data.enrolled) {
      applyEnrolledClassResult(data);
    }

    return data || { ok: false, error: "Guest class pass is invalid or expired." };
  }

  async function joinClassWithCode(code) {
    requireSignedIn("Sign in with Google to join your class.");
    try {
      const data = await callProtectedRpc(
        "join_class_with_code",
        { p_code: String(code == null ? "" : code) },
        "Offline — could not join your class right now."
      );
      if (data && data.ok && data.enrolled) {
        applyEnrolledClassResult(data);
        return data;
      }
      if (data && (data.ok || data.error || data.sign_in_method || data.needs_roster || data.rate_limited)) {
        return data;
      }
    } catch (err) {
      if (!isRpcMissingError(err)) throw err;
    }
    return enterClassWithCode(code);
  }

  async function getClassLeaderboard(classId) {
    requireAppAccess("Enter your class code to view the class leaderboard.");
    if (!isTeacher() && !isRosterStudent() && (!session || !session.user)) {
      const err = new Error("Sign in to view the official Class League.");
      err.code = "AUTH_REQUIRED";
      throw err;
    }
    if (!isTeacher() && !isRosterStudent() && classReady && !isEnrolled()) {
      const err = new Error("Join your class to view the official Class League.");
      err.code = "CLASS_REQUIRED";
      throw err;
    }
    const targetClassId = classId ? String(classId) : getActiveClassId();
    const params = { p_class_id: targetClassId || null };
    const gt = guestTokenParam();
    if (gt) params.p_guest_token = gt;
    return callProtectedRpc(
      "get_class_leaderboard",
      params,
      "Offline — class leaderboard is temporarily unavailable."
    );
  }

  // -------------------------------------------------------------------------
  // Per-Course Progress Sync (Unified load_course_progress & save_player_progress)
  // -------------------------------------------------------------------------

  async function fetchServerCourseProgress(cid) {
    if (!client) return { supported: false, data: null };
    if (!isRosterStudent() && (!session || !session.user)) return { supported: false, data: null };
    const targetCid = resolveEffectiveCourseId(cid);
    try {
      const res = await client.rpc("load_course_progress", {
        p_course_id: targetCid,
        p_guest_token: guestTokenParam()
      });
      if (res.error) {
        if (isRpcMissingError(res.error)) return { supported: false, data: null };
        throw res.error;
      }
      const data = res.data;
      if (!data || typeof data !== "object") return { supported: false, data: null };
      // Step 1 mock returns `{ ok: true }` without `state` for unrecognized RPCs; treat as unsupported fallback
      if (!Object.prototype.hasOwnProperty.call(data, "state") && data.ok === true) {
        return { supported: false, data: null };
      }
      if (data.ok === false && data.code === "CLASS_REQUIRED") {
        handleMidSessionClassRequired();
      }
      return { supported: true, data };
    } catch (err) {
      if (isRpcMissingError(err)) return { supported: false, data: null };
      throw err;
    }
  }

  async function fetchRosterProgress(cid) {
    if (!client || !activeGuestToken || !isRosterStudent()) return null;
    const targetCid = resolveEffectiveCourseId(cid);
    try {
      const serverRes = await fetchServerCourseProgress(targetCid);
      if (serverRes.supported && serverRes.data && serverRes.data.ok) {
        if (serverRes.data.state_version != null) {
          setVersionForCourse(targetCid, Number(serverRes.data.state_version));
        }
        const st = serverRes.data.state && typeof serverRes.data.state === "object"
          ? cloneState(serverRes.data.state)
          : {};
        const metrics = extractAuthoritativeMetrics(serverRes.data);
        if (metrics) applyAuthoritativeMetricsToStateObj(st, metrics);
        return st;
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        console.warn("PyQuest load_course_progress (roster) warning:", err);
      } else {
        throw err;
      }
    }

    const courseKey = courseKeyOf(targetCid);
    try {
      const data = await callProtectedRpc(
        "roster_get_progress",
        {
          p_guest_token: activeGuestToken,
          p_course_key: courseKey
        },
        "Offline — could not load saved progress right now."
      );
      if (data && data.ok && data.state && typeof data.state === "object") {
        return data.state;
      }
      return null;
    } catch (err) {
      console.warn("PyQuest roster progress load warning:", err);
      return null;
    }
  }

  async function pushRosterProgress(state, cid) {
    if (!client || !activeGuestToken || !isRosterStudent() || isTeacher()) return;
    const targetCid = resolveEffectiveCourseId(cid);
    const courseKey = courseKeyOf(targetCid);
    let payload = cloneState(state || snapshot(targetCid));

    if (isBrowserOffline()) {
      rosterDirtyCourseId = targetCid;
      setStatus("Offline — will save when back online", "warn");
      return;
    }
    if (rosterSyncInFlight) {
      rosterPendingSync = true;
      return;
    }
    rosterSyncInFlight = true;
    setStatus("Saving…", "local");
    try {
      let usedUnified = false;
      let data = null;
      try {
        let expectedVer = getVersionForCourse(targetCid);
        let res = await client.rpc("save_player_progress", {
          p_state: payload,
          p_expected_version: expectedVer,
          p_course_id: targetCid,
          p_guest_token: activeGuestToken
        });
        if (!res.error) {
          usedUnified = true;
          data = res.data || null;
          if (data && data.ok === false && data.code === "VERSION_CONFLICT") {
            if (data.state_version != null) {
              expectedVer = Number(data.state_version);
              setVersionForCourse(targetCid, expectedVer);
            }
            const serverState = data.server_state && typeof data.server_state === "object" ? data.server_state : {};
            payload = mergeConflictState(serverState, payload);
            res = await client.rpc("save_player_progress", {
              p_state: payload,
              p_expected_version: expectedVer,
              p_course_id: targetCid,
              p_guest_token: activeGuestToken
            });
            if (res.error) throw res.error;
            data = res.data || null;
            if (data && data.ok && targetCid === resolveEffectiveCourseId()) {
              const mergedMetrics = extractAuthoritativeMetrics(data);
              if (mergedMetrics) applyAuthoritativeMetricsToStateObj(payload, mergedMetrics);
              restoreState(payload, { trustedRemote: true, courseId: targetCid });
            }
          }
        } else if (!isRpcMissingError(res.error)) {
          throw res.error;
        }
      } catch (err) {
        if (isNetworkError(err)) throw err;
        usedUnified = false;
      }

      if (!usedUnified) {
        data = await callProtectedRpc(
          "roster_save_progress",
          {
            p_guest_token: activeGuestToken,
            p_state: payload,
            p_course_key: courseKey
          },
          "Offline — could not save progress right now."
        );
      }

      if (data && data.ok) {
        if (data.state_version != null) {
          setVersionForCourse(targetCid, Number(data.state_version));
        }
        syncServerMetricsIntoState(data);
        rosterDirtyCourseId = null;
        setStatus("✓ Saved", "ok");
      } else {
        if (data && data.code === "CLASS_REQUIRED") {
          handleMidSessionClassRequired();
        }
        setStatus((data && data.error) || "Could not save progress", "warn");
      }
    } catch (err) {
      console.warn("PyQuest roster save failed:", err);
      rosterDirtyCourseId = targetCid;
      setStatus("Offline — will save when back online", "warn");
    } finally {
      rosterSyncInFlight = false;
      if (rosterPendingSync) {
        rosterPendingSync = false;
        scheduleRosterSync(350);
      }
    }
  }

  function scheduleRosterSync(delay) {
    if (!isRosterStudent() || applyingRemote || isTeacher()) return;
    rosterDirtyCourseId = resolveEffectiveCourseId();
    clearTimeout(rosterSyncTimer);
    if (isBrowserOffline()) {
      setStatus("Offline — will save when back online", "warn");
      return;
    }
    rosterSyncTimer = setTimeout(() => {
      rosterSyncTimer = null;
      pushRosterProgress(snapshot(), rosterDirtyCourseId).catch(() => {});
    }, delay == null ? 2000 : delay);
    setStatus("Saving soon…", "local");
  }

  async function loadCourseProgress(courseId) {
    const cid = resolveEffectiveCourseId(courseId);
    if (isTeacher()) return null;

    if (isRosterStudent()) {
      const serverState = await fetchRosterProgress(cid);
      if (serverState && typeof serverState === "object") {
        // Never write to guestStateKey on shared lab PCs
        writeJson(coreKey(cid), serverState);
        return serverState;
      }
      // Clean empty course state so previous user data never bleeds across courses
      removeKey(coreKey(cid));
      return null;
    }

    if (accessState === "guest") {
      const savedGuest = readGuestProgress(cid);
      if (savedGuest && (meaningful(savedGuest) || hasHelpPrefs(savedGuest))) {
        writeJson(coreKey(cid), savedGuest);
        return savedGuest;
      }
      return readJson(coreKey(cid));
    }

    if (session && session.user) {
      const uid = session.user.id;
      const local = readUserLocal(uid, cid);
      const hasDirty = isDirty(uid, cid);
      try {
        const serverRes = await fetchServerCourseProgress(cid);
        if (serverRes.supported && serverRes.data && serverRes.data.ok) {
          if (serverRes.data.state_version != null) {
            setVersionForCourse(cid, Number(serverRes.data.state_version));
          }
          const serverState = serverRes.data.state && typeof serverRes.data.state === "object"
            ? cloneState(serverRes.data.state)
            : {};
          const metrics = extractAuthoritativeMetrics(serverRes.data);
          if (metrics) applyAuthoritativeMetricsToStateObj(serverState, metrics);

          let chosen = serverState;
          let needsUpload = false;
          if (hasDirty && local && local.state) {
            chosen = mergeConflictState(serverState, local.state);
            needsUpload = true;
          } else if (local && local.state) {
            const cloudTs = Date.parse(serverRes.data.updated_at || "") || 0;
            if (local.timestamp > cloudTs + 1500 && meaningful(local.state)) {
              chosen = mergeConflictState(serverState, local.state);
              needsUpload = true;
            }
          }
          writeJson(coreKey(cid), chosen);
          writeUserLocal(uid, chosen, Date.parse(serverRes.data.updated_at || "") || Date.now(), cid);
          if (needsUpload && !isBrowserOffline()) {
            pushCloud(chosen, cid).catch(() => {});
          }
          return chosen;
        }
      } catch (err) {
        console.warn("PyQuest load_course_progress warning:", err);
      }

      if (local && local.state) {
        writeJson(coreKey(cid), local.state);
        return local.state;
      }
      return readJson(coreKey(cid));
    }

    return null;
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
  // Step 3: Self-Paced Course Calendar, Server-Graded Checkpoints & Diagnostics
  // -------------------------------------------------------------------------

  function clearPacingCache(courseId) {
    if (courseId) {
      const cid = normalizeCourseId(courseId);
      if (cid) {
        pacingCacheByCourse.delete(cid);
        pacingInFlightByCourse.delete(cid);
      }
      return;
    }
    pacingCacheByCourse.clear();
    pacingInFlightByCourse.clear();
  }

  function getCachedPacing(courseId) {
    const cid = resolveEffectiveCourseId(courseId);
    return pacingCacheByCourse.has(cid) ? pacingCacheByCourse.get(cid) : null;
  }

  function sanitizeServerSubmissions(submissions, { allowSkills = false } = {}) {
    if (!Array.isArray(submissions)) return [];
    const out = [];
    for (const raw of submissions) {
      if (!raw || typeof raw !== "object") continue;
      const itemId = String(raw.item_id || raw.itemId || "").trim();
      if (!itemId) continue;
      const clean = {
        item_id: itemId,
        mode: String(raw.mode || "quiz").trim().toLowerCase()
      };
      if (raw.answer !== undefined) clean.answer = raw.answer == null ? null : String(raw.answer);
      if (raw.line !== undefined) clean.line = Math.round(Number(raw.line) || 0);
      if (Array.isArray(raw.results)) {
        clean.results = raw.results.map((r) => {
          if (!r || typeof r !== "object") return {};
          const row = { idx: r.idx };
          if (r.out !== undefined) row.out = r.out;
          if (r.val !== undefined) row.val = r.val;
          if (r.val_json !== undefined) row.val_json = r.val_json;
          if (r.val_type !== undefined) row.val_type = r.val_type;
          if (r.printed) row.printed = true;
          if (r.err) row.err = r.err;
          return row;
        });
      }
      if (raw.ops !== undefined) clean.ops = Math.max(0, Math.round(Number(raw.ops) || 0));
      if (Array.isArray(raw.steps)) clean.steps = raw.steps.map((s) => String(s));
      if (allowSkills && Array.isArray(raw.skills)) {
        clean.skills = raw.skills.map((s) => String(s)).filter(Boolean);
      }
      out.push(clean);
    }
    return out;
  }

  async function getMyCoursePacing(courseId, opts = {}) {
    const cid = resolveEffectiveCourseId(courseId);
    const force = !!(opts && opts.force);
    if (!force && pacingCacheByCourse.has(cid)) {
      return pacingCacheByCourse.get(cid);
    }
    if (!client || !hasAppAccess()) {
      return null;
    }
    if (!force && pacingInFlightByCourse.has(cid)) {
      return pacingInFlightByCourse.get(cid);
    }
    const classId = (opts && opts.classId) ? String(opts.classId) : (getActiveClassId(cid) || null);
    const reqPromise = (async () => {
      if (isBrowserOffline()) return pacingCacheByCourse.get(cid) || null;
      try {
        const res = await client.rpc("get_my_course_pacing", {
          p_course_id: cid,
          p_class_id: classId,
          p_guest_token: guestTokenParam()
        });
        if (res.error) {
          if (isRpcMissingError(res.error) || isNetworkError(res.error)) {
            return pacingCacheByCourse.get(cid) || null;
          }
          throw res.error;
        }
        const data = res.data || null;
        if (data && data.ok) {
          pacingCacheByCourse.set(cid, data);
          if (globalThis.PQ && typeof PQ.emit === "function") {
            try { PQ.emit("pacing-updated", { courseId: cid, pacing: data }); } catch {}
          }
        }
        return data;
      } catch (err) {
        if (isRpcMissingError(err) || isNetworkError(err)) {
          return pacingCacheByCourse.get(cid) || null;
        }
        console.warn("PyQuest get_my_course_pacing warning:", err);
        return pacingCacheByCourse.get(cid) || null;
      } finally {
        if (pacingInFlightByCourse.get(cid) === reqPromise) {
          pacingInFlightByCourse.delete(cid);
        }
      }
    })();
    pacingInFlightByCourse.set(cid, reqPromise);
    return reqPromise;
  }

  async function startCheckpointAttempt(classId, week, opts = {}) {
    requireAppAccess("Enter your class code to start this checkpoint.");
    const cid = resolveEffectiveCourseId(opts && (opts.courseId || opts.course_id));
    const effectiveClassId = classId || getActiveClassId(cid);
    const wk = Math.max(1, Math.round(Number(week) || 1));
    const variantCount = Math.max(1, Math.round(Number((opts && (opts.variantCount ?? opts.variant_count)) ?? 3) || 3));
    const itemIds = Array.isArray(opts && (opts.itemIds || opts.item_ids))
      ? (opts.itemIds || opts.item_ids).map((x) => String(x)).filter(Boolean)
      : [];
    return callProtectedRpc(
      "start_checkpoint_attempt",
      {
        p_class_id: effectiveClassId ? String(effectiveClassId) : null,
        p_week: wk,
        p_variant_count: variantCount,
        p_item_ids: itemIds,
        p_guest_token: guestTokenParam()
      },
      "Offline — could not start this checkpoint right now."
    );
  }

  async function submitCheckpointAttempt(attemptId, submissions, opts = {}) {
    requireAppAccess("Enter your class code to submit this checkpoint.");
    const sanitized = sanitizeServerSubmissions(submissions, { allowSkills: false });
    const data = await callProtectedRpc(
      "submit_checkpoint_attempt",
      {
        p_attempt_id: String(attemptId || ""),
        p_submissions: sanitized,
        p_guest_token: guestTokenParam()
      },
      "Offline — could not submit this checkpoint right now."
    );
    if (data && data.ok) {
      const targetCid = resolveEffectiveCourseId(data.course_id || (opts && opts.courseId));
      clearPacingCache(targetCid);
      getMyCoursePacing(targetCid, { force: true, classId: data.class_id || undefined }).catch(() => {});
    }
    return data;
  }

  async function submitPlacementDiagnostic(classId, courseId, diagnosticId, submissions) {
    requireAppAccess("Enter your class code to submit this diagnostic.");
    const cid = resolveEffectiveCourseId(courseId);
    const effectiveClassId = classId || getActiveClassId(cid);
    const sanitized = sanitizeServerSubmissions(submissions, { allowSkills: true });
    const data = await callProtectedRpc(
      "submit_placement_diagnostic",
      {
        p_class_id: effectiveClassId ? String(effectiveClassId) : null,
        p_course_id: cid,
        p_diagnostic_id: String(diagnosticId || ""),
        p_submissions: sanitized,
        p_guest_token: guestTokenParam()
      },
      "Offline — could not submit this diagnostic right now."
    );
    if (data && data.ok) {
      clearPacingCache(cid);
      getMyCoursePacing(cid, { force: true, classId: effectiveClassId || undefined }).catch(() => {});
    }
    return data;
  }

  // -------------------------------------------------------------------------
  // Step 4: Cross-Course Review Activity Recording (Non-Blocking)
  // -------------------------------------------------------------------------

  async function recordReviewActivity(spec = {}) {
    if (!client || !hasAppAccess()) {
      return { ok: false, skipped: true };
    }
    if (isTeacher()) {
      return { ok: true, demo: true };
    }
    const revCid = normalizeCourseId(spec.reviewCourseId || spec.review_course_id || activeCourseId);
    const itemId = String(spec.itemId || spec.item_id || "").trim().slice(0, 120);
    if (!revCid || !itemId) {
      return { ok: false, error: "Missing review course or item ID." };
    }
    const rawSkill = spec.skillId || spec.skill_id || null;
    const skillId = rawSkill ? String(rawSkill).trim().slice(0, 80) : null;
    const completed = !!(spec.completed);
    const granting = getGrantingClassForReview(revCid);
    const sourceClassId = spec.sourceClassId || spec.source_class_id || (granting && granting.class_id) || null;
    const sourceCourseId = normalizeCourseId(
      spec.sourceCourseId || spec.source_course_id || (granting && granting.course_id) || null
    );
    if (isBrowserOffline()) {
      return { ok: false, offline: true };
    }
    try {
      const res = await client.rpc("record_review_activity", {
        p_review_course_id: revCid,
        p_item_id: itemId,
        p_skill_id: skillId,
        p_completed: completed,
        p_source_class_id: sourceClassId ? String(sourceClassId) : null,
        p_source_course_id: sourceCourseId || null,
        p_guest_token: guestTokenParam()
      });
      if (res.error) {
        if (isRpcMissingError(res.error) || isNetworkError(res.error)) {
          return { ok: false, offline: true };
        }
        return { ok: false, error: res.error.message || "Could not record review activity." };
      }
      const data = res.data || { ok: false };
      if (data && data.ok && globalThis.PQ && typeof PQ.emit === "function") {
        try { PQ.emit("review-activity", data); } catch {}
      }
      return data;
    } catch (err) {
      if (isRpcMissingError(err) || isNetworkError(err)) {
        return { ok: false, offline: true };
      }
      return { ok: false, error: (err && err.message) || "Could not record review activity." };
    }
  }

  // -------------------------------------------------------------------------
  // Step 7: Term Projects — Student RPC Wrappers
  // -------------------------------------------------------------------------

  async function getMyProjectStatus(courseId, opts = {}) {
    requireAppAccess("Enter your class code to view your term project.");
    const cid = resolveEffectiveCourseId(courseId);
    const classId = (opts && (opts.classId || opts.class_id))
      ? String(opts.classId || opts.class_id)
      : (getActiveClassId(cid) || null);
    return callProtectedRpc(
      "get_my_project_status",
      {
        p_course_id: cid,
        p_class_id: classId,
        p_guest_token: guestTokenParam()
      },
      "Offline — could not load your term project right now."
    );
  }

  async function getProjectStepDataset(classId, stepId) {
    requireAppAccess("Enter your class code to load your project dataset.");
    const effectiveClassId = classId || getActiveClassId();
    return callProtectedRpc(
      "get_project_step_dataset",
      {
        p_class_id: effectiveClassId ? String(effectiveClassId) : null,
        p_step_id: String(stepId || "").trim(),
        p_guest_token: guestTokenParam()
      },
      "Offline — could not load your dataset right now."
    );
  }

  async function submitProjectStep(classId, stepId, output, ops = null) {
    requireAppAccess("Enter your class code to submit this project step.");
    const effectiveClassId = classId || getActiveClassId();
    const opsNum = (ops === null || ops === undefined || ops === "") ? null : Number(ops);
    const opsVal = opsNum !== null && Number.isFinite(opsNum) ? Math.max(0, Math.round(opsNum)) : null;
    const data = await callProtectedRpc(
      "submit_project_step",
      {
        p_class_id: effectiveClassId ? String(effectiveClassId) : null,
        p_step_id: String(stepId || "").trim(),
        p_output: output && typeof output === "object" ? output : {},
        p_ops: opsVal,
        p_guest_token: guestTokenParam()
      },
      "Offline — could not submit your project step right now."
    );
    if (data && data.ok && globalThis.PQ && typeof PQ.emit === "function") {
      try { PQ.emit("project-updated", data); } catch {}
    }
    return data;
  }

  async function submitProjectDataDrop(dropId, output, ops = null) {
    requireAppAccess("Enter your class code to submit your live data drop.");
    const opsNum = (ops === null || ops === undefined || ops === "") ? null : Number(ops);
    const opsVal = opsNum !== null && Number.isFinite(opsNum) ? Math.max(0, Math.round(opsNum)) : null;
    const data = await callProtectedRpc(
      "submit_project_data_drop",
      {
        p_drop_id: String(dropId || "").trim(),
        p_output: output && typeof output === "object" ? output : {},
        p_ops: opsVal,
        p_guest_token: guestTokenParam()
      },
      "Offline — could not submit your live data drop right now."
    );
    if (data && data.ok && globalThis.PQ && typeof PQ.emit === "function") {
      try { PQ.emit("project-updated", data); } catch {}
    }
    return data;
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
    const identified = !!((session && session.user) || isRosterStudent());
    if (!client || !identified) {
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
    const targetCid = resolveEffectiveCourseId(payload.courseId || payload.course_id);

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

    const inflightKey = targetCid + "|" + cleanId + "|" + (cleanVariant || "");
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
          p_metadata: sanitizeClaimMetadata(payload.metadata),
          p_course_id: targetCid,
          p_guest_token: guestTokenParam()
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
    const identified = !!((session && session.user) || isRosterStudent());
    if (!client || !identified) {
      return { ok: false, guest: true, code: "GUEST_LOCAL", awarded: false, awarded_xp: 0 };
    }

    const targetCid = resolveEffectiveCourseId(payload && (payload.courseId || payload.course_id));
    const targetClassId = (payload && (payload.classId || payload.class_id))
      ? String(payload.classId || payload.class_id)
      : getActiveClassId(targetCid);
    const explicitAttemptId = payload && (payload.attemptId || payload.attempt_id) ? String(payload.attemptId || payload.attempt_id) : null;
    const explicitAttemptNonce = payload && (payload.attemptNonce || payload.attempt_nonce) ? String(payload.attemptNonce || payload.attempt_nonce) : null;
    const cachedAttempt = (!explicitAttemptId && !explicitAttemptNonce) ? getCachedAttempt(norm.activity_id) : null;
    const attemptId = explicitAttemptId || (cachedAttempt ? cachedAttempt.attempt_id : null);
    const attemptNonce = explicitAttemptNonce || (cachedAttempt ? cachedAttempt.nonce : null);

    const dedupKey = targetCid + "|" + claimKeyOf(norm);
    if (inFlightClaims.has(dedupKey)) {
      return inFlightClaims.get(dedupKey);
    }

    const runPromise = (async () => {
      if (isBrowserOffline()) {
        enqueuePendingClaim(norm, targetCid);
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
          p_attempt_nonce: attemptNonce,
          p_course_id: targetCid,
          p_class_id: targetClassId,
          p_guest_token: guestTokenParam()
        });

        if (res.error) {
          if (isNetworkError(res.error)) {
            enqueuePendingClaim(norm, targetCid);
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

        const rawClaimKey = claimKeyOf(norm);
        if (data && data.ok === false && PERMANENT_ATTEMPT_REJECTION_CODES.has(data.code)) {
          clearAttemptEverywhere(data.activity_id);
          removePendingClaimByKey(rawClaimKey, targetCid);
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
          removePendingClaimByKey(rawClaimKey, targetCid);
          syncServerMetricsIntoState(data);
        }
        return data;
      } catch (err) {
        if (isNetworkError(err)) {
          enqueuePendingClaim(norm, targetCid);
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

  async function syncGuestRewardClaims(claims, guestToken, courseIdOverride) {
    if (isTeacher()) {
      return { ok: true, demo: true, accepted_count: 0, skipped_duplicates: 0, added_xp: 0 };
    }
    requireSignedIn("Sign in with Google to sync guest rewards.");
    const targetCid = resolveEffectiveCourseId(courseIdOverride);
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
          p_guest_token: guestToken ? String(guestToken) : null,
          p_course_id: targetCid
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
    const canFlush = !!((session && session.user && roleReady) || isRosterStudent());
    if (!client || !canFlush || isTeacher() || isBrowserOffline()) {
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
  // Teacher-Only Class Management, Roster, Vault & Dashboard Methods
  // -------------------------------------------------------------------------

  async function teacherGetClassOverview(courseId) {
    requireTeacher();
    const cid = courseId ? normalizeCourseId(courseId) : null;
    const params = cid ? { p_course_id: cid } : {};
    return callProtectedRpc(
      "teacher_get_class_overview",
      params,
      "Offline — could not load class overview right now."
    );
  }

  async function teacherCreateClass(courseIdOrOpts, displayName, academicYear, signInMethod, initialCode) {
    requireTeacher();
    const opts = (courseIdOrOpts && typeof courseIdOrOpts === "object")
      ? courseIdOrOpts
      : {
          courseId: courseIdOrOpts,
          displayName,
          academicYear,
          signInMethod,
          initialCode
        };
    const cid = normalizeCourseId(opts.courseId || opts.course_id || activeCourseId) || "cp1";
    const dName = String(opts.displayName ?? opts.display_name ?? "").trim();
    const aYear = String(opts.academicYear ?? opts.academic_year ?? "").trim();
    const rawMethod = String(opts.signInMethod ?? opts.sign_in_method ?? "pin").trim().toLowerCase();
    const method = (rawMethod === "google" || rawMethod === "both" || rawMethod === "pin") ? rawMethod : "pin";
    const initCode = opts.initialCode ?? opts.initial_code;
    const cleanCode = initCode != null && String(initCode).trim() ? String(initCode).trim() : null;
    return callProtectedRpc(
      "teacher_create_class",
      {
        p_course_id: cid,
        p_display_name: dName,
        p_academic_year: aYear,
        p_sign_in_method: method,
        p_initial_code: cleanCode
      },
      "Offline — could not create the class right now."
    );
  }

  async function teacherSetClassSignInMethod(classId, method) {
    requireTeacher();
    const clean = String(method || "pin").trim().toLowerCase();
    const valid = (clean === "google" || clean === "both" || clean === "pin") ? clean : "pin";
    return callProtectedRpc(
      "teacher_set_class_signin_method",
      {
        p_class_id: String(classId),
        p_method: valid
      },
      "Offline — could not update the class sign-in method right now."
    );
  }

  async function teacherGetReviewGrants(classId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_get_review_grants",
      {
        p_class_id: String(classId)
      },
      "Offline — could not load review access right now."
    );
  }

  async function teacherSetReviewGrant(classId, targetCourseId, enabled = true) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_set_review_grant",
      {
        p_class_id: String(classId),
        p_target_course_id: normalizeCourseId(targetCourseId) || String(targetCourseId || ""),
        p_enabled: !!enabled
      },
      "Offline — could not update review access right now."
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
      { p_class_id: String(classId) },
      "Offline — could not deactivate class codes right now."
    );
  }

  async function teacherRevokeGuestGrants(classId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_revoke_guest_grants",
      { p_class_id: String(classId) },
      "Offline — could not revoke active guest passes right now."
    );
  }

  async function teacherImportRoster(classId, rows, replace) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_import_roster",
      {
        p_class_id: String(classId),
        p_rows: Array.isArray(rows) ? rows : [],
        p_replace: !!replace
      },
      "Offline — could not import the class list right now."
    );
  }

  async function teacherGetRoster(classId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_get_roster",
      { p_class_id: String(classId) },
      "Offline — could not load the class list right now."
    );
  }

  async function teacherResetRosterPins(classId, studentNos) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_reset_roster_pins",
      {
        p_class_id: String(classId),
        p_student_nos: Array.isArray(studentNos) && studentNos.length ? studentNos : null
      },
      "Offline — could not reset student PINs right now."
    );
  }

  async function teacherSetRosterRequired(classId, required) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_set_roster_required",
      {
        p_class_id: String(classId),
        p_required: !!required
      },
      "Offline — could not update class PIN requirement right now."
    );
  }

  async function teacherDeleteRoster(classId, confirmText) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_delete_roster",
      {
        p_class_id: String(classId),
        p_confirm: String(confirmText == null ? "" : confirmText)
      },
      "Offline — could not delete the class list right now."
    );
  }

  async function teacherGetClassProgress(classId, courseId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_get_class_progress",
      {
        p_class_id: classId ? String(classId) : null,
        p_course_id: courseId ? normalizeCourseId(courseId) : resolveEffectiveCourseId()
      },
      "Offline — could not load class progress right now."
    );
  }

  async function teacherSetClassCalendar(classId, calendarPayload) {
    requireTeacher();
    const data = await callProtectedRpc(
      "teacher_set_class_calendar",
      {
        p_class_id: String(classId),
        p_calendar: calendarPayload && typeof calendarPayload === "object" ? calendarPayload : {}
      },
      "Offline — could not save the course calendar right now."
    );
    if (data && data.ok) {
      clearPacingCache(data.course_id || activeCourseId);
    }
    return data;
  }

  async function teacherSetCheckpointPolicy(classId, policyPayload) {
    requireTeacher();
    const data = await callProtectedRpc(
      "teacher_set_checkpoint_policy",
      {
        p_class_id: String(classId),
        p_policy: policyPayload && typeof policyPayload === "object" ? policyPayload : {}
      },
      "Offline — could not save the checkpoint policy right now."
    );
    if (data && data.ok) {
      clearPacingCache(data.course_id || activeCourseId);
    }
    return data;
  }

  async function teacherSetCheckpointExcused(classId, studentId, week, excused, reason = null) {
    requireTeacher();
    const cleanReason = reason == null || String(reason).trim() === "" ? null : String(reason).trim();
    return callProtectedRpc(
      "teacher_set_checkpoint_excused",
      {
        p_class_id: String(classId),
        p_student_id: String(studentId),
        p_week: Math.max(1, Math.round(Number(week) || 1)),
        p_excused: !!excused,
        p_reason: cleanReason
      },
      "Offline — could not update checkpoint excuse right now."
    );
  }

  async function teacherGetClassPacingGrid(classId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_get_class_pacing_grid",
      {
        p_class_id: String(classId)
      },
      "Offline — could not load class pacing and grades right now."
    );
  }

  // -------------------------------------------------------------------------
  // Step 7: Term Projects — Teacher-Only RPC Wrappers
  // -------------------------------------------------------------------------

  async function teacherSetProjectPolicy(classId, policyPayload) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_set_project_policy",
      {
        p_class_id: String(classId),
        p_policy: policyPayload && typeof policyPayload === "object" ? policyPayload : {}
      },
      "Offline — could not save the project grading policy right now."
    );
  }

  async function teacherAssignProjectsRandom(classId, projectSlugs = null, reassignExisting = false) {
    requireTeacher();
    let slugs = projectSlugs;
    let reassign = reassignExisting;
    if (projectSlugs && typeof projectSlugs === "object" && !Array.isArray(projectSlugs)) {
      slugs = projectSlugs.projectSlugs ?? projectSlugs.project_slugs ?? null;
      reassign = projectSlugs.reassignExisting ?? projectSlugs.reassign_existing ?? false;
    } else if (typeof projectSlugs === "boolean") {
      reassign = projectSlugs;
      slugs = null;
    }
    const cleanSlugs = Array.isArray(slugs) && slugs.length
      ? slugs.map((s) => String(s || "").trim()).filter(Boolean)
      : null;
    return callProtectedRpc(
      "teacher_assign_projects_random",
      {
        p_class_id: String(classId),
        p_project_slugs: cleanSlugs,
        p_reassign_existing: !!reassign
      },
      "Offline — could not assign projects right now."
    );
  }

  async function teacherAssignStudentProject(classId, studentId, projectSlug, variantIndex = null) {
    requireTeacher();
    const rawVar = (variantIndex === null || variantIndex === undefined || variantIndex === "") ? null : Number(variantIndex);
    const vIdx = rawVar !== null && Number.isFinite(rawVar) ? Math.max(0, Math.round(rawVar)) : null;
    return callProtectedRpc(
      "teacher_assign_student_project",
      {
        p_class_id: String(classId),
        p_student_id: String(studentId),
        p_project_slug: String(projectSlug || "").trim(),
        p_variant_index: vIdx
      },
      "Offline — could not assign the student project right now."
    );
  }

  async function teacherDrawDemoStudents(classId, count = 3, week = null, sessionLabel = null) {
    requireTeacher();
    let c = count;
    let wk = week;
    let lbl = sessionLabel;
    if (count && typeof count === "object") {
      c = count.count ?? 3;
      wk = count.week ?? null;
      lbl = count.sessionLabel ?? count.session_label ?? null;
    }
    const countVal = Math.max(1, Math.round(Number(c) || 3));
    const wkNum = (wk === null || wk === undefined || wk === "") ? null : Number(wk);
    const wkVal = wkNum !== null && Number.isFinite(wkNum) && wkNum >= 1 ? Math.round(wkNum) : null;
    const cleanLbl = lbl == null || String(lbl).trim() === "" ? null : String(lbl).trim();
    return callProtectedRpc(
      "teacher_draw_demo_students",
      {
        p_class_id: String(classId),
        p_count: countVal,
        p_week: wkVal,
        p_session_label: cleanLbl
      },
      "Offline — could not draw demo students right now."
    );
  }

  async function teacherMarkDemoAbsentAndRedraw(drawId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_mark_demo_absent_and_redraw",
      {
        p_draw_id: String(drawId)
      },
      "Offline — could not mark absent and redraw right now."
    );
  }

  async function teacherScoreDemo(drawId, score, note = null) {
    requireTeacher();
    const cleanNote = note == null || String(note).trim() === "" ? null : String(note).trim();
    return callProtectedRpc(
      "teacher_score_demo",
      {
        p_draw_id: String(drawId),
        p_score: Math.round(Number(score)),
        p_note: cleanNote
      },
      "Offline — could not save the demo score right now."
    );
  }

  async function teacherReleaseDataDrop(classId, studentId, phase) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_release_data_drop",
      {
        p_class_id: String(classId),
        p_student_id: String(studentId),
        p_phase: String(phase || "").trim().toLowerCase()
      },
      "Offline — could not release the unseen dataset right now."
    );
  }

  async function teacherScoreDataDrop(dropId, liveChangeTask, liveChangeStatus, score, passed, note = null) {
    requireTeacher();
    let task = liveChangeTask;
    let status = liveChangeStatus;
    let sc = score;
    let pass = passed;
    let nt = note;
    if (liveChangeTask && typeof liveChangeTask === "object") {
      task = liveChangeTask.liveChangeTask ?? liveChangeTask.live_change_task ?? null;
      status = liveChangeTask.liveChangeStatus ?? liveChangeTask.live_change_status ?? null;
      sc = liveChangeTask.score ?? liveChangeTask.presentation_score ?? 0;
      pass = liveChangeTask.passed ?? liveChangeTask.presentation_passed ?? false;
      nt = liveChangeTask.note ?? liveChangeTask.teacher_note ?? null;
    }
    const cleanTask = task == null || String(task).trim() === "" ? null : String(task).trim();
    const cleanStatus = status == null || String(status).trim() === "" ? null : String(status).trim().toLowerCase();
    const scoreNum = Number(sc);
    const scoreVal = Number.isFinite(scoreNum) ? Math.max(0, Math.min(100, scoreNum)) : 0;
    const cleanNote = nt == null || String(nt).trim() === "" ? null : String(nt).trim();
    return callProtectedRpc(
      "teacher_score_data_drop",
      {
        p_drop_id: String(dropId),
        p_live_change_task: cleanTask,
        p_live_change_status: cleanStatus,
        p_score: scoreVal,
        p_passed: !!pass,
        p_note: cleanNote
      },
      "Offline — could not save the presentation result right now."
    );
  }

  async function teacherGetProjectGrid(classId) {
    requireTeacher();
    return callProtectedRpc(
      "teacher_get_project_grid",
      {
        p_class_id: String(classId)
      },
      "Offline — could not load the project grid right now."
    );
  }

  async function getClassProgress(opts) {
    requireTeacher();
    const classId = opts && opts.classId ? String(opts.classId) : null;
    const courseId = opts && opts.courseId ? normalizeCourseId(opts.courseId) : resolveEffectiveCourseId();
    try {
      const rpcRes = await client.rpc("teacher_get_class_progress", {
        p_class_id: classId,
        p_course_id: courseId
      });
      if (!rpcRes.error && rpcRes.data) {
        if (Array.isArray(rpcRes.data)) return rpcRes.data;
        if (Array.isArray(rpcRes.data.rows)) return rpcRes.data.rows;
        if (Array.isArray(rpcRes.data.students)) return rpcRes.data.students;
        if (Array.isArray(rpcRes.data.progress)) return rpcRes.data.progress;
      }
    } catch (err) {
      if (!isRpcMissingError(err) && isNetworkError(err)) throw err;
    }
    const res = await client
      .from("player_progress")
      .select("student_id,course_id,state,updated_at")
      .order("updated_at", { ascending: false });
    if (!res.error) {
      return (res.data || []).filter((row) => !courseId || !row.course_id || normalizeCourseId(row.course_id) === courseId);
    }
    const legacyRes = await client
      .from("player_progress")
      .select("user_id,state,updated_at")
      .order("updated_at", { ascending: false });
    if (legacyRes.error) throw legacyRes.error;
    const myUid = session.user.id;
    return (legacyRes.data || []).filter((row) => row && row.user_id !== myUid);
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

  async function getVaultStatus(courseId) {
    requireTeacher();
    const cid = courseId ? normalizeCourseId(courseId) : null;
    const res = await client.rpc("get_vault_status", cid ? { p_course_id: cid } : {});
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
    } else if (accessState === "guest" && !isRosterStudent()) {
      const badge = document.createElement("span");
      badge.className = "pq-cloud-badge pq-cloud-badge-guest";
      badge.textContent = "Guest";
      head.appendChild(badge);
    }

    const st = document.createElement("div");
    st.className = "pq-cloud-status";
    st.setAttribute("aria-live", "polite");
    st.setAttribute("aria-atomic", "true");

    if (isRosterStudent()) {
      const fName = (guestGrantMeta && guestGrantMeta.fullName) || "";
      const sNo = (guestGrantMeta && guestGrantMeta.studentNo) || "";
      title.textContent = fName && sNo ? (fName + " · " + sNo) : (fName || sNo || "Student");
      st.textContent = statusText || "✓ Saved";
      main.append(head, st);
      box.appendChild(main);

      const out = document.createElement("button");
      out.className = "pq-signout";
      out.type = "button";
      out.textContent = "Sign out";
      out.addEventListener("click", () => signOut());
      box.appendChild(out);
    } else if (accessState === "guest") {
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
        const key = coreKey();
        const stored = readJson(key);
        if (stored && typeof stored === "object") {
          applyAuthoritativeMetricsToStateObj(stored, metrics);
          writeJson(key, stored);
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
    const targetCid = resolveEffectiveCourseId(opts && opts.courseId);
    writeJson(coreKey(targetCid), state);
    if (!globalThis.PQ || !PQ.State || typeof PQ.State.restore !== "function" || typeof PQ.pack !== "function") {
      pendingRestoredState = { courseId: targetCid, state: cloneState(state) };
      return;
    }
    if (activeCourseId && targetCid !== activeCourseId) {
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
      removeKey(coreKey());
      removeKey(guestStateKey());
    }
  }

  async function fetchCloud(uid, cid) {
    const targetCid = resolveEffectiveCourseId(cid);
    const serverRes = await fetchServerCourseProgress(targetCid);
    if (serverRes.supported && serverRes.data) {
      if (!serverRes.data.ok) {
        if (serverRes.data.code === "CLASS_REQUIRED") return null;
        throw new Error(serverRes.data.error || "Could not load course progress.");
      }
      if (serverRes.data.state_version != null) {
        setVersionForCourse(targetCid, Number(serverRes.data.state_version));
      } else {
        setVersionForCourse(targetCid, null);
      }
      const st = serverRes.data.state && typeof serverRes.data.state === "object"
        ? cloneState(serverRes.data.state)
        : {};
      const metrics = extractAuthoritativeMetrics(serverRes.data);
      if (metrics) applyAuthoritativeMetricsToStateObj(st, metrics);
      const hasContent = meaningful(st) || hasHelpPrefs(st) || Object.keys(st).length > 0;
      if (!hasContent && serverRes.data.state_version == null && !serverRes.data.updated_at) {
        return null;
      }
      return {
        ...serverRes.data,
        state: st
      };
    }

    // Legacy Step 1 mock fallback (pre-Step 2 table shape)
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
      setVersionForCourse(targetCid, Number(row.state_version));
    } else if (!row) {
      setVersionForCourse(targetCid, null);
    }
    if (row && row.state && typeof row.state === "object") {
      const metrics = extractAuthoritativeMetrics(row);
      if (metrics) {
        row.state = applyAuthoritativeMetricsToStateObj(cloneState(row.state), metrics);
      }
    }
    return row;
  }

  async function pushCloud(state, cid) {
    if (!session || !session.user || !client || isTeacher() || !roleReady) return;
    const uid = session.user.id;
    const targetCid = resolveEffectiveCourseId(cid);
    let payload = cloneState(state || snapshot(targetCid));

    writeUserLocal(uid, payload, Date.now(), targetCid);
    markDirty(uid, true, targetCid);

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
      let expectedVer = getVersionForCourse(targetCid);
      let res = await client.rpc("save_player_progress", {
        p_state: payload,
        p_expected_version: expectedVer,
        p_course_id: targetCid,
        p_guest_token: null
      });

      if (res.error) throw res.error;

      let data = res.data || null;
      if (data && data.demo === true) {
        return;
      }

      if (data && data.ok === false && data.code === "VERSION_CONFLICT") {
        setSyncState("conflict-retry", "Syncing changes from another tab…", "local");
        if (data.state_version != null) {
          expectedVer = Number(data.state_version);
          setVersionForCourse(targetCid, expectedVer);
        }
        const serverState = data.server_state && typeof data.server_state === "object" ? data.server_state : {};
        payload = mergeConflictState(serverState, payload);

        res = await client.rpc("save_player_progress", {
          p_state: payload,
          p_expected_version: expectedVer,
          p_course_id: targetCid,
          p_guest_token: null
        });
        if (res.error) throw res.error;
        data = res.data || null;

        if (!data || data.ok === false) {
          throw Object.assign(
            new Error((data && data.error) || "Progress version conflict after retry."),
            { code: (data && data.code) || "VERSION_CONFLICT" }
          );
        }

        const mergedMetrics = extractAuthoritativeMetrics(data);
        if (mergedMetrics) {
          applyAuthoritativeMetricsToStateObj(payload, mergedMetrics);
        }
        if (targetCid === resolveEffectiveCourseId()) {
          restoreState(payload, { trustedRemote: true, courseId: targetCid });
        }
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
        setVersionForCourse(targetCid, Number(data.state_version));
      }

      const syncedMetrics = syncServerMetricsIntoState(data);
      if (syncedMetrics) {
        applyAuthoritativeMetricsToStateObj(payload, syncedMetrics);
      }

      const now = Date.now();
      writeUserLocal(uid, payload, now, targetCid);
      markDirty(uid, false, targetCid);
      clearTimeout(retryTimer);
      retryBackoffMs = 8000;
      try { localStorage.setItem(ACTIVE_USER_KEY, uid); } catch {}

      const needsClass = !!(classReady && classStatus && classStatus.enrollment_required && !isEnrolled());
      setSyncState(
        "synced",
        needsClass ? "Class code required" : "✓ Synced",
        needsClass ? "warn" : "ok"
      );

      if (readPendingClaims(targetCid).length > 0) {
        flushPendingClaims().catch(() => {});
      }
    } catch (err) {
      console.error("PyQuest cloud save failed", err);
      writeUserLocal(uid, payload, Date.now(), targetCid);
      markDirty(uid, true, targetCid);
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
  // App Attachment (idempotent across course switches)
  // -------------------------------------------------------------------------

  function attachApp() {
    if (globalThis.PQ && PQ.State && PQ.on && !appAttached) {
      appAttached = true;

      if (pendingRestoredState && !isTeacher()) {
        const pending = pendingRestoredState;
        pendingRestoredState = null;
        const curCid = resolveEffectiveCourseId();
        const pendingState = pending && typeof pending === "object" && pending.state ? pending.state : pending;
        const pendingCid = pending && typeof pending === "object" && pending.courseId ? pending.courseId : null;
        if (pendingState && typeof pendingState === "object" && (!pendingCid || pendingCid === curCid)) {
          restoreState(pendingState, { trustedRemote: true, courseId: pendingCid || curCid });
        }
      } else if (accessState === "guest" && !isRosterStudent()) {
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
        } else if (isRosterStudent()) {
          scheduleRosterSync();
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
          status: getClassStatus(),
          enrolledCourses: getEnrolledCourses(),
          reviewCourses: getReviewCourses()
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
    lastKnownVersionByCourse.clear();
    pendingGoogleLink = null;
    inFlightClaims.clear();
    activeAttempts.clear();
    inFlightAttempts.clear();
    syncStatus = "idle";
    clearTimeout(syncTimer);
    clearTimeout(rosterSyncTimer);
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
        if (!isRosterStudent()) {
          const savedGuest = readGuestProgress(guestGrantMeta && guestGrantMeta.courseId);
          if (savedGuest && (meaningful(savedGuest) || hasHelpPrefs(savedGuest))) {
            writeJson(coreKey(guestGrantMeta && guestGrantMeta.courseId), savedGuest);
            if (globalThis.PQ && PQ.State) {
              restoreState(savedGuest, { courseId: guestGrantMeta && guestGrantMeta.courseId });
            }
          }
          setStatus("Progress saved on this device", "local");
        } else {
          // Shared lab PC hygiene: pull authoritative server progress for this PIN student
          const targetCid = resolveEffectiveCourseId(guestGrantMeta && guestGrantMeta.courseId);
          await loadCourseProgress(targetCid).catch(() => {});
          if (gen !== reconcileGen) return;
          setStatus("✓ Saved", "ok");
        }
        setAccessState("guest", true);
      } else {
        activeGuestToken = null;
        guestGrantMeta = null;
        setStatus("Class pass expired", "warn");
        setAccessState("expired", true);
      }
    } catch (err) {
      if (gen !== reconcileGen) return;
      console.warn("PyQuest guest grant verification failed", err);
      activeGuestToken = null;
      guestGrantMeta = null;
      setStatus("Could not verify class pass", "warn");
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
    lastKnownVersionByCourse.clear();

    publishRole("student", false);
    publishClassStatus(null, false);
    setStatus("Checking account role…", "local");

    const oauthRet = readOAuthReturn();
    if (oauthRet && oauthRet.hash) {
      pendingReturnHash = oauthRet.hash;
    }
    if (oauthRet && oauthRet.courseId && !activeCourseId) {
      activeCourseId = oauthRet.courseId;
    }
    const isLinkingFromPin = !!(oauthRet && oauthRet.linkRoster);
    if (isLinkingFromPin) {
      pendingGoogleLink = {
        studentNo: oauthRet.linkStudentNo || "",
        courseId: oauthRet.courseId || activeCourseId || null
      };
      if (!pendingReturnHash) pendingReturnHash = "#profile";
      removeSessionKey(OAUTH_RETURN_KEY);
    }

    const storedGrant = readStoredGuestGrant();
    const guestTokenCandidate = isLinkingFromPin
      ? null
      : (
          (!isRosterStudent() && activeGuestToken) ||
          (oauthRet && oauthRet.guestToken) ||
          (storedGrant && !storedGrant.roster && storedGrant.token) ||
          null
        );

    const resolvedRole = await fetchRole(uid);
    if (gen !== reconcileGen) return;

    publishRole(resolvedRole, true);
    reconciledUid = uid;
    activeReconcileUid = null;

    // Teacher accounts bypass class codes & never sync to player_progress.
    if (resolvedRole === "teacher") {
      clearTimeout(syncTimer);
      clearTimeout(rosterSyncTimer);
      clearTimeout(retryTimer);
      pendingSync = false;
      pendingGoogleLink = null;
      activeGuestToken = null;
      guestGrantMeta = null;
      removeSessionKey(OAUTH_RETURN_KEY);
      const classRes = await fetchClassStatus("teacher");
      if (gen !== reconcileGen) return;
      publishClassStatus(classRes.data, classRes.ok);
      setStatus("✓ Teacher mode · demo-safe", "ok");
      setAccessState("teacher", true);
      return;
    }

    // Student account: check class status & auto-join pending class code or claim anonymous guest pass
    let classRes = await fetchClassStatus("student");
    if (gen !== reconcileGen) return;

    if (
      pendingGoogleLink &&
      classRes &&
      classRes.ok &&
      classRes.data &&
      classRes.data.student_no &&
      (!pendingGoogleLink.studentNo ||
        String(classRes.data.student_no).toUpperCase() === String(pendingGoogleLink.studentNo).toUpperCase())
    ) {
      // Already linked to this student number!
      pendingGoogleLink = null;
      removeKey(GUEST_GRANT_KEY);
      activeGuestToken = null;
      guestGrantMeta = null;
    }

    if (oauthRet && oauthRet.pendingClassCode) {
      const codeToJoin = oauthRet.pendingClassCode;
      removeSessionKey(OAUTH_RETURN_KEY);
      try {
        const joinRes = await client.rpc("join_class_with_code", { p_code: codeToJoin });
        if (gen !== reconcileGen) return;
        if (joinRes && !joinRes.error && joinRes.data && joinRes.data.ok && joinRes.data.enrolled) {
          classRes = await fetchClassStatus("student");
          if (gen !== reconcileGen) return;
        } else if (joinRes && joinRes.error && isRpcMissingError(joinRes.error)) {
          const enterRes = await client.rpc("enter_class_with_code", { p_code: codeToJoin, p_client_id: null });
          if (gen !== reconcileGen) return;
          if (enterRes && !enterRes.error && enterRes.data && enterRes.data.ok && enterRes.data.enrolled) {
            classRes = await fetchClassStatus("student");
            if (gen !== reconcileGen) return;
          }
        }
      } catch (err) {
        console.warn("PyQuest pending class-code join warning", err);
      }
    }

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
      removeKey(GUEST_GRANT_KEY);
      activeGuestToken = null;
      guestGrantMeta = null;
    }

    publishClassStatus(classRes.data, classRes.ok);

    const reconcileCid = resolveEffectiveCourseId();
    setStatus("Checking cloud save…", "local");

    let cloudRow = null;
    try {
      cloudRow = await fetchCloud(uid, reconcileCid);
    } catch (err) {
      if (gen !== reconcileGen) return;
      console.error("PyQuest cloud load failed", err);
      const local = readUserLocal(uid, reconcileCid);
      if (local && local.state) {
        restoreState(local.state, { courseId: reconcileCid });
      }
      setSyncState("offline-retry", "Offline — local changes saved, will retry", "warn");
      scheduleRetry();
      setAccessState(isEnrolled() ? "student" : "signed_in_no_class", true);
      return;
    }

    if (gen !== reconcileGen) return;

    const specific = readUserLocal(uid, reconcileCid);
    const hasDirtyLocal = isDirty(uid, reconcileCid);
    const activeUser = (() => {
      try { return localStorage.getItem(ACTIVE_USER_KEY); } catch { return null; }
    })();

    let cloudBase = null;
    let shouldUpload = false;

    if (hasDirtyLocal && specific && specific.state) {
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
      const curSnap = snapshot(reconcileCid);
      if (meaningful(curSnap)) {
        cloudBase = curSnap;
        shouldUpload = true;
      }
    }

    let guestProgress = isLinkingFromPin ? null : readGuestProgress(reconcileCid);
    if (!isLinkingFromPin && !meaningful(guestProgress) && !hasHelpPrefs(guestProgress) && guestTokenCandidate) {
      const browserSnap = snapshot(reconcileCid);
      if (!activeUser && (meaningful(browserSnap) || hasHelpPrefs(browserSnap))) {
        guestProgress = browserSnap;
      }
    }

    const storedGuestClaims = isLinkingFromPin ? [] : getGuestClaims(reconcileCid);
    const legacyGuestClaims = guestProgress ? extractLegacyGuestClaims(guestProgress, storedGuestClaims) : [];
    const guestClaimsToSync = [...storedGuestClaims, ...legacyGuestClaims];

    let chosen = null;
    const hasGuestToMerge = !isLinkingFromPin && !!(
      (guestProgress && (meaningful(guestProgress) || hasHelpPrefs(guestProgress))) ||
      guestClaimsToSync.length > 0
    );

    if (hasGuestToMerge) {
      chosen = mergeGuestIntoCloud(cloudBase || {}, guestProgress || {});
      shouldUpload = true;

      const curRecent = readJson(recentKey(reconcileCid));
      if (curRecent && typeof curRecent === "object") {
        const mergedRecent = mergeRecentStores(
          (cloudBase && cloudBase.recentHistory) || {},
          curRecent
        );
        writeJson(recentKey(reconcileCid), mergedRecent);
        chosen.recentHistory = mergedRecent;
      }

      if (guestClaimsToSync.length > 0 && isEnrolled()) {
        try {
          const syncRes = await syncGuestRewardClaims(guestClaimsToSync, guestTokenCandidate);
          if (gen !== reconcileGen) return;
          if (syncRes && syncRes.ok) {
            const metrics = extractAuthoritativeMetrics(syncRes);
            if (metrics) {
              applyAuthoritativeMetricsToStateObj(chosen, metrics);
            }
            clearGuestClaims(reconcileCid);
          } else {
            for (const c of guestClaimsToSync) enqueuePendingClaim(c, reconcileCid);
            clearGuestClaims(reconcileCid);
          }
        } catch (err) {
          console.warn("PyQuest guest reward claims sync deferred:", err);
          for (const c of guestClaimsToSync) enqueuePendingClaim(c, reconcileCid);
          clearGuestClaims(reconcileCid);
        }
      } else if (guestClaimsToSync.length > 0) {
        for (const c of guestClaimsToSync) enqueuePendingClaim(c, reconcileCid);
        clearGuestClaims(reconcileCid);
      } else {
        clearGuestClaims(reconcileCid);
      }

      removeKey(guestStateKey(reconcileCid));
      removeKey(GUEST_GRANT_KEY);
      activeGuestToken = null;
      guestGrantMeta = null;
    } else if (cloudBase) {
      chosen = cloneState(cloudBase);
      if (chosen.recentHistory && typeof chosen.recentHistory === "object") {
        const mergedRecent = mergeRecentStores(chosen.recentHistory, readJson(recentKey(reconcileCid)) || {});
        writeJson(recentKey(reconcileCid), mergedRecent);
      }
    } else {
      resetState();
      chosen = snapshot(reconcileCid);
      shouldUpload = true;
    }

    if (gen !== reconcileGen) return;

    chosen = cloneState(chosen);
    if (!chosen.name) chosen.name = googleName(user);

    restoreState(chosen, { trustedRemote: true, courseId: reconcileCid });
    writeUserLocal(uid, chosen, cloudRow && cloudRow.updated_at ? Date.parse(cloudRow.updated_at) : Date.now(), reconcileCid);
    try { localStorage.setItem(ACTIVE_USER_KEY, uid); } catch {}

    const nextState = isEnrolled() ? "student" : "signed_in_no_class";

    if (nextState === "student" && readPendingClaims(reconcileCid).length > 0) {
      await flushPendingClaims().catch(() => {});
      if (gen !== reconcileGen) return;
      chosen = snapshot(reconcileCid);
    }

    if (shouldUpload && nextState === "student") {
      await pushCloud(chosen, reconcileCid);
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
    if (!client) {
      setStatus("Backend not configured yet", "warn");
      return;
    }
    try {
      const currentHash = (opts && typeof opts.returnHash === "string")
        ? opts.returnHash
        : (location.hash || "");
      const linkRoster = !!(opts && opts.linkRoster);
      const linkStudentNo = (opts && typeof opts.linkStudentNo === "string" && opts.linkStudentNo.trim())
        ? opts.linkStudentNo.trim()
        : (linkRoster && guestGrantMeta && guestGrantMeta.studentNo ? guestGrantMeta.studentNo : "");
      const pendingClassCode = (opts && typeof opts.pendingClassCode === "string" && opts.pendingClassCode.trim())
        ? opts.pendingClassCode.trim()
        : null;

      if (!isTeacher() && !isRosterStudent() && !linkRoster) {
        const snap = snapshot();
        if (meaningful(snap) || hasHelpPrefs(snap)) {
          writeJson(coreKey(), snap);
          if (accessState === "guest" || readStoredGuestGrant()) {
            persistGuestProgress(snap);
          }
        }
      }

      const stored = readStoredGuestGrant();
      const guestToken = (!linkRoster && !isRosterStudent() && (activeGuestToken || (stored && !stored.roster && stored.token))) || null;
      writeSessionJson(OAUTH_RETURN_KEY, {
        hash: currentHash,
        guestToken,
        courseId: activeCourseId,
        pendingClassCode,
        linkRoster,
        linkStudentNo,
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
    const wasRoster = isRosterStudent();

    clearTimeout(syncTimer);
    clearTimeout(rosterSyncTimer);
    clearTimeout(retryTimer);
    pendingSync = false;
    rosterPendingSync = false;

    if (wasRoster && client && activeGuestToken && !isBrowserOffline()) {
      if (readPendingClaims().length > 0) {
        await flushPendingClaims().catch(() => {});
      }
      await pushRosterProgress(snapshot(), rosterDirtyCourseId || activeCourseId).catch(() => {});
    } else if (client && session && session.user && !wasTeacher && roleReady && !isBrowserOffline()) {
      if (readPendingClaims().length > 0) {
        await flushPendingClaims().catch(() => {});
      }
      const cur = snapshot();
      if (meaningful(cur) || isDirty(uid)) {
        writeUserLocal(uid, cur, Date.now());
        await pushCloud(cur);
      }
    }

    reconcileGen++;
    activeReconcileUid = null;
    reconciledUid = null;
    lastKnownVersion = null;
    lastKnownVersionByCourse.clear();
    clearPacingCache();
    pendingGoogleLink = null;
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

    session = null;
    activeGuestToken = null;
    guestGrantMeta = null;
    pendingReturnHash = "";
    pendingRestoredState = null;
    rosterDirtyCourseId = null;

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
      isRosterStudent,
      isRosterGuest: isRosterStudent,
      isIdentifiedStudent,
      getRosterIdentity,
      getStudentIdentity,
      getPendingGoogleLink,
      clearPendingGoogleLink,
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
      getLastKnownVersion: (cid) => (cid ? getVersionForCourse(cid) : lastKnownVersion),
      isBackendConfigured: () => backendConfigured,
      getPlatformName: () => platformName,
      getRedirectUrl: () => REDIRECT_URL,
      onAccessChange,
      consumeReturnHash,
      attachApp,
      mountUi: attachApp,
      // Multi-course scoping & course lists
      getActiveCourseId,
      setActiveCourseId,
      getActiveClassId,
      getEnrolledCourses,
      getReviewCourses,
      hasCourseAccess,
      isReviewOnlyCourse,
      getGrantingClassForReview,
      loadCourseProgress,
      // Auth, Class-Code, Roster PIN & Account Linking flows
      enterClassWithCode,
      enterClassWithRoster,
      linkGoogleWithPin,
      startLinkGoogleAccount,
      verifyGuestGrant,
      verifySessionToken: verifyGuestGrant,
      claimGuestGrant,
      joinClassWithCode,
      refreshClassStatus,
      signIn,
      signOut,
      syncNow: () => (isRosterStudent() ? pushRosterProgress(snapshot()) : pushCloud(snapshot())),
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
      // Step 3: Self-paced course calendar, server-graded checkpoints & placement diagnostics
      getMyCoursePacing,
      getCachedPacing,
      startCheckpointAttempt,
      submitCheckpointAttempt,
      submitPlacementDiagnostic,
      // Step 4: Cross-course review activity tracking
      recordReviewActivity,
      // Step 7: Term projects (student + live data drops)
      getMyProjectStatus,
      getProjectStepDataset,
      submitProjectStep,
      submitProjectDataDrop,
      // Teacher-only class management, roster, answer vault & dashboard wrappers
      teacherGetClassOverview,
      teacherCreateClass,
      teacherSetClassSignInMethod,
      teacherGetReviewGrants,
      teacherSetReviewGrant,
      teacherGetClassProgress,
      teacherSetClassCalendar,
      teacherSetCheckpointPolicy,
      teacherSetCheckpointExcused,
      teacherGetClassPacingGrid,
      // Step 7: Teacher project management, random demos & live data drops
      teacherSetProjectPolicy,
      teacherAssignProjectsRandom,
      teacherAssignStudentProject,
      teacherDrawDemoStudents,
      teacherMarkDemoAbsentAndRedraw,
      teacherScoreDemo,
      teacherReleaseDataDrop,
      teacherScoreDataDrop,
      teacherGetProjectGrid,
      teacherGetLeagueAnalytics,
      teacherRecomputeClassLeague,
      teacherRotateClassCode,
      teacherSetEnrollmentOpen,
      teacherDeactivateClassCodes,
      teacherRevokeGuestGrants,
      teacherImportRoster,
      teacherGetRoster,
      teacherResetRosterPins,
      teacherSetRosterRequired,
      teacherDeleteRoster,
      getTeacherAnswerKey,
      getAnswerKey: getTeacherAnswerKey,
      getTeacherGraderCase,
      getVaultStatus,
      getClassProgress,
      upsertAnswerKeys,
      upsertGraderCases
    };

    Object.defineProperties(api, {
      role: { get: getRole, enumerable: true, configurable: false },
      roleReady: { get: isRoleReady, enumerable: true, configurable: false },
      enrolled: { get: isEnrolled, enumerable: true, configurable: false },
      classReady: { get: isClassReady, enumerable: true, configurable: false },
      accessState: { get: getAccessState, enumerable: true, configurable: false },
      hasAccess: { get: hasAppAccess, enumerable: true, configurable: false },
      guest: { get: isGuest, enumerable: true, configurable: false },
      roster: { get: isRosterStudent, enumerable: true, configurable: false },
      syncStatus: { get: getSyncStatus, enumerable: true, configurable: false },
      activeCourseId: { get: getActiveCourseId, enumerable: true, configurable: false }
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
    const cfg = readPlatformConfig();
    platformName = cfg.platformName;
    if (globalThis.__PQ_BOOT__ && globalThis.__PQ_BOOT__.entryCourse) {
      activeCourseId = normalizeCourseId(globalThis.__PQ_BOOT__.entryCourse);
    }

    if (!cfg.supabaseUrl || !cfg.supabasePublishableKey) {
      backendConfigured = false;
      exposeApi();
      setStatus("Class code required", "local");
      setAccessState("no_access", true);
      return;
    }

    if (!globalThis.supabase || !globalThis.supabase.createClient) {
      backendConfigured = true;
      exposeApi();
      setStatus("Cloud library could not load", "error");
      setAccessState("no_access", true);
      return;
    }

    backendConfigured = true;
    client = globalThis.supabase.createClient(
      cfg.supabaseUrl,
      cfg.supabasePublishableKey,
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
      } else if (isRosterStudent()) {
        if (rosterDirtyCourseId) {
          pushRosterProgress(snapshot(rosterDirtyCourseId), rosterDirtyCourseId).catch(() => {});
        } else {
          setStatus("✓ Saved", "ok");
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
      } else if (isRosterStudent()) {
        setStatus("Offline — will save when back online", "warn");
      } else if (accessState === "guest") {
        setStatus("Offline — guest progress saved on this device", "warn");
      }
    });

    const flushOnHide = () => {
      if (isTeacher()) return;
      if (session && session.user && roleReady) {
        writeUserLocal(session.user.id, snapshot(), Date.now());
        markDirty(session.user.id, true);
        if (!isBrowserOffline()) scheduleSync(0);
      } else if (isRosterStudent()) {
        if (!isBrowserOffline()) {
          clearTimeout(rosterSyncTimer);
          rosterSyncTimer = null;
          pushRosterProgress(snapshot()).catch(() => {});
        }
      } else if (accessState === "guest") {
        persistGuestProgress(snapshot());
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushOnHide();
    });
    window.addEventListener("pagehide", flushOnHide);

    client.auth.onAuthStateChange((event, nextSession) => {
      setTimeout(() => {
        if (event === "SIGNED_OUT") {
          if (suppressSignOutScrub) return;
          const prevUid = session && session.user ? session.user.id : reconciledUid;
          reconcileGen++;
          activeReconcileUid = null;
          reconciledUid = null;
          lastKnownVersion = null;
          lastKnownVersionByCourse.clear();
          clearPacingCache();
          pendingGoogleLink = null;
          inFlightClaims.clear();
          activeAttempts.clear();
          inFlightAttempts.clear();
          syncStatus = "idle";
          clearTimeout(syncTimer);
          clearTimeout(rosterSyncTimer);
          clearTimeout(retryTimer);
          pendingSync = false;
          rosterPendingSync = false;
          session = null;
          activeGuestToken = null;
          guestGrantMeta = null;
          pendingReturnHash = "";
          pendingRestoredState = null;
          rosterDirtyCourseId = null;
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
