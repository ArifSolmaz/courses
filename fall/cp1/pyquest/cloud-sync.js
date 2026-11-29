(() => {
  "use strict";

  const SUPABASE_URL = "https://szmiirytezrljptnoxlk.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_L5HlEh7pmNg7pgqOtWDd5A_22f0pOwO";
  const CORE_KEY = "pyquest-arena-v1";
  const ACTIVE_USER_KEY = "pyquest-cloud-active-user-v1";
  const USER_STATE_PREFIX = "pyquest-cloud-state-v1:";
  const USER_TS_PREFIX = "pyquest-cloud-ts-v1:";
  const USER_DIRTY_PREFIX = "pyquest-cloud-dirty-v1:";
  const REDIRECT_URL = location.origin + location.pathname;

  // Private closure state — never writable from console/globals.
  let client = null;
  let session = null;
  let role = "student";
  let roleReady = false;
  let classStatus = null;
  let classReady = false;
  let applyingRemote = false;
  let syncTimer = null;
  let retryTimer = null;
  let retryBackoffMs = 8000;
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
        localStorage.removeItem(userDirtyKey(uid));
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
      setStatus("Offline — local changes saved, will retry", "warn");
      scheduleRetry();
    } else if (isTeacher()) {
      setStatus("Offline — Supabase unreachable", "warn");
    }
  }

  function publishRole(nextRole, ready = true) {
    role = nextRole === "teacher" ? "teacher" : "student";
    roleReady = !!ready;
    renderUi();
    if (globalThis.PQ && PQ.emit) {
      PQ.emit("auth-role", { role, ready: roleReady, isTeacher: isTeacher() });
    }
  }

  function publishClassStatus(nextStatus, ready = true) {
    classStatus = nextStatus ? cloneState(nextStatus) : null;
    classReady = !!ready;
    renderUi();
    if (globalThis.PQ && PQ.emit) {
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
    return getClassStatus();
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

  async function callProtectedRpc(fnName, params, offlineMsg) {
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
        refreshClassStatus().catch(() => {});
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

  // -------------------------------------------------------------------------
  // Protected Student, Class Access & Shared Grading RPC Wrappers
  // -------------------------------------------------------------------------

  async function joinClassWithCode(code) {
    requireSignedIn("Sign in with Google to join your class.");
    const data = await callProtectedRpc(
      "join_class_with_code",
      { p_code: String(code == null ? "" : code) },
      "Offline — could not verify your class code right now. Try again when you're back online."
    );
    if (data && data.ok && data.enrolled) {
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

      // Re-fetch authoritative server class status asynchronously
      fetchClassStatus(role).then((fresh) => {
        if (fresh && fresh.ok && fresh.data) {
          publishClassStatus(fresh.data, true);
        }
      }).catch(() => {});

      if (!isTeacher() && session && session.user) {
        if (isDirty(session.user.id)) {
          pushCloud(snapshot());
        } else {
          setStatus("✓ Joined " + (data.display_name || "class"), "ok");
        }
      }
    }
    return data || { ok: false, error: "Could not verify class code." };
  }

  async function getClassLeaderboard(classId) {
    requireSignedIn("Sign in with Google to view the class leaderboard.");
    return callProtectedRpc(
      "get_class_leaderboard",
      { p_class_id: classId ? String(classId) : null },
      "Offline — class leaderboard is temporarily unavailable."
    );
  }

  async function getActivityTestHarness(itemId) {
    requireSignedIn("Sign in with Google to run graded tests.");
    return callProtectedRpc("get_activity_test_harness", {
      p_item_id: String(itemId)
    });
  }

  async function gradeCodeSubmission(itemId, results, ops, opts) {
    requireSignedIn("Sign in with Google to submit your code.");
    const demo = !!(isTeacher() || (opts && opts.demo));
    return callProtectedRpc("grade_code_submission", {
      p_item_id: String(itemId),
      p_results: Array.isArray(results) ? results : [],
      p_ops: Math.max(0, Math.round(Number(ops) || 0)),
      p_demo: demo
    });
  }

  async function gradeQuizAnswer(itemId, answer, opts) {
    requireSignedIn("Sign in with Google to submit your answer.");
    const mode = opts && opts.mode ? String(opts.mode) : "quiz";
    const demo = !!(isTeacher() || (opts && opts.demo));
    return callProtectedRpc("grade_quiz_answer", {
      p_item_id: String(itemId),
      p_answer: String(answer),
      p_mode: mode,
      p_demo: demo
    });
  }

  async function gradeBugLine(itemId, line, opts) {
    requireSignedIn("Sign in with Google to check this line.");
    const demo = !!(isTeacher() || (opts && opts.demo));
    return callProtectedRpc("grade_bug_line", {
      p_item_id: String(itemId),
      p_line: Math.round(Number(line) || 0),
      p_demo: demo
    });
  }

  async function gradeBugbotInput(itemId, argsText, buggyOut, buggyErr, opts) {
    requireSignedIn("Sign in with Google to test BugBot.");
    const demo = !!(isTeacher() || (opts && opts.demo));
    return callProtectedRpc("grade_bugbot_input", {
      p_item_id: String(itemId),
      p_args: String(argsText == null ? "" : argsText),
      p_buggy_out: String(buggyOut == null ? "" : buggyOut),
      p_buggy_err: buggyErr == null || buggyErr === "" ? null : String(buggyErr),
      p_demo: demo
    });
  }

  async function gradeDecomposition(itemId, steps, opts) {
    requireSignedIn("Sign in with Google to check your algorithm plan.");
    const demo = !!(isTeacher() || (opts && opts.demo));
    return callProtectedRpc("grade_decomposition", {
      p_item_id: String(itemId),
      p_steps: Array.isArray(steps) ? steps.map((s) => String(s)) : [],
      p_demo: demo
    });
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

  function mountUiIntoSlot(el) {
    if (!el) return;
    const slot = document.getElementById("pq-cloud-slot");
    if (slot) {
      if (el.parentNode !== slot) slot.appendChild(el);
      return;
    }
    const railFoot = document.querySelector(".rail-foot");
    if (railFoot) {
      if (el.parentNode !== railFoot) railFoot.prepend(el);
      return;
    }
    if (!el.parentNode && document.body) {
      document.body.appendChild(el);
    }
  }

  function makeUi() {
    if (ui) {
      mountUiIntoSlot(ui);
      return ui;
    }

    if (!document.getElementById("pq-cloud-style")) {
      const style = document.createElement("style");
      style.id = "pq-cloud-style";
      style.textContent = [
        "#pq-cloud{position:static;width:100%;max-width:100%;min-width:0;box-sizing:border-box;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}",
        "#pq-cloud .pq-cloud-box{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 10px;width:100%;max-width:100%;min-width:0;box-sizing:border-box;padding:9px 11px;border:1px solid rgba(148,163,184,.32);border-radius:12px;background:rgba(20,23,30,.94);color:#f8fafc;box-shadow:0 4px 12px rgba(0,0,0,.14)}",
        "#pq-cloud .pq-cloud-main{min-width:0;flex:1 1 140px}",
        "#pq-cloud .pq-cloud-head{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}",
        "#pq-cloud .pq-cloud-title{font-size:12.5px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}",
        "#pq-cloud .pq-cloud-badge{flex:none;font-size:10px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:2px 6px;border-radius:999px;background:#f6c63c;color:#141a33}",
        "#pq-cloud .pq-cloud-status{font-size:11px;line-height:1.3;color:rgba(241,245,249,.86);margin-top:2px;overflow-wrap:anywhere}",
        "#pq-cloud button{border:0;border-radius:8px;min-height:36px;padding:6px 11px;font:600 12px system-ui;cursor:pointer;flex:0 0 auto;max-width:100%;transition:opacity .15s}",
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

    ui = document.createElement("div");
    ui.id = "pq-cloud";
    ui.className = "pq-cloud-bar";
    ui.setAttribute("role", "region");
    ui.setAttribute("aria-label", "Account and sync status");
    mountUiIntoSlot(ui);
    renderUi();
    return ui;
  }

  function renderUi() {
    if (!ui) return;
    mountUiIntoSlot(ui);
    ui.dataset.kind = statusKind;
    ui.dataset.role = isTeacher() ? "teacher" : (session && session.user ? "student" : "guest");
    ui.dataset.enrolled = isEnrolled() ? "true" : "false";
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
    const payload = cloneState(state || snapshot());

    writeUserLocal(uid, payload, Date.now());
    markDirty(uid, true);

    if (isBrowserOffline()) {
      setStatus("Offline — local changes saved, will retry", "warn");
      return;
    }

    if (syncInFlight) {
      pendingSync = true;
      return;
    }

    syncInFlight = true;
    setStatus("Syncing…", "local");

    try {
      const res = await client
        .from("player_progress")
        .upsert({ user_id: uid, state: payload }, { onConflict: "user_id" });

      if (res.error) throw res.error;

      const now = Date.now();
      writeUserLocal(uid, payload, now);
      markDirty(uid, false);
      clearTimeout(retryTimer);
      retryBackoffMs = 8000;
      try { localStorage.setItem(ACTIVE_USER_KEY, uid); } catch {}
      setStatus(
        classReady && classStatus && classStatus.enrollment_required && !isEnrolled()
          ? "Class code required"
          : "✓ Synced",
        classReady && classStatus && classStatus.enrollment_required && !isEnrolled()
          ? "warn"
          : "ok"
      );
    } catch (err) {
      console.error("PyQuest cloud save failed", err);
      writeUserLocal(uid, payload, Date.now());
      markDirty(uid, true);
      setStatus("Offline — local changes saved, will retry", "warn");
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
      setStatus("Offline — local changes saved, will retry", "warn");
      return;
    }
    syncTimer = setTimeout(() => pushCloud(snapshot()), delay == null ? 1200 : delay);
    setStatus("Saved locally · syncing soon", "local");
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
      clearTimeout(syncTimer);
      clearTimeout(retryTimer);
      publishRole("student", false);
      publishClassStatus(null, false);
      setStatus("Local save only", "local");
      return;
    }

    const uid = session.user.id;
    const user = session.user;
    activeReconcileUid = uid;

    publishRole("student", false);
    publishClassStatus(null, false);
    setStatus("Checking account role…", "local");

    const resolvedRole = await fetchRole(uid);
    if (gen !== reconcileGen) return;

    publishRole(resolvedRole, true);
    reconciledUid = uid;
    activeReconcileUid = null;

    const classRes = await fetchClassStatus(resolvedRole);
    if (gen !== reconcileGen) return;

    publishClassStatus(classRes.data, classRes.ok);

    // Teacher accounts run strictly in demo-safe mode — never sync to player_progress.
    if (resolvedRole === "teacher") {
      clearTimeout(syncTimer);
      clearTimeout(retryTimer);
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
      }
      setStatus("Offline — local changes saved, will retry", "warn");
      scheduleRetry();
      return;
    }

    if (gen !== reconcileGen) return;

    const specific = readUserLocal(uid);
    const hasDirtyLocal = isDirty(uid);
    const activeUser = (() => {
      try { return localStorage.getItem(ACTIVE_USER_KEY); } catch { return null; }
    })();

    let chosen = null;
    let shouldUpload = false;

    if (hasDirtyLocal && specific && specific.state) {
      chosen = specific.state;
      shouldUpload = true;
    } else if (cloudRow && cloudRow.state) {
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
    } else if (classReady && classStatus && classStatus.enrollment_required && !isEnrolled()) {
      setStatus("Class code required", "warn");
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
    clearTimeout(retryTimer);
    pendingSync = false;

    if (!wasTeacher && roleReady && !isBrowserOffline()) {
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
    publishClassStatus(null, false);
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
      isEnrolled,
      isClassReady,
      getClassStatus,
      refreshClassStatus,
      joinClassWithCode,
      getSession: () => session,
      syncNow: () => pushCloud(snapshot()),
      // Student & shared grading RPC wrappers
      getActivityTestHarness,
      gradeCodeSubmission,
      gradeQuizAnswer,
      gradeBugLine,
      gradeBugbotInput,
      gradeDecomposition,
      getClassLeaderboard,
      // Teacher-only class management, answer vault & dashboard wrappers
      teacherGetClassOverview,
      teacherRotateClassCode,
      teacherSetEnrollmentOpen,
      teacherDeactivateClassCodes,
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
      clearTimeout(retryTimer);
      retryBackoffMs = 8000;
      if (session && session.user) {
        if (!classReady) {
          refreshClassStatus().catch(() => {});
        }
        if (!isTeacher() && roleReady) {
          scheduleSync(150);
        } else if (isTeacher()) {
          setStatus("✓ Teacher mode · demo-safe", "ok");
        }
      }
    });
    window.addEventListener("offline", () => {
      if (session && session.user && !isTeacher()) {
        setStatus("Offline — local changes saved, will retry", "warn");
      } else if (isTeacher()) {
        setStatus("Offline — Supabase unreachable", "warn");
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && session && session.user && !isTeacher() && roleReady) {
        writeUserLocal(session.user.id, snapshot(), Date.now());
        markDirty(session.user.id, true);
        if (!isBrowserOffline()) scheduleSync(0);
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
          clearTimeout(retryTimer);
          pendingSync = false;
          clearUserLocal(prevUid);
          session = null;
          publishRole("student", false);
          publishClassStatus(null, false);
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
