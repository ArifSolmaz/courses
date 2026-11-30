# PyQuest Automated Verification Suite

Located outside `fall/cp1/pyquest/` so no test scripts or network mocks are ever served under the public PyQuest app. Contains **zero** real PyQuest answers, solutions, or credentials.

## Test Suites

1. **CP1 14-Week Curriculum Coverage & Integrity Validator (Part CS)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/curriculum-validator.mjs
   ```
   Cross-checks `CP1_Syllabus.html`, `course_manifest.json`, `curriculum-matrix.js`, `pyquest-core.js` (extracted base `PQC`), `curriculum-expansion.js`, `bank-w01-w07.js`, `bank-w08-w14.js`, `learning-coach.js`, `deck-mastery.js`, and `.private/supabase-complete-migration.sql` IDs (without ever printing secret answers). Prints a 14-week **CP1 CURRICULUM COVERAGE** report and verifies 0 missing outcomes/concepts/keys, 0 duplicates, 0 prerequisite inversions, 0 broken references, >=20 varied activities per week, and sensible difficulty balance.

2. **Security, Minimal-Shell, Zero-Leakage, Git-Hygiene & 12-Table SQL Audit (Part CV)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/security-scan.mjs
   ```
   Scans ALL 14 public files in `fall/cp1/pyquest/` (including `pyquest-core.js`) for zero answer/solution/hidden-test/class-code leakage (strictly zero `cp1_2026` occurrences and zero `PQC.pre.trace`), asserts `index.html` is a minimal entrance shell with zero static `<script src>` tags for the 9 lazy-loaded app/curriculum modules, syntax-checks every `.js` file and inline HTML script, validates frozen non-writable globals (`PQCloud`, `PQTeacher`, `PQCoach`, `PQC_MATRIX`, `PQDeck`, `PQMastery`, `PQFinalExam`), and audits `supabase-security.sql` (balanced `$$`, RLS on all 12 tables incl. `class_guest_grants` & `class_code_rate_limits` with all 12 locked against `anon`, dual-bucket rate-limit helpers, `SECURITY DEFINER set search_path = ''`, 8 Guest+Auth & 10 Auth-only RPC permissions, 9 new BugBot predicates, and `.private/` gitignore hygiene).

3. **Randomization, Seeded Sync, Transfer-Based Mastery & Guest-Merge Anti-Duplication Tests (Part CT)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/randomization-and-mastery.test.mjs
   ```
   Loads base `PQC` from `pyquest-core.js` and verifies expanded catalog scale (3.69× vs 162 baseline), Fisher-Yates `PQDeck.draw` session diversity, bounded recent-item history (`MAX_RECENT = 40`), pool exhaustion fallbacks, `PQDeck.shuffleOptions` bijection & Teacher text reveal, deterministic seeded synchronization across independent browsers, spaced review, `PQMastery` transfer guarantee (repeating 1 item 10× never yields `Strong`/`Mastered`; bonus items never distort core Final Readiness), non-punitive Learning XP, Teacher Demo zero-mutation, `PQCloud.mergeGuestIntoCloud` anti-duplication (repeated merges never double-credit XP, badges, or mock finals), and `PQDeck.mergeRecentStores`.

4. **Full Section 28 Access Matrix, Real Pyodide Browser E2E & 13-Width × 6-Zoom Overflow Suite**:
   ```bash
   node tools/pyquest-tests/e2e-pyquest.mjs
   ```
   Optional visual regression screenshots (always point outside the git repository):
   ```bash
   node tools/pyquest-tests/e2e-pyquest.mjs --screenshots-dir /tmp/pyquest-shots
   ```
   Serves strictly under `/courses/fall/cp1/pyquest/` with real Chromium + real Pyodide v0.27.7 Web Worker + contract-faithful Supabase mock covering all Section 28 Access Matrix scenarios (unknown visitor minimal gate with 0 lazy module requests, wrong code + rate-limit cooldown, valid code → ACCESS GRANTED welcome → Guest play WITHOUT Google across Sandbox/Quiz/Bug Hunt/Coding/Decomposition/Coach/Final Exam Prep/Sensor Project, guest refresh preservation, State E expiry preserving `pyquest-guest-state-v1`, DevTools `localStorage` forgery denial, guest Teacher Mode & teacher-table 401/403 denial, Guest → Google OAuth upgrade via `claim_guest_grant` with zero XP/badge duplication on sign-out/sign-in, returning CP1 student + offline resilience, Google user without CP1 membership staying on gate with 0 lazy scripts, Teacher Mode demo-safe zero-mutation + active guest passes + revocation + code rotation, shared-computer logout scrub) and the release-blocking 13-width (`320..1920px`) × 6-zoom (`80%..200%`) + large-text (`20px`) + zero-occlusion visual audit.

5. **Class-list sign-in (student number + PIN) SQL scenarios** — needs a local PostgreSQL 15+ (`initdb`, `pg_ctl`, `psql`):
   ```bash
   bash tools/pyquest-tests/roster-sql/run.sh
   ```
   Creates a throwaway cluster with a minimal Supabase stand-in, applies `supabase-security.sql` twice (fresh install + re-run), then checks class-list upload and PIN generation, class-code-only entry being refused once the list is required, wrong-PIN lockout (5 tries / 15 min) without locking a whole classroom behind one IP, per-student progress and graded attempts, the one-time move of a Google student's progress, PIN reset ending old sessions, teacher-only access, and end-of-term deletion. `UPDATE_EXPECTED=1` rewrites `expected.txt`.

