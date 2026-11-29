# PyQuest Automated Verification Suite

Located outside `fall/cp1/pyquest/` so no test scripts or network mocks are ever served under the public PyQuest app. Contains **zero** real PyQuest answers, solutions, or credentials.

## Test Suites

1. **CP1 14-Week Curriculum Coverage & Integrity Validator (Part CS)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/curriculum-validator.mjs
   ```
   Cross-checks `CP1_Syllabus.html`, `course_manifest.json`, `curriculum-matrix.js`, `index.html`, `curriculum-expansion.js`, `bank-w01-w07.js`, `bank-w08-w14.js`, `learning-coach.js`, `deck-mastery.js`, and `.private/supabase-complete-migration.sql` IDs (without ever printing secret answers). Prints a 14-week **CP1 CURRICULUM COVERAGE** report and verifies 0 missing outcomes/concepts/keys, 0 duplicates, 0 prerequisite inversions, 0 broken references, >=20 varied activities per week, and sensible difficulty balance.

2. **Security, Zero-Leakage, Git-Hygiene & 10-Table SQL Audit (Part CV)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/security-scan.mjs
   ```
   Scans ALL public files in `fall/cp1/pyquest/` for zero answer/solution/hidden-test/class-code leakage (including strictly zero `cp1_2026` occurrences and zero `PQC.pre.trace`), syntax-checks every `.js` file and inline HTML script, validates frozen non-writable globals, and audits `supabase-security.sql` (balanced `$$`, RLS on all 10 tables, `SECURITY DEFINER set search_path = ''`, 14 authenticated-only RPCs, 9 new BugBot predicates, and `.private/` gitignore hygiene).

3. **Randomization, Seeded Sync & Transfer-Based Mastery Tests (Part CT)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/randomization-and-mastery.test.mjs
   ```
   Verifies expanded catalog scale (3–4× vs 162 baseline), Fisher-Yates `PQDeck.draw` session diversity, bounded recent-item history (`MAX_RECENT = 40`), pool exhaustion fallbacks, `PQDeck.shuffleOptions` bijection & Teacher text reveal, deterministic seeded synchronization across independent browsers, spaced review, `PQMastery` transfer guarantee (repeating 1 item 10× never yields `Strong`/`Mastered`; bonus items never distort core Final Readiness), non-punitive Learning XP, and Teacher Demo zero-mutation.

4. **Full Playwright + Real Pyodide Browser E2E & 13-Width × 6-Zoom Overflow Suite (Parts CH–CL, CU, CX)**:
   ```bash
   node tools/pyquest-tests/e2e-pyquest.mjs
   ```
   Optional visual regression screenshots (always point outside the git repository):
   ```bash
   node tools/pyquest-tests/e2e-pyquest.mjs --screenshots-dir /tmp/pyquest-shots
   ```
   Serves strictly under `/courses/fall/cp1/pyquest/` with real Chromium + real Pyodide v0.27.7 Web Worker + contract-faithful Supabase mock covering all 10 Class Access scenarios, Problem Decomposition, Predict-Run-Compare, Post-Answer Learning Actions, Final Exam Prep Center & Mock Final, 9-Stage Guided Sensor Project, Class Battle, offline resilience, Teacher Mode strict zero-mutation, and the release-blocking 13-width (`320..1920px`) × 6-zoom (`80%..200%`) + large-text (`20px`) + stress-test code visibility & overflow audit.
