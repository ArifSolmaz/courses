(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. Scoped Styles (zero-overflow 360px..1440px, WCAG AA contrast, theme-safe)
  // ---------------------------------------------------------------------------
  let stylesInjected = false;
  function ensureStyles() {
    if (stylesInjected || typeof document === "undefined" || !document.head) return;
    if (document.getElementById("pq-final-exam-styles")) {
      stylesInjected = true;
      return;
    }
    stylesInjected = true;
    const style = document.createElement("style");
    style.id = "pq-final-exam-styles";
    style.textContent = [
      ".pq-fe-wrap{display:flex;flex-direction:column;gap:16px;min-width:0;max-width:100%}",
      ".pq-fe-banner{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 14px;border-radius:6px;border:2px solid var(--warn);background:var(--warn-soft);color:var(--ink)}",
      ".pq-fe-banner strong{color:var(--warn)}",
      ".pq-fe-readiness-hero{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center}",
      ".pq-fe-pct{font-family:var(--f-display);font-size:38px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}",
      ".pq-fe-buckets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}",
      ".pq-fe-bucket{display:flex;flex-direction:column;gap:8px;min-width:0}",
      ".pq-fe-chip-list{display:flex;flex-wrap:wrap;gap:6px}",
      ".pq-fe-chip{appearance:none;border:1px solid var(--line);background:var(--sunk);color:var(--ink);border-radius:999px;padding:6px 11px;min-height:36px;font:600 13px var(--f-body);cursor:pointer;text-align:left;max-width:100%;overflow-wrap:anywhere}",
      ".pq-fe-chip:hover{border-color:var(--blue);background:var(--blue-soft)}",
      ".pq-fe-chip:focus-visible{outline:3px solid var(--blue);outline-offset:1px}",
      ".pq-fe-skillmap{display:flex;flex-direction:column;gap:8px;min-width:0}",
      ".pq-fe-week-row{appearance:none;width:100%;text-align:left;display:grid;grid-template-columns:minmax(0,1.4fr) auto auto auto;gap:10px;align-items:center;padding:11px 14px;background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:6px;cursor:pointer;min-height:52px;font-family:var(--f-body)}",
      ".pq-fe-week-row:hover{border-color:var(--blue);background:var(--blue-soft)}",
      ".pq-fe-week-row:focus-visible{outline:3px solid var(--blue);outline-offset:1px}",
      ".pq-fe-week-title{min-width:0;overflow-wrap:anywhere}",
      ".pq-fe-week-title b{display:block;font-size:15px;line-height:1.25}",
      ".pq-fe-week-title small{display:block;font-size:12.5px;color:var(--ink-2)}",
      ".pq-fe-stars{font-size:15px;letter-spacing:1px;color:var(--warn);white-space:nowrap;font-variant-numeric:tabular-nums}",
      ".pq-fe-stars .off{opacity:.28;color:var(--ink-2)}",
      ".pq-fe-weak-list{display:flex;flex-direction:column;gap:10px}",
      ".pq-fe-weak-card{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:2px solid var(--line);border-radius:6px;background:var(--card);min-width:0}",
      ".pq-fe-decomp-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}",
      ".pq-fe-step-box{display:flex;flex-direction:column;gap:8px;padding:12px;border:2px solid var(--line);border-radius:6px;background:var(--sunk);min-height:120px;min-width:0}",
      ".pq-fe-step-box.plan{background:var(--card);border-color:var(--blue)}",
      ".pq-fe-step-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}",
      ".pq-fe-step-row{display:flex;align-items:center;gap:8px;padding:8px 10px;border:2px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);min-height:46px;min-width:0}",
      ".pq-fe-step-num{flex:none;width:26px;height:26px;border-radius:999px;background:var(--blue-soft);color:var(--blue);font:700 13px var(--f-display);display:grid;place-items:center}",
      ".pq-fe-step-txt{flex:1 1 auto;min-width:0;font-size:14.5px;line-height:1.35;overflow-wrap:anywhere}",
      ".pq-fe-step-ctl{display:flex;gap:4px;flex:none;align-items:center}",
      ".pq-fe-step-ctl button{min-width:36px;min-height:36px;padding:4px 8px}",
      ".pq-fe-next-actions{display:flex;flex-direction:column;gap:10px;padding:12px 14px;border:2px solid var(--line);border-radius:6px;background:var(--card)}",
      ".pq-fe-next-btns{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
      ".pq-fe-why-card{padding:10px 12px;border-radius:6px;background:var(--blue-soft);border-left:4px solid var(--blue);display:flex;flex-direction:column;gap:6px;font-size:14.5px}",
      ".pq-fe-exam-nav{display:flex;flex-wrap:wrap;gap:6px;align-items:center}",
      ".pq-fe-qpill{min-width:38px;min-height:38px;padding:4px 8px;border:2px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);font:700 13px var(--f-display);cursor:pointer}",
      ".pq-fe-qpill.answered{background:var(--blue-soft);border-color:var(--blue)}",
      ".pq-fe-qpill.active{background:var(--blue);color:var(--blue-ink);border-color:var(--blue)}",
      ".pq-fe-qpill.ok{background:var(--ok-soft);border-color:var(--ok);color:var(--ink)}",
      ".pq-fe-qpill.bad{background:var(--bad-soft);border-color:var(--bad);color:var(--ink)}",
      ".pq-fe-sensor-layout{display:grid;grid-template-columns:minmax(240px,310px) minmax(0,1fr);gap:16px;align-items:start}",
      ".pq-fe-stage-btn{appearance:none;width:100%;text-align:left;display:flex;align-items:center;gap:10px;padding:10px 12px;min-height:48px;border:2px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);cursor:pointer;font-family:var(--f-body)}",
      ".pq-fe-stage-btn:hover{border-color:var(--blue)}",
      ".pq-fe-stage-btn.on{border-color:var(--blue);background:var(--blue-soft)}",
      ".pq-fe-stage-btn.done{border-left:5px solid var(--ok)}",
      ".pq-fe-badge-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}",
      ".pq-fe-badge{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border:2px solid var(--line);border-radius:6px;background:var(--card);min-width:0}",
      ".pq-fe-badge.earned{border-color:var(--ok);background:var(--ok-soft)}",
      "@media(max-width:900px){.pq-fe-buckets{grid-template-columns:minmax(0,1fr)}.pq-fe-decomp-grid{grid-template-columns:minmax(0,1fr)}.pq-fe-sensor-layout{grid-template-columns:minmax(0,1fr)}}",
      "@media(max-width:640px){.pq-fe-week-row{grid-template-columns:minmax(0,1fr) auto}.pq-fe-readiness-hero{grid-template-columns:minmax(0,1fr)}.pq-fe-step-row{flex-wrap:wrap}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  // ---------------------------------------------------------------------------
  // 2. Helpers: Active Pack Metadata, Safe DOM, Demo Guard, Item Normalization
  // ---------------------------------------------------------------------------
  function getActivePack() {
    try {
      const plat = globalThis.PQPlatform;
      if (plat && typeof plat.getActivePack === "function") {
        return plat.getActivePack() || null;
      }
    } catch {}
    return null;
  }

  function getCourseShortTitle() {
    const pack = getActivePack();
    if (pack && pack.shortTitle) return String(pack.shortTitle);
    if (pack && pack.course_key) return String(pack.course_key);
    const m = globalThis.PQC_MATRIX;
    if (m && m.COURSE) return String(m.COURSE);
    return "Course";
  }

  function getCourseTitle() {
    const pack = getActivePack();
    if (pack && pack.title) return String(pack.title);
    const m = globalThis.PQC_MATRIX;
    if (m && m.COURSE_TITLE) return String(m.COURSE_TITLE);
    return getCourseShortTitle();
  }

  function getCourseWeeks() {
    if (globalThis.PQMastery && typeof PQMastery.getWeeks === "function") {
      const w = PQMastery.getWeeks();
      if (Array.isArray(w) && w.length) return w;
    }
    const m = globalThis.PQC_MATRIX;
    if (m && Array.isArray(m.WEEKS) && m.WEEKS.length) return m.WEEKS;
    const pack = getActivePack();
    if (pack && Array.isArray(pack.weeks) && pack.weeks.length) return pack.weeks;
    return [];
  }

  function getCourseWeekCount() {
    return getCourseWeeks().length;
  }

  function getDefaultTopicId() {
    const wks = getCourseWeeks();
    return (wks[0] && wks[0].topicId) || "w01";
  }

  function getCapstoneConfig(overrideCfg) {
    if (overrideCfg && typeof overrideCfg === "object") return overrideCfg;
    const pack = getActivePack();
    if (pack && pack.modes && Object.prototype.hasOwnProperty.call(pack.modes, "capstone")) {
      return pack.modes.capstone || null;
    }
    if (globalThis.PQMastery && typeof PQMastery.getCapstoneConfig === "function") {
      return PQMastery.getCapstoneConfig() || null;
    }
    const m = globalThis.PQC_MATRIX;
    if (m && Array.isArray(m.SENSOR_PROJECT_STAGES) && m.SENSOR_PROJECT_STAGES.length) {
      const wkCount = getCourseWeekCount() || 14;
      return {
        route: "sensor-project",
        title: "Guided Sensor Log Project",
        shortTitle: "Sensor Project",
        family: "sensor_project",
        week: Number(m.SENSOR_PROJECT_STAGES[0].week) || wkCount,
        itemPrefix: "sp-",
        stages: m.SENSOR_PROJECT_STAGES
      };
    }
    return null;
  }

  function isDemo() {
    try {
      if (globalThis.PQTeacher && typeof PQTeacher.isDemoMode === "function" && PQTeacher.isDemoMode() === true) return true;
      if (globalThis.PQCloud && typeof PQCloud.isTeacher === "function" && PQCloud.isTeacher() === true) return true;
    } catch {
      return false;
    }
    return false;
  }

  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    if (attrs && typeof attrs === "object") {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
        else if (v === true) node.setAttribute(k, "");
        else node.setAttribute(k, String(v));
      }
    }
    const addKid = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(addKid);
      else node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(addKid);
    return node;
  }

  function renderMd(text) {
    if (globalThis.PQ && typeof PQ.md === "function") return PQ.md(String(text || ""));
    return el("p", null, String(text || ""));
  }

  function hasAppAccess() {
    try {
      if (globalThis.PQ && typeof PQ.hasAppAccess === "function") return PQ.hasAppAccess() === true;
      const cl = globalThis.PQCloud;
      if (!cl) return false;
      if (typeof cl.hasAppAccess === "function") return cl.hasAppAccess() === true;
      if (typeof cl.isTeacher === "function" && cl.isTeacher() === true) return true;
      if (typeof cl.isGuest === "function" && cl.isGuest() === true) return true;
      if (typeof cl.getSession === "function" && cl.getSession()) return true;
    } catch {
      return false;
    }
    return false;
  }

  function renderAccessNotice(msg) {
    if (globalThis.PQ && typeof PQ.classAccessNotice === "function") return PQ.classAccessNotice(msg);
    if (globalThis.PQ && typeof PQ.classEnrollmentCard === "function") {
      return PQ.classEnrollmentCard({ inline: true, title: "Class access required", reason: msg });
    }
    return el("div", { class: "note warn" }, msg || "Re-enter your class code to continue — your device progress is saved.");
  }

  function renderSignInBox(msg) {
    return renderAccessNotice(msg);
  }

  function renderStars(n, max = 5) {
    const count = Math.max(0, Math.min(max, Math.round(Number(n) || 0)));
    const span = el("span", {
      class: "pq-fe-stars",
      role: "img",
      "aria-label": count + " of " + max + " stars"
    });
    for (let i = 0; i < max; i++) {
      span.append(el("span", { class: i < count ? "on" : "off", "aria-hidden": "true" }, "★"));
    }
    return span;
  }

  function stateBadgeClass(stateLabel) {
    if (stateLabel === "Mastered" || stateLabel === "Strong") return "pill ok";
    if (stateLabel === "Developing" || stateLabel === "Practicing") return "pill blue";
    if (stateLabel === "Learning") return "pill warn";
    return "pill";
  }

  function bandPillClass(band) {
    if (band === "Exam Ready" || band === "Strong Final Readiness") return "pill ok";
    if (band === "Developing Final Readiness") return "pill blue";
    return "pill warn";
  }

  function getCatalog(allItems) {
    if (Array.isArray(allItems) && allItems.length) return allItems;
    if (globalThis.PQMastery && typeof PQMastery.collectAllItems === "function") {
      return PQMastery.collectAllItems();
    }
    return [];
  }

  function getState(state) {
    if (state && typeof state === "object") return state;
    if (globalThis.PQ && PQ.State && PQ.State.s) return PQ.State.s;
    return { done: {}, evidence: {}, mis: {}, skills: {}, xp: 0 };
  }

  function utcIsoWeekKey(ts) {
    if (globalThis.PQMastery && typeof PQMastery.utcIsoWeekKey === "function") {
      return PQMastery.utcIsoWeekKey(ts || Date.now());
    }
    const d = new Date(ts || Date.now());
    const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const dayNum = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
    const isoYear = utc.getUTCFullYear();
    const yearStart = new Date(Date.UTC(isoYear, 0, 1));
    const weekNo = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
    return isoYear + "-W" + String(weekNo).padStart(2, "0");
  }

  function isItemAlreadySolved(st, itemId) {
    if (!itemId) return false;
    const id = String(itemId);
    if (globalThis.PQ && PQ.State && typeof PQ.State.isClaimed === "function") {
      if (PQ.State.isClaimed(id, "first_solve", 1)) return true;
    }
    if (st && st.done && st.done[id]) return true;
    if (st && st.evidence && st.evidence[id] && st.evidence[id].solvedAt) return true;
    return false;
  }

  function mapItemToActivityFamily(item, fmt) {
    const pack = getActivePack();
    if (pack && pack.hooks && typeof pack.hooks.resolveActivityFamily === "function") {
      try {
        const hooked = pack.hooks.resolveActivityFamily(item);
        if (hooked) return String(hooked).trim().toLowerCase();
      } catch {}
    }
    if (item && item.activity_family) {
      return String(item.activity_family).trim().toLowerCase();
    }
    const id = String((item && item.id) || "").toLowerCase();
    const cap = getCapstoneConfig();
    if (cap) {
      const capPrefix = cap.itemPrefix ? String(cap.itemPrefix).toLowerCase() : (cap.route === "sensor-project" ? "sp-" : "");
      const capStages = Array.isArray(cap.stages) ? cap.stages : [];
      if (
        (item && (item.capstoneStage >= 1 || item.sensorStage >= 1)) ||
        (capPrefix && id.startsWith(capPrefix)) ||
        capStages.some((s) => s && s.id && String(s.id).toLowerCase() === id)
      ) {
        return cap.family || (cap.route === "sensor-project" ? "sensor_project" : "capstone");
      }
    }
    const f = String(fmt || (item && (item.format || item.activity_type || item.kind)) || "code").toLowerCase();
    if (f === "code") return "code";
    if (f === "bug") return "bug";
    if (f === "decompose" || f === "decomposition") return "decompose";
    if (f === "parsons") return "parsons";
    if (f === "bot" || f === "codebots") return "codebots";
    if (f === "trace" || f === "measure" || f === "algo_arena") return f;
    if (f === "golf" || f === "professor" || f === "bugbot") return f;
    if (f === "predict" || f === "concept" || f === "exception" || f === "pattern" || f === "detective" || f === "quiz") {
      return "quiz";
    }
    return "code";
  }

  function renderPracticeBadge(label) {
    return el("span", { class: "pill ok pq-practice-badge" }, label || "COMPLETED · PRACTICE MODE");
  }

  let activeMockSessionToken = 0;

  function isSignedInStudent() {
    if (isDemo()) return false;
    try {
      return !!(globalThis.PQCloud && typeof PQCloud.isSignedIn === "function" && PQCloud.isSignedIn());
    } catch {
      return false;
    }
  }

  function safeBeginAttempt(item, fmt, mode) {
    if (!item || !item.id || !isSignedInStudent()) return;
    try {
      if (globalThis.PQ && PQ.State && typeof PQ.State.beginAttempt === "function") {
        const family = mapItemToActivityFamily(item, fmt);
        PQ.State.beginAttempt(item.id, family, item.variantId || null, {
          metadata: { mode: mode || "final_prep" }
        });
      }
    } catch {}
  }

  function renderMockPlots(host, plots) {
    if (!host) return;
    host.textContent = "";
    if (!Array.isArray(plots) || !plots.length) return;
    for (let i = 0; i < plots.length; i++) {
      const b64 = plots[i];
      if (!b64 || typeof b64 !== "string") continue;
      const img = el("img", {
        src: b64.startsWith("data:") ? b64 : ("data:image/png;base64," + b64),
        alt: "Generated plot " + (i + 1),
        style: { maxWidth: "100%", height: "auto", borderRadius: "6px", border: "1px solid var(--line)" }
      });
      host.append(img);
    }
  }

  function formatLabel(fmt) {
    const map = {
      predict: "Predict Output",
      exception: "Exception Trace",
      concept: "Concept Check",
      pattern: "Pattern Recognition",
      detective: "Code Detective",
      trace: "Trace It",
      measure: "Complexity Lab",
      algo_arena: "Algorithm Arena",
      bug: "Bug Hunt",
      decompose: "Algorithm Plan",
      code: "Coding Task",
      parsons: "Code Blocks"
    };
    return map[fmt] || "Practice";
  }

  function diffLabel(item) {
    const d = globalThis.PQMastery ? PQMastery.resolveItemDifficulty(item) : (item.difficulty || "basic");
    return d.charAt(0).toUpperCase() + d.slice(1);
  }

  async function awardLearningProgress(item, {
    correct,
    attempts = 1,
    hintsUsed = 0,
    errorType = null,
    firstSolve,
    mode = "final_prep"
  } = {}) {
    if (isDemo()) {
      return { xp: 0, breakdown: null, alreadyCompleted: false, practiceMode: false, offlineQueued: false };
    }
    const st = getState();
    const M = globalThis.PQMastery;
    const fmt = M ? M.resolveItemFormat(item) : (item.kind || "code");
    const wk = M ? M.resolveItemWeek(item) : (item.week || 1);
    const tid = M ? M.resolveItemTopicId(item) : (item.topicId || item.topic || getDefaultTopicId());
    const diff = M ? M.resolveItemDiff(item) : (item.diff || 1);
    const family = mapItemToActivityFamily(item, fmt);

    // Inspect pre-existing state BEFORE mutating evidence/done so repeats NEVER farm XP
    const wasAlreadySolved = isItemAlreadySolved(st, item.id);
    const hadIndependentBefore = !!(st.evidence && st.evidence[item.id] && st.evidence[item.id].independent);
    const prevTopicFormats = new Set();
    if (st && st.evidence && typeof st.evidence === "object") {
      for (const [evId, ev] of Object.entries(st.evidence)) {
        if (!ev || !ev.solvedAt || evId === item.id) continue;
        const evTid = ev.topicId || (M ? M.resolveItemTopicId({ id: evId, week: ev.week }) : null);
        if (evTid === tid) {
          prevTopicFormats.add(M ? M.resolveItemFormat({ kind: ev.kind, id: evId }) : (ev.kind || "code"));
        }
      }
    }

    if (M && typeof M.recordEvidence === "function") {
      M.recordEvidence(st, {
        itemId: item.id,
        week: wk,
        topicId: tid,
        kind: fmt,
        diff,
        solved: !!correct,
        attemptsDelta: 1,
        hintsUsed,
        independent: !!correct && hintsUsed === 0,
        errorType: correct ? null : errorType,
        cognitive: item.cognitive || null,
        coreSyllabus: item.coreSyllabus !== false
      });
    }

    if (globalThis.PQ && PQ.State && typeof PQ.State.skill === "function" && Array.isArray(item.skills)) {
      PQ.State.skill(item.skills, correct ? 1 : 0);
    }

    if (!correct) {
      return { xp: 0, breakdown: null, alreadyCompleted: wasAlreadySolved, practiceMode: false, offlineQueued: false };
    }

    const isFirstSolve = !wasAlreadySolved && firstSolve !== false;
    const isNewTransferFormat =
      prevTopicFormats.size >= 1 &&
      !prevTopicFormats.has(fmt) &&
      (fmt === "code" || fmt === "bug" || fmt === "decompose");

    // Record completion monotonically in local state.done (never resetting earliest timestamp or stars)
    if (!st.done) st.done = {};
    const prev = st.done[item.id];
    st.done[item.id] = {
      t: (prev && prev.t) ? prev.t : Date.now(),
      stars: Math.max(hintsUsed === 0 ? 3 : 2, prev ? (prev.stars || 0) : 0),
      hints: prev && prev.hints != null ? Math.min(Number(prev.hints), hintsUsed) : hintsUsed,
      tries: Math.max(attempts, prev ? (prev.tries || 1) : 1),
      n: (prev ? prev.n : 0) + 1
    };

    let awardedXp = 0;
    let offlineQueued = false;
    const awardedLabels = [];
    const hasClaimReward = !!(globalThis.PQ && PQ.State && typeof PQ.State.claimReward === "function");

    if (hasClaimReward) {
      const claimMeta = { format: fmt, hintsUsed, attempts, cognitive: item.cognitive || null };

      // 1) Primary first_solve claim (server/ledger idempotently prevents repeat XP)
      if (isFirstSolve) {
        try {
          const res = await PQ.State.claimReward({
            activityId: item.id,
            activityFamily: family,
            rewardType: "first_solve",
            week: wk,
            topic: tid,
            mode,
            difficulty: diff,
            metadata: claimMeta
          });
          if (res && res.offline) {
            offlineQueued = true;
          } else if (res && res.awarded && Number(res.awarded_xp) > 0) {
            const amt = Math.round(Number(res.awarded_xp));
            awardedXp += amt;
            awardedLabels.push("+" + amt + " learning");
          }
        } catch (err) {
          console.warn("PyQuest final-exam first_solve claim warning", err);
        }
      }

      // 2) Finite improvement bonus: first_no_hint (at most ONCE per item)
      const eligibleNoHint = hintsUsed === 0 && (!wasAlreadySolved || !hadIndependentBefore);
      if (eligibleNoHint && !offlineQueued) {
        const alreadyClaimedNoHint = typeof PQ.State.isClaimed === "function" && PQ.State.isClaimed(item.id, "first_no_hint", 1);
        if (!alreadyClaimedNoHint) {
          try {
            const impRes = await PQ.State.claimReward({
              activityId: item.id,
              activityFamily: family,
              rewardType: "first_no_hint",
              week: wk,
              topic: tid,
              mode,
              difficulty: diff,
              metadata: claimMeta
            });
            if (impRes && impRes.offline) {
              offlineQueued = true;
            } else if (impRes && impRes.awarded && Number(impRes.awarded_xp) > 0) {
              const amt = Math.round(Number(impRes.awarded_xp));
              awardedXp += amt;
              awardedLabels.push("+" + amt + " independent");
            }
          } catch (err) {
            console.warn("PyQuest final-exam first_no_hint claim warning", err);
          }
        }
      }

      // 3) Finite improvement bonus: first_transfer (solving a new substantive format on this topic, once per item)
      if (isFirstSolve && isNewTransferFormat && !offlineQueued) {
        const alreadyClaimedTransfer = typeof PQ.State.isClaimed === "function" && PQ.State.isClaimed(item.id, "first_transfer", 1);
        if (!alreadyClaimedTransfer) {
          try {
            const trRes = await PQ.State.claimReward({
              activityId: item.id,
              activityFamily: family,
              rewardType: "first_transfer",
              week: wk,
              topic: tid,
              mode,
              difficulty: diff,
              metadata: claimMeta
            });
            if (trRes && trRes.offline) {
              offlineQueued = true;
            } else if (trRes && trRes.awarded && Number(trRes.awarded_xp) > 0) {
              const amt = Math.round(Number(trRes.awarded_xp));
              awardedXp += amt;
              awardedLabels.push("+" + amt + " transfer");
            }
          } catch (err) {
            console.warn("PyQuest final-exam first_transfer claim warning", err);
          }
        }
      }
    } else {
      // Safe fallback when PQ.State.claimReward is not loaded (e.g. isolated tests):
      // NEVER awards repeat XP when isFirstSolve === false!
      const improvements = [];
      if (wasAlreadySolved && hintsUsed === 0 && !hadIndependentBefore) {
        improvements.push("first_no_hint");
      } else if (isFirstSolve && isNewTransferFormat) {
        improvements.push("first_transfer");
      }
      const xpInfo = M && typeof M.computeLearningXp === "function"
        ? M.computeLearningXp({
            diff,
            hintsUsed,
            attempts,
            firstSolve: isFirstSolve,
            independent: hintsUsed === 0,
            activityFamily: family,
            improvements
          })
        : { total: isFirstSolve ? 35 : 0, repeat: !isFirstSolve, label: isFirstSolve ? "+35 XP" : "+0 XP (already completed · practice mode)" };
      awardedXp = Math.max(0, Math.round(Number(xpInfo.total) || 0));
      if (awardedXp > 0) awardedLabels.push(xpInfo.label);
    }

    if (globalThis.PQ && PQ.State) {
      if (typeof PQ.State.checkBadges === "function") PQ.State.checkBadges();
      if (typeof PQ.State.checkMeaningfulBadges === "function") PQ.State.checkMeaningfulBadges();
      if (typeof PQ.State.save === "function") PQ.State.save();
    }

    const practiceMode = (wasAlreadySolved || !isFirstSolve) && awardedXp === 0 && !offlineQueued;
    const label = offlineQueued
      ? "Saved locally · reward queued (offline — will sync automatically)"
      : awardedXp > 0
        ? (awardedLabels.length === 1 && awardedLabels[0].includes("XP")
            ? awardedLabels[0]
            : "+" + awardedXp + " XP (" + awardedLabels.join(", ") + ")")
        : "+0 XP (completed · practice mode)";

    return {
      xp: awardedXp,
      alreadyCompleted: wasAlreadySolved,
      practiceMode,
      offlineQueued,
      breakdown: {
        total: awardedXp,
        repeat: wasAlreadySolved,
        practiceOnly: practiceMode,
        offlineQueued,
        label
      }
    };
  }

  // Normalize code items from pack items, PQC.worlds, or course banks
  function normalizeCodeTaskSpec(item) {
    const starter = item.starter !== undefined ? item.starter : (item.starter_code || "");
    const graderMode = item.grader && item.grader.mode;
    const mode = item.mode || (graderMode === "function" || graderMode === "program" || graderMode === "class" ? graderMode : null) ||
      (item.fn || (starter && /^\s*def\s+[A-Za-z_]/m.test(starter)) ? "function" : "program");
    let examples = Array.isArray(item.examples) ? item.examples.slice() : [];
    if (!examples.length && item.grader && Array.isArray(item.grader.visible_tests) && item.grader.visible_tests.length) {
      examples = item.grader.visible_tests.slice();
    }
    if (!examples.length && item.visibleExample) {
      const ve = item.visibleExample;
      if (typeof ve === "object") {
        if (ve.call !== undefined) examples.push({ call: ve.call, out: String(ve.out !== undefined ? ve.out : ve.output || "") });
        else if (ve.input !== undefined || ve.stdin !== undefined) {
          examples.push({
            stdin: String(ve.stdin !== undefined ? ve.stdin : ve.input || ""),
            out: String(ve.output !== undefined ? ve.output : ve.out || "")
          });
        }
      }
    }
    const tests = Array.isArray(item.tests) && item.tests.length
      ? item.tests
      : (examples.length && examples[0].call
          ? [{ name: "Example", expr: examples[0].call }]
          : examples.length && examples[0].stdin !== undefined
            ? [{ name: "Example", stdin: examples[0].stdin }]
            : []);

    return {
      id: item.id,
      answerKeyId: item.id,
      draftKey: item.id,
      kind: "code",
      mode,
      title: item.title || item.id,
      eyebrow: "Week " + (globalThis.PQMastery ? PQMastery.resolveItemWeek(item) : (item.week || 1)) + " · Coding Challenge",
      story: item.story || "",
      task: item.task || item.prompt || "",
      starter,
      skills: item.skills || [],
      hints: item.hints || [],
      files: item.files || null,
      examples,
      tests
    };
  }

  // Normalize bug items from either legacy PQC.bugs or expanded PQC_BANKS
  function normalizeBugSpec(item) {
    const code = item.code || item.buggy || "";
    let tests = Array.isArray(item.tests) ? item.tests.slice() : [];
    let demoTest = 0;
    if (item.demoTest && typeof item.demoTest === "object") {
      tests = [item.demoTest, ...tests];
      demoTest = 0;
    } else if (typeof item.demoTest === "number") {
      demoTest = item.demoTest;
    }
    const mode = item.mode || (tests[0] && tests[0].expr ? "function" : (/^\s*def\s+/m.test(code) ? "function" : "program"));
    return {
      ...item,
      code,
      mode,
      tests,
      demoTest,
      symptom: item.symptom || "buggy behavior",
      story: item.story || item.prompt || "",
      title: item.title || "Spot & Fix the Bug"
    };
  }

  // ---------------------------------------------------------------------------
  // 3. Post-Attempt Adaptive Controls: PQFinalExam.renderNextActions
  // ---------------------------------------------------------------------------
  function renderNextActions(container, opts = {}) {
    ensureStyles();
    if (!container || !(container instanceof Node)) {
      return Object.freeze({ el: null, destroy: () => {} });
    }

    const item = opts.item || null;
    const correct = !!opts.correct;
    const allItems = getCatalog(opts.allItems);
    const st = getState(opts.state);
    const M = globalThis.PQMastery;
    const topicId = item ? (M ? M.resolveItemTopicId(item) : (item.topicId || item.topic || getDefaultTopicId())) : getDefaultTopicId();
    const weekMeta = M ? M.getWeekMeta(topicId) : null;

    const root = el("div", {
      class: "pq-fe-next-actions",
      role: "region",
      "aria-label": "Next learning steps"
    });
    const btnRow = el("div", { class: "pq-fe-next-btns" });
    const detailHost = el("div", { class: "stack" });

    function triggerPractice() {
      if (typeof opts.onLaunchPractice === "function") {
        opts.onLaunchPractice({ topicId, week: weekMeta ? weekMeta.week : 1, length: 5, item });
        return;
      }
      if (globalThis.PQ && typeof PQ.go === "function") {
        PQ.go("final-prep");
      }
    }

    function openRecommendedItem(nextItem, fallbackMsg) {
      if (!nextItem) {
        detailHost.replaceChildren(el("div", { class: "note small" }, fallbackMsg));
        return;
      }
      if (typeof opts.onOpenItem === "function") {
        opts.onOpenItem(nextItem);
      } else {
        detailHost.replaceChildren(el("div", { class: "note small" }, "Next suggested activity: " + (nextItem.title || nextItem.q || nextItem.id)));
      }
    }

    if (!correct) {
      let whyOpen = false;
      const whyBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        "aria-expanded": "false",
        onclick: () => {
          whyOpen = !whyOpen;
          whyBtn.setAttribute("aria-expanded", String(whyOpen));
          if (!whyOpen) {
            detailHost.textContent = "";
            return;
          }
          const info = globalThis.PQCoach && typeof PQCoach.explainWhy === "function"
            ? PQCoach.explainWhy(opts.lastError, opts.misconception, topicId)
            : {
                title: "Why did that happen?",
                explanation: "Trace the values line by line and check types, loop boundaries, and return statements.",
                tip: "Test a minimal case by hand before trying again.",
                topicTitle: weekMeta ? weekMeta.shortTitle : "Core Python"
              };

          const card = el("div", { class: "pq-fe-why-card", role: "status" },
            el("div", { class: "row", style: { flexWrap: "wrap", gap: "6px" } },
              el("strong", { class: "grow" }, info.title),
              info.topicTitle ? el("span", { class: "pill blue" }, info.topicTitle) : null
            ),
            el("p", { class: "small" }, info.explanation),
            info.tip ? el("p", { class: "small dim" }, el("strong", null, "Next step: "), info.tip) : null,
            typeof opts.onOpenCoach === "function"
              ? el("div", null, el("button", {
                  type: "button",
                  class: "btn plain sm",
                  onclick: () => opts.onOpenCoach(info)
                }, "Open Learning Coach"))
              : null
          );
          detailHost.replaceChildren(card);
        }
      }, "WHY?");

      const practiceBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: triggerPractice
      }, "I NEED PRACTICE");

      btnRow.append(whyBtn, practiceBtn);

      if (M && item && typeof opts.onOpenItem === "function") {
        const simpler = M.pickSimpler(item, allItems, st);
        if (simpler) {
          btnRow.append(el("button", {
            type: "button",
            class: "btn plain sm",
            onclick: () => openRecommendedItem(simpler, "No simpler warm-up item is available.")
          }, "Try a warm-up first"));
        }
      }
    } else {
      const similarBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        onclick: () => {
          const next = M && item ? M.pickSimilar(item, allItems, st) : null;
          openRecommendedItem(next, "You have explored all similar items in this topic! Try Make It Harder or Mixed Practice.");
        }
      }, "TRY A SIMILAR ONE");

      const harderBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: () => {
          const next = M && item ? M.pickHarder(item, allItems, st) : null;
          openRecommendedItem(next, "You are already at the top difficulty for this topic! Great mastery.");
        }
      }, "MAKE IT HARDER");

      try {
        if (globalThis.PQHelp && typeof PQHelp.attachOneTimeTip === "function") {
          PQHelp.attachOneTimeTip(similarBtn, "similar");
          PQHelp.attachOneTimeTip(harderBtn, "harder");
        }
      } catch {}

      const practiceBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: triggerPractice
      }, "I NEED PRACTICE");

      btnRow.append(similarBtn, harderBtn, practiceBtn);
    }

    root.append(
      el("div", { class: "eyebrow" }, correct ? "Keep building transfer" : "Learn from this attempt"),
      btnRow,
      detailHost
    );
    container.replaceChildren(root);

    return Object.freeze({
      el: root,
      destroy() {
        if (root.parentNode) root.remove();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Problem Decomposition Mode: PQFinalExam.mountDecomposeGame (Part AF)
  // ---------------------------------------------------------------------------
  function mountDecomposeGame(item, opts = {}) {
    ensureStyles();
    const examMode = !!opts.examMode;
    const allItems = getCatalog(opts.allItems);
    const st = getState(opts.state);
    const M = globalThis.PQMastery;
    const week = M ? M.resolveItemWeek(item) : (item.week || 1);
    const topicId = M ? M.resolveItemTopicId(item) : (item.topicId || item.topic || getDefaultTopicId());

    const rawPool = Array.isArray(item && item.pool) ? item.pool.slice() : [];
    const shuffledPool = globalThis.PQDeck && typeof PQDeck.shuffle === "function"
      ? PQDeck.shuffle(rawPool, opts.seed !== undefined ? opts.seed : item.id + ":" + Date.now())
      : rawPool.slice();

    // Track steps by stable pool index so even duplicate-looking text behaves cleanly
    const initialList = Array.isArray(opts.initialSelection) ? opts.initialSelection.slice() : [];
    let selectedIndices = [];
    for (const txt of initialList) {
      const idx = shuffledPool.findIndex((s, i) => s === txt && !selectedIndices.includes(i));
      if (idx >= 0) selectedIndices.push(idx);
    }

    let attempts = 0;
    let hintsUsed = 0;
    let solved = false;
    let busy = false;
    let destroyed = false;
    let tp = null;
    let teacherBar = null;
    let coach = null;
    let nextActionsHandle = null;

    const root = el("section", {
      class: "card stack pq-fe-decomp",
      "aria-label": "Problem decomposition builder"
    });

    const alreadySolvedOnMount = !examMode && !isDemo() && isItemAlreadySolved(st, item.id);
    if (!examMode) {
      safeBeginAttempt(item, "decompose", opts.mode || "decompose");
    }
    const header = el("div", { class: "stack", style: { gap: "6px" } },
      el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
        el("span", { class: "eyebrow grow" }, "PLAN THE ALGORITHM · Week " + week),
        alreadySolvedOnMount ? renderPracticeBadge() : null,
        el("span", { class: "pill blue" }, diffLabel(item)),
        item.expectedCount ? el("span", { class: "pill" }, "Target: " + item.expectedCount + " steps") : null
      ),
      el("h2", null, globalThis.PQ && PQ.rich ? PQ.rich(item.title || "Build the Algorithm Plan") : (item.title || "Build the Algorithm Plan")),
      renderMd(item.prompt || "Arrange the required logical steps in the right order. Leave out any unnecessary decoy steps.")
    );

    const bankHost = el("div", { class: "pq-fe-step-box" });
    const planHost = el("div", { class: "pq-fe-step-box plan" });
    const grid = el("div", { class: "pq-fe-decomp-grid" }, bankHost, planHost);

    const statusEl = el("div", { role: "status", "aria-live": "polite" });
    const feedbackHost = el("div", { class: "stack" });
    const pythonBridgeHost = el("div", { class: "stack" });
    const nextActionsHost = el("div", { class: "stack" });
    const coachHost = el("div", { class: "stack" });
    const teacherHost = el("div", { class: "stack" });

    const checkBtn = el("button", { type: "button", class: "btn" }, "Check Algorithm");
    const clearBtn = el("button", { type: "button", class: "btn plain sm" }, "Clear Plan");
    const actionBar = examMode
      ? el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } }, clearBtn, statusEl)
      : el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } }, checkBtn, clearBtn, statusEl);

    function getSelectedTexts() {
      return selectedIndices.map((i) => shuffledPool[i]);
    }

    function notifySelectionChange() {
      if (typeof opts.onSelectionChange === "function") {
        opts.onSelectionChange(getSelectedTexts());
      }
    }

    function renderLists() {
      // Available steps region
      const available = [];
      shuffledPool.forEach((txt, idx) => {
        if (!selectedIndices.includes(idx)) available.push({ txt, idx });
      });

      const availList = el("ul", { class: "pq-fe-step-list", "aria-label": "Available algorithm steps" });
      if (!available.length) {
        availList.append(el("li", { class: "small dim" }, "All steps have been placed in your plan."));
      } else {
        for (const row of available) {
          const addBtn = el("button", {
            type: "button",
            class: "btn plain sm",
            disabled: busy || (solved && !examMode),
            "aria-label": "Add step: " + row.txt,
            onclick: () => {
              if (busy || (solved && !examMode)) return;
              selectedIndices.push(row.idx);
              renderLists();
              notifySelectionChange();
            }
          }, "+ Add");
          availList.append(
            el("li", { class: "pq-fe-step-row" },
              el("span", { class: "pq-fe-step-txt" }, row.txt),
              el("div", { class: "pq-fe-step-ctl" }, addBtn)
            )
          );
        }
      }

      bankHost.replaceChildren(
        el("div", { class: "row" },
          el("span", { class: "eyebrow grow" }, "Available Steps"),
          el("span", { class: "small dim" }, available.length + " remaining")
        ),
        availList
      );

      // Ordered Algorithm Plan region (semantic sibling buttons ONLY — zero nested buttons!)
      const planList = el("ol", { class: "pq-fe-step-list", "aria-label": "Ordered algorithm plan" });
      if (!selectedIndices.length) {
        planList.append(el("li", { class: "small dim" }, "Press \"+ Add\" on steps to build your ordered algorithm plan."));
      } else {
        selectedIndices.forEach((poolIdx, pos) => {
          const txt = shuffledPool[poolIdx];
          const upBtn = el("button", {
            type: "button",
            class: "btn plain sm",
            disabled: pos === 0 || busy || (solved && !examMode),
            "aria-label": "Move step " + (pos + 1) + " up",
            title: "Move up",
            onclick: () => {
              if (pos <= 0 || busy || (solved && !examMode)) return;
              const tmp = selectedIndices[pos - 1];
              selectedIndices[pos - 1] = selectedIndices[pos];
              selectedIndices[pos] = tmp;
              renderLists();
              notifySelectionChange();
            }
          }, "↑");
          const downBtn = el("button", {
            type: "button",
            class: "btn plain sm",
            disabled: pos === selectedIndices.length - 1 || busy || (solved && !examMode),
            "aria-label": "Move step " + (pos + 1) + " down",
            title: "Move down",
            onclick: () => {
              if (pos >= selectedIndices.length - 1 || busy || (solved && !examMode)) return;
              const tmp = selectedIndices[pos + 1];
              selectedIndices[pos + 1] = selectedIndices[pos];
              selectedIndices[pos] = tmp;
              renderLists();
              notifySelectionChange();
            }
          }, "↓");
          const rmBtn = el("button", {
            type: "button",
            class: "btn plain sm",
            disabled: busy || (solved && !examMode),
            "aria-label": "Remove step " + (pos + 1) + ": " + txt,
            title: "Remove",
            onclick: () => {
              if (busy || (solved && !examMode)) return;
              selectedIndices.splice(pos, 1);
              renderLists();
              notifySelectionChange();
            }
          }, "✕");

          planList.append(
            el("li", { class: "pq-fe-step-row" },
              el("span", { class: "pq-fe-step-num", "aria-hidden": "true" }, String(pos + 1)),
              el("span", { class: "pq-fe-step-txt" }, txt),
              el("div", { class: "pq-fe-step-ctl" }, upBtn, downBtn, rmBtn)
            )
          );
        });
      }

      planHost.replaceChildren(
        el("div", { class: "row" },
          el("span", { class: "eyebrow grow" }, "BUILD THE STEPS · Your Algorithm Plan"),
          el("span", { class: "pill blue" },
            selectedIndices.length + (item.expectedCount ? " / " + item.expectedCount : "") + " placed"
          )
        ),
        planList
      );

      checkBtn.disabled = busy || solved || selectedIndices.length === 0;
      clearBtn.disabled = busy || (solved && !examMode) || selectedIndices.length === 0;
    }

    function renderPythonBridge(runnableCode, { demoMode = false } = {}) {
      if (!runnableCode || !String(runnableCode).trim()) {
        pythonBridgeHost.textContent = "";
        return;
      }
      const codeStr = String(runnableCode);
      const con = globalThis.PQ && PQ.Console ? PQ.Console() : null;
      const traceHost = el("div", { class: "stack" });
      const codeView = globalThis.PQ && PQ.CodeView
        ? PQ.CodeView(codeStr).el
        : el("pre", { class: "pq-teacher-code" }, el("code", null, codeStr));

      const runPyBtn = el("button", {
        type: "button",
        class: "btn blue sm",
        onclick: async () => {
          if (!globalThis.PQ || !PQ.Py) {
            if (con) { con.clear(); con.sys("Python runtime is unavailable right now."); }
            return;
          }
          runPyBtn.disabled = true;
          try {
            if (PQ.Py.status !== "ready" && typeof PQ.Py.ensure === "function") {
              if (con) { con.clear(); con.sys("Starting Python runtime…"); }
              await PQ.Py.ensure();
            }
            if (con) { con.clear(); con.sys("Running connected Python implementation…"); }
            const res = await PQ.Py.run({ code: codeStr, files: item.files, plots: true });
            if (con) con.result(res);
          } catch (e) {
            if (con) { con.clear(); con.sys("Run error: " + ((e && e.message) || e)); }
          }
          runPyBtn.disabled = false;
        }
      }, "Run it");

      const stepPyBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: async () => {
          if (!globalThis.PQ || !PQ.Py) {
            if (con) { con.clear(); con.sys("Python runtime is unavailable right now."); }
            return;
          }
          stepPyBtn.disabled = true;
          traceHost.replaceChildren(el("div", { class: "small dim" }, "Building step-through trace…"));
          try {
            if (PQ.Py.status !== "ready" && typeof PQ.Py.ensure === "function") {
              await PQ.Py.ensure();
            }
            const res = await PQ.Py.run({ code: codeStr, files: item.files, trace: true });
            if (tp) { tp.destroy(); tp = null; }
            if (globalThis.PQ && PQ.TracePlayer) {
              tp = PQ.TracePlayer({ code: codeStr, steps: res.steps || [], err: res.error, truncated: res.truncated });
              traceHost.replaceChildren(el("div", { class: "card stack" }, el("div", { class: "eyebrow" }, "Step through"), tp.el));
            }
          } catch (e) {
            traceHost.replaceChildren(el("div", { class: "note warn" }, "Step-through unavailable: " + ((e && e.message) || e)));
          }
          stepPyBtn.disabled = false;
        }
      }, "Step through");

      try {
        if (globalThis.PQHelp && typeof PQHelp.attachOneTimeTip === "function") {
          PQHelp.attachOneTimeTip(stepPyBtn, "step");
        }
      } catch {}

      pythonBridgeHost.replaceChildren(
        el("div", { class: "card stack" },
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
            el("span", { class: "eyebrow grow" }, "Problem → Algorithm → Python"),
            demoMode ? el("span", { class: "pill warn" }, "Teacher Demo") : el("span", { class: "pill ok" }, "Unlocked")
          ),
          el("p", { class: "small dim" }, "See how your verified algorithm plan translates cleanly into runnable Python:"),
          codeView,
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } }, runPyBtn, stepPyBtn),
          con ? con.el : null,
          traceHost
        )
      );
    }

    async function runPythonAction(codeStr, traceOnly) {
      renderPythonBridge(codeStr, { demoMode: isDemo() });
      const btns = pythonBridgeHost.querySelectorAll("button");
      const target = traceOnly ? btns[1] : btns[0];
      if (target) target.click();
    }

    async function submitPlan() {
      if (busy || solved || examMode) return;
      const steps = getSelectedTexts();
      if (!steps.length) return;

      if (!hasAppAccess()) {
        feedbackHost.replaceChildren(renderAccessNotice("Enter your class code to check your algorithm plan. Your plan is still saved on this device."));
        return;
      }
      if (!globalThis.PQCloud || typeof PQCloud.gradeDecomposition !== "function") {
        feedbackHost.replaceChildren(el("div", { class: "note warn" }, "Decomposition grading service is loading. Please refresh and try again."));
        return;
      }

      busy = true;
      statusEl.textContent = "Checking your algorithm plan…";
      renderLists();

      let graded;
      try {
        graded = await PQCloud.gradeDecomposition(item.id, steps, { demo: isDemo() });
        if (!graded || !graded.ok) {
          if (graded && graded.code === "CLASS_REQUIRED" && globalThis.PQ && typeof PQ.handleGradingError === "function") {
            busy = false;
            statusEl.textContent = "";
            renderLists();
            PQ.handleGradingError(graded, feedbackHost);
            return;
          }
          const errMsg = (graded && graded.error) || "Could not verify algorithm plan.";
          throw Object.assign(new Error(errMsg), { code: graded && graded.code });
        }
      } catch (e) {
        busy = false;
        statusEl.textContent = "";
        renderLists();
        if (globalThis.PQ && typeof PQ.handleGradingError === "function") {
          PQ.handleGradingError(e, feedbackHost, "Could not reach grading server right now. Your plan is still intact — try again in a moment.");
        } else {
          feedbackHost.replaceChildren(el("div", { class: "note warn" },
            (e && e.message) || "Could not reach grading server right now. Your plan is still intact — try again in a moment."
          ));
        }
        return;
      }

      busy = false;
      attempts++;
      statusEl.textContent = "";
      if (globalThis.PQDeck && typeof PQDeck.recordSeen === "function") {
        PQDeck.recordSeen("decompose", item.id);
      }

      if (graded.correct) {
        solved = true;
        const progress = await awardLearningProgress(item, {
          correct: true,
          attempts,
          hintsUsed,
          firstSolve: graded.first_solve !== false,
          mode: opts.mode || "decompose"
        });
        if (destroyed) return;
        if (coach) coach.notifyAttempt({ ok: true });

        const okCard = el("div", { class: "note ok stack", style: { gap: "6px" } },
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
            el("div", { class: "grow" },
              el("strong", null, "Algorithm verified! "),
              graded.explanation || "Every step is in the right logical sequence."
            ),
            progress.practiceMode ? renderPracticeBadge() : null
          ),
          isDemo()
            ? el("div", { class: "small" }, "Teacher Demo: no XP or student progress was changed.")
            : (progress.breakdown ? el("div", { class: "small" }, el("strong", null, progress.breakdown.label)) : null)
        );
        feedbackHost.replaceChildren(okCard);

        if (graded.runnable_code) {
          renderPythonBridge(graded.runnable_code, { demoMode: isDemo() });
        }

        nextActionsHandle = renderNextActions(nextActionsHost, {
          item,
          correct: true,
          allItems,
          state: st,
          onOpenItem: opts.onOpenItem,
          onLaunchPractice: opts.onLaunchPractice
        });

        renderLists();
        if (typeof opts.onDone === "function") {
          opts.onDone({ correct: true, attempts, hintsUsed, xp: progress.xp, item, demo: isDemo() });
        }
      } else {
        await awardLearningProgress(item, {
          correct: false,
          attempts,
          hintsUsed,
          errorType: graded.has_decoy ? "decoy_step" : "wrong_order",
          mode: opts.mode || "decompose"
        });
        if (destroyed) return;

        // Helpful non-answer diagnostic feedback — NEVER discloses correct_order!
        const clues = [];
        if (typeof graded.matched_prefix === "number") {
          clues.push(
            graded.matched_prefix > 0
              ? "Your first " + graded.matched_prefix + " step" + (graded.matched_prefix === 1 ? " is" : "s are") + " in the right spot."
              : "Check which setup or input step needs to happen first."
          );
        }
        if (graded.has_decoy) {
          clues.push("Your plan includes a decoy step that is not needed for this algorithm.");
        }
        if (typeof graded.expected_count === "number" && steps.length !== graded.expected_count) {
          clues.push("Target plan length is " + graded.expected_count + " steps (you currently have " + steps.length + ").");
        }
        if (!clues.length) {
          clues.push("Two or more steps are out of logical order. Trace what each step needs before it can run.");
        }

        feedbackHost.replaceChildren(
          el("div", { class: "note warn stack", style: { gap: "6px" } },
            el("strong", null, "Not quite in order yet — adjust your plan and try again"),
            el("ul", { class: "pq-teacher-list small" }, clues.map((c) => el("li", null, c)))
          )
        );

        if (coach) {
          coach.notifyAttempt({
            ok: false,
            errorType: "wrong_order",
            detail: clues[0]
          });
        }

        nextActionsHandle = renderNextActions(nextActionsHost, {
          item,
          correct: false,
          lastError: "wrong_order",
          misconception: graded.has_decoy ? "decomposition_decoy" : "decomposition_order",
          allItems,
          state: st,
          onOpenItem: opts.onOpenItem,
          onLaunchPractice: opts.onLaunchPractice,
          onOpenCoach: () => {
            const btn = coachHost.querySelector("button");
            if (btn) btn.click();
          }
        });

        renderLists();
      }
    }

    checkBtn.addEventListener("click", submitPlan);
    clearBtn.addEventListener("click", () => {
      if (busy || (solved && !examMode)) return;
      selectedIndices = [];
      feedbackHost.textContent = "";
      renderLists();
      notifySelectionChange();
    });

    if (!examMode) {
      if (globalThis.PQCoach && typeof PQCoach.mount === "function") {
        coach = PQCoach.mount(coachHost, {
          itemId: item.id,
          kind: "decompose",
          topicId,
          week,
          skills: item.skills || [],
          hints: item.hints || [],
          prompt: item.prompt || "",
          state: st,
          onHintUsed: () => { hintsUsed++; }
        });
      }
      if (globalThis.PQTeacher && typeof PQTeacher.mountBar === "function") {
        teacherBar = PQTeacher.mountBar(teacherHost, {
          itemId: item.id,
          kind: "decompose",
          title: item.title || "Algorithm Plan",
          prompt: item.prompt || "",
          onUseSolution: (payload) => {
            const ordered = Array.isArray(payload)
              ? payload
              : (payload && Array.isArray(payload.correct_order) ? payload.correct_order : []);
            if (!ordered.length) return;
            selectedIndices = [];
            for (const stepText of ordered) {
              const idx = shuffledPool.findIndex((s, i) => s === stepText && !selectedIndices.includes(i));
              if (idx >= 0) selectedIndices.push(idx);
            }
            renderLists();
            notifySelectionChange();
          },
          onRunSolution: async (codeStr) => {
            if (codeStr) await runPythonAction(codeStr, false);
          },
          onStepThrough: async (codeStr) => {
            if (codeStr) await runPythonAction(codeStr, true);
          },
          onResetDemo: () => {
            solved = false;
            selectedIndices = [];
            feedbackHost.textContent = "";
            pythonBridgeHost.textContent = "";
            nextActionsHost.textContent = "";
            if (tp) { tp.destroy(); tp = null; }
            renderLists();
          }
        });
      }
    }

    let decompTip = null;
    if (!examMode) {
      try {
        if (globalThis.PQHelp && typeof PQHelp.mountContextTip === "function") {
          decompTip = PQHelp.mountContextTip("decompose");
        }
      } catch {}
    }

    root.append(...[header, decompTip, grid, actionBar, feedbackHost, pythonBridgeHost, nextActionsHost, coachHost, teacherHost].filter(Boolean));
    renderLists();

    if (opts.container && opts.container instanceof Node) {
      opts.container.replaceChildren(root);
    }

    return Object.freeze({
      el: root,
      getSelected: getSelectedTexts,
      setSelected(texts) {
        selectedIndices = [];
        for (const t of Array.isArray(texts) ? texts : []) {
          const idx = shuffledPool.findIndex((s, i) => s === t && !selectedIndices.includes(i));
          if (idx >= 0) selectedIndices.push(idx);
        }
        renderLists();
        notifySelectionChange();
      },
      reset() {
        solved = false;
        attempts = 0;
        selectedIndices = [];
        feedbackHost.textContent = "";
        pythonBridgeHost.textContent = "";
        nextActionsHost.textContent = "";
        if (tp) { tp.destroy(); tp = null; }
        renderLists();
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (tp) { tp.destroy(); tp = null; }
        if (coach && coach.destroy) coach.destroy();
        if (teacherBar && teacherBar.destroy) teacherBar.destroy();
        if (nextActionsHandle && nextActionsHandle.destroy) nextActionsHandle.destroy();
        if (root.parentNode) root.remove();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Practice Quiz & Unified Standalone Activity Mount (Predict/Concept/Bug/Code/Decompose)
  // ---------------------------------------------------------------------------
  function mountPracticeQuiz(item, opts = {}) {
    ensureStyles();
    const examMode = !!opts.examMode;
    const allItems = getCatalog(opts.allItems);
    const st = getState(opts.state);
    const M = globalThis.PQMastery;
    const week = M ? M.resolveItemWeek(item) : (item.week || 1);
    const topicId = M ? M.resolveItemTopicId(item) : (item.topicId || item.topic || getDefaultTopicId());

    const rawOptions = Array.isArray(item.options) ? item.options.slice() : [];
    const shuffled = globalThis.PQDeck && typeof PQDeck.shuffleOptions === "function"
      ? PQDeck.shuffleOptions(rawOptions, opts.seed !== undefined ? opts.seed : item.id + ":" + Date.now())
      : { ordered: rawOptions, map: rawOptions.map((_, i) => i) };

    let chosenText = typeof opts.initialAnswer === "string" ? opts.initialAnswer : null;
    let answered = false;
    let attempts = 0;
    let hintsUsed = 0;
    let busy = false;
    let tp = null;
    let coach = null;
    let teacherBar = null;
    let nextHandle = null;

    const root = el("section", { class: "card stack", "aria-label": "Practice question" });
    if (!examMode) {
      safeBeginAttempt(item, item.kind || "predict", opts.mode || "final_prep");
    }
    const snippetCode = item.code !== undefined ? item.code : (item.starter_code || "");
    const hasCode = !!(snippetCode && String(snippetCode).trim());
    const textual = item.kind === "concept" || item.kind === "pattern" || item.kind === "detective" ||
      rawOptions.some((o) => String(o).length > 26);

    const feedbackHost = el("div", { class: "stack" });
    const runCompareHost = el("div", { class: "stack" });
    const nextActionsHost = el("div", { class: "stack" });
    const coachHost = el("div", { class: "stack" });
    const teacherHost = el("div", { class: "stack" });

    const codeBlock = hasCode
      ? (globalThis.PQ && PQ.CodeView ? PQ.CodeView(snippetCode).el : el("pre", { class: "pq-teacher-code" }, el("code", null, snippetCode)))
      : null;

    const labelOf = item.kind === "exception"
      ? (o) => (/Error$/.test(o) ? "It stops with " + o : /^(It|Nothing)/.test(o) ? o : "It prints " + o)
      : (o) => o;

    const marks = [];
    const btns = shuffled.ordered.map((optText, k) => {
      const mark = el("span", { class: "opt-mark hide", "aria-hidden": "true" });
      marks.push(mark);
      const btn = el("button", {
        type: "button",
        class: "opt" + (textual ? " text" : "") + (examMode && chosenText === optText ? " right" : ""),
        onclick: () => handleChoice(optText, k)
      },
        el("kbd", null, "ABCDEF"[k] || String(k + 1)),
        el("span", { class: "grow" }, labelOf(optText)),
        mark
      );
      if (examMode && chosenText === optText) {
        mark.textContent = "Selected";
        mark.classList.remove("hide");
      }
      return btn;
    });

    function openPredictRunCompare() {
      if (!hasCode) return;
      const con = globalThis.PQ && PQ.Console ? PQ.Console() : null;
      const traceHost = el("div", { class: "stack" });
      const runBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: async () => {
          if (!globalThis.PQ || !PQ.Py) {
            if (con) { con.clear(); con.sys("Python runtime is unavailable right now."); }
            return;
          }
          runBtn.disabled = true;
          try {
            if (PQ.Py.status !== "ready" && typeof PQ.Py.ensure === "function") {
              if (con) { con.clear(); con.sys("Starting Python runtime…"); }
              await PQ.Py.ensure();
            }
            if (con) { con.clear(); con.sys("Running snippet…"); }
            const r = await PQ.Py.run({ code: snippetCode, stdin: item.stdin, files: item.files });
            if (con) con.result(r);
          } catch (e) {
            if (con) { con.clear(); con.sys("Could not run: " + ((e && e.message) || e)); }
          }
          runBtn.disabled = false;
        }
      }, "Run it & compare");

      const stepBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        onclick: async () => {
          if (!globalThis.PQ || !PQ.Py) {
            if (con) { con.clear(); con.sys("Python runtime is unavailable right now."); }
            return;
          }
          stepBtn.disabled = true;
          traceHost.replaceChildren(el("div", { class: "small dim" }, "Tracing…"));
          try {
            if (PQ.Py.status !== "ready" && typeof PQ.Py.ensure === "function") {
              await PQ.Py.ensure();
            }
            const r = await PQ.Py.run({ code: snippetCode, stdin: item.stdin, files: item.files, trace: true });
            if (tp) { tp.destroy(); tp = null; }
            if (globalThis.PQ && PQ.TracePlayer) {
              tp = PQ.TracePlayer({ code: snippetCode, steps: r.steps || [], err: r.error, truncated: r.truncated });
              traceHost.replaceChildren(el("div", { class: "card stack" }, el("div", { class: "eyebrow" }, "Step through"), tp.el));
            }
          } catch (e) {
            traceHost.replaceChildren(el("div", { class: "note warn" }, "Step-through unavailable: " + ((e && e.message) || e)));
          }
          stepBtn.disabled = false;
        }
      }, "Step through");

      try {
        if (globalThis.PQHelp && typeof PQHelp.attachOneTimeTip === "function") {
          PQHelp.attachOneTimeTip(stepBtn, "step");
        }
      } catch {}

      runCompareHost.replaceChildren(
        el("div", { class: "stack", style: { gap: "8px" } },
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } }, runBtn, stepBtn),
          con ? con.el : null,
          traceHost
        )
      );
    }

    async function handleChoice(optText, idx) {
      if (examMode) {
        chosenText = optText;
        btns.forEach((b, i) => {
          b.classList.toggle("right", i === idx);
          marks[i].textContent = i === idx ? "Selected" : "";
          marks[i].classList.toggle("hide", i !== idx);
        });
        if (typeof opts.onSelectionChange === "function") opts.onSelectionChange(optText);
        return;
      }

      if (answered || busy) return;
      if (!hasAppAccess()) {
        feedbackHost.replaceChildren(renderAccessNotice("Enter your class code to submit quiz answers."));
        return;
      }

      busy = true;
      btns.forEach((b) => (b.disabled = true));
      feedbackHost.replaceChildren(el("div", { class: "small dim" }, "Checking answer…"));

      let graded;
      try {
        graded = await PQCloud.gradeQuizAnswer(item.id, optText, { mode: opts.mode || "practice", demo: isDemo() });
        if (!graded || !graded.ok) {
          if (graded && graded.code === "CLASS_REQUIRED" && globalThis.PQ && typeof PQ.handleGradingError === "function") {
            busy = false;
            btns.forEach((b) => (b.disabled = false));
            PQ.handleGradingError(graded, feedbackHost);
            return;
          }
          throw Object.assign(new Error((graded && graded.error) || "Could not grade answer."), { code: graded && graded.code });
        }
      } catch (e) {
        busy = false;
        btns.forEach((b) => (b.disabled = false));
        if (globalThis.PQ && typeof PQ.handleGradingError === "function") {
          PQ.handleGradingError(e, feedbackHost, "Grading service unavailable right now. Please retry.");
        } else {
          feedbackHost.replaceChildren(el("div", { class: "note warn" }, (e && e.message) || "Grading service unavailable right now. Please retry."));
        }
        return;
      }

      busy = false;
      attempts++;
      const correct = !!graded.correct;
      chosenText = optText;

      if (globalThis.PQDeck && typeof PQDeck.recordSeen === "function") {
        PQDeck.recordSeen("quiz", item.id);
      }

      if (correct) {
        answered = true;
        btns[idx].classList.add("right");
        marks[idx].textContent = "✓ Correct";
        marks[idx].classList.remove("hide");
        const progress = await awardLearningProgress(item, {
          correct: true,
          attempts,
          hintsUsed,
          firstSolve: graded.first_solve !== false,
          mode: opts.mode || "practice"
        });
        if (coach) coach.notifyAttempt({ ok: true });
        feedbackHost.replaceChildren(
          el("div", { class: "note ok stack", style: { gap: "4px" } },
            el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
              el("div", { class: "grow" }, el("strong", null, "Correct! "), graded.explanation || ""),
              progress.practiceMode ? renderPracticeBadge() : null
            ),
            isDemo()
              ? el("div", { class: "small" }, "Teacher Demo: no XP or student progress recorded.")
              : (progress.breakdown ? el("div", { class: "small" }, el("strong", null, progress.breakdown.label)) : null)
          )
        );
        if (hasCode) openPredictRunCompare();
        nextHandle = renderNextActions(nextActionsHost, {
          item,
          correct: true,
          allItems,
          state: st,
          onOpenItem: opts.onOpenItem,
          onLaunchPractice: opts.onLaunchPractice
        });
        if (typeof opts.onDone === "function") {
          opts.onDone({ correct: true, attempts, hintsUsed, xp: progress.xp, item, demo: isDemo() });
        }
      } else {
        // Allow retry after wrong choice (non-punitive!) while marking eliminated option
        btns[idx].classList.add("wrong");
        btns[idx].disabled = true;
        marks[idx].textContent = "✗ Try another";
        marks[idx].classList.remove("hide");
        btns.forEach((b, i) => {
          if (!b.classList.contains("wrong")) b.disabled = false;
        });
        await awardLearningProgress(item, {
          correct: false,
          attempts,
          hintsUsed,
          errorType: graded.misconception || "wrong_choice",
          mode: opts.mode || "practice"
        });
        if (coach) coach.notifyAttempt({ ok: false, errorType: "wrong_choice", misconception: graded.misconception || null });
        feedbackHost.replaceChildren(
          el("div", { class: "note warn" },
            el("strong", null, "Not quite that option. "),
            "Trace the values carefully or press WHY? for a concept tip, then try another option."
          )
        );
        nextHandle = renderNextActions(nextActionsHost, {
          item,
          correct: false,
          lastError: "wrong_choice",
          misconception: graded.misconception || null,
          allItems,
          state: st,
          onOpenItem: opts.onOpenItem,
          onLaunchPractice: opts.onLaunchPractice,
          onOpenCoach: () => {
            const btn = coachHost.querySelector("button");
            if (btn) btn.click();
          }
        });
        if (typeof opts.onWrong === "function") {
          opts.onWrong({ correct: false, attempts, item });
        }
      }
    }

    if (!examMode) {
      if (globalThis.PQCoach && typeof PQCoach.mount === "function") {
        coach = PQCoach.mount(coachHost, {
          itemId: item.id,
          kind: item.kind === "pattern" ? "pattern" : "quiz",
          topicId,
          week,
          skills: item.skills || [],
          hints: item.hints || [],
          prompt: item.q || item.prompt || "",
          starterCode: item.code || "",
          state: st,
          onHintUsed: () => { hintsUsed++; }
        });
      }
      if (globalThis.PQTeacher && typeof PQTeacher.mountBar === "function") {
        teacherBar = PQTeacher.mountBar(teacherHost, {
          itemId: item.id,
          kind: "quiz",
          title: item.title || ("Week " + week + " Question"),
          prompt: item.q || item.prompt || "",
          onStepThrough: hasCode ? async () => {
            openPredictRunCompare();
            const stepB = runCompareHost.querySelectorAll("button")[1];
            if (stepB) stepB.click();
          } : null
        });
      }
    }

    const quizAlreadySolved = !examMode && !isDemo() && isItemAlreadySolved(st, item.id);
    root.append(
      el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
        el("span", { class: "eyebrow grow" }, formatLabel(item.kind || "predict") + " · Week " + week),
        quizAlreadySolved ? renderPracticeBadge() : null,
        el("span", { class: "pill blue" }, diffLabel(item))
      ),
      el("h3", null, globalThis.PQ && PQ.rich ? PQ.rich(item.q || item.prompt || "What does this Python code produce?") : (item.q || item.prompt || "What does this Python code produce?")),
      codeBlock,
      el("div", { class: "opts" }, btns),
      feedbackHost,
      runCompareHost,
      nextActionsHost,
      coachHost,
      teacherHost
    );

    return Object.freeze({
      el: root,
      getSelected: () => chosenText,
      destroy() {
        if (tp) { tp.destroy(); tp = null; }
        if (coach && coach.destroy) coach.destroy();
        if (teacherBar && teacherBar.destroy) teacherBar.destroy();
        if (nextHandle && nextHandle.destroy) nextHandle.destroy();
        if (root.parentNode) root.remove();
      }
    });
  }

  function openActivity(item, opts = {}) {
    ensureStyles();
    const M = globalThis.PQMastery;
    const fmt = M ? M.resolveItemFormat(item) : (item.kind || "code");
    const allItems = getCatalog(opts.allItems);
    const st = getState(opts.state);

    if (fmt === "decompose") {
      return mountDecomposeGame(item, opts);
    }

    if (fmt === "predict" || fmt === "concept" || fmt === "trace") {
      return mountPracticeQuiz(item, opts);
    }

    if (fmt === "bug" && globalThis.PQ && typeof PQ.BugGame === "function") {
      const wrap = el("div", { class: "stack" });
      const nextHost = el("div", { class: "stack" });
      let nextHandle = null;
      let bugDoneNotified = false;
      const normBug = normalizeBugSpec(item);
      const game = PQ.BugGame({
        bug: normBug,
        eyebrow: "Bug Hunt · Week " + (M ? M.resolveItemWeek(item) : (item.week || 1)),
        onDone: (bugRes) => {
          // PQ.BugGame already records evidence & claims completion/XP via PQ.State —
          // NEVER call awardLearningProgress again here (fixes BugGame double-XP farming!).
          if (globalThis.PQDeck) PQDeck.recordSeen("bug", item.id);
          nextHandle = renderNextActions(nextHost, {
            item,
            correct: true,
            allItems,
            state: st,
            onOpenItem: opts.onOpenItem,
            onLaunchPractice: opts.onLaunchPractice
          });
          if (!bugDoneNotified && typeof opts.onDone === "function") {
            bugDoneNotified = true;
            const reportedXp = bugRes && typeof bugRes === "object"
              ? Math.max(0, Math.round(Number(bugRes.gain ?? bugRes.xp) || 0))
              : 0;
            opts.onDone({ correct: true, attempts: 1, hintsUsed: 0, xp: reportedXp, item, demo: isDemo() });
          }
          return nextHost;
        }
      });
      wrap.append(game.el, nextHost);
      return Object.freeze({
        el: wrap,
        destroy() {
          if (game && game.destroy) game.destroy();
          if (nextHandle && nextHandle.destroy) nextHandle.destroy();
          if (wrap.parentNode) wrap.remove();
        }
      });
    }

    if (globalThis.PQ && typeof PQ.CodeTask === "function") {
      const wrap = el("div", { class: "stack" });
      const nextHost = el("div", { class: "stack" });
      let nextHandle = null;
      let doneNotified = false;
      let alreadySolvedCode = !isDemo() && isItemAlreadySolved(st, item.id);
      safeBeginAttempt(item, fmt, opts.mode || "final_prep");
      const spec = normalizeCodeTaskSpec(item);
      const task = PQ.CodeTask({
        ...spec,
        briefExtra: alreadySolvedCode
          ? el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
              renderPracticeBadge(),
              el("span", { class: "small dim" }, "Already completed — practice runs still track your personal bests (+0 XP).")
            )
          : null,
        onSubmit: async ({ res, passed, tries, hints, demo }, taskApi) => {
          const firstErr = (res && Array.isArray(res.results) ? res.results.find((r) => !r.ok && r.error) : null);
          const progress = await awardLearningProgress(item, {
            correct: passed,
            attempts: tries || 1,
            hintsUsed: hints || 0,
            firstSolve: !alreadySolvedCode && (res ? res.first_solve !== false : true),
            errorType: passed ? null : (firstErr && firstErr.error ? firstErr.error.type : "wrong_output"),
            mode: opts.mode || "final_prep"
          });
          if (globalThis.PQDeck) PQDeck.recordSeen("code", item.id);

          if (!demo && passed && taskApi && taskApi.panel) {
            if (progress.offlineQueued) {
              taskApi.panel.replaceChildren(
                el("div", { class: "note warn stack", style: { gap: "4px" } },
                  el("strong", null, "All tests passed!"),
                  el("span", { class: "small" }, "You're currently offline — your reward claim is queued and will sync automatically when you reconnect.")
                )
              );
            } else if (progress.practiceMode || progress.xp === 0) {
              taskApi.panel.replaceChildren(
                el("div", { class: "note ok stack", style: { gap: "6px" } },
                  el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
                    el("strong", { class: "grow" }, "All tests passed!"),
                    renderPracticeBadge()
                  ),
                  el("span", { class: "small" }, "+0 XP — already completed. Practice runs keep sharpening mastery & personal bests.")
                )
              );
            } else {
              taskApi.panel.replaceChildren(
                el("div", { class: "note ok stack", style: { gap: "4px" } },
                  el("strong", null, "All tests passed!"),
                  progress.breakdown ? el("span", { class: "small" }, el("strong", null, progress.breakdown.label)) : null
                )
              );
            }
          }

          if (passed) {
            alreadySolvedCode = true;
          }

          nextHandle = renderNextActions(nextHost, {
            item,
            correct: passed,
            lastError: passed ? null : (firstErr && firstErr.error ? firstErr.error.type : "wrong_output"),
            allItems,
            state: st,
            onOpenItem: opts.onOpenItem,
            onLaunchPractice: opts.onLaunchPractice
          });

          if (passed && !doneNotified && typeof opts.onDone === "function") {
            doneNotified = true;
            opts.onDone({ correct: true, attempts: tries || 1, hintsUsed: hints || 0, xp: progress.xp, item, demo: !!demo });
          }
        }
      });
      wrap.append(task.el, nextHost);
      return Object.freeze({
        el: wrap,
        destroy() {
          if (task && task.destroy) task.destroy();
          if (nextHandle && nextHandle.destroy) nextHandle.destroy();
          if (wrap.parentNode) wrap.remove();
        }
      });
    }

    return Object.freeze({
      el: el("div", { class: "note warn" }, "Activity \"" + (item.title || item.id) + "\" cannot be mounted in this environment."),
      destroy: () => {}
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Guided Capstone Project Path: PQFinalExam.renderCapstoneProject
  //    (with renderSensorProject compatibility alias for CP1)
  // ---------------------------------------------------------------------------
  function resolveCapstoneStageItem(stageDef, idx, allItems, cfg) {
    const stageNum = stageDef.stage || (idx + 1);
    const prefix = cfg && cfg.itemPrefix
      ? String(cfg.itemPrefix)
      : (cfg && cfg.route === "sensor-project" ? "sp-" : "");
    const idCandidates = [
      stageDef.id,
      prefix ? prefix + String(stageNum).padStart(2, "0") : null,
      prefix ? prefix + stageNum : null
    ].filter(Boolean);

    // 1. Exact ID or stage number match in catalog
    let found = allItems.find((it) => it && (
      it.id === stageDef.id ||
      it.capstoneStage === stageNum ||
      (cfg && cfg.route === "sensor-project" && it.sensorStage === stageNum)
    ));
    if (found) return found;

    // 2. Prefix match (e.g. sp-05-...)
    found = allItems.find((it) => it && idCandidates.some((p) => String(it.id).startsWith(p)));
    if (found) return found;

    // 3. Optional pack-provided fallback item IDs
    const fallbackIds = Array.isArray(cfg && cfg.fallbackIds)
      ? cfg.fallbackIds
      : (cfg && cfg.route === "sensor-project"
          ? [
              "w11-parse-row", "w11-parse-row", "w11-parse-row",
              "w11-clean-rows", "w11-clean-rows", "w11-summary",
              "w11-summary", "w11-plot", "w11-final-report"
            ]
          : []);
    const fbId = fallbackIds[idx];
    return fbId ? (allItems.find((it) => it && it.id === fbId) || null) : null;
  }

  function renderCapstoneProject(mountElOrCtx = {}, capstoneCfgArg = null) {
    ensureStyles();
    let ctx = {};
    let explicitCfg = null;
    if (typeof Node !== "undefined" && mountElOrCtx instanceof Node) {
      ctx = { container: mountElOrCtx };
      if (capstoneCfgArg && typeof capstoneCfgArg === "object") {
        if (capstoneCfgArg.capstone || capstoneCfgArg.allItems || capstoneCfgArg.state || capstoneCfgArg.stage != null) {
          ctx = { ...ctx, ...capstoneCfgArg };
          explicitCfg = capstoneCfgArg.capstone || null;
        } else {
          explicitCfg = capstoneCfgArg;
        }
      }
    } else if (mountElOrCtx && typeof mountElOrCtx === "object") {
      ctx = mountElOrCtx;
      explicitCfg = capstoneCfgArg || ctx.capstone || null;
    }

    const cfg = getCapstoneConfig(explicitCfg);
    const shortTitle = getCourseShortTitle();
    const stages = cfg && Array.isArray(cfg.stages) ? cfg.stages : [];

    // Graceful empty state when the active course has no capstone project (e.g. DSA)
    if (!cfg || !stages.length) {
      const emptyRoot = el("div", { class: "pq-fe-wrap", "aria-label": "Capstone Project" },
        el("section", { class: "card stack" },
          el("div", { class: "eyebrow" }, shortTitle),
          el("h1", null, "No Capstone Project in This Course"),
          el("p", { class: "small dim" }, shortTitle + " does not include a separate guided capstone track. Explore Exam Prep or the main course campaign instead."),
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
            el("button", {
              type: "button",
              class: "btn blue sm",
              onclick: () => globalThis.PQ && PQ.go && PQ.go("final-prep")
            }, "← Back to Exam Prep")
          )
        )
      );
      if (ctx.container && ctx.container instanceof Node) {
        ctx.container.replaceChildren(emptyRoot);
      }
      return Object.freeze({
        el: emptyRoot,
        crumbs: [["Exam Prep", "final-prep"], ["Capstone"]],
        openStage: () => {},
        destroy() {
          if (emptyRoot.parentNode) emptyRoot.remove();
        }
      });
    }

    const allItems = getCatalog(ctx.allItems);
    const st = getState(ctx.state);
    const capTitle = cfg.title || "Guided Capstone Project";
    const capShortTitle = cfg.shortTitle || capTitle;
    const capWeek = cfg.week || getCourseWeekCount() || null;
    const capFamily = cfg.family || (cfg.route === "sensor-project" ? "sensor_project" : "capstone");
    const capDesc = cfg.description || cfg.summary ||
      ("Build the " + shortTitle + (capWeek ? " Week " + capWeek : "") + " capstone project step by step across " + stages.length + " guided stages.");

    let activeIdx = typeof ctx.stage === "number" ? Math.max(0, Math.min(stages.length - 1, ctx.stage - 1)) : 0;
    let activeTaskHandle = null;
    let destroyed = false;

    const root = el("div", { class: "pq-fe-wrap", "aria-label": capTitle });
    const progressHost = el("div", { class: "stack", style: { gap: "6px" } });
    const checklistHost = el("div", { class: "stack", style: { gap: "8px" } });
    const stageWorkbench = el("div", { class: "stack" });

    function isStageComplete(stageDef, idx) {
      const item = resolveCapstoneStageItem(stageDef, idx, allItems, cfg);
      const id = (item && item.id) || stageDef.id;
      const done = st.done || {};
      const ev = st.evidence || {};
      return !!(done[stageDef.id] || done[id] || (ev[stageDef.id] && ev[stageDef.id].solvedAt) || (ev[id] && ev[id].solvedAt));
    }

    function renderChecklist() {
      const doneCount = stages.filter((s, i) => isStageComplete(s, i)).length;
      const frac = stages.length ? doneCount / stages.length : 0;

      progressHost.replaceChildren(
        el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
          el("span", { class: "eyebrow grow" }, (capWeek ? "Week " + capWeek + " · " : "") + capTitle),
          el("span", { class: doneCount === stages.length ? "pill ok" : "pill blue" }, doneCount + " / " + stages.length + " stages complete"),
          isDemo() ? el("span", { class: "pill warn" }, "Teacher Demo") : null
        ),
        globalThis.PQ && PQ.bar ? PQ.bar(frac, "ok", capShortTitle + " completion") : null
      );

      const list = stages.map((stageDef, idx) => {
        const done = isStageComplete(stageDef, idx);
        const on = idx === activeIdx;
        return el("button", {
          type: "button",
          class: "pq-fe-stage-btn" + (on ? " on" : "") + (done ? " done" : ""),
          "aria-current": on ? "step" : null,
          onclick: () => openStage(idx)
        },
          el("span", { class: "pq-fe-step-num", "aria-hidden": "true" }, done ? "✓" : String(idx + 1)),
          el("span", { class: "grow", style: { minWidth: "0" } },
            el("strong", { style: { display: "block", fontSize: "14px" } }, stageDef.title || ("Stage " + (idx + 1))),
            (stageDef.summary || stageDef.desc) ? el("small", { class: "dim", style: { display: "block", fontSize: "12px" } }, stageDef.summary || stageDef.desc) : null
          ),
          el("span", { class: done ? "pill ok" : on ? "pill blue" : "pill" }, done ? "Done" : on ? "Active" : "Open")
        );
      });

      checklistHost.replaceChildren(
        el("div", { class: "eyebrow" }, stages.length + "-Stage Project Checklist"),
        ...list
      );
    }

    function openStage(idx) {
      if (destroyed) return;
      activeIdx = Math.max(0, Math.min(stages.length - 1, idx));
      if (activeTaskHandle && activeTaskHandle.destroy) {
        activeTaskHandle.destroy();
        activeTaskHandle = null;
      }

      const stageDef = stages[activeIdx];
      const item = resolveCapstoneStageItem(stageDef, activeIdx, allItems, cfg);
      renderChecklist();

      if (!item) {
        stageWorkbench.replaceChildren(
          el("div", { class: "card stack" },
            el("div", { class: "eyebrow" }, "Stage " + (activeIdx + 1) + " of " + stages.length),
            el("h2", null, stageDef.title || ("Stage " + (activeIdx + 1))),
            el("p", { class: "small dim" }, stageDef.summary || stageDef.desc || "Complete this guided capstone stage."),
            el("div", { class: "note warn" }, "Stage activity (" + (stageDef.id || ("stage-" + (activeIdx + 1))) + ") is not loaded in the current bank yet.")
          )
        );
        return;
      }

      const stageBanner = el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
        el("span", { class: "pill blue" }, "Stage " + (activeIdx + 1) + " of " + stages.length + ": " + (stageDef.title || "")),
        activeIdx > 0
          ? el("button", { type: "button", class: "btn plain sm", onclick: () => openStage(activeIdx - 1) }, "← Previous stage")
          : null,
        activeIdx < stages.length - 1
          ? el("button", { type: "button", class: "btn plain sm", onclick: () => openStage(activeIdx + 1) }, "Next stage →")
          : null
      );

      activeTaskHandle = openActivity(item, {
        allItems,
        state: st,
        mode: capFamily,
        onDone: () => {
          renderChecklist();
          if (activeIdx < stages.length - 1) {
            stageWorkbench.append(
              el("div", { class: "note ok row", style: { flexWrap: "wrap", gap: "10px" } },
                el("span", { class: "grow" }, el("strong", null, "Stage " + (activeIdx + 1) + " complete! "), "Ready for the next step?"),
                el("button", { type: "button", class: "btn blue sm", onclick: () => openStage(activeIdx + 1) }, "Continue to Stage " + (activeIdx + 2) + " →")
              )
            );
          }
        },
        onOpenItem: (other) => {
          if (typeof ctx.onOpenItem === "function") ctx.onOpenItem(other);
        },
        onLaunchPractice: () => {
          if (globalThis.PQ && PQ.go) PQ.go("final-prep");
        }
      });

      stageWorkbench.replaceChildren(stageBanner, activeTaskHandle.el);
    }

    const head = el("div", { class: "card stack", style: { gap: "10px" } },
      progressHost,
      el("h1", null, capTitle),
      el("p", { class: "small dim" }, capDesc),
      el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
        el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => globalThis.PQ && PQ.go && PQ.go("final-prep")
        }, "← Back to Exam Prep")
      )
    );

    const layout = el("div", { class: "pq-fe-sensor-layout" },
      el("aside", { class: "card stack" }, checklistHost),
      el("div", { class: "stack", style: { minWidth: "0" } }, stageWorkbench)
    );

    root.append(head, layout);
    openStage(activeIdx);

    if (ctx.container && ctx.container instanceof Node) {
      ctx.container.replaceChildren(root);
    }

    return Object.freeze({
      el: root,
      crumbs: [["Exam Prep", "final-prep"], [capShortTitle]],
      openStage,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (activeTaskHandle && activeTaskHandle.destroy) activeTaskHandle.destroy();
        if (root.parentNode) root.remove();
      }
    });
  }

  function renderSensorProject(ctxOrEl = {}, capstoneCfg = null) {
    return renderCapstoneProject(ctxOrEl, capstoneCfg);
  }

  // ---------------------------------------------------------------------------
  // 7. Mock Final Strict Simulation Engine (Course-Wide Unseen Exam + Review)
  // ---------------------------------------------------------------------------
  function buildMockExamDeck(allItems, state, targetCount, seedOverride) {
    const M = globalThis.PQMastery;
    const D = globalThis.PQDeck;
    const coreWeeks = (M ? M.getWeeks() : getCourseWeeks()).filter((w) => w.coreSyllabus !== false);
    const playable = allItems.filter((it) => {
      if (!it || !it.id) return false;
      const fmt = M ? M.resolveItemFormat(it) : (it.kind || it.activity_type || "code");
      return ["predict", "concept", "trace", "bug", "decompose", "code", "measure"].includes(fmt);
    });
    if (!playable.length) return [];

    const seed = seedOverride || ("mock-final:" + Date.now() + ":" + Math.random().toString(36).slice(2, 7));
    const selected = [];
    const used = new Set();

    // Ensure mix across formats
    const desiredFormats = [
      "predict", "concept", "bug", "decompose", "code",
      "predict", "bug", "predict", "code", "decompose",
      "predict", "bug", "predict", "code", "concept",
      "predict", "decompose", "bug", "code", "predict"
    ];

    // Pass 1: represent all available core syllabus weeks
    const shuffledWeeks = D ? D.shuffle(coreWeeks, seed + ":w") : coreWeeks.slice();
    shuffledWeeks.forEach((wk, i) => {
      if (selected.length >= targetCount) return;
      const wantFmt = desiredFormats[i % desiredFormats.length];
      let draw = D
        ? D.draw(playable, {
            bucket: "mock-final",
            count: 1,
            topicIds: [wk.topicId],
            formats: [wantFmt],
            excludeIds: used,
            state,
            seed: seed + ":a:" + wk.week
          })
        : [];
      if (!draw.length && D) {
        draw = D.draw(playable, {
          bucket: "mock-final",
          count: 1,
          topicIds: [wk.topicId],
          excludeIds: used,
          state,
          seed: seed + ":b:" + wk.week
        });
      }
      if (draw[0]) {
        selected.push(draw[0]);
        used.add(draw[0].id);
      }
    });

    // Pass 2: top up to targetCount
    let guard = 0;
    while (selected.length < targetCount && guard < 40) {
      guard++;
      const wantFmt = desiredFormats[selected.length % desiredFormats.length];
      let draw = D
        ? D.draw(playable, {
            bucket: "mock-final",
            count: 1,
            formats: [wantFmt],
            excludeIds: used,
            state,
            seed: seed + ":c:" + guard
          })
        : [];
      if (!draw.length && D) {
        draw = D.draw(playable, {
          bucket: "mock-final",
          count: 1,
          excludeIds: used,
          state,
          seed: seed + ":d:" + guard
        });
      }
      if (!draw[0]) break;
      selected.push(draw[0]);
      used.add(draw[0].id);
    }

    // Order gently by week so the mock final feels structured like a cumulative course exam
    selected.sort((a, b) => (M ? M.resolveItemWeek(a) - M.resolveItemWeek(b) : 0));
    return selected;
  }

  function createMockExamRunner({ allItems, state, count, timerMinutes = 0, onPracticeWeek, onExit }) {
    const M = globalThis.PQMastery;
    const shortTitle = getCourseShortTitle();
    const courseWeeks = getCourseWeeks();
    const weekCount = courseWeeks.length;
    const effectiveCount = Math.max(1, Math.round(Number(count) || weekCount || 14));
    const mySessionToken = ++activeMockSessionToken;
    const examSeed = "mock-final:" + Date.now() + ":" + Math.random().toString(36).slice(2, 7);
    const mockIsoWeek = utcIsoWeekKey(Date.now());
    const mockActivityId = "mock_final:" + mockIsoWeek;
    const items = buildMockExamDeck(allItems, state, effectiveCount, examSeed);

    if (!items.length) {
      const emptyRoot = el("section", { class: "card stack", "aria-label": "Mock Final simulation" },
        el("div", { class: "eyebrow" }, shortTitle + " · Mock Final"),
        el("h2", null, "Mock Final Not Available Yet"),
        el("p", { class: "small dim" }, "Practice items for " + shortTitle + " have not been published yet. Check back once weeks are added."),
        typeof onExit === "function"
          ? el("div", { class: "row" }, el("button", { type: "button", class: "btn blue sm", onclick: onExit }, "Return to Exam Prep"))
          : null
      );
      return Object.freeze({
        el: emptyRoot,
        destroy() {
          if (emptyRoot.parentNode) emptyRoot.remove();
        }
      });
    }
    const answers = new Map(); // idx -> answer payload (string | number | string[] | code string)
    const startedAt = Date.now();
    let currentIdx = 0;
    let submitted = false;
    let timerId = null;
    let secondsLeft = timerMinutes > 0 ? timerMinutes * 60 : 0;
    let activeEditor = null;
    let activeDecomp = null;
    let activeQuiz = null;
    let cleanupActiveWidget = null;
    let destroyed = false;
    let activeMockAttempt = null;
    const customStdins = new Map();

    // Start a single server-issued challenge attempt for authenticated students (practice-first, no surveillance)
    const mockAttemptPromise = (async () => {
      if (!isSignedInStudent()) return null;
      if (!globalThis.PQCloud || typeof PQCloud.startChallengeAttempt !== "function") return null;
      try {
        const res = await PQCloud.startChallengeAttempt({
          activityId: mockActivityId,
          activityFamily: "mock_final",
          variantId: examSeed,
          ttlSeconds: 7200,
          forceNew: true,
          metadata: { question_count: items.length, timed: timerMinutes > 0 }
        });
        if (!destroyed && mySessionToken === activeMockSessionToken && res && res.ok && (res.attempt_id || res.attemptId)) {
          activeMockAttempt = {
            attemptId: String(res.attempt_id || res.attemptId),
            attemptNonce: res.nonce || res.attemptNonce || null
          };
          return activeMockAttempt;
        }
      } catch (err) {
        console.warn("PyQuest mock final startChallengeAttempt warning", err);
      }
      return null;
    })();

    const root = el("div", { class: "stack", "aria-label": "Mock Final simulation" });
    const timerBadge = el("span", { class: "pill blue" }, timerMinutes > 0 ? "Time left: " + timerMinutes + ":00" : "Untimed simulation");
    const navRow = el("div", { class: "pq-fe-exam-nav", role: "navigation", "aria-label": "Exam questions" });
    const stageHost = el("div", { class: "stack" });
    const statusHost = el("div", { class: "stack" });

    function cleanupCurrentWidget() {
      if (typeof cleanupActiveWidget === "function") {
        try { cleanupActiveWidget(); } catch {}
        cleanupActiveWidget = null;
      }
      if (activeQuiz && activeQuiz.destroy) { activeQuiz.destroy(); activeQuiz = null; }
      if (activeDecomp && activeDecomp.destroy) { activeDecomp.destroy(); activeDecomp = null; }
      if (activeEditor && typeof activeEditor.destroy === "function") {
        try { activeEditor.destroy(); } catch {}
      }
      activeEditor = null;
    }

    function isAnswered(idx) {
      const val = answers.get(idx);
      if (val === undefined || val === null) return false;
      if (typeof val === "string") return val.trim().length > 0;
      if (Array.isArray(val)) return val.length > 0;
      if (typeof val === "number") return val > 0;
      return false;
    }

    function renderNav() {
      navRow.replaceChildren(
        ...items.map((_, idx) => el("button", {
          type: "button",
          class: "pq-fe-qpill" + (idx === currentIdx ? " active" : isAnswered(idx) ? " answered" : ""),
          "aria-current": idx === currentIdx ? "step" : null,
          "aria-label": "Question " + (idx + 1) + (isAnswered(idx) ? " (answered)" : " (unanswered)"),
          onclick: () => showQuestion(idx)
        }, String(idx + 1)))
      );
    }

    function showQuestion(idx) {
      if (destroyed || submitted) return;
      cleanupCurrentWidget();
      currentIdx = Math.max(0, Math.min(items.length - 1, idx));
      renderNav();

      const item = items[currentIdx];
      if (!item) {
        stageHost.replaceChildren(el("div", { class: "note warn" }, "No exam items available."));
        return;
      }

      const fmt = M ? M.resolveItemFormat(item) : (item.kind || "predict");
      const wk = M ? M.resolveItemWeek(item) : (item.week || 1);
      const qHead = el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
        el("span", { class: "eyebrow grow" }, "Question " + (currentIdx + 1) + " of " + items.length + " · Week " + wk + " · " + formatLabel(fmt)),
        el("span", { class: "pill" }, "Hints disabled in simulation")
      );

      let widgetEl = null;

      if (fmt === "predict" || fmt === "concept" || fmt === "trace") {
        activeQuiz = mountPracticeQuiz(item, {
          examMode: true,
          allItems,
          state,
          seed: "mock:" + item.id,
          initialAnswer: typeof answers.get(currentIdx) === "string" ? answers.get(currentIdx) : null,
          onSelectionChange: (choiceText) => {
            answers.set(currentIdx, choiceText);
            renderNav();
          }
        });
        widgetEl = activeQuiz.el;
      } else if (fmt === "decompose") {
        activeDecomp = mountDecomposeGame(item, {
          examMode: true,
          allItems,
          state,
          seed: "mock:" + item.id,
          initialSelection: Array.isArray(answers.get(currentIdx)) ? answers.get(currentIdx) : [],
          onSelectionChange: (steps) => {
            answers.set(currentIdx, steps);
            renderNav();
          }
        });
        widgetEl = activeDecomp.el;
      } else if (fmt === "bug") {
        const normBug = normalizeBugSpec(item);
        const pickedLine = typeof answers.get(currentIdx) === "number" ? answers.get(currentIdx) : null;
        const lineStatus = el("div", { class: "note small", role: "status" },
          pickedLine ? "Selected line " + pickedLine + " as the faulty line (you can change your pick before submitting)." : "Select the line that causes the bug."
        );
        const view = globalThis.PQ && PQ.CodeView
          ? PQ.CodeView(normBug.code, {
              label: "Select the faulty line",
              onPick: (ln) => {
                answers.set(currentIdx, ln);
                view.mark(ln, "selected", "Selected");
                lineStatus.textContent = "Selected line " + ln + " as the faulty line.";
                renderNav();
              }
            })
          : null;
        if (view && pickedLine) view.mark(pickedLine, "selected", "Selected");

        widgetEl = el("div", { class: "card stack" },
          el("h3", null, normBug.title),
          normBug.story ? el("p", { class: "small" }, normBug.story) : null,
          el("div", { class: "row" }, el("span", { class: "pill bad" }, "Symptom: " + normBug.symptom)),
          view ? view.el : el("pre", { class: "pq-teacher-code" }, el("code", null, normBug.code)),
          lineStatus
        );
      } else {
        // Coding task inside strict simulation (editor + locked Test run + Stop + Reset + Clear output + stdin + plots!)
        const spec = normalizeCodeTaskSpec(item);
        const qIdx = currentIdx;
        const firstTest = spec.tests[0] || {};
        const defaultStdin = (firstTest.stdin || "").replace(/\n$/, "");
        const savedCode = typeof answers.get(qIdx) === "string" ? answers.get(qIdx) : (spec.starter || "");
        const con = globalThis.PQ && PQ.Console ? PQ.Console() : null;
        const plotBox = el("div", { class: "plots" });
        const runStatusEl = el("span", { class: "small dim", role: "status", "aria-live": "polite" });

        let runBusy = false;
        let widgetAlive = true;

        if (globalThis.PQ && PQ.Editor) {
          activeEditor = PQ.Editor({
            value: savedCode,
            minLines: 9,
            onChange: (val) => {
              answers.set(qIdx, val);
              renderNav();
            }
          });
        }
        const fallbackTa = !activeEditor
          ? el("textarea", {
              class: "input mono",
              rows: "10",
              value: savedCode,
              oninput: (e) => {
                answers.set(qIdx, e.target.value);
                renderNav();
              }
            })
          : null;

        const stdinId = "pq-mock-stdin-" + qIdx + "-" + String(spec.id || "code").replace(/[^a-z0-9_-]/gi, "");
        const stdinBox = spec.mode !== "function"
          ? el("textarea", {
              class: "input mono",
              id: stdinId,
              rows: "2",
              "aria-label": "Custom stdin input for local Test run (one line per input() call)",
              oninput: (e) => {
                customStdins.set(qIdx, e.target.value);
              }
            }, customStdins.has(qIdx) ? customStdins.get(qIdx) : defaultStdin)
          : null;

        const runBtn = el("button", { type: "button", class: "btn plain sm" }, "Test run (not graded yet)");
        const stopBtn = el("button", {
          type: "button",
          class: "btn plain sm hide",
          disabled: true,
          onclick: () => {
            if (!runBusy) return;
            runStatusEl.textContent = "Stopping execution…";
            if (globalThis.PQ && PQ.Py && typeof PQ.Py.cancel === "function") {
              PQ.Py.cancel();
            }
          }
        }, "Stop");
        const resetBtn = el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => {
            if (runBusy) return;
            const starter = spec.starter || "";
            if (activeEditor) {
              activeEditor.set(starter);
              activeEditor.clearMarks();
            } else if (fallbackTa) {
              fallbackTa.value = starter;
            }
            answers.delete(qIdx);
            if (stdinBox) {
              stdinBox.value = defaultStdin;
              customStdins.delete(qIdx);
            }
            if (con) {
              con.clear();
              con.sys("Code reset to starter. Progress was not changed.");
            }
            renderMockPlots(plotBox, []);
            runStatusEl.textContent = "";
            renderNav();
          }
        }, "Reset code");
        const clearOutBtn = el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => {
            if (activeEditor) activeEditor.clearMarks();
            if (con) {
              con.clear();
              con.sys("Output cleared.");
            }
            renderMockPlots(plotBox, []);
            if (!runBusy) runStatusEl.textContent = "";
          }
        }, "Clear output");

        function syncMockPyState(b, msg) {
          runBusy = !!b;
          const py = globalThis.PQ && PQ.Py;
          const pyError = py && py.status === "error";
          runBtn.disabled = runBusy;
          resetBtn.disabled = runBusy;
          stopBtn.disabled = !runBusy;
          stopBtn.classList.toggle("hide", !runBusy);
          if (msg !== undefined) {
            runStatusEl.textContent = msg;
          } else if (!runBusy) {
            runStatusEl.textContent = pyError
              ? "Python failed to start — click Test run to retry."
              : (py && py.status !== "ready" ? (py.detail || "Python will start on Test run…") : "");
          }
        }

        async function runLocalTest() {
          if (runBusy || !widgetAlive || destroyed) return;
          if (!globalThis.PQ || !PQ.Py) {
            if (con) { con.clear(); con.sys("Python runtime is unavailable right now. Your code is preserved."); }
            return;
          }
          syncMockPyState(true, "Running local scratch test…");
          if (activeEditor) activeEditor.clearMarks();
          renderMockPlots(plotBox, []);
          const code = activeEditor ? activeEditor.get() : (fallbackTa ? fallbackTa.value : "");
          if (con) { con.clear(); con.sys("Running local scratch test…"); }
          try {
            if (PQ.Py.status !== "ready" && typeof PQ.Py.ensure === "function") {
              syncMockPyState(true, "Starting Python runtime…");
              await PQ.Py.ensure();
              if (!widgetAlive || destroyed) return;
              syncMockPyState(true, "Running local scratch test…");
            }
            let r;
            if (spec.mode === "function" && firstTest.expr) {
              const expr = String(firstTest.expr).trim();
              r = await PQ.Py.run({
                code: code + "\nprint(repr(" + expr + "))\n",
                files: spec.files,
                plots: true
              });
              if (r && !r.error) {
                if (Array.isArray(r.chunks) && r.chunks.length) {
                  r.chunks = [["echo", ">>> " + expr + "\n"], ...r.chunks];
                } else if (r.shown) {
                  r.shown = r.shown.replace(/([^\n]*)\n$/, ">>> " + expr + "\n$1\n");
                }
              }
            } else {
              const stdinVal = stdinBox ? stdinBox.value : defaultStdin;
              r = await PQ.Py.run({
                code,
                stdin: stdinVal,
                files: spec.files,
                plots: true
              });
            }
            if (!widgetAlive || destroyed) return;
            if (con) con.result(r);
            renderMockPlots(plotBox, r && r.plots);
            if (r && r.error && r.error.line && activeEditor) {
              activeEditor.mark(r.error.line, "err");
            }
          } catch (e) {
            if (!widgetAlive || destroyed) return;
            if (con) {
              con.clear();
              con.sys("Run error: " + ((e && e.message) || e) + " (Your code is safely preserved.)");
            }
          } finally {
            if (widgetAlive && !destroyed) {
              syncMockPyState(false, "");
            }
          }
        }

        runBtn.addEventListener("click", runLocalTest);
        const keyTarget = activeEditor ? activeEditor.ta : fallbackTa;
        if (keyTarget) {
          keyTarget.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              runLocalTest();
            }
          });
        }

        const offPy = globalThis.PQ && typeof PQ.on === "function"
          ? PQ.on("py", () => { if (widgetAlive) syncMockPyState(runBusy); })
          : () => {};
        cleanupActiveWidget = () => {
          widgetAlive = false;
          offPy();
        };
        syncMockPyState(false);

        widgetEl = el("div", { class: "card stack" },
          el("h3", null, spec.title),
          spec.story ? el("p", { class: "small dim" }, spec.story) : null,
          renderMd(spec.task),
          spec.examples.length
            ? el("div", { class: "ex" }, el("b", null, "Example"), spec.examples[0].call ? (spec.examples[0].call + " → " + spec.examples[0].out) : (spec.examples[0].stdin + " → " + spec.examples[0].out))
            : null,
          activeEditor ? activeEditor.el : fallbackTa,
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } },
            runBtn,
            stopBtn,
            resetBtn,
            clearOutBtn,
            runStatusEl
          ),
          stdinBox
            ? el("label", { class: "field", for: stdinId },
                "Test run input (one line per input() call)",
                stdinBox
              )
            : null,
          el("span", { class: "small dim" }, "Submitted & graded against protected tests when you finish the Mock Final. Press Ctrl/⌘+Enter for Test run."),
          con ? con.el : null,
          plotBox
        );
      }

      const prevBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        disabled: currentIdx === 0,
        onclick: () => showQuestion(currentIdx - 1)
      }, "← Previous");
      const nextBtn = el("button", {
        type: "button",
        class: "btn plain sm",
        disabled: currentIdx === items.length - 1,
        onclick: () => showQuestion(currentIdx + 1)
      }, "Next →");
      const submitBtn = el("button", {
        type: "button",
        class: "btn blue",
        onclick: () => submitExam(false)
      }, "Submit Mock Final");

      stageHost.replaceChildren(
        qHead,
        widgetEl,
        el("div", { class: "row", style: { justifyContent: "space-between", flexWrap: "wrap", gap: "8px" } },
          el("div", { class: "row", style: { gap: "8px" } }, prevBtn, nextBtn),
          submitBtn
        )
      );
    }

    function isLikelyNetworkError(err) {
      if (!err) return false;
      if (err.offline === true || err.code === "NETWORK_OFFLINE") return true;
      if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
      const msg = String(err.message || err);
      return /offline|failed to fetch|networkerror|network request failed|load failed|timeout|503|502|504/i.test(msg);
    }

    async function gradeSingleExamItem(item, ans) {
      const fmt = M ? M.resolveItemFormat(item) : (item.kind || "predict");
      const demoFlag = isDemo();

      if (ans === undefined || ans === null || (typeof ans === "string" && !ans.trim()) || (Array.isArray(ans) && !ans.length)) {
        return { item, fmt, answered: false, correct: false, explanation: "Unanswered in simulation." };
      }

      try {
        if (fmt === "predict" || fmt === "concept" || fmt === "trace") {
          const g = await PQCloud.gradeQuizAnswer(item.id, String(ans), { mode: "mock-final", demo: demoFlag });
          if (g && g.code === "CLASS_REQUIRED") {
            return { item, fmt, answered: true, correct: false, classRequired: true, explanation: g.error || "Class access required." };
          }
          return {
            item,
            fmt,
            answered: true,
            correct: !!(g && g.ok && g.correct),
            firstSolve: g ? g.first_solve !== false : undefined,
            explanation: (g && g.explanation) || "",
            misconception: (g && g.misconception) || null
          };
        }
        if (fmt === "bug") {
          const g = await PQCloud.gradeBugLine(item.id, Number(ans), { demo: demoFlag });
          if (g && g.code === "CLASS_REQUIRED") {
            return { item, fmt, answered: true, correct: false, classRequired: true, explanation: g.error || "Class access required." };
          }
          return {
            item,
            fmt,
            answered: true,
            correct: !!(g && g.ok && g.correct),
            firstSolve: g ? g.first_solve !== false : undefined,
            explanation: g && g.correct ? ("Faulty line confirmed (" + (g.error_type || "bug") + ").") : "Selected line did not match the faulty line."
          };
        }
        if (fmt === "decompose") {
          const g = await PQCloud.gradeDecomposition(item.id, ans, { demo: demoFlag });
          if (g && g.code === "CLASS_REQUIRED") {
            return { item, fmt, answered: true, correct: false, classRequired: true, explanation: g.error || "Class access required." };
          }
          return {
            item,
            fmt,
            answered: true,
            correct: !!(g && g.ok && g.correct),
            firstSolve: g ? g.first_solve !== false : undefined,
            explanation: (g && g.explanation) || (g && g.correct ? "Algorithm sequence verified." : "Algorithm order needs adjustment.")
          };
        }
        // Code task: auto-recover Pyodide via PQ.Py.ensure() if worker restarted after a timeout/Stop!
        const harness = await PQCloud.getActivityTestHarness(item.id);
        if (harness && harness.code === "CLASS_REQUIRED") {
          return { item, fmt, answered: true, correct: false, classRequired: true, explanation: harness.error || "Class access required." };
        }
        if (!harness || !harness.ok || !Array.isArray(harness.tests)) {
          return { item, fmt, answered: true, correct: false, explanation: "Protected test harness unavailable." };
        }
        if (!globalThis.PQ || !PQ.Py) {
          return { item, fmt, answered: true, correct: false, explanation: "Python runtime was not available to evaluate code." };
        }
        if (PQ.Py.status !== "ready" && typeof PQ.Py.ensure === "function") {
          await PQ.Py.ensure();
        }
        if (PQ.Py.status !== "ready") {
          return { item, fmt, answered: true, correct: false, explanation: "Python runtime could not start to evaluate code." };
        }
        const runRes = await PQ.Py.runHarness({ code: String(ans), tests: harness.tests, files: harness.files || item.files });
        const payload = (runRes.results || []).map((r) => {
          const row = { idx: r.idx };
          if (r.out !== undefined) row.out = r.out;
          if (r.val !== undefined) row.val = r.val;
          if (r.val_json !== undefined) row.val_json = r.val_json;
          if (r.val_type !== undefined) row.val_type = r.val_type;
          if (r.printed) row.printed = true;
          if (r.err) row.err = r.err;
          return row;
        });
        const graded = await PQCloud.gradeCodeSubmission(item.id, payload, runRes.ops, { demo: demoFlag });
        if (graded && graded.code === "CLASS_REQUIRED") {
          return { item, fmt, answered: true, correct: false, classRequired: true, explanation: graded.error || "Class access required." };
        }
        return {
          item,
          fmt,
          answered: true,
          correct: !!(graded && graded.ok && graded.all_passed),
          firstSolve: graded ? graded.first_solve !== false : undefined,
          explanation: graded && graded.ok ? (graded.passed + " of " + graded.total + " tests passed.") : "Could not grade code submission."
        };
      } catch (e) {
        if (isLikelyNetworkError(e)) {
          return {
            item,
            fmt,
            answered: true,
            correct: false,
            networkError: true,
            errorObj: e,
            explanation: "Network interrupted while grading — your code is preserved."
          };
        }
        return { item, fmt, answered: true, correct: false, explanation: "Grading error: " + ((e && e.message) || e) };
      }
    }

    async function submitExam(timedOut) {
      if (submitted || destroyed) return;
      if (mySessionToken !== activeMockSessionToken) {
        statusHost.replaceChildren(el("div", { class: "note warn" }, "A newer Mock Final session is active. Please use the current Mock Final window."));
        return;
      }
      if (!hasAppAccess()) {
        statusHost.replaceChildren(renderAccessNotice("Enter your class code to grade your Mock Final and view your full readiness review. Your answers are preserved."));
        return;
      }

      const answeredCount = items.filter((_, i) => isAnswered(i)).length;
      if (!timedOut && answeredCount < items.length && typeof window !== "undefined" && typeof window.confirm === "function") {
        const ok = window.confirm("You answered " + answeredCount + " of " + items.length + " questions. Submit your Mock Final now?");
        if (!ok) return;
      }

      submitted = true;
      clearInterval(timerId);
      timerId = null;
      cleanupCurrentWidget();

      const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
      statusHost.replaceChildren(el("div", { class: "note" }, "Grading your Mock Final against protected tests…"));
      stageHost.textContent = "";

      // Snapshot pre-existing completion status BEFORE grading so previously solved items earn +0 XP
      const st = getState(state);
      const alreadySolvedBefore = items.map((it) => isItemAlreadySolved(st, it.id));

      const results = [];
      for (let i = 0; i < items.length; i++) {
        if (destroyed) return;
        const res = await gradeSingleExamItem(items[i], answers.get(i));
        results.push(res);
      }

      if (destroyed) return;

      // Offline / network error preservation: NEVER lose student code or grade as wrong on offline drop!
      const networkErrCount = results.filter((r) => r.networkError).length;
      const classReqCount = results.filter((r) => r.classRequired).length;
      if (classReqCount > 0) {
        submitted = false;
        statusHost.replaceChildren(
          renderAccessNotice("Your class pass needs to be refreshed before grading. All of your Mock Final code and answers are preserved.")
        );
        showQuestion(currentIdx);
        return;
      }
      if (networkErrCount > 0) {
        submitted = false;
        statusHost.replaceChildren(
          el("div", { class: "note warn stack", style: { gap: "8px" }, role: "alert" },
            el("div", null,
              el("strong", null, "Network interrupted while grading (" + networkErrCount + " item" + (networkErrCount === 1 ? "" : "s") + " unreachable). "),
              "All of your code and answers are safely preserved — reconnect and retry grading."
            ),
            el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
              el("button", {
                type: "button",
                class: "btn blue sm",
                onclick: () => submitExam(true)
              }, "Retry grading"),
              el("button", {
                type: "button",
                class: "btn plain sm",
                onclick: () => {
                  statusHost.textContent = "";
                  showQuestion(currentIdx);
                }
              }, "Return to questions")
            )
          )
        );
        return;
      }

      let mockXpEarned = 0;
      let anyOfflineQueued = false;

      for (let i = 0; i < items.length; i++) {
        const res = results[i];
        if (globalThis.PQDeck && typeof PQDeck.recordSeen === "function") {
          PQDeck.recordSeen("mock-final", items[i].id);
        }
        if (res.answered) {
          // NEVER hardcode firstSolve: true! Only unclaimed items can earn first_solve via PQ.State.claimReward.
          const prog = await awardLearningProgress(items[i], {
            correct: res.correct,
            attempts: 1,
            hintsUsed: 0,
            firstSolve: !alreadySolvedBefore[i] && res.firstSolve !== false,
            errorType: res.correct ? null : (res.misconception || "mock_miss"),
            mode: "mock_final"
          });
          if (prog && prog.xp > 0) mockXpEarned += prog.xp;
          if (prog && prog.offlineQueued) anyOfflineQueued = true;
        }
      }

      if (destroyed) return;

      const totalCorrect = results.filter((r) => r.correct).length;
      const gradedCount = results.filter((r) => r.answered).length;
      const pct = items.length ? Math.round((totalCorrect / items.length) * 100) : 0;
      const simBand = pct >= 88
        ? "Exam Ready"
        : pct >= 70
          ? "Strong Final Readiness"
          : pct >= 45
            ? "Developing Final Readiness"
            : pct >= 20
              ? "Building Foundations"
              : "Early Stage";

      // Weekly mock_final_run claim (strictly 1/ISO-week when >= 10 items graded) + persist state.mockFinals & bestMockPct
      let weeklyBonusAwarded = 0;
      if (!isDemo()) {
        if (!Array.isArray(st.mockFinals)) st.mockFinals = [];
        st.mockFinals.push({
          id: "mf-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
          completedAt: Date.now(),
          count: items.length,
          answered: gradedCount,
          correct: totalCorrect,
          pct,
          band: simBand,
          elapsedSec,
          timed: timerMinutes > 0,
          timerMinutes
        });
        if (st.mockFinals.length > 30) {
          st.mockFinals = st.mockFinals.slice(st.mockFinals.length - 30);
        }
        st.bests = st.bests || {};
        st.bests.bestMockPct = Math.max(Number(st.bests.bestMockPct) || 0, pct);

        const minGradedForRun = Math.min(10, Math.max(1, items.length));
        if (gradedCount >= minGradedForRun && globalThis.PQ && PQ.State && typeof PQ.State.claimReward === "function") {
          try {
            if (!activeMockAttempt) {
              await mockAttemptPromise;
            }
            const lastWk = courseWeeks.length ? courseWeeks[courseWeeks.length - 1] : null;
            const runClaim = await PQ.State.claimReward({
              activityId: mockActivityId,
              activityFamily: "mock_final",
              rewardType: "mock_final_run",
              week: lastWk ? (Number(lastWk.week) || weekCount || 1) : 1,
              topic: (lastWk && lastWk.topicId) || getDefaultTopicId(),
              mode: "mock_final",
              difficulty: 3,
              attemptId: activeMockAttempt ? activeMockAttempt.attemptId : null,
              attemptNonce: activeMockAttempt ? activeMockAttempt.attemptNonce : null,
              metadata: { pct, totalCorrect, totalItems: items.length, gradedCount }
            });
            activeMockAttempt = null;
            if (runClaim && runClaim.offline) {
              anyOfflineQueued = true;
            } else if (runClaim && runClaim.awarded && Number(runClaim.awarded_xp) > 0) {
              weeklyBonusAwarded = Math.round(Number(runClaim.awarded_xp));
              mockXpEarned += weeklyBonusAwarded;
            }
          } catch (err) {
            console.warn("PyQuest mock_final_run claim warning", err);
          }
        }

        if (globalThis.PQ && PQ.State) {
          if (typeof PQ.State.checkBadges === "function") PQ.State.checkBadges();
          if (typeof PQ.State.checkMeaningfulBadges === "function") PQ.State.checkMeaningfulBadges();
          if (typeof PQ.State.save === "function") PQ.State.save();
        }
      }

      if (destroyed) return;

      // Per-week breakdown
      const byWeek = new Map();
      for (const r of results) {
        const wk = M ? M.resolveItemWeek(r.item) : (r.item.week || 1);
        const entry = byWeek.get(wk) || { week: wk, ok: 0, total: 0 };
        entry.total++;
        if (r.correct) entry.ok++;
        byWeek.set(wk, entry);
      }

      const weekRows = Array.from(byWeek.values()).sort((a, b) => a.week - b.week).map((row) => {
        const meta = M ? M.getWeekMeta(row.week) : null;
        const okAll = row.ok === row.total;
        return el("div", { class: "row", style: { justifyContent: "space-between", flexWrap: "wrap", gap: "8px", padding: "6px 0", borderBottom: "1px solid var(--line)" } },
          el("span", null, el("strong", null, "Week " + String(row.week).padStart(2, "0") + ": "), meta ? meta.shortTitle : ("Week " + row.week)),
          el("div", { class: "row", style: { gap: "8px" } },
            el("span", { class: okAll ? "pill ok" : "pill warn" }, row.ok + " / " + row.total + " correct"),
            !okAll && typeof onPracticeWeek === "function"
              ? el("button", { type: "button", class: "btn plain sm", onclick: () => onPracticeWeek(row.week) }, "Train Week " + row.week)
              : null
          )
        );
      });

      const qReview = results.map((r, idx) => {
        const wk = M ? M.resolveItemWeek(r.item) : (r.item.week || 1);
        const title = r.item.title || r.item.q || r.item.prompt || r.item.id;
        return el("div", { class: "pq-fe-weak-card" },
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
            el("span", { class: r.correct ? "pill ok" : "pill bad" }, r.correct ? "✓ Q" + (idx + 1) + " Correct" : (r.answered ? "✗ Q" + (idx + 1) + " Review" : "○ Q" + (idx + 1) + " Skipped")),
            el("span", { class: "pill" }, "Week " + wk + " · " + formatLabel(r.fmt)),
            el("strong", { class: "grow", style: { minWidth: "0", overflowWrap: "anywhere" } }, String(title).slice(0, 120))
          ),
          r.explanation ? el("div", { class: "small dim" }, r.explanation) : null,
          !r.correct && typeof onPracticeWeek === "function"
            ? el("div", null, el("button", { type: "button", class: "btn plain sm", onclick: () => onPracticeWeek(wk) }, "Practice Week " + wk + " now"))
            : null
        );
      });

      statusHost.textContent = "";
      navRow.replaceChildren(
        ...results.map((r, idx) => el("span", { class: "pq-fe-qpill " + (r.correct ? "ok" : "bad") }, String(idx + 1)))
      );

      stageHost.replaceChildren(
        el("section", { class: "card stack", "aria-label": "Mock Final review" },
          el("div", { class: "pq-fe-banner" },
            el("strong", null, "Practice simulation — not the official exam"),
            el("span", { class: "small" }, isDemo() ? "Teacher Demo · Zero student data recorded" : "Use this review to focus your next study sessions")
          ),
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "10px", alignItems: "center" } },
            el("h2", { class: "grow" }, "Mock Final Review"),
            el("span", { class: bandPillClass(simBand) }, simBand)
          ),
          el("div", { class: "statgrid" },
            el("div", { class: "statbox" }, el("b", null, totalCorrect + " / " + items.length), el("span", null, "Score")),
            el("div", { class: "statbox" }, el("b", null, pct + "%"), el("span", null, "Readiness Score")),
            el("div", { class: "statbox" }, el("b", null, Math.floor(elapsedSec / 60) + ":" + String(elapsedSec % 60).padStart(2, "0")), el("span", null, "Elapsed Time")),
            el("div", { class: "statbox" },
              el("b", null, isDemo() ? "Demo" : anyOfflineQueued ? "Queued" : "+" + mockXpEarned + " XP"),
              el("span", null, isDemo() ? "Zero writes" : anyOfflineQueued ? "Syncs when online" : (weeklyBonusAwarded > 0 ? "Incl. weekly run bonus" : (mockXpEarned === 0 ? "Practice mode" : "New items claimed")))
            )
          ),
          el("div", { class: "stack", style: { gap: "4px" } },
            el("div", { class: "eyebrow" }, weekCount > 0 ? ("Per-Topic Indicators (Weeks 1–" + weekCount + ")") : "Per-Topic Indicators"),
            ...weekRows
          ),
          el("div", { class: "stack", style: { gap: "8px" } },
            el("div", { class: "eyebrow" }, "Question-by-Question Review"),
            ...qReview
          ),
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
            typeof onExit === "function"
              ? el("button", { type: "button", class: "btn blue", onclick: onExit }, "Return to Final Exam Prep")
              : null
          )
        )
      );
    }

    if (timerMinutes > 0) {
      timerId = setInterval(() => {
        if (destroyed || submitted) { clearInterval(timerId); return; }
        secondsLeft--;
        const m = Math.floor(Math.max(0, secondsLeft) / 60);
        const s = Math.max(0, secondsLeft) % 60;
        timerBadge.textContent = "Time left: " + m + ":" + String(s).padStart(2, "0");
        if (secondsLeft <= 120) timerBadge.className = "pill bad";
        if (secondsLeft <= 0) {
          clearInterval(timerId);
          submitExam(true);
        }
      }, 1000);
    }

    root.append(
      el("div", { class: "pq-fe-banner" },
        el("div", { class: "stack", style: { gap: "2px" } },
          el("strong", null, "Practice simulation — not the official exam"),
          el("span", { class: "small" }, "Low-stakes practice with no proctoring or monitoring. Review and explanations unlock right after you submit.")
        ),
        el("div", { class: "row", style: { gap: "8px" } },
          timerBadge,
          isDemo() ? el("span", { class: "pill warn" }, "Teacher Demo") : null,
          typeof onExit === "function"
            ? el("button", { type: "button", class: "btn plain sm", onclick: onExit }, "Exit simulation")
            : null
        )
      ),
      navRow,
      statusHost,
      stageHost
    );

    showQuestion(0);

    return Object.freeze({
      el: root,
      destroy() {
        destroyed = true;
        clearInterval(timerId);
        cleanupCurrentWidget();
        if (root.parentNode) root.remove();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 8. Multi-Format Shuffled Practice Session Runner (Topic Review & Mixed Final)
  // ---------------------------------------------------------------------------
  function createPracticeRunner({ title, items, allItems, state, onBack, onLaunchNext }) {
    const M = globalThis.PQMastery;
    let idx = 0;
    let solvedCount = 0;
    let attemptedCount = 0;
    let xpEarned = 0;
    const touchedTopicIds = new Set();
    const startedAt = Date.now();
    let activeHandle = null;
    let destroyed = false;

    const root = el("div", { class: "stack" });
    const topBar = el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px", alignItems: "center" } });
    const stageHost = el("div", { class: "stack" });

    function cleanup() {
      if (activeHandle && activeHandle.destroy) {
        activeHandle.destroy();
        activeHandle = null;
      }
    }

    function showSummary() {
      cleanup();
      const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
      const readiness = M ? M.computeReadiness(state, allItems) : null;
      const topicsTouched = Array.from(touchedTopicIds).map((tid) => {
        return M ? M.computeTopicMastery(tid, state, allItems) : { topicId: tid, title: tid, state: "Learning", stars: 1 };
      });
      const nextRec = readiness && readiness.weakRecommendations && readiness.weakRecommendations[0]
        ? readiness.weakRecommendations[0]
        : null;

      topBar.textContent = "";
      const summaryNode = M && typeof M.renderSessionSummary === "function"
        ? M.renderSessionSummary({
            title: title + " — Complete!",
            solved: solvedCount,
            total: items.length,
            accuracy: attemptedCount > 0 ? Math.round((solvedCount / attemptedCount) * 100) : 0,
            xpEarned,
            topicsTouched,
            nextRecommendation: nextRec,
            elapsedSec,
            demo: isDemo(),
            onBack
          }, onLaunchNext)
        : el("div", { class: "card stack" },
            el("h2", null, "Session complete: " + solvedCount + " / " + items.length + " solved"),
            typeof onBack === "function" ? el("button", { type: "button", class: "btn", onclick: onBack }, "Back") : null
          );
      stageHost.replaceChildren(summaryNode);
    }

    function renderCurrent() {
      if (destroyed) return;
      cleanup();
      if (idx >= items.length) {
        showSummary();
        return;
      }
      const item = items[idx];
      const tid = M ? M.resolveItemTopicId(item) : (item.topicId || item.topic || getDefaultTopicId());
      touchedTopicIds.add(tid);

      topBar.replaceChildren(
        el("span", { class: "pill blue" }, title),
        el("span", { class: "small dim grow" }, "Item " + (idx + 1) + " of " + items.length),
        el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => { idx++; renderCurrent(); }
        }, idx === items.length - 1 ? "Finish session" : "Skip →"),
        typeof onBack === "function"
          ? el("button", { type: "button", class: "btn plain sm", onclick: onBack }, "Exit")
          : null
      );

      let itemDone = false;
      activeHandle = openActivity(item, {
        allItems,
        state,
        onDone: (ev) => {
          if (!itemDone) {
            itemDone = true;
            attemptedCount++;
            if (ev && ev.correct) solvedCount++;
            xpEarned += (ev && ev.xp) || 0;
          }
          const nextBtn = el("button", {
            type: "button",
            class: "btn blue",
            onclick: () => { idx++; renderCurrent(); }
          }, idx === items.length - 1 ? "View Session Summary →" : "Next question (" + (idx + 2) + "/" + items.length + ") →");
          stageHost.append(el("div", { class: "row", style: { justifyContent: "flex-end" } }, nextBtn));
        },
        onWrong: () => {
          if (!itemDone) attemptedCount++;
        },
        onOpenItem: (replacement) => {
          // Insert adaptive similar/harder item right after current slot
          items.splice(idx + 1, 0, replacement);
          idx++;
          renderCurrent();
        },
        onLaunchPractice: (req) => {
          if (typeof onLaunchNext === "function") onLaunchNext(req);
        }
      });

      stageHost.replaceChildren(activeHandle.el);
    }

    root.append(topBar, stageHost);
    if (!items.length) {
      stageHost.replaceChildren(
        el("div", { class: "note warn stack" },
          el("p", null, "No matching practice activities were found for this filter yet."),
          typeof onBack === "function" ? el("button", { type: "button", class: "btn plain sm", onclick: onBack }, "Back to Prep Center") : null
        )
      );
    } else {
      renderCurrent();
    }

    return Object.freeze({
      el: root,
      destroy() {
        destroyed = true;
        cleanup();
        if (root.parentNode) root.remove();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 9. Exam Prep Center: PQFinalExam.renderHub(ctx) (route #final-prep)
  // ---------------------------------------------------------------------------
  function getHubTabs(weekCount) {
    return Object.freeze([
      { id: "readiness", label: "Readiness" },
      { id: "skill-map", label: weekCount > 0 ? (weekCount + "-Week Skill Map") : "Skill Map" },
      { id: "weaknesses", label: "Find My Weaknesses" },
      { id: "topic-review", label: "Topic Review" },
      { id: "mixed", label: "Mixed Practice" },
      { id: "mock-exam", label: "Mock Final" }
    ]);
  }

  function renderHub(ctx = {}) {
    ensureStyles();
    const allItems = getCatalog(ctx.allItems);
    const st = getState(ctx.state);
    const M = globalThis.PQMastery;
    const shortTitle = getCourseShortTitle();
    const courseTitle = getCourseTitle();
    const courseWeeks = getCourseWeeks();
    const weekCount = courseWeeks.length;
    const capstone = getCapstoneConfig();
    const hubTabs = getHubTabs(weekCount);
    const playableItems = allItems.filter((it) => {
      if (!it || !it.id) return false;
      const fmt = M ? M.resolveItemFormat(it) : (it.kind || it.activity_type || "code");
      return ["predict", "concept", "trace", "bug", "decompose", "code", "measure"].includes(fmt);
    });
    const builtWeeksCount = new Set(playableItems.map((it) => (M ? M.resolveItemWeek(it) : (it.week || 1)))).size;

    const defaultMockOptions = (() => {
      if (!playableItems.length) return [];
      if (weekCount >= 12 && playableItems.length >= 14) {
        const opts = [{ n: weekCount, label: weekCount + " Questions (1 per week)" }];
        if (playableItems.length >= 20 && weekCount !== 20) {
          opts.push({ n: 20, label: "20 Questions (Full Mock)" });
        }
        return opts;
      }
      const shortRun = Math.min(playableItems.length, Math.max(builtWeeksCount || 1, Math.min(8, playableItems.length)));
      const fullRun = Math.min(playableItems.length, Math.max(shortRun, Math.min(16, playableItems.length)));
      const opts = [{ n: shortRun, label: shortRun + " Questions (Quick Mock)" }];
      if (fullRun > shortRun) opts.push({ n: fullRun, label: fullRun + " Questions (Extended Mock)" });
      return opts;
    })();

    let activeTab = ctx.tab && hubTabs.some((t) => t.id === ctx.tab) ? ctx.tab : "readiness";
    let selectedWeek = typeof ctx.week === "number" ? ctx.week : (courseWeeks[0] ? Number(courseWeeks[0].week) || 1 : 1);
    let topicLength = typeof ctx.length === "number" ? ctx.length : 10;
    let mixedLength = ctx.tab === "mixed" && typeof ctx.length === "number" ? ctx.length : 15;
    let mixedPrioritizeWeak = true;
    let mockLength = defaultMockOptions.length ? defaultMockOptions[0].n : (weekCount || 14);
    let mockTimerMin = 45;
    let activeRunner = null;
    let destroyed = false;

    const root = el("div", { class: "pq-fe-wrap", "aria-label": shortTitle + " Exam Prep Center" });
    const tabBar = el("div", { class: "seg pq-fe-tabs", role: "tablist", "aria-label": "Exam Prep sections" });
    const bodyHost = el("div", { class: "stack" });

    function cleanupRunner() {
      if (activeRunner && activeRunner.destroy) {
        activeRunner.destroy();
        activeRunner = null;
      }
    }

    function launchTopicReview(weekOrTopicId, length = 10) {
      cleanupRunner();
      const meta = M ? M.getWeekMeta(weekOrTopicId) : null;
      const tid = meta ? meta.topicId : String(weekOrTopicId || getDefaultTopicId());
      if (meta) selectedWeek = meta.week;
      topicLength = length;
      activeTab = "topic-review";
      renderTabs();

      const set = M ? M.pickPracticeSet(tid, allItems, st, length) : [];
      activeRunner = createPracticeRunner({
        title: (meta ? "Week " + meta.week + " · " + meta.shortTitle : "Topic Review"),
        items: set,
        allItems,
        state: st,
        onBack: () => { cleanupRunner(); renderCurrentTab(); },
        onLaunchNext: (rec) => launchTopicReview(rec.topicId || rec.week || 1, rec.length || 5)
      });
      bodyHost.replaceChildren(activeRunner.el);
    }

    function launchMixedPractice(length = 15, prioritizeWeak = true) {
      cleanupRunner();
      mixedLength = length;
      mixedPrioritizeWeak = prioritizeWeak;
      activeTab = "mixed";
      renderTabs();

      const set = M ? M.pickPracticeSet("all", allItems, st, length, { prioritizeWeak }) : [];
      activeRunner = createPracticeRunner({
        title: "Mixed Practice (" + length + " items)",
        items: set,
        allItems,
        state: st,
        onBack: () => { cleanupRunner(); renderCurrentTab(); },
        onLaunchNext: (rec) => launchTopicReview(rec.topicId || rec.week || 1, rec.length || 5)
      });
      bodyHost.replaceChildren(activeRunner.el);
    }

    function launchMockExam(count = mockLength, timerMinutes = 0) {
      cleanupRunner();
      mockLength = count;
      mockTimerMin = timerMinutes;
      activeTab = "mock-exam";
      renderTabs();

      activeRunner = createMockExamRunner({
        allItems,
        state: st,
        count,
        timerMinutes,
        onPracticeWeek: (wk) => launchTopicReview(wk, 5),
        onExit: () => { cleanupRunner(); renderCurrentTab(); }
      });
      bodyHost.replaceChildren(activeRunner.el);
    }

    function renderReadinessTab() {
      const readiness = M ? M.computeReadiness(st, allItems) : {
        overallPct: 0, band: "Early Stage", strong: [], practice: [], priority: [], weakRecommendations: [], byWeek: [], totalWeeksCount: weekCount, completedWeeksCount: 0
      };
      const totalWks = readiness.totalWeeksCount || readiness.byWeek.length || weekCount;
      const topRec = readiness.weakRecommendations[0] || null;
      const badges = M ? M.evaluateMeaningfulBadges(st, allItems) : [];
      const weekLabel = totalWks > 0 ? (totalWks + "-Week ") : "";

      const hero = el("section", { class: "card stack" },
        el("div", { class: "pq-fe-readiness-hero" },
          el("div", { class: "stack", style: { gap: "6px" } },
            el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
              el("span", { class: "eyebrow" }, shortTitle + " " + weekLabel + "Readiness"),
              el("span", { class: bandPillClass(readiness.band) }, readiness.band),
              isDemo() ? el("span", { class: "pill warn" }, "Teacher Demo") : null
            ),
            globalThis.PQ && PQ.bar ? PQ.bar(readiness.overallPct / 100, "blue", "Overall course readiness") : null,
            el("p", { class: "small dim" },
              playableItems.length
                ? ("Learning readiness indicator based on multi-format transfer across " +
                    (totalWks > 0 ? ("all " + totalWks + " " + shortTitle + " syllabus weeks") : (shortTitle + " topics")) +
                    " — not a formal course grade.")
                : (shortTitle + " practice items are coming soon. You can preview the course syllabus outline below.")
            )
          ),
          el("div", { style: { textAlign: "right" } },
            el("div", { class: "pq-fe-pct" }, readiness.overallPct + "%"),
            el("div", { class: "small dim" }, readiness.completedWeeksCount + " / " + totalWks + " strong")
          )
        )
      );

      const nextStudyCard = !playableItems.length
        ? el("section", { class: "card stack" },
            el("div", { class: "eyebrow" }, shortTitle + " · Coming soon"),
            el("h3", null, "Practice bank is being prepared"),
            el("p", { class: "small dim" }, "Once activities for " + shortTitle + " are published, your personalized study plan and mock exams will appear here.")
          )
        : topRec
          ? el("section", { class: "card stack", style: { borderColor: "var(--blue)" } },
              el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
                el("span", { class: "eyebrow grow" }, "What should I study next?"),
                el("span", { class: "pill blue" }, "~" + topRec.minutes + " min")
              ),
              el("h3", null, "Week " + topRec.week + ": " + topRec.title),
              el("p", { class: "small" }, topRec.reason),
              el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
                el("button", {
                  type: "button",
                  class: "btn blue",
                  onclick: () => launchTopicReview(topRec.topicId, 5)
                }, "Start Quick Run (5 items)"),
                el("button", {
                  type: "button",
                  class: "btn plain sm",
                  onclick: () => setTab("weaknesses")
                }, "See all next goals")
              )
            )
          : el("section", { class: "card stack" },
              el("div", { class: "eyebrow" }, "Outstanding coverage"),
              el("h3", null, totalWks > 0 ? ("All " + totalWks + " " + shortTitle + " weeks mastered!") : ("All " + shortTitle + " topics mastered!")),
              el("p", { class: "small" }, "Challenge yourself with a full timed Mock Final simulation to stay sharp."),
              el("div", null, el("button", { type: "button", class: "btn blue", onclick: () => setTab("mock-exam") }, "Open Mock Final"))
            );

      const mkBucket = (title, pillCls, list, emptyMsg) => el("div", { class: "card pq-fe-bucket" },
        el("div", { class: "row" },
          el("span", { class: "eyebrow grow" }, title),
          el("span", { class: pillCls }, String(list.length))
        ),
        list.length
          ? el("div", { class: "pq-fe-chip-list" }, list.map((w) => el("button", {
              type: "button",
              class: "pq-fe-chip",
              onclick: () => launchTopicReview(w.topicId, 5)
            }, "W" + String(w.week).padStart(2, "0") + " · " + (w.shortTitle || w.title))))
          : el("p", { class: "small dim" }, emptyMsg)
      );

      const buckets = el("div", { class: "pq-fe-buckets" },
        mkBucket("Strong", "pill ok", readiness.strong, "Solve 4+ distinct items across formats to turn topics Strong."),
        mkBucket("Keep Practicing", "pill blue", readiness.practice, "Active topics in Practicing or Developing appear here."),
        mkBucket("Priority Focus", "pill warn", readiness.priority, totalWks > 0 ? "No priority gaps remaining!" : "No weeks loaded yet.")
      );

      const capstoneBtn = capstone && Array.isArray(capstone.stages) && capstone.stages.length
        ? el("button", {
            type: "button",
            class: "btn plain sm",
            onclick: () => globalThis.PQ && PQ.go && PQ.go(capstone.route || "capstone")
          }, (capstone.week ? "Week " + capstone.week + " " : "") + (capstone.shortTitle || capstone.title || "Capstone Project") + " (" + capstone.stages.length + " Stages)")
        : null;

      const quickShortcuts = el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
        el("button", { type: "button", class: "btn plain sm", onclick: () => setTab("skill-map") }, "Open " + weekLabel + "Skill Map"),
        el("button", { type: "button", class: "btn plain sm", onclick: () => setTab("mixed") }, "Mixed Practice"),
        el("button", { type: "button", class: "btn plain sm", onclick: () => setTab("mock-exam") }, "Take a Mock Final"),
        capstoneBtn
      );

      const badgeSection = badges.length
        ? el("section", { class: "stack", style: { gap: "8px" } },
            el("div", { class: "eyebrow" }, "Meaningful Mastery Achievements"),
            el("div", { class: "pq-fe-badge-grid" }, badges.map((b) => el("div", {
              class: "pq-fe-badge" + (b.earned ? " earned" : "")
            },
              el("div", { class: "row" },
                el("span", { "aria-hidden": "true" }, b.icon),
                el("strong", { class: "grow", style: { fontSize: "14px" } }, b.name),
                el("span", { class: b.earned ? "pill ok" : "pill" }, b.earned ? "Earned" : b.progress + "/" + b.target)
              ),
              el("div", { class: "small dim" }, b.description)
            )))
          )
        : null;

      bodyHost.replaceChildren(hero, nextStudyCard, buckets, quickShortcuts, badgeSection);
    }

    function renderSkillMapTab() {
      const readiness = M ? M.computeReadiness(st, allItems) : { byWeek: [] };
      const rows = readiness.byWeek.map((w) => el("button", {
        type: "button",
        class: "pq-fe-week-row",
        onclick: () => launchTopicReview(w.topicId, 5)
      },
        el("span", { class: "pq-fe-week-title" },
          el("b", null, "Week " + String(w.week).padStart(2, "0") + " — " + w.title),
          el("small", null,
            w.distinctSolved + " distinct solved · " +
            w.formatsSolved.length + " format" + (w.formatsSolved.length === 1 ? "" : "s") +
            (w.attempts > 0 ? " · " + w.accuracy + "% accuracy" : "")
          )
        ),
        renderStars(w.stars, 5),
        el("span", { class: stateBadgeClass(w.state) }, w.state),
        el("span", { class: "small", style: { color: "var(--blue)", fontWeight: "700" } }, "Practice →")
      ));

      bodyHost.replaceChildren(
        el("div", { class: "stack" },
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
            el("div", { class: "grow" },
              el("h2", null, shortTitle + (weekCount > 0 ? (" " + weekCount + "-Week") : "") + " Skill Map"),
              el("p", { class: "small dim" }, "Click any week to launch a randomized multi-format Topic Review.")
            )
          ),
          rows.length
            ? el("div", { class: "pq-fe-skillmap" }, ...rows)
            : el("div", { class: "note" }, "Syllabus weeks for " + shortTitle + " will appear here once published.")
        )
      );
    }

    function renderWeaknessesTab() {
      const readiness = M ? M.computeReadiness(st, allItems) : { weakRecommendations: [], byWeek: [] };
      const recs = readiness.weakRecommendations || [];
      const misMap = (st && st.mis) || {};
      const activeMis = Object.entries(misMap)
        .filter(([k, v]) => v && Number(v.n) >= 2 && globalThis.PQC && PQC.mis && PQC.mis[k])
        .map(([k, v]) => ({ key: k, n: Number(v.n) || 0, info: PQC.mis[k] }))
        .sort((a, b) => b.n - a.n)
        .slice(0, 4);

      const cards = recs.map((rec, i) => {
        const microHost = el("div", { class: "stack" });
        let openMicro = false;
        const refreshBtn = el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => {
            openMicro = !openMicro;
            if (!openMicro) { microHost.textContent = ""; return; }
            const topic = globalThis.PQCoach && typeof PQCoach.getTopic === "function" ? PQCoach.getTopic(rec.topicId) : null;
            if (!topic) {
              microHost.replaceChildren(el("div", { class: "note small" }, "Use the Learning Coach during practice for guided hints and examples."));
              return;
            }
            microHost.replaceChildren(
              el("div", { class: "pq-coach-card stack" },
                el("div", { class: "eyebrow" }, "Quick Refresher · " + topic.title),
                el("p", { class: "small" }, topic.concept),
                el("div", { class: "pq-coach-diag" }, el("strong", null, "Watch out: "), topic.mistake),
                el("div", { class: "note" }, el("strong", null, "Strategy: "), topic.strategy)
              )
            );
          }
        }, "Refresh concept");

        return el("div", { class: "pq-fe-weak-card" },
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
            el("span", { class: "pill blue" }, "Goal #" + (i + 1)),
            el("strong", { class: "grow" }, "Week " + rec.week + " — " + rec.title),
            el("span", { class: stateBadgeClass(rec.state) }, rec.state),
            el("span", { class: "small dim" }, "~" + rec.minutes + " min")
          ),
          el("p", { class: "small" }, rec.reason),
          el("div", { class: "row", style: { flexWrap: "wrap", gap: "8px" } },
            el("button", {
              type: "button",
              class: "btn blue sm",
              onclick: () => launchTopicReview(rec.topicId, 5)
            }, "Practice now (5 items)"),
            refreshBtn
          ),
          microHost
        );
      });

      const misSection = activeMis.length
        ? el("section", { class: "card stack" },
            el("div", { class: "eyebrow" }, "Recurring Error Patterns to Watch"),
            ...activeMis.map((m) => el("div", { class: "pq-coach-diag" },
              el("strong", null, m.info.name + ": "),
              m.info.fix
            ))
          )
        : null;

      bodyHost.replaceChildren(
        el("div", { class: "stack" },
          el("div", null,
            el("h2", null, "Your Next Learning Goals"),
            el("p", { class: "small dim" }, "Ranked constructively from your attempts, recurring errors, and syllabus coverage — every focused 5-minute run builds lasting mastery.")
          ),
          cards.length
            ? el("div", { class: "pq-fe-weak-list" }, ...cards)
            : readiness.byWeek.length
              ? el("div", { class: "note ok" }, "All " + readiness.byWeek.length + " " + shortTitle + " topics are mastered! Try Mixed Practice or a Mock Final to keep skills sharp.")
              : el("div", { class: "note" }, "Topics for " + shortTitle + " will appear here once published."),
          misSection
        )
      );
    }

    function renderTopicReviewTab() {
      const weeks = courseWeeks;
      const readiness = M ? M.computeReadiness(st, allItems) : { byWeek: [] };
      const byWk = new Map(readiness.byWeek.map((w) => [w.week, w]));

      if (!weeks.length) {
        bodyHost.replaceChildren(
          el("section", { class: "card stack" },
            el("div", { class: "eyebrow" }, "Multi-Format Shuffled Deck"),
            el("h2", null, "Topic Review"),
            el("div", { class: "note" }, "Syllabus weeks for " + shortTitle + " have not been loaded yet.")
          )
        );
        return;
      }

      const weekSel = el("select", {
        class: "input",
        id: "pq-fe-week-select",
        "aria-label": "Choose " + shortTitle + " week",
        onchange: (e) => { selectedWeek = Number(e.target.value) || 1; }
      }, weeks.map((w) => {
        const m = byWk.get(w.week);
        const opt = el("option", { value: String(w.week) },
          "Week " + String(w.week).padStart(2, "0") + ": " + w.title + (m ? " [" + m.state + "]" : "")
        );
        if (Number(w.week) === Number(selectedWeek)) opt.selected = true;
        return opt;
      }));

      const lenBtns = [
        { len: 5, label: "Quick Run (5)" },
        { len: 10, label: "Training (10)" },
        { len: 15, label: "Deep Practice (15)" }
      ].map((cfg) => el("button", {
        type: "button",
        class: cfg.len === topicLength ? "on" : "",
        onclick: () => { topicLength = cfg.len; renderTopicReviewTab(); }
      }, cfg.label));

      bodyHost.replaceChildren(
        el("section", { class: "card stack" },
          el("div", { class: "eyebrow" }, "Multi-Format Shuffled Deck"),
          el("h2", null, "Topic Review"),
          el("p", { class: "small dim" }, "Select any " + shortTitle + " week for a fresh randomized mix of practice activities."),
          el("label", { class: "field", for: "pq-fe-week-select" }, shortTitle + " Syllabus Week", weekSel),
          el("div", { class: "stack", style: { gap: "6px" } },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Session Length"),
            el("div", { class: "seg" }, ...lenBtns)
          ),
          el("div", { class: "row" },
            el("button", {
              type: "button",
              class: "btn blue",
              disabled: !playableItems.length,
              onclick: () => launchTopicReview(selectedWeek, topicLength)
            }, playableItems.length ? ("Start Topic Review (" + topicLength + " items)") : "Practice items coming soon")
          )
        )
      );
    }

    function renderMixedTab() {
      const lenBtns = [
        { len: 10, label: "Quick 10" },
        { len: 15, label: "15 Questions" },
        { len: 25, label: "25 Questions" }
      ].map((cfg) => el("button", {
        type: "button",
        class: cfg.len === mixedLength ? "on" : "",
        onclick: () => { mixedLength = cfg.len; renderMixedTab(); }
      }, cfg.label));

      const focusBtns = [
        { weak: true, label: "Prioritize weaker topics" },
        { weak: false, label: weekCount > 0 ? ("Even mix across all " + weekCount + " weeks") : "Even mix across all topics" }
      ].map((cfg) => el("button", {
        type: "button",
        class: cfg.weak === mixedPrioritizeWeak ? "on" : "",
        onclick: () => { mixedPrioritizeWeak = cfg.weak; renderMixedTab(); }
      }, cfg.label));

      const topicSummary = courseWeeks.length
        ? courseWeeks.slice(0, 8).map((w) => w.shortTitle || w.title).filter(Boolean).join(", ") + (courseWeeks.length > 8 ? ", and more." : ".")
        : "all available course topics.";

      bodyHost.replaceChildren(
        el("section", { class: "card stack" },
          el("div", { class: "eyebrow" }, weekCount > 0 ? ("Comprehensive " + weekCount + "-Week Mix") : "Comprehensive Course Mix"),
          el("h2", null, "Mixed Practice"),
          el("p", { class: "small dim" }, "Train switching smoothly across " + (weekCount > 0 ? ("all " + weekCount + " ") : "") + shortTitle + " topics — " + topicSummary),
          el("div", { class: "stack", style: { gap: "6px" } },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Practice Length"),
            el("div", { class: "seg" }, ...lenBtns)
          ),
          el("div", { class: "stack", style: { gap: "6px" } },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Selection Focus"),
            el("div", { class: "seg" }, ...focusBtns)
          ),
          el("div", { class: "row" },
            el("button", {
              type: "button",
              class: "btn blue",
              disabled: !playableItems.length,
              onclick: () => launchMixedPractice(mixedLength, mixedPrioritizeWeak)
            }, playableItems.length ? "Start Mixed Practice" : "Practice items coming soon")
          )
        )
      );
    }

    function renderMockExamTab() {
      const countBtns = defaultMockOptions.map((cfg) => el("button", {
        type: "button",
        class: cfg.n === mockLength ? "on" : "",
        onclick: () => { mockLength = cfg.n; renderMockExamTab(); }
      }, cfg.label));

      const timerBtns = [
        { min: 0, label: "Untimed" },
        { min: 30, label: "30 min" },
        { min: 45, label: "45 min" },
        { min: 60, label: "60 min" }
      ].map((cfg) => el("button", {
        type: "button",
        class: cfg.min === mockTimerMin ? "on" : "",
        onclick: () => { mockTimerMin = cfg.min; renderMockExamTab(); }
      }, cfg.label));

      bodyHost.replaceChildren(
        el("section", { class: "card stack" },
          el("div", { class: "pq-fe-banner" },
            el("strong", null, "Practice simulation — not the official exam"),
            isDemo() ? el("span", { class: "pill warn" }, "Teacher Demo · Zero writes") : el("span", { class: "small" }, "Self-paced practice · No proctoring or monitoring")
          ),
          el("h2", null, "Mock Final Exam"),
          el("p", { class: "small" },
            "Simulate a realistic cumulative " + shortTitle + " exam" +
            (builtWeeksCount > 0 && builtWeeksCount < weekCount
              ? (" covering the " + builtWeeksCount + " currently published " + (builtWeeksCount === 1 ? "week" : "weeks"))
              : (weekCount > 0 ? (" spanning all " + weekCount + " weeks") : "")) +
            " with unseen randomized practice items."
          ),
          el("ul", { class: "pq-teacher-list small dim" },
            el("li", null, "Designed purely for learning and exam readiness — self-paced practice with no proctoring or monitoring."),
            el("li", null, "Learning Coach and hints are disabled during the simulation, and one active attempt runs at a time."),
            el("li", null, "Review and explanations are held until you submit the exam, followed by per-week readiness indicators and one-click training buttons.")
          ),
          countBtns.length
            ? el("div", { class: "stack", style: { gap: "6px" } },
                el("span", { class: "small", style: { fontWeight: "700" } }, "Exam Length"),
                el("div", { class: "seg" }, ...countBtns)
              )
            : null,
          el("div", { class: "stack", style: { gap: "6px" } },
            el("span", { class: "small", style: { fontWeight: "700" } }, "Optional Timer"),
            el("div", { class: "seg" }, ...timerBtns)
          ),
          playableItems.length
            ? el("div", { class: "row" },
                el("button", {
                  type: "button",
                  class: "btn blue",
                  onclick: () => launchMockExam(mockLength, mockTimerMin)
                }, "Begin Mock Final (" + mockLength + " items)")
              )
            : el("div", { class: "note" }, "Mock Final unlocks once practice items are published for " + shortTitle + ".")
        )
      );
    }

    function renderCurrentTab() {
      if (destroyed) return;
      cleanupRunner();
      renderTabs();
      if (activeTab === "skill-map") renderSkillMapTab();
      else if (activeTab === "weaknesses") renderWeaknessesTab();
      else if (activeTab === "topic-review") renderTopicReviewTab();
      else if (activeTab === "mixed") renderMixedTab();
      else if (activeTab === "mock-exam") renderMockExamTab();
      else renderReadinessTab();
    }

    function renderTabs() {
      tabBar.replaceChildren(
        ...hubTabs.map((t) => el("button", {
          type: "button",
          role: "tab",
          "aria-selected": String(t.id === activeTab),
          class: t.id === activeTab ? "on" : "",
          onclick: () => setTab(t.id)
        }, t.label))
      );
    }

    function setTab(tabId) {
      if (!hubTabs.some((t) => t.id === tabId)) return;
      activeTab = tabId;
      renderCurrentTab();
    }

    let prepTip = null;
    try {
      if (globalThis.PQHelp && typeof PQHelp.mountContextTip === "function") {
        prepTip = PQHelp.mountContextTip("final-prep");
      }
    } catch {}

    root.append(...[
      el("div", { class: "stack", style: { gap: "4px" } },
        el("div", { class: "eyebrow" }, shortTitle + (courseTitle && courseTitle !== shortTitle ? (" · " + courseTitle) : "")),
        el("h1", null, "Exam Prep Center")
      ),
      prepTip,
      tabBar,
      bodyHost
    ].filter(Boolean));

    if (ctx.autoStart && (ctx.topicId || ctx.week)) {
      launchTopicReview(ctx.topicId || ctx.week, ctx.length || 5);
    } else {
      renderCurrentTab();
    }

    if (ctx.container && ctx.container instanceof Node) {
      ctx.container.replaceChildren(root);
    }

    return Object.freeze({
      el: root,
      crumbs: [["Exam Prep"]],
      setTab,
      launchTopicReview,
      launchMixedPractice,
      launchMockExam,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        cleanupRunner();
        if (root.parentNode) root.remove();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 10. Frozen & Non-Writable Public Export: window.PQFinalExam
  // ---------------------------------------------------------------------------
  const PQFinalExam = Object.freeze({
    renderHub,
    mountDecomposeGame,
    renderCapstoneProject,
    renderSensorProject,
    renderNextActions,
    openActivity
  });

  Object.defineProperty(globalThis, "PQFinalExam", {
    value: PQFinalExam,
    writable: false,
    configurable: false,
    enumerable: true
  });
})();
