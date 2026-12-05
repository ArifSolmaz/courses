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
 *   7. Step 3 4-Part Weekly Rule (`CORE` / `PRACTICE` / `CHALLENGE` / `CHECKPOINT`):
 *      - For every pack, inspects every built week (a week with >= 1 item):
 *        * Every item in a non-`cp1` pack must have valid `week`, `part`
 *          (`CORE`/`PRACTICE`/`CHALLENGE`/`CHECKPOINT`), and non-empty `skills`.
 *        * Every built week must include all 4 parts: `CORE`, `PRACTICE`, `CHALLENGE`, `CHECKPOINT`.
 *        * Every built week must have sufficient `CORE` (>= 3 CORE items or estimated_minutes >= 60).
 *        * Every built week's `CHECKPOINT` must provide randomised variants
 *          (`variants.length >= 2`, `variant_count >= 2`, `randomized === true`, or >= 2 distinct variant indices/pool entries).
 *      - Strictly WARNING-ONLY for the `cp1` copy pack; HARD FAIL for any non-`cp1` built week.
 *      - Empty stub weeks (0 items) remain informational/skipped until populated in Steps 5–6.
 *      - Includes built-in synthetic self-tests proving broken non-`cp1` weeks FAIL and complete 4-part weeks PASS.
 *
 * Usage:
 *   node tools/platform-tests/curriculum-validator.mjs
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
    return {
      exists: false,
      akByCourse: new Map(),
      gcByCourse: new Map(),
      projDefsByCourse: new Map(),
      duplicateAk: [],
      duplicateGc: [],
    };
  }
  const sql = readText(PRIVATE_SQL_PATH);
  const akByCourse = new Map();
  const gcByCourse = new Map();
  const projDefsByCourse = new Map();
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

  // Matches: insert into public.project_definitions (course_id, project_slug, project_number, ...) values ('cp2', 'motor-current', 1, ...)
  const projDefRe =
    /insert\s+into\s+public\.project_definitions\s*\(\s*course_id\s*,\s*project_slug\s*,\s*project_number\b[^)]*\)\s*values\s*\(\s*E?'([^']+)'\s*,\s*E?'([^']+)'\s*,\s*(\d+)/gi;
  for (const m of sql.matchAll(projDefRe)) {
    const [, courseId, slug, numStr] = m;
    if (!projDefsByCourse.has(courseId)) projDefsByCourse.set(courseId, new Map());
    projDefsByCourse.get(courseId).set(slug, Number(numStr));
  }

  return { exists: true, akByCourse, gcByCourse, projDefsByCourse, duplicateAk, duplicateGc };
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
  "expected_growth_class",
  "expectedGrowthClass",
  "expected_output",
  "expectedOutput",
  "fault_summary",
  "faultSummary",
  "budget_mis",
  "growth_mis",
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
// 3b. Step 3 4-Part Weekly Content Rule Engine (Reusable + Self-Tested)
// ---------------------------------------------------------------------------
const FOUR_PARTS = ["core", "practice", "challenge", "checkpoint"];
const VALID_PART_SET = new Set(FOUR_PARTS);
const MIN_CORE_ITEMS = 3;
const MIN_CORE_MINUTES = 60;

function hasRandomizedCheckpointVariants(weekObj, checkpointItems) {
  const wkCp = weekObj && typeof weekObj.checkpoint === "object" ? weekObj.checkpoint : null;
  if (wkCp) {
    if (Array.isArray(wkCp.variants) && wkCp.variants.length >= 2) return true;
    if (Number(wkCp.variant_count ?? wkCp.variantCount ?? 0) >= 2) return true;
    if (wkCp.randomized === true || wkCp.randomised === true) return true;
    if (Array.isArray(wkCp.variant_pool) && wkCp.variant_pool.length >= 2) return true;
    if (Array.isArray(wkCp.pool) && wkCp.pool.length >= 2 && Number(wkCp.draw_count ?? wkCp.sample_size ?? 1) < wkCp.pool.length) {
      return true;
    }
  }

  if (!Array.isArray(checkpointItems) || checkpointItems.length === 0) return false;

  const distinctVariantIndices = new Set();
  const groupCounts = new Map();

  for (const it of checkpointItems) {
    if (!it || typeof it !== "object") continue;
    if (Array.isArray(it.variants) && it.variants.length >= 2) return true;
    if (Number(it.variant_count ?? it.variantCount ?? 0) >= 2) return true;
    if (it.randomized === true || it.randomised === true) return true;
    if (Array.isArray(it.variant_pool) && it.variant_pool.length >= 2) return true;
    if (Array.isArray(it.pool_variants) && it.pool_variants.length >= 2) return true;

    const vIdx = it.variant_index ?? it.variantIndex ?? it.variant ?? it.variant_id ?? it.variantId;
    if (vIdx !== undefined && vIdx !== null && String(vIdx).trim() !== "") {
      distinctVariantIndices.add(String(vIdx).trim());
    }
    const vGrp = it.variant_group ?? it.variantGroup ?? it.family_id ?? it.familyId;
    if (vGrp !== undefined && vGrp !== null && String(vGrp).trim() !== "") {
      const k = String(vGrp).trim();
      groupCounts.set(k, (groupCounts.get(k) || 0) + 1);
    }
  }

  if (distinctVariantIndices.size >= 2) return true;
  for (const cnt of groupCounts.values()) {
    if (cnt >= 2) return true;
  }
  return false;
}

function validatePackFourPartRule(pack) {
  const weeks = Array.isArray(pack?.weeks) ? pack.weeks : [];
  const items = Array.isArray(pack?.items) ? pack.items : [];
  const validWeekSet = new Set(weeks.map((w) => Number(w.week)).filter((n) => Number.isInteger(n) && n >= 1));

  const itemsByWeek = new Map();
  for (const w of weeks) itemsByWeek.set(Number(w.week), []);

  const itemTagViolations = [];
  for (const it of items) {
    const id = (it && it.id) ? String(it.id) : "<unnamed>";
    const wk = Number(it && it.week);
    const missing = [];
    if (!Number.isInteger(wk) || !validWeekSet.has(wk)) {
      missing.push(`week(${it?.week})`);
    }
    const rawPart = typeof it?.part === "string" ? it.part.trim().toLowerCase() : "";
    if (!VALID_PART_SET.has(rawPart)) {
      missing.push(`part(${it?.part ?? "missing"})`);
    }
    const skillsOk =
      Array.isArray(it?.skills) &&
      it.skills.length > 0 &&
      it.skills.every((s) => typeof s === "string" && s.trim().length > 0);
    if (!skillsOk) {
      missing.push("non-empty skills");
    }
    if (missing.length) {
      itemTagViolations.push(`${id}[${missing.join(",")}]`);
    }
    if (itemsByWeek.has(wk)) {
      itemsByWeek.get(wk).push(it);
    }
  }

  const builtWeeks = [];
  const stubWeeks = [];
  const missingPartsViolations = [];
  const insufficientCoreViolations = [];
  const checkpointVariantViolations = [];

  for (const w of weeks) {
    const wk = Number(w.week);
    const wTag = `W${String(wk).padStart(2, "0")}`;
    const wkItems = itemsByWeek.get(wk) || [];
    const weekHasExplicitCheckpoint = Boolean(
      w.checkpoint &&
      typeof w.checkpoint === "object" &&
      (
        (Array.isArray(w.checkpoint.variants) && w.checkpoint.variants.flat().length > 0) ||
        (Array.isArray(w.checkpoint.items) && w.checkpoint.items.length > 0)
      )
    );

    if (wkItems.length === 0 && !weekHasExplicitCheckpoint) {
      stubWeeks.push(wk);
      continue;
    }

    builtWeeks.push(wk);

    const byPart = { core: [], practice: [], challenge: [], checkpoint: [] };
    for (const it of wkItems) {
      const p = typeof it?.part === "string" ? it.part.trim().toLowerCase() : "";
      if (VALID_PART_SET.has(p)) byPart[p].push(it);
    }

    const presentParts = new Set(FOUR_PARTS.filter((p) => byPart[p].length > 0));
    if (weekHasExplicitCheckpoint) presentParts.add("checkpoint");

    const missingParts = FOUR_PARTS.filter((p) => !presentParts.has(p));
    if (missingParts.length) {
      missingPartsViolations.push(`${wTag}(missing:${missingParts.map((p) => p.toUpperCase()).join(",")})`);
    }

    const coreMinutes =
      byPart.core.reduce((sum, it) => sum + Math.max(0, Number(it.estimated_minutes ?? it.estimatedMinutes ?? 0) || 0), 0) ||
      Math.max(0, Number(w.core_estimated_minutes ?? w.estimated_minutes ?? 0) || 0);
    if (byPart.core.length < MIN_CORE_ITEMS && coreMinutes < MIN_CORE_MINUTES) {
      insufficientCoreViolations.push(`${wTag}(coreItems=${byPart.core.length},estMin=${coreMinutes})`);
    }

    if (!hasRandomizedCheckpointVariants(w, byPart.checkpoint)) {
      checkpointVariantViolations.push(`${wTag}(checkpointCount=${byPart.checkpoint.length},randomizedVariants=false)`);
    }
  }

  const ok =
    itemTagViolations.length === 0 &&
    missingPartsViolations.length === 0 &&
    insufficientCoreViolations.length === 0 &&
    checkpointVariantViolations.length === 0;

  return {
    ok,
    builtWeeks,
    stubWeeks,
    itemTagViolations,
    missingPartsViolations,
    insufficientCoreViolations,
    checkpointVariantViolations,
  };
}

// ---------------------------------------------------------------------------
// 4. Validate Every Registered Course Pack
// ---------------------------------------------------------------------------
const globalItemIdOwners = new Map(); // id -> course_id
const crossPackCollisions = [];
const nonCp1PrefixViolations = [];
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

  // DSA isolation: zero CP1-only modes (Bug Hunt, CodeBots, Sensor Project) + Step 7 "Project Lab" nav entry
  if (cid === "dsa") {
    const forbiddenDsaRoutes = new Set(["bugs", "bots", "sensor-project", "bugbot", "escape"]);
    const forbiddenDsaLabels = /\b(?:bug hunt|codebots|sensor project)\b/i;
    const dsaLeaks = (pack.navigation || [])
      .filter(Boolean)
      .filter((n) => forbiddenDsaRoutes.has(n.route) || forbiddenDsaLabels.test(n.label));
    const hasProjectLabNav = (pack.navigation || [])
      .filter(Boolean)
      .some((n) => n.route === "projects" && n.label === "Project Lab");
    const forbiddenDsaItemTypes = new Set(["bug", "bot", "codebots", "bugbot", "sensor-project"]);
    const dsaItemModeLeaks = (pack.items || []).filter((it) =>
      forbiddenDsaItemTypes.has(String(it?.activity_type || it?.type || "").toLowerCase())
    );
    const hasNoCp1Modes =
      (!pack.modes?.botLevels || pack.modes.botLevels.length === 0) &&
      (!pack.modes?.bugbot || pack.modes.bugbot.length === 0) &&
      pack.modes?.capstone == null;
    check(
      'manifest (dsa): includes "Project Lab" nav entry & strictly zero CP1-only modes (Bug Hunt / CodeBots / Sensor Project) in nav, modes & items',
      hasProjectLabNav && dsaLeaks.length === 0 && dsaItemModeLeaks.length === 0 && hasNoCp1Modes,
      !hasProjectLabNav || dsaLeaks.length || dsaItemModeLeaks.length || !hasNoCp1Modes
        ? `projectLabNav=${hasProjectLabNav}, navLeaks=${dsaLeaks.map((x) => x.route).join(",")}, itemLeaks=${dsaItemModeLeaks.map((x) => x.id).join(",")}, modesClean=${hasNoCp1Modes}`
        : 'clean DSA-native navigation (incl. "Project Lab"), modes & items'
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

  // Also check modes.pre does NOT leak trace answers, and scan pack.diagnostic if present
  if (pack.modes && pack.modes.pre && typeof pack.modes.pre === "object" && "trace" in pack.modes.pre) {
    itemLeakErrors.push(`${cid}.modes.pre.trace`);
  }
  if (pack.diagnostic && typeof pack.diagnostic === "object") {
    scanObjectForLeaks(pack.diagnostic, `${cid}.diagnostic`, itemLeakErrors);
  }

  // Step 5: Validate write_tests, refactor & diagnostic item schemas across pack.items + checkpoint variants
  const validRefactorMetrics = new Set([
    "max_nesting",
    "short_names",
    "func_count",
    "docstrings",
    "mutable_defaults",
    "global_writes",
    "max_func_lines",
    "lines",
    "statements",
  ]);
  const validMetricOps = new Set(["<=", "<", ">=", ">", "==", "=", "!=", "<>"]);
  const validDsaStructureTypes = new Set([
    "array",
    "dynamic_array",
    "linked_list",
    "stack",
    "queue",
    "ring_buffer",
    "hash_table",
    "heap",
    "bst",
    "tree",
    "graph",
    "recursion",
    "call_stack",
  ]);
  const step5KindErrors = [];
  const step6KindErrors = [];
  let writeTestsCount = 0;
  let refactorCount = 0;
  let buildStructureCount = 0;
  let traceStructureCount = 0;
  let measureOpsCount = 0;

  const inspectCustomKinds = (it, trail, isCheckpointSub = false) => {
    if (!it || typeof it !== "object") return;
    const kind = String(it.activity_type || it.type || "").toLowerCase();
    if (kind === "write_tests") {
      writeTestsCount++;
      const starter = it.starter_code || it.starter || "";
      if (typeof starter !== "string" || !starter.trim()) step5KindErrors.push(`${trail}: missing starter`);
      if (!it.signature && (!Array.isArray(it.contract) || it.contract.length === 0)) {
        step5KindErrors.push(`${trail}: missing signature/contract`);
      }
      if ("cases" in it || "mutants" in it || "ref_code" in it) {
        step5KindErrors.push(`${trail}: leaked mutant/reference code in public pack`);
      }
    } else if (kind === "refactor") {
      refactorCount++;
      const starter = it.starter_code || it.starter || "";
      if (typeof starter !== "string" || !starter.trim()) step5KindErrors.push(`${trail}: missing starter`);
      if (!Array.isArray(it.qualityGoals) || it.qualityGoals.length === 0) {
        step5KindErrors.push(`${trail}: missing qualityGoals`);
      } else {
        for (const g of it.qualityGoals) {
          if (
            !g ||
            !validRefactorMetrics.has(g.metric) ||
            !validMetricOps.has(g.op) ||
            typeof g.limit !== "number" ||
            !Number.isFinite(g.limit)
          ) {
            step5KindErrors.push(`${trail}: invalid qualityGoal ${JSON.stringify(g)}`);
          }
        }
      }
    } else if (kind === "build_structure") {
      buildStructureCount++;
      const starter = it.starter_code || it.starter || "";
      if (typeof starter !== "string" || !starter.trim()) step6KindErrors.push(`${trail}: missing starter`);
      if (it.structureType && !validDsaStructureTypes.has(String(it.structureType).toLowerCase())) {
        step6KindErrors.push(`${trail}: invalid structureType ${it.structureType}`);
      }
      if (!isCheckpointSub && (!it.classContract || typeof it.classContract !== "object" || !it.classContract.className)) {
        step6KindErrors.push(`${trail}: missing classContract.className`);
      }
    } else if (kind === "trace_structure") {
      traceStructureCount++;
      if (!it.structureType || !validDsaStructureTypes.has(String(it.structureType).toLowerCase())) {
        step6KindErrors.push(`${trail}: invalid/missing structureType ${it.structureType}`);
      }
      if (!it.driver && !it.watchDriver) step6KindErrors.push(`${trail}: missing driver/watchDriver`);
      const isQuiz = Array.isArray(it.options) && it.options.length >= 2;
      const hasStarter = typeof (it.starter_code || it.starter) === "string" && (it.starter_code || it.starter).trim().length > 0;
      if (!isQuiz && !hasStarter) step6KindErrors.push(`${trail}: must provide options (quiz) or starter_code (fix)`);
      if (isQuiz && !(typeof it.code === "string" && it.code.trim().length > 0)) {
        step6KindErrors.push(`${trail}: trace quiz missing read-only code`);
      }
    } else if (kind === "measure_ops") {
      measureOpsCount++;
      if (!Array.isArray(it.sizes) || it.sizes.length < 3 || !it.sizes.every((n) => Number.isInteger(n) && n > 0)) {
        step6KindErrors.push(`${trail}: sizes must be >= 3 positive ints`);
      }
      if (typeof it.driverTemplate !== "string" || !it.driverTemplate.trim()) {
        step6KindErrors.push(`${trail}: missing driverTemplate`);
      }
      if ("expected_growth_class" in it || "expectedGrowthClass" in it) {
        step6KindErrors.push(`${trail}: leaked expected_growth_class`);
      }
    }
  };

  for (const it of pack.items || []) {
    inspectCustomKinds(it, `${cid}.${it?.id || "?"}`, false);
    for (const v of it?.variants || []) {
      for (const sub of v?.items || []) {
        inspectCustomKinds(sub, `${cid}.${it?.id || "?"}.${sub?.id || "?"}`, true);
      }
    }
  }

  const diagErrors = [];
  if (pack.diagnostic && typeof pack.diagnostic === "object") {
    if (pack.diagnostic.counts_toward_grade !== false) {
      diagErrors.push("diagnostic.counts_toward_grade must be false");
    }
    const dItems = Array.isArray(pack.diagnostic.items) ? pack.diagnostic.items : [];
    if (dItems.length === 0) diagErrors.push("diagnostic.items empty");
    for (const di of dItems) {
      if (!di?.id || !String(di.id).startsWith(`${cid}-`)) diagErrors.push(`bad diag id ${di?.id}`);
      if (!Array.isArray(di?.skills) || di.skills.length === 0) diagErrors.push(`${di?.id} missing skills`);
      if (di?.counts_toward_grade === true) diagErrors.push(`${di?.id} must not count toward grade`);
    }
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
  if (writeTestsCount > 0 || refactorCount > 0 || pack.diagnostic) {
    check(
      `step5-kinds (${cid}): write_tests, refactor & ungraded diagnostic schemas valid with zero mutant/answer leaks`,
      step5KindErrors.length === 0 && diagErrors.length === 0,
      step5KindErrors.length || diagErrors.length
        ? [...step5KindErrors, ...diagErrors].slice(0, 6).join(" | ")
        : `write_tests=${writeTestsCount}, refactor=${refactorCount}, diagItems=${pack.diagnostic?.items?.length || 0}`
    );
  }
  if (buildStructureCount > 0 || traceStructureCount > 0 || measureOpsCount > 0) {
    check(
      `step6-kinds (${cid}): build_structure, trace_structure & measure_ops schemas valid with zero answer/growth leaks`,
      step6KindErrors.length === 0,
      step6KindErrors.length
        ? step6KindErrors.slice(0, 6).join(" | ")
        : `build_structure=${buildStructureCount}, trace_structure=${traceStructureCount}, measure_ops=${measureOpsCount}`
    );
  }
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

  // Step 7: Term Projects Catalog & Weekly In-Class Schedule Validation (CP2 & DSA)
  if (cid === "cp2" || cid === "dsa") {
    const expectedHours = cid === "cp2" ? "5 h / week" : "3 h / week";
    const expectedStepIds =
      cid === "cp2"
        ? ["w03_plan", "w05_clean", "w07_numpy_plot", "w09_tests", "w10_modules", "w12_extend"]
        : ["w04_naive", "w07_improve1", "w09_improve2", "w12_graph", "w14_bench"];
    const expectedStepsPerProject = expectedStepIds.length;
    const expectedTotalSteps = 12 * expectedStepsPerProject;
    const globalName = cid === "cp2" ? "PQ_CP2_PROJECTS" : "PQ_DSA_PROJECTS";

    const schedText = typeof pack.inClassSchedule === "string" ? pack.inClassSchedule.trim() : "";
    const hydratedSchedText = typeof hydratedPQC.inClassSchedule === "string" ? hydratedPQC.inClassSchedule.trim() : "";
    check(
      `step7-schedule (${cid}): pack.inClassSchedule & hydrated PQC.inClassSchedule define "${expectedHours}" schedule`,
      schedText.includes(expectedHours) &&
        /random demos/i.test(schedText) &&
        /presentations/i.test(schedText) &&
        hydratedSchedText === schedText,
      schedText ? schedText.slice(0, 90) : "missing inClassSchedule"
    );

    const globalCatalog = sb[globalName];
    const globalDesc = Object.getOwnPropertyDescriptor(sb, globalName);
    const catalogArr = Array.isArray(pack.projects) ? pack.projects : [];
    const hydratedProjArr = Array.isArray(hydratedPQC.projects) ? hydratedPQC.projects : [];
    const globalFrozenOk =
      Array.isArray(globalCatalog) &&
      Object.isFrozen(globalCatalog) &&
      globalCatalog.every((p) => Object.isFrozen(p)) &&
      Boolean(globalDesc && globalDesc.writable === false && globalDesc.configurable === false);

    const projNumbers = [];
    const projSlugs = new Set();
    const dupSlugs = [];
    const projSchemaErrors = [];
    const projLeakErrors = [];
    let totalSteps = 0;

    for (let i = 0; i < catalogArr.length; i++) {
      const p = catalogArr[i];
      const tag = `${cid}.projects[${p?.slug || i}]`;
      if (!p || typeof p !== "object") {
        projSchemaErrors.push(`${tag}: not an object`);
        continue;
      }
      if (p.course_id !== cid) projSchemaErrors.push(`${tag}: course_id(${p.course_id}!=${cid})`);
      const num = Number(p.number);
      projNumbers.push(num);
      if (!Number.isInteger(num) || num !== i + 1) {
        projSchemaErrors.push(`${tag}: expected number ${i + 1}, got ${p.number}`);
      }
      if (typeof p.slug !== "string" || !/^[a-z0-9][a-z0-9-]{1,63}$/.test(p.slug)) {
        projSchemaErrors.push(`${tag}: invalid slug ${p.slug}`);
      } else {
        if (projSlugs.has(p.slug)) dupSlugs.push(p.slug);
        projSlugs.add(p.slug);
      }
      if (typeof p.title !== "string" || !p.title.trim()) projSchemaErrors.push(`${tag}: missing title`);
      if (typeof p.summary !== "string" || !p.summary.trim()) projSchemaErrors.push(`${tag}: missing summary`);
      if (typeof p.websiteUrl !== "string" || !p.websiteUrl.includes(`${p.slug}.html`)) {
        projSchemaErrors.push(`${tag}: invalid websiteUrl ${p.websiteUrl}`);
      }
      if (p.publicSample === undefined || p.publicSample === null || String(p.publicSample).trim() === "") {
        projSchemaErrors.push(`${tag}: missing publicSample`);
      }
      if (typeof p.starterCode !== "string" || !p.starterCode.includes("def run_step")) {
        projSchemaErrors.push(`${tag}: starterCode missing def run_step`);
      }
      if (cid === "dsa" && (typeof p.complexityTrajectory !== "string" || !p.complexityTrajectory.trim())) {
        projSchemaErrors.push(`${tag}: missing complexityTrajectory`);
      }

      const steps = Array.isArray(p.steps) ? p.steps : [];
      if (steps.length !== expectedStepsPerProject) {
        projSchemaErrors.push(`${tag}: expected ${expectedStepsPerProject} steps, got ${steps.length}`);
      }
      const seenStepIds = new Set();
      for (let sIdx = 0; sIdx < steps.length; sIdx++) {
        const st = steps[sIdx];
        totalSteps++;
        const sTag = `${tag}.steps[${st?.step_id || sIdx}]`;
        if (!st || typeof st !== "object") {
          projSchemaErrors.push(`${sTag}: not an object`);
          continue;
        }
        if (st.step_id !== expectedStepIds[sIdx]) {
          projSchemaErrors.push(`${sTag}: expected step_id ${expectedStepIds[sIdx]}, got ${st.step_id}`);
        }
        if (seenStepIds.has(st.step_id)) projSchemaErrors.push(`${sTag}: duplicate step_id`);
        seenStepIds.add(st.step_id);
        if (Number(st.order_idx) !== sIdx + 1) {
          projSchemaErrors.push(`${sTag}: expected order_idx ${sIdx + 1}, got ${st.order_idx}`);
        }
        const wk = Number(st.week);
        const dueWk = Number(st.due_week);
        if (!Number.isInteger(wk) || wk < 1 || wk > 14) {
          projSchemaErrors.push(`${sTag}: invalid week ${st.week}`);
        }
        if (!Number.isInteger(dueWk) || dueWk < 1 || dueWk > 14 || (Number.isInteger(wk) && dueWk < wk)) {
          projSchemaErrors.push(`${sTag}: invalid due_week ${st.due_week} (week=${st.week})`);
        }
        if (typeof st.label !== "string" || !st.label.trim()) projSchemaErrors.push(`${sTag}: missing label`);
        if (typeof st.prompt !== "string" || !st.prompt.trim()) projSchemaErrors.push(`${sTag}: missing prompt`);
        if (typeof st.starterCode !== "string" || !st.starterCode.includes("def run_step")) {
          projSchemaErrors.push(`${sTag}: starterCode missing def run_step`);
        }
        const oKeys = Array.isArray(st.outputKeys) ? st.outputKeys : [];
        if (oKeys.length === 0) {
          projSchemaErrors.push(`${sTag}: empty outputKeys`);
        } else {
          const seenKeys = new Set();
          for (const okEntry of oKeys) {
            if (
              !okEntry ||
              typeof okEntry.key !== "string" ||
              !okEntry.key.trim() ||
              typeof okEntry.type !== "string" ||
              !okEntry.type.trim() ||
              typeof okEntry.desc !== "string" ||
              !okEntry.desc.trim()
            ) {
              projSchemaErrors.push(`${sTag}: malformed outputKey ${JSON.stringify(okEntry)}`);
            } else {
              if (seenKeys.has(okEntry.key)) projSchemaErrors.push(`${sTag}: duplicate outputKey ${okEntry.key}`);
              seenKeys.add(okEntry.key);
            }
          }
          const schemaKeys = Array.isArray(p.outputSchema?.[st.step_id]) ? p.outputSchema[st.step_id] : [];
          if (schemaKeys.length !== oKeys.length) {
            projSchemaErrors.push(`${sTag}: outputSchema mismatch (${schemaKeys.length} vs ${oKeys.length})`);
          }
        }
      }

      scanObjectForLeaks(p, tag, projLeakErrors);
    }

    const expectedNumbers = Array.from({ length: 12 }, (_, idx) => idx + 1);
    check(
      `step7-projects (${cid}): 12 projects × ${expectedStepsPerProject} steps (${expectedTotalSteps} steps), exact numbering 1..12, unique slugs, valid due_week & outputKeys, frozen ${globalName}`,
      globalFrozenOk &&
        catalogArr.length === 12 &&
        hydratedProjArr.length === 12 &&
        totalSteps === expectedTotalSteps &&
        projSlugs.size === 12 &&
        dupSlugs.length === 0 &&
        JSON.stringify(projNumbers) === JSON.stringify(expectedNumbers) &&
        projSchemaErrors.length === 0,
      projSchemaErrors.length || dupSlugs.length || !globalFrozenOk
        ? `frozen=${globalFrozenOk}, projects=${catalogArr.length}, steps=${totalSteps}, dupSlugs=[${dupSlugs.join(",")}], errs=${projSchemaErrors.slice(0, 6).join(" | ")}`
        : `12 projects, ${totalSteps} steps, 12 unique slugs, frozen ${globalName}`
    );

    check(
      `step7-projects-no-leak (${cid}): ZERO forbidden/answer/expected_output/fault_summary keys in public project catalog`,
      projLeakErrors.length === 0,
      projLeakErrors.length ? projLeakErrors.slice(0, 8).join("; ") : `0 leaks across 12 projects / ${totalSteps} steps`
    );

    if (vault.exists) {
      const sqlDefs = vault.projDefsByCourse.get(cid) || new Map();
      const missingDefs = [];
      for (const p of catalogArr) {
        if (!sqlDefs.has(p.slug) || sqlDefs.get(p.slug) !== Number(p.number)) {
          missingDefs.push(`${p.slug}(#${p.number})`);
        }
      }
      const orphanDefs = [...sqlDefs.keys()].filter((slug) => !projSlugs.has(slug));
      check(
        `step7-projects-vault (${cid}): 12/12 project_definitions in platform-migration.sql match catalog slugs & numbers`,
        sqlDefs.size === 12 && missingDefs.length === 0 && orphanDefs.length === 0,
        missingDefs.length || orphanDefs.length || sqlDefs.size !== 12
          ? `sqlDefs=${sqlDefs.size}, missing=[${missingDefs.join(",")}], orphan=[${orphanDefs.join(",")}]`
          : "12/12 exact project_definitions parity"
      );
    }
  }

  // Step 3 4-Part Weekly Content Rule (CORE / PRACTICE / CHALLENGE / CHECKPOINT + randomised checkpoint variants)
  const fourPartReport = validatePackFourPartRule(pack);

  if (cid === "cp1") {
    // CP1 copy pack exception: report 4-part / tagging / variant gaps as non-blocking WARNINGS only
    if (fourPartReport.itemTagViolations.length) {
      warn(
        `4-part-rule (${cid}): warning-only for CP1 copy pack (legacy item part/skills tags)`,
        `${fourPartReport.itemTagViolations.length} items without canonical CORE/PRACTICE/CHALLENGE/CHECKPOINT tags`
      );
    }
    if (fourPartReport.missingPartsViolations.length) {
      warn(
        `4-part-rule (${cid}): warning-only for CP1 copy pack (missing explicit 4-part tags)`,
        `${fourPartReport.missingPartsViolations.length}/${fourPartReport.builtWeeks.length} built weeks`
      );
    }
    if (fourPartReport.insufficientCoreViolations.length) {
      warn(
        `4-part-rule (${cid}): warning-only for CP1 copy pack (explicit CORE count/minutes)`,
        `${fourPartReport.insufficientCoreViolations.length}/${fourPartReport.builtWeeks.length} built weeks`
      );
    }
    if (fourPartReport.checkpointVariantViolations.length) {
      warn(
        `4-part-rule (${cid}): warning-only for CP1 copy pack (explicit checkpoint variants)`,
        `${fourPartReport.checkpointVariantViolations.length}/${fourPartReport.builtWeeks.length} built weeks (uses pacing-engine fallback variants)`
      );
    }
    check(
      `4-part-rule (${cid}): CP1 copy pack exception active (4-part / variant gaps reported as warnings, not failures)`,
      true,
      `${fourPartReport.builtWeeks.length} built weeks audited (warning-only exception)`
    );
  } else {
    // Non-CP1 packs: HARD FAIL if ANY built week violates item tagging, 4 parts, sufficient CORE, or randomised checkpoint variants
    // Empty stub weeks (0 items) remain skipped/informational until populated in Steps 5–6.
    const stubInfo = `${fourPartReport.builtWeeks.length} built week(s), ${fourPartReport.stubWeeks.length} empty stub week(s) skipped`;
    check(
      `4-part-rule (${cid}): every non-CP1 item has valid week, part (CORE/PRACTICE/CHALLENGE/CHECKPOINT) & non-empty skills`,
      fourPartReport.itemTagViolations.length === 0,
      fourPartReport.itemTagViolations.length
        ? fourPartReport.itemTagViolations.slice(0, 6).join(" | ")
        : stubInfo
    );
    check(
      `4-part-rule (${cid}): every built week has all 4 parts (CORE, PRACTICE, CHALLENGE, CHECKPOINT)`,
      fourPartReport.missingPartsViolations.length === 0,
      fourPartReport.missingPartsViolations.length
        ? fourPartReport.missingPartsViolations.slice(0, 6).join(" | ")
        : stubInfo
    );
    check(
      `4-part-rule (${cid}): every built week has sufficient CORE (>= ${MIN_CORE_ITEMS} items or >= ${MIN_CORE_MINUTES} min)`,
      fourPartReport.insufficientCoreViolations.length === 0,
      fourPartReport.insufficientCoreViolations.length
        ? fourPartReport.insufficientCoreViolations.slice(0, 6).join(" | ")
        : stubInfo
    );
    check(
      `4-part-rule (${cid}): every built week's CHECKPOINT provides randomised variants (>= 2 variants / randomized pool)`,
      fourPartReport.checkpointVariantViolations.length === 0,
      fourPartReport.checkpointVariantViolations.length
        ? fourPartReport.checkpointVariantViolations.slice(0, 6).join(" | ")
        : stubInfo
    );
    if (cid === "cp2") {
      check(
        `4-part-rule (${cid}): Weeks 1–14 are all built & strictly pass the 4-part weekly rule`,
        fourPartReport.ok === true &&
          JSON.stringify(fourPartReport.builtWeeks) ===
            JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]),
        `builtWeeks=[${fourPartReport.builtWeeks.join(",")}], stubWeeks=${fourPartReport.stubWeeks.length}`
      );
    } else if (cid === "dsa") {
      check(
        `4-part-rule (${cid}): Weeks 1–14 are all built & strictly pass the 4-part weekly rule`,
        fourPartReport.ok === true &&
          JSON.stringify(fourPartReport.builtWeeks) ===
            JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]),
        `builtWeeks=[${fourPartReport.builtWeeks.join(",")}], stubWeeks=${fourPartReport.stubWeeks.length}`
      );
    }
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
    } else if (cid === "cp2" && COACH) {
      const cp2Topics = pack.modes?.coach?.topics || pack.modes?.coach?.TOPICS || {};
      const cp2WeekMap = pack.modes?.coach?.weekToTopics || pack.modes?.coach?.WEEK_TO_TOPICS || {};
      const missingCoachWeeks = [];
      const brokenCoachRefs = [];
      for (const w of pack.weeks || []) {
        const mapped = cp2WeekMap[w.topicId];
        if (!Array.isArray(mapped) || mapped.length === 0 || !COACH.getTopicForWeek(w.week)) {
          missingCoachWeeks.push(`W${w.week}`);
        } else {
          for (const tk of mapped) {
            if (!cp2Topics[tk]) brokenCoachRefs.push(`W${w.week}:${tk}`);
          }
        }
      }
      check(
        "coach (cp2): all 14 weeks mapped to defined Learning Coach topics",
        missingCoachWeeks.length === 0 && brokenCoachRefs.length === 0,
        missingCoachWeeks.length || brokenCoachRefs.length
          ? `missing=[${missingCoachWeeks.join(",")}], broken=[${brokenCoachRefs.join(",")}]`
          : `14/14 weeks mapped (${Object.keys(cp2Topics).length} coach topics)`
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

  // Non-CP1 built pack private vault parity check (when platform-migration.sql is present locally)
  if (cid !== "cp1" && vault.exists && pack.items.length > 0) {
    const gradableMap = new Map();
    const needsGcIds = new Set();
    const gcKinds = new Set([
      "code",
      "bug",
      "refactor",
      "write_tests",
      "build_structure",
      "measure_ops",
      "parsons",
      "golf",
      "bugbot",
      "professor",
    ]);
    const registerGradable = (itemObj) => {
      if (!itemObj || !itemObj.id) return;
      const gkind = String(itemObj.activity_type || itemObj.type || "quiz").toLowerCase();
      gradableMap.set(itemObj.id, gkind);
      const isTraceFix =
        gkind === "trace_structure" &&
        (itemObj.grader?.rpc === "grade_code_submission" ||
          (typeof (itemObj.starter_code || itemObj.starter) === "string" &&
            (itemObj.starter_code || itemObj.starter).trim().length > 0));
      if (gcKinds.has(gkind) || isTraceFix) {
        needsGcIds.add(itemObj.id);
      }
    };
    for (const it of pack.items || []) {
      const t = String(it.activity_type || it.type || "").toLowerCase();
      if (t === "checkpoint" && Array.isArray(it.variants)) {
        for (const v of it.variants) {
          for (const sub of v.items || []) registerGradable(sub);
        }
      } else {
        registerGradable(it);
      }
    }
    for (const di of pack.diagnostic?.items || []) {
      if (di && di.id) gradableMap.set(di.id, "quiz");
    }

    const courseAk = vault.akByCourse.get(cid) || new Map();
    const courseGc = vault.gcByCourse.get(cid) || new Map();
    const missingAk = [];
    const missingGc = [];
    for (const [gid, gkind] of gradableMap.entries()) {
      if (!courseAk.has(gid)) missingAk.push(`${gid}(${gkind})`);
      if (needsGcIds.has(gid) && !courseGc.has(gid)) missingGc.push(`${gid}(${gkind})`);
    }
    const orphanAk = [...courseAk.keys()].filter((id) => !gradableMap.has(id));
    const orphanGc = [...courseGc.keys()].filter((id) => !needsGcIds.has(id));
    const expectedCounts =
      cid === "cp2" ? { ak: 275, gc: 153 } : cid === "dsa" ? { ak: 82, gc: 39 } : null;
    const countParityOk =
      !expectedCounts || (courseAk.size === expectedCounts.ak && courseGc.size === expectedCounts.gc);
    check(
      `vault (${cid}): 100% private vault parity (${courseAk.size} AK / ${courseGc.size} GC, 0 missing/orphan)`,
      missingAk.length === 0 &&
        orphanAk.length === 0 &&
        missingGc.length === 0 &&
        orphanGc.length === 0 &&
        courseAk.size === gradableMap.size &&
        courseGc.size === needsGcIds.size &&
        countParityOk,
      missingAk.length || orphanAk.length || missingGc.length || orphanGc.length || !countParityOk
        ? `missingAk=${missingAk.slice(0, 4).join(",")}, orphanAk=${orphanAk.slice(0, 4).join(",")}, missingGc=${missingGc.slice(0, 4).join(",")}, orphanGc=${orphanGc.slice(0, 4).join(",")}, counts=${courseAk.size}/${courseGc.size}`
        : `ak=${courseAk.size}/${gradableMap.size}, gc=${courseGc.size}/${needsGcIds.size}`
    );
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
// 5b. Built-In Synthetic Self-Test for Step 3 4-Part Content Rule Validator
// ---------------------------------------------------------------------------
{
  const makeStubWeeks = () =>
    Array.from({ length: 14 }, (_, i) => ({
      week: i + 1,
      topicId: `synth_w${String(i + 1).padStart(2, "0")}`,
      title: `Week ${i + 1}`,
      prereqs: [],
      skills: ["sk_core"],
    }));

  // (a) Broken non-CP1 built week: missing CHALLENGE, missing CHECKPOINT/variants, only 2 CORE items, 1 item missing skills
  const brokenPackMissingParts = {
    course_id: "synth-broken",
    weeks: makeStubWeeks(),
    items: [
      { id: "synth-c1", week: 1, part: "CORE", skills: ["sk_core"], estimated_minutes: 20 },
      { id: "synth-c2", week: 1, part: "CORE", skills: [], estimated_minutes: 15 },
      { id: "synth-p1", week: 1, part: "PRACTICE", skills: ["sk_core"] },
    ],
  };
  const brokenResA = validatePackFourPartRule(brokenPackMissingParts);
  check(
    "4-part-selftest (a): broken non-CP1 built week missing CHALLENGE/variants/CORE/skills FAILS validation",
    brokenResA.ok === false &&
      brokenResA.itemTagViolations.length === 1 &&
      brokenResA.missingPartsViolations.some((s) => s.includes("CHALLENGE") && s.includes("CHECKPOINT")) &&
      brokenResA.insufficientCoreViolations.length === 1 &&
      brokenResA.checkpointVariantViolations.length === 1,
    `ok=${brokenResA.ok}, tags=${brokenResA.itemTagViolations.length}, parts=${brokenResA.missingPartsViolations.join(",")}, core=${brokenResA.insufficientCoreViolations.join(",")}, variants=${brokenResA.checkpointVariantViolations.join(",")}`
  );

  // (b) Broken non-CP1 built week: has all 4 parts & >= 3 CORE, but CHECKPOINT has only 1 static variant (no randomization)
  const brokenPackStaticCheckpoint = {
    course_id: "synth-static-chk",
    weeks: makeStubWeeks(),
    items: [
      { id: "synth-s-c1", week: 1, part: "CORE", skills: ["sk_core"] },
      { id: "synth-s-c2", week: 1, part: "CORE", skills: ["sk_core"] },
      { id: "synth-s-c3", week: 1, part: "CORE", skills: ["sk_core"] },
      { id: "synth-s-p1", week: 1, part: "PRACTICE", skills: ["sk_core"] },
      { id: "synth-s-ch1", week: 1, part: "CHALLENGE", skills: ["sk_core"] },
      { id: "synth-s-cp1", week: 1, part: "CHECKPOINT", skills: ["sk_core"], variant_count: 1 },
    ],
  };
  const brokenResB = validatePackFourPartRule(brokenPackStaticCheckpoint);
  check(
    "4-part-selftest (b): non-CP1 built week with single non-randomised CHECKPOINT FAILS variant rule",
    brokenResB.ok === false &&
      brokenResB.missingPartsViolations.length === 0 &&
      brokenResB.insufficientCoreViolations.length === 0 &&
      brokenResB.checkpointVariantViolations.length === 1,
    `ok=${brokenResB.ok}, variants=${brokenResB.checkpointVariantViolations.join(",")}`
  );

  // (c) Complete 4-part non-CP1 built weeks (W1: >= 3 CORE + variant_index 0/1; W2: >= 60 CORE min + week.checkpoint.variants >= 2; W3..14 empty stubs)
  const validWeeks = makeStubWeeks();
  validWeeks[1].checkpoint = {
    variants: [
      [{ id: "synth-v2-a", skills: ["sk_core"] }],
      [{ id: "synth-v2-b", skills: ["sk_core"] }],
    ],
  };
  const validPack = {
    course_id: "synth-valid",
    weeks: validWeeks,
    items: [
      { id: "synth-ok-c1", week: 1, part: "CORE", skills: ["sk_core"], estimated_minutes: 25 },
      { id: "synth-ok-c2", week: 1, part: "CORE", skills: ["sk_core"], estimated_minutes: 25 },
      { id: "synth-ok-c3", week: 1, part: "CORE", skills: ["sk_core"], estimated_minutes: 20 },
      { id: "synth-ok-p1", week: 1, part: "PRACTICE", skills: ["sk_core"] },
      { id: "synth-ok-ch1", week: 1, part: "CHALLENGE", skills: ["sk_core"] },
      { id: "synth-ok-cp0", week: 1, part: "CHECKPOINT", skills: ["sk_core"], variant_index: 0 },
      { id: "synth-ok-cp1", week: 1, part: "CHECKPOINT", skills: ["sk_core"], variant_index: 1 },
      { id: "synth-ok-w2-c1", week: 2, part: "CORE", skills: ["sk_core"], estimated_minutes: 35 },
      { id: "synth-ok-w2-c2", week: 2, part: "CORE", skills: ["sk_core"], estimated_minutes: 30 },
      { id: "synth-ok-w2-p1", week: 2, part: "PRACTICE", skills: ["sk_core"] },
      { id: "synth-ok-w2-ch1", week: 2, part: "CHALLENGE", skills: ["sk_core"] },
    ],
  };
  const validRes = validatePackFourPartRule(validPack);
  check(
    "4-part-selftest (c): complete 4-part non-CP1 built weeks (with randomised variants & empty stub weeks) PASS validation",
    validRes.ok === true && validRes.builtWeeks.length === 2 && validRes.stubWeeks.length === 12,
    `ok=${validRes.ok}, built=${validRes.builtWeeks.length}, stubs=${validRes.stubWeeks.length}`
  );
}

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
