(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // PyQuest Arena — Onboarding, How-to-Play & Contextual Help Module
  // Loaded dynamically ONLY after server-verified class access.
  // ---------------------------------------------------------------------------

  const STORAGE_KEY = "pyquest-onboarding-v1";

  const MODE_TIPS = Object.freeze({
    bughunt: "Click the line where the bug actually occurs.",
    sandbox: "Write Python, press RUN, and inspect the output.",
    arena: "Solve randomized challenges and build your score.",
    "final-prep": "Practice across the full CP1 curriculum and identify topics that need more work.",
    decompose: "Put the algorithm steps in order, then see how they turn into Python."
  });

  const CONTROL_TIPS = Object.freeze({
    run: "Execute your Python code.",
    step: "Follow your program one step at a time.",
    teach: "Review the concept without immediately revealing the answer.",
    similar: "Test whether you really understood the idea.",
    harder: "Try a more difficult version of this skill."
  });

  const PRACTICE_MODES = Object.freeze([
    Object.freeze({ icon: "🎯", title: "Campaign", desc: "Follow the CP1 course from Week 1 to Week 14." }),
    Object.freeze({ icon: "🐞", title: "Bug Hunt", desc: "Find and fix broken Python code." }),
    Object.freeze({ icon: "🧩", title: "Puzzle Lab", desc: "Solve programming and logic puzzles." }),
    Object.freeze({ icon: "⚔️", title: "Arena", desc: "Practice randomized challenges." }),
    Object.freeze({ icon: "🎓", title: "Final Exam Prep", desc: "Review weak areas and practice the whole course." })
  ]);

  const COACH_TOOLS = Object.freeze([
    Object.freeze({ name: "Hint", desc: "Get a small next step." }),
    Object.freeze({ name: "Teach Me", desc: "Review the concept without seeing the answer first." }),
    Object.freeze({ name: "Refresh Topic", desc: "Read a short example and common mistake." }),
    Object.freeze({ name: "Why?", desc: "Learn what went wrong after a mistake." })
  ]);

  const HOW_TO_SECTIONS = Object.freeze([
    Object.freeze({
      num: 1,
      title: "Enter the class",
      text: "Use the class code provided by your instructor."
    }),
    Object.freeze({
      num: 2,
      title: "Choose a mode",
      text: "Campaign (follow CP1 in order), Arena (random practice), Bug Hunt (practice debugging), Puzzle Lab (logic and code challenges), Sandbox (experiment with Python freely), Final Exam Prep (review the whole course and weaker topics)."
    }),
    Object.freeze({
      num: 3,
      title: "Solve problems",
      text: "Write Python, predict output, debug code, choose an answer, trace execution, or plan an algorithm."
    }),
    Object.freeze({
      num: 4,
      title: "Run your code",
      parts: Object.freeze([
        "Press ",
        Object.freeze({ strong: "RUN" }),
        " to test Python. Use ",
        Object.freeze({ strong: "STEP THROUGH" }),
        " to follow your program one step at a time."
      ])
    }),
    Object.freeze({
      num: 5,
      title: "Ask for help",
      parts: Object.freeze([
        "Use ",
        Object.freeze({ strong: "Hint" }),
        ", ",
        Object.freeze({ strong: "Teach Me" }),
        ", ",
        Object.freeze({ strong: "Refresh Topic" }),
        ", and ",
        Object.freeze({ strong: "Why?" }),
        " to learn the concept without jumping straight to the answer."
      ])
    }),
    Object.freeze({
      num: 6,
      title: "Earn progress",
      parts: Object.freeze([
        Object.freeze({ strong: "XP" }),
        " tracks your personal progress and milestones, while ",
        Object.freeze({ strong: "League Fair Play" }),
        " (",
        Object.freeze({ strong: "League Score & Explorer Ranks" }),
        ") rewards broad exploration and mastery across CP1 weeks, topics, and modes rather than repeating already-solved activities. Learning Python is always more important than XP."
      ])
    }),
    Object.freeze({
      num: 7,
      title: "Save progress",
      text: "Practice freely right away as a guest (saved locally on this device). Optional Google login saves your progress across devices and unlocks official Class League participation.",
      showGoogleCta: true
    }),
    Object.freeze({
      num: 8,
      title: "Prepare for the final",
      text: "Use Skill Map, Topic Review, Weakness Training, Mixed Practice, and Mock Final to solve unfamiliar Python problems on your own."
    })
  ]);

  // Session-only memory fallback (used if browser storage is blocked or in demo mode)
  let memRecord = {
    onboarded: false,
    skipped: false,
    completedAt: 0,
    modes: {},
    tips: {}
  };
  const demoModes = new Set();
  const demoTips = new Set();

  // Active modal & single-tooltip state
  let activeModal = null;
  let activeTooltip = null;
  let readyBannerEl = null;
  let readyBannerTimer = null;
  let tipUidCounter = 0;
  let baseStylesInjected = false;

  // ---------------------------------------------------------------------------
  // 1. Safe Environment, Role & State Helpers
  // ---------------------------------------------------------------------------

  function isDemoMode() {
    try {
      if (globalThis.PQTeacher && typeof PQTeacher.isDemoMode === "function" && PQTeacher.isDemoMode() === true) {
        return true;
      }
      if (globalThis.PQCloud && typeof PQCloud.isTeacher === "function" && PQCloud.isTeacher() === true) {
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  function isGuestSession() {
    if (isDemoMode()) return false;
    try {
      if (globalThis.PQCloud) {
        if (typeof PQCloud.isGuest === "function") return PQCloud.isGuest() === true;
        if (typeof PQCloud.isSignedIn === "function") return !PQCloud.isSignedIn();
      }
    } catch {
      return true;
    }
    return true;
  }

  function getAppState(explicitState) {
    if (explicitState && typeof explicitState === "object") return explicitState;
    try {
      if (globalThis.PQ && PQ.State) {
        if (typeof PQ.State.get === "function") {
          const got = PQ.State.get();
          if (got && typeof got === "object") return got;
        }
        if (PQ.State.s && typeof PQ.State.s === "object") return PQ.State.s;
      }
    } catch {}
    return null;
  }

  function normalizeKeyMap(raw) {
    const out = {};
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw)) {
        if (v) out[String(k)] = true;
      }
    }
    return out;
  }

  function readStoredRecord() {
    try {
      if (!globalThis.localStorage) return cloneRecord(memRecord);
      const raw = globalThis.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneRecord(memRecord);
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return cloneRecord(memRecord);
      const rec = {
        onboarded: Boolean(parsed.onboarded),
        skipped: Boolean(parsed.skipped),
        completedAt: Number(parsed.completedAt) || 0,
        modes: normalizeKeyMap(parsed.modes),
        tips: normalizeKeyMap(parsed.tips)
      };
      memRecord = cloneRecord(rec);
      return rec;
    } catch {
      return cloneRecord(memRecord);
    }
  }

  function writeStoredRecord(rec) {
    const clean = {
      onboarded: Boolean(rec.onboarded),
      skipped: Boolean(rec.skipped),
      completedAt: Number(rec.completedAt) || 0,
      modes: normalizeKeyMap(rec.modes),
      tips: normalizeKeyMap(rec.tips)
    };
    memRecord = cloneRecord(clean);
    try {
      if (globalThis.localStorage) {
        globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      }
    } catch {
      // Storage unavailable or full — keep in-memory fallback without breaking gameplay
    }
    return clean;
  }

  function cloneRecord(rec) {
    return {
      onboarded: Boolean(rec && rec.onboarded),
      skipped: Boolean(rec && rec.skipped),
      completedAt: Number(rec && rec.completedAt) || 0,
      modes: normalizeKeyMap(rec && rec.modes),
      tips: normalizeKeyMap(rec && rec.tips)
    };
  }

  function mergeWithStateSettings(rec, explicitState) {
    const merged = cloneRecord(rec);
    const st = getAppState(explicitState);
    const settings = st && st.settings && typeof st.settings === "object" ? st.settings : null;
    if (!settings) return merged;

    if (settings.onboarded) merged.onboarded = true;
    if (settings.onboardingSkipped) merged.skipped = true;
    if (Number(settings.onboardedAt) > 0 && !merged.completedAt) {
      merged.completedAt = Number(settings.onboardedAt);
    }
    const helpSeen = settings.helpSeen && typeof settings.helpSeen === "object" ? settings.helpSeen : null;
    if (helpSeen) {
      merged.modes = { ...merged.modes, ...normalizeKeyMap(helpSeen.modes) };
      merged.tips = { ...merged.tips, ...normalizeKeyMap(helpSeen.tips) };
    }
    return merged;
  }

  function syncRecordToState(rec) {
    if (isDemoMode()) return;
    try {
      const st = getAppState();
      if (!st || typeof st !== "object") return;
      if (!st.settings || typeof st.settings !== "object") st.settings = {};
      if (rec.onboarded) st.settings.onboarded = true;
      const existingHelp = st.settings.helpSeen && typeof st.settings.helpSeen === "object"
        ? st.settings.helpSeen
        : {};
      st.settings.helpSeen = {
        modes: { ...normalizeKeyMap(existingHelp.modes), ...normalizeKeyMap(rec.modes) },
        tips: { ...normalizeKeyMap(existingHelp.tips), ...normalizeKeyMap(rec.tips) }
      };
      if (globalThis.PQ && PQ.State) {
        if (typeof PQ.State.save === "function") PQ.State.save();
        if (typeof PQ.State.persistNow === "function") PQ.State.persistNow();
      }
    } catch {}
  }

  function hasMeaningfulProgress(st) {
    if (!st || typeof st !== "object") return false;
    if ((Number(st.xp) || 0) > 0) return true;
    if (st.done && typeof st.done === "object" && Object.keys(st.done).length > 0) return true;
    if (st.evidence && typeof st.evidence === "object" && Object.keys(st.evidence).length > 0) return true;
    if (st.badges && typeof st.badges === "object" && Object.keys(st.badges).length > 0) return true;
    if (st.meaningfulBadges && typeof st.meaningfulBadges === "object" && Object.keys(st.meaningfulBadges).length > 0) return true;
    if (st.arena && ((Number(st.arena.wins) || 0) + (Number(st.arena.losses) || 0)) > 0) return true;
    if (st.bots && typeof st.bots === "object" && Object.keys(st.bots).length > 0) return true;
    if (st.rooms && typeof st.rooms === "object" && Object.keys(st.rooms).length > 0) return true;
    if (st.daily && typeof st.daily === "object" && Object.keys(st.daily).length > 0) return true;
    if (st.bosses && typeof st.bosses === "object" && Object.keys(st.bosses).length > 0) return true;
    if (Array.isArray(st.mockFinals) && st.mockFinals.length > 0) return true;
    return false;
  }

  // ---------------------------------------------------------------------------
  // 2. Public State Persistence API
  // ---------------------------------------------------------------------------

  function getRecord(explicitState) {
    const base = readStoredRecord();
    return mergeWithStateSettings(base, explicitState);
  }

  function hasCompletedOnboarding(explicitState) {
    const rec = getRecord(explicitState);
    return Boolean(rec.onboarded || rec.skipped);
  }

  function shouldAutoShowOnboarding(explicitState) {
    if (isDemoMode()) return false;
    try {
      if (globalThis.PQCloud && typeof PQCloud.hasAppAccess === "function" && PQCloud.hasAppAccess() === false) {
        return false;
      }
    } catch {}
    const st = getAppState(explicitState);
    if (hasCompletedOnboarding(st)) return false;
    if (hasMeaningfulProgress(st)) return false;
    return true;
  }

  function markOnboardingDone(opts = {}) {
    const skipped = Boolean(opts && opts.skipped);
    const now = Date.now();
    if (isDemoMode()) {
      return {
        onboarded: true,
        skipped,
        completedAt: now,
        modes: {},
        tips: {},
        demo: true
      };
    }
    const cur = getRecord();
    const alreadyDone = Boolean(cur.onboarded && !cur.skipped);
    const next = {
      ...cur,
      onboarded: true,
      skipped: alreadyDone ? false : skipped,
      completedAt: cur.completedAt || now
    };
    const saved = writeStoredRecord(next);
    syncRecordToState(saved);
    return saved;
  }

  function hasSeenModeHelp(modeKey, explicitState) {
    const k = String(modeKey || "").trim();
    if (!k) return true;
    if (isDemoMode() && demoModes.has(k)) return true;
    const rec = getRecord(explicitState);
    return Boolean(rec.modes && rec.modes[k]);
  }

  function markModeHelpSeen(modeKey) {
    const k = String(modeKey || "").trim();
    if (!k) return false;
    if (isDemoMode()) {
      demoModes.add(k);
      return true;
    }
    const cur = getRecord();
    if (cur.modes[k]) {
      syncRecordToState(cur);
      return true;
    }
    cur.modes[k] = true;
    const saved = writeStoredRecord(cur);
    syncRecordToState(saved);
    return true;
  }

  function hasSeenTip(tipKey, explicitState) {
    const k = String(tipKey || "").trim();
    if (!k) return true;
    if (isDemoMode() && demoTips.has(k)) return true;
    const rec = getRecord(explicitState);
    return Boolean(rec.tips && rec.tips[k]);
  }

  function markTipSeen(tipKey) {
    const k = String(tipKey || "").trim();
    if (!k) return false;
    if (isDemoMode()) {
      demoTips.add(k);
      return true;
    }
    const cur = getRecord();
    if (cur.tips[k]) {
      syncRecordToState(cur);
      return true;
    }
    cur.tips[k] = true;
    const saved = writeStoredRecord(cur);
    syncRecordToState(saved);
    return true;
  }

  // ---------------------------------------------------------------------------
  // 3. Safe DOM Helpers & Minimal Fallback Styles (cascades BEFORE pyquest-ui.css)
  // ---------------------------------------------------------------------------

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
    const add = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(add);
      else node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(add);
    return node;
  }

  function ensureBaseStyles() {
    if (baseStylesInjected || typeof document === "undefined" || !document.head) return;
    if (document.getElementById("pq-help-base-style")) {
      baseStylesInjected = true;
      return;
    }
    baseStylesInjected = true;
    const style = document.createElement("style");
    style.id = "pq-help-base-style";
    style.textContent = [
      "body.pq-help-modal-open{overflow:hidden}",
      ".pq-help-backdrop{position:fixed;inset:0;z-index:26000;background:rgba(12,18,38,.66);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}",
      ".pq-help-modal{display:flex;flex-direction:column;width:min(640px,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:var(--card,#fff);color:var(--ink,#17203b);border:2px solid var(--edge,#17203b);border-radius:8px;box-shadow:0 16px 40px rgba(0,0,0,.35);overflow:hidden;min-width:0;box-sizing:border-box}",
      ".pq-help-header{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:2px solid var(--line,#cbd3e9);background:var(--card,#fff)}",
      ".pq-help-body{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:16px;display:flex;flex-direction:column;gap:14px}",
      ".pq-help-footer{flex:0 0 auto;display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding:12px 16px;border-top:2px solid var(--line,#cbd3e9);background:var(--card,#fff)}",
      ".pq-help-close{appearance:none;border:2px solid var(--line,#cbd3e9);background:var(--card,#fff);color:var(--ink,#17203b);border-radius:6px;min-width:40px;min-height:40px;font-size:20px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none}",
      ".pq-onboard-progress{display:flex;align-items:center;gap:10px;min-width:0}",
      ".pq-step-label{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--ink-2,#55608a)}",
      ".pq-step-dots{display:inline-flex;align-items:center;gap:6px}",
      ".pq-step-dot{width:8px;height:8px;border-radius:999px;background:var(--line,#cbd3e9)}",
      ".pq-step-dot.active{width:20px;background:var(--blue,#2c5fd3)}",
      ".pq-step-dot.done{background:var(--ok,#157a54)}",
      ".pq-mode-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}",
      ".pq-mode-tile{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:2px solid var(--line,#cbd3e9);border-radius:6px;background:var(--sunk,#e2e7f4);min-width:0}",
      ".pq-mode-icon{font-size:20px;line-height:1.2;flex:none}",
      ".pq-coach-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}",
      ".pq-coach-item{padding:10px 12px;border:2px solid var(--line,#cbd3e9);border-radius:6px;background:var(--sunk,#e2e7f4)}",
      ".pq-howto-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}",
      ".pq-howto-section{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:2px solid var(--line,#cbd3e9);border-radius:6px;background:var(--sunk,#e2e7f4);min-width:0}",
      ".pq-howto-num{flex:none;width:26px;height:26px;border-radius:999px;background:var(--blue,#2c5fd3);color:var(--blue-ink,#fff);font-size:13px;font-weight:700;display:grid;place-items:center}",
      ".pq-ctx-tip{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 12px;border:2px solid var(--blue,#2c5fd3);border-radius:6px;background:var(--blue-soft,#dfe8fc);color:var(--ink,#17203b);font-size:14px;min-width:0}",
      ".pq-ctx-tip-copy{flex:1 1 180px;min-width:0;overflow-wrap:anywhere}",
      ".pq-tip-pop{position:fixed;z-index:26500;max-width:min(260px,calc(100vw - 16px));padding:8px 10px;border-radius:6px;border:2px solid var(--edge,#17203b);background:var(--ink,#17203b);color:var(--card,#fff);font-size:13px;line-height:1.35;box-shadow:0 8px 20px rgba(0,0,0,.28);display:flex;align-items:center;gap:8px;box-sizing:border-box}",
      ".pq-tip-pop-ok{appearance:none;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.14);color:inherit;border-radius:4px;padding:3px 8px;font-size:12px;font-weight:700;cursor:pointer;flex:none}",
      ".pq-ready-banner{position:fixed;right:16px;bottom:16px;z-index:25500;max-width:min(380px,calc(100vw - 32px));background:var(--card,#fff);color:var(--ink,#17203b);border:2px solid var(--edge,#17203b);border-radius:8px;padding:12px 14px;box-shadow:0 10px 26px rgba(0,0,0,.22);display:flex;flex-direction:column;gap:8px;box-sizing:border-box}",
      ".pq-rec-card{display:flex;flex-direction:column;gap:10px}",
      "@media(max-width:480px){.pq-help-footer{flex-direction:column-reverse;align-items:stretch}.pq-help-footer .btn{width:100%;min-height:44px}}",
      "@media(prefers-reduced-motion:reduce){.pq-help-backdrop,.pq-help-modal,.pq-tip-pop,.pq-ready-banner{animation:none!important;transition:none!important}}"
    ].join("\n");
    const firstSheet = document.head.querySelector("link[rel='stylesheet'], style");
    if (firstSheet) document.head.insertBefore(style, firstSheet);
    else document.head.appendChild(style);
  }

  function getFocusableElements(container) {
    if (!container) return [];
    const nodes = container.querySelectorAll(
      "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
    );
    return Array.from(nodes).filter((node) => {
      if (!(node instanceof HTMLElement)) return false;
      if (node.offsetParent === null && getComputedStyle(node).position !== "fixed") return false;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 || rect.height > 0;
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Smart Dashboard Recommendation (buildRecommendation & renderRecommendedCard)
  // ---------------------------------------------------------------------------

  function findNextCampaignStep(st) {
    try {
      if (globalThis.PQ && PQ.State && typeof PQ.State.nextMission === "function") {
        const nx = PQ.State.nextMission();
        if (nx && nx.world) {
          const meta = typeof PQ.State.missionMeta === "function" && nx.mission
            ? PQ.State.missionMeta(nx.mission)
            : null;
          return {
            world: nx.world,
            mission: nx.mission || null,
            missionTitle: (meta && meta.title) || (nx.mission && nx.mission.title) || ""
          };
        }
      }
      const worlds = globalThis.PQC && Array.isArray(PQC.worlds) ? PQC.worlds : [];
      const done = (st && st.done) || {};
      const ev = (st && st.evidence) || {};
      for (const w of worlds) {
        const m = (w.missions || []).find((x) => {
          const k = x.type === "bot" ? x.level : x.type === "bug" ? x.bug : x.type === "decompose" ? (x.decompose || x.id) : x.id;
          return !done[k] && !(ev[k] && ev[k].solvedAt);
        });
        if (m) return { world: w, mission: m, missionTitle: m.title || "" };
      }
    } catch {}
    return null;
  }

  function getWeekTopicLabel(weekNum, fallback) {
    try {
      if (globalThis.PQMastery && typeof PQMastery.getWeekMeta === "function") {
        const meta = PQMastery.getWeekMeta(weekNum);
        if (meta) return meta.shortTitle || meta.title || fallback;
      }
    } catch {}
    return fallback || ("Week " + weekNum);
  }

  function buildRecommendation(explicitState, allItems) {
    const st = getAppState(explicitState) || {};
    const doneKeys = Object.keys(st.done || {}).filter((k) => !k.includes(":"));
    const evSolved = Object.values(st.evidence || {}).filter((e) => e && (e.solvedAt || (Number(e.correctCount) || 0) > 0));
    const solvedCount = Math.max(doneKeys.length, evSolved.length);
    const hasProgress = hasMeaningfulProgress(st) || solvedCount > 0;

    // 1) Brand-new student (0 solved, 0 XP)
    if (!hasProgress) {
      return {
        kind: "start",
        eyebrow: "RECOMMENDED FOR YOU",
        title: "Start Week 1 — Variables & Data Types",
        reason: "Begin the CP1 course with your first short Python missions.",
        actionLabel: "START CAMPAIGN",
        route: "#world-w1"
      };
    }

    // Compute readiness from PQMastery when available
    let readiness = null;
    try {
      if (globalThis.PQMastery && typeof PQMastery.computeReadiness === "function") {
        const catalog = Array.isArray(allItems) && allItems.length
          ? allItems
          : (typeof PQMastery.collectAllItems === "function" ? PQMastery.collectAllItems() : []);
        readiness = PQMastery.computeReadiness(st, catalog);
      }
    } catch {
      readiness = null;
    }

    // 2) Returning student with an urgent weak topic they already attempted
    if (readiness && Array.isArray(readiness.byWeek)) {
      const attemptedByTopic = new Map();
      for (const w of readiness.byWeek) {
        if (w && w.topicId) attemptedByTopic.set(w.topicId, w);
      }
      const weakRecs = Array.isArray(readiness.weakRecommendations) ? readiness.weakRecommendations : [];
      const urgentWeak = weakRecs.find((r) => {
        const wm = attemptedByTopic.get(r.topicId);
        if (!wm || (Number(wm.attempts) || 0) === 0) return false;
        const hasErrors = Array.isArray(wm.errorTypes) && wm.errorTypes.length > 0 && (Number(wm.accuracy) || 0) < 75;
        const struggling = wm.state === "Learning" || wm.state === "Practicing";
        return hasErrors || (struggling && (Number(wm.readinessScore) || 0) < 55);
      });

      if (urgentWeak) {
        const label = urgentWeak.shortTitle || urgentWeak.title || ("Week " + urgentWeak.week);
        return {
          kind: "weakness",
          eyebrow: "RECOMMENDED FOR YOU",
          title: "Practice " + label + " — needs review",
          reason: "A short 5-question review will fix mistakes in Week " + urgentWeak.week + ".",
          actionLabel: "PRACTICE TOPIC",
          route: "#final-prep",
          launchFinalPrep: {
            tab: "topic-review",
            topicId: urgentWeak.topicId,
            week: urgentWeak.week,
            length: 5,
            autoStart: true
          },
          secondaryLabel: "Try a 10-question Final Mix",
          secondaryRoute: "#final-prep",
          secondaryFinalPrep: {
            tab: "mixed",
            length: 10
          }
        };
      }
    }

    // 3) Advanced student near or at campaign completion
    const nextStep = findNextCampaignStep(st);
    const strongWeeks = readiness ? (Number(readiness.completedWeeksCount) || 0) : 0;
    if (!nextStep || strongWeeks >= 11) {
      return {
        kind: "final-mix",
        eyebrow: "RECOMMENDED FOR YOU",
        title: "Try a 10-question Final Mix",
        reason: "Practice randomized questions across all 14 CP1 weeks.",
        actionLabel: "START FINAL MIX",
        route: "#final-prep",
        launchFinalPrep: {
          tab: "mixed",
          length: 10
        },
        secondaryLabel: "Open Final Exam Prep",
        secondaryRoute: "#final-prep"
      };
    }

    // 4) Active returning student progressing through Campaign
    const w = nextStep.world;
    const wkNum = Number(w.n) || 1;
    const topicLabel = getWeekTopicLabel(wkNum, w.topic || w.name);
    const targetRoute = nextStep.mission && nextStep.mission.id
      ? "#mission-" + nextStep.mission.id
      : "#world-" + (w.id || ("w" + wkNum));

    return {
      kind: "continue",
      eyebrow: "RECOMMENDED FOR YOU",
      title: "Continue Week " + wkNum + " — " + topicLabel,
      reason: nextStep.missionTitle
        ? "Next mission: " + nextStep.missionTitle + "."
        : "Pick up right where you left off in Campaign.",
      actionLabel: "CONTINUE CAMPAIGN",
      route: targetRoute,
      worldRoute: "#world-" + (w.id || ("w" + wkNum)),
      secondaryLabel: "Final Exam Prep",
      secondaryRoute: "#final-prep"
    };
  }

  function navigateRecommendation(rec, useSecondary = false) {
    if (!rec) return;
    const finalCfg = useSecondary ? rec.secondaryFinalPrep : rec.launchFinalPrep;
    const rawRoute = useSecondary ? (rec.secondaryRoute || "#final-prep") : (rec.route || "#world-w1");

    try {
      if (finalCfg && globalThis.PQ) {
        if (finalCfg.autoStart && typeof PQ.launchPracticeRoute === "function") {
          PQ.launchPracticeRoute(finalCfg);
          return;
        }
        PQ._pendingFinalPrep = { ...finalCfg };
        if (typeof PQ.go === "function") {
          PQ.go("final-prep");
          return;
        }
      }
      const clean = String(rawRoute || "home").replace(/^#/, "");
      if (globalThis.PQ && typeof PQ.go === "function") {
        PQ.go(clean);
      } else if (typeof location !== "undefined") {
        location.hash = "#" + clean;
      }
    } catch {}
  }

  function renderRecommendedCard(explicitState, allItems) {
    ensureBaseStyles();
    const rec = buildRecommendation(explicitState, allItems);

    const actions = el("div", { class: "row pq-rec-actions" },
      el("button", {
        type: "button",
        class: "btn",
        "data-pq-rec-action": rec.kind || "primary",
        onclick: () => navigateRecommendation(rec, false)
      }, rec.actionLabel)
    );

    if (rec.secondaryLabel) {
      actions.append(
        el("button", {
          type: "button",
          class: "btn plain sm",
          onclick: () => navigateRecommendation(rec, true)
        }, rec.secondaryLabel)
      );
    }

    return el("section", {
      class: "card stack pq-rec-card",
      "aria-label": "Recommended for you",
      "data-pq-rec-kind": rec.kind || "default"
    },
      el("div", { class: "eyebrow" }, rec.eyebrow || "RECOMMENDED FOR YOU"),
      el("h3", { class: "pq-rec-title" }, rec.title),
      el("p", { class: "small dim pq-rec-reason" }, rec.reason),
      actions
    );
  }

  // ---------------------------------------------------------------------------
  // 5. Post-Onboarding Non-Blocking Ready Banner
  // ---------------------------------------------------------------------------

  function dismissReadyBanner() {
    if (readyBannerTimer) {
      clearTimeout(readyBannerTimer);
      readyBannerTimer = null;
    }
    if (readyBannerEl && readyBannerEl.parentNode) {
      readyBannerEl.remove();
    }
    readyBannerEl = null;
  }

  function showReadyBanner(explicitState, opts = {}) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureBaseStyles();
    dismissReadyBanner();

    const st = getAppState(explicitState);
    const rec = buildRecommendation(st);
    const returning = hasMeaningfulProgress(st);
    const ctaLabel = returning ? "CONTINUE CAMPAIGN" : "START CAMPAIGN";
    const targetRoute = returning ? (rec.worldRoute || rec.route || "#world-w1") : "#world-w1";

    const banner = el("div", {
      class: "pq-ready-banner",
      role: "status",
      "aria-live": "polite",
      "data-pq-ready-banner": "true"
    },
      el("div", { class: "row", style: { justifyContent: "space-between", alignItems: "flex-start", gap: "8px" } },
        el("div", { class: "grow" },
          el("strong", null, "You're ready. Pick your first mission!")
        ),
        el("button", {
          type: "button",
          class: "pq-help-close",
          style: { minWidth: "32px", minHeight: "32px", fontSize: "16px" },
          "aria-label": "Dismiss ready message",
          onclick: () => dismissReadyBanner()
        }, "×")
      ),
      el("div", { class: "row" },
        el("button", {
          type: "button",
          class: "btn sm",
          onclick: () => {
            dismissReadyBanner();
            if (typeof opts.onAction === "function") {
              try { opts.onAction(rec); } catch {}
              return;
            }
            navigateRecommendation({ ...rec, route: targetRoute, launchFinalPrep: null }, false);
          }
        }, ctaLabel)
      )
    );

    const scheduleAutoHide = () => {
      if (readyBannerTimer) clearTimeout(readyBannerTimer);
      readyBannerTimer = setTimeout(() => dismissReadyBanner(), 10000);
    };
    banner.addEventListener("mouseenter", () => {
      if (readyBannerTimer) { clearTimeout(readyBannerTimer); readyBannerTimer = null; }
    });
    banner.addEventListener("mouseleave", scheduleAutoHide);
    banner.addEventListener("focusin", () => {
      if (readyBannerTimer) { clearTimeout(readyBannerTimer); readyBannerTimer = null; }
    });
    banner.addEventListener("focusout", scheduleAutoHide);

    document.body.appendChild(banner);
    readyBannerEl = banner;
    scheduleAutoHide();
    return banner;
  }

  // ---------------------------------------------------------------------------
  // 6. Accessible Modal Host (Focus Trap, Escape, Trigger Restoration)
  // ---------------------------------------------------------------------------

  function closeModal(opts = {}) {
    if (!activeModal) return false;
    const current = activeModal;
    activeModal = null;

    if (current.onKeydown) {
      document.removeEventListener("keydown", current.onKeydown, true);
    }
    if (current.backdrop && current.backdrop.parentNode) {
      current.backdrop.remove();
    }
    if (document.body) {
      document.body.classList.remove("pq-help-modal-open");
    }

    if (opts.restoreFocus !== false && current.triggerEl && current.triggerEl.isConnected) {
      try {
        current.triggerEl.focus();
      } catch {}
    }
    return true;
  }

  function isModalOpen() {
    return activeModal !== null;
  }

  function mountModal({ kind, modalClass, labelledBy, triggerEl, onEscapeClose }) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureBaseStyles();
    dismissActiveTooltip();

    const prevTrigger = triggerEl instanceof HTMLElement
      ? triggerEl
      : (activeModal && activeModal.triggerEl instanceof HTMLElement)
        ? activeModal.triggerEl
        : (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    // Close any prior help modal without stealing focus before the new one opens
    closeModal({ restoreFocus: false });

    const modal = el("div", {
      class: "pq-help-modal " + modalClass,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": labelledBy,
      tabindex: "-1"
    });

    const backdrop = el("div", {
      class: "pq-help-backdrop",
      "data-pq-modal": kind
    }, modal);

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        if (typeof onEscapeClose === "function") onEscapeClose();
        else closeModal();
      }
    });

    const onKeydown = (e) => {
      if (!activeModal || activeModal.backdrop !== backdrop) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (typeof onEscapeClose === "function") onEscapeClose();
        else closeModal();
        return;
      }
      if (e.key === "Tab") {
        const focusables = getFocusableElements(modal);
        if (!focusables.length) {
          e.preventDefault();
          modal.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || !modal.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (active === last || !modal.contains(active)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", onKeydown, true);
    document.body.classList.add("pq-help-modal-open");
    document.body.appendChild(backdrop);

    activeModal = { kind, backdrop, modal, triggerEl: prevTrigger, onKeydown };
    return activeModal;
  }

  // ---------------------------------------------------------------------------
  // 7. 4-Step Short Onboarding Modal: PQHelp.openOnboarding(opts?)
  // ---------------------------------------------------------------------------

  function openOnboarding(opts = {}) {
    const replay = Boolean(opts && opts.replay);
    const onFinish = typeof opts.onFinish === "function" ? opts.onFinish : null;
    const titleId = "pq-onboard-title";
    let step = 1;

    const finishOnboarding = ({ skipped = false, startGoogle = false } = {}) => {
      const rec = markOnboardingDone({ skipped });
      closeModal({ restoreFocus: !startGoogle });

      if (startGoogle) {
        if (onFinish) {
          try { onFinish({ ...rec, skipped: false, replay, googleSignIn: true }); } catch {}
        }
        if (globalThis.PQCloud && typeof PQCloud.signIn === "function") {
          PQCloud.signIn();
        }
        return;
      }

      const recommendation = buildRecommendation();
      if (!skipped) {
        showReadyBanner(null);
      }
      if (onFinish) {
        try { onFinish({ ...rec, skipped, replay, recommendation }); } catch {}
      }
    };

    const session = mountModal({
      kind: "onboarding",
      modalClass: "pq-onboard-modal",
      labelledBy: titleId,
      triggerEl: opts && opts.triggerEl,
      onEscapeClose: () => finishOnboarding({ skipped: true })
    });
    if (!session) return null;

    const header = el("div", { class: "pq-help-header" });
    const body = el("div", { class: "pq-help-body" });
    const footer = el("div", { class: "pq-help-footer" });
    session.modal.append(header, body, footer);

    function renderStep() {
      const dots = el("div", { class: "pq-step-dots", "aria-hidden": "true" },
        [1, 2, 3, 4].map((n) => el("span", {
          class: "pq-step-dot" + (n === step ? " active" : n < step ? " done" : "")
        }))
      );

      const closeBtn = el("button", {
        type: "button",
        class: "pq-help-close",
        "aria-label": "Close introduction",
        onclick: () => finishOnboarding({ skipped: true })
      }, "×");

      header.replaceChildren(
        el("div", { class: "pq-onboard-progress" },
          el("span", { class: "pq-step-label", "aria-live": "polite" }, "Step " + step + " of 4"),
          dots
        ),
        closeBtn
      );

      let primaryBtn = null;

      if (step === 1) {
        body.replaceChildren(
          el("h2", { id: titleId, class: "pq-help-title" }, "Welcome to PyQuest Arena 🐍🎮"),
          el("p", { class: "pq-help-lead" },
            "Learn Python by solving missions, hunting bugs, competing in challenges, and preparing for your CP1 final exam."
          )
        );
        const skipBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-skip",
          onclick: () => finishOnboarding({ skipped: true })
        }, "SKIP");
        primaryBtn = el("button", {
          type: "button",
          class: "btn pq-onboard-next",
          onclick: () => { step = 2; renderStep(); }
        }, "LET'S GO");
        footer.replaceChildren(skipBtn, primaryBtn);
      } else if (step === 2) {
        const tiles = el("div", { class: "pq-mode-grid" },
          PRACTICE_MODES.map((m) => el("div", { class: "pq-mode-tile" },
            el("span", { class: "pq-mode-icon", "aria-hidden": "true" }, m.icon),
            el("div", { class: "grow" },
              el("strong", null, m.title),
              el("div", { class: "small dim" }, m.desc)
            )
          ))
        );
        body.replaceChildren(
          el("h2", { id: titleId, class: "pq-help-title" }, "Choose how to practice"),
          tiles
        );
        const backBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-back",
          onclick: () => { step = 1; renderStep(); }
        }, "Back");
        const skipBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-skip",
          onclick: () => finishOnboarding({ skipped: true })
        }, "Skip");
        primaryBtn = el("button", {
          type: "button",
          class: "btn pq-onboard-next",
          onclick: () => { step = 3; renderStep(); }
        }, "NEXT");
        footer.replaceChildren(backBtn, skipBtn, primaryBtn);
      } else if (step === 3) {
        const list = el("ul", { class: "pq-coach-list" },
          COACH_TOOLS.map((t) => el("li", { class: "pq-coach-item" },
            el("strong", null, t.name),
            " — ",
            t.desc
          ))
        );
        body.replaceChildren(
          el("h2", { id: titleId, class: "pq-help-title" }, "Stuck?"),
          list,
          el("div", { class: "note pq-help-callout" },
            "Mistakes are part of programming. Try first, then ask for help when you need it."
          )
        );
        const backBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-back",
          onclick: () => { step = 2; renderStep(); }
        }, "Back");
        const skipBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-skip",
          onclick: () => finishOnboarding({ skipped: true })
        }, "Skip");
        primaryBtn = el("button", {
          type: "button",
          class: "btn pq-onboard-next",
          onclick: () => { step = 4; renderStep(); }
        }, "NEXT");
        footer.replaceChildren(backBtn, skipBtn, primaryBtn);
      } else {
        const guest = isGuestSession();
        const backBtn = el("button", {
          type: "button",
          class: "btn plain pq-onboard-back",
          onclick: () => { step = 3; renderStep(); }
        }, "Back");

        if (guest) {
          body.replaceChildren(
            el("h2", { id: titleId, class: "pq-help-title" }, "Want to keep your progress?"),
            el("p", { class: "pq-help-lead" },
              "You can practice freely right now as a guest on this device. Sign in with Google anytime to save your XP, League Score, Explorer Rank, achievements, mastery, weak topics, campaign progress, and final-exam readiness across devices and join the official Class League."
            ),
            el("div", { class: "note pq-help-callout small" },
              el("strong", null, "XP"),
              " tracks personal progress, while ",
              el("strong", null, "League Fair Play"),
              " (League Score & Explorer Ranks) rewards exploring new CP1 weeks, topics, and modes — not repeating already-solved activities."
            )
          );
          const googleBtn = el("button", {
            type: "button",
            class: "btn blue pq-onboard-google",
            onclick: () => finishOnboarding({ skipped: false, startGoogle: true })
          }, "SAVE WITH GOOGLE");
          primaryBtn = el("button", {
            type: "button",
            class: "btn pq-onboard-finish",
            onclick: () => finishOnboarding({ skipped: false })
          }, "CONTINUE AS GUEST");
          footer.replaceChildren(backBtn, googleBtn, primaryBtn);
        } else {
          const demo = isDemoMode();
          body.replaceChildren(
            el("h2", { id: titleId, class: "pq-help-title" }, "You're ready to go"),
            el("p", { class: "pq-help-lead" },
              demo
                ? "Teacher Mode is active — live classroom demos never alter XP, League Score, or student progress."
                : "Your XP, League Score, Explorer Rank, and mastery save automatically to your Google account across devices."
            )
          );
          primaryBtn = el("button", {
            type: "button",
            class: "btn pq-onboard-finish",
            onclick: () => finishOnboarding({ skipped: false })
          }, "START LEARNING");
          footer.replaceChildren(backBtn, primaryBtn);
        }
      }

      session.modal.dataset.step = String(step);
      body.scrollTop = 0;
      if (primaryBtn && typeof primaryBtn.focus === "function") {
        primaryBtn.focus();
      }
    }

    renderStep();

    return Object.freeze({
      close: () => finishOnboarding({ skipped: true }),
      getStep: () => step,
      el: session.modal
    });
  }

  // ---------------------------------------------------------------------------
  // 8. Permanent 8-Section HOW TO PLAY Modal: PQHelp.openHowToPlay(opts?)
  // ---------------------------------------------------------------------------

  function renderSectionCopy(sec) {
    if (Array.isArray(sec.parts)) {
      return sec.parts.map((p) => (typeof p === "string" ? p : el("strong", null, p.strong)));
    }
    return sec.text || "";
  }

  function openHowToPlay(opts = {}) {
    const titleId = "pq-howto-title";
    const origTrigger = opts && opts.triggerEl instanceof HTMLElement
      ? opts.triggerEl
      : (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    const session = mountModal({
      kind: "howto",
      modalClass: "pq-howto-modal",
      labelledBy: titleId,
      triggerEl: origTrigger,
      onEscapeClose: () => closeModal()
    });
    if (!session) return null;

    const closeTopBtn = el("button", {
      type: "button",
      class: "pq-help-close",
      "aria-label": "Close How to Play",
      onclick: () => closeModal()
    }, "×");

    const header = el("div", { class: "pq-help-header" },
      el("h2", { id: titleId, class: "pq-help-title" }, "HOW TO PLAY"),
      closeTopBtn
    );

    const guest = isGuestSession();
    const list = el("ol", { class: "pq-howto-list" },
      HOW_TO_SECTIONS.map((sec) => {
        const content = el("div", { class: "grow stack", style: { gap: "6px" } },
          el("div", null,
            el("strong", null, sec.title),
            " — ",
            renderSectionCopy(sec)
          )
        );
        if (sec.showGoogleCta && guest) {
          content.append(
            el("div", { class: "row" },
              el("button", {
                type: "button",
                class: "btn blue sm pq-howto-google",
                onclick: () => {
                  if (hasCompletedOnboarding()) {
                    syncRecordToState(getRecord());
                  }
                  closeModal({ restoreFocus: false });
                  if (globalThis.PQCloud && typeof PQCloud.signIn === "function") {
                    PQCloud.signIn();
                  }
                }
              }, "SAVE PROGRESS WITH GOOGLE")
            )
          );
        }
        return el("li", { class: "pq-howto-section", "data-pq-howto-step": String(sec.num) },
          el("span", { class: "pq-howto-num", "aria-hidden": "true" }, String(sec.num)),
          content
        );
      })
    );

    const body = el("div", { class: "pq-help-body" }, list);

    const replayBtn = el("button", {
      type: "button",
      class: "btn plain pq-howto-replay",
      onclick: () => {
        openOnboarding({ replay: true, triggerEl: session.triggerEl });
      }
    }, "SHOW INTRO AGAIN");

    const closeFootBtn = el("button", {
      type: "button",
      class: "btn pq-howto-close",
      onclick: () => closeModal()
    }, "CLOSE");

    const footer = el("div", { class: "pq-help-footer" }, replayBtn, closeFootBtn);

    session.modal.append(header, body, footer);
    closeFootBtn.focus();

    return Object.freeze({
      close: () => closeModal(),
      el: session.modal
    });
  }

  // ---------------------------------------------------------------------------
  // 9. Contextual First-Use Guidance: PQHelp.mountContextTip(modeKey, opts?)
  // ---------------------------------------------------------------------------

  function mountContextTip(modeKey, opts = {}) {
    const key = String(modeKey || "").trim();
    const copy = (opts && typeof opts.text === "string" && opts.text.trim())
      ? opts.text.trim()
      : MODE_TIPS[key];
    if (!key || !copy) return null;
    if (!(opts && opts.force) && hasSeenModeHelp(key)) return null;
    if (typeof document === "undefined") return null;

    ensureBaseStyles();

    let tipEl = null;
    const dismiss = () => {
      markModeHelpSeen(key);
      if (tipEl && tipEl.parentNode) {
        tipEl.remove();
      }
      if (opts && typeof opts.onDismiss === "function") {
        try { opts.onDismiss(key); } catch {}
      }
    };

    const dismissBtn = el("button", {
      type: "button",
      class: "btn plain sm pq-ctx-tip-dismiss",
      "aria-label": "Dismiss tip",
      onclick: dismiss,
      onkeydown: (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          dismiss();
        }
      }
    }, "Got it");

    tipEl = el("div", {
      class: "pq-ctx-tip",
      role: "note",
      "data-pq-mode-tip": key
    },
      el("span", { class: "pq-ctx-tip-badge", "aria-hidden": "true" }, "💡"),
      el("div", { class: "pq-ctx-tip-copy" },
        el("strong", null, "Tip: "),
        copy
      ),
      dismissBtn
    );

    if (opts && opts.container instanceof Node) {
      if (opts.append) opts.container.appendChild(tipEl);
      else opts.container.prepend(tipEl);
    }

    return tipEl;
  }

  // ---------------------------------------------------------------------------
  // 10. Sparing One-Time Control Tooltips: PQHelp.attachOneTimeTip(buttonEl, tipKey)
  // ---------------------------------------------------------------------------

  function rectsOverlap(a, b) {
    return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
  }

  function getCodeBlockRects() {
    if (typeof document === "undefined") return [];
    const blocks = document.querySelectorAll(".cv, .ed, pre.console");
    const rects = [];
    for (const node of blocks) {
      if (!(node instanceof HTMLElement)) continue;
      const r = node.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) rects.push(r);
    }
    return rects;
  }

  function positionTooltipSafely(pop, anchor) {
    const ar = anchor.getBoundingClientRect();
    const pr = pop.getBoundingClientRect();
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    const pad = 8;
    const gap = 8;

    const left = Math.max(pad, Math.min(vw - pr.width - pad, ar.left + (ar.width - pr.width) / 2));
    const aboveTop = ar.top - pr.height - gap;
    const belowTop = ar.bottom + gap;

    const codeRects = getCodeBlockRects();
    const makeCandidate = (top, place) => {
      const box = { left, top, right: left + pr.width, bottom: top + pr.height };
      const inView = top >= pad && box.bottom <= vh - pad;
      const hitsCode = codeRects.some((cr) => rectsOverlap(box, cr));
      return { top, place, inView, hitsCode };
    };

    const above = makeCandidate(aboveTop, "top");
    const below = makeCandidate(belowTop, "bottom");

    let chosen = above;
    if (above.inView && !above.hitsCode) chosen = above;
    else if (below.inView && !below.hitsCode) chosen = below;
    else if (above.inView) chosen = above;
    else if (below.inView) chosen = below;
    else {
      chosen = {
        top: Math.max(pad, Math.min(vh - pr.height - pad, aboveTop >= pad ? aboveTop : belowTop)),
        place: aboveTop >= pad ? "top" : "bottom"
      };
    }

    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(chosen.top) + "px";
    pop.dataset.place = chosen.place;
  }

  function dismissActiveTooltip({ markSeen = false } = {}) {
    if (!activeTooltip) return;
    const cur = activeTooltip;
    activeTooltip = null;

    if (cur.hideTimer) clearTimeout(cur.hideTimer);
    if (cur.onKey) document.removeEventListener("keydown", cur.onKey, true);
    if (cur.onViewport) {
      window.removeEventListener("scroll", cur.onViewport, true);
      window.removeEventListener("resize", cur.onViewport);
      window.removeEventListener("hashchange", cur.onViewport);
    }
    if (cur.anchor && cur.anchor.getAttribute("aria-describedby") === cur.popId) {
      cur.anchor.removeAttribute("aria-describedby");
    }
    if (cur.pop && cur.pop.parentNode) {
      cur.pop.remove();
    }
    if (markSeen && cur.key) {
      markTipSeen(cur.key);
    }
  }

  function attachOneTimeTip(buttonEl, tipKey) {
    const key = String(tipKey || "").trim();
    const text = CONTROL_TIPS[key];
    if (!buttonEl || !(buttonEl instanceof HTMLElement) || !text) {
      return () => {};
    }

    // Always set accessible native title fallback & data attribute
    if (!buttonEl.getAttribute("title")) {
      buttonEl.setAttribute("title", text);
    }
    buttonEl.dataset.pqTipKey = key;

    if (hasSeenTip(key)) {
      return () => {};
    }

    ensureBaseStyles();

    const show = () => {
      if (hasSeenTip(key) || !buttonEl.isConnected || isModalOpen()) return;
      if (activeTooltip && activeTooltip.anchor === buttonEl) {
        if (activeTooltip.hideTimer) {
          clearTimeout(activeTooltip.hideTimer);
          activeTooltip.hideTimer = null;
        }
        return;
      }

      // Enforce strictly at most ONE tooltip visible on screen at any time
      dismissActiveTooltip({ markSeen: false });

      const popId = "pq-tip-pop-" + (++tipUidCounter);
      const okBtn = el("button", {
        type: "button",
        class: "pq-tip-pop-ok",
        "aria-label": "Dismiss tooltip",
        onclick: (e) => {
          e.stopPropagation();
          dismissActiveTooltip({ markSeen: true });
          if (buttonEl.isConnected) {
            try { buttonEl.focus(); } catch {}
          }
        }
      }, "Got it");

      const pop = el("div", {
        id: popId,
        class: "pq-tip-pop",
        role: "tooltip",
        "data-pq-tip-pop": key
      },
        el("span", { class: "pq-tip-pop-text" }, text),
        okBtn
      );

      document.body.appendChild(pop);
      positionTooltipSafely(pop, buttonEl);
      buttonEl.setAttribute("aria-describedby", popId);

      const onKey = (e) => {
        if (e.key === "Escape") {
          dismissActiveTooltip({ markSeen: true });
        }
      };
      const onViewport = () => dismissActiveTooltip({ markSeen: false });

      document.addEventListener("keydown", onKey, true);
      window.addEventListener("scroll", onViewport, true);
      window.addEventListener("resize", onViewport);
      window.addEventListener("hashchange", onViewport);

      pop.addEventListener("mouseenter", () => {
        if (activeTooltip && activeTooltip.pop === pop && activeTooltip.hideTimer) {
          clearTimeout(activeTooltip.hideTimer);
          activeTooltip.hideTimer = null;
        }
      });
      pop.addEventListener("mouseleave", scheduleHide);

      activeTooltip = { key, anchor: buttonEl, pop, popId, onKey, onViewport, hideTimer: null };
    };

    const scheduleHide = () => {
      if (!activeTooltip || activeTooltip.anchor !== buttonEl) return;
      if (activeTooltip.hideTimer) clearTimeout(activeTooltip.hideTimer);
      activeTooltip.hideTimer = setTimeout(() => {
        if (!activeTooltip || activeTooltip.anchor !== buttonEl) return;
        const active = document.activeElement;
        if (active === buttonEl || (activeTooltip.pop && activeTooltip.pop.contains(active))) return;
        dismissActiveTooltip({ markSeen: false });
      }, 180);
    };

    const onClick = () => {
      markTipSeen(key);
      if (activeTooltip && activeTooltip.anchor === buttonEl) {
        dismissActiveTooltip({ markSeen: true });
      }
    };

    buttonEl.addEventListener("mouseenter", show);
    buttonEl.addEventListener("focus", show);
    buttonEl.addEventListener("mouseleave", scheduleHide);
    buttonEl.addEventListener("blur", scheduleHide);
    buttonEl.addEventListener("click", onClick);

    return function detachOneTimeTip() {
      buttonEl.removeEventListener("mouseenter", show);
      buttonEl.removeEventListener("focus", show);
      buttonEl.removeEventListener("mouseleave", scheduleHide);
      buttonEl.removeEventListener("blur", scheduleHide);
      buttonEl.removeEventListener("click", onClick);
      if (activeTooltip && activeTooltip.anchor === buttonEl) {
        dismissActiveTooltip({ markSeen: false });
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 11. Export Frozen, Non-Writable window.PQHelp
  // ---------------------------------------------------------------------------

  const api = {
    STORAGE_KEY,
    MODE_TIPS,
    CONTROL_TIPS,
    getRecord,
    hasCompletedOnboarding,
    shouldAutoShowOnboarding,
    markOnboardingDone,
    hasSeenModeHelp,
    markModeHelpSeen,
    hasSeenTip,
    markTipSeen,
    openOnboarding,
    openHowToPlay,
    closeModal,
    isModalOpen,
    mountContextTip,
    attachOneTimeTip,
    dismissActiveTooltip,
    buildRecommendation,
    renderRecommendedCard,
    navigateRecommendation,
    showReadyBanner,
    dismissReadyBanner
  };

  Object.defineProperty(globalThis, "PQHelp", {
    value: Object.freeze(api),
    writable: false,
    configurable: false,
    enumerable: true
  });
})();
