# DSA XP, Completion Idempotency, Multi-Tab Safety & Leaderboard Compatibility Audit

**Branch audited:** `spring/dsa-course-overhaul` vs production `main`  
**Live DB audited:** `pyquest-platform` (Postgres 17.12, `eu-central-1`, `ACTIVE_HEALTHY`; **0** live student rows across all 18 student tables, **82** old DSA `teacher_answer_keys`, **39** old DSA `grader_cases`)  
**Audit mode:** Strictly read-only code inspection + isolated Node VM verification against the **real** unified `pyquest/engine/` modules + full run of `tools/pyquest-tests/reward-league-hardening.test.mjs` (`49/49 PASS` on legacy `fall/cp1/pyquest/`).  
**Security note:** Zero secrets, credentials, or private answer keys appear in this document.

---

## 1. Executive Verdict & Prioritized Risk Register

**RELEASE VERDICT: `IN-REPO CODE BLOCKERS CLOSED (Pre-Production Fixes Verified)`** — **`XP-B1` (RELEASE BLOCKER), `XP-H1` (HIGH), and `XP-H2` (HIGH) are now CLOSED and verified in `pyquest/engine/pyquest-core.js` and `pyquest/engine/deck-mastery.js`** (with 0% CP1/CP2 regression). Only the external out-of-repo private answer-vault deployment (`XP-B2`, `pyquest/.private/platform-migration.sql`) remains as a launch-time DB step before live student grading.

| ID | Severity | Location | Finding | Live Impact |
|---|---|---|---|---|
| **XP-B1** | **RELEASE BLOCKER** | `pyquest/engine/pyquest-core.js:2155–2161, 2432, 2699` | **`ALLOWED_FAMILIES` omits `"build_structure"`, `"trace_structure"`, and `"measure_ops"`** (plus CP2 `"write_tests"`, `"refactor"`, and `"checkpoint"`, `"diagnostic"`, `"project"`). Every DSA `BuildStructureTask`, `TraceStructureTask` (both quiz and fix modes), and `MeasureOpsTask` passes those exact families into `PQ.State.claimReward()`, which immediately rejects them with `{ ok: false, awarded: false, awarded_xp: 0, error: "Invalid reward claim parameters." }` **before calling Supabase OR recording a guest claim**. Because `rewardCode()` (`pyquest-core.js:9261`) and `TraceStructureTask` (`dsa-labs.js:1715`) gate `St.complete(m.id)` on `claim.ok`, **75 of 121 non-checkpoint DSA missions (62.0%) award 0 XP, NEVER mark completed (`S.done` stays empty), NEVER record mastery evidence, and make 4 of 5 DSA badges permanently unobtainable**! Also `normalizeClaimRecord()` (`pyquest-core.js:2432`) drops any server-loaded claims for these families. | **Catastrophic on live DSA launch** (pre-existing on `main`, exposed at full 14-week scale on this branch; also blocks 9 of 41 CP2 items: 5 `refactor` + 4 `write_tests`). |
| **XP-B2** | **RELEASE BLOCKER** | Out-of-repo `pyquest/.private/platform-migration.sql` vs live `pyquest-platform` | Live production Supabase still has **82** old W1–W4 `teacher_answer_keys` and **39** old W1–W4 `grader_cases` (`0` W5–W14 rows). `HEAD` requires **255** DSA `teacher_answer_keys` and **131** DSA `grader_cases` (173 net-new keys + 21 API/option updates on unchanged W1–W4 IDs + 11 replaced W1/W2/W4 checkpoint sub-IDs + deletion of 6 retired/renamed keys). Without rebuilding & running `platform-migration.sql`, `claim_activity_reward`'s server `public.attempts` proof gate (`supabase-schema.sql:7785–7806`) can never be satisfied on W5–W14 or API-changed W1–W4 items. | **All W5–W14 and 21+ W1–W4 missions fail grading until vault is updated.** |
| **XP-H1** | **HIGH** *(introduced by branch)* | `pyquest/engine/deck-mastery.js:2054–2064` | **Branch `resolveItemFormat` edit regression in client/guest `codeOrBugTotal`:** Before our branch, `resolveItemFormat` fell through to `"code"` for `build_structure`, so `rec.format === "code"` satisfied the Tier 2 (`Wanderer`) gate (`codeOrBugTotal >= 1`). On `HEAD`, `resolveItemFormat` returns `"build_structure"`, which is **missing** from the `codeOrBugTotal` check (`deck-mastery.js:2054–2064`). Verified numerically: a student solving W2–W4 `build_structure` + 1 quiz gets `T2 Wanderer` on SQL and `main`, but drops to **`T1 Rookie`** in `HEAD` client/guest `deck-mastery.js`. *(Signed-in students are protected by SQL `supabase-schema.sql:3887`, which includes `'build_structure'`.)* | Client/guest Explorer Rank regression for `build_structure`-focused DSA students; 0 impact on CP1/CP2. |
| **XP-H2** | **HIGH** *(pre-existing)* | `pyquest/engine/deck-mastery.js:1393–1401, 1747–1784` | **Client/Guest vs Server XP Schedule & Diversity Bucket Divergence:** (a) `REWARD_XP_SCHEDULE` has keys `trace` and `measure` — **NOT** `trace_structure` or `measure_ops` — so `resolveRewardXp("trace_structure", ...)` and `resolveRewardXp("measure_ops", ...)` return **`0` XP** in Guest mode! Also `build_structure` pays `[40,70,100,140]` in JS vs `[50,75,105,140]` in SQL; `first_no_hint` pays `10` in JS vs `15` in SQL. (b) `familyToLeagueBucket()` collapses `build_structure`, `trace_structure`, `measure_ops`, `checkpoint`, and `project` ALL into `"code"` (max **2** buckets in Guest mode -> permanently stuck at Tier 2 `Wanderer`), whereas SQL maps them across **5** buckets (`code`, `decompose`, `parsons`, `quiz`, `integration`). | Guest/local preview awards 0 XP on trace/measure and caps Explorer Rank at Tier 2; signed-in students receive server-authoritative SQL truth. |
| **XP-M1** | **MEDIUM** *(pre-existing SQL)* | `pyquest/supabase-schema.sql:3828–4022` | **Server-Side Explorer Rank Ceiling for DSA (Capped at Tier 3 `Explorer` even at 100% Completion / Score 873):** In `private.compute_student_course_metrics`: (1) **Tier 4 (`Investigator`)** hard-requires `v_bug_solved >= 3 AND v_bug_weeks >= 2`, which is **impossible in DSA** (0 `bug` items by strict isolation design); (2) **Tier 5 (`Pathfinder`)** requires `v_diversity_buckets >= 5`, but neither `submit_checkpoint_attempt`, `submit_project_step`, nor `algo-arena.js` inserts into `reward_claims`, so 100%-complete DSA students have only **4** buckets (`code`, `decompose`, `parsons`, `quiz`), fail Tier 5 (`4 < 5`), fail Tier 4 (`0 bugs`), and stay capped at **Tier 3 `Explorer`** despite `league_score = 873/1000` and `14/14` Mastered topics; (3) **Tier 6 (`Code Adventurer`)** requires `boss/escape/mock_final` + `6` buckets (0 in DSA); (4) **Tier 7 (`Master Explorer`)** requires `project_stages >= 6` (DSA has 5 steps) + `7` buckets. | **Does NOT break leaderboard ranking order or anti-farming** (`873 > 453 > 213 > 45`), but Explorer Rank badge titles plateau at Tier 3 (`Explorer`) for DSA students. |
| **XP-M2** | **MEDIUM** *(mitigated today by 0 live rows)* | `pyquest/supabase-schema.sql:3214–3265` & `pyquest/packs/dsa/manifest.js:815` | **Case 4 Double-XP & Lost-Completion Hazard if `>0` Live Rows Exist:** Neither `private.canonicalize_activity_id` nor `manifest.js` `modes.quizAliases` aliases `dsa-w01-classes-1 -> dsa-w02-classes-1` or `dsa-w01-build-fault-registry -> dsa-w02-classes-2`. If any student completed W1 on `main` before deploying `HEAD`, they would see `dsa-w02-classes-1` as Incomplete, fail the `classes-ready` badge, and be able to claim `first_solve` + `first_no_hint` XP a **second time**. | **Zero impact today** because live Supabase has **0** student rows; MUST add Option B + Option C migration if any student enrolls before cutover. |
| **XP-M3** | **MEDIUM** *(pre-existing SQL hardening)* | `pyquest/supabase-schema.sql:7541, 7785–7806` | **`public.attempts` Proof-Gate Gap for `'trace'` and `'measure'`:** Verified that `pyquest-core.js` and `dsa-labs.js` pass `'build_structure'`, `'trace_structure'`, and `'measure_ops'` — ALL THREE of which **ARE** enforced by the `public.attempts (solved_at IS NOT NULL)` proof gate (`supabase-schema.sql:7788`). **Do NOT downgrade them to `'trace'`/`'measure'`**! However, legacy `'trace'` and `'measure'` remain in `claim_activity_reward`'s allowed family list (`line 7541`) and pay XP (`lines 3556–3557`) WITHOUT being listed in the `public.attempts` proof gate (`lines 7785–7789`), allowing a direct RPC call with arbitrary `activity_id` under `'trace'`/`'measure'` to bypass verification. | Hardening gap in direct SQL RPC; not triggered by UI, recommend adding `'trace'` and `'measure'` to `lines 7785–7789`. |
| **XP-L1** | **LOW** | `pyquest/supabase-schema.sql:16039–16094` & `pyquest/engine/` | **(a)** `submit_project_step` locks `project_step_submissions FOR UPDATE`, which locks 0 rows on the very first concurrent multi-tab submit (a racing fail could overwrite a racing pass on insert #1; no XP impact because project steps do not emit `reward_claims`). **(b)** Client has no `window.addEventListener("storage")` / `BroadcastChannel` sync between tabs (signed-in students are fully protected by `save_player_progress` `state_version` optimistic locking + `pg_advisory_xact_lock`; Guest localStorage concurrent writes on *different* claims in the same millisecond could last-write-win, never double-XP on the same claim). | Negligible in production; clean DB locks prevent any XP duplication. |

---

## 2. Module-by-Module Code Audit

### 2.1 `pyquest/engine/pyquest-core.js`
- **`ALLOWED_FAMILIES` (`lines 2155–2161`) — BLOCKER `XP-B1`:**
  ```js
  const ALLOWED_FAMILIES = new Set([
    "code", "quiz", "bug", "codebots", "decompose", "parsons", "explain",
    "arena_duel", "bugbot", "professor", "golf", "escape",
    "output_race", "detective", "daily_bite", "drill",
    "boss_defeat", "boss_raid", "mock_final", "sensor_project", "class_battle",
    "algo_arena", "trace", "measure"
  ]);
  ```
  Checked in BOTH `normalizeClaimRecord()` (`line 2432`) and `claimReward()` (`line 2699`). Missing `"build_structure"`, `"trace_structure"`, `"measure_ops"`, `"write_tests"`, `"refactor"`, `"checkpoint"`, `"diagnostic"`, `"project"`.
- **`rewardCode()` (`lines 9215–9294`):** Correctly resolves `family = PQ.resolveActivityFamily(m, fallbackFam)` where `fallbackFam` is `"build_structure"`, `"trace_structure"`, `"measure_ops"`, `"write_tests"`, `"refactor"`, or `"code"`. Properly checks `first = !s.done[m.id] && !St.isClaimed(m.id, "first_solve", 1, family)`, guards `s.counters.noHintRun++` and `s.counters.mystery += mystery` on `if (first)` only, and calls `St.claimReward` for `first_solve` + optional `first_no_hint` (only if `claim1.ok && hints === 0 && !St.isClaimed(..., "first_no_hint")`).
- **`PQ.playQuiz()` (`lines 9296–9380`):** Uses `activityFamily: "quiz"` (present in `ALLOWED_FAMILIES`), passes `canonicalId`, checks `isClaimed`, calls `St.complete(canonicalId)` only on `claim.ok`. Works cleanly for all 20 DSA `concept`/`predict` quiz items.
- **`addXp()` (`lines 2891–2896`):** Hard-locked console tamper barrier — always logs warning and returns `0`.
- **In-tab deduplication (`lines 2720–2722, 2882–2887`):** `inFlightClaims` `Map` keyed by `activityId|rewardType|rewardVersion` deduplicates rapid double-clicks / concurrent calls within a single tab.
- **Checkpoints (`lines 8991–9136`):** Submits strictly to `PQCloud.submitCheckpointAttempt(attempt_id, submissions)`. Does **NOT** call `St.claimReward()` (0 XP awarded for checkpoints; grades stored strictly in `checkpoint_attempts` / `checkpoints` / `grades`).

### 2.2 `pyquest/engine/dsa-labs.js`
- **`BuildStructureTask` (`lines 1264–1578`):** Calls `St.beginAttempt(canonicalItemId, "build_structure")` on mount (`line 1280`), disables `runBtn`/`watchBtn` while `busy === true` (`lines 1350–1357`), runs `PQCloud.getActivityTestHarness` + `Py.runHarness` + `PQCloud.gradeCodeSubmission`, and invokes `opt.onSubmit` -> `rewardCode()` (`pyquest-core.js:9431, 9672`). Hits `XP-B1` inside `claimReward()`.
- **`TraceStructureTask` (`lines 1584–1863`):** Calls `St.beginAttempt(canonicalItemId, "trace_structure")` on mount (`line 1602`).
  - **Quiz trace mode (`lines 1678–1730`):** Calls `PQ.Quiz({ mode: "trace_structure" })` -> `grade_quiz_answer`, then calls `St.claimReward({ activityId: canonicalItemId, activityFamily: "trace_structure", ... })` (`line 1704`) and `if (claim && claim.ok) St.complete(...)` (`line 1715`). Hits `XP-B1`!
  - **Code-fix trace mode (`lines 1731–1832`):** Runs `getActivityTestHarness` + `runHarness` + `gradeCodeSubmission`, then invokes `opt.onSubmit` -> `rewardCode()` with `family = "trace_structure"`. Hits `XP-B1`!
- **`MeasureOpsTask` (`lines 1869–2186`):** Calls `St.beginAttempt(canonicalItemId, "measure_ops")` on mount (`line 1890`), disables `submitBtn` while `busy`, runs fresh `Py.measureOps` + behavioral `Py.runHarness`, submits combined payload to `PQCloud.gradeCodeSubmission`, and invokes `opt.onSubmit` -> `rewardCode()` with `family = "measure_ops"`. Hits `XP-B1`!
- **`renderAlgoArena` / `renderGraphQuest`:** Pure interactive visual workbenches; zero `claimReward` / `complete` calls; zero XP farming surface.

### 2.3 `pyquest/engine/deck-mastery.js` (Branch Diff Analysis)
Our branch modified 6 targeted hunks in `pyquest/engine/deck-mastery.js`:
1. `line 41`: Added `"build_structure"` to `SUBSTANTIVE_FORMATS` (`["code", "build_structure", "bug", "decompose", "measure", "algo_arena"]`). **SAFE & BENEFICIAL.**
2. `lines 292–294`: Updated `resolveItemFormat(item)` so `build_structure -> "build_structure"`, `trace_structure -> "trace"`, and `measure_ops -> "measure"`. **FIXED 0 -> 14 Mastered DSA topics**, zero impact on CP1/CP2, **but exposed `XP-H1`** (`codeOrBugTotal` missing `"build_structure"` at `line 2054`).
3. `line 1395`: Added `build_structure: { first_solve: [40, 70, 100, 140] }` to `REWARD_XP_SCHEDULE`. **Incomplete parity (`XP-H2`)**: differs from SQL `[50, 75, 105, 140]`, and `"trace_structure"` / `"measure_ops"` keys are still missing (return `0` XP in Guest mode).
4. `line 2522` & `line 2683`: Added `"build_structure"` to `playableFormats` and `fmtOrder` in `pickPracticeSet()`. **SAFE & BENEFICIAL.**
5. `line 2728`: Added `fmt === "build_structure"` to `evaluateMeaningfulBadges()` (`codeSolvedIds` / `codeWeeks`). **SAFE & BENEFICIAL.**

### 2.4 `pyquest/engine/cloud-sync.js`
- **`normalizeClaimIntent()` (`lines 720–751`):** Does **NOT** hardcode an outdated family allowlist — cleanly passes `"build_structure"`, `"trace_structure"`, `"measure_ops"` through to `client.rpc("claim_activity_reward", ...)` and strips forbidden client-supplied XP/timing keys (`lines 695–712`).
- **In-flight deduplication (`lines 3151–3154, 3257–3260`):** `inFlightAttempts` and `inFlightClaims` deduplicate concurrent calls per tab keyed by `courseId|activityId|rewardType|rewardVersion`.
- **Offline queue (`lines 3263–3380`):** Queues network failures into `pendingClaims` (stripping XP), deduplicated by `claimKeyOf`, and removes permanent rejection codes (`ATTEMPT_EXPIRED`, `ATTEMPT_ALREADY_FINALIZED`, `INVALID_ATTEMPT`, `RATE_LIMITED`) from the queue so they never spin-retry.
- **Guest -> Google merge (`lines 3395–3450`):** Calls `sync_guest_reward_claims` with `stripXp: true`; server recomputes authoritative XP and skips duplicates via `ON CONFLICT DO NOTHING`.

### 2.5 `pyquest/engine/pacing-engine.js` & `pyquest/engine/project-lab.js`
- **`pacing-engine.js`:** Pure helper/renderer for pacing schedules, checkpoint item normalization, and diagnostic views. Zero `claimReward` or `addXp` calls.
- **`project-lab.js`:** Submits weekly steps via `PQCloud.submitProjectStep(class_id, step_id, output, ops)` (`line 1390`) and live data drops via `PQCloud.submitProjectDataDrop(drop_id, output, ops)` (`line 921`), disabling buttons while submitting (`lines 1385–1387`). Zero `claimReward` calls; all project scoring is strictly server-computed in `public.project_step_submissions` / `public.grades`.

### 2.6 `pyquest/supabase-schema.sql`, `tools/platform-tests/db-sql/` & `tools/pyquest-tests/reward-league-hardening.test.mjs`
- **`pyquest/supabase-schema.sql` (verified identical to live `pyquest-platform`):**
  - `public.reward_claims` (`line 888`): Hard `UNIQUE (student_id, course_id, activity_id, reward_type, reward_version)` constraint; RLS enabled; `REVOKE ALL` from `anon`/`authenticated`, `GRANT SELECT` only to `authenticated` (all writes exclusively through `SECURITY DEFINER` RPCs!).
  - `public.claim_activity_reward` (`lines 7443–7920`): Acquires `pg_advisory_xact_lock(hashtextextended('pq_stu_course:' || student_id || ':' || course_id, 0))` (`line 7614`), locks `challenge_attempts ... FOR UPDATE` (`line 7759`), verifies `public.attempts (solved_at IS NOT NULL)` (`lines 7785–7806`), computes XP strictly server-side (`private.compute_reward_xp`), inserts with `ON CONFLICT (...) DO NOTHING` (`line 7870`), checks `GET DIAGNOSTICS v_rows = ROW_COUNT`, and refreshes `league_evidence` + `player_progress` ONLY when `v_rows > 0`!
  - `public.save_player_progress` (`lines 7042–7237`): Acquires `pg_advisory_xact_lock`, enforces optimistic concurrency (`state_version` -> `VERSION_CONFLICT`), strips ALL client-supplied `xp`, `level`, `creditedIds`, `leagueScore`, `explorerRank`, `explorerTier`, `leagueBreakdown`, and injects server truth.
  - `public.start_checkpoint_attempt` + `submit_checkpoint_attempt` (`lines 11358–11906`): Acquires per-`(student, class, week)` advisory lock, resumes active `in_progress` attempts across refreshes/tabs (anti-variant-shopping), locks `checkpoint_attempts FOR UPDATE` on submit, and rejects duplicate submits with `ATTEMPT_ALREADY_SUBMITTED`.
- **`tools/pyquest-tests/reward-league-hardening.test.mjs` Execution Result:**
  - Executed via `node tools/pyquest-tests/reward-league-hardening.test.mjs` -> **49/49 PASS** (all idempotency, anti-farming, UTC cap, tamper, replay, and Explorer League invariants pass).
  - **CRITICAL AUDIT OBSERVATION:** `reward-league-hardening.test.mjs:45` targets `fall/cp1/pyquest/` (the frozen legacy CP1 standalone copy), **NOT** the unified `pyquest/engine/`! That is why it did NOT catch `XP-B1` (`ALLOWED_FAMILIES`), `XP-H1` (`codeOrBugTotal`), or `XP-H2` (`REWARD_XP_SCHEDULE` / `familyToLeagueBucket`) in unified `pyquest/engine/`. Our custom read-only Node VM audit script executed directly against `pyquest/engine/` + `pyquest/packs/{cp1,cp2,dsa}` uncovered all four issues.

---

## 3. Trace & Verification of All Five Required XP Cases (Cases 1–5)

### Case 1 — First Successful Completion -> XP Awarded Once
| Activity Family | DSA Item Count | Client `pyquest-core.js` (`HEAD`) | SQL `claim_activity_reward` (Once Vault Seeded) | Verdict |
|---|---:|---|---|---|
| `code` (e.g. `dsa-w01-onboard`, `dsa-w01-prac-set-basics`) | 26 | PASS — in `ALLOWED_FAMILIES`; calls server RPC; awards `[40,70,100,140]` + optional `first_no_hint` (`+15` SQL / `+10` guest); sets `S.done[id]` | PASS — proof-gated by `attempts.solved_at`, inserts 1 `reward_claims` row | **PASS** (after vault rebuild `XP-B2`) |
| `quiz` (`concept` / `predict`, e.g. `dsa-w01-prac-growth-classes`) | 20 | PASS — in `ALLOWED_FAMILIES`; awards `+30` XP; sets `S.done[id]` | PASS — proof-gated by `attempts.solved_at`, inserts 1 `reward_claims` row | **PASS** (after vault rebuild `XP-B2`) |
| `build_structure` (e.g. `dsa-w02-classes-1`, `dsa-w02-build-dynarray`) | 29 | **FAIL (`XP-B1`)** — `ALLOWED_FAMILIES.has("build_structure") === false` -> returns `ok: false, awarded_xp: 0`, NEVER calls RPC, NEVER sets `S.done[id]`! | Ready (`[50,75,105,140]` + proof gate), never reached | **FAIL — RELEASE BLOCKER (`XP-B1`)** |
| `trace_structure` (quiz & fix modes, e.g. `dsa-w01-trace-scan`, `dsa-w03-trace-pointers`) | 21 | **FAIL (`XP-B1` + `XP-H2`)** — rejected by `ALLOWED_FAMILIES`; in Guest mode `resolveRewardXp("trace_structure")` also returns `0`! | Ready (`[35,50,65,85]` + proof gate), never reached | **FAIL — RELEASE BLOCKER (`XP-B1`)** |
| `measure_ops` (e.g. `dsa-w01-measure-list-vs-set`) | 25 | **FAIL (`XP-B1` + `XP-H2`)** — rejected by `ALLOWED_FAMILIES`; in Guest mode `resolveRewardXp("measure_ops")` also returns `0`! | Ready (`[45,70,95,130]` + proof gate), never reached | **FAIL — RELEASE BLOCKER (`XP-B1`)** |
| `checkpoint` (14) / `diagnostic` (1) / `project` (60 steps) | 14 / 1 / 60 | Graded via dedicated RPCs (`submit_checkpoint_attempt`, `submit_placement_diagnostic`, `submit_project_step`); **0 XP claimed by design** | Grades stored idempotently in `checkpoints`, `diagnostic_results`, `project_step_submissions` | **PASS** (0 XP by design; note `XP-M1` bucket effect) |

### Case 2 — Run Again (Same Session) -> No Additional Completion XP
- **Client layer (`pyquest-core.js:2710–2718`):** `isClaimed(canonicalId, "first_solve", 1, family)` returns `true` -> immediately short-circuits with `{ ok: true, awarded: false, already_claimed: true, awarded_xp: 0 }` without even making a network RPC! Same for `first_no_hint` (`pyquest-core.js:9242`). `complete()` (`line 3188`) checks `if (!prev) S.week.solved++`, so repeat runs do not inflate `S.week.solved`, `noHintRun`, or `mystery`.
- **Server layer (`supabase-schema.sql:7862–7894`):** Even if a client bypasses the frontend guard and replays `claim_activity_reward`, `INSERT ... ON CONFLICT (student_id, course_id, activity_id, reward_type, reward_version) DO NOTHING` yields `v_rows = 0 -> awarded = false, already_claimed = true, awarded_xp = 0`, logs `duplicate_rejected`, and preserves exact XP.
- **Verdict:** **PASS** (for all working families, and immediately PASS for `build_structure`/`trace_structure`/`measure_ops` once `XP-B1` is fixed).

### Case 3 — Refresh Page and Rerun -> No Duplicate XP
- **Signed-in Student:** On reload, `load_course_progress` restores `S.done` / `S.rewardClaims` and authoritative `xp` / `leagueScore` from Supabase. Even if `localStorage` is cleared or stale before reload, clicking Submit calls `claim_activity_reward` -> hits `UNIQUE (student_id, course_id, activity_id, reward_type, reward_version)` + `ON CONFLICT DO NOTHING` -> `awarded_xp = 0`, and `applyAuthoritativeMetrics` restores exact server XP.
- **Guest Student:** `localStorage` persists both `S.rewardClaims` and `PQCloud.getGuestClaims()`; `isClaimed()` checks both (`pyquest-core.js:2473–2493`), and `recomputeGuestMetrics()` deduplicates by `activity_id|reward_type|reward_version`.
- **Checkpoints:** Refreshing mid-checkpoint calls `start_checkpoint_attempt`, which resumes the exact `in_progress` `attempt_id` and `variant_index` (`supabase-schema.sql:11510–11536`). After submission, `submit_checkpoint_attempt` rejects any replay with `ATTEMPT_ALREADY_SUBMITTED`.
- **Verdict:** **PASS.**

### Case 4 — Old ID Mapped to New ID -> Existing Completion Preserved, No New XP
- **Tested Scenario:** Student previously completed `dsa-w01-classes-1` (`SensorReading`) and `dsa-w01-build-fault-registry` (`FaultRegistry`) on `main`, then loads `HEAD` where those missions are `dsa-w02-classes-1` and `dsa-w02-classes-2`.
- **What Happens TODAY Without Alias / DB Migration:**
  1. `private.canonicalize_activity_id('dsa-w01-classes-1')` (`supabase-schema.sql:3241–3261`) returns `'dsa-w01-classes-1'` (only 18 CP1 aliases exist).
  2. `manifest.js:815` has `quizAliases: {}`, so `PQ.State.canonicalActivityId('dsa-w01-classes-1')` also returns `'dsa-w01-classes-1'`.
  3. Therefore:
     - `S.done["dsa-w02-classes-1"]` is **`undefined`** -> mission appears **Incomplete**!
     - `badgePredicates()["classes-ready"]` checks `s.done["dsa-w02-classes-1"] && s.done["dsa-w02-classes-2"]` -> returns **`false`**!
     - `reward_claims` `UNIQUE` index sees `('dsa-w01-classes-1', 'first_solve', 1)` != `('dsa-w02-classes-1', 'first_solve', 1)` -> **student CAN claim `+50..+75` XP (`first_solve`) + `+15` XP (`first_no_hint`) a SECOND TIME** (once `XP-B1` is fixed)!
     - Same double-XP hazard applies to `dsa-w01-build-fault-registry` -> `dsa-w02-classes-2` (for students who finished W1 only on `main`), AND a **unique-key collision hazard** exists on naive SQL migration if a student finished BOTH `dsa-w01-build-fault-registry` AND old `dsa-w02-classes-2` (`TelemetryBuffer`).
- **Live Production Verdict:**
  - **Under verified 0 live DSA student rows:** **SAFE FOR CLEAN CUTOVER** (zero existing `dsa-w01-classes-1` or `dsa-w01-build-fault-registry` rows exist in `pyquest-platform`).
  - **If `>0` DSA student rows exist before deploy:** **FAIL / DOUBLE-XP RISK (`XP-M2`)** unless Option C (collision-safe SQL migration) + Option B (`canonicalize_activity_id` + `quizAliases`) from `DSA_ID_MIGRATION_MAP.md` Section 5B are executed atomically before cutover!

### Case 5 — Two Browser Tabs Submit Nearly Simultaneously (Multi-Tab Concurrency)
| Layer | Mechanism | Protection Level | Notes |
|---|---|---|---|
| **Same Tab (double-click)** | `busy` button lock (`dsa-labs.js:1350, 1640, 2014`) + `inFlightClaims` `Map` (`pyquest-core.js:2720`, `cloud-sync.js:3258`) | **STRONG** | Second click returns exact same Promise; 1 RPC sent. |
| **Two Browser Tabs — Signed-In XP Claim (`claim_activity_reward`)** | 1. `pg_advisory_xact_lock(hashtextextended('pq_stu_course:' \|\| student_id \|\| ':' \|\| course_id, 0))` (`supabase-schema.sql:7614`) serializes both transactions.<br>2. `SELECT ... FROM challenge_attempts FOR UPDATE` (`line 7759`) prevents nonce replay.<br>3. `UNIQUE (student_id, course_id, activity_id, reward_type, reward_version)` (`line 888`) + `INSERT ... ON CONFLICT DO NOTHING` (`line 7870`) + `ROW_COUNT` check (`line 7872`). | **AIRTIGHT (DATABASE-ENFORCED)** | Tab 1 inserts 1 row (`awarded = true, +XP`); Tab 2 waits on advisory lock, hits `ON CONFLICT DO NOTHING` (`v_rows = 0, awarded = false, awarded_xp = 0`), logs `duplicate_rejected`, and receives identical `authoritative_xp`. **Zero duplicate XP possible even under 50+ concurrent tabs or direct HTTP replay.** |
| **Two Browser Tabs — Signed-In Grading (`record_student_attempt`)** | `pg_advisory_xact_lock(student_id:course_id:item_id)` (`line 3109`) + `ON CONFLICT (student_id, course_id, item_id) DO UPDATE` preserving `coalesce(solved_at, excluded.solved_at)`. | **AIRTIGHT** | Atomic `attempt_count` increment; `first_solve` true at most once. |
| **Two Browser Tabs — Signed-In Progress Save (`save_player_progress`)** | `pg_advisory_xact_lock` (`line 7098`) + optimistic concurrency `state_version` (`VERSION_CONFLICT`, `line 7107`) + server strips all client XP/league fields (`lines 7149–7163`). | **AIRTIGHT** | Stale tab cannot overwrite server XP or silently clobber newer tab state. |
| **Two Browser Tabs — Checkpoints (`start/submit_checkpoint_attempt`)** | `start_checkpoint_attempt` advisory lock (`line 11505`) returns identical `attempt_id` to both tabs; `submit_checkpoint_attempt` locks row `FOR UPDATE` (`line 11698`) and rejects Tab 2 with `ATTEMPT_ALREADY_SUBMITTED` (`line 11738`). | **AIRTIGHT** | Single grade recorded; no duplicate attempt consumed. |
| **Two Browser Tabs — Project Step (`submit_project_step`)** | `SELECT ... FROM project_step_submissions FOR UPDATE` (`line 16039`) + `ON CONFLICT (student_id, class_id, step_id) DO UPDATE`. | **MOSTLY SAFE (minor `XP-L1` on insert #1)** | Safe on all retries after row exists; on first-ever simultaneous pass+fail from 2 tabs before row exists, `FOR UPDATE` locks 0 rows. Zero XP impact. |
| **Two Browser Tabs — Guest LocalStorage** | No `storage` event listener / `BroadcastChannel` (`XP-L1`). Each tab's `recordGuestClaim` re-reads `localStorage` and deduplicates by `claimKeyOf`, and `recomputeGuestMetrics` sums deduplicated `collectMergedClaims`. | **SAFE FOR DUPLICATE XP** | Same activity cannot double-count XP; only risk is last-write-win losing a *different* claim if two tabs click Submit in the exact same millisecond in Guest mode. |

- **Verdict for Case 5:** **PASS (AIRTIGHT at DB level for all signed-in XP & grading flows)**; minor non-XP edge notes logged under `XP-L1`.

---

## 4. Section 8 — Leaderboard, Diversity & Cross-Course Compatibility Audit

### 4.1 Impact of Our `deck-mastery.js` `resolveItemFormat` Edit
We loaded the **real** `pyquest/engine/deck-mastery.js` from BOTH `main` and `HEAD` against the real CP1, CP2, and DSA course packs in Node VM and compared every output field byte-for-byte:

1. **CP1 & CP2 Zero-Regression Proof:**
   - **CP1 (`main` vs `HEAD` `deck-mastery.js`):** `JSON.stringify(cp1Main) === JSON.stringify(cp1Head)` -> **`true`** (`leagueScore = 184/184`, `explorerRank = Wanderer/Wanderer`, all 5 pillars identical).
   - **CP2 (`main` vs `HEAD` `deck-mastery.js`):** `JSON.stringify(cp2Main) === JSON.stringify(cp2Head)` -> **`true`** (`leagueScore = 138/138`, `explorerRank = Rookie/Rookie`, all 5 pillars identical).
   - Neither `CP1` nor `CP2` has any item with `build_structure`, `trace_structure`, or `measure_ops`, so CP1 and CP2 XP, topic mastery, readiness, and leaderboard behavior are **100% UNCHANGED**.
2. **DSA Topic Mastery & Completed Weeks (`computeTopicMastery` / `computeReadiness`) — MAJOR FIX:**
   - Tested on Week 2 CORE (`dsa-w02-classes-1`, `dsa-w02-build-dynarray`, `dsa-w02-trace-dynarray`, `dsa-w02-measure-append-vs-insert0`):
     - On `main`: `formatsSolved = ['code', 'predict']` (only 2 formats; `build_structure` and `measure_ops` collapsed into `'code'`), blocking `Mastered` (`fmts >= 3`) across all 14 weeks (`0/14` Mastered in `computeLeagueMetrics`, P2 capped at `252/300`).
     - On `HEAD`: `formatsSolved = ['build_structure', 'trace', 'measure']` (3 distinct formats; `substantiveSolved = 3`; `Strong`, readiness `86`, `completedWeeksCount = 1`). Across all 14 weeks, `HEAD` raises client P2 from `252/300` (`0` Mastered) to **`300/300` (`14/14` Mastered)** — matching SQL server truth!
3. **DSA Regressions / Gaps Discovered in `deck-mastery.js` (`XP-H1` & `XP-H2`) and SQL (`XP-M1`):**
   - Look at the exact numerical comparison across 5 synthetic DSA student profiles (using all 121 real `HEAD` DSA items + faithful SQL `private.compute_student_course_metrics` vs `HEAD` `deck-mastery.js` vs `main` `deck-mastery.js`):

| DSA Student Profile | Engine | League Score (/1000) | P1 Breadth (/350) | P2 Mastery (/300) | P3 Diversity (/200) | P4 Consistency (/100) | P5 Volume (/50) | Buckets | Weeks | Strong / Mastered | Explorer Rank | Raw XP |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|---:|
| **Farmer** (500× W1 quizzes + 10k legacy XP) | **SQL (Server)** | **45** | 15 | 8 | 15 | 5 | 2 | 1 (`quiz`) | 1/14 | 0 / 0 | **T1 Rookie** | 10,060 |
| | `HEAD` JS | **45** | 15 | 8 | 15 | 5 | 2 | 1 | 1/14 | 0 / 0 | **T1 Rookie** | 10,060 |
| | `main` JS | **45** | 15 | 8 | 15 | 5 | 2 | 1 | 1/14 | 0 / 0 | **T1 Rookie** | 10,060 |
| **Build-Only W2–W4** + 1 W2 quiz (5d) | **SQL (Server)** | **213** | 75 | 44 | 45 | 31 | 18 | 2 (`code,quiz`) | 3/14 | 1 / 0 | **T2 Wanderer** | 1,120 |
| | `HEAD` JS | **213** | 75 | 44 | 45 | 31 | 18 | 2 | 3/14 | 1 / 0 | **T1 Rookie** *(BUG `XP-H1`!)* | 1,120 |
| | `main` JS | **213** | 75 | 44 | 45 | 31 | 18 | 2 | 3/14 | 1 / 0 | **T2 Wanderer** | 1,120 |
| **Diligent W1–W6** (all W1–W6 items, 8d) | **SQL (Server)** | **453** | 150 | 129 | 85 | 52 | 37 | 4 (`code,decompose,parsons,quiz`) | 6/14 | 6 / 6 | **T3 Explorer** *(blocked from T4 by `bug>=3` `XP-M1`)* | 3,330 |
| | `HEAD` JS | **423** | 150 | 129 | 55 | 52 | 37 | 2 *(BUG `XP-H2`!)* | 6/14 | 6 / 6 | **T2 Wanderer** | 3,330 |
| | `main` JS | **402** | 150 | 108 | 55 | 52 | 37 | 2 | 6/14 | 6 / 0 | **T2 Wanderer** | 3,330 |
| **Complete W1–W14** (all 121 items, 14d) | **SQL (Server)** | **873** | 350 | 300 | 85 | 88 | 50 | 4 (`code,decompose,parsons,quiz`) | 14/14 | 14 / 14 | **T3 Explorer** *(capped by `XP-M1`!)* | 7,960 |
| | `HEAD` JS | **843** | 350 | 300 | 55 | 88 | 50 | 2 *(BUG `XP-H2`!)* | 14/14 | 14 / 14 | **T2 Wanderer** | 7,960 |
| | `main` JS | **795** | 350 | 252 | 55 | 88 | 50 | 2 | 14/14 | 14 / 0 | **T2 Wanderer** | 7,960 |
| **Complete W1–W14 + 14 Checkpoints** *(if checkpoints claimed XP)* | **SQL (Server)** | **888** | 350 | 300 | 100 | 88 | 50 | 5 (`+integration`) | 14/14 | 14 / 14 | **T5 Pathfinder** *(skips T4; max reachable)* | 8,660 |
| | `HEAD` JS | **843** | 350 | 300 | 55 | 88 | 50 | 2 | 14/14 | 14 / 14 | **T2 Wanderer** | 8,660 |

### 4.2 Anti-Farming Confirmation
- **Confirmed:** A student farming 500× easy Week 1 DSA quizzes (even with `10,000` extra legacy XP) achieves only **`45/1000` (`T1 Rookie`)** on BOTH server (`supabase-schema.sql`) and client (`deck-mastery.js`), compared to **`453`** for a diligent W1–W6 learner and **`873`** for a full W1–W14 learner!
- Leaderboard sorting (`get_class_leaderboard`, `supabase-schema.sql:8247–8252`) ranks strictly by `league_score DESC, weeks_covered DESC, strong_topics DESC, xp DESC`, completely preventing raw XP farming from inflating rank.

---

## 5. Exact Minimal Pre-Push Fix Recommendations (Read-Only — Not Applied)

Because this audit is strictly read-only, no code/SQL files were modified. Before pushing and releasing to live students, apply these exact minimal fixes:

1. **FIX `XP-B1` (REQUIRED BLOCKER) — `pyquest/engine/pyquest-core.js:2155–2168`:**
   - Add `"build_structure"`, `"trace_structure"`, `"measure_ops"`, `"write_tests"`, `"refactor"`, `"checkpoint"`, `"diagnostic"`, `"project"` to `ALLOWED_FAMILIES` (matching `pyquest/supabase-schema.sql:7536–7542` 1:1).
   - Add `"checkpoint_complete"`, `"diagnostic_complete"` to `ALLOWED_REWARD_TYPES` (matching `pyquest/supabase-schema.sql:7556`).
2. **FIX `XP-B2` (REQUIRED BLOCKER) — Out-of-Repo Private Vault:**
   - Rebuild & apply `pyquest/.private/platform-migration.sql` against `pyquest-platform` so `teacher_answer_keys` has all **255** DSA rows and `grader_cases` has all **131** DSA rows (including all 21 updated W1–W4 API/option rows, all 11 replaced checkpoint sub-IDs, and removal of the 6 retired/renamed keys).
3. **FIX `XP-H1` & `XP-H2` (STRONGLY RECOMMENDED — 10 lines in `pyquest/engine/deck-mastery.js`):**
   - `line 2054` (`codeOrBugTotal`): add `rec.family === "build_structure" || rec.family === "measure_ops" || rec.family === "write_tests" || rec.family === "refactor" || rec.format === "build_structure"` to close the Tier 2 client regression.
   - `lines 1393–1401` (`REWARD_XP_SCHEDULE`): align `build_structure: [50, 75, 105, 140]` and add `trace_structure: [35, 50, 65, 85]`, `measure_ops: [45, 70, 95, 130]`, `write_tests: [45, 70, 95, 130]`, `refactor: [50, 75, 105, 140]` so Guest preview matches SQL 1:1.
   - `lines 1747–1784` (`familyToLeagueBucket`): mirror SQL `supabase-schema.sql:3828–3838` (`build_structure`/`refactor` -> `"code"`; `write_tests` -> `"bug"`; `trace_structure` -> `"decompose"`; `measure`/`measure_ops` -> `"parsons"`; `project`/`checkpoint` -> `"integration"`; `diagnostic` -> `"quiz"`).
4. **FOLLOW-UP SQL HARDENING (`XP-M1`, `XP-M3`, non-urgent but recommended before Week 6):**
   - In `pyquest/supabase-schema.sql:7785–7789`, add `'trace'`, `'measure'` to the `public.attempts` proof-gate list (`XP-M3`).
   - In `pyquest/supabase-schema.sql:3966–4004`, adapt DSA/CP2 Explorer Rank Tier 4–7 gates when a course has zero `bug`/boss/escape/mock-final activities (matching `deck-mastery.js:1511–1526`'s `hasBugs` / `capstone` logic!) so diligent DSA students can progress cleanly through Tiers 4–7 (`XP-M1`).
5. **ADD REGRESSION TEST:** Add a unified-platform test exercising `PQ.State.claimReward()` directly on `build_structure`, `trace_structure`, `measure_ops` (DSA) and `refactor`, `write_tests` (CP2) for Cases 1–5 so `XP-B1` can never regress silently again.

---

## Pre-Production Fixes Verified

- **`XP-B1` (CLOSED):** Updated `ALLOWED_FAMILIES` (`pyquest/engine/pyquest-core.js`) to match SQL `public.claim_activity_reward` 1-to-1 by adding `"build_structure"`, `"trace_structure"`, `"measure_ops"`, `"write_tests"`, `"refactor"`, `"checkpoint"`, `"diagnostic"`, and `"project"`, added `"checkpoint_complete"` and `"diagnostic_complete"` to `ALLOWED_REWARD_TYPES`, and aligned the `computeScheduledXp` fallback schedule. Verified via Node VM test that `PQ.State.claimReward()` accepts all 8 families, awards XP once, sets `S.done`, and deduplicates repeat claims.
- **`XP-H1` & `XP-H2` (CLOSED):** Updated `pyquest/engine/deck-mastery.js`:
  - `REWARD_XP_SCHEDULE`: aligned `build_structure` (`[50, 75, 105, 140]`), added `trace_structure` (`[35, 50, 65, 85]`), `measure_ops` (`[45, 70, 95, 130]`), `write_tests` (`[45, 70, 95, 130]`), `refactor` (`[50, 75, 105, 140]`), `project`, `checkpoint`, and `diagnostic` matching SQL `private.compute_reward_xp` 1-to-1.
  - `familyToLeagueBucket()`: matched SQL `private.compute_student_course_metrics` 8-bucket mapping (`build_structure`/`refactor` -> `'code'`, `write_tests` -> `'bug'`, `trace_structure` -> `'decompose'`, `measure`/`measure_ops` -> `'parsons'`, `algo_arena` -> `'codebots'`, `checkpoint`/`project` -> `'integration'`, `trace`/`diagnostic` -> `'quiz'`).
  - `computeLeagueMetrics()`: included `build_structure`, `write_tests`, `refactor`, and `project` in `codeOrBugTotal` and `measure_ops`/`build_structure`/`write_tests`/`refactor`/`project` in `isSubstantive`.
  - Verified in Node VM: 0% CP1/CP2 regression on `computeLeagueMetrics` and DSA guest/signed-in students earn accurate XP and progress cleanly through `Wanderer` / `Explorer`.
- **Cross-Audit Blockers (`DIFF-B1`, `CONTENT-B1`, `CONTENT-B2`):** Also **CLOSED** and verified. Only external out-of-repo private vault seeding (`XP-B2`) remains at live deployment time.

---

## Local PostgreSQL 16 Empirical Proof (Cases 1–5, `XP-M2` & `XP-M3` Closed)

Executed end-to-end against a clean local PostgreSQL `16.16` sandbox loaded with `tools/platform-tests/db-sql/supabase-stub.sql`, `pyquest/supabase-schema.sql`, and compiled out-of-repo migrations `01`–`06` (`255` DSA `teacher_answer_keys`, `131` DSA `grader_cases`, `0` CP1/CP2 mutations, x2 idempotency pass):

- **`XP-M2` (CLOSED by Migration `01`):** `private.canonicalize_activity_id(text)` preserves all `18` CP1 aliases and adds `'dsa-w01-classes-1' -> 'dsa-w02-classes-1'` and `'dsa-w01-build-fault-registry' -> 'dsa-w02-classes-2'`, paired with an idempotent collision-safe canonicalization `UPDATE` on pre-existing `public.reward_claims` and `public.attempts` rows (`0` deletes, `0` XP lost).
- **`XP-M3` (CLOSED by Migration `01`):** `public.claim_activity_reward(...)` now enforces the `public.attempts (solved_at IS NOT NULL)` server-graded proof gate for `'trace'` and `'measure'` alongside `'build_structure'`, `'trace_structure'`, `'measure_ops'`, `'code'`, and `'quiz'`. Verified empirically on PG16: direct unverified claims with `'trace'` and `'measure'` both return `{ ok: false, code: 'NOT_VERIFIED' }`.
- **Empirical PG16 Verification of XP Cases 1–5:**
  1. **Case 1 (W5 `dsa-w05-prac-factorial`, Student B):** `get_activity_test_harness` -> `grade_code_submission` (`4/4 PASS`) -> `claim_activity_reward` -> **`awarded = true, awarded_xp = 40, total_xp = 40`**.
  2. **Case 2 (Same-session rerun, Student B):** **`awarded = false, already_claimed = true, awarded_xp = 0, total_xp = 40`**.
  3. **Case 3 (Fresh-session / page-reload rerun, Student B):** New database connection -> **`awarded = false, already_claimed = true, awarded_xp = 0, total_xp = 40`**.
  4. **Case 4 (Legacy alias `dsa-w01-classes-1` -> `dsa-w02-classes-1`, Student A):** Student A seeded pre-migration with `'dsa-w01-onboard'` (`40` XP) + legacy `'dsa-w01-classes-1'` (`50` XP) = `90` XP. Post-migration, solving `'dsa-w02-classes-1'` (`5/5 PASS`) and calling `claim_activity_reward` under BOTH `'dsa-w02-classes-1'` and `'dsa-w01-classes-1'` returned **`awarded = false, already_claimed = true, awarded_xp = 0, total_xp = 90`** (zero double XP; existing completion preserved).
  5. **Case 5 (2 concurrent `psql` connections on W13 `dsa-w13-build-shortest-path`, Student B):** After `5/5 PASS`, two simultaneous backends synchronized on `clock_timestamp()` executed `claim_activity_reward` concurrently -> strictly **1** received `awarded = true, awarded_xp = 50`, strictly **1** received `already_claimed = true, awarded_xp = 0`, `reward_claims` row count = **`1`**, Student B `total_xp = 90`.
- **RLS Authorization Verified:** Under `SET LOCAL ROLE authenticated`, Teacher JWT sees `255` DSA keys / `131` grader cases via `get_vault_status('dsa')` and both students via `teacher_get_class_progress`; Student JWT sees **`0`** rows in `teacher_answer_keys` and `grader_cases` and is blocked with `'Teacher access required'` on both teacher RPCs.
