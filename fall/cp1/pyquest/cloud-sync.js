(() => {
  "use strict";

  const SUPABASE_URL = "https://szmiirytezrljptnoxlk.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_L5HlEh7pmNg7pgqOtWDd5A_22f0pOwO";
  const CORE_KEY = "pyquest-arena-v1";
  const ACTIVE_USER_KEY = "pyquest-cloud-active-user-v1";
  const USER_STATE_PREFIX = "pyquest-cloud-state-v1:";
  const USER_TS_PREFIX = "pyquest-cloud-ts-v1:";
  const REDIRECT_URL = location.origin + location.pathname;

  // Private closure state — never writable from console/globals.
  let client = null;
  let session = null;
  let role = "student";
  let roleReady = false;
  let applyingRemote = false;
  let syncTimer = null;
  let syncInFlight = false;
  let pendingSync = false;
  let reconcileGen = 0;
  let reconcileQueue = Promise.resolve();
  let activeReconcileUid = null;
  let reconciledUid = null;
  let statusText = "Local save only";
  let statusKind = "local";
  let ui = null;

  function cloneState(state) {
    return JSON.parse(JSON.stringify(state || {}));
  }

  function snapshot() {
    return cloneState(globalThis.PQ && PQ.State ? PQ.State.s : {});
  }

  function userStateKey(uid) {
    return USER_STATE_PREFIX + uid;
  }

  function userTsKey(uid) {
    return USER_TS_PREFIX + uid;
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

  function clearUserLocal(uid) {
    try {
      localStorage.removeItem(ACTIVE_USER_KEY);
      localStorage.removeItem(CORE_KEY);
      if (uid) {
        localStorage.removeItem(userStateKey(uid));
        localStorage.removeItem(userTsKey(uid));
      }
    } catch {}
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

  function meaningful(state) {
    if (!state || typeof state !== "object") return false;
    if ((Number(state.xp) || 0) > 0) return true;
    if (Object.keys(state.done || {}).length) return true;
    if (Object.keys(state.badges || {}).length) return true;
    if ((state.arena && ((state.arena.wins || 0) + (state.arena.losses || 0))) > 0) return true;
    if (Object.keys(state.bots || {}).length || Object.keys(state.golf || {}).length) return true;
    return false;
  }

  function googleName(user) {
    const m = (user && user.user_metadata) || {};
    return m.full_name || m.name || (user && user.email ? user.email.split("@")[0] : "");
  }

  function isTeacher() {
    return roleReady && role === "teacher";
  }

  function getRole() {
    return role;
  }

  function isRoleReady() {
    return roleReady;
  }

  function publishRole(nextRole, ready = true) {
    role = nextRole === "teacher" ? "teacher" : "student";
    roleReady = !!ready;
    renderUi();
    if (globalThis.PQ && PQ.emit) {
      PQ.emit("auth-role", { role, ready: roleReady, isTeacher: isTeacher() });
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

  function requireSignedIn(msg) {
    if (!client || !session || !session.user) {
      const err = new Error(msg || "Sign in with Google to continue.");
      err.code = "AUTH_REQUIRED";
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

  // -------------------------------------------------------------------------
  // Protected Student & Shared Grading RPC Wrappers
  // -------------------------------------------------------------------------

  async function getActivityTestHarness(itemId) {
    requireSignedIn("Sign in with Google to run graded tests.");
    const res = await client.rpc("get_activity_test_harness", {
      p_item_id: String(itemId)
    });
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function gradeCodeSubmission(itemId, results, ops, opts) {
    requireSignedIn("Sign in with Google to submit your code.");
    const demo = !!(isTeacher() || (opts && opts.demo));
    const res = await client.rpc("grade_code_submission", {
      p_item_id: String(itemId),
      p_results: Array.isArray(results) ? results : [],
      p_ops: Math.max(0, Math.round(Number(ops) || 0)),
      p_demo: demo
    });
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function gradeQuizAnswer(itemId, answer, opts) {
    requireSignedIn("Sign in with Google to submit your answer.");
    const mode = opts && opts.mode ? String(opts.mode) : "quiz";
    const demo = !!(isTeacher() || (opts && opts.demo));
    const res = await client.rpc("grade_quiz_answer", {
      p_item_id: String(itemId),
      p_answer: String(answer),
      p_mode: mode,
      p_demo: demo
    });
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function gradeBugLine(itemId, line, opts) {
    requireSignedIn("Sign in with Google to check this line.");
    const demo = !!(isTeacher() || (opts && opts.demo));
    const res = await client.rpc("grade_bug_line", {
      p_item_id: String(itemId),
      p_line: Math.round(Number(line) || 0),
      p_demo: demo
    });
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function gradeBugbotInput(itemId, argsText, buggyOut, buggyErr, opts) {
    requireSignedIn("Sign in with Google to test BugBot.");
    const demo = !!(isTeacher() || (opts && opts.demo));
    const res = await client.rpc("grade_bugbot_input", {
      p_item_id: String(itemId),
      p_args: String(argsText == null ? "" : argsText),
      p_buggy_out: String(buggyOut == null ? "" : buggyOut),
      p_buggy_err: buggyErr == null || buggyErr === "" ? null : String(buggyErr),
      p_demo: demo
    });
    if (res.error) throw res.error;
    return res.data || null;
  }

  // -------------------------------------------------------------------------
  // Teacher-Only Vault & Dashboard Methods (RLS-enforced on Supabase)
  // -------------------------------------------------------------------------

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
  // Accessible Account & Sync Status Widget (#pq-cloud)
  // -------------------------------------------------------------------------

  function setStatus(text, kind) {
    statusText = text;
    statusKind = kind || "local";
    renderUi();
  }

  function makeUi() {
    if (ui) return ui;

    const style = document.createElement("style");
    style.textContent = [
      "#pq-cloud{position:fixed;right:16px;bottom:16px;z-index:10000;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}",
      "#pq-cloud .pq-cloud-box{display:flex;align-items:center;gap:10px;max-width:min(92vw,430px);padding:8px 12px;border:1px solid rgba(148,163,184,.32);border-radius:14px;background:rgba(20,23,30,.95);color:#f8fafc;box-shadow:0 10px 30px rgba(0,0,0,.28);backdrop-filter:blur(10px)}",
      "#pq-cloud .pq-cloud-main{min-width:0;flex:1}",
      "#pq-cloud .pq-cloud-head{display:flex;align-items:center;gap:6px;min-width:0}",
      "#pq-cloud .pq-cloud-title{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "#pq-cloud .pq-cloud-badge{flex:none;font-size:10px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:2px 6px;border-radius:999px;background:#f6c63c;color:#141a33}",
      "#pq-cloud .pq-cloud-status{font-size:11px;color:rgba(241,245,249,.84);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "#pq-cloud button{border:0;border-radius:9px;min-height:38px;padding:7px 12px;font:600 12px system-ui;cursor:pointer;flex:none;transition:opacity .15s}",
      "#pq-cloud button:focus-visible{outline:2px solid #8fd3ff;outline-offset:2px}",
      "#pq-cloud .pq-signin{background:#fff;color:#111827}",
      "#pq-cloud .pq-signout{background:rgba(255,255,255,.14);color:#fff}",
      "#pq-cloud[data-kind='ok'] .pq-cloud-status{color:#9ff0b1}",
      "#pq-cloud[data-kind='warn'] .pq-cloud-status{color:#ffd479}",
      "#pq-cloud[data-kind='error'] .pq-cloud-status{color:#ff9c9c}",
      "@media(max-width:560px){#pq-cloud{right:8px;bottom:8px;left:8px}#pq-cloud .pq-cloud-box{max-width:none;padding:8px 10px}#pq-cloud button{min-height:44px;padding:8px 14px}}",
      "@media print{#pq-cloud{display:none!important}}"
    ].join("\n");
    document.head.appendChild(style);

    ui = document.createElement("div");
    ui.id = "pq-cloud";
    ui.className = "pq-cloud-bar";
    ui.setAttribute("role", "region");
    ui.setAttribute("aria-label", "Account and sync status");
    document.body.appendChild(ui);
    renderUi();
    return ui;
  }

  function renderUi() {
    if (!ui) return;
    ui.dataset.kind = statusKind;
    ui.dataset.role = isTeacher() ? "teacher" : (session && session.user ? "student" : "guest");
    ui.replaceChildren();

    const box = document.createElement("div");
    box.className = "pq-cloud-box" + (isTeacher() ? " pq-cloud-teacher" : "");

    const main = document.createElement("div");
    main.className = "pq-cloud-main";

    const head = document.createElement("div");
    head.className = "pq-cloud-head";

    const title = document.createElement("div");
    title.className = "pq-cloud-title";
    head.appendChild(title);

    if (isTeacher()) {
      const badge = document.createElement("span");
      badge.className = "pq-cloud-badge";
      badge.textContent = "Teacher";
      head.appendChild(badge);
    }

    const st = document.createElement("div");
    st.className = "pq-cloud-status";
    st.setAttribute("aria-live", "polite");
    st.setAttribute("aria-atomic", "true");
    st.textContent = statusText;

    main.append(head, st);
    box.appendChild(main);

    if (session && session.user) {
      title.textContent = googleName(session.user) || session.user.email || "Signed in";
      const out = document.createElement("button");
      out.className = "pq-signout";
      out.type = "button";
      out.textContent = "Sign out";
      out.addEventListener("click", signOut);
      box.appendChild(out);
    } else {
      title.textContent = "Sync PyQuest progress";
      const sign = document.createElement("button");
      sign.className = "pq-signin";
      sign.type = "button";
      sign.textContent = "Sign in with Google";
      sign.addEventListener("click", signIn);
      box.appendChild(sign);
    }

    ui.appendChild(box);
  }

  // -------------------------------------------------------------------------
  // Student Cloud Progress Sync (Strictly Disabled for Teachers)
  // -------------------------------------------------------------------------

  function restoreState(state) {
    if (!state || !globalThis.PQ || !PQ.State) return;
    applyingRemote = true;
    try {
      PQ.State.restore("PQB." + PQ.pack(state));
    } finally {
      applyingRemote = false;
    }
  }

  function resetState() {
    if (!globalThis.PQ || !PQ.State) return;
    applyingRemote = true;
    try {
      PQ.State.reset();
    } finally {
      applyingRemote = false;
    }
  }

  async function fetchCloud(uid) {
    const res = await client
      .from("player_progress")
      .select("state,updated_at")
      .eq("user_id", uid)
      .maybeSingle();

    if (res.error) throw res.error;
    return res.data || null;
  }

  async function pushCloud(state) {
    // Teacher Demo Cloud Isolation: never write teacher state to player_progress.
    if (!session || !session.user || !client || isTeacher() || !roleReady) return;
    const uid = session.user.id;

    if (syncInFlight) {
      pendingSync = true;
      return;
    }

    syncInFlight = true;
    setStatus("Syncing…", "local");

    try {
      const payload = cloneState(state || snapshot());
      const res = await client
        .from("player_progress")
        .upsert({ user_id: uid, state: payload }, { onConflict: "user_id" });

      if (res.error) throw res.error;

      const now = Date.now();
      writeUserLocal(uid, payload, now);
      try { localStorage.setItem(ACTIVE_USER_KEY, uid); } catch {}
      setStatus("✓ Synced", "ok");
    } catch (err) {
      console.error("PyQuest cloud save failed", err);
      writeUserLocal(uid, state || snapshot(), Date.now());
      setStatus(
        navigator.onLine ? "Cloud save failed — kept on this device" : "Offline — saved on this device",
        "warn"
      );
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

    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => pushCloud(snapshot()), delay == null ? 1200 : delay);
    setStatus(
      navigator.onLine ? "Saved locally · syncing soon" : "Offline — saved on this device",
      navigator.onLine ? "local" : "warn"
    );
  }

  // -------------------------------------------------------------------------
  // Serialized, Race-Free Auth Reconciliation
  // -------------------------------------------------------------------------

  async function doReconcile(gen, nextSession) {
    if (gen !== reconcileGen) return;

    session = nextSession || null;
    renderUi();

    if (!session || !session.user) {
      reconciledUid = null;
      activeReconcileUid = null;
      publishRole("student", false);
      setStatus("Local save only", "local");
      return;
    }

    const uid = session.user.id;
    const user = session.user;
    activeReconcileUid = uid;

    publishRole("student", false);
    setStatus("Checking account role…", "local");

    const resolvedRole = await fetchRole(uid);
    if (gen !== reconcileGen) return;

    publishRole(resolvedRole, true);
    reconciledUid = uid;
    activeReconcileUid = null;

    // Teacher accounts run strictly in demo-safe mode — never sync to player_progress.
    if (resolvedRole === "teacher") {
      clearTimeout(syncTimer);
      pendingSync = false;
      setStatus("✓ Teacher mode · demo-safe", "ok");
      return;
    }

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
        setStatus("Cloud unavailable — using this device's save", "warn");
      } else {
        setStatus("Cloud unavailable — progress remains local", "warn");
      }
      return;
    }

    if (gen !== reconcileGen) return;

    const specific = readUserLocal(uid);
    const activeUser = (() => {
      try { return localStorage.getItem(ACTIVE_USER_KEY); } catch { return null; }
    })();

    let chosen = null;
    let shouldUpload = false;

    if (cloudRow && cloudRow.state) {
      const cloudTs = Date.parse(cloudRow.updated_at || "") || 0;

      if (specific && specific.state && specific.timestamp > cloudTs + 1500) {
        chosen = specific.state;
        shouldUpload = true;
      } else {
        chosen = cloudRow.state;
      }
    } else if (specific && specific.state) {
      chosen = specific.state;
      shouldUpload = true;
    } else if (activeUser === uid) {
      chosen = snapshot();
      shouldUpload = true;
    } else {
      const browserState = snapshot();
      if (!activeUser && meaningful(browserState)) {
        const xp = Number(browserState.xp) || 0;
        const ok = window.confirm(
          "PyQuest found progress already saved in this browser (" + xp + " XP). " +
          "Do you want to attach that progress to " + (user.email || "this Google account") + "?"
        );
        if (ok) chosen = browserState;
      }

      if (!chosen) {
        resetState();
        chosen = snapshot();
      }
      shouldUpload = true;
    }

    if (gen !== reconcileGen) return;

    chosen = cloneState(chosen);
    if (!chosen.name) chosen.name = googleName(user);

    restoreState(chosen);
    writeUserLocal(uid, chosen, cloudRow && cloudRow.updated_at ? Date.parse(cloudRow.updated_at) : Date.now());
    try { localStorage.setItem(ACTIVE_USER_KEY, uid); } catch {}

    if (shouldUpload) {
      await pushCloud(chosen);
    } else {
      setStatus("✓ Cloud save loaded", "ok");
    }
  }

  function enqueueReconcile(nextSession, force = false) {
    const nextUid = nextSession && nextSession.user ? nextSession.user.id : null;

    // Deduplicate back-to-back getSession() + INITIAL_SESSION for the same user.
    if (!force && nextUid) {
      if (activeReconcileUid === nextUid || (reconciledUid === nextUid && roleReady)) {
        session = nextSession;
        renderUi();
        return reconcileQueue;
      }
    }
    if (!force && !nextUid && !session && !activeReconcileUid && reconciledUid === null) {
      return reconcileQueue;
    }

    const gen = ++reconcileGen;
    reconcileQueue = reconcileQueue
      .then(() => doReconcile(gen, nextSession))
      .catch((err) => console.error("PyQuest auth reconcile failed", err));
    return reconcileQueue;
  }

  async function signIn() {
    if (!client) return;
    try {
      if (!isTeacher()) {
        writeJson(CORE_KEY, snapshot());
      }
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
    if (!client || !session || !session.user) return;
    const uid = session.user.id;
    const wasTeacher = isTeacher();

    clearTimeout(syncTimer);
    pendingSync = false;

    if (!wasTeacher && roleReady) {
      writeUserLocal(uid, snapshot(), Date.now());
      await pushCloud(snapshot());
    }

    // Invalidate any in-flight reconcile before signing out.
    reconcileGen++;
    activeReconcileUid = null;
    reconciledUid = null;

    try {
      const res = await client.auth.signOut({ scope: "local" });
      if (res.error) throw res.error;
    } catch (err) {
      console.error("PyQuest sign-out warning", err);
    }

    // Privacy hygiene for shared lab machines: remove per-user local cache on sign-out.
    clearUserLocal(uid);
    session = null;
    publishRole("student", false);
    resetState();
    setStatus("Signed out · local save only", "local");
    renderUi();
  }

  function exposeApi() {
    const api = {
      signIn,
      signOut,
      isTeacher,
      getRole,
      isRoleReady,
      getSession: () => session,
      syncNow: () => pushCloud(snapshot()),
      // Student & shared grading RPC wrappers
      getActivityTestHarness,
      gradeCodeSubmission,
      gradeQuizAnswer,
      gradeBugLine,
      gradeBugbotInput,
      // Teacher-only answer vault & dashboard wrappers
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
    makeUi();

    if (!globalThis.supabase || !globalThis.supabase.createClient) {
      exposeApi();
      setStatus("Cloud sync library could not load", "error");
      return;
    }
    if (!globalThis.PQ || !PQ.State || !PQ.on) {
      exposeApi();
      setStatus("PyQuest state is not ready", "error");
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

    PQ.on("change", () => {
      if (session && session.user && !applyingRemote && !isTeacher() && roleReady) {
        scheduleSync();
      }
    });

    window.addEventListener("online", () => {
      if (session && session.user && !isTeacher() && roleReady) scheduleSync(100);
    });
    window.addEventListener("offline", () => {
      if (session && session.user && !isTeacher()) {
        setStatus("Offline — saved on this device", "warn");
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && session && session.user && !isTeacher() && roleReady) {
        writeUserLocal(session.user.id, snapshot(), Date.now());
        scheduleSync(0);
      }
    });

    client.auth.onAuthStateChange((event, nextSession) => {
      setTimeout(() => {
        if (event === "SIGNED_OUT") {
          const prevUid = session && session.user ? session.user.id : reconciledUid;
          reconcileGen++;
          activeReconcileUid = null;
          reconciledUid = null;
          clearTimeout(syncTimer);
          pendingSync = false;
          clearUserLocal(prevUid);
          session = null;
          publishRole("student", false);
          setStatus("Signed out · local save only", "local");
          renderUi();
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
      setStatus("Cloud sign-in unavailable · local progress is safe", "warn");
    }
  }

  init();
})();
