# PyQuest Arena — Multi-Course Platform Verification Suite

Located outside `pyquest/` so test harnesses, local PostgreSQL stubs, and mock backends are never published with the public web app. Contains **zero** real answers, reference solutions, hidden test expectations, class codes, or credentials.

## Quick Run (All Suites)

```bash
# 1. Real local PostgreSQL 16 schema, idempotency, RLS, Step 2 identity, Step 3 checkpoints/pacing,
#    Step 4 review-access, Step 5 write_tests/refactor/diagnostic & Step 6 DSA build_structure/trace_structure/measure_ops RPC tests
PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" bash tools/platform-tests/db-sql/run.sh

# 2. Multi-course private reference-solution & negative-case verifier (CP2 + DSA by default;
#    optional `--course cp2|dsa`; skips cleanly with exit 0 when gitignored pyquest/.private/* files are absent in public CI)
PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH" node tools/platform-tests/verify-pack-solutions.mjs

# 3. Platform-wide security, minimal-shell, zero-leakage, git-hygiene & SQL integrity scan (Steps 1–6)
node tools/platform-tests/security-scan.mjs

# 4. Multi-course pack & curriculum validator (cp1, cp2, dsa + Step 3 4-part weekly rule, Step 5 write_tests/refactor,
#    Step 6 build_structure/trace_structure/measure_ops, DSA mode isolation & vault parity)
node tools/platform-tests/curriculum-validator.mjs

# 5. Step 1 multi-course platform smoke suite (Course Home, direct links, DSA isolation, switcher)
node tools/platform-tests/platform-smoke.mjs

# 6. Comprehensive Step 1–6 Playwright E2E suite (PIN/Google/Both, Lab-PC isolation,
#    Account Linking, Teacher Class List, Step 3 "Next for you", strict calendar locks, 4-part tabs,
#    zero-ranking #progress, server-graded #checkpoint-2, Teacher Calendar/Policy & Pacing/Grades + CSVs,
#    Step 4 Cross-Course Review Access, Prerequisite Jump/Return & Teacher Review Access/Activity Tracking,
#    Step 5 CP2 Weeks 1–4, Placement Diagnostic, write_tests, refactor, Pipeline Builder & Spring CP2 Fixes,
#    Step 6 DSA Weeks 1–4, BUILD/WATCH/MEASURE, Algorithm Arena, Graph Quest, Warm-Up Diagnostic, Classes Primer & Spring DSA Plan)
node tools/platform-tests/e2e-platform.mjs
```

## Suite Details

1. **`db-sql/run.sh`** (`db-sql/{supabase-stub.sql,platform-scenarios.sql,expected.txt}`)
   - Auto-detects PostgreSQL 16 binaries (`/opt/homebrew/opt/postgresql@16/bin`, `PGBIN`, or `PATH`).
   - Boots a throwaway local PostgreSQL cluster, applies `pyquest/supabase-schema.sql` **twice** to prove 100% idempotency, runs 208 behavioral & security assertions (`platform-scenarios.sql` — 87 Step 2 + 51 Step 3 + 41 Step 4 + 15 Step 5 + 14 Step 6 covering calendar holidays/exam weeks/overrides, review-mode checkpoint block, strict week lock, anti-tamper server checkpoint grading, variant rotation, dynamic late penalties, excuse/drop-lowest recomputation, ungraded placement diagnostics, teacher pacing grid, `review_activity` tracking & `record_review_activity` grant enforcement, `teacher_get_review_grants` recommended defaults & activity rollups, cross-course league/progress/roster isolation, account-link merge / roster-delete cleanup, Step 5 `write_tests` & `refactor` grading, and Step 6 `build_structure` / `trace_structure` / `measure_ops` registration, secret-stripped `get_activity_test_harness`, authoritative `measure_ops` growth-class + `max_ops` budget + anti-spoof grading, `grade_quiz_answer` for `trace_structure`, DSA weekly checkpoints combining class hidden tests + growth-class + `measure_ops`, and ungraded `dsa-diag-warmup` diagnostic zero-grade-impact verification), and diffs output against `expected.txt`.
   - Never touches any remote Supabase project.

2. **`verify-pack-solutions.mjs`** *(Node 20+ + Python 3 + local PostgreSQL 16)*
   - Reusable private-solution & negative-case verifier running ALL available courses (`cp2` + `dsa` by default, or filtered with `--course cp2|dsa`) shipping gitignored `pyquest/.private/<course>-reference-solutions.json` alongside `pyquest/.private/platform-migration.sql`.
   - Exits cleanly (`0`) with a `[SKIP]` note if private files are absent (e.g., in public CI), and runs full verification locally whenever present.
   - Boots a throwaway local PostgreSQL 16 cluster with `platform-migration.sql`, extracts the real Python `PQ_HARNESS` (`run_harness`, `run_write_tests`, `analyze`, `trace_structure`, `measure_ops`) directly from `pyquest/engine/pyquest-core.js`, and verifies:
     - **CP2 (105 checks)**: **85/85** positive reference solutions (`quiz`, `code`, `bug`, `refactor`, `write_tests`, `decompose`), **13/13** negative checks (`assert True`/`assert False` for every `write_tests` item; messy starter with spoofed `"PASS"` for every `refactor` item), ungraded placement diagnostic (`cp2-diag-cp1`), vault parity (`85 AK / 42 GC`), and **4/4** weekly checkpoints (`W1–W4`).
     - **DSA (126 checks)**: **82/82** positive reference solutions (`quiz`, `code`, `build_structure`, `trace_structure_quiz`, `trace_structure_fix`, `measure_ops`), **16/16** negative checks (every op-budget / beat-the-reference naive starter exceeds `max_ops`, wrong growth class rejected for every `measure_ops` item, every broken pointer/bounds `trace_structure_fix` starter fails), **21/21** real-object `trace_structure`/`watchDriver` checks, ungraded CP1+CP2 warm-up diagnostic (`dsa-diag-warmup`), vault parity (`82 AK / 39 GC`), and **4/4** weekly checkpoints (`W1–W4`).
   - Never prints answer strings, reference solutions, or mutant source code to stdout.

3. **`security-scan.mjs`** *(Node 20+ built-ins only)*
   - Verifies `git diff main -- fall/cp1/ aa/` is empty (zero edits to legacy courses) and confirms `pyquest/.private/platform-migration.sql` is gitignored (`git check-ignore`) and untracked (`git ls-files`).
   - Syntax-checks every `.js` file and inline HTML `<script>` under `pyquest/` (including `engine/review-bridge.js`, `engine/dsa-labs.js`, `packs/cp2/bank-w01-w04.js`, `packs/dsa/bank-w01-w04.js`, and `packs/dsa/algo-arena.js`), verifies all 4 entry shells (`/`, `/cp1/`, `/cp2/`, `/dsa/`) load zero app/pack/pacing/review-bridge/dsa-labs/algo-arena code before access, verifies frozen non-writable globals (`PQReviewBridge`, `PQDsaLabs`, `PQDsaArena`, `PQTeacher.renderReviewAccess`, etc.), verifies `packs/dsa/algo-arena.js` contains zero AA Cloudflare board/banner scripts, and scans every tracked file under `pyquest/` for zero answers, solutions, hidden tests, `expected_growth_class`, class codes, service-role keys, legacy Fall CP1 Supabase IDs, or prohibited surveillance patterns.
   - Audits `pyquest/supabase-schema.sql`: all 28 tables use `IF NOT EXISTS`, enable RLS, and grant zero `anon` privileges; 16 sensitive tables are write-locked; `public.students` & `pin_hash` are never selectable by `anon`/`authenticated`; `diagnostic_results` enforces `counts_toward_grade = false`; every `SECURITY DEFINER` function sets `search_path = ''`; all 27 teacher/auth-only RPCs deny `anon`; all 23 guest+auth RPCs are granted to `anon, authenticated`; Step 3 private helpers are revoked from all client roles; zero client `p_now` clock spoofing or client-side grade trust; Step 5 `write_tests` / `refactor` and Step 6 `measure_ops` / `trace_structure` harness secret-stripping & authoritative server grading are verified.

4. **`curriculum-validator.mjs`** *(Node 20+ built-ins only)*
   - Dynamically loads `pyquest/packs/registry.js` and validates **every registered course pack** (`cp1`, `cp2`, `dsa`, and future packs).
   - Verifies manifest structure, 14-week syllabus metadata (`examWeight` sum == 100), strict DAG prerequisites, globally unique item IDs (`cp1` IDs unchanged; non-`cp1` items prefixed `<course_id>-`), zero answer/hidden-test/mutant/growth-class leakage in item & diagnostic objects, required item fields, Step 5 (`write_tests`, `refactor`, ungraded diagnostic) & Step 6 (`build_structure`, `trace_structure`, `measure_ops`) schemas, strict DSA isolation (zero Bug Hunt / CodeBots / Sensor Project in nav, modes, or items), and 100% private vault parity for built packs (`cp1`: `597 AK / 270 GC`; `cp2`: `85 AK / 42 GC`; `dsa`: `82 AK / 39 GC`) against `pyquest/.private/platform-migration.sql` (without printing secrets).
   - **Step 3 4-Part Content Rule**: For every built week (`>= 1` item) in non-`cp1` packs (explicitly verified on `cp2` W1–W4 and `dsa` W1–W4), enforces `week`/`part`/non-empty `skills` on every item, all 4 parts (`CORE`/`PRACTICE`/`CHALLENGE`/`CHECKPOINT`), sufficient `CORE` (`>= 3` items or `>= 60` min), and randomised `CHECKPOINT` variants (`>= 2` variants / randomised pool). Empty stub weeks (0 items) are skipped until populated; `cp1` copy pack gaps are reported as non-blocking warnings. Includes built-in synthetic self-tests asserting broken non-`cp1` weeks FAIL and complete 4-part weeks PASS.

5. **`platform-smoke.mjs`** *(Node 20+ + Playwright Chromium)*
   - Runs Step 1 hard-rule safety checks, original CP1 regression (`tools/pyquest-tests/security-scan.mjs`), and browser checks across Course Home, single-course auto-enter, direct course bookmarks, DSA isolation, and Teacher Mode Course Switcher.

6. **`e2e-platform.mjs`** *(Node 20+ + Playwright Chromium)*
   - Serves the repo strictly under `/courses/` on a local HTTP server with a stateful mock Supabase backend (plus a local real Python 3 `PQ_HARNESS` bridge for deterministic offline Step 6 execution).
   - **Suites 1–5 (Steps 1–2)**: Static entry points, class sign-in methods (`pin` with live lockout timer & shared-IP isolation, `google` with exact OAuth `redirect_to` preservation, `both`), lab-PC guest scrubbing & per-course `localStorage` isolation, PIN sign-out flush, bidirectional `#profile` Account Linking (`Google <-> PIN`), and Teacher Mode Class Access (Course Switcher, Create Class, Sign-in Method, Class List import, `New PIN`, Print PIN slips, formula-safe PINs/Results CSVs, `DELETE` class list cleanup).
   - **Suite 6 (Step 3 Student)**: `"Next for you"` card & 5-tier priority ordering, strict calendar lock enforcement (locked Week 3 open date & route blocking; fast student stays in unlocked Week 2 `CHALLENGE`), 4-part weekly tabs (`CORE`/`PRACTICE`/`CHALLENGE`/`CHECKPOINT`), zero-ranking Student Weekly Progress (`#progress`), and server-graded Checkpoint runner (`#checkpoint-2` Variant 2, zero client score in payload, server-returned score & misconception recording).
   - **Suite 7 (Step 3 Teacher)**: `"Pacing & Grades"` (Student × Week grid, Excuse/Unexcuse with server-recalculated grade `40% <-> 80%`, Who Is Behind, Most Common Mistakes, Diagnostic Results per Skill, Review Activity, UTF-8 BOM formula-safe Pacing & Grades CSV) and `"Calendar & Policy"` (edit & save calendar and checkpoint grading policy via RPCs).
   - **Suite 8 (Step 4 Student Cross-Course Review Access & Prerequisite Jump/Return)**: Course Home separation (`"Your courses"` DSA vs `"Review"` CP1/CP2 with `"Practice only · All built weeks unlocked"`), CP1 Review Mode (banner, all 14 built weeks unlocked, hidden `CHECKPOINT`/grades, `"Review practice is not shown in this course's league"` on `#league`, `:cp1` vs `:dsa` `localStorage` isolation), CP2 Review Mode showing the 4 built weeks (`W1`–`W4`, hiding unbuilt Weeks 5–14 with `"Showing built weeks only. More weeks appear as they are added."`), and DSA diagnostic (`cp1:lists`) + repeated-failure prerequisite jump into CP1 (`"Reviewing Lists for DSA"` return bar, `record_review_activity` on open & solve, post-solve `"Ready to go back?"` clean return to DSA).
   - **Suite 9 (Step 4 Teacher Mode Review Access & Activity Tracking)**: `"Pacing & Grades"` `"Manage review access"` jump directly to `#teacher` `"Review Access"`, DSA recommended grants (`CP1`, `CP2`), per-course toggle via `teacher_set_review_grant`, `"Enable recommended"`, 4 KPI cards, Top Revisited Prerequisite Skills, and 7-column per-student review activity table with search filtering.
   - **Suite 10 (Step 5 CP2 Weeks 1–4, Placement Diagnostic, `write_tests`, `refactor`, Pipeline Builder & Spring CP2 Fixes)**: CP2 Campaign & Week 1 (`"Build larger programs"`, Weeks 1–4 ready cards, `"CP1 Placement Check (Not graded)"` banner, 4-part tabs), completing `#diagnostic` (`counts_toward_grade = false`, 0 grade impact, weak `cp1:*` skills routing into `"Next for you"` CP1 review suggestion), opening CP2 `"write_tests"` (Function Contract card & Test Coverage / Mutant Catch Board), `"refactor"` (Code Quality Checklist / `qualityGoals`), `#decompose` Pipeline Builder (CP2 Week 3 missions), plus Spring CP2 HTML checks (`CP2_Course_Dashboard.html` `#week-4` & `W01..W14` non-blank panels; `CP2_Syllabus.html` `Istanbul Health and Technology University (ISTUN)` footer & zero bare `Istanbul University`).
   - **Suite 11 (Step 6 DSA Weeks 1–4, BUILD / WATCH / MEASURE, Algorithm Arena, Graph Quest, Diagnostic, Classes Primer & Spring DSA Plan)**: DSA Campaign & Week 1 (`"Think algorithmically"`, zero Bug Hunt / CodeBots / Sensor Project in nav, Weeks 1–4 ready cards, frozen non-writable `PQDsaLabs` & `PQDsaArena`, W1 4-part tabs incl. `dsa-w01-onboard` & `dsa-w01-classes-1` Python Classes Primer), completing `#diagnostic` (`dsa-diag-warmup`, `counts_toward_grade = false`, 0 grade impact, weak skills routing to BOTH CP1 & CP2 review), `#structure-lab` (BUILD), `#trace-it` (WATCH real Python object SVG diagram + step scrubber), `#complexity-lab` (MEASURE real `count_ops` SVG chart + Big-O buttons & op-budget line), `#algo-arena` (Sorting Arena, Stack/Queue Command Centre, Hash Depot `m=11` + `DEL` tombstones, BST Sandbox), `#graph-quest` (Week 12 unlock notice), plus Spring DSA HTML checks (`DSA_Course_Dashboard.html` `W01..W14` non-empty, zero `time.time()`, zero AA overlap; `DSA_Syllabus.html` ISTUN footer, zero bare `Istanbul University`).
   - Optional visual screenshots (always point outside the git repository):
     ```bash
     node tools/platform-tests/e2e-platform.mjs --screenshots-dir /tmp/pyquest-step6-shots
     ```
