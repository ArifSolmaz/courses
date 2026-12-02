# PyQuest Arena — Multi-Course Platform Verification Suite

Located outside `pyquest/` so test harnesses, local PostgreSQL stubs, and mock backends are never published with the public web app. Contains **zero** real answers, reference solutions, hidden test expectations, class codes, or credentials.

## Quick Run (All Suites)

```bash
# 1. Real local PostgreSQL 16 schema, idempotency, RLS & Step 2 identity/roster RPC tests
bash tools/platform-tests/db-sql/run.sh

# 2. Platform-wide security, minimal-shell, zero-leakage, git-hygiene & SQL integrity scan
node tools/platform-tests/security-scan.mjs

# 3. Multi-course pack & curriculum validator (cp1, cp2, dsa + Step 3 4-part weekly rule)
node tools/platform-tests/curriculum-validator.mjs

# 4. Step 1 multi-course platform smoke suite (Course Home, direct links, DSA isolation, switcher)
node tools/platform-tests/platform-smoke.mjs

# 5. Comprehensive Step 1 + Step 2 Playwright E2E suite (PIN/Google/Both, Lab-PC isolation,
#    Account Linking, Teacher Class List, PIN slips, formula-safe CSVs, Delete confirmation)
node tools/platform-tests/e2e-platform.mjs
```

## Suite Details

1. **`db-sql/run.sh`** (`db-sql/{supabase-stub.sql,platform-scenarios.sql,expected.txt}`)
   - Auto-detects PostgreSQL 16 binaries (`/opt/homebrew/opt/postgresql@16/bin`, `PGBIN`, or `PATH`).
   - Boots a throwaway local PostgreSQL cluster, applies `pyquest/supabase-schema.sql` **twice** to prove 100% idempotency, runs 87 behavioral & security assertions (`platform-scenarios.sql`), and diffs output against `expected.txt`.
   - Never touches any remote Supabase project.

2. **`security-scan.mjs`** *(Node 20+ built-ins only)*
   - Verifies `git diff main -- fall/cp1/ aa/` is empty (zero edits to legacy courses) and confirms `pyquest/.private/platform-migration.sql` is gitignored (`git check-ignore`) and untracked (`git ls-files`).
   - Syntax-checks every `.js` file and inline HTML `<script>` under `pyquest/`, verifies all 4 entry shells (`/`, `/cp1/`, `/cp2/`, `/dsa/`) load zero app/pack code before access, and scans every tracked file under `pyquest/` for zero answers, solutions, hidden tests, class codes, service-role keys, legacy Fall CP1 Supabase IDs, or prohibited surveillance patterns.
   - Audits `pyquest/supabase-schema.sql`: every `CREATE TABLE` enables RLS & grants zero `anon` privileges, `public.students` & `pin_hash` are never selectable by `anon`/`authenticated`, every `SECURITY DEFINER` function sets `search_path = ''`, and all teacher/auth-only RPCs deny `anon`.

3. **`curriculum-validator.mjs`** *(Node 20+ built-ins only)*
   - Dynamically loads `pyquest/packs/registry.js` and validates **every registered course pack** (`cp1`, `cp2`, `dsa`, and future packs).
   - Verifies manifest structure, 14-week syllabus metadata (`examWeight` sum == 100), strict DAG prerequisites, globally unique item IDs (`cp1` IDs unchanged; non-`cp1` items prefixed `<course_id>-`), zero answer/hidden-test leakage in item objects, required item fields (`course_id`, `week`, `topic`, `difficulty`, `activity_type`, `skills`, `prerequisites`), and CP1 private vault parity against `pyquest/.private/platform-migration.sql` (without printing secrets).
   - Includes Step 3's 4-part weekly rule (`core` / `practice` / `challenge` / `checkpoint`, warning-only for the `cp1` copy pack; pass `--strict-4part` to enforce strictly on non-CP1 active weeks).

4. **`platform-smoke.mjs`** *(Node 20+ + Playwright Chromium)*
   - Runs Step 1 hard-rule safety checks, original CP1 regression (`tools/pyquest-tests/security-scan.mjs`), and browser checks across Course Home, single-course auto-enter, direct course bookmarks, DSA isolation, and Teacher Mode Course Switcher.

5. **`e2e-platform.mjs`** *(Node 20+ + Playwright Chromium)*
   - Serves the repo strictly under `/courses/` on a local HTTP server with a stateful mock Supabase backend.
   - Verifies all 4 static entry points (zero 404/console/page errors), class sign-in methods (`pin` with live lockout timer & shared-IP isolation, `google` with exact OAuth `redirect_to` preservation, `both`), lab-PC guest scrubbing & per-course `localStorage` isolation (`pyquest-platform-*:<courseId>`), PIN sign-out server flush, bidirectional `#profile` Account Linking (`Google <-> PIN`), and Teacher Mode Class Access (Course Switcher, Create Class default `'pin'`, Sign-in Method segmented control, Class List import, table rendering, `New PIN`, Print PIN slips with dynamic `/courses/pyquest/<course>/` URL, UTF-8 BOM formula-safe PINs/Results CSV downloads, and `DELETE` class list cleanup preserving multi-class students).
   - Optional visual screenshots (always point outside the git repository):
     ```bash
     node tools/platform-tests/e2e-platform.mjs --screenshots-dir /tmp/pyquest-step2-shots
     ```
