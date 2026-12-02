# PyQuest Arena — Multi-Course Platform Verification Suite

Located outside `pyquest/` so test harnesses, local PostgreSQL stubs, and mock backends are never published with the public web app. Contains **zero** real answers, reference solutions, hidden test expectations, class codes, or credentials.

## Quick Run (All Suites)

```bash
# 1. Real local PostgreSQL 16 schema, idempotency, RLS, Step 2 identity & Step 3 checkpoints/pacing RPC tests
bash tools/platform-tests/db-sql/run.sh

# 2. Platform-wide security, minimal-shell, zero-leakage, git-hygiene & SQL integrity scan (Steps 1–3)
node tools/platform-tests/security-scan.mjs

# 3. Multi-course pack & curriculum validator (cp1, cp2, dsa + Step 3 4-part weekly rule & self-test)
node tools/platform-tests/curriculum-validator.mjs

# 4. Step 1 multi-course platform smoke suite (Course Home, direct links, DSA isolation, switcher)
node tools/platform-tests/platform-smoke.mjs

# 5. Comprehensive Step 1 + Step 2 + Step 3 Playwright E2E suite (PIN/Google/Both, Lab-PC isolation,
#    Account Linking, Teacher Class List, Step 3 "Next for you", strict calendar locks, 4-part tabs,
#    zero-ranking #progress, server-graded #checkpoint-2, Teacher Calendar/Policy & Pacing/Grades + CSVs)
node tools/platform-tests/e2e-platform.mjs
```

## Suite Details

1. **`db-sql/run.sh`** (`db-sql/{supabase-stub.sql,platform-scenarios.sql,expected.txt}`)
   - Auto-detects PostgreSQL 16 binaries (`/opt/homebrew/opt/postgresql@16/bin`, `PGBIN`, or `PATH`).
   - Boots a throwaway local PostgreSQL cluster, applies `pyquest/supabase-schema.sql` **twice** to prove 100% idempotency, runs 138 behavioral & security assertions (`platform-scenarios.sql` — 87 Step 2 + 51 Step 3 covering calendar holidays/exam weeks/overrides, review-mode checkpoint block, strict week lock, anti-tamper server checkpoint grading, variant rotation, dynamic late penalties, excuse/drop-lowest recomputation, ungraded placement diagnostics, and teacher pacing grid), and diffs output against `expected.txt`.
   - Never touches any remote Supabase project.

2. **`security-scan.mjs`** *(Node 20+ built-ins only)*
   - Verifies `git diff main -- fall/cp1/ aa/` is empty (zero edits to legacy courses) and confirms `pyquest/.private/platform-migration.sql` is gitignored (`git check-ignore`) and untracked (`git ls-files`).
   - Syntax-checks every `.js` file and inline HTML `<script>` under `pyquest/`, verifies all 4 entry shells (`/`, `/cp1/`, `/cp2/`, `/dsa/`) load zero app/pack/pacing code before access, and scans every tracked file under `pyquest/` for zero answers, solutions, hidden tests, class codes, service-role keys, legacy Fall CP1 Supabase IDs, or prohibited surveillance patterns.
   - Audits `pyquest/supabase-schema.sql`: all 27 tables use `IF NOT EXISTS`, enable RLS, and grant zero `anon` privileges; `public.students` & `pin_hash` are never selectable by `anon`/`authenticated`; `diagnostic_results` enforces `counts_toward_grade = false`; every `SECURITY DEFINER` function sets `search_path = ''`; all 26 teacher/auth-only RPCs deny `anon`; Step 3 private helpers are revoked from all client roles; zero client `p_now` clock spoofing or client-side grade trust.

3. **`curriculum-validator.mjs`** *(Node 20+ built-ins only)*
   - Dynamically loads `pyquest/packs/registry.js` and validates **every registered course pack** (`cp1`, `cp2`, `dsa`, and future packs).
   - Verifies manifest structure, 14-week syllabus metadata (`examWeight` sum == 100), strict DAG prerequisites, globally unique item IDs (`cp1` IDs unchanged; non-`cp1` items prefixed `<course_id>-`), zero answer/hidden-test leakage in item objects, required item fields (`course_id`, `week`, `topic`, `difficulty`, `activity_type`, `skills`, `prerequisites`), and CP1 private vault parity against `pyquest/.private/platform-migration.sql` (without printing secrets).
   - **Step 3 4-Part Content Rule**: For every built week (`>= 1` item) in non-`cp1` packs, enforces `week`/`part`/non-empty `skills` on every item, all 4 parts (`CORE`/`PRACTICE`/`CHALLENGE`/`CHECKPOINT`), sufficient `CORE` (`>= 3` items or `>= 60` min), and randomised `CHECKPOINT` variants (`>= 2` variants / randomised pool). Empty stub weeks (0 items) are skipped until Steps 5–6; `cp1` copy pack gaps are reported as non-blocking warnings. Includes built-in synthetic self-tests asserting broken non-`cp1` weeks FAIL and complete 4-part weeks PASS.

4. **`platform-smoke.mjs`** *(Node 20+ + Playwright Chromium)*
   - Runs Step 1 hard-rule safety checks, original CP1 regression (`tools/pyquest-tests/security-scan.mjs`), and browser checks across Course Home, single-course auto-enter, direct course bookmarks, DSA isolation, and Teacher Mode Course Switcher.

5. **`e2e-platform.mjs`** *(Node 20+ + Playwright Chromium)*
   - Serves the repo strictly under `/courses/` on a local HTTP server with a stateful mock Supabase backend.
   - **Suites 1–5 (Steps 1–2)**: Static entry points, class sign-in methods (`pin` with live lockout timer & shared-IP isolation, `google` with exact OAuth `redirect_to` preservation, `both`), lab-PC guest scrubbing & per-course `localStorage` isolation, PIN sign-out flush, bidirectional `#profile` Account Linking (`Google <-> PIN`), and Teacher Mode Class Access (Course Switcher, Create Class, Sign-in Method, Class List import, `New PIN`, Print PIN slips, formula-safe PINs/Results CSVs, `DELETE` class list cleanup).
   - **Suite 6 (Step 3 Student)**: `"Next for you"` card & 5-tier priority ordering, strict calendar lock enforcement (locked Week 3 open date & route blocking; fast student stays in unlocked Week 2 `CHALLENGE`), 4-part weekly tabs (`CORE`/`PRACTICE`/`CHALLENGE`/`CHECKPOINT`), zero-ranking Student Weekly Progress (`#progress`), and server-graded Checkpoint runner (`#checkpoint-2` Variant 2, zero client score in payload, server-returned score & misconception recording).
   - **Suite 7 (Step 3 Teacher)**: `"Pacing & Grades"` (Student × Week grid, Excuse/Unexcuse with server-recalculated grade `40% <-> 80%`, Who Is Behind, Most Common Mistakes, Diagnostic Results per Skill, Review Activity, UTF-8 BOM formula-safe Pacing & Grades CSV) and `"Calendar & Policy"` (edit & save calendar and checkpoint grading policy via RPCs).
   - Optional visual screenshots (always point outside the git repository):
     ```bash
     node tools/platform-tests/e2e-platform.mjs --screenshots-dir /tmp/pyquest-step3-shots
     ```
