#!/usr/bin/env node
/**
 * PyQuest Randomization, Option Shuffling, Seeded Sync & Transfer-Based Mastery Tests (Part CT)
 *
 * Verifies:
 *   1. Expanded catalog scale (~597 graded keys, 3-4x vs 162 baseline) & 0 duplicate IDs
 *   2. Fisher-Yates PQDeck.draw produces genuinely distinct orders across sessions
 *   3. Bounded recent-item history (MAX_RECENT=40) prevents immediate repeats
 *   4. Pool exhaustion, empty pools, and tight filters fall back safely without crash/undefined
 *   5. PQDeck.shuffleOptions preserves exact correctness mapping & Teacher text-based reveal
 *   6. Deterministic seeded draw & option shuffle keep Class Battle / Arena Duel 100% synchronized
 *      across two independent simulated browsers
 *   7. Spaced review blends earlier rusty weeks without leaking future weeks
 *   8. PQMastery Transfer Guarantee:
 *      - Repeating 1 item 10x NEVER yields Strong/Mastered
 *      - Single-format MCQ-only solving NEVER yields Strong/Mastered
 *      - Multi-format + substantive solving reaches Strong & Mastered
 *      - Bonus non-syllabus items NEVER distort core Final Readiness
 *   9. Non-punitive Learning XP (100% core XP with hints, independence & correction bonuses)
 *  10. Teacher Demo Mode strict zero-mutation (zero localStorage / state.evidence writes)
 *  11. Adaptive pickers (pickSimilar, pickHarder, pickSimpler, pickPracticeSet) & Meaningful Badges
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
const PRIVATE_SQL_PATH = path.join(PYQUEST_DIR, ".private/supabase-complete-migration.sql");
const BASELINE_KEYS = 162;

const checks = [];
function assertCheck(name, ok, detail = "") {
  checks.push({ name, ok: !!ok, detail });
  console.log(`[${ok ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}

function read(rel) {
  return fs.readFileSync(path.join(PYQUEST_DIR, rel), "utf8");
}

function createBrowserSandbox({ teacherDemo = false, withCloud = false } = {}) {
  const coreSrc = read("pyquest-core.js");
  const harnessCut = coreSrc.indexOf("const PQ_HARNESS");
  if (harnessCut <= 0) {
    throw new Error("Could not locate base PQC / const PQ_HARNESS boundary inside pyquest-core.js");
  }
  const basePqcScript = coreSrc.slice(0, harnessCut);

  const storage = new Map();
  const sessStorage = new Map();
  let storageWrites = 0;

  const sandbox = {
    console,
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
    addEventListener() {},
    removeEventListener() {},
    navigator: { onLine: true },
    location: {
      origin: "https://example.test",
      pathname: "/courses/fall/cp1/pyquest/",
      href: "https://example.test/courses/fall/cp1/pyquest/",
      hash: "",
    },
    localStorage: {
      get length() { return storage.size; },
      key: (i) => Array.from(storage.keys())[i] ?? null,
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => {
        storageWrites++;
        storage.set(k, String(v));
      },
      removeItem: (k) => {
        storageWrites++;
        storage.delete(k);
      },
      clear: () => {
        storageWrites++;
        storage.clear();
      },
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
      head: { appendChild() {}, insertBefore() {}, querySelector: () => null },
      body: { classList: { contains: () => false } },
      getElementById: () => null,
      querySelector: () => null,
      addEventListener() {},
      createElement: () => ({ style: {}, dataset: {}, setAttribute() {}, append() {}, appendChild() {}, replaceChildren() {}, addEventListener() {} }),
      createTextNode: (t) => String(t),
    },
  };

  if (teacherDemo) {
    sandbox.PQTeacher = Object.freeze({ isTeacher: () => true, isDemoMode: () => true });
    sandbox.PQCloud = Object.freeze({ isTeacher: () => true });
  } else if (withCloud) {
    sandbox.supabase = {
      createClient: () => ({
        auth: {
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
          getSession: async () => ({ data: { session: null }, error: null }),
          signOut: async () => ({ error: null }),
          signInWithOAuth: async () => ({ error: null }),
        },
        rpc: async () => ({ data: { ok: false }, error: null }),
        from: () => ({
          select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
          upsert: async () => ({ error: null }),
        }),
      }),
    };
  }

  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  const run = (rel) => vm.runInContext(read(rel), ctx, { filename: rel });

  run("curriculum-matrix.js");
  vm.runInContext(basePqcScript, ctx, { filename: "pyquest-core.js#pqc-base" });
  run("curriculum-expansion.js");
  run("bank-w01-w07.js");
  run("bank-w08-w14.js");
  if (typeof sandbox.PQC?.mergeExpandedBanks === "function") {
    sandbox.PQC.mergeExpandedBanks();
  }
  run("deck-mastery.js");
  if (withCloud && !teacherDemo) {
    run("cloud-sync.js");
  }

  return {
    sb: sandbox,
    PQDeck: sandbox.PQDeck,
    PQMastery: sandbox.PQMastery,
    PQCloud: sandbox.PQCloud || null,
    PQC: sandbox.PQC,
    MATRIX: sandbox.PQC_MATRIX,
    storage,
    getStorageWrites: () => storageWrites,
    resetStorageWriteCount: () => { storageWrites = 0; },
  };
}

// ===========================================================================
// 1. Expanded Counts (~597 keys, 3-4x) & 0 Duplicate IDs
// ===========================================================================
const browserA = createBrowserSandbox();
const { PQDeck, PQMastery, PQC, MATRIX } = browserA;
const allItems = PQMastery.collectAllItems();

{
  const uniqueIds = new Set(allItems.map((it) => it.id));
  assertCheck(
    "catalog: PQMastery.collectAllItems() has 0 duplicate IDs and >= 550 playable items",
    uniqueIds.size === allItems.length && allItems.length >= 550,
    `collected=${allItems.length}, unique=${uniqueIds.size}`
  );

  // Verify private migration vault count matches ~597 (3-4x vs 162)
  if (fs.existsSync(PRIVATE_SQL_PATH)) {
    const sql = fs.readFileSync(PRIVATE_SQL_PATH, "utf8");
    const akMatches = [
      ...sql.matchAll(/insert\s+into\s+public\.teacher_answer_keys\s*\([^)]+\)\s*values\s*\(\s*E?'([^']+)'/gi),
    ].map((m) => m[1]);
    const uniqueVault = new Set(akMatches);
    const mult = uniqueVault.size / BASELINE_KEYS;
    assertCheck(
      "scale: expanded answer vault reaches ~597 unique keys (3-4x vs 162 baseline)",
      uniqueVault.size === akMatches.length && uniqueVault.size >= 550 && mult >= 3.0 && mult <= 4.5,
      `keys=${uniqueVault.size}, factor=${mult.toFixed(2)}x`
    );
  }

  // Every official CP1 week 1..14 represented in collectAllItems()
  const countsByWeek = new Map();
  for (let w = 1; w <= 14; w++) countsByWeek.set(w, 0);
  for (const it of allItems) {
    const w = PQMastery.resolveItemWeek(it);
    if (countsByWeek.has(w)) countsByWeek.set(w, countsByWeek.get(w) + 1);
  }
  const minWeekCount = Math.min(...countsByWeek.values());
  assertCheck(
    "catalog: all 14 official CP1 weeks represented in PQMastery.collectAllItems() (>= 20/week)",
    minWeekCount >= 20,
    `min=${minWeekCount}, max=${Math.max(...countsByWeek.values())}`
  );
}

// ===========================================================================
// 2. Fisher-Yates PQDeck.draw Order Diversity Across Sessions
// ===========================================================================
{
  const quizPool = PQC.bank.slice(0, 60);
  const inputCopy = quizPool.map((x) => x.id);
  const shuffledOnce = PQDeck.shuffle(quizPool);
  const inputUnmutated = quizPool.every((x, i) => x.id === inputCopy[i]);
  const multisetPreserved =
    shuffledOnce.length === quizPool.length &&
    new Set(shuffledOnce.map((x) => x.id)).size === quizPool.length;
  assertCheck(
    "shuffle: Fisher-Yates PQDeck.shuffle preserves multiset without mutating input",
    inputUnmutated && multisetPreserved
  );

  const sessionOrders = new Set();
  for (let s = 0; s < 12; s++) {
    PQDeck.resetDeck("session-diversity");
    const batch = PQDeck.draw(quizPool, { bucket: "session-diversity", count: 10 });
    sessionOrders.add(batch.map((x) => x.id).join(","));
  }
  assertCheck(
    "draw: Fisher-Yates PQDeck.draw produces distinct orders across fresh sessions",
    sessionOrders.size >= 10,
    `${sessionOrders.size}/12 unique 10-item sequences`
  );
}

// ===========================================================================
// 3. Bounded Recent-Item History Prevents Immediate Repeats
// ===========================================================================
{
  PQDeck.resetDeck("recent-no-repeat");
  const pool30 = PQC.bank.slice(0, 30);
  const seenAcross4Draws = new Set();
  let repeatCount = 0;

  for (let round = 0; round < 4; round++) {
    const drawn = PQDeck.draw(pool30, { bucket: "recent-no-repeat", count: 5, record: true });
    for (const item of drawn) {
      if (seenAcross4Draws.has(item.id)) repeatCount++;
      seenAcross4Draws.add(item.id);
    }
  }
  assertCheck(
    "recent-history: 4 consecutive 5-item draws from 30-item pool yield 0 immediate repeats",
    repeatCount === 0 && seenAcross4Draws.size === 20,
    `unique=${seenAcross4Draws.size}/20, repeats=${repeatCount}`
  );

  // Bounded ring buffer test (MAX_RECENT = 40)
  PQDeck.resetDeck("ring-bound");
  for (let i = 1; i <= 65; i++) {
    PQDeck.recordSeen("ring-bound", `synthetic-item-${i}`);
  }
  const recent = PQDeck.getRecent("ring-bound");
  assertCheck(
    "recent-history: ring buffer strictly bounded to MAX_RECENT (40) keeping newest items",
    recent.length === PQDeck.MAX_RECENT &&
      recent[0] === "synthetic-item-26" &&
      recent[recent.length - 1] === "synthetic-item-65",
    `len=${recent.length}, first=${recent[0]}, last=${recent[recent.length - 1]}`
  );
}

// ===========================================================================
// 4. Pool Exhaustion & Edge-Case Fallback Safety
// ===========================================================================
{
  PQDeck.resetDeck("tiny-pool");
  const tiny = PQC.bank.slice(0, 3);

  // Exhaust entire tiny pool into recent history
  const first3 = PQDeck.draw(tiny, { bucket: "tiny-pool", count: 3, record: true });
  // Draw again after 100% exhaustion -> must recycle gracefully with 0 crashes/undefined
  const recycled = PQDeck.draw(tiny, { bucket: "tiny-pool", count: 3, record: true });
  // Request more than pool size (count: 10 from 3 items) -> capped safely at 3 unique items
  const overReq = PQDeck.draw(tiny, { bucket: "tiny-pool", count: 10 });
  // Empty pool & impossible filter
  const emptyRes = PQDeck.draw([], { bucket: "tiny-pool", count: 5 });
  const noMatchRes = PQDeck.draw(tiny, { bucket: "tiny-pool", count: 5, weeks: [99] });
  // Difficulty fallback when requested difficulty absent in tiny pool
  const diffFallback = PQDeck.draw(
    tiny.map((x) => ({ ...x, diff: 1, difficulty: "basic" })),
    { bucket: "tiny-pool", count: 2, difficulties: ["stretch"] }
  );

  const allValid = (arr) =>
    Array.isArray(arr) &&
    arr.every((x) => x && typeof x === "object" && typeof x.id === "string") &&
    new Set(arr.map((x) => x.id)).size === arr.length;

  assertCheck(
    "exhaustion: exhausted pool recycles safely without crash, undefined, or duplicates",
    first3.length === 3 &&
      recycled.length === 3 &&
      overReq.length === 3 &&
      allValid(first3) &&
      allValid(recycled) &&
      allValid(overReq),
    `first3=${first3.length}, recycled=${recycled.length}, overReq=${overReq.length}`
  );
  assertCheck(
    "exhaustion: empty pool, unmatched filter, and difficulty fallback return safe arrays",
    emptyRes.length === 0 && noMatchRes.length === 0 && diffFallback.length === 2 && allValid(diffFallback),
    `empty=${emptyRes.length}, unmatched=${noMatchRes.length}, diffFallback=${diffFallback.length}`
  );
}

// ===========================================================================
// 5. PQDeck.shuffleOptions Correctness Mapping & Teacher Reveal Integrity
// ===========================================================================
{
  const options = ["Option Alpha", "Option Beta (Correct)", "Option Gamma", "Option Delta"];
  const trueAnswerText = options[1]; // index 1 — NEVER assume index 0!
  let allMappingsExact = true;
  const seenPermutations = new Set();

  for (let trial = 0; trial < 30; trial++) {
    const res = PQDeck.shuffleOptions(options);
    seenPermutations.add(res.map.join(","));
    if (res.ordered.length !== options.length) allMappingsExact = false;

    for (let origIdx = 0; origIdx < options.length; origIdx++) {
      const dispIdx = res.displayIndexOf(origIdx);
      if (dispIdx < 0 || res.originalIndexOf(dispIdx) !== origIdx) allMappingsExact = false;
      if (res.ordered[dispIdx] !== options[origIdx]) allMappingsExact = false;
    }

    // Teacher reveal matches by exact option text regardless of shuffled slot
    const teacherRevealedIdx = res.ordered.indexOf(trueAnswerText);
    if (teacherRevealedIdx !== res.displayIndexOf(1)) allMappingsExact = false;
    if (res.ordered[teacherRevealedIdx] !== trueAnswerText) allMappingsExact = false;
  }

  assertCheck(
    "shuffleOptions: preserves bijection & Teacher text-based reveal across 30 shuffles",
    allMappingsExact && seenPermutations.size >= 6,
    `valid=${allMappingsExact}, distinctPermutations=${seenPermutations.size}`
  );
}

// ===========================================================================
// 6. Deterministic Seeded Sync Across Two Independent Simulated Browsers
// ===========================================================================
{
  const browserB = createBrowserSandbox();
  const seedRoom1 = "CP1-CLASS-BATTLE-2026-ROUND-1";
  const seedRoom2 = "CP1-CLASS-BATTLE-2026-ROUND-2";

  const drawA1 = browserA.PQDeck.draw(browserA.PQC.bank, {
    bucket: "class-battle",
    count: 10,
    seed: seedRoom1,
  });
  const drawB1 = browserB.PQDeck.draw(browserB.PQC.bank, {
    bucket: "class-battle",
    count: 10,
    seed: seedRoom1,
  });
  const drawA2 = browserA.PQDeck.draw(browserA.PQC.bank, {
    bucket: "class-battle",
    count: 10,
    seed: seedRoom2,
  });

  const idsMatch =
    drawA1.length === 10 &&
    drawB1.length === 10 &&
    drawA1.every((item, idx) => item.id === drawB1[idx].id);

  let optionsMatch = true;
  for (let i = 0; i < drawA1.length; i++) {
    const shA = browserA.PQDeck.shuffleOptions(drawA1[i].options || [], `${seedRoom1}:${drawA1[i].id}`);
    const shB = browserB.PQDeck.shuffleOptions(drawB1[i].options || [], `${seedRoom1}:${drawB1[i].id}`);
    if (shA.ordered.join("||") !== shB.ordered.join("||")) optionsMatch = false;
  }

  const diffSeedDiffOrder = drawA1.map((x) => x.id).join(",") !== drawA2.map((x) => x.id).join(",");

  assertCheck(
    "seeded-sync: Class Battle / Arena Duel draw + option order identical across 2 independent browsers",
    idsMatch && optionsMatch && diffSeedDiffOrder,
    `idsMatch=${idsMatch}, optionsMatch=${optionsMatch}, diffSeedVaries=${diffSeedDiffOrder}`
  );
}

// ===========================================================================
// 7. Spaced Review (pickSpacedReview & spacedReviewRatio)
// ===========================================================================
{
  const st = { done: {}, evidence: {} };
  const rev = PQDeck.pickSpacedReview(allItems, 8, st, 4, { seed: "spaced-w8" });
  const allEarlier = rev.length === 4 && rev.every((it) => {
    const w = PQMastery.resolveItemWeek(it);
    return w >= 1 && w <= 7;
  });
  const distinctRevWeeks = new Set(rev.map((it) => PQMastery.resolveItemWeek(it))).size;
  assertCheck(
    "spaced-review: pickSpacedReview for Week 8 draws strictly from earlier weeks (1..7) across distinct topics",
    allEarlier && distinctRevWeeks >= 3,
    `count=${rev.length}, weeks=[${rev.map((x) => PQMastery.resolveItemWeek(x)).join(",")}]`
  );

  const mixed = PQDeck.draw(allItems, {
    bucket: "w8-spaced-mix",
    weeks: [8],
    currentWeek: 8,
    count: 6,
    spacedReviewRatio: 0.34,
    state: st,
    seed: "spaced-blend",
  });
  const w8Count = mixed.filter((it) => PQMastery.resolveItemWeek(it) === 8).length;
  const preCount = mixed.filter((it) => PQMastery.resolveItemWeek(it) < 8).length;
  assertCheck(
    "spaced-review: PQDeck.draw with spacedReviewRatio blends current week + earlier review items",
    mixed.length === 6 && w8Count >= 3 && preCount >= 1,
    `w8=${w8Count}, earlier=${preCount}`
  );
}

// ===========================================================================
// 8. PQMastery Transfer Guarantee & Core-Syllabus Readiness Isolation
// ===========================================================================
{
  // 8a. Repeating 1 item 10 times MUST NEVER reach Strong or Mastered!
  const repeatState = { done: {}, evidence: {} };
  const w4Items = allItems.filter((it) => PQMastery.resolveItemTopicId(it) === "w04_for");
  const w4Predict = w4Items.filter((it) => PQMastery.resolveItemFormat(it) === "predict");
  const w4Bug = w4Items.filter((it) => PQMastery.resolveItemFormat(it) === "bug");
  const w4Dec = w4Items.filter((it) => PQMastery.resolveItemFormat(it) === "decompose");
  const w4Code = w4Items.filter((it) => PQMastery.resolveItemFormat(it) === "code");

  const singleItem = w4Code[0] || w4Predict[0];
  for (let i = 0; i < 10; i++) {
    PQMastery.recordEvidence(repeatState, {
      itemId: singleItem.id,
      week: 4,
      topicId: "w04_for",
      kind: PQMastery.resolveItemFormat(singleItem),
      diff: 3,
      solved: true,
      hintsUsed: 0,
      independent: true,
    });
  }
  const repeatMastery = PQMastery.computeTopicMastery("w04_for", repeatState, allItems);
  assertCheck(
    "mastery transfer: repeating 1 item 10 times NEVER yields Strong or Mastered",
    repeatMastery.distinctSolved === 1 &&
      repeatMastery.state !== "Strong" &&
      repeatMastery.state !== "Mastered" &&
      repeatMastery.state === "Learning",
    `state=${repeatMastery.state}, stars=${repeatMastery.stars}, distinct=${repeatMastery.distinctSolved}, attempts=${repeatMastery.attempts}`
  );

  // 8b. Solving 5 distinct single-format MCQ-only items NEVER yields Strong or Mastered!
  const mcqOnlyState = { done: {}, evidence: {} };
  for (const q of w4Predict.slice(0, 5)) {
    PQMastery.recordEvidence(mcqOnlyState, {
      itemId: q.id,
      week: 4,
      topicId: "w04_for",
      kind: "predict",
      diff: 2,
      solved: true,
      hintsUsed: 0,
      independent: true,
    });
  }
  const mcqMastery = PQMastery.computeTopicMastery("w04_for", mcqOnlyState, allItems);
  assertCheck(
    "mastery transfer: 5 distinct quiz-only solves without substantive coding/bug/decompose NEVER yield Strong/Mastered",
    mcqMastery.distinctSolved === 5 &&
      mcqMastery.substantiveSolved === 0 &&
      mcqMastery.state !== "Strong" &&
      mcqMastery.state !== "Mastered",
    `state=${mcqMastery.state}, formats=${mcqMastery.formatsSolved.join(",")}, substantive=${mcqMastery.substantiveSolved}`
  );

  // 8c. Varied formats + substantive coding DOES reach Strong (4 distinct, >=2 formats, >=1 substantive, >=70% acc)
  const strongState = { done: {}, evidence: {} };
  const strongSet = [w4Predict[0], w4Predict[1], w4Bug[0], w4Code[0]];
  for (const it of strongSet) {
    PQMastery.recordEvidence(strongState, {
      itemId: it.id,
      week: 4,
      topicId: "w04_for",
      kind: PQMastery.resolveItemFormat(it),
      diff: 2,
      solved: true,
      hintsUsed: 0,
      independent: true,
    });
  }
  const strongMastery = PQMastery.computeTopicMastery("w04_for", strongState, allItems);
  assertCheck(
    "mastery transfer: 4 distinct multi-format solves incl. substantive coding/bug reaches Strong",
    strongMastery.state === "Strong" && strongMastery.stars === 4,
    `state=${strongMastery.state}, stars=${strongMastery.stars}, score=${strongMastery.readinessScore}`
  );

  // 8d. Adding a 5th distinct item across >=3 formats + challenging transfer reaches Mastered!
  const masteredState = JSON.parse(JSON.stringify(strongState));
  const chalItem = w4Dec[0];
  PQMastery.recordEvidence(masteredState, {
    itemId: chalItem.id,
    week: 4,
    topicId: "w04_for",
    kind: "decompose",
    diff: 3,
    solved: true,
    hintsUsed: 0,
    independent: true,
  });
  const masteredResult = PQMastery.computeTopicMastery("w04_for", masteredState, allItems);
  assertCheck(
    "mastery transfer: 5 distinct solves across >=3 formats + >=2 substantive + challenging reaches Mastered",
    masteredResult.state === "Mastered" && masteredResult.stars === 5 && masteredResult.readinessScore === 100,
    `state=${masteredResult.state}, stars=${masteredResult.stars}, formats=${masteredResult.formatsSolved.join(",")}`
  );

  // 8e. Bonus non-syllabus items NEVER distort core Final Readiness!
  const emptyReadiness = PQMastery.computeReadiness({ done: {}, evidence: {} }, allItems);
  const bonusOnlyState = { done: {}, evidence: {} };
  const bonusCatalog = [...allItems];
  for (let i = 1; i <= 20; i++) {
    const bonusItem = {
      id: `bonus-extra-${i}`,
      week: 4,
      topicId: "w04_for",
      kind: i % 2 === 0 ? "code" : "bug",
      diff: 3,
      coreSyllabus: false,
      bonus: true,
    };
    bonusCatalog.push(bonusItem);
    PQMastery.recordEvidence(bonusOnlyState, {
      itemId: bonusItem.id,
      week: 4,
      topicId: "w04_for",
      kind: bonusItem.kind,
      diff: 3,
      solved: true,
      independent: true,
      coreSyllabus: false,
    });
  }
  const bonusReadiness = PQMastery.computeReadiness(bonusOnlyState, bonusCatalog);

  // Also test adding bonus items on top of masteredState leaves overallPct identical!
  const baseReadiness = PQMastery.computeReadiness(masteredState, allItems);
  const withBonusState = JSON.parse(JSON.stringify(masteredState));
  for (let i = 1; i <= 10; i++) {
    PQMastery.recordEvidence(withBonusState, {
      itemId: `bonus-extra-${i}`,
      week: 1,
      topicId: "w01_vars",
      kind: "code",
      diff: 3,
      solved: true,
      independent: true,
      coreSyllabus: false,
    });
  }
  const afterBonusReadiness = PQMastery.computeReadiness(withBonusState, bonusCatalog);

  assertCheck(
    "readiness isolation: 20 bonus non-syllabus items do NOT distort Final Readiness",
    emptyReadiness.overallPct === 0 &&
      bonusReadiness.overallPct === 0 &&
      bonusReadiness.band === "Early Stage" &&
      baseReadiness.overallPct === afterBonusReadiness.overallPct &&
      baseReadiness.band === afterBonusReadiness.band,
    `bonusOnly=${bonusReadiness.overallPct}%, base=${baseReadiness.overallPct}% vs withBonus=${afterBonusReadiness.overallPct}%`
  );
}

// ===========================================================================
// 9. Idempotent Non-Punitive Learning XP (0 repeat XP, 0 correction inversion)
// ===========================================================================
{
  const xpWithHints = PQMastery.computeLearningXp({ baseXp: 50, diff: 2, hintsUsed: 4, attempts: 3, firstSolve: true });
  const xpIndependent = PQMastery.computeLearningXp({ baseXp: 50, diff: 2, hintsUsed: 0, attempts: 1, firstSolve: true });
  const xpFailThenClean = PQMastery.computeLearningXp({ baseXp: 50, diff: 2, hintsUsed: 0, attempts: 2, firstSolve: true });
  const xpRepeat = PQMastery.computeLearningXp({ baseXp: 50, diff: 2, hintsUsed: 0, attempts: 1, firstSolve: false });

  assertCheck(
    "learning-xp: hints preserve 100% core XP; hint-free adds independence bonus; repeat solve = +0 XP (practice mode)",
    xpWithHints.coreXp === 50 &&
      xpWithHints.correctionBonus === 0 &&
      xpWithHints.total === 50 &&
      xpIndependent.coreXp === 50 &&
      xpIndependent.independenceBonus > 0 &&
      xpIndependent.total >= xpFailThenClean.total &&
      xpRepeat.repeat === true &&
      xpRepeat.practiceOnly === true &&
      xpRepeat.total === 0,
    `hints=${xpWithHints.label} | indep=${xpIndependent.label} | repeat=${xpRepeat.label}`
  );
}

// ===========================================================================
// 10. Teacher Demo Mode Strict Zero-Mutation
// ===========================================================================
{
  const teacherBrowser = createBrowserSandbox({ teacherDemo: true });
  teacherBrowser.resetStorageWriteCount();
  const teacherState = { done: {}, evidence: {} };

  teacherBrowser.PQDeck.recordSeen("teacher-bucket", "q-w01-colab-order");
  teacherBrowser.PQDeck.draw(teacherBrowser.PQC.bank, { bucket: "teacher-bucket", count: 5, record: true });
  const evRet = teacherBrowser.PQMastery.recordEvidence(teacherState, {
    itemId: "q-w01-colab-order",
    week: 1,
    topicId: "w01_vars",
    kind: "predict",
    solved: true,
  });

  assertCheck(
    "teacher-demo: PQDeck & PQMastery cause ZERO localStorage writes and ZERO state.evidence mutations",
    teacherBrowser.getStorageWrites() === 0 &&
      evRet === null &&
      Object.keys(teacherState.evidence).length === 0,
    `storageWrites=${teacherBrowser.getStorageWrites()}, evRet=${evRet}`
  );
}

// ===========================================================================
// 11. Adaptive Pickers & Meaningful Badges
// ===========================================================================
{
  const w6Basic = allItems.find((it) => PQMastery.resolveItemTopicId(it) === "w06_lists" && PQMastery.resolveItemDiff(it) === 1);
  const w6Hard = allItems.find((it) => PQMastery.resolveItemTopicId(it) === "w06_lists" && PQMastery.resolveItemDiff(it) >= 3);
  const st = { done: {}, evidence: {} };

  const sim = PQMastery.pickSimilar(w6Basic, allItems, st);
  const harder = PQMastery.pickHarder(w6Basic, allItems, st);
  const simpler = PQMastery.pickSimpler(w6Hard, allItems, st);
  const mixedSet = PQMastery.pickPracticeSet("all", allItems, st, 14, { seed: "final-mix-14" });
  const mixedWeeks = new Set(mixedSet.map((it) => PQMastery.resolveItemWeek(it)));

  assertCheck(
    "adaptive: pickSimilar, pickHarder, pickSimpler return valid distinct curriculum-aligned next items",
    sim && sim.id !== w6Basic.id && PQMastery.resolveItemTopicId(sim) === "w06_lists" &&
      harder && harder.id !== w6Basic.id && PQMastery.resolveItemDiff(harder) > PQMastery.resolveItemDiff(w6Basic) &&
      simpler && simpler.id !== w6Hard.id && PQMastery.resolveItemDiff(simpler) < PQMastery.resolveItemDiff(w6Hard),
    `sim=${sim?.id}, harder=${harder?.id}(d${PQMastery.resolveItemDiff(harder)}), simpler=${simpler?.id}(d${PQMastery.resolveItemDiff(simpler)})`
  );

  assertCheck(
    "adaptive: pickPracticeSet('all', 14) spans all 14 official CP1 weeks with mixed formats",
    mixedSet.length === 14 &&
      mixedWeeks.size === 14 &&
      new Set(mixedSet.map((it) => PQMastery.resolveItemFormat(it))).size >= 4,
    `len=${mixedSet.length}, weeks=${mixedWeeks.size}, formats=${new Set(mixedSet.map((it) => PQMastery.resolveItemFormat(it))).size}`
  );

  // Sensor Engineer badge requires all 9 stages
  const st8 = { done: {}, evidence: {} };
  for (const stage of MATRIX.SENSOR_PROJECT_STAGES.slice(0, 8)) {
    PQMastery.recordEvidence(st8, { itemId: stage.id, week: 14, topicId: "w14_capstone", kind: "code", diff: 2, solved: true });
  }
  const b8 = PQMastery.evaluateMeaningfulBadges(st8, allItems).find((b) => b.id === "sensor-engineer");
  const st9 = JSON.parse(JSON.stringify(st8));
  const stage9 = MATRIX.SENSOR_PROJECT_STAGES[8];
  PQMastery.recordEvidence(st9, { itemId: stage9.id, week: 14, topicId: "w14_capstone", kind: "code", diff: 3, solved: true });
  const b9 = PQMastery.evaluateMeaningfulBadges(st9, allItems).find((b) => b.id === "sensor-engineer");

  assertCheck(
    "badges: Sensor Engineer badge unlocks ONLY after all 9 Guided Sensor Project stages are completed",
    b8 && b8.earned === false && b8.progress === 8 && b9 && b9.earned === true && b9.progress === 9,
    `8/9 earned=${b8?.earned}, 9/9 earned=${b9?.earned}`
  );
}

// ===========================================================================
// 12. PQCloud.mergeGuestIntoCloud Anti-Duplication & Deck History Merge
// ===========================================================================
{
  const cloudBrowser = createBrowserSandbox({ withCloud: true });
  const cloudApi = cloudBrowser.PQCloud;
  const deckApi = cloudBrowser.PQDeck;

  assertCheck(
    "guest-merge: PQCloud.mergeGuestIntoCloud & PQDeck.mergeRecentStores exported",
    typeof cloudApi?.mergeGuestIntoCloud === "function" &&
      typeof deckApi?.mergeRecentStores === "function"
  );

  // 12a. Merging guest state with overlapping + new activity IDs adds ONLY new XP & unions done/evidence/badges/mockFinals
  const cloudState = {
    v: 1,
    name: "Cloud Student",
    xp: 150,
    creditedIds: { "w1-greeting": 100, "b-concat-number": 50 },
    done: {
      "w1-greeting": { t: 1000, stars: 3, hints: 0, tries: 1, n: 1 },
      "b-concat-number": { t: 2000, stars: 2, hints: 1, tries: 2, n: 1 },
    },
    evidence: {
      "w1-greeting": { week: 1, topicId: "w01_vars", kind: "code", diff: 1, solvedAt: 1000, independent: true, attempts: 1, correctCount: 1, hintsUsed: 0 },
    },
    badges: { "first-solve": 1000 },
    meaningfulBadges: { "bug-fixer": 2000 },
    mockFinals: [{ id: "mf-1", pct: 78, completedAt: 2500 }],
    week: { key: "2026-W48", xp: 150, solved: 2, bugs: 1, wins: 0 },
  };

  const guestState = {
    v: 1,
    name: "",
    xp: 120,
    creditedIds: { "b-concat-number": 50, "dec-w01-wheel-travel": 70 },
    done: {
      "b-concat-number": { t: 3000, stars: 3, hints: 0, tries: 1, n: 1 },
      "dec-w01-wheel-travel": { t: 3100, stars: 3, hints: 0, tries: 1, n: 1 },
    },
    evidence: {
      "dec-w01-wheel-travel": { week: 1, topicId: "w01_vars", kind: "decompose", diff: 2, solvedAt: 3100, independent: true, attempts: 1, correctCount: 1, hintsUsed: 0 },
    },
    badges: { "first-solve": 3000, "decomp-starter": 3100 },
    meaningfulBadges: { "bug-fixer": 3000, "algo-planner": 3100 },
    mockFinals: [
      { id: "mf-1", pct: 78, completedAt: 2500 },
      { id: "mf-2", pct: 86, completedAt: 3200 },
    ],
    week: { key: "2026-W48", xp: 120, solved: 2, bugs: 1, wins: 1 },
  };

  const mergedOnce = cloudApi.mergeGuestIntoCloud(cloudState, guestState);
  assertCheck(
    "guest-merge: NEVER adds guest XP in client JS (server sync_guest_reward_claims reconciles); unions done/badges/mockFinals",
    mergedOnce.xp === 150 &&
      mergedOnce.name === "Cloud Student" &&
      Object.keys(mergedOnce.done).length === 3 &&
      mergedOnce.done["b-concat-number"].stars === 3 &&
      Object.keys(mergedOnce.badges).length === 2 &&
      mergedOnce.badges["first-solve"] === 1000 &&
      Object.keys(mergedOnce.meaningfulBadges).length === 2 &&
      mergedOnce.mockFinals.length === 2,
    `xp=${mergedOnce.xp}, done=${Object.keys(mergedOnce.done).length}, badges=${Object.keys(mergedOnce.badges).length}, mf=${mergedOnce.mockFinals.length}`
  );

  // 12b. Repeated merges (simulating sign-out / sign-in / retry loops) NEVER double-credit XP, badges, or mockFinals!
  const mergedTwice = cloudApi.mergeGuestIntoCloud(mergedOnce, guestState);
  const mergedThrice = cloudApi.mergeGuestIntoCloud(mergedTwice, guestState);
  const mergedCross = cloudApi.mergeGuestIntoCloud(mergedThrice, mergedOnce);
  assertCheck(
    "guest-merge anti-duplication: 3x repeated merges produce IDENTICAL XP, badges, done, evidence & mockFinals",
    mergedTwice.xp === 150 &&
      mergedThrice.xp === 150 &&
      mergedCross.xp === 150 &&
      Object.keys(mergedThrice.badges).length === 2 &&
      Object.keys(mergedThrice.meaningfulBadges).length === 2 &&
      Object.keys(mergedThrice.done).length === 3 &&
      mergedThrice.mockFinals.length === 2,
    `once=${mergedOnce.xp}, twice=${mergedTwice.xp}, thrice=${mergedThrice.xp}, cross=${mergedCross.xp}`
  );

  // 12c. Legacy saves without creditedIds fall back safely to Math.max(cloud.xp, guest.xp) and stay idempotent
  const legacyCloud = { v: 1, xp: 180, done: { "q-a": { t: 100 } }, badges: { b1: 100 } };
  const legacyGuest = { v: 1, xp: 90, done: { "q-b": { t: 200 } }, badges: { b2: 200 } };
  const leg1 = cloudApi.mergeGuestIntoCloud(legacyCloud, legacyGuest);
  const leg2 = cloudApi.mergeGuestIntoCloud(leg1, legacyGuest);
  assertCheck(
    "guest-merge legacy fallback: saves without creditedIds use Math.max XP & remain 100% idempotent",
    leg1.xp === 180 && leg2.xp === 180 && Object.keys(leg2.done).length === 2 && Object.keys(leg2.badges).length === 2,
    `leg1.xp=${leg1.xp}, leg2.xp=${leg2.xp}`
  );

  // 12d. PQDeck.mergeRecentStores deduplicates and stays bounded to MAX_RECENT (40)
  const storeA = { quiz: Array.from({ length: 30 }, (_, i) => `item-${i + 1}`) };
  const storeB = { quiz: ["item-10", "item-20", ...Array.from({ length: 25 }, (_, i) => `item-${i + 26}`)] };
  const mergedRecent = deckApi.mergeRecentStores(storeA, storeB);
  const quizRec = mergedRecent.quiz || [];
  assertCheck(
    "guest-merge deck history: PQDeck.mergeRecentStores deduplicates cleanly & caps at MAX_RECENT (40)",
    quizRec.length === deckApi.MAX_RECENT &&
      new Set(quizRec).size === quizRec.length &&
      quizRec[quizRec.length - 1] === "item-50",
    `len=${quizRec.length}, unique=${new Set(quizRec).size}, last=${quizRec[quizRec.length - 1]}`
  );
}

// ===========================================================================
// Summary
// ===========================================================================
const failed = checks.filter((c) => !c.ok);
console.log(`\n=== RANDOMIZATION & MASTERY SUMMARY: ${checks.length - failed.length}/${checks.length} passed ===`);
if (failed.length) {
  console.error("FAILED CHECKS:");
  for (const f of failed) console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
  process.exit(1);
}
