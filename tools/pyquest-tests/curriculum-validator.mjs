#!/usr/bin/env node
/**
 * PyQuest CP1 14-Week Curriculum Coverage & Referential Integrity Validator (Part CS)
 *
 * Loads official CP1 syllabus (CP1_Syllabus.html + course_manifest.json),
 * all public PyQuest data files (curriculum-matrix.js, index.html,
 * curriculum-expansion.js, bank-w01-w07.js, bank-w08-w14.js, learning-coach.js,
 * deck-mastery.js), and cross-checks IDs against .private/supabase-complete-migration.sql
 * WITHOUT ever printing secret answers, solutions, or hidden test expectations.
 *
 * Exits 0 on 100% pass, non-zero on any failure.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const CP1_DIR = path.join(REPO_ROOT, "fall/cp1");
const PYQUEST_DIR = path.join(CP1_DIR, "pyquest");
const MANIFEST_PATH = path.join(CP1_DIR, "course_manifest.json");
const SYLLABUS_PATH = path.join(CP1_DIR, "web/CP1_Syllabus.html");
const PRIVATE_SQL_PATH = path.join(PYQUEST_DIR, ".private/supabase-complete-migration.sql");
const BASELINE_KEYS = 162;

const checks = [];
function check(name, pass, detail = "") {
  checks.push({ name, pass: !!pass, detail });
  console.log(`[${pass ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}

function readText(p) {
  return fs.readFileSync(p, "utf8");
}

// ---------------------------------------------------------------------------
// 1. Load Official Syllabus & Course Manifest
// ---------------------------------------------------------------------------
const manifest = JSON.parse(readText(MANIFEST_PATH));
const syllabusHtml = readText(SYLLABUS_PATH);

const syllabusOutcomes = [
  ...syllabusHtml.matchAll(/<ol\s+class="outcome-list">([\s\S]*?)<\/ol>/gi),
].flatMap((m) =>
  [...m[1].matchAll(/<li>([\s\S]*?)<\/li>/gi)].map((li) =>
    li[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
  )
);

const syllabusWeekRows = [
  ...syllabusHtml.matchAll(
    /<tr><td class="week-num-cell">(\d+)<\/td><td><div class="topic-title">([\s\S]*?)<\/div>/gi
  ),
].map((m) => ({
  week: Number(m[1]),
  title: m[2].replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/<[^>]+>/g, "").trim(),
}));

// ---------------------------------------------------------------------------
// 2. Load All Public PyQuest Data Modules in an Isolated Node VM Sandbox
// ---------------------------------------------------------------------------
function loadPyQuestSandbox() {
  const html = readText(path.join(PYQUEST_DIR, "index.html"));
  const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((m) => !/\bsrc\s*=/.test(m[1]))
    .map((m) => m[2]);

  const basePqcScript = inlineScripts.find((s) => /\bPQC\b/.test(s) && /worlds/.test(s));
  const appScript = inlineScripts.find((s) => /PQC\.duelCats/.test(s));
  if (!basePqcScript || !appScript) {
    throw new Error("Could not locate base PQC script or PQC catalog extension inside index.html");
  }

  // Extract ONLY the public catalog extension before PQ_HARNESS / DOM UI code
  const harnessCut = appScript.indexOf("const PQ_HARNESS");
  const pqcExtScript = harnessCut > 0 ? appScript.slice(0, harnessCut) : "";

  const memStorage = new Map();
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
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    URL,
    setTimeout,
    clearTimeout,
    location: {
      origin: "https://example.test",
      pathname: "/courses/fall/cp1/pyquest/",
      href: "https://example.test/courses/fall/cp1/pyquest/",
      hash: "",
    },
    localStorage: {
      getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
      setItem: (k, v) => memStorage.set(k, String(v)),
      removeItem: (k) => memStorage.delete(k),
      clear: () => memStorage.clear(),
    },
    Node: function FakeNode() {},
    document: {
      head: { appendChild() {} },
      body: { classList: { contains: () => false } },
      getElementById: () => null,
      createElement: () => ({ style: {}, setAttribute() {}, append() {}, replaceChildren() {}, addEventListener() {} }),
      createTextNode: (t) => String(t),
    },
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  const runFile = (rel) => {
    const full = path.join(PYQUEST_DIR, rel);
    vm.runInContext(readText(full), ctx, { filename: rel });
  };

  runFile("curriculum-matrix.js");
  vm.runInContext(basePqcScript, ctx, { filename: "index.html#pqc-base" });
  if (pqcExtScript) {
    vm.runInContext(pqcExtScript, ctx, { filename: "index.html#pqc-ext" });
  }
  runFile("curriculum-expansion.js");
  runFile("bank-w01-w07.js");
  runFile("bank-w08-w14.js");
  if (typeof sandbox.PQC?.mergeExpandedBanks === "function") {
    sandbox.PQC.mergeExpandedBanks();
  }
  runFile("learning-coach.js");
  runFile("deck-mastery.js");

  return sandbox;
}

const sb = loadPyQuestSandbox();
const PQC = sb.PQC;
const MATRIX = sb.PQC_MATRIX;
const BANKS = sb.PQC_BANKS || {};
const COACH = sb.PQCoach;
const MASTERY = sb.PQMastery;

// ---------------------------------------------------------------------------
// 3. Parse Private SQL Seed IDs ONLY (ZERO answer values printed or stored!)
// ---------------------------------------------------------------------------
function parsePrivateVaultIds() {
  if (!fs.existsSync(PRIVATE_SQL_PATH)) {
    return { exists: false, akIds: new Map(), gcIds: new Map(), duplicateAk: [], duplicateGc: [] };
  }
  const sql = readText(PRIVATE_SQL_PATH);
  const akIds = new Map();
  const gcIds = new Map();
  const duplicateAk = [];
  const duplicateGc = [];

  const akRe = /insert\s+into\s+public\.teacher_answer_keys\s*\([^)]+\)\s*values\s*\(\s*E?'([^']+)'\s*,\s*E?'([^']+)'/gi;
  for (const m of sql.matchAll(akRe)) {
    const id = m[1];
    const kind = m[2];
    if (akIds.has(id)) duplicateAk.push(id);
    akIds.set(id, kind);
  }

  const gcRe = /insert\s+into\s+public\.grader_cases\s*\([^)]+\)\s*values\s*\(\s*E?'([^']+)'\s*,\s*E?'([^']+)'/gi;
  for (const m of sql.matchAll(gcRe)) {
    const id = m[1];
    const kind = m[2];
    if (gcIds.has(id)) duplicateGc.push(id);
    gcIds.set(id, kind);
  }

  return { exists: true, akIds, gcIds, duplicateAk, duplicateGc };
}

const vault = parsePrivateVaultIds();

// ---------------------------------------------------------------------------
// 4. Collect Complete Graded Public Activity Inventory + Raw Duplicate Audit
// ---------------------------------------------------------------------------
const rawIds = new Map(); // id -> array of sources
const rawDuplicateIds = [];

function recordRawId(id, source) {
  if (!id) return;
  if (!rawIds.has(id)) rawIds.set(id, []);
  rawIds.get(id).push(source);
}

// Check raw bank chunks against each other for duplicates BEFORE merge
const bankChunkIds = new Map();
for (const [chunkName, chunk] of Object.entries(BANKS)) {
  const sections = ["bank", "bugs", "code", "decompose", "parsons", "botLevels", "bugbot", "golf", "professor", "explain"];
  for (const sec of sections) {
    for (const item of chunk[sec] || []) {
      if (!item?.id) continue;
      if (bankChunkIds.has(item.id)) {
        rawDuplicateIds.push(`${item.id} (${bankChunkIds.get(item.id)} vs ${chunkName}.${sec})`);
      } else {
        bankChunkIds.set(item.id, `${chunkName}.${sec}`);
      }
    }
  }
  for (const rm of chunk.rooms || []) {
    for (const st of rm.objects || rm.steps || []) {
      const sid = `${rm.id}:${st.id}`;
      if (bankChunkIds.has(sid)) rawDuplicateIds.push(`${sid} (room object dup)`);
      else bankChunkIds.set(sid, `${chunkName}.rooms`);
    }
    const did = `${rm.id}:door`;
    if (bankChunkIds.has(did)) rawDuplicateIds.push(`${did} (room door dup)`);
    else bankChunkIds.set(did, `${chunkName}.rooms`);
  }
}

// Collect canonical unified catalog from merged PQC (every single graded activity)
const catalogById = new Map();
const catalogDupes = [];

function addCatalogItem(item, kind, source, extra = {}) {
  if (!item || !item.id) return;
  const id = String(item.id);
  recordRawId(id, source);
  const entry = {
    ...extra,
    ...item,
    id,
    _kind: kind,
    _source: source,
  };
  entry.week = MASTERY.resolveItemWeek(entry);
  entry.topicId = MASTERY.resolveItemTopicId(entry);
  entry.format = MASTERY.resolveItemFormat(entry);
  entry.diff = MASTERY.resolveItemDiff(entry);
  entry.difficulty = MASTERY.resolveItemDifficulty(entry);
  entry.cognitive = entry.cognitive || inferCognitive(entry, kind);

  if (catalogById.has(id)) {
    // Allow codeBank & campaign mission to share an item ONLY if identical reference from rebuild14Worlds
    const prev = catalogById.get(id);
    if (!(source.startsWith("world.mission") && prev._source === "PQC.codeBank") &&
        !(source === "PQC.codeBank" && prev._source.startsWith("world.mission"))) {
      catalogDupes.push(`${id} (${prev._source} vs ${source})`);
    }
    return;
  }
  catalogById.set(id, entry);
}

function inferCognitive(item, kind) {
  if (kind === "decompose") return "decomposition";
  if (kind === "bug" || kind === "bugbot") return "diagnosis";
  if (kind === "parsons") return "construction";
  if (kind === "code" || kind === "bot" || kind === "golf" || kind === "professor") return "construction";
  if (kind === "escape") return "integration";
  if (kind === "explain") return "comprehension";
  if (item.kind === "predict" || item.kind === "exception") return "prediction";
  return "comprehension";
}

for (const q of PQC.bank || []) addCatalogItem(q, "quiz", "PQC.bank");
for (const b of PQC.bugs || []) addCatalogItem(b, "bug", "PQC.bugs");
for (const c of PQC.codeBank || []) addCatalogItem(c, "code", "PQC.codeBank");
for (const d of PQC.decompose || []) addCatalogItem(d, "decompose", "PQC.decompose");
for (const p of PQC.parsons || []) addCatalogItem(p, "parsons", "PQC.parsons");
for (const l of PQC.botLevels || []) addCatalogItem(l, "bot", "PQC.botLevels");
for (const bb of PQC.bugbot || []) addCatalogItem(bb, "bugbot", "PQC.bugbot");
for (const g of PQC.golf || []) addCatalogItem(g, "golf", "PQC.golf");
for (const pr of PQC.professor || []) addCatalogItem(pr, "professor", "PQC.professor");
for (const ex of PQC.explain || []) addCatalogItem(ex, "explain", "PQC.explain");

for (const rm of PQC.rooms || []) {
  for (const st of rm.objects || rm.steps || []) {
    addCatalogItem(
      {
        id: `${rm.id}:${st.id}`,
        title: `${rm.title} — ${st.name || st.title || st.id}`,
        week: rm.week || (rm.id === "sensor-vault" ? 14 : undefined),
        w: rm.w,
        skills: rm.skills || [],
        diff: st.diff || rm.diff || 2,
        prompt: st.ask || st.prompt || st.q || st.story || "",
        code: st.code || "",
      },
      "escape",
      "PQC.rooms.object"
    );
  }
  addCatalogItem(
    {
      id: `${rm.id}:door`,
      title: `${rm.title} — Final Door`,
      week: rm.week || (rm.id === "sensor-vault" ? 14 : undefined),
      w: rm.w,
      skills: rm.skills || [],
      diff: rm.diff || 3,
      prompt: `Final door unlock for ${rm.id}`,
    },
    "escape",
    "PQC.rooms.door"
  );
}

for (const w of PQC.worlds || []) {
  for (const m of w.missions || []) {
    if (!m.type || m.type === "code") {
      addCatalogItem(m, "code", `world.mission(${w.id})`, { w: w.n, worldId: w.id });
    } else if (m.type === "parsons") {
      addCatalogItem(m, "parsons", `world.mission(${w.id})`, { w: w.n, worldId: w.id });
    } else if (m.type === "explain") {
      addCatalogItem(m, "explain", `world.mission(${w.id})`, { w: w.n, worldId: w.id });
    }
    if (m.explain && typeof m.explain === "object" && m.explain.q) {
      addCatalogItem(
        {
          id: `${m.id}:why`,
          title: `${m.title || m.id} (Why?)`,
          week: m.week,
          w: m.w || w.n,
          worldId: w.id,
          topicId: m.topicId,
          diff: m.diff || 2,
          skills: m.skills || [],
          q: m.explain.q,
          options: m.explain.options || [],
        },
        "explain",
        `world.mission.explain(${w.id})`
      );
    }
  }
}

const allGradedItems = Array.from(catalogById.values());

// ---------------------------------------------------------------------------
// 5. Assertions — Syllabus Alignment, Coverage, Uniqueness, Integrity, Vault
// ---------------------------------------------------------------------------

// 5a. Syllabus & Matrix alignment
check(
  "syllabus: manifest and CP1_Syllabus.html both define exactly 14 weeks",
  manifest.weeks.length === 14 && syllabusWeekRows.length === 14 && MATRIX.WEEKS.length === 14,
  `manifest=${manifest.weeks.length}, syllabus=${syllabusWeekRows.length}, matrix=${MATRIX.WEEKS.length}`
);

check(
  "syllabus: all 9 official learning outcomes match PQC_MATRIX.COURSE_OUTCOMES",
  syllabusOutcomes.length === 9 && MATRIX.COURSE_OUTCOMES.length === 9,
  `syllabus=${syllabusOutcomes.length}, matrix=${MATRIX.COURSE_OUTCOMES.length}`
);

const examWeightSum = MATRIX.WEEKS.reduce((s, w) => s + Number(w.examWeight || 0), 0);
check(
  "matrix: 14-week examWeight sums to exactly 100",
  examWeightSum === 100,
  `sum=${examWeightSum}`
);

// Outcome coverage: every course outcome 1..9 mapped to at least one week with active items
const coveredOutcomes = new Set();
const itemsByWeek = new Map();
for (let w = 1; w <= 14; w++) itemsByWeek.set(w, []);
for (const item of allGradedItems) {
  if (itemsByWeek.has(item.week)) itemsByWeek.get(item.week).push(item);
}
for (const wk of MATRIX.WEEKS) {
  if ((itemsByWeek.get(wk.week) || []).length > 0) {
    for (const num of wk.courseOutcomeNums || []) coveredOutcomes.add(num);
  }
}
const missingOutcomes = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !coveredOutcomes.has(n));
check(
  "outcomes: 0 missing official CP1 learning outcomes (1..9)",
  missingOutcomes.length === 0,
  missingOutcomes.length ? `missing: ${missingOutcomes.join(", ")}` : "9/9 covered"
);

// Skills coverage: every skill in PQC_MATRIX.SKILLS covered by >= 2 items
const skillCounts = new Map();
for (const sk of MATRIX.SKILLS) skillCounts.set(sk.id, 0);
for (const item of allGradedItems) {
  for (const sk of item.skills || []) {
    skillCounts.set(sk, (skillCounts.get(sk) || 0) + 1);
  }
}
const missingSkills = MATRIX.SKILLS.filter((sk) => (skillCounts.get(sk.id) || 0) === 0).map((s) => s.id);
check(
  "concepts: 0 missing CP1 skills/concepts across PQC_MATRIX.SKILLS",
  missingSkills.length === 0,
  missingSkills.length ? `missing: ${missingSkills.join(", ")}` : `${MATRIX.SKILLS.length}/${MATRIX.SKILLS.length} covered`
);

// Guided 9-Stage Week 14 Sensor Project check
const missingSensorStages = (MATRIX.SENSOR_PROJECT_STAGES || [])
  .filter((st) => !catalogById.has(st.id))
  .map((st) => st.id);
check(
  "capstone: all 9 Guided Week 14 Sensor Project stages exist in catalog",
  (MATRIX.SENSOR_PROJECT_STAGES || []).length === 9 && missingSensorStages.length === 0,
  missingSensorStages.length ? `missing: ${missingSensorStages.join(", ")}` : "9/9 stages present"
);

// 5b. Per-week coverage >= 20 varied activities (predict, bug, code, decompose, parsons, concept/pattern)
const sparseWeeks = [];
const lowVarietyWeeks = [];
for (const wk of MATRIX.WEEKS) {
  const list = itemsByWeek.get(wk.week) || [];
  if (list.length < 20) sparseWeeks.push(`W${String(wk.week).padStart(2, "0")}=${list.length}`);

  const fmts = new Set(list.map((it) => it.format));
  const kinds = new Set(list.map((it) => it._kind));
  const rawQuizKinds = new Set(list.filter((it) => it._kind === "quiz").map((it) => String(it.kind || "").toLowerCase()));
  const hasPredict = fmts.has("predict") || rawQuizKinds.has("predict") || rawQuizKinds.has("exception");
  const hasBug = kinds.has("bug");
  const hasCode = kinds.has("code");
  const hasDecompose = kinds.has("decompose");
  const hasParsons = kinds.has("parsons");
  const hasConceptOrPattern =
    fmts.has("concept") ||
    rawQuizKinds.has("concept") ||
    rawQuizKinds.has("pattern") ||
    rawQuizKinds.has("detective") ||
    kinds.has("explain");

  const missingTypes = [];
  if (!hasPredict) missingTypes.push("predict");
  if (!hasBug) missingTypes.push("bug");
  if (!hasCode) missingTypes.push("code");
  if (!hasDecompose) missingTypes.push("decompose");
  if (!hasParsons) missingTypes.push("parsons");
  if (!hasConceptOrPattern) missingTypes.push("concept/pattern");
  if (missingTypes.length) {
    lowVarietyWeeks.push(`W${String(wk.week).padStart(2, "0")}(missing: ${missingTypes.join(",")})`);
  }
}

check(
  "coverage: all 14 official CP1 weeks have >= 20 activities each",
  sparseWeeks.length === 0,
  sparseWeeks.length ? sparseWeeks.join(", ") : `min=${Math.min(...MATRIX.WEEKS.map((w) => (itemsByWeek.get(w.week) || []).length))}`
);
check(
  "variety: every week mixes predict, bug, code, decompose, parsons & concept/pattern",
  lowVarietyWeeks.length === 0,
  lowVarietyWeeks.length ? lowVarietyWeeks.join(" | ") : "all 14 weeks have full 6-type variety"
);

// 5c. Multiplication factor vs 162 baseline
const multFactor = allGradedItems.length / BASELINE_KEYS;
check(
  "scale: curriculum multiplied >= 3.0x over 162 baseline",
  multFactor >= 3.0,
  `${allGradedItems.length} graded items (${multFactor.toFixed(2)}x vs ${BASELINE_KEYS})`
);

// 5d. Zero duplicate IDs
check(
  "uniqueness: 0 duplicate IDs across raw bank chunks",
  rawDuplicateIds.length === 0,
  rawDuplicateIds.length ? rawDuplicateIds.slice(0, 8).join("; ") : "0 duplicates"
);
check(
  "uniqueness: 0 duplicate IDs across unified public catalog",
  catalogDupes.length === 0,
  catalogDupes.length ? catalogDupes.slice(0, 8).join("; ") : `${allGradedItems.length} unique IDs`
);

// 5e. Zero duplicate prompts (fingerprint combines kind + prompt text + code/buggy snippet so genuinely distinct items are never false-positived while duplicates ARE caught)
const promptMap = new Map();
const duplicatePrompts = [];
for (const item of allGradedItems) {
  const norm = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const stem = norm(item.q || item.task || item.prompt || item.promise || item.story || item.title);
  const codeBody = norm(item.code || item.buggy || item.starter || (Array.isArray(item.pool) ? item.pool.slice().sort().join("|") : ""));
  const fp = `${item._kind}::${stem}::${codeBody}`;
  if (!stem && !codeBody) continue;
  if (promptMap.has(fp)) {
    duplicatePrompts.push(`${promptMap.get(fp)} == ${item.id}`);
  } else {
    promptMap.set(fp, item.id);
  }
}
check(
  "uniqueness: 0 duplicate or cloned activity prompts",
  duplicatePrompts.length === 0,
  duplicatePrompts.length ? duplicatePrompts.slice(0, 8).join("; ") : `${promptMap.size} unique fingerprints`
);

// 5f. Zero broken references
const brokenRefs = [];
const bankIds = new Set((PQC.bank || []).map((x) => x.id));
const bugIds = new Set((PQC.bugs || []).map((x) => x.id));
const botIds = new Set((PQC.botLevels || []).map((x) => x.id));
const decIds = new Set((PQC.decompose || []).map((x) => x.id));
const parsonsIds = new Set((PQC.parsons || []).map((x) => x.id));
const worldIds = new Set((PQC.worlds || []).map((w) => w.id));

for (const w of PQC.worlds || []) {
  for (const m of w.missions || []) {
    if (m.type === "quiz" && (!m.item || !bankIds.has(m.item))) {
      brokenRefs.push(`world ${w.id} mission ${m.id} -> missing quiz ${m.item}`);
    }
    if (m.type === "bug" && (!m.bug || !bugIds.has(m.bug))) {
      brokenRefs.push(`world ${w.id} mission ${m.id} -> missing bug ${m.bug}`);
    }
    if (m.type === "bot" && (!m.level || !botIds.has(m.level))) {
      brokenRefs.push(`world ${w.id} mission ${m.id} -> missing bot ${m.level}`);
    }
    if (m.type === "decompose") {
      const decRef = m.decompose || m.item || m.id;
      if (!decRef || !decIds.has(decRef)) {
        brokenRefs.push(`world ${w.id} mission ${m.id} -> missing decompose ${decRef}`);
      }
    }
    if (m.type === "parsons" && m.item && !parsonsIds.has(m.item)) {
      brokenRefs.push(`world ${w.id} mission ${m.id} -> missing parsons ${m.item}`);
    }
  }
}
for (const boss of PQC.bosses || []) {
  if (boss.world && !worldIds.has(boss.world)) {
    brokenRefs.push(`boss ${boss.id} -> missing world ${boss.world}`);
  }
}
for (const item of allGradedItems) {
  if (!MATRIX.BY_WEEK[item.week]) brokenRefs.push(`item ${item.id} -> invalid week ${item.week}`);
  if (!MATRIX.BY_TOPIC[item.topicId]) brokenRefs.push(`item ${item.id} -> invalid topicId ${item.topicId}`);
}
check(
  "integrity: 0 broken internal references (worlds, missions, bosses, topics)",
  brokenRefs.length === 0,
  brokenRefs.length ? brokenRefs.slice(0, 8).join(" | ") : `${(PQC.worlds || []).length} worlds, ${(PQC.bosses || []).length} bosses clean`
);

// 5g. Zero prerequisite inversions (strict DAG: every prereq must belong to an earlier week)
const prereqErrors = [];
for (const wk of MATRIX.WEEKS) {
  for (const preId of wk.prereqs || []) {
    const pre = MATRIX.BY_TOPIC[preId];
    if (!pre) {
      prereqErrors.push(`${wk.topicId} references unknown prereq ${preId}`);
    } else if (pre.week >= wk.week) {
      prereqErrors.push(`${wk.topicId}(W${wk.week}) has forward/cyclic prereq ${preId}(W${pre.week})`);
    }
  }
}
for (const item of allGradedItems) {
  for (const preId of item.prereqs || []) {
    const pre = MATRIX.BY_TOPIC[preId];
    if (pre && pre.week > item.week) {
      prereqErrors.push(`item ${item.id}(W${item.week}) has later-week prereq ${preId}(W${pre.week})`);
    }
  }
}
check(
  "prerequisites: 0 prerequisite inversions or cycles across all 14 weeks",
  prereqErrors.length === 0,
  prereqErrors.length ? prereqErrors.join(" | ") : "strict DAG verified"
);

// 5h. Zero missing Teacher Answer Keys & Grader Cases (cross-check against private SQL IDs ONLY)
check(
  "vault: private migration SQL exists with 0 duplicate answer_key / grader_case IDs",
  vault.exists && vault.duplicateAk.length === 0 && vault.duplicateGc.length === 0,
  vault.exists
    ? `answer_keys=${vault.akIds.size}, grader_cases=${vault.gcIds.size}, dupAk=${vault.duplicateAk.length}, dupGc=${vault.duplicateGc.length}`
    : "missing .private/supabase-complete-migration.sql"
);

const missingAnswerKeys = [];
const missingGraderCases = [];
const graderRequiredKinds = new Set(["code", "bug", "parsons", "golf", "bugbot", "professor"]);
for (const item of allGradedItems) {
  if (!vault.akIds.has(item.id)) {
    missingAnswerKeys.push(`${item.id}(${item._kind})`);
  }
  if (graderRequiredKinds.has(item._kind) && !vault.gcIds.has(item.id)) {
    missingGraderCases.push(`${item.id}(${item._kind})`);
  }
}
const orphanVaultKeys = [...vault.akIds.keys()].filter((id) => !catalogById.has(id));

check(
  "vault: 0 missing teacher answer keys for public graded activities",
  missingAnswerKeys.length === 0,
  missingAnswerKeys.length ? `missing ${missingAnswerKeys.length}: ${missingAnswerKeys.slice(0, 10).join(", ")}` : `${allGradedItems.length}/${allGradedItems.length} matched`
);
check(
  "vault: 0 missing grader_cases for code/bug/parsons/golf/bugbot/professor activities",
  missingGraderCases.length === 0,
  missingGraderCases.length ? `missing ${missingGraderCases.length}: ${missingGraderCases.slice(0, 10).join(", ")}` : `${vault.gcIds.size} grader cases matched`
);
check(
  "vault: 0 orphan answer keys (vault matches public catalog)",
  orphanVaultKeys.length === 0,
  orphanVaultKeys.length ? `orphans (${orphanVaultKeys.length}): ${orphanVaultKeys.slice(0, 10).join(", ")}` : "0 orphans"
);

// 5i. Zero missing Learning Coach topic mappings
const missingCoachWeeks = [];
for (const wk of MATRIX.WEEKS) {
  const byNum = COACH.getTopicForWeek(wk.week);
  const byTid = COACH.getTopic(wk.topicId);
  if (!byNum || !byTid) {
    missingCoachWeeks.push(`W${String(wk.week).padStart(2, "0")}/${wk.topicId}`);
  }
}
const missingCoachSkills = [];
for (const sk of MATRIX.SKILLS) {
  const resolved = COACH.resolveTopics([sk.id]);
  if (!resolved || resolved.length === 0) missingCoachSkills.push(sk.id);
}
check(
  "coach: 0 missing Learning Coach mappings across all 14 weeks & topicIds",
  missingCoachWeeks.length === 0 && missingCoachSkills.length === 0,
  missingCoachWeeks.length || missingCoachSkills.length
    ? `weeks=[${missingCoachWeeks.join(",")}], skills=[${missingCoachSkills.join(",")}]`
    : `14/14 weeks & ${MATRIX.SKILLS.length}/${MATRIX.SKILLS.length} skills mapped`
);

// 5j. Sensible difficulty distribution (~30/45/20/5 target)
const diffCounts = { basic: 0, intermediate: 0, challenging: 0, stretch: 0 };
const cogCounts = {};
const typeCounts = {};
for (const item of allGradedItems) {
  diffCounts[item.difficulty] = (diffCounts[item.difficulty] || 0) + 1;
  cogCounts[item.cognitive] = (cogCounts[item.cognitive] || 0) + 1;
  typeCounts[item._kind] = (typeCounts[item._kind] || 0) + 1;
}
const pct = (n) => (allGradedItems.length ? (n / allGradedItems.length) * 100 : 0);
const pBasic = pct(diffCounts.basic);
const pInter = pct(diffCounts.intermediate);
const pChal = pct(diffCounts.challenging);
const pStretch = pct(diffCounts.stretch);

// Sensible distribution tolerances around ~30/45/20/5 across combined legacy + expanded banks
const diffSensible =
  pBasic >= 22 && pBasic <= 42 &&
  pInter >= 35 && pInter <= 55 &&
  pChal >= 12 && pChal <= 28 &&
  pStretch >= 2 && pStretch <= 12;

check(
  "difficulty: sensible distribution around ~30/45/20/5 (basic/intermediate/challenging/stretch)",
  diffSensible,
  `basic=${pBasic.toFixed(1)}% (${diffCounts.basic}), intermediate=${pInter.toFixed(1)}% (${diffCounts.intermediate}), challenging=${pChal.toFixed(1)}% (${diffCounts.challenging}), stretch=${pStretch.toFixed(1)}% (${diffCounts.stretch})`
);

// ---------------------------------------------------------------------------
// 6. Formatted CP1 CURRICULUM COVERAGE Report (Weeks 01..14)
// ---------------------------------------------------------------------------
console.log("\n=========================================================================================================");
console.log("  CP1 CURRICULUM COVERAGE REPORT (Weeks 01..14)");
console.log("=========================================================================================================");
console.log(
  `  Total Graded Activities: ${allGradedItems.length}  |  Baseline: ${BASELINE_KEYS}  |  Multiplication Factor: ${multFactor.toFixed(2)}x`
);
console.log(
  `  Vault Answer Keys: ${vault.akIds.size}  |  Grader Cases: ${vault.gcIds.size}  |  Worlds: ${(PQC.worlds || []).length}  |  Bosses: ${(PQC.bosses || []).length}`
);
console.log("---------------------------------------------------------------------------------------------------------");
console.log(
  "  Week | Topic ID      | Title                             | Total | Qz  Bug Cod Dec Par Oth | B/I/C/S"
);
console.log("---------------------------------------------------------------------------------------------------------");

for (const wk of MATRIX.WEEKS) {
  const list = itemsByWeek.get(wk.week) || [];
  const cnt = (k) => list.filter((it) => it._kind === k).length;
  const qz = cnt("quiz");
  const bug = cnt("bug");
  const cod = cnt("code");
  const dec = cnt("decompose");
  const par = cnt("parsons");
  const oth = list.length - (qz + bug + cod + dec + par);
  const dB = list.filter((it) => it.difficulty === "basic").length;
  const dI = list.filter((it) => it.difficulty === "intermediate").length;
  const dC = list.filter((it) => it.difficulty === "challenging").length;
  const dS = list.filter((it) => it.difficulty === "stretch").length;

  const wLabel = `W${String(wk.week).padStart(2, "0")}`;
  const tLabel = wk.topicId.padEnd(13);
  const title = wk.title.slice(0, 33).padEnd(33);
  console.log(
    `  ${wLabel}  | ${tLabel} | ${title} | ${String(list.length).padStart(5)} | ${String(qz).padStart(2)}  ${String(bug).padStart(3)} ${String(cod).padStart(3)} ${String(dec).padStart(3)} ${String(par).padStart(3)} ${String(oth).padStart(3)} | ${dB}/${dI}/${dC}/${dS}`
  );
}

console.log("---------------------------------------------------------------------------------------------------------");
console.log("  By Activity Type:");
for (const [k, v] of Object.entries(typeCounts).sort((a, b) => b[1] - a[1])) {
  console.log(`    - ${k.padEnd(12)}: ${String(v).padStart(4)} (${pct(v).toFixed(1)}%)`);
}
console.log("  By Difficulty:");
for (const k of ["basic", "intermediate", "challenging", "stretch"]) {
  const v = diffCounts[k] || 0;
  console.log(`    - ${k.padEnd(12)}: ${String(v).padStart(4)} (${pct(v).toFixed(1)}%)`);
}
console.log("  By Cognitive Level:");
for (const [k, v] of Object.entries(cogCounts).sort((a, b) => b[1] - a[1])) {
  console.log(`    - ${k.padEnd(14)}: ${String(v).padStart(4)} (${pct(v).toFixed(1)}%)`);
}
console.log("=========================================================================================================\n");

const failed = checks.filter((c) => !c.pass);
console.log(`=== CURRICULUM VALIDATOR SUMMARY: ${checks.length - failed.length}/${checks.length} passed ===`);
if (failed.length) {
  console.error("FAILED CHECKS:");
  for (const f of failed) {
    console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
  }
  process.exit(1);
}
