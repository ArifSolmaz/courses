# DSA Supabase Production Migration Plan & Zero-Downtime Rollout Runbook

**Target database:** `pyquest-platform` (Supabase project ref `zyplkmcsyuszichysxvf`, PostgreSQL `17.12`, region `eu-central-1`, status `ACTIVE_HEALTHY`)  
**Target branch:** `spring/dsa-course-overhaul` -> `main` (GitHub Pages static frontend + shared multi-course Supabase backend)  
**Courses served by this database:** `cp1` (Fall CP1), `cp2` (Spring 2027 CP2), `dsa` (Spring 2027 DSA)  
**Companion audits:** `spring/dsa/DSA_ID_MIGRATION_MAP.md`, `spring/dsa/DSA_XP_MIGRATION_AUDIT.md`, `spring/dsa/DSA_PREPRODUCTION_DIFF_AUDIT.md`, `spring/dsa/DSA_RELEASE_CONTENT_REVIEW.md`  
**Security & secrecy posture:** Public repository document. Contains **zero** credentials, tokens, answer keys, reference solutions, hidden test expectations, raw private vault SQL, or local-machine filesystem paths. All private vault payloads live exclusively outside git under the gitignored `pyquest/.private/` directory.

---

## Executive Summary & Live Pre-Migration Baseline

A read-only inspection of live production `pyquest-platform` (`zyplkmcsyuszichysxvf`) verified the exact pre-migration database state:

### 1. Student Progress, Grading & Reward Tables (All 18 Tables = `0` Live Rows)

| Table Group | Tables Inspected | Live Production Row Count | Migration Impact |
|---|---|---:|---|
| **Identity & Enrollment** | `students`, `class_memberships` | `0`, `0` | Zero enrolled students at risk today; contingency playbook included if `>0` enroll before cutover. |
| **Attempts & Mastery** | `attempts`, `challenge_attempts`, `mastery`, `player_progress`, `review_activity` | `0`, `0`, `0`, `0`, `0` | Zero progress loss; zero XP resets. |
| **Rewards & Leaderboard** | `reward_claims`, `league_evidence`, `xp_migration_audit` | `0`, `0`, `0` | Existing `pg_advisory_xact_lock`, `UNIQUE reward_claims_unique_claim`, and `ON CONFLICT DO NOTHING` remain intact. |
| **Assessments & Grades** | `checkpoints`, `checkpoint_attempts`, `diagnostic_results`, `grades` | `0`, `0`, `0`, `0` | Zero in-flight checkpoint attempts to cancel; zero historical grades affected. |
| **Term Projects** | `project_assignments`, `project_step_submissions`, `project_demo_draws`, `project_data_drops` | `0`, `0`, `0`, `0` | All 12 DSA project slugs, 60 step IDs, and `outputKeys` schemas are unchanged. |

### 2. Platform Configuration & Private Vault Baseline vs Target State

| Table | Pre-Migration Live Total | Pre-Migration DSA Rows | Non-DSA (`cp1` + `cp2`) Rows | Phase A Post-Upsert DSA Rows *(Additive)* | Phase D Steady-State DSA Rows *(Post-Cleanup)* | Net Change to `cp1` / `cp2` |
|---|---:|---:|---:|---:|---:|---:|
| `public.courses` | `3` | `1` (`dsa`) | `2` (`cp1`, `cp2`) | `1` | `1` | `0` |
| `public.classes` | `2` | `1` (`DSA — Spring 2027`) | `1` (`CP2 — Spring 2027`) | `1` | `1` | `0` |
| `public.user_roles` | `1` | — (teacher) | — | `1` | `1` | `0` |
| `public.review_grants` | `3` | — | — | `3` | `3` | `0` |
| `public.activity_families` | `72` | `24` | `48` | `24` | `24` | `0` |
| `public.project_definitions` | `24` | `12` | `12` | `12` | `12` | `0` |
| `public.project_step_variants` | `5,940` | `2,700` (`12×5×45`) | `3,240` | `2,700` | `2,700` | `0` |
| `public.activities` | `0` | `0` | `0` | `0` | `0` | `0` |
| `public.teacher_answer_keys` | `764` | `82` *(8 diag + 74 old W1–W4)* | `682` | **`261`** *(255 active + 6 legacy)* | **`255`** *(8 diag + 72 W1–W4 + 87 W5–W9 + 88 W10–W14)* | `0` |
| `public.grader_cases` | `351` | `39` *(old W1–W4)* | `312` | **`134`** *(131 active + 3 legacy)* | **`131`** *(38 W1–W4 + 46 W5–W9 + 47 W10–W14)* | `0` |

> **Why Phase A is strictly additive (`261` keys / `134` grader cases before Phase D):**  
> Keeping the `6` retired/renamed legacy W1–W2 `teacher_answer_keys` (`dsa-w01-classes-1`, `dsa-w01-trace-lookup`, `dsa-w01-build-fault-registry`, `dsa-w01-prac-classes-self`, `dsa-w01-prac-edge-registry`, `dsa-w02-prac-shift-count`) and the `3` legacy W1–W2 `grader_cases` (`dsa-w01-classes-1`, `dsa-w01-build-fault-registry`, `dsa-w01-prac-edge-registry`) intact during Phase A guarantees zero downtime while `main` is still live on GitHub Pages. Phase D deletes those obsolete rows only after the new frontend is live, verified, and confirmed to have `0` references in all student tables.

---

## Section 9 — Supabase Schema, Function & Vault Migration Matrix

### 9.1 Required 7-Column Migration Table

| Step | Object | Existing state | Required state | Migration | Rollback | Validation |
|---|---|---|---|---|---|---|
| **1** | `private.canonicalize_activity_id(text)` | Live `SECURITY DEFINER` function (`set search_path = ''`) normalizes mode prefixes and maps all `18` legacy CP1 quiz aliases (`w1-signpost` -> `q-copy-int`, ..., `w9-mystery` -> `q-mystery-index`); `0` DSA aliases. | Preserve all `18` CP1 aliases untouched and add the `2` backward-compatible DSA W1->W2 aliases (`dsa-w01-classes-1` -> `dsa-w02-classes-1`, `dsa-w01-build-fault-registry` -> `dsa-w02-classes-2`). | Run idempotent `CREATE OR REPLACE FUNCTION private.canonicalize_activity_id(p_activity_id text)` inside the Phase A schema transaction, keeping `REVOKE ALL ... FROM public, anon, authenticated`. | Re-apply the pre-migration saved `pg_get_functiondef('private.canonicalize_activity_id(text)'::regprocedure)` snapshot from out-of-repo backup. | Call `SELECT private.canonicalize_activity_id(...)` on both DSA legacy IDs (expect `dsa-w02-classes-1`, `dsa-w02-classes-2`), on CP1 sample `w1-signpost` (expect `q-copy-int`), and on unchanged DSA ID `dsa-w10-build-treenode` (expect unchanged). |
| **2** | `public.claim_activity_reward(...)` | Live `SECURITY DEFINER` RPC enforces `pg_advisory_xact_lock`, `UNIQUE reward_claims_unique_claim`, `ON CONFLICT DO NOTHING`, and `public.attempts` proof gate for `16` families (incl. `build_structure`, `trace_structure`, `measure_ops`, `code`, `quiz`), but omits `'trace'` and `'measure'` from the `public.attempts` proof-gate list (`XP-M3`). | Add `'trace'` and `'measure'` to the `public.attempts (solved_at IS NOT NULL)` proof gate while preserving the exact 14-parameter signature, `pg_advisory_xact_lock`, `UNIQUE` index, `ON CONFLICT DO NOTHING`, `REVOKE ALL`, `GRANT EXECUTE TO anon, authenticated`, and all CP1/CP2 behavior. | Run idempotent `CREATE OR REPLACE FUNCTION public.claim_activity_reward(...)` inside the Phase A schema transaction; re-assert exact `REVOKE ALL` and `GRANT EXECUTE` privileges. | Re-apply the pre-migration saved `pg_get_functiondef('public.claim_activity_reward(...)'::regprocedure)` snapshot and re-verify grants. | Verify via `pg_proc` signature + definition inspection that `'trace'` and `'measure'` appear inside the `public.attempts` proof gate; verify direct RPC call with unverified `'trace'` or `'measure'` returns `code = 'NOT_VERIFIED'`; verify verified `code`/`quiz`/`build_structure`/`trace_structure`/`measure_ops` claims award XP exactly once and reject duplicates (`awarded = false, awarded_xp = 0`). |
| **3** | `public.teacher_answer_keys` (`course_id = 'dsa'`) | `764` total rows: `82` DSA rows (`8` diagnostic + `74` legacy W1–W4, including `6` retired/renamed W1–W2 IDs and `32` changed W1–W4 API/option/checkpoint-sub rows; `0` W5–W14 rows) + `682` CP1/CP2 rows. | All **`255`** active DSA keys (`8` diagnostic + `72` W1–W4 + `87` W5–W9 + `88` W10–W14) present and synchronized with `HEAD` packs (`course_id = 'dsa'`, valid `kind` in `quiz`/`code`/`build_structure`/`trace_structure`/`measure_ops`), with `682` CP1/CP2 rows untouched. Phase A keeps the `6` legacy W1–W2 rows intact (`261` DSA total); Phase D optionally removes them (`255` DSA steady state). | Execute out-of-repo private seed script (`pyquest/.private/platform-migration.sql`) using idempotent `INSERT INTO public.teacher_answer_keys (...) VALUES (...) ON CONFLICT (item_id) DO UPDATE SET ... WHERE teacher_answer_keys.course_id = 'dsa'` inside a single transaction (`BEGIN ... COMMIT`). Zero `TRUNCATE`, zero Phase A `DELETE`. | Restore the `82` pre-migration DSA rows from the out-of-repo logical backup (`INSERT ... ON CONFLICT (item_id) DO UPDATE`) and delete only newly added W1/W5–W14 DSA `item_id`s not in the pre-migration ID list, leaving all `682` CP1/CP2 rows untouched. | Query `SELECT course_id, kind, count(*) FROM public.teacher_answer_keys GROUP BY 1, 2 ORDER BY 1, 2`: confirm `cp1 + cp2 = 682` (unchanged), `dsa = 261` after Phase A (`255` after Phase D), `0` nulls in `correct_option` for quiz/trace-quiz/measure_ops rows, `0` nulls in `solution` for code/build/code-fix-trace/measure_ops rows, and 100% ID parity against `pyquest/packs/dsa/`. |
| **4** | `public.grader_cases` (`course_id = 'dsa'`) | `351` total rows: `39` DSA rows (legacy W1–W4, including `3` retired/renamed W1–W2 IDs and outdated W1–W4 API contracts; `0` W5–W14 rows) + `312` CP1/CP2 rows. | All **`131`** active DSA grader specs (`38` W1–W4 + `46` W5–W9 + `47` W10–W14 across `code`, `build_structure`, code-fix `trace_structure`, and `measure_ops`) present with empirically calibrated `PQ_HARNESS` op budgets and verified visible + hidden tests; `312` CP1/CP2 rows untouched. Phase A keeps the `3` legacy W1–W2 rows intact (`134` DSA total); Phase D optionally removes them (`131` DSA steady state). | Execute out-of-repo private seed script (`pyquest/.private/platform-migration.sql`) using idempotent `INSERT INTO public.grader_cases (...) VALUES (...) ON CONFLICT (item_id) DO UPDATE SET ... WHERE grader_cases.course_id = 'dsa'` inside the same Phase A vault transaction (`BEGIN ... COMMIT`). | Restore the `39` pre-migration DSA rows from the out-of-repo logical backup (`INSERT ... ON CONFLICT (item_id) DO UPDATE`) and delete only newly added W1/W5–W14 DSA `item_id`s not in the pre-migration ID list, leaving all `312` CP1/CP2 rows untouched. | Query `SELECT course_id, kind, count(*) FROM public.grader_cases GROUP BY 1, 2 ORDER BY 1, 2`: confirm `cp1 + cp2 = 312` (unchanged), `dsa = 134` after Phase A (`131` after Phase D); verify every `grader_cases` row has a matching `teacher_answer_keys` row, non-empty `specs -> 'tests'`, and passes `get_activity_test_harness` + `grade_code_submission` smoke calls. |
| **5** | `public.activity_families` (`course_id = 'dsa'`) | `72` total rows (`24` for `dsa`, including `build_structure`, `trace`, `trace_structure`, `measure`, `measure_ops`, `code`, `quiz`, `checkpoint`, `diagnostic`, `project`; `48` for `cp1`/`cp2`). | All `24` DSA activity families remain present and active (matching frontend `ALLOWED_FAMILIES` and SQL `claim_activity_reward`). | **No migration SQL needed (`0` changes).** Read-only verification only. | Not applicable (`0` mutations performed). | Run `SELECT course_id, count(*) FROM public.activity_families GROUP BY 1 ORDER BY 1` and verify `dsa = 24`, total `= 72`, and presence of `build_structure`, `trace_structure`, `measure_ops`, `code`, `quiz`, `checkpoint`, `diagnostic`, `project`. |
| **6** | `public.project_definitions` & `public.project_step_variants` (`course_id = 'dsa'`) | `24` `project_definitions` (`12` DSA matching all 12 slugs: `robot-scheduler` .. `parcel-conveyor`) and `5,940` `project_step_variants` (`2,700` DSA = `12 × 5 × 45` + `3,240` CP2). | All `12` DSA projects, `60` step IDs (`w04_naive`, `w07_improve1`, `w09_improve2`, `w12_graph`, `w14_bench`), and `2,700` DSA variants remain untouched and 100% schema-compatible with `pyquest/packs/dsa/projects-catalog.js`. | **No migration SQL needed (`0` changes).** Read-only verification only. | Not applicable (`0` mutations performed). | Verify `count(*) = 12` DSA `project_definitions`, `count(*) = 5940` total `project_step_variants` (`2700` DSA), and verify every `(project_slug, step_id)` pair has exactly `45` variants. |
| **7** | `public.courses` (`id = 'dsa'`) & `public.classes` (`DSA — Spring 2027`) | `3` courses (`cp1`, `cp2`, `dsa`), `2` active Spring 2027 PIN classes (`CP2 — Spring 2027`, `DSA — Spring 2027`, both `roster_required = true`, `active = true`), `1` teacher in `user_roles`, `3` `review_grants`, `0` student rows. | Preserve all courses, classes, teacher role, review grants, and any student/XP/grade rows with **zero destructive resets**. | **No migration SQL needed (`0` changes).** Read-only verification only. | Not applicable (`0` mutations performed). | Verify `courses = 3`, `classes = 2` (both `active = true`), `user_roles = 1`, `review_grants = 3`, and confirm post-migration counts across all 18 student tables are identical to pre-migration counts (`>= 0`, zero deleted rows). |

### 9.2 Cross-Course Isolation & Contingency When Live Student Rows `> 0`

1. **Zero-Impact Guarantee for `cp1` and `cp2`:**
   - Every vault `INSERT ... ON CONFLICT (item_id) DO UPDATE` explicitly scopes `course_id = 'dsa'` AND adds a `WHERE teacher_answer_keys.course_id = 'dsa'` / `WHERE grader_cases.course_id = 'dsa'` guard so no CP1 or CP2 key can ever be overwritten even by an accidental ID collision.
   - All `18` CP1 aliases in `private.canonicalize_activity_id` remain byte-for-byte identical.
   - `public.claim_activity_reward` changes only the `public.attempts` proof-gate list (`+ 'trace', 'measure'`), which are DSA-only legacy aliases and never used by CP1 or CP2.
2. **Pre-Cutover Student-Row Gate (`> 0` Contingency):**
   - Immediately before Phase A, re-run the 18-table student row-count check.
   - **If all 18 student tables remain `0` (verified live baseline):** proceed directly through Phases A -> B -> C -> D.
   - **If ANY DSA student enrolled before cutover (`> 0` rows):** execute the Scenario 2 contingency from `spring/dsa/DSA_ID_MIGRATION_MAP.md` Section 5B inside a brief maintenance window before Phase B:
     1. Run a single transactional Option C rewrite for `dsa-w01-classes-1 -> dsa-w02-classes-1` and collision-safe `dsa-w01-build-fault-registry -> dsa-w02-classes-2` (`WHERE NOT EXISTS` existing `dsa-w02-classes-2`) across `attempts`, `reward_claims`, `challenge_attempts`, and `player_progress.state`, followed by `private.refresh_student_course_metrics(student_id, 'dsa')`.
     2. Add matching `modes.quizAliases` entries in `pyquest/packs/dsa/manifest.js` alongside Step 1's SQL aliases.
     3. Close any `status = 'in_progress'` W1–W4 `checkpoint_attempts` before activating replaced W1/W2/W4 checkpoint sub-item keys; keep all `status = 'submitted'` `checkpoint_attempts` and historical retired-item `reward_claims` permanently immutable (Option D).

---

## Section 10 — Idempotency & Transaction Boundaries

Every write operation in this migration is engineered to be **atomic**, **idempotent**, and **safely re-runnable** with zero side effects on repeated execution.

### 10.1 Explicit Transaction Boundaries

- **Transaction 1 — Function Hardening (Steps 1–2):**
  ```sql
  BEGIN;
    -- 1. CREATE OR REPLACE FUNCTION private.canonicalize_activity_id(text) ...
    --    REVOKE ALL ON FUNCTION private.canonicalize_activity_id(text) FROM public, anon, authenticated;
    -- 2. CREATE OR REPLACE FUNCTION public.claim_activity_reward(...) ...
    --    REVOKE ALL / GRANT EXECUTE TO anon, authenticated;
  COMMIT;
  ```
  - **Atomicity:** Either both function updates and their privilege re-assertions succeed together, or PostgreSQL rolls back cleanly leaving prior function definitions untouched.
  - **Lock footprint:** Brief `ACCESS EXCLUSIVE` metadata lock on the two functions only (sub-millisecond; zero table locks on student tables).
- **Transaction 2 — Private DSA Vault Upsert (Steps 3–4, executed strictly from out-of-repo `pyquest/.private/platform-migration.sql`):**
  ```sql
  BEGIN;
    -- Upsert all 255 DSA teacher_answer_keys with ON CONFLICT (item_id) DO UPDATE
    --   WHERE public.teacher_answer_keys.course_id = 'dsa'
    -- Upsert all 131 DSA grader_cases with ON CONFLICT (item_id) DO UPDATE
    --   WHERE public.grader_cases.course_id = 'dsa'
  COMMIT;
  ```
  - **Atomicity:** All `255` answer keys and `131` grader cases commit as a single consistent snapshot — preventing any partial window where an item has an answer key without its matching `grader_cases` harness (or vice versa).
  - **Why separate from Transaction 1:** Allows the public schema source (`pyquest/supabase-schema.sql`) and private vault payload (`pyquest/.private/platform-migration.sql`) to remain strictly decoupled in source control while both stay atomic.
- **Transaction 3 — Optional Post-Deploy Legacy Vault Cleanup (Phase D only):**
  ```sql
  BEGIN;
    -- Abort automatically via DO $$ ... RAISE EXCEPTION ... $$ if ANY of the 6 legacy IDs
    -- appears in attempts, reward_claims, challenge_attempts, or checkpoint_attempts!
    -- Delete only the 3 obsolete DSA grader_cases rows (course_id = 'dsa')
    -- Delete only the 6 obsolete DSA teacher_answer_keys rows (course_id = 'dsa')
  COMMIT;
  ```
  - **Self-guarding abort:** The `DO $$` precondition check inside the same transaction guarantees Phase D can **never** delete a vault row referenced by student records.

### 10.2 Idempotency Proof (Re-Run Safety)

| Operation | Mechanism | Second-Run Behavior |
|---|---|---|
| `private.canonicalize_activity_id` | `CREATE OR REPLACE FUNCTION` + `REVOKE ALL` | Identical function body, identical OID/grants, `0` errors. |
| `public.claim_activity_reward` | `CREATE OR REPLACE FUNCTION` + `REVOKE ALL` + `GRANT EXECUTE` | Identical function body, identical signature/grants, `0` errors. |
| `public.teacher_answer_keys` upsert | `INSERT ... ON CONFLICT (item_id) DO UPDATE SET ... WHERE teacher_answer_keys.course_id = 'dsa'` | Exact same `261` DSA rows (Phase A) or `255` DSA rows (post-Phase D); `0` duplicate keys, `0` CP1/CP2 mutations. |
| `public.grader_cases` upsert | `INSERT ... ON CONFLICT (item_id) DO UPDATE SET ... WHERE grader_cases.course_id = 'dsa'` | Exact same `134` DSA rows (Phase A) or `131` DSA rows (post-Phase D); `0` duplicate keys, `0` CP1/CP2 mutations. |
| Phase D legacy deletion | Guarded `DELETE FROM ... WHERE course_id = 'dsa' AND item_id = ANY(...)` | Second run deletes `0` rows cleanly without error. |
| Local dry-run proof requirement | Execute Transactions 1 -> 2 -> 2 (repeat!) -> 3 -> 3 (repeat!) on a local PostgreSQL sandbox loaded with `pyquest/supabase-schema.sql` before touching production. | Confirms exact row counts, zero constraint errors, and strict idempotency on repeat execution. |

---

## Section 11 — Security & Secret Hygiene Checklist

Verify EVERY item below before executing Phase A or pushing to `main`:

- [ ] **Zero private content in git:** Confirm `git status --short` and `git ls-files` contain **0** files under `.private/` or `pyquest/.private/`, and root `.gitignore` ignores `.private/` and `pyquest/.private/`.
- [ ] **Zero answer/solution/test leakage in public packs & docs:** Run `node tools/platform-tests/security-scan.mjs` and confirm **0** answer-key, reference-solution, or hidden-test leaks across `pyquest/packs/dsa/bank-w01-w04.js`, `bank-w05-w09.js`, `bank-w10-w14.js`, `manifest.js`, `projects-catalog.js`, and `spring/dsa/**/*.md`.
- [ ] **Zero secrets or service-role keys in repo:** Confirm zero `service_role`, `sbp_`, `postgres://`, `eyJ` JWTs, or database passwords appear in any tracked file, commit diff, or migration doc (`pyquest/config.js` contains only the intentionally public `sb_publishable_*` client key).
- [ ] **Zero local-machine paths in tracked files:** Confirm a repo-wide scan across `spring/dsa/` and `pyquest/` finds **0** absolute home, temp, or agent-scratch paths.
- [ ] **Strict RLS on private vault tables:** Verify `relrowsecurity = true` on BOTH `public.teacher_answer_keys` and `public.grader_cases`, with `REVOKE ALL` from `public, anon` and policies restricting `SELECT/INSERT/UPDATE/DELETE` exclusively to `(select private.is_teacher())`.
- [ ] **Strict `SECURITY DEFINER` function hygiene:** Verify both updated functions (`private.canonicalize_activity_id`, `public.claim_activity_reward`) retain `SECURITY DEFINER` and `SET search_path = ''`, with `private.canonicalize_activity_id` revoked from `public, anon, authenticated` and `public.claim_activity_reward` granted `EXECUTE` only to `anon, authenticated` (never raw table write access).
- [ ] **Closed `public.attempts` proof gate (`XP-M3`):** Confirm `'trace'` and `'measure'` are now enforced inside `claim_activity_reward`'s `public.attempts (solved_at IS NOT NULL)` gate alongside `'build_structure'`, `'trace_structure'`, `'measure_ops'`, `'code'`, and `'quiz'`.
- [ ] **Client XP tamper barrier & allowlist (`XP-B1`):** Confirm `pyquest/engine/pyquest-core.js` `ALLOWED_FAMILIES` matches `claim_activity_reward` 1-to-1 and `PQ.State.addXp()` remains hard-locked (`returns 0`).
- [ ] **Out-of-repo artifact protection:** Store generated `pyquest/.private/platform-migration.sql`, `pyquest/.private/dsa-reference-solutions.json`, and pre-migration backups strictly outside version control with owner-only filesystem permissions (`chmod 600`).

---

## Section 12 — Backup, Recovery & Rollback Plan

> **Safety Highlight:** **Phase A performs ZERO irreversible destructive operations.** No `DROP TABLE`, no `DROP COLUMN`, no `TRUNCATE`, no `DELETE`, and no student-table writes occur in Phase A. Every change in Phase A is an additive upsert or a reversible `CREATE OR REPLACE FUNCTION`.

### 12.1 Pre-Migration Backup Procedure (Mandatory Before Phase A)

1. **Managed Supabase Point-in-Time / Snapshot Check:**
   - Confirm recent daily backup / PITR status in the Supabase Dashboard for `pyquest-platform` (`zyplkmcsyuszichysxvf`) before starting.
2. **Targeted Out-of-Repo Logical Backup (stored strictly outside git, `chmod 600`):**
   - Export exact pre-migration counts across all 28 tables (18 student + 10 config/vault tables) into a timestamped JSON/text verification log.
   - Export exact pre-migration SQL function definitions via:
     - `SELECT pg_get_functiondef('private.canonicalize_activity_id(text)'::regprocedure);`
     - `SELECT pg_get_functiondef(oid) FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname = 'claim_activity_reward';`
   - Export all existing DSA private vault rows into a private out-of-repo restore file (`backup_dsa_vault_pre_migration.sql` or `.json`):
     - All `82` rows of `SELECT * FROM public.teacher_answer_keys WHERE course_id = 'dsa' ORDER BY item_id;`
     - All `39` rows of `SELECT * FROM public.grader_cases WHERE course_id = 'dsa' ORDER BY item_id;`
   - Record the exact pre-migration SHA-256 checksum of `main` HEAD (`git rev-parse main`) for instant GitHub Pages frontend rollback.

### 12.2 Step-by-Step Rollback Procedure

Choose the narrowest rollback tier matching where an issue is detected:

| Failure Scenario | Rollback Scope | Exact Recovery Steps | Data Loss |
|---|---|---|---|
| **Transaction 1 or 2 fails mid-run** | Automatic PostgreSQL rollback | PostgreSQL aborts the failed `BEGIN ... COMMIT` block automatically. Fix script error and re-run idempotently. | **Zero** |
| **Frontend regression after Phase B deploy** | Frontend-only rollback (`git revert` on `main`) | Revert the merge commit on `main` and let GitHub Pages redeploy. Because Phase A kept all `6` legacy W1–W2 `teacher_answer_keys` and `3` legacy `grader_cases` intact, `main` works immediately (only note: the `21` W1–W4 in-place API-updated vault rows should also be restored from `backup_dsa_vault_pre_migration.sql` if reverting the frontend for more than a few minutes). | **Zero** |
| **Full DB rollback of Phase A vault & functions** | Restore DSA vault + 2 functions in one transaction | 1. Run `BEGIN;`  2. Re-apply saved `pg_get_functiondef` for `private.canonicalize_activity_id` and `public.claim_activity_reward` (+ grants).  3. Upsert all `82` saved DSA `teacher_answer_keys` and `39` saved DSA `grader_cases` from out-of-repo backup.  4. Delete only `course_id = 'dsa'` rows whose `item_id` was NOT in the saved 82 / 39 pre-migration ID lists (and never touch `cp1`/`cp2` rows or any student tables).  5. `COMMIT;` and re-verify exact counts (`764` keys / `351` grader cases). | **Zero** (all `cp1`/`cp2` and student rows 100% preserved) |
| **Accidental Phase D deletion** | Restore `6` legacy keys / `3` legacy grader cases | Re-insert the `6` / `3` rows directly from `backup_dsa_vault_pre_migration.sql` (`ON CONFLICT DO NOTHING`). | **Zero** |

- **Estimated Recovery Time Objective (RTO):** `< 5 minutes` for DB rollback transaction; `< 3 minutes` for GitHub Pages revert.
- **Estimated Recovery Point Objective (RPO):** `0` lost student rows, `0` lost CP1/CP2 rows, `0` lost XP claims.

---

## Section 24 — Zero-Downtime Ordered Production Rollout & Go-Live Runbook

Execute the four phases strictly in order. **Never** deploy the new frontend (Phase B) before Phase A completes and passes its SQL validation gate, and **never** run Phase D before Phase C passes end-to-end live verification.

### Phase A — Pre-Flight Snapshot & Additive Database Migration (Zero Downtime)

1. **Re-verify live student row counts** across all 18 student tables (`expected: 0` across all 18; if `>0`, pause and invoke Section 9.2 Contingency).
2. **Capture pre-migration logical backup** (Section 12.1: function definitions, 82 DSA `teacher_answer_keys`, 39 DSA `grader_cases`, and table-count snapshot stored strictly out-of-repo).
3. **Verify local PostgreSQL dry-run passed:** Confirm Transactions 1 and 2 have already been executed **twice** (idempotency proof) against a fresh local PostgreSQL instance loaded with `pyquest/supabase-schema.sql`, passing 100% of schema, grading, and reward tests.
4. **Apply Transaction 1 (Function Hardening):** Update `private.canonicalize_activity_id(text)` (adding the 2 DSA aliases while preserving 18 CP1 aliases) and `public.claim_activity_reward(...)` (adding `'trace'` and `'measure'` to the `public.attempts` proof gate).
5. **Apply Transaction 2 (Additive DSA Private Vault Upsert):** Execute out-of-repo `pyquest/.private/platform-migration.sql` upserting all `255` DSA `teacher_answer_keys` and `131` DSA `grader_cases` (`ON CONFLICT (item_id) DO UPDATE WHERE course_id = 'dsa'`), leaving the `6` legacy W1–W2 keys and `3` legacy W1–W2 grader cases untouched during rollout.
6. **Phase A Validation Gate (MUST ALL PASS before Phase B):**
   - `public.teacher_answer_keys`: `total = 943` (`dsa = 261`, `cp1 + cp2 = 682`).
   - `public.grader_cases`: `total = 446` (`dsa = 134`, `cp1 + cp2 = 312`).
   - `public.activity_families`: `total = 72` (`dsa = 24`).
   - `public.project_definitions`: `total = 24` (`dsa = 12`); `public.project_step_variants`: `total = 5,940` (`dsa = 2,700`).
   - `public.courses = 3`, `public.classes = 2`, `public.user_roles = 1`, `public.review_grants = 3`, all 18 student tables `= 0`.
   - `private.canonicalize_activity_id('dsa-w01-classes-1') = 'dsa-w02-classes-1'`, `private.canonicalize_activity_id('dsa-w01-build-fault-registry') = 'dsa-w02-classes-2'`, and `private.canonicalize_activity_id('w1-signpost') = 'q-copy-int'`.
   - RLS enabled (`relrowsecurity = true`) on `teacher_answer_keys` and `grader_cases`; unauthenticated `anon` `SELECT` returns `0` rows / permission denied.

### Phase B — Code Freeze, Pre-Push Verification, Merge & GitHub Pages Deploy

1. **Confirm all pre-production blockers closed (verified closed on `spring/dsa-course-overhaul`):**
   - `XP-B1` (`pyquest/engine/pyquest-core.js` `ALLOWED_FAMILIES` parity), `XP-H1` & `XP-H2` (`pyquest/engine/deck-mastery.js` schedule/bucket/rank parity).
   - `CONTENT-B1` (`w2/index.html` `SensorReading.__repr__` parity) & `CONTENT-B2` (`w8/index.html` Lab 8.3 chaining wording).
   - `DIFF-B1` (zero local-machine paths in tracked files; zero stray untracked root directories).
2. **Run full automated pre-merge test suite:**
   - `node tools/platform-tests/curriculum-validator.mjs` (100% DSA W1–W14 PASS).
   - `node tools/platform-tests/security-scan.mjs` (0 answer/solution/secret leaks).
   - `node tools/platform-tests/platform-smoke.mjs` (35/35 E2E PASS; 0 CP1/CP2 regressions).
   - `node tools/platform-tests/verify-pack-solutions.mjs --course dsa` (using out-of-repo `pyquest/.private/dsa-reference-solutions.json`, 100% PASS).
   - `node tools/pyquest-tests/reward-league-hardening.test.mjs` (49/49 PASS) + unified `pyquest/engine/` claim/league verification across CP1, CP2, and DSA.
3. **Sync `pyquest/supabase-schema.sql`** so the tracked canonical schema file matches the exact Phase A definitions of `private.canonicalize_activity_id` and `public.claim_activity_reward`.
4. **Merge `spring/dsa-course-overhaul` into `main` and push** -> wait for GitHub Pages deployment to report `Active` / green.

### Phase C — Live Production Smoke & End-to-End Verification

Run read-only / teacher-demo-safe verification against live GitHub Pages + `pyquest-platform`:

1. **Multi-Course Non-Regression Check:**
   - Load CP1 (`fall/cp1/pyquest/` & unified CP1) and CP2 (`pyquest/?course=cp2`) — confirm zero console errors, all worlds/projects load cleanly, and `CP2 — Spring 2027` PIN login works identically.
2. **DSA 14-Week Catalog & Lesson Check:**
   - Load `spring/dsa/` index, all 14 lesson pages (`w1`..`w14`), `projects/index.html`, and `pyquest/dsa/` (`pyquest/?course=dsa`) — confirm all 14 weeks show `ready`, zero 404s, zero console errors, and `#graph-quest` + Algo Arena workbenches render cleanly.
3. **Server-Graded Activity Smoke Across Every DSA Family (Teacher Demo / Test Student Account):**
   - `quiz` (`dsa-w01-prac-growth-classes`, `dsa-w14-concept-ds-selection`): `grade_quiz_answer` returns `correct: true` on exact option and `correct: false` on wrong option.
   - `code` (`dsa-w01-onboard`, `dsa-w10-code-dfs-traversals`, `dsa-w14-chal-sliding-window-max`): `get_activity_test_harness` + `grade_code_submission` pass visible + hidden tests (`all_passed: true`).
   - `build_structure` (`dsa-w02-classes-1`, `dsa-w02-classes-2`, `dsa-w11-build-bst-delete`, `dsa-w14-build-log-indexer`): pass visible + hidden tests AND award XP once via `claim_activity_reward` (verifying `XP-B1` resolved!).
   - `trace_structure` quiz mode (`dsa-w10-trace-traversals`) & code-fix mode (`dsa-w11-prac-delete-root`, `dsa-w12-trace-bfs-late-visited`): verify quiz grading, code-fix grading, and single XP award.
   - `measure_ops` (`dsa-w01-measure-list-vs-set`, `dsa-w10-chal-measure-diameter`, `dsa-w11-chal-measure-lookup`, `dsa-w14-chal-beat-log-workload`): verify real `PQ_HARNESS` op-budget pass for reference solution, op-budget fail for naive starter, growth-class match, and single XP award.
   - `checkpoint` (`dsa-w01-chk`, `dsa-w10-chk`, `dsa-w14-chk`): verify `start_checkpoint_attempt` + `submit_checkpoint_attempt` grade all 3 sub-items cleanly across variants.
   - `project` (`robot-scheduler`, `fast-log-indexer`): verify step submission matches `project_step_variants` (`2,700` DSA variants intact).
4. **XP Idempotency & Multi-Tab Check:**
   - Re-submit an already-solved `build_structure` item -> confirm `awarded = false, already_claimed = true, awarded_xp = 0`.
   - Refresh page and re-submit -> confirm `S.done` remains set and total XP is unchanged.
   - Clean up any synthetic test student row created strictly for smoke testing (or run smoke checks exclusively via `is_teacher` demo mode so production student tables remain spotless before Day 1!).

### Phase D — Post-Deploy Cleanup of Obsolete Legacy W1–W2 Vault Rows (Optional, Guarded)

Execute **only after** Phase C passes 100% and browser caches have rolled over to the new GitHub Pages bundle:

1. **Zero-Reference Pre-Flight Check (MUST return `0` across all 4 tables):**
   - Check `attempts`, `reward_claims`, `challenge_attempts`, and `checkpoint_attempts` for any occurrence of the `6` legacy IDs:
     - `dsa-w01-classes-1`
     - `dsa-w01-trace-lookup`
     - `dsa-w01-build-fault-registry`
     - `dsa-w01-prac-classes-self`
     - `dsa-w01-prac-edge-registry`
     - `dsa-w02-prac-shift-count`
2. **Execute Transaction 3** (guarded delete of those `3` obsolete `grader_cases` rows and `6` obsolete `teacher_answer_keys` rows scoped to `course_id = 'dsa'`).
3. **Final Steady-State Validation:**
   - `public.teacher_answer_keys`: exact `total = 937` (`dsa = 255`, `cp1 + cp2 = 682`).
   - `public.grader_cases`: exact `total = 443` (`dsa = 131`, `cp1 + cp2 = 312`).
   - `100%` 1-to-1 bijection between `public.teacher_answer_keys (course_id = 'dsa')` and the `255` active DSA graded IDs in `pyquest/packs/dsa/`.

---

## Local PostgreSQL 16 Dry-Run Verification Results

Before touching live production `pyquest-platform`, the compiled private migration bundle (`01_dsa_rpc_aliases_and_proof_gate.sql` through `05_dsa_grader_cases_w08_w14.sql` plus optional guarded Phase D `06_phase_d_retire_obsolete_w1_w2.sql`, each `< 225 KB`) was executed end-to-end against a fresh local PostgreSQL `16.16` sandbox cluster loaded with `tools/platform-tests/db-sql/supabase-stub.sql` and `pyquest/supabase-schema.sql`:

### 1. Row-Count Continuity & Idempotency
| Stage | `teacher_answer_keys` (`dsa` / `cp1`) | `grader_cases` (`dsa` / `cp1`) | `students` | `attempts` | `reward_claims` | Student A Total XP |
|---|---:|---:|---:|---:|---:|---:|
| **Before Migration** *(seeded legacy W1–W2 + Student A & B)* | `7` / `1` | `4` / `1` | `2` | `2` | `2` | `90` |
| **After Phase A (`01..05`, Pass 1)** | `261` *(255 active + 6 legacy)* / `1` | `134` *(131 active + 3 legacy)* / `1` | `2` | `2` | `2` | `90` *(0 lost)* |
| **After Phase A (`01..05`, Pass 2 — Idempotency)** | `261` / `1` *(0 errors)* | `134` / `1` *(0 errors)* | `2` | `2` | `2` | `90` |
| **After Phase D (`06`, x2 Idempotent)** | **`255`** / `1` | **`131`** / `1` | `2` | `2` | `2` | `90` |

- **Bit-for-bit vault integrity:** All `255 / 255` DSA `teacher_answer_keys` round-tripped identically through PostgreSQL, `0` CP1 sentinel rows were modified, and Phase D's zero-reference abort guard was verified to raise an exception whenever any legacy W1–W2 ID still exists in student tables.
- **Alias verification (`private.canonicalize_activity_id`):** `'dsa-w01-classes-1' -> 'dsa-w02-classes-1'`, `'dsa-w01-build-fault-registry' -> 'dsa-w02-classes-2'`, CP1 `'w1-signpost' -> 'q-copy-int'` (preserved), and `'dsa-w10-build-treenode'` unchanged.

### 2. Live RPC Grading, XP Cases 1–5 & Authorization Verification
- **Case 1 (New W5 `dsa-w05-prac-factorial`, Student B):** `get_activity_test_harness` -> `grade_code_submission` (`4/4 PASS`) -> `claim_activity_reward` returned `awarded = true, awarded_xp = 40, total_xp = 40`.
- **Case 2 (Same-session rerun, Student B):** `claim_activity_reward` returned `awarded = false, already_claimed = true, awarded_xp = 0, total_xp = 40`.
- **Case 3 (Fresh-session / page-reload rerun, Student B):** New `psql` connection returned `awarded = false, already_claimed = true, awarded_xp = 0, total_xp = 40`.
- **Case 4 (Legacy alias `dsa-w01-classes-1` -> `dsa-w02-classes-1`, Student A):** After solving `dsa-w02-classes-1` (`5/5 PASS`), claiming BOTH `'dsa-w02-classes-1'` and `'dsa-w01-classes-1'` returned `awarded = false, already_claimed = true, awarded_xp = 0` with Student A's total XP preserved at `90` (`0` double XP).
- **Case 5 (2 concurrent `psql` connections on W13 `dsa-w13-build-shortest-path`, Student B):** After `5/5 PASS`, two simultaneous backends synchronized via `clock_timestamp()` fired `claim_activity_reward` concurrently -> strictly **1** returned `awarded = true, awarded_xp = 50`, strictly **1** returned `already_claimed = true, awarded_xp = 0`, and DB row count for that claim equaled **`1`** (Student B `total_xp = 90`).
- **Additional live grading smoke:** W8 calibrated `measure_ops` (`dsa-w08-chal-beat-collision`: `6/6 PASS`, `op_budget_ok = true`, `growth_class_ok = true`), W1 diagnostic quiz (`dsa-diag-01`: `correct = true`), and W14 concept quiz (`dsa-w14-concept-ds-selection`: `correct = true`) all passed live PG16 grading RPCs.
- **Proof-gate hardening (`XP-M3`):** Direct unverified Student B `claim_activity_reward` calls with `activity_family = 'trace'` and `'measure'` were both rejected with `ok = false, code = 'NOT_VERIFIED'`.
- **Teacher vs Student RLS (`SET LOCAL ROLE authenticated`):**
  - **Teacher JWT:** `SELECT count(*) FROM public.teacher_answer_keys WHERE course_id = 'dsa'` = **`255`**; `public.get_vault_status('dsa')` returned `{ answer_keys_count: 255, grader_cases_count: 131 }`; `public.teacher_get_class_progress(...)` returned both `Student A` and `Student B`.
  - **Student JWT:** `SELECT count(*) FROM public.teacher_answer_keys` = **`0`**; `SELECT count(*) FROM public.grader_cases` = **`0`**; `public.get_vault_status('dsa')` and `public.teacher_get_class_progress(...)` both raised `'Teacher access required'`.
