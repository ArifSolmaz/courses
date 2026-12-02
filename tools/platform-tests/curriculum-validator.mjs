#!/usr/bin/env node
/**
 * PyQuest Platform — Multi-Course Curriculum & Pack Integrity Validator
 *
 * Generalized from tools/pyquest-tests/curriculum-validator.mjs to validate EVERY
 * registered course pack in `pyquest/packs/` (currently `cp1`, `cp2`, `dsa`, plus
 * any future course added to `pyquest/packs/registry.js`).
 *
 * Verifies:
 *   1. Pack Registry & Folder Hygiene:
 *      - Every pack directory with `manifest.js` under `pyquest/packs/` is registered
 *        in `pyquest/packs/registry.js`, and every registered script exists.
 *   2. Manifest Structure (every registered pack):
 *      - Required fields: `course_id`, `course_key`, `title`, `tagline`, `navigation`,
 *        `skills`, `misconceptions`, `weeks`, `items`, `matrix`, `modes`, `hooks.hydrate`.
 *      - 14-week syllabus integrity, `examWeight` sum == 100, strict DAG prerequisites
 *        (zero unknown prereqs, zero forward/cyclic week inversions), valid week skills.
 *      - Course isolation (e.g., DSA navigation never includes CP1-only modes like
 *        Bug Hunt, CodeBots, or Sensor Project).
 *   3. Global Item ID Uniqueness & Naming Policy:
 *      - Globally unique item IDs across ALL packs (zero intra-pack or cross-pack collisions).
 *      - `cp1` preserves existing CP1 IDs unchanged (cross-checked against
 *        `pyquest/.private/platform-migration.sql` where `course_id = 'cp1'`, ZERO secret values printed).
 *      - Non-`cp1` pack items MUST be prefixed `<course_id>-` (e.g. `cp2-*`, `dsa-*`).
 *   4. Public Zero-Leakage Deep Object Audit:
 *      - Recursively inspects EVERY item object (and nested tests/steps/objects) in EVERY pack
 *        to guarantee ZERO answers, solutions, hidden test expectations, or client-side predicates.
 *   5. Item Schema & Referential Integrity:
 *      - Every item carries `course_id`, `week`, `topic` (or `topicId`), `difficulty`,
 *        `activity_type` (or legacy CP1 `type`), `skills`, and valid `prerequisites` (strict DAG).
 *   6. Deep Coverage & Vault Parity (ready packs such as `cp1`, and future ready packs):
 *      - Zero broken internal references (worlds, missions, bosses, topics) and zero duplicate prompts.
 *      - Per-week coverage/variety, outcome/skill coverage, Learning Coach topic mapping,
 *        sensible difficulty balance, and 100% vault parity against `platform-migration.sql`.
 *   7. Step 3 4-Part Weekly Rule (`core` / `practice` / `challenge` / `checkpoint`):
 *      - Clean support built in: checks per-week 4-part coverage across ready non-`cp1` packs
 *        (or any week when `--strict-4part` is passed); strictly WARNING-ONLY for the `cp1` copy pack.
 *
 * Usage:
 *   node tools/platform-tests/curriculum-validator.mjs [--strict-4part]
 *
 * Exits 0 on 100% pass, non-zero on any failure.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const PYQUEST_DIR = path.join(REPO_ROOT, "pyquest");
const PACKS_DIR = path.join(PYQUEST_DIR, "packs");
const PRIVATE_SQL_PATH = path.join(PYQUEST_DIR, ".private/platform-migration.sql");
const STRICT_4PART = process.argv.includes("--strict-4part");
const CP1_BASELINE_KEYS = 162;

const checks = [];
const warnings = [];

function check(name, pass, detail = "") {
  checks.push({ name, pass: !!pass, detail });
  console.log(`[${pass ? "PASS" : "FAIL"}] ${name}${detail ? " — " + detail : ""}`);
}

function warn(name, detail = "") {
  warnings.push({ name, detail });
  console.log(`[WARN] ${name}${detail ? " — " + detail : ""}`);
}

function readText(p) {
  return fs.readFileSync(p, "utf8");
}

// ---------------------------------------------------------------------------
// 1. Load Registry, Engine Helpers (deck-mastery, learning-coach), and ALL Packs
// ---------------------------------------------------------------------------
function createSandbox() {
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
      pathname: "/courses/pyquest/",
      href: "https://example.test/courses/pyquest/",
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
      createElement: () => ({
        style: {},
        setAttribute() {},
        append() {},
        replaceChildren() {},
        addEventListener() {},
      }),
      createTextNode: (t) => String(t),
    },
    __PQ_PACK_DATA__: {},
    PQCoursePacks: {},
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  return sandbox;
}

const sb = createSandbox();
const ctx = vm.createContext(sb);

function runPyquestFile(rel) {
  const full = path.join(PYQUEST_DIR, rel);
  vm.runInContext(readText(full), ctx, { filename: rel });
}

runPyquestFile("packs/registry.js");
runPyquestFile("engine/learning-coach.js");
runPyquestFile("engine/deck-mastery.js");

const registry = sb.PQCourseRegistry;
const registeredEntries = registry && typeof registry.list === "function" ? registry.list() : [];

// Discover pack directories on disk
const diskPackDirs = fs
  .readdirSync(PACKS_DIR, { withFileTypes: true })
  .filter((ent) => ent.isDirectory() && fs.existsSync(path.join(PACKS_DIR, ent.name, "manifest.js")))
  .map((ent) => ent.name)
  .sort();

const registeredIds = registeredEntries.map((e) => e.course_id).sort();

check(
  "registry: PQCourseRegistry loads and registers every pack directory under pyquest/packs/",
  registeredEntries.length >= 3 &&
    diskPackDirs.every((d) => registeredIds.includes(d)) &&
    registeredIds.every((id) => diskPackDirs.includes(id)),
  `registered=[${registeredIds.join(", ")}], on-disk=[${diskPackDirs.join(", ")}]`
);

// Load every registered pack's scripts
const loadedPacks = new Map();
for (const entry of registeredEntries) {
  const missingScripts = (entry.scripts || []).filter(
    (rel) => !fs.existsSync(path.join(PYQUEST_DIR, rel))
  );
  check(
    `pack (${entry.course_id}): all ${entry.scripts?.length || 0} declared scripts exist on disk`,
    Array.isArray(entry.scripts) && entry.scripts.length > 0 && missingScripts.length === 0,
    missingScripts.length ? `missing: ${missingScripts.join(", ")}` : entry.scripts.join(", ")
  );
  if (missingScripts.length === 0) {
    for (const rel of entry.scripts) {
      runPyquestFile(rel);
    }
    const pack = sb.PQCoursePacks[entry.course_id];
    if (pack) loadedPacks.set(entry.course_id, pack);
  }
}

// ---------------------------------------------------------------------------
// 2. Parse Private Migration Vault IDs ONLY (per course_id; ZERO answers printed)
// ---------------------------------------------------------------------------
function parsePrivateVaultIds() {
  if (!fs.existsSync(PRIVATE_SQL_PATH)) {
    return { exists: false, akByCourse: new Map(), gcByCourse: new Map(), duplicateAk: [], duplicateGc: [] };
  }
  const sql = readText(PRIVATE_SQL_PATH);
  const akByCourse = new Map();
  const gcByCourse = new Map();
  const seenAk = new Set();
  const seenGc = new Set();
  const duplicateAk = [];
  const duplicateGc = [];

  // Matches: insert into public.teacher_answer_keys (course_id, item_id, kind, ...) values ('cp1', 'id', 'kind', ...)
  const akRe =
    /insert\s+into\s+public\.teacher_answer_keys\s*\(\s*course_id\s*,\s*item_id\s*,\s*kind\b[^)]*\)\s*values\s*\(\s*E?'([^']+)'\s*,\s*E?'([^']+)'\s*,\s*E?'([^']+)'/gi;
  for (const m of sql.matchAll(akRe)) {
    const [, courseId, itemId, kind] = m;
    if (seenAk.has(itemId)) duplicateAk.push(itemId);
    seenAk.add(itemId);
    if (!akByCourse.has(courseId)) akByCourse.set(courseId, new Map());
    akByCourse.get(courseId).set(itemId, kind);
  }

  // Matches: insert into public.grader_cases (course_id, item_id, kind, ...) values ('cp1', 'id', 'kind', ...)
  const gcRe =
    /insert\s+into\s+public\.grader_cases\s*\(\s*course_id\s*,\s*item_id\s*,\s*kind\b[^)]*\)\s*values\s*\(\s*E?'([^']+)'\s*,\s*E?'([^']+)'\s*,\s*E?'([^']+)'/gi;
  for (const m of sql.matchAll(gcRe)) {
    const [, courseId, itemId, kind] = m;
    if (seenGc.has(itemId)) duplicateGc.push(itemId);
    seenGc.add(itemId);
    if (!gcByCourse.has(courseId)) gcByCourse.set(courseId, new Map());
    gcByCourse.get(courseId).set(itemId, kind);
  }

  return { exists: true, akByCourse, gcByCourse, duplicateAk, duplicateGc };
}

const vault = parsePrivateVaultIds();

// ---------------------------------------------------------------------------
// 3. Deep Object Zero-Leakage Helper for Pack Item & Mode Objects
// ---------------------------------------------------------------------------
const FORBIDDEN_ITEM_KEYS = new Set([
  "ans",
  "answer",
  "answers",
  "solution",
  "solutions",
  "alt_solution",
  "refSolution",
  "reference",
  "why",
  "bugLine",
  "bugLines",
  "correct_order",
  "correctOrder",
  "correctIndex",
  "answerIndex",
  "hiddenTests",
  "hidden_tests",
  "expect",
  "clue",
  "decoys",
  "order",
  "breaks",
]);

function scanObjectForLeaks(obj, trail, leaks, seen = new WeakSet()) {
  if (!obj || typeof obj !== "object") return;
  if (seen.has(obj)) return;
  seen.add(obj);

  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      scanObjectForLeaks(obj[i], `${trail}[${i}]`, leaks, seen);
    }
    return;
  }

  // Detect hidden test expected values
  if (obj.hidden === true && ("exp" in obj || "expected" in obj || "stdout" in obj)) {
    leaks.push(`${trail}: hidden test carries expected output`);
  }

  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (FORBIDDEN_ITEM_KEYS.has(key)) {
      // Allow empty strings/arrays/null only if not actually leaking answers? No — forbidden keys must not exist on public item objects at all!
      leaks.push(`${trail}.${key}`);
      continue;
    }
    if (key === "expected" && val !== undefined) {
      leaks.push(`${trail}.expected`);
      continue;
    }
    if (val && typeof val === "object") {
      scanObjectForLeaks(val, `${trail}.${key}`, leaks, seen);
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Validate Every Registered Course Pack
// ---------------------------------------------------------------------------
const globalItemIdOwners = new Map(); // id -> course_id
const crossPackCollisions = [];
const nonCp1PrefixViolations = [];
const FOUR_PARTS = ["core", "practice", "challenge", "checkpoint"];
const packSummaries = [];

for (const entry of registeredEntries) {
  const cid = entry.course_id;
  const pack = loadedPacks.get(cid);
  check(`pack (${cid}): manifest registered in PQCoursePacks`, !!pack);
  if (!pack) continue;

  // 4a. Manifest top-level structure
  const hasCoreFields =
    pack.course_id === cid &&
    typeof pack.course_key === "string" && pack.course_key.length > 0 &&
    typeof pack.title === "string" && pack.title.length > 0 &&
    typeof pack.tagline === "string" && pack.tagline.length > 0 &&
    Array.isArray(pack.navigation) && pack.navigation.length > 0 &&
    Array.isArray(pack.skills) && pack.skills.length > 0 &&
    pack.misconceptions && typeof pack.misconceptions === "object" && Object.keys(pack.misconceptions).length > 0 &&
    Array.isArray(pack.weeks) && pack.weeks.length > 0 &&
    Array.isArray(pack.items) &&
    pack.hooks && typeof pack.hooks.hydrate === "function";

  check(
    `manifest (${cid}): required fields present (course_id, title, tagline, navigation, skills, misconceptions, weeks, items, hooks.hydrate)`,
    hasCoreFields,
    `weeks=${pack.weeks?.length}, skills=${pack.skills?.length}, mis=${Object.keys(pack.misconceptions || {}).length}, nav=${pack.navigation?.length}, items=${pack.items?.length}`
  );

  // Navigation entries well-formed
  const badNav = (pack.navigation || []).filter(
    (n) => n !== null && (!n || typeof n !== "object" || !n.route || !n.icon || !n.label)
  );
  check(
    `manifest (${cid}): navigation entries valid`,
    badNav.length === 0 && (pack.navigation || []).some((n) => n && n.route === "home"),
    badNav.length ? `${badNav.length} invalid entries` : `${pack.navigation.filter(Boolean).length} routes`
  );

  // DSA isolation: zero CP1-only modes (Bug Hunt, CodeBots, Sensor Project)
  if (cid === "dsa") {
    const forbiddenDsaRoutes = new Set(["bugs", "bots", "sensor-project"]);
    const forbiddenDsaLabels = /\b(?:bug hunt|codebots|sensor project)\b/i;
    const dsaLeaks = (pack.navigation || [])
      .filter(Boolean)
      .filter((n) => forbiddenDsaRoutes.has(n.route) || forbiddenDsaLabels.test(n.label));
    check(
      "manifest (dsa): strictly zero CP1-only navigation modes (Bug Hunt / CodeBots / Sensor Project)",
      dsaLeaks.length === 0,
      dsaLeaks.length ? dsaLeaks.map((x) => x.route).join(", ") : "clean DSA-native navigation"
    );
  }

  // Skills & Misconceptions structure
  const skillIds = new Set();
  const dupSkills = [];
  const badSkills = [];
  for (const sk of pack.skills || []) {
    if (!sk || typeof sk.id !== "string" || !sk.id || typeof sk.name !== "string" || !sk.name) {
      badSkills.push(JSON.stringify(sk));
      continue;
    }
    if (skillIds.has(sk.id)) dupSkills.push(sk.id);
    skillIds.add(sk.id);
  }
  check(
    `manifest (${cid}): skills have unique id and name`,
    badSkills.length === 0 && dupSkills.length === 0,
    `${skillIds.size} unique skills`
  );

  const badMis = Object.entries(pack.misconceptions || {}).filter(
    ([k, v]) => !k || !v || typeof v.name !== "string" || !v.name || typeof v.fix !== "string" || !v.fix
  );
  check(
    `manifest (${cid}): misconceptions have valid name & fix`,
    badMis.length === 0,
    `${Object.keys(pack.misconceptions || {}).length} misconceptions`
  );

  // Weeks structure, examWeight == 100, strict DAG prerequisites
  const weekNums = new Set();
  const topicByWeek = new Map();
  const weekByTopic = new Map();
  const weekErrors = [];
  let examWeightSum = 0;

  for (const w of pack.weeks || []) {
    const num = Number(w.week);
    if (!Number.isInteger(num) || num < 1) {
      weekErrors.push(`invalid week number: ${w.week}`);
      continue;
    }
    if (weekNums.has(num)) weekErrors.push(`duplicate week ${num}`);
    weekNums.add(num);
    if (!w.topicId || typeof w.topicId !== "string") weekErrors.push(`W${num} missing topicId`);
    if (!w.title || typeof w.title !== "string") weekErrors.push(`W${num} missing title`);
    if (!Array.isArray(w.prereqs)) weekErrors.push(`W${num} missing prereqs array`);
    if (!Array.isArray(w.skills)) weekErrors.push(`W${num} missing skills array`);
    examWeightSum += Number(w.examWeight || 0);
    if (w.topicId) {
      topicByWeek.set(num, w.topicId);
      weekByTopic.set(w.topicId, num);
    }
  }

  check(
    `weeks (${cid}): defines 14 distinct weeks with valid metadata & examWeight sum == 100`,
    pack.weeks.length === 14 && weekNums.size === 14 && weekErrors.length === 0 && examWeightSum === 100,
    `weeks=${pack.weeks.length}, examWeightSum=${examWeightSum}${weekErrors.length ? ", errs=" + weekErrors.slice(0, 4).join("; ") : ""}`
  );

  const weekPrereqErrors = [];
  for (const w of pack.weeks || []) {
    for (const preId of w.prereqs || []) {
      const preWk = weekByTopic.get(preId);
      if (!preWk) weekPrereqErrors.push(`${w.topicId} unknown prereq ${preId}`);
      else if (preWk >= w.week) weekPrereqErrors.push(`${w.topicId}(W${w.week}) forward/cyclic prereq ${preId}(W${preWk})`);
    }
    for (const sk of w.skills || []) {
      if (!skillIds.has(sk)) weekPrereqErrors.push(`${w.topicId} references unknown skill ${sk}`);
    }
  }
  check(
    `prerequisites (${cid}): 0 unknown/forward/cyclic week prerequisites & valid week skills`,
    weekPrereqErrors.length === 0,
    weekPrereqErrors.length ? weekPrereqErrors.slice(0, 6).join(" | ") : "strict DAG verified"
  );

  // 4b. Validate every item in pack.items
  const packItemIds = new Set();
  const intraPackDupes = [];
  const itemSchemaErrors = [];
  const itemPrereqErrors = [];
  const itemLeakErrors = [];
  const itemSkillWarnings = [];
  const itemSkillErrors = [];
  const validDiffStrings = new Set(["basic", "intermediate", "challenging", "stretch"]);

  // Pre-collect item IDs so item-to-item prerequisites can also be checked cleanly
  const knownItemIds = new Set((pack.items || []).map((it) => it && it.id).filter(Boolean));
  const itemWeekMap = new Map();
  for (const it of pack.items || []) {
    if (it && it.id) itemWeekMap.set(it.id, Number(it.week));
  }

  for (const it of pack.items || []) {
    if (!it || typeof it !== "object" || typeof it.id !== "string" || !it.id.trim()) {
      itemSchemaErrors.push("item missing valid string id");
      continue;
    }
    const id = it.id;
    if (packItemIds.has(id)) intraPackDupes.push(id);
    packItemIds.add(id);

    if (globalItemIdOwners.has(id) && globalItemIdOwners.get(id) !== cid) {
      crossPackCollisions.push(`${id} (${globalItemIdOwners.get(id)} vs ${cid})`);
    } else {
      globalItemIdOwners.set(id, cid);
    }

    if (cid !== "cp1" && !id.startsWith(`${cid}-`)) {
      nonCp1PrefixViolations.push(`${cid}:${id}`);
    }

    // Required fields: course_id, week, topic, difficulty, activity_type (or legacy CP1 type), skills, prerequisites
    const missing = [];
    if (it.course_id !== cid) missing.push(`course_id(${it.course_id}!=${cid})`);
    const wk = Number(it.week);
    if (!Number.isInteger(wk) || !topicByWeek.has(wk)) missing.push(`week(${it.week})`);
    const topicVal = it.topic || it.topicId;
    if (!topicVal || !weekByTopic.has(topicVal)) missing.push(`topic(${topicVal})`);
    const diffOk =
      (typeof it.difficulty === "number" && it.difficulty >= 1 && it.difficulty <= 4) ||
      (typeof it.difficulty === "string" && validDiffStrings.has(it.difficulty.toLowerCase()));
    if (!diffOk) missing.push(`difficulty(${it.difficulty})`);
    const typeOk =
      (typeof it.activity_type === "string" && it.activity_type.trim().length > 0) ||
      (cid === "cp1" && typeof it.type === "string" && it.type.trim().length > 0);
    if (!typeOk) missing.push("activity_type");
    if (!Array.isArray(it.skills)) missing.push("skills");
    if (!Array.isArray(it.prerequisites)) missing.push("prerequisites");

    if (missing.length) {
      itemSchemaErrors.push(`${id}: ${missing.join(", ")}`);
    }

    // Validate skills membership
    for (const sk of Array.isArray(it.skills) ? it.skills : []) {
      if (!skillIds.has(sk)) {
        if (cid === "cp1") itemSkillWarnings.push(`${id}:${sk}`);
        else itemSkillErrors.push(`${id}:${sk}`);
      }
    }

    // Validate prerequisites (topicId or itemId; zero unknown & zero forward-week inversion)
    for (const pr of Array.isArray(it.prerequisites) ? it.prerequisites : []) {
      if (weekByTopic.has(pr)) {
        const preWk = weekByTopic.get(pr);
        if (preWk > wk) itemPrereqErrors.push(`${id}(W${wk}) -> later topic ${pr}(W${preWk})`);
      } else if (knownItemIds.has(pr)) {
        const preWk = itemWeekMap.get(pr);
        if (preWk && preWk > wk) itemPrereqErrors.push(`${id}(W${wk}) -> later item ${pr}(W${preWk})`);
      } else {
        itemPrereqErrors.push(`${id} -> unknown prereq ${pr}`);
      }
    }

    // Deep zero-leakage check on item object
    scanObjectForLeaks(it, `${cid}.items[${id}]`, itemLeakErrors);
  }

  // Also check modes.pre does NOT leak trace answers
  if (pack.modes && pack.modes.pre && typeof pack.modes.pre === "object" && "trace" in pack.modes.pre) {
    itemLeakErrors.push(`${cid}.modes.pre.trace`);
  }

  check(
    `items (${cid}): zero duplicate IDs within pack`,
    intraPackDupes.length === 0,
    intraPackDupes.length ? intraPackDupes.slice(0, 6).join(", ") : `${packItemIds.size} unique items`
  );
  check(
    `items (${cid}): every item has course_id, week, topic, difficulty, activity_type, skills & valid prerequisites`,
    itemSchemaErrors.length === 0 && itemPrereqErrors.length === 0 && itemSkillErrors.length === 0,
    itemSchemaErrors.length || itemPrereqErrors.length || itemSkillErrors.length
      ? [...itemSchemaErrors, ...itemPrereqErrors, ...itemSkillErrors].slice(0, 6).join(" | ")
      : `${pack.items.length} items schema-valid`
  );
  if (itemSkillWarnings.length) {
    warn(`items (${cid}): legacy skill alias(es) outside manifest.skills`, itemSkillWarnings.join(", "));
  }
  check(
    `no-leak (${cid}): ZERO answer/solution/hidden-test keys inside pack item objects`,
    itemLeakErrors.length === 0,
    itemLeakErrors.length ? itemLeakErrors.slice(0, 8).join("; ") : "0 leaks across all items"
  );

  // 4c. Hydrate pack cleanly into fresh PQC target & run deep checks for ready packs
  const hydratedPQC = {};
  let hydrateOk = true;
  let hydrateErr = "";
  try {
    pack.hooks.hydrate(pack, hydratedPQC);
  } catch (e) {
    hydrateOk = false;
    hydrateErr = e.message;
  }
  check(
    `hydrate (${cid}): hooks.hydrate() succeeds cleanly on fresh PQC object`,
    hydrateOk && Array.isArray(hydratedPQC.worlds) && hydratedPQC.worlds.length === 14,
    hydrateErr || `worlds=${hydratedPQC.worlds?.length}`
  );

  // Step 3 4-Part Weekly Rule support (CORE / PRACTICE / CHALLENGE / CHECKPOINT)
  const itemsByWeek = new Map();
  for (let w = 1; w <= 14; w++) itemsByWeek.set(w, []);
  for (const it of pack.items || []) {
    if (itemsByWeek.has(Number(it.week))) itemsByWeek.get(Number(it.week)).push(it);
  }

  const missing4PartWeeks = [];
  for (const w of pack.weeks || []) {
    const wkItems = itemsByWeek.get(w.week) || [];
    if (wkItems.length === 0) continue; // unpopulated stub week
    const partsPresent = new Set(wkItems.map((it) => String(it.part || "").toLowerCase()));
    const missingParts = FOUR_PARTS.filter((p) => !partsPresent.has(p));
    if (missingParts.length) {
      missing4PartWeeks.push(`W${String(w.week).padStart(2, "0")}(missing:${missingParts.join(",")})`);
    }
  }

  if (cid === "cp1") {
    // Warning-only for CP1 copy pack (legacy campaign/practice/lab/arena/project structure)
    if (missing4PartWeeks.length) {
      warn(
        `4-part-rule (${cid}): warning-only for CP1 copy pack (uses legacy campaign/practice/lab/arena/project parts)`,
        `${missing4PartWeeks.length}/14 weeks not yet tagged core/practice/challenge/checkpoint`
      );
    }
  } else if (pack.status === "ready" || STRICT_4PART) {
    check(
      `4-part-rule (${cid}): every active week includes CORE, PRACTICE, CHALLENGE & CHECKPOINT`,
      missing4PartWeeks.length === 0,
      missing4PartWeeks.length ? missing4PartWeeks.slice(0, 6).join(" | ") : "all active weeks complete"
    );
  } else if (missing4PartWeeks.length) {
    warn(`4-part-rule (${cid}): stub/in-progress pack missing 4-part tags`, missing4PartWeeks.slice(0, 4).join(" | "));
  }

  // Deep ready-pack verification (CP1 now; CP2 & DSA automatically when status === 'ready')
  if (pack.status === "ready" && hydrateOk) {
    const MASTERY = sb.PQMastery;
    const COACH = sb.PQCoach;
    if (COACH && typeof COACH.loadPack === "function" && pack.modes && pack.modes.coach) {
      COACH.loadPack(pack.modes.coach);
    }

    // Build complete graded catalog (incl. Escape Room sub-objects/doors & mission :why items)
    const catalogById = new Map();
    const catalogDupes = [];
    const addGraded = (item, kind, source, extra = {}) => {
      if (!item || !item.id) return;
      const id = String(item.id);
      const rec = { ...extra, ...item, id, _kind: kind, _source: source };
      rec.week = pack.matrix?.resolveItemWeek ? pack.matrix.resolveItemWeek(rec) : Number(rec.week || rec.w || 1);
      rec.topicId = pack.matrix?.resolveTopicId ? pack.matrix.resolveTopicId(rec) : (rec.topicId || rec.topic);
      if (catalogById.has(id)) {
        const prev = catalogById.get(id);
        if (
          !(source.startsWith("world.mission") && prev._source === "codeBank") &&
          !(source === "codeBank" && prev._source.startsWith("world.mission"))
        ) {
          catalogDupes.push(`${id} (${prev._source} vs ${source})`);
        }
        return;
      }
      catalogById.set(id, rec);
    };

    for (const q of hydratedPQC.bank || []) addGraded(q, "quiz", "bank");
    for (const b of hydratedPQC.bugs || []) addGraded(b, "bug", "bugs");
    for (const c of hydratedPQC.codeBank || []) addGraded(c, "code", "codeBank");
    for (const d of hydratedPQC.decompose || []) addGraded(d, "decompose", "decompose");
    for (const p of hydratedPQC.parsons || []) addGraded(p, "parsons", "parsons");
    for (const l of hydratedPQC.botLevels || []) addGraded(l, "bot", "botLevels");
    for (const bb of hydratedPQC.bugbot || []) addGraded(bb, "bugbot", "bugbot");
    for (const g of hydratedPQC.golf || []) addGraded(g, "golf", "golf");
    for (const pr of hydratedPQC.professor || []) addGraded(pr, "professor", "professor");
    for (const ex of hydratedPQC.explain || []) addGraded(ex, "explain", "explain");
    for (const rm of hydratedPQC.rooms || []) {
      for (const st of rm.objects || rm.steps || []) {
        addGraded(
          {
            id: `${rm.id}:${st.id}`,
            week: rm.week || (rm.id === "sensor-vault" ? 14 : 1),
            skills: rm.skills || [],
            diff: st.diff || rm.diff || 2,
            prompt: st.ask || st.prompt || st.q || st.story || "",
            code: st.code || "",
          },
          "escape",
          "rooms.object"
        );
      }
      addGraded(
        {
          id: `${rm.id}:door`,
          week: rm.week || (rm.id === "sensor-vault" ? 14 : 1),
          skills: rm.skills || [],
          diff: rm.diff || 3,
          prompt: `Final door unlock for ${rm.id}`,
        },
        "escape",
        "rooms.door"
      );
    }
    for (const w of hydratedPQC.worlds || []) {
      for (const m of w.missions || []) {
        if (!m.type || m.type === "code") addGraded(m, "code", `world.mission(${w.id})`, { w: w.n, worldId: w.id });
        else if (m.type === "parsons") addGraded(m, "parsons", `world.mission(${w.id})`, { w: w.n, worldId: w.id });
        else if (m.type === "explain") addGraded(m, "explain", `world.mission(${w.id})`, { w: w.n, worldId: w.id });
        if (m.explain && typeof m.explain === "object" && m.explain.q) {
          addGraded(
            {
              id: `${m.id}:why`,
              week: m.week,
              w: m.w || w.n,
              worldId: w.id,
              topicId: m.topicId,
              diff: m.diff || 2,
              skills: m.skills || [],
              q: m.explain.q,
            },
            "explain",
            `world.mission.explain(${w.id})`
          );
        }
      }
    }

    const gradedList = [...catalogById.values()];
    check(
      `catalog (${cid}): 0 duplicate IDs across hydrated graded catalog`,
      catalogDupes.length === 0,
      catalogDupes.length ? catalogDupes.slice(0, 6).join("; ") : `${gradedList.length} unique graded IDs`
    );

    // Broken internal references
    const brokenRefs = [];
    const bankIds = new Set((hydratedPQC.bank || []).map((x) => x.id));
    const bugIds = new Set((hydratedPQC.bugs || []).map((x) => x.id));
    const botIds = new Set((hydratedPQC.botLevels || []).map((x) => x.id));
    const decIds = new Set((hydratedPQC.decompose || []).map((x) => x.id));
    const parsonsIds = new Set((hydratedPQC.parsons || []).map((x) => x.id));
    const worldIds = new Set((hydratedPQC.worlds || []).map((w) => w.id));

    for (const w of hydratedPQC.worlds || []) {
      for (const m of w.missions || []) {
        if (m.type === "quiz" && (!m.item || !bankIds.has(m.item))) brokenRefs.push(`${w.id}/${m.id} -> quiz ${m.item}`);
        if (m.type === "bug" && (!m.bug || !bugIds.has(m.bug))) brokenRefs.push(`${w.id}/${m.id} -> bug ${m.bug}`);
        if (m.type === "bot" && (!m.level || !botIds.has(m.level))) brokenRefs.push(`${w.id}/${m.id} -> bot ${m.level}`);
        if (m.type === "decompose") {
          const decRef = m.decompose || m.item || m.id;
          if (!decRef || !decIds.has(decRef)) brokenRefs.push(`${w.id}/${m.id} -> decompose ${decRef}`);
        }
        if (m.type === "parsons" && m.item && !parsonsIds.has(m.item)) brokenRefs.push(`${w.id}/${m.id} -> parsons ${m.item}`);
      }
    }
    for (const boss of hydratedPQC.bosses || []) {
      if (boss.world && !worldIds.has(boss.world)) brokenRefs.push(`boss ${boss.id} -> world ${boss.world}`);
    }
    check(
      `integrity (${cid}): 0 broken internal references (worlds, missions, bosses)`,
      brokenRefs.length === 0,
      brokenRefs.length ? brokenRefs.slice(0, 6).join(" | ") : `${(hydratedPQC.worlds || []).length} worlds, ${(hydratedPQC.bosses || []).length} bosses clean`
    );

    // Duplicate prompts check
    const promptMap = new Map();
    const dupPrompts = [];
    for (const item of gradedList) {
      const norm = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
      const stem = norm(item.q || item.task || item.prompt || item.promise || item.story || item.title);
      const codeBody = norm(item.code || item.buggy || item.starter || (Array.isArray(item.pool) ? item.pool.slice().sort().join("|") : ""));
      const fp = `${item._kind}::${stem}::${codeBody}`;
      if (!stem && !codeBody) continue;
      if (promptMap.has(fp)) dupPrompts.push(`${promptMap.get(fp)} == ${item.id}`);
      else promptMap.set(fp, item.id);
    }
    check(
      `uniqueness (${cid}): 0 duplicate/cloned activity prompts`,
      dupPrompts.length === 0,
      dupPrompts.length ? dupPrompts.slice(0, 6).join("; ") : `${promptMap.size} unique fingerprints`
    );

    // CP1-specific full curriculum & vault parity checks
    if (cid === "cp1") {
      const sparseWeeks = [];
      for (let w = 1; w <= 14; w++) {
        const cnt = gradedList.filter((it) => it.week === w).length;
        if (cnt < 20) sparseWeeks.push(`W${String(w).padStart(2, "0")}=${cnt}`);
      }
      check(
        "coverage (cp1): all 14 weeks have >= 20 graded activities",
        sparseWeeks.length === 0,
        sparseWeeks.length ? sparseWeeks.join(", ") : `min=${Math.min(...Array.from({ length: 14 }, (_, i) => gradedList.filter((it) => it.week === i + 1).length))}`
      );

      const mult = gradedList.length / CP1_BASELINE_KEYS;
      check(
        "scale (cp1): preserves full 597 graded CP1 catalog (>= 3.0x over 162 baseline)",
        gradedList.length === 597 && mult >= 3.0,
        `${gradedList.length} graded items (${mult.toFixed(2)}x)`
      );

      const sensorStages = pack.matrix?.SENSOR_PROJECT_STAGES || [];
      const missingSensor = sensorStages.filter((st) => !catalogById.has(st.id)).map((st) => st.id);
      check(
        "capstone (cp1): all 9 Guided Week 14 Sensor Project stages present",
        sensorStages.length === 9 && missingSensor.length === 0,
        missingSensor.length ? `missing: ${missingSensor.join(", ")}` : "9/9 stages present"
      );

      if (COACH) {
        const missingCoachWeeks = (pack.weeks || [])
          .filter((w) => !COACH.getTopicForWeek(w.week) || !COACH.getTopic(w.topicId))
          .map((w) => `W${w.week}`);
        check(
          "coach (cp1): all 14 weeks mapped in Learning Coach",
          missingCoachWeeks.length === 0,
          missingCoachWeeks.length ? missingCoachWeeks.join(", ") : "14/14 weeks mapped"
        );
      }

      // Cross-check against pyquest/.private/platform-migration.sql (course_id = 'cp1')
      const cp1Ak = vault.akByCourse.get("cp1") || new Map();
      const cp1Gc = vault.gcByCourse.get("cp1") || new Map();
      check(
        "vault (cp1): platform-migration.sql exists with 597 answer keys & 270 grader cases (0 duplicates)",
        vault.exists &&
          vault.duplicateAk.length === 0 &&
          vault.duplicateGc.length === 0 &&
          cp1Ak.size === 597 &&
          cp1Gc.size === 270,
        vault.exists
          ? `ak=${cp1Ak.size}, gc=${cp1Gc.size}, dupAk=${vault.duplicateAk.length}, dupGc=${vault.duplicateGc.length}`
          : "missing pyquest/.private/platform-migration.sql"
      );

      const graderRequiredKinds = new Set(["code", "bug", "parsons", "golf", "bugbot", "professor"]);
      const missingAk = [];
      const missingGc = [];
      for (const item of gradedList) {
        if (!cp1Ak.has(item.id)) missingAk.push(`${item.id}(${item._kind})`);
        if (graderRequiredKinds.has(item._kind) && !cp1Gc.has(item.id)) missingGc.push(`${item.id}(${item._kind})`);
      }
      const orphanAk = [...cp1Ak.keys()].filter((id) => !catalogById.has(id));
      check(
        "vault (cp1): 0 missing answer keys & 0 orphan keys (existing CP1 IDs 100% preserved)",
        missingAk.length === 0 && orphanAk.length === 0,
        missingAk.length || orphanAk.length
          ? `missing=${missingAk.slice(0, 6).join(",")}, orphans=${orphanAk.slice(0, 6).join(",")}`
          : `${gradedList.length}/${gradedList.length} exact ID parity`
      );
      check(
        "vault (cp1): 0 missing grader_cases for code/bug/parsons/golf/bugbot/professor items",
        missingGc.length === 0,
        missingGc.length ? `missing=${missingGc.slice(0, 6).join(",")}` : `${cp1Gc.size}/${cp1Gc.size} matched`
      );
    }

    packSummaries.push({
      cid,
      status: pack.status,
      weeks: pack.weeks.length,
      manifestItems: pack.items.length,
      gradedIds: gradedList.length,
      skills: pack.skills.length,
      misconceptions: Object.keys(pack.misconceptions).length,
    });
  } else {
    packSummaries.push({
      cid,
      status: pack.status || "coming_soon",
      weeks: pack.weeks.length,
      manifestItems: pack.items.length,
      gradedIds: pack.items.length,
      skills: pack.skills.length,
      misconceptions: Object.keys(pack.misconceptions).length,
    });
  }
}

// ---------------------------------------------------------------------------
// 5. Global Cross-Pack Uniqueness & Naming Policy Assertions
// ---------------------------------------------------------------------------
check(
  "global-ids: 0 item ID collisions across all registered course packs",
  crossPackCollisions.length === 0,
  crossPackCollisions.length ? crossPackCollisions.slice(0, 8).join("; ") : `${globalItemIdOwners.size} globally unique manifest item IDs`
);
check(
  "global-ids: all non-cp1 pack items strictly prefixed <course_id>-",
  nonCp1PrefixViolations.length === 0,
  nonCp1PrefixViolations.length ? nonCp1PrefixViolations.slice(0, 8).join("; ") : "prefix rule clean"
);

// ---------------------------------------------------------------------------
// 6. Multi-Course Platform Coverage Report
// ---------------------------------------------------------------------------
console.log("\n============================================================================================");
console.log("  PYQUEST PLATFORM — MULTI-COURSE CURRICULUM VALIDATION REPORT");
console.log("============================================================================================");
console.log("  Course | Status       | Weeks | Manifest Items | Graded IDs | Skills | Misconceptions");
console.log("--------------------------------------------------------------------------------------------");
for (const s of packSummaries) {
  console.log(
    `  ${s.cid.toUpperCase().padEnd(6)} | ${String(s.status).padEnd(12)} | ${String(s.weeks).padStart(5)} | ${String(s.manifestItems).padStart(14)} | ${String(s.gradedIds).padStart(10)} | ${String(s.skills).padStart(6)} | ${String(s.misconceptions).padStart(14)}`
  );
}
console.log("============================================================================================\n");

if (warnings.length) {
  console.log(`Warnings (${warnings.length}, non-blocking):`);
  for (const w of warnings) console.log(`  - ${w.name}${w.detail ? " :: " + w.detail : ""}`);
  console.log("");
}

const failed = checks.filter((c) => !c.pass);
console.log(`=== PLATFORM CURRICULUM VALIDATOR SUMMARY: ${checks.length - failed.length}/${checks.length} passed (${warnings.length} warnings) ===`);
if (failed.length) {
  console.error("FAILED CHECKS:");
  for (const f of failed) {
    console.error(`  - ${f.name}${f.detail ? " :: " + f.detail : ""}`);
  }
  process.exit(1);
}
