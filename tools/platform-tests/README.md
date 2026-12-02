# PyQuest Arena — Multi-Course Platform Verification Suite

Located outside `pyquest/` so test harnesses, local PostgreSQL stubs, and mock backends are never published with the public web app. Contains **zero** real answers, reference solutions, hidden test expectations, class codes, or credentials.

## Quick Run (All Suites)

```bash
# 1. Real local PostgreSQL 16 schema, idempotency, RLS, Step 2 identity, Step 3 checkpoints/pacing,
#    Step 4 review-access, Step 5 write_tests/refactor/diagnostic, Step 6 DSA labs & Step 7 Term Projects RPC tests
PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" bash tools/platform-tests/db-sql/run.sh

# 2. Multi-course private reference-solution & negative-case verifier (CP2 + DSA by default;
#    optional `--course cp2|dsa`; skips cleanly with exit 0 when gitignored pyquest/.private/* files are absent in public CI)
PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" node tools/platform-tests/verify-pack-solutions.mjs

# 3. Offline deterministic Step 7 Term Projects variant generator (40 regular + 5 unseen data-drop variants per step;
#    writes gitignored pyquest/.private/project-variants-seed.sql & optionally rebuilds platform-migration.sql)
node tools/platform-tests/generate-project-variants.mjs --seed-only

# 4. Platform-wide security, minimal-shell, zero-leakage, git-hygiene & SQL integrity scan (Steps 1–7)
node tools/platform-tests/security-scan.mjs

# 5. Multi-course pack & curriculum validator (cp1, cp2, dsa + Step 3 4-part weekly rule, Step 5 write_tests/refactor,
#    Step 6 build_structure/trace_structure/measure_ops, Step 7 24 term projects / 132 steps & inClassSchedule, DSA isolation & vault parity)
node tools/platform-tests/curriculum-validator.mjs

# 6. Step 1 multi-course platform smoke suite (Course Home, direct links, DSA isolation, switcher)
node tools/platform-tests/platform-smoke.mjs

# 7. Comprehensive Step 1–7 Playwright E2E suite (Suites 1–13: PIN/Google/Both, Lab-PC isolation,
#    Account Linking, Teacher Class List, Step 3 "Next for you", strict calendar locks, 4-part tabs,
#    zero-ranking #progress, server-graded #checkpoint-2, Teacher Calendar/Policy & Pacing/Grades + CSVs,
#    Step 4 Cross-Course Review Access, Prerequisite Jump/Return & Teacher Review Access/Activity Tracking,
#    Step 5 CP2 Weeks 1–4, Placement Diagnostic, write_tests, refactor, Pipeline Builder & Spring CP2 Fixes,
#    Step 6 DSA Weeks 1–4, BUILD/WATCH/MEASURE, Algorithm Arena, Graph Quest, Warm-Up Diagnostic, Classes Primer & Spring DSA Plan,
#    Step 7 Student Project Lab, Weekly In-Class Schedule, Live Data Drops & Teacher Mode "Projects" Tab + CSV)
node tools/platform-tests/e2e-platform.mjs

# 8. Step 8 Full-Platform Spring Term Dry Run (REAL local PostgreSQL 16 + local PostgREST RPC bridge +
#    REAL Playwright Chromium + local Python 3 PQ_HARNESS; uses pyquest/.private/platform-migration.sql
#    when present or falls back cleanly to pyquest/supabase-schema.sql + synthetic CI vault)
PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" node tools/platform-tests/spring-dryrun.mjs
```

## Suite Details

1. **`db-sql/run.sh`** (`db-sql/{supabase-stub.sql,platform-scenarios.sql,expected.txt}`)
   - Auto-detects PostgreSQL 16 binaries (`/opt/homebrew/opt/postgresql@16/bin`, `PGBIN`, or `PATH`).
   - Boots a throwaway local PostgreSQL cluster, applies `pyquest/supabase-schema.sql` **twice** to prove 100% idempotency, runs 233 behavioral & security assertions (`platform-scenarios.sql` — 87 Step 2 + 51 Step 3 + 41 Step 4 + 15 Step 5 + 14 Step 6 + 25 Step 7 covering calendar holidays/exam weeks/overrides, review-mode checkpoint block, strict week lock, anti-tamper server checkpoint grading, variant rotation, dynamic late penalties, excuse/drop-lowest recomputation, ungraded placement diagnostics, teacher pacing grid, `review_activity` tracking & `record_review_activity` grant enforcement, `teacher_get_review_grants` recommended defaults & activity rollups, cross-course league/progress/roster isolation, account-link merge / roster-delete cleanup, Step 5 `write_tests` & `refactor` grading, Step 6 `build_structure` / `trace_structure` / `measure_ops` grading & ungraded `dsa-diag-warmup`, and Step 7 Section 28 term project definitions/variants, balanced random project assignment, fixed variant isolation, server-graded steps with late=0/recorded-done, fair demo draws & absent redraw without penalty, unseen data drops with elapsed timing & live-change grading, mandatory final live presentation pass gate, review-mode blocking, account-link merge & roster-delete cleanup), and diffs output against `expected.txt`.
   - Never touches any remote Supabase project.

2. **`verify-pack-solutions.mjs`** *(Node 20+ + Python 3 + local PostgreSQL 16)*
   - Reusable private-solution & negative-case verifier running ALL available courses (`cp2` + `dsa` by default, or filtered with `--course cp2|dsa`) shipping gitignored `pyquest/.private/<course>-reference-solutions.json` alongside `pyquest/.private/platform-migration.sql`.
   - Exits cleanly (`0`) with a `[SKIP]` note if private files are absent (e.g., in public CI), and runs full verification locally whenever present.
   - Boots a throwaway local PostgreSQL 16 cluster with `platform-migration.sql`, extracts the real Python `PQ_HARNESS` (`run_harness`, `run_write_tests`, `analyze`, `trace_structure`, `measure_ops`) directly from `pyquest/engine/pyquest-core.js`, and verifies:
     - **CP2 (105 checks)**: **85/85** positive reference solutions (`quiz`, `code`, `bug`, `refactor`, `write_tests`, `decompose`), **13/13** negative checks (`assert True`/`assert False` for every `write_tests` item; messy starter with spoofed `"PASS"` for every `refactor` item), ungraded placement diagnostic (`cp2-diag-cp1`), vault parity (`85 AK / 42 GC`), and **4/4** weekly checkpoints (`W1–W4`).
     - **DSA (126 checks)**: **82/82** positive reference solutions (`quiz`, `code`, `build_structure`, `trace_structure_quiz`, `trace_structure_fix`, `measure_ops`), **16/16** negative checks (every op-budget / beat-the-reference naive starter exceeds `max_ops`, wrong growth class rejected for every `measure_ops` item, every broken pointer/bounds `trace_structure_fix` starter fails), **21/21** real-object `trace_structure`/`watchDriver` checks, ungraded CP1+CP2 warm-up diagnostic (`dsa-diag-warmup`), vault parity (`82 AK / 39 GC`), and **4/4** weekly checkpoints (`W1–W4`).
   - Never prints answer strings, reference solutions, or mutant source code to stdout.

3. **`generate-project-variants.mjs`** *(Node 20+ built-ins only)*
   - Deterministic offline FNV-1a + `mulberry32` PRNG variant generator producing domain-authentic datasets, intentional hidden faults, and schema-validated server-only `expected_output` values for all **24 term projects** (`12` CP2 × `6` steps = `72` steps; `12` DSA × `5` steps = `60` steps; `132` step groups total).
   - Generates **5,940 `project_step_variants`** (**5,280** regular variants `0..39` + **660** unseen data-drop variants `40..44`, exact `40 + 5` per step) into gitignored `pyquest/.private/project-variants-seed.sql` (and optionally rebuilds gitignored `pyquest/.private/platform-migration.sql` with `--rebuild-migration`).
   - Zero expected outputs or fault summaries are ever written to tracked public files.

4. **`security-scan.mjs`** *(Node 20+ built-ins only)*
   - Verifies `git diff main -- fall/cp1/ aa/` is empty (zero edits to legacy courses) and confirms `pyquest/.private/platform-migration.sql` is gitignored (`git check-ignore`) and untracked (`git ls-files`).
   - Syntax-checks every `.js` file and inline HTML `<script>` under `pyquest/` (including `engine/review-bridge.js`, `engine/dsa-labs.js`, `engine/project-lab.js`, `packs/cp2/projects-catalog.js`, `packs/dsa/projects-catalog.js`, and `packs/dsa/algo-arena.js`), verifies all 4 entry shells (`/`, `/cp1/`, `/cp2/`, `/dsa/`) load zero app/pack/pacing/review-bridge/dsa-labs/project-lab/projects-catalog/algo-arena code before access, verifies frozen non-writable globals (`PQReviewBridge`, `PQDsaLabs`, `PQDsaArena`, `PQProjectLab`, `PQ_CP2_PROJECTS`, `PQ_DSA_PROJECTS`, `PQCloud` Step 7 wrappers, `PQTeacher.renderReviewAccess` & `PQTeacher.renderProjectManager`), verifies `packs/dsa/algo-arena.js` contains zero AA Cloudflare board/banner scripts, and scans every tracked file under `pyquest/` for zero answers, solutions, hidden tests, `expected_output`, `fault_summary`, `expected_growth_class`, class codes, service-role keys, legacy Fall CP1 Supabase IDs, or prohibited surveillance patterns.
   - Audits `pyquest/supabase-schema.sql`: all **34** tables use `IF NOT EXISTS`, enable RLS, and grant zero `anon` privileges; **22** sensitive tables (including all 6 Step 7 project tables) are write-locked; `public.students` & `pin_hash` are never selectable by `anon`/`authenticated`; `diagnostic_results` enforces `counts_toward_grade = false`; every `SECURITY DEFINER` function (`86/86`) sets `search_path = ''`; all **36** teacher/auth-only RPCs (including all 9 Step 7 teacher RPCs) deny `anon`; all **27** guest+auth RPCs (including all 4 Step 7 student RPCs) are granted to `anon, authenticated`; all **9** Step 3 & Step 7 private helpers are revoked from all client roles; zero client `p_now` clock spoofing across all **21** Step 3 & Step 7 RPCs; `get_my_project_status` & `get_project_step_dataset` never reference or project `expected_output` or `fault_summary`; and Step 5/6/7 server grading RPCs are authoritatively verified.

5. **`curriculum-validator.mjs`** *(Node 20+ built-ins only)*
   - Dynamically loads `pyquest/packs/registry.js` and validates **every registered course pack** (`cp1`, `cp2`, `dsa`, and future packs).
   - Verifies manifest structure, 14-week syllabus metadata (`examWeight` sum == 100), strict DAG prerequisites, globally unique item IDs (`cp1` IDs unchanged; non-`cp1` items prefixed `<course_id>-`), zero answer/hidden-test/mutant/growth-class/`expected_output`/`fault_summary` leakage in item, diagnostic, and project catalog objects, required item fields, Step 5 (`write_tests`, `refactor`, ungraded diagnostic) & Step 6 (`build_structure`, `trace_structure`, `measure_ops`) schemas, strict DSA isolation (includes `"Project Lab"` nav entry with zero Bug Hunt / CodeBots / Sensor Project in nav, modes, or items), Step 7 CP2 (`12 projects × 6 steps = 72 steps`, `5 h / week` `inClassSchedule`) & DSA (`12 projects × 5 steps = 60 steps`, `3 h / week` `inClassSchedule`) term project catalogs (exact `1..12` numbering, unique slugs, valid `due_week` & `outputKeys`, frozen globals, `project_definitions` vault parity), and 100% private vault parity for built packs (`cp1`: `597 AK / 270 GC`; `cp2`: `85 AK / 42 GC`; `dsa`: `82 AK / 39 GC`) against `pyquest/.private/platform-migration.sql` (without printing secrets).
   - **Step 3 4-Part Content Rule**: For every built week (`>= 1` item) in non-`cp1` packs (explicitly verified on `cp2` W1–W4 and `dsa` W1–W4), enforces `week`/`part`/non-empty `skills` on every item, all 4 parts (`CORE`/`PRACTICE`/`CHALLENGE`/`CHECKPOINT`), sufficient `CORE` (`>= 3` items or `>= 60` min), and randomised `CHECKPOINT` variants (`>= 2` variants / randomised pool). Empty stub weeks (0 items) are skipped until populated; `cp1` copy pack gaps are reported as non-blocking warnings. Includes built-in synthetic self-tests asserting broken non-`cp1` weeks FAIL and complete 4-part weeks PASS.

6. **`platform-smoke.mjs`** *(Node 20+ + Playwright Chromium)*
   - Runs Step 1 hard-rule safety checks, original CP1 regression (`tools/pyquest-tests/security-scan.mjs`), and browser checks across Course Home, single-course auto-enter, direct course bookmarks, DSA isolation, and Teacher Mode Course Switcher.

7. **`e2e-platform.mjs`** *(Node 20+ + Playwright Chromium)*
   - Serves the repo strictly under `/courses/` on a local HTTP server with a stateful mock Supabase backend (plus a local real Python 3 `PQ_HARNESS` bridge for deterministic offline Step 6 & Step 7 execution).
   - **Suites 1–5 (Steps 1–2)**: Static entry points (with pre-access lazy-load guard incl. `/engine/project-lab.js`), class sign-in methods (`pin` with live lockout timer & shared-IP isolation, `google` with exact OAuth `redirect_to` preservation, `both`), lab-PC guest scrubbing & per-course `localStorage` isolation, PIN sign-out flush, bidirectional `#profile` Account Linking (`Google <-> PIN`), and Teacher Mode Class Access (Course Switcher, Create Class, Sign-in Method, Class List import, `New PIN`, Print PIN slips, formula-safe PINs/Results CSVs, `DELETE` class list cleanup).
   - **Suite 6 (Step 3 Student)**: `"Next for you"` card & 5-tier priority ordering, strict calendar lock enforcement (locked Week 3 open date & route blocking; fast student stays in unlocked Week 2 `CHALLENGE`), 4-part weekly tabs (`CORE`/`PRACTICE`/`CHALLENGE`/`CHECKPOINT`), zero-ranking Student Weekly Progress (`#progress`), and server-graded Checkpoint runner (`#checkpoint-2` Variant 2, zero client score in payload, server-returned score & misconception recording).
   - **Suite 7 (Step 3 Teacher)**: `"Pacing & Grades"` (Student × Week grid, Excuse/Unexcuse with server-recalculated grade `40% <-> 80%`, Who Is Behind, Most Common Mistakes, Diagnostic Results per Skill, Review Activity, UTF-8 BOM formula-safe Pacing & Grades CSV) and `"Calendar & Policy"` (edit & save calendar and checkpoint grading policy via RPCs).
   - **Suite 8 (Step 4 Student Cross-Course Review Access & Prerequisite Jump/Return)**: Course Home separation (`"Your courses"` DSA vs `"Review"` CP1/CP2 with `"Practice only · All built weeks unlocked"`), CP1 Review Mode (banner, all 14 built weeks unlocked, hidden `CHECKPOINT`/grades, `"Review practice is not shown in this course's league"` on `#league`, `:cp1` vs `:dsa` `localStorage` isolation), CP2 Review Mode showing the 4 built weeks (`W1`–`W4`, hiding unbuilt Weeks 5–14 with `"Showing built weeks only. More weeks appear as they are added."`), and DSA diagnostic (`cp1:lists`) + repeated-failure prerequisite jump into CP1 (`"Reviewing Lists for DSA"` return bar, `record_review_activity` on open & solve, post-solve `"Ready to go back?"` clean return to DSA).
   - **Suite 9 (Step 4 Teacher Mode Review Access & Activity Tracking)**: `"Pacing & Grades"` `"Manage review access"` jump directly to `#teacher` `"Review Access"`, DSA recommended grants (`CP1`, `CP2`), per-course toggle via `teacher_set_review_grant`, `"Enable recommended"`, 4 KPI cards, Top Revisited Prerequisite Skills, and 7-column per-student review activity table with search filtering.
   - **Suite 10 (Step 5 CP2 Weeks 1–4, Placement Diagnostic, `write_tests`, `refactor`, Pipeline Builder & Spring CP2 Fixes)**: CP2 Campaign & Week 1 (`"Build larger programs"`, Weeks 1–4 ready cards, `"CP1 Placement Check (Not graded)"` banner, 4-part tabs), completing `#diagnostic` (`counts_toward_grade = false`, 0 grade impact, weak `cp1:*` skills routing into `"Next for you"` CP1 review suggestion), opening CP2 `"write_tests"` (Function Contract card & Test Coverage / Mutant Catch Board), `"refactor"` (Code Quality Checklist / `qualityGoals`), `#decompose` Pipeline Builder (CP2 Week 3 missions), plus Spring CP2 HTML checks (`CP2_Course_Dashboard.html` `#week-4` & `W01..W14` non-blank panels; `CP2_Syllabus.html` `Istanbul Health and Technology University (ISTUN)` footer & zero bare `Istanbul University`).
   - **Suite 11 (Step 6 DSA Weeks 1–4, BUILD / WATCH / MEASURE, Algorithm Arena, Graph Quest, Diagnostic, Classes Primer & Spring DSA Plan)**: DSA Campaign & Week 1 (`"Think algorithmically"`, zero Bug Hunt / CodeBots / Sensor Project in nav, Weeks 1–4 ready cards, frozen non-writable `PQDsaLabs` & `PQDsaArena`, W1 4-part tabs incl. `dsa-w01-onboard` & `dsa-w01-classes-1` Python Classes Primer), completing `#diagnostic` (`dsa-diag-warmup`, `counts_toward_grade = false`, 0 grade impact, weak skills routing to BOTH CP1 & CP2 review), `#structure-lab` (BUILD), `#trace-it` (WATCH real Python object SVG diagram + step scrubber), `#complexity-lab` (MEASURE real `count_ops` SVG chart + Big-O buttons & op-budget line), `#algo-arena` (Sorting Arena, Stack/Queue Command Centre, Hash Depot `m=11` + `DEL` tombstones, BST Sandbox), `#graph-quest` (Week 12 unlock notice), plus Spring DSA HTML checks (`DSA_Course_Dashboard.html` `W01..W14` non-empty, zero `time.time()`, zero AA overlap; `DSA_Syllabus.html` ISTUN footer, zero bare `Istanbul University`).
   - **Suite 12 (Step 7 Student Project Lab & Weekly In-Class Schedule)**: Course Home displays CP2 (`5 h / week`) and DSA (`3 h / week`) schedules on enrolled cards and hides them on review cards; CP2 & DSA `#projects` assigned workspaces render project header, fixed variant badge, `30% / 30% / 40%` policy pill, weekly steps with calendar due dates, `"Load My Dataset"` (`get_project_step_dataset`), `"Submit Step to Server"` (`submit_project_step` via real Python `PQ_HARNESS`), `"My Random In-Class Demos"` (own `0/2`–`2/2` scores & notes only), **Live Data Drop** alert + timer + live output submission (`submit_project_data_drop`) + `"Live change"` display, and Server Project Grade card with mandatory final pass gate; review-only students visiting CP2 `#projects` see a plain enrolled-only notice with zero graded submit controls.
   - **Suite 13 (Step 7 Teacher Mode `"Projects"` Tab)**: CP1 shows plain CP2/DSA notice; CP2 & DSA render Policy Editor (`30/30/40` + late `0%` + final pass toggle + Save), `"Assign Projects by Random Draw"`, `"Draw N students"` fair demo drawer (`0`/`1`/`2` rubric + note + `"Mark Absent & Redraw"`), Live Data Drop (`"Release Unseen Dataset"`, live change `Yes`/`Partly`/`No`, Pass/Fail gate save), Student × Project Steps Grid (`PASS` vs `FAIL (Final required)`), and **Download Project Grades CSV** (UTF-8 BOM + formula-injection neutralization).
   - Optional visual screenshots (always point outside the git repository):
     ```bash
     node tools/platform-tests/e2e-platform.mjs --screenshots-dir /tmp/pyquest-step7-shots
     ```

8. **`spring-dryrun.mjs`** *(Step 8 Full-Platform Spring Term Dry Run — REAL PostgreSQL 16 + Playwright Chromium + Python 3)*
   - Boots a throwaway local PostgreSQL 16 cluster (`supabase-stub.sql` + `pyquest/.private/platform-migration.sql`, or falls back cleanly to `pyquest/supabase-schema.sql` + minimal synthetic CI test vault when `.private/` is absent or `--force-synthetic` is passed) and never touches CP1's live Supabase project or any remote backend.
   - Runs a local Node HTTP server on `127.0.0.1` serving `/courses/*` static files alongside a PostgREST-compatible RPC/table bridge (`/rest/v1/rpc/<fn>`, `/rest/v1/<table>`, `/auth/v1/*`) executing EVERY browser `PQCloud` call directly against real PostgreSQL 16 under `SET LOCAL ROLE anon|authenticated`, `request.jwt.claims` / `request.jwt.claim.sub` / `request.jwt.claim.role`, and shared lab-IP `request.headers` (`198.51.100.42`).
   - Executes the complete Spring Term instructor + student scenario live in Playwright Chromium:
     - **Cast**: 1 Google Teacher, 1 `'pin'` CP2 class, 1 `'pin'` DSA class, 1 `'google'` CP1 test class, 1 dual-enrolled student (`2026901` with ONE shared bcrypt PIN across CP2 & DSA + CP1 review access), plus formula-injection, Turkish Unicode, and lockout peers.
     - **Verified end-to-end against real PG16**: Course Home (`"Your courses"` = CP2 `5 h / week` & DSA `3 h / week`; `"Review"` = CP1 practice only, no schedule), direct course links (`/cp2/`, `/dsa/`, `/cp1/`) with 0 console/page/404 errors, Google OAuth `redirect_to` preservation across all 4 entry URLs + CP1 Google enrollment, shared-IP PIN lockout isolation & shared PIN across CP2/DSA, separate per-course XP & strict CP1 League/Teacher exclusion of review students, strict W1–W2 open / W3+ locked calendar vs CP1 14-week review unlock, server-graded CP2/DSA checkpoints in `public.grades` + Teacher Excuse immediate recalculation, ungraded placement diagnostic (`counts_toward_grade = false`) -> `"Next for you"` CP1 review jump/return -> PG16 `record_review_activity` visible in Teacher `"Review Access"` & `"Pacing & Grades"`, Term Projects end-to-end against real 5,940 variants (fixed variant `0..39`, zero `expected_output`/`fault_summary` leakage, step submit, fair demo `2/2`, unseen Final Data Drop `variant >= 40`, live output + live change + Pass/Fail gate -> exact server grade), and UTF-8 BOM + formula-safe PINs, Pacing & Grades, and Project Grades CSV exports.
   - Usage:
     ```bash
     PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" node tools/platform-tests/spring-dryrun.mjs
     # Optional screenshots (always point outside the git repository) and synthetic CI fallback test:
     PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" node tools/platform-tests/spring-dryrun.mjs --screenshots-dir /tmp/pyquest-step8-shots
     PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" node tools/platform-tests/spring-dryrun.mjs --force-synthetic
     ```
