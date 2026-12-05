# DSA Production Release Report

**Course:** Data Structures and Algorithms with Python for Mechatronics Engineering (`spring/dsa/` + `pyquest/dsa/`)  
**Release Status:** **DEPLOYED & LIVE-VERIFIED (PASS)**  
**Release Date:** 2026-12-05

---

## 1. Commit & Pull Requests

- **Course Overhaul PR:** [#70 — DSA Course Overhaul (Weeks 1–14, PyQuest DSA Labs, Pre-Production & Migration Audits)](https://github.com/ArifSolmaz/courses/pull/70)
  - Scope: `78` changed files (`0` protected paths touched; `fall/`, `spring/cp2/`, `spring/phy102/`, `aa/`, `spring/dsa/web/`, and `pyquest/dsa/index.html` untouched).
  - CI: `Check AA timing labs` — **PASS** (`4m10s`).
  - Merge strategy: standard merge commit (`--merge`, never squashed) → `25a945c78735dd98be19122bb89b83de11424a0a`.
- **Live-Verification Hotfix PR:** [#71 — Hotfix: fix BuildStructureTask/TraceStructureTask console & coach callbacks](https://github.com/ArifSolmaz/courses/pull/71)
  - Caught during live production end-to-end testing: `pyquest/engine/dsa-labs.js` called `con.ok(...)`/`con.err(...)` (not present on `PQ.Console()`) and `coach.onError(...)`/`coach.onResult(...)` (instead of `coach.notifyAttempt(...)`), causing `build_structure` missions to pass server grading without invoking `claim_activity_reward`.
  - Scope: `1` file (`pyquest/engine/dsa-labs.js`), `node --check` passed.
  - CI: `Check AA timing labs` — **PASS** (`2m58s`).
  - Merge strategy: standard merge commit (`--merge`) → `384b16325b0853ea0741bfe1bcd69fa45d59434c`.
- **GitHub Pages Deployments:**
  - Run `47530671753` (`25a945c`) — **success**
  - Run `47533414402` (`384b163`) — **success**

---

## 2. Supabase Migration Summary

- **Target Project:** `pyquest-platform` (`zyplkmcsyuszichysxvf`, Postgres 17.12, `eu-central-1`). Legacy Fall CP1 Supabase project was not touched.
- **Applied DDL Migration:** `dsa_w01_w14_rpc_aliases_and_proof_gate` (version `20261205140519`)
  - Updated `private.canonicalize_activity_id`, `public.claim_activity_reward` (server proof verification across all DSA families including `build_structure`, `trace_structure`, `measure_ops`, `write_tests`, `refactor`), and collision-safe legacy W1→W2 ID reconciliation.
- **Phase A Backward-Compatible Data Upsert (Verified Live):**
  - `public.teacher_answer_keys`: `cp1 = 597` (unchanged), `cp2 = 85` (unchanged), `dsa = 261` (`255` canonical W0–W14 keys + `6` additive retired W1–W2 keys safely retained in Phase A).
  - `public.grader_cases`: `cp1 = 270` (unchanged), `cp2 = 42` (unchanged), `dsa = 134` (`131` canonical W1–W14 grader specs + `3` additive retired W1–W2 specs).
  - `public.project_definitions`: `24` (`cp2 = 12`, `dsa = 12`); `public.project_step_variants`: `5,940`.
  - **DSA Week Coverage (`teacher_answer_keys` / `grader_cases`):**
    - Diagnostic (`W0`): `8 / 0`
    - `W01`: `22 / 11` · `W02`: `20 / 11` · `W03`: `18 / 10` · `W04`: `18 / 9` · `W05`: `17 / 9`
    - `W06`: `17 / 9` · `W07`: `17 / 9` · `W08`: `18 / 10` · `W09`: `18 / 9` · `W10`: `18 / 10`
    - `W11`: `18 / 10` · `W12`: `18 / 10` · `W13`: `17 / 9` · `W14`: `17 / 8`
  - **Integrity Queries:** `bad_quiz_keys = 0`, `bad_code_keys = 0`, `bad_gc_specs = 0`, `orphan_gc = 0`.

---

## 3. Mission ID Compatibility

- All mission IDs across Diagnostic and Weeks 1–14 are frozen and audited in `spring/dsa/DSA_ID_MIGRATION_MAP.md` and `spring/dsa/DSA_XP_MIGRATION_AUDIT.md`.
- Live database canonicalization verified on production:
  - `private.canonicalize_activity_id('dsa-w01-classes-1') = 'dsa-w02-classes-1'`
  - `private.canonicalize_activity_id('dsa-w01-build-fault-registry') = 'dsa-w02-classes-2'`
  - `private.canonicalize_activity_id('w1-signpost') = 'q-copy-int'`
- Live concurrent reward claim test on legacy ID `dsa-w01-classes-1` after solving `dsa-w02-classes-1` canonicalized to `dsa-w02-classes-1` and returned `awarded: false, already_claimed: true, awarded_xp: 0`.

---

## 4. Production URLs

| Surface | Live URL | Status |
|---|---|---|
| Spring DSA Hub | https://arifsolmaz.github.io/courses/spring/dsa/ | HTTP 200 · PASS |
| Spring DSA Syllabus | https://arifsolmaz.github.io/courses/spring/dsa/syllabus.html | HTTP 200 · PASS |
| Spring DSA Weeks 1–14 | https://arifsolmaz.github.io/courses/spring/dsa/w1/ … `w14/` | HTTP 200 · PASS |
| Spring DSA Projects | https://arifsolmaz.github.io/courses/spring/dsa/projects/ | HTTP 200 · PASS |
| Spring DSA Exam Prep | https://arifsolmaz.github.io/courses/spring/dsa/exam-prep/ | HTTP 200 · PASS |
| PyQuest DSA | https://arifsolmaz.github.io/courses/pyquest/dsa/ | HTTP 200 · PASS |
| PyQuest CP1 (Cross-Course Smoke) | https://arifsolmaz.github.io/courses/pyquest/cp1/ | HTTP 200 · PASS |
| PyQuest CP2 (Cross-Course Smoke) | https://arifsolmaz.github.io/courses/pyquest/cp2/ | HTTP 200 · PASS |

---

## 5. Verification Results

### Automated Live Smoke, Responsive & Cross-Course Tests — **PASS**

- **Live DSA Viewport Smoke:** `60 / 60` passed (`20` live pages: DSA hub, syllabus, all 14 week pages `w1/`–`w14/`, projects index, `robot-scheduler.html`, exam-prep, and `pyquest/dsa/` × `3` viewports: `1280×800`, `760×760`, `390×700`).
  - `0` HTTP errors, `0` failed requests / 404s, `0` console errors, `0` uncaught `pageerror`s, `0px` horizontal overflow (`scrollWidth <= clientWidth`).
- **Live Interactive Python (`py-cell`):** Executed live via Pyodide on `spring/dsa/w1/` (Lab 1.1 asserts passed) and `spring/dsa/w12/` (Lab 12.1 connected-components asserts passed) with `0` page errors.
- **Internal Navigation:** Verified live click navigation from `/spring/dsa/` to `/spring/dsa/w1/`.
- **Cross-Course Smoke (`pyquest/cp1/`, `pyquest/cp2/`):** `6 / 6` passed across `1280×800`, `760×760`, and `390×700` (`0` errors, `0px` overflow, Entrance Gate rendered, `0` pre-auth pack scripts loaded).
- **Authenticated PyQuest DSA Responsive & Lab Views:** Verified post-auth at `1280×800`, `760×760`, and `390×700` (`0px` overflow) across Campaign (14 weeks), `#graph-quest` (both Week 12 Sensor Network BFS/DFS and Week 13 Robot Occupancy Grid BFS tabs), `#algo-arena`, and `#projects`.

### Student Flow — **PASS**

Verified end-to-end in headless Chromium against live `https://arifsolmaz.github.io/courses/pyquest/dsa/` and live Supabase `zyplkmcsyuszichysxvf` using a temporary synthetic QA student (`QARELEASE01`):

1. **Entrance Gate Login:** 2-step flow (class code → student number + PIN) authenticated cleanly and loaded the 14-week DSA curriculum.
2. **Live Mission Execution & Grading:**
   - `dsa-w01-onboard` (Week 1 CORE code): Pyodide execution + server grading `8/8` passed (`+40` first solve, `+15` hint-free).
   - `dsa-w01-trace-scan` (Week 1 trace MCQ): server grading passed (`+30` first solve).
   - `dsa-w05-prac-factorial` (Week 5 PRACTICE code): server grading `4/4` passed (`+40` first solve, `+15` hint-free).
   - `dsa-w13-build-shortest-path` (Week 13 CORE `build_structure`, verified after PR #71 deploy): server grading `5/5` passed (`+75` first solve, `+15` hint-free).
   - `dsa-w02-classes-1` (Week 2 CORE `build_structure`, verified after PR #71 deploy): server grading `5/5` passed (`+50` first solve, `+15` hint-free).
3. **Authoritative Total & Leaderboard Sync:** UI state (`295 XP`, Level 3, `5` solved), `public.reward_claims` sum (`295` across `9` rows), `public.get_class_leaderboard` (`295 XP`, `solved_count = 5`), and `public.teacher_get_class_overview` (`avg_xp = 295`, `total_solved = 5`) matched identically.
4. **Post-Test Lockdown:** Immediately after verification, the temporary QA access code was deactivated/expired, `QARELEASE01`'s class membership was deactivated, and all guest grants were revoked. Live post-lockdown verification confirmed `active_dsa_codes = 1` (original production code untouched), `overview_roster_count = 0`, `students_with_progress = 0`, and `leaderboard_entries_count = 0`.

### Teacher Flow — **PASS**

Verified via read-only impersonated transactions (`BEGIN; SET LOCAL ROLE authenticated; ... ROLLBACK;`) on live Supabase:

- Authorized teacher role reads all `261` DSA `teacher_answer_keys` and all `134` DSA `grader_cases` across Diagnostic and Weeks 1–14.
- `public.get_vault_status('dsa')` returns `ok: true` with exact course counts (`cp1: 597/270`, `cp2: 85/42`, `dsa: 261/134`).
- `public.teacher_get_class_overview('dsa')`, `public.teacher_get_class_progress(...)`, and `public.teacher_get_roster(...)` accurately surfaced live student XP/progress during the test and `0` active students after deactivation.
- Non-teacher authenticated users read `0` rows from `teacher_answer_keys` and `grader_cases` and are denied (`Teacher access required`) on `get_vault_status`, `teacher_get_class_overview`, and `teacher_get_class_progress`.

### XP Protection — **PASS**

- **Case 1 (First Solve):** Awarded authoritative XP strictly once per `(student, course, activity_id, reward_type, version)` (`295 XP` total across 5 distinct missions).
- **Case 2 (Immediate Rerun):** Immediate re-submission of both `code` (`dsa-w01-onboard`, `dsa-w05-prac-factorial`) and `build_structure` (`dsa-w13-build-shortest-path`) awarded `+0 XP` with zero duplicate claims.
- **Case 3 (Reload Persistence & Post-Refresh Rerun):** Full browser reload restored exact authoritative XP (`295`) and completion flags (`5` missions); re-submitting after reload awarded `+0 XP`.
- **Case 4 (Legacy Alias & Concurrency):** Concurrent `Promise.all` reward claims for legacy alias `dsa-w01-classes-1` canonicalized server-side to `dsa-w02-classes-1` and returned `ok: true, awarded: false, already_claimed: true, awarded_xp: 0` on both calls.

### Security — **PASS**

- **Post-Deploy Public-Source Scan:** All `14` live deployed PyQuest HTML/JS assets (`pyquest/dsa/index.html`, `config.js`, `packs/registry.js`, `packs/dsa/*`, and `engine/*`) scanned directly from GitHub Pages: `0` secrets, `0` service-role keys, `0` raw JWTs, `0` leaked answer keys or reference solutions, `0` local filesystem paths.
- **Private Directory Check:** `https://arifsolmaz.github.io/courses/.private/...` returns HTTP `404`.
- **Pre-Auth Pack Isolation:** `pyquest/dsa/`, `pyquest/cp1/`, and `pyquest/cp2/` load `0` `/packs/...` scripts prior to authentication.
- **Anonymous & Guest-Student RLS Isolation:** Direct REST/RPC requests against `teacher_answer_keys`, `grader_cases`, `students`, `class_access_codes`, `teacher_class_code_vault`, `user_roles`, `get_vault_status`, `teacher_get_class_overview`, `teacher_get_class_progress`, and `teacher_get_roster` all returned HTTP `401` (`42501 permission denied`).
- **Supabase Security Advisors:** `0` `ERROR` lints (`3` baseline expected `WARN` lints only; `0` RLS issues, `0` mutable `search_path` warnings).

---

## 6. Remaining Non-Blocking Operational Items

1. **Optional physical purge of deactivated synthetic QA rows (requires interactive confirmation for `DELETE`):**  
   Because `supabase_mcp` `execute_sql` requires interactive user confirmation for destructive `DELETE` statements, the temporary QA rows were cleanly deactivated/revoked via `UPDATE` so production displays `0` active students, `0` leaderboard entries, and `0` active QA codes. When convenient in the Supabase SQL Editor (`zyplkmcsyuszichysxvf`), run the following surgical cleanup to physically remove the deactivated QA rows:
   ```sql
   DELETE FROM public.competitive_audit_log WHERE student_id = '1e627d6f-d10b-46a0-860f-43681bbb2850';
   DELETE FROM public.students WHERE id = '1e627d6f-d10b-46a0-860f-43681bbb2850' AND student_no = 'QARELEASE01';
   DELETE FROM public.class_access_codes WHERE id = '60a3ba50-5eda-4afa-8e74-202639cafc51' AND active = false;
   ```
   (`students` cascades `ON DELETE CASCADE` to all child QA `reward_claims`, `attempts`, `player_progress`, `league_evidence`, `class_memberships`, and `class_guest_grants`.)

2. **Optional Phase D retirement of 6 zero-reference legacy W1–W2 answer keys:**  
   Phase A intentionally retained `6` obsolete W1–W2 `teacher_answer_keys` (`261` vs `255`) and `3` obsolete `grader_cases` (`134` vs `131`) for additive safety. They have zero student references and can be retired anytime via the guarded zero-reference Phase D cleanup SQL.
