(() => {
  "use strict";

  const SUPABASE_URL = "https://szmiirytezrljptnoxlk.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_L5HlEh7pmNg7pgqOtWDd5A_22f0pOwO";
  const CORE_KEY = "pyquest-arena-v1";
  const ACTIVE_USER_KEY = "pyquest-cloud-active-user-v1";
  const USER_STATE_PREFIX = "pyquest-cloud-state-v1:";
  const USER_TS_PREFIX = "pyquest-cloud-ts-v1:";
  const REDIRECT_URL = location.origin + location.pathname;

  let client = null;
  let session = null;
  let role = "student";
  let roleReady = false;
  let applyingRemote = false;
  let syncTimer = null;
  let syncInFlight = false;
  let pendingSync = false;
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

  function writeUserLocal(uid, state, timestamp) {
    if (!uid || !state) return;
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

  function publishRole(nextRole, ready = true) {
    role = nextRole === "teacher" ? "teacher" : "student";
    roleReady = !!ready;
    if (globalThis.PQCloud) {
      PQCloud.role = role;
      PQCloud.roleReady = roleReady;
    }
    if (globalThis.PQ && PQ.emit) PQ.emit("auth-role", { role, ready: roleReady });
  }

  async function fetchRole(uid) {
    // Fail closed: no row, missing table, network error, or denied access => student.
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

  function isTeacher() {
    return roleReady && role === "teacher";
  }

  async function getClassProgress() {
    if (!client || !session || !session.user || !isTeacher()) {
      throw new Error("Teacher access required.");
    }
    const res = await client
      .from("player_progress")
      .select("user_id,state,updated_at")
      .order("updated_at", { ascending: false });
    if (res.error) throw res.error;
    return res.data || [];
  }

  async function getAnswerKey(itemId) {
    if (!client || !session || !session.user || !isTeacher()) {
      throw new Error("Teacher access required.");
    }
    const res = await client
      .from("teacher_answer_keys")
      .select("item_id,kind,solution,answer,explanation")
      .eq("item_id", itemId)
      .maybeSingle();
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function upsertAnswerKeys(rows) {
    if (!client || !session || !session.user || !isTeacher()) {
      throw new Error("Teacher access required.");
    }
    if (!Array.isArray(rows) || !rows.length) return 0;
    const res = await client
      .from("teacher_answer_keys")
      .upsert(rows, { onConflict: "item_id" });
    if (res.error) throw res.error;
    return rows.length;
  }

  async function upsertGraderCases(rows) {
    if (!client || !session || !session.user || !isTeacher()) {
      throw new Error("Teacher access required.");
    }
    if (!Array.isArray(rows) || !rows.length) return 0;
    const res = await client
      .from("grader_cases")
      .upsert(rows, { onConflict: "item_id" });
    if (res.error) throw res.error;
    return rows.length;
  }

  async function getGraderCase(itemId) {
    if (!client || !session || !session.user) return null;
    const res = await client
      .from("grader_cases")
      .select("item_id,payload")
      .eq("item_id", itemId)
      .maybeSingle();
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function gradeQuizAnswer(itemId, answer) {
    if (!client || !session || !session.user) throw new Error("Sign in is required to submit this quiz.");
    const res = await client.rpc("grade_quiz_answer", {
      p_item_id: itemId,
      p_answer: String(answer)
    });
    if (res.error) throw res.error;
    return res.data || null;
  }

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
      "#pq-cloud .pq-cloud-box{display:flex;align-items:center;gap:10px;max-width:min(92vw,430px);padding:10px 12px;border:1px solid rgba(127,127,127,.28);border-radius:14px;background:rgba(20,23,30,.94);color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.25);backdrop-filter:blur(10px)}",
      "#pq-cloud .pq-cloud-main{min-width:0;flex:1}",
      "#pq-cloud .pq-cloud-title{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "#pq-cloud .pq-cloud-status{font-size:11px;opacity:.78;margin-top:2px}",
      "#pq-cloud button{border:0;border-radius:9px;padding:7px 10px;font:600 12px system-ui;cursor:pointer}",
      "#pq-cloud .pq-signin{background:#fff;color:#1f2937}",
      "#pq-cloud .pq-signout{background:rgba(255,255,255,.12);color:#fff}",
      "#pq-cloud[data-kind='ok'] .pq-cloud-status{color:#9ff0b1;opacity:1}",
      "#pq-cloud[data-kind='warn'] .pq-cloud-status{color:#ffd479;opacity:1}",
      "#pq-cloud[data-kind='error'] .pq-cloud-status{color:#ff9c9c;opacity:1}",
      "@media(max-width:560px){#pq-cloud{right:8px;bottom:8px;left:8px}#pq-cloud .pq-cloud-box{max-width:none}}",
      "@media print{#pq-cloud{display:none!important}}"
    ].join("\n");
    document.head.appendChild(style);

    ui = document.createElement("div");
    ui.id = "pq-cloud";
    document.body.appendChild(ui);
    renderUi();
    return ui;
  }

  function renderUi() {
    if (!ui) return;
    ui.dataset.kind = statusKind;
    ui.replaceChildren();

    const box = document.createElement("div");
    box.className = "pq-cloud-box";

    const main = document.createElement("div");
    main.className = "pq-cloud-main";

    const title = document.createElement("div");
    title.className = "pq-cloud-title";

    const st = document.createElement("div");
    st.className = "pq-cloud-status";
    st.textContent = statusText;

    main.append(title, st);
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

  function restoreState(state) {
    if (!state || !PQ || !PQ.State) return;
    applyingRemote = true;
    try {
      PQ.State.restore("PQB." + PQ.pack(state));
    } finally {
      applyingRemote = false;
    }
  }

  function resetState() {
    if (!PQ || !PQ.State) return;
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
    if (!session || !session.user || !client) return;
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
      setStatus(navigator.onLine ? "Cloud save failed — kept on this device" : "Offline — saved on this device", "warn");
    } finally {
      syncInFlight = false;
      if (pendingSync) {
        pendingSync = false;
        scheduleSync(250);
      }
    }
  }

  function scheduleSync(delay) {
    if (!session || !session.user || applyingRemote) return;
    const uid = session.user.id;
    const state = snapshot();
    writeUserLocal(uid, state, Date.now());

    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => pushCloud(snapshot()), delay == null ? 1200 : delay);
    setStatus(navigator.onLine ? "Saved locally · syncing soon" : "Offline — saved on this device", navigator.onLine ? "local" : "warn");
  }

  async function reconcile(nextSession) {
    session = nextSession || null;
    renderUi();

    if (!session || !session.user) {
      publishRole("student", false);
      setStatus("Local save only", "local");
      return;
    }

    const uid = session.user.id;
    const user = session.user;
    publishRole("student", false);
    const resolvedRole = await fetchRole(uid);
    publishRole(resolvedRole, true);
    setStatus("Checking cloud save…", "local");

    let cloudRow = null;
    try {
      cloudRow = await fetchCloud(uid);
    } catch (err) {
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

  async function signIn() {
    if (!client) return;
    try {
      writeJson(CORE_KEY, snapshot());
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

    clearTimeout(syncTimer);
    writeUserLocal(uid, snapshot(), Date.now());
    await pushCloud(snapshot());

    try {
      const res = await client.auth.signOut({ scope: "local" });
      if (res.error) throw res.error;
    } catch (err) {
      console.error("PyQuest sign-out warning", err);
    }

    try { localStorage.removeItem(ACTIVE_USER_KEY); } catch {}
    session = null;
    publishRole("student", false);
    resetState();
    setStatus("Signed out · local save only", "local");
    renderUi();
  }

  async function init() {
    makeUi();

    if (!globalThis.supabase || !globalThis.supabase.createClient) {
      setStatus("Cloud sync library could not load", "error");
      return;
    }
    if (!globalThis.PQ || !PQ.State || !PQ.on) {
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

    globalThis.PQCloud = {
      client,
      signIn,
      signOut,
      role,
      roleReady,
      isTeacher,
      getClassProgress,
      getAnswerKey,
      upsertAnswerKeys,
      upsertGraderCases,
      getGraderCase,
      gradeQuizAnswer,
      getSession: () => session,
      syncNow: () => pushCloud(snapshot())
    };

    PQ.on("change", () => {
      if (session && session.user && !applyingRemote) scheduleSync();
    });

    window.addEventListener("online", () => {
      if (session && session.user) scheduleSync(100);
    });
    window.addEventListener("offline", () => {
      if (session && session.user) setStatus("Offline — saved on this device", "warn");
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && session && session.user) {
        writeUserLocal(session.user.id, snapshot(), Date.now());
        scheduleSync(0);
      }
    });

    client.auth.onAuthStateChange((event, nextSession) => {
      setTimeout(() => {
        if (event === "SIGNED_OUT") {
          session = null;
          publishRole("student", false);
          setStatus("Signed out · local save only", "local");
          renderUi();
          return;
        }
        if (nextSession && nextSession.user) reconcile(nextSession);
      }, 0);
    });

    try {
      const res = await client.auth.getSession();
      if (res.error) throw res.error;
      await reconcile(res.data.session);
    } catch (err) {
      console.error("PyQuest auth initialization failed", err);
      setStatus("Cloud sign-in unavailable · local progress is safe", "warn");
    }
  }

  init();
})();
