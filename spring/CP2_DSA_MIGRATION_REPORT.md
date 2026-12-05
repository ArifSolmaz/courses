# CP2 + DSA Production Migration & Backward-Compatibility Report

**Target Supabase Project:** `pyquest-platform` (multi-course Spring platform)  
**Legacy Fall CP1 Supabase Project:** Untouched (read-only boundary respected)  
**Release Branch:** `spring/cp2-dsa-pedagogical-alignment`  
**DDL Migrations Required:** **None (`0` schema changes)** — existing `public.teacher_answer_keys`, `public.grader_cases`, `private.infer_item_week()`, and `private.default_topic_for_course_week()` support CP2 Weeks 5–14 natively.

---

## 1. Executive Summary

This release expands **CP2 PyQuest** from 4 ready weeks (Weeks 1–4) to all **14 ready weeks (Weeks 1–14)** and applies targeted pedagogical tier/wording refinements to **DSA PyQuest** without renaming any existing mission ID, mutating any CP1/DSA database row, or altering any database table, RLS policy, or RPC signature.

- **Data-only idempotent upsert:** Added **190** `public.teacher_answer_keys` rows and **111** `public.grader_cases` rows for CP2 Weeks 5–14 (`INSERT ... ON CONFLICT (item_id) DO UPDATE ... WHERE course_id = 'cp2'`).
- **Zero existing content mutated:** `0` CP1 rows, `0` DSA rows, and `0` CP2 Weeks 1–4 rows were modified (`updated_at` timestamps unchanged).
- **Zero student progress/XP/enrollment impact:** Existing classes (`CP2 — Spring 2027`, `DSA — Spring 2027`), memberships, `player_progress`, `reward_claims`, and `checkpoint_attempts` were not modified.
- **Zero answer/solution leakage:** All reference solutions, answer keys, hidden test expressions, and `write_tests` mutants live strictly in private Supabase vault tables (`public.teacher_answer_keys` and `public.grader_cases`) protected by Row-Level Security (`authenticated` non-teachers read `0` rows).

---

## 2. Before / After Live Supabase Vault Counts

| Course | Table | Before Migration | Added (W5–W14) | Existing Mutated | After Migration |
|---|---|---:|---:|---:|---:|
| **CP1** | `public.teacher_answer_keys` | 597 | 0 | 0 | **597** |
| **CP1** | `public.grader_cases` | 270 | 0 | 0 | **270** |
| **CP2** | `public.teacher_answer_keys` | 85 | +190 | 0 | **275** |
| **CP2** | `public.grader_cases` | 42 | +111 | 0 | **153** |
| **DSA** | `public.teacher_answer_keys` | 261 | 0 | 0 | **261** |
| **DSA** | `public.grader_cases` | 134 | 0 | 0 | **134** |

### CP2 Per-Week Vault Breakdown (Weeks 1–14)

Every newly authored CP2 week (Weeks 5–14) ships **11 top-level public items** (`10` standard activities + `1` randomized 3-variant weekly checkpoint wrapper `cp2-wXX-chk`) and **9 checkpoint variant sub-items** (`v0`, `v1`, `v2` × 3 items), producing **20 frozen public IDs** and **19 graded answer-key rows** per week (`10 × 19 = 190` new vault rows):

| Week | Status | Total AK Rows | `quiz` | `code` | `bug` | `write_tests` | `refactor` | `decompose` |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Week 1 (incl. 8 Diagnostic) | Preserved | 27 | 15 | 6 | 2 | 1 | 2 | 1 |
| Week 2 | Preserved | 19 | 8 | 6 | 2 | 2 | 1 | 0 |
| Week 3 | Preserved | 20 | 5 | 6 | 1 | 0 | 1 | 7 |
| Week 4 | Preserved | 19 | 6 | 8 | 2 | 1 | 1 | 1 |
| Week 5 (Files, CSV & JSON) | **Added** | 19 | 7 | 8 | 2 | 1 | 0 | 1 |
| Week 6 (Cleaning & Validation) | **Added** | 19 | 7 | 9 | 2 | 1 | 0 | 0 |
| Week 7 (NumPy Arrays & Masking) | **Added** | 19 | 7 | 10 | 2 | 0 | 0 | 0 |
| Week 8 (Matplotlib Figures) | **Added** | 19 | 8 | 8 | 2 | 0 | 0 | 1 |
| Week 9 (Testing & Debugging) | **Added** | 19 | 7 | 3 | 2 | 7 | 0 | 0 |
| Week 10 (Timing & Profiling) | **Added** | 19 | 7 | 9 | 2 | 0 | 0 | 1 |
| Week 11 (Modules & Structure) | **Added** | 19 | 9 | 8 | 1 | 0 | 0 | 1 |
| Week 12 (Case Study Build) | **Added** | 19 | 7 | 8 | 2 | 1 | 0 | 1 |
| Week 13 (Case Study Extensions) | **Added** | 19 | 7 | 9 | 2 | 1 | 0 | 0 |
| Week 14 (Synthesis & Final Prep) | **Added** | 19 | 6 | 8 | 1 | 1 | 1 | 2 |
| **Total CP2** | **14/14 Ready** | **275** | **106** | **107** | **25** | **16** | **6** | **15** |

---

## 3. ID Freeze & Backward-Compatibility Audit

### A. Frozen Public Mission & Project IDs
- **CP2 Weeks 1–4 (`pyquest/packs/cp2/bank-w01-w04.js`):** **89/89** locked fields (`id`, `week`, `kind`, `fn`, `mode`, `part`, `options`, `bugLines`, `variantIds`, `tests`) verified **100% identical** to `main`; only pedagogical wording/notes were clarified to match the revised weekly guides.
- **CP2 Weeks 5–14 (`bank-w05-w09.js`, `bank-w10-w14.js`):** **200** new frozen IDs (`110` top-level + `90` checkpoint sub-items), all prefixed `cp2-w05-*` through `cp2-w14-*`.
- **DSA Weeks 1–14 (`pyquest/packs/dsa/bank-w01-w04.js`, `bank-w05-w09.js`, `bank-w10-w14.js`):** **261/261** mission IDs verified **100% identical** to `main`; legacy reward alias `dsa-w01-classes-1 -> dsa-w02-classes-1` preserved intact. Only `part` tier classifications (13 items) and 3 prerequisite metadata entries were updated.
- **CP2 & DSA Project Lab (`projects-catalog.js`):** All **12** CP2 project slugs (`72` steps) and **12** DSA project slugs (`60` steps) preserve their exact slug names, step IDs, `run_step` contracts, and `outputSchema` definitions.

### B. Why Zero Schema / DDL Migration Was Needed
1. **`private.infer_item_week(p_item_id, p_course_id)`** resolves every CP2 item week authoritatively from `teacher_answer_keys.step_meta ->> 'week'` (and secondarily from the `cp2-wXX-*` ID prefix). Live verification confirmed **`275/275` exact matches** (`0` mismatches across W1–W14).
2. **`private.default_topic_for_course_week('cp2', week)`** dynamically formats `'cp2_w05'` through `'cp2_w14'` without hardcoded week caps. Live verification confirmed **`0` topic mismatches**.
3. **Checkpoint RPCs (`start_checkpoint_attempt`, `submit_checkpoint_attempt`)** accept any `p_week` between `1` and `20` and validate sub-item IDs dynamically against `public.teacher_answer_keys` and `public.grader_cases`.
4. **Reward & mastery RPCs (`claim_activity_reward`, `grade_*`)** enforce idempotent first-clear XP protection per `(student_id, course_id, activity_id)` with no hardcoded CP2 week ceiling.

---

## 4. Pre-Production & Live Database Verification

### A. Pre-Production Throwaway PostgreSQL 16 + Python Harness Verification
Before executing any upsert on production Supabase, both W5–W9 and W10–W14 private SQL payloads were executed in an isolated PostgreSQL 16 database loaded with the platform schema and tested against the real Python `PQ_HARNESS` (`csv`, `json`, `io`, `numpy`, headless `matplotlib Agg`):
- **190/190** positive reference-solution RPC grading passes (`grade_quiz_answer`, `grade_code_submission`, `grade_bug_line`, `grade_decomposition`, `write_tests` mutant kills, `refactor` AST quality metrics).
- **100%** negative-path rejection checks (wrong choices, failing tests, un-caught mutants, invalid orderings).
- **30/30** checkpoint variant sub-item sets (`v0`, `v1`, `v2` across Weeks 5–14) verified end-to-end through `start_checkpoint_attempt` + `submit_checkpoint_attempt`.

### B. Live Production Integrity Checks (`pyquest-platform`)
Verified immediately after applying the idempotent CP2 W5–W14 upserts:
- `bad_quiz_keys`: **0**
- `bad_code_keys`: **0**
- `bad_decompose_keys`: **0**
- `bad_gc_specs`: **0**
- `orphan_gc`: **0** (every CP2 `grader_cases` row has a matching `teacher_answer_keys` row)
- `missing_gc`: **0** (every `code`, `bug`, `write_tests`, and `refactor` row has a matching `grader_cases` row)
- `infer_week_mismatches_all_cp2`: **0** (`85/85` W1–W4 + `190/190` W5–W14)
- `topic_mismatches`: **0**
- **Supabase Security Advisor:** **0 `ERROR`-level findings** (only pre-existing `WARN` notices for intentional `SECURITY DEFINER` RPCs and Auth HaveIBeenPwned password protection toggle).

---

## 5. Rollback Procedure (If Ever Needed)

Because zero DDL changes were applied and zero CP1, DSA, or CP2 Weeks 1–4 rows were modified, rollback is strictly additive-reversal:
1. Revert the Git merge commit on `main` (restoring `pyquest/packs/cp2/manifest.js` to 4 ready weeks and removing `bank-w05-w09.js` / `bank-w10-w14.js` from `registry.js`).
2. Optionally remove the newly inserted CP2 Weeks 5–14 vault rows (only if no student has submitted Weeks 5–14 attempts yet):
   ```sql
   delete from public.grader_cases
   where course_id = 'cp2' and item_id ~ '^cp2-w(0[5-9]|1[0-4])-';

   delete from public.teacher_answer_keys
   where course_id = 'cp2' and item_id ~ '^cp2-w(0[5-9]|1[0-4])-';
   ```
   Existing student progress and Weeks 1–4 records remain 100% intact.
