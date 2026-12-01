# PyQuest Automated Verification Suite

Located outside `fall/cp1/pyquest/` so no test scripts or network mocks are ever served under the public PyQuest app. Contains **zero** real PyQuest answers, solutions, or credentials.

## Test Suites (6 Suites)

1. **CP1 14-Week Curriculum Coverage & Integrity Validator (Part CS)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/curriculum-validator.mjs
   ```
   Cross-checks `CP1_Syllabus.html`, `course_manifest.json`, `curriculum-matrix.js`, `pyquest-core.js` (extracted base `PQC`), `curriculum-expansion.js`, `bank-w01-w07.js`, `bank-w08-w14.js`, `learning-coach.js`, `deck-mastery.js`, and `.private/supabase-complete-migration.sql` IDs (without ever printing secret answers). Prints a 14-week **CP1 CURRICULUM COVERAGE** report and verifies 0 missing outcomes/concepts/keys, 0 duplicates, 0 prerequisite inversions, 0 broken references, >=20 varied activities per week, and sensible difficulty balance.

2. **Security, Minimal-Shell, Zero-Leakage, Anti-Surveillance, Git-Hygiene & 16-Table SQL Audit (Part CV + Phases 2 & 4 Hardening)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/security-scan.mjs
   ```
   Scans ALL 15 public files in `fall/cp1/pyquest/` (including `pyquest-core.js` and `onboarding-help.js`) for zero answer/solution/hidden-test/class-code leakage (strictly zero `cp1_2026` occurrences, zero `PQC.pre.trace`, zero third-party QR tracking URLs) AND zero prohibited surveillance/anti-cheat patterns (no AI-authorship detectors, no accusatory `"CHEATER"` labels, no copy/paste blocking `preventDefault()`, no canvas/hardware fingerprinting, and no webcam/mic/eye-tracking proctoring). Asserts `index.html` is a minimal entrance shell, syntax-checks every `.js` file and inline HTML script, validates frozen non-writable globals (`PQCloud`, `PQTeacher`, `PQCoach`, `PQC_MATRIX`, `PQDeck`, `PQMastery`, `PQFinalExam`, `PQHelp`), asserts `cloud-sync.js` has ZERO direct `player_progress.upsert`, exposes `startChallengeAttempt` & `teacherRecomputeClassLeague`, and scrubs guest/pending queues on sign-out, verifies Teacher Launch Announcement uses live `cls.active_code`, and audits `supabase-security.sql` (balanced `$$`, RLS on all 16 tables incl. `reward_claims`, `challenge_attempts`, `rpc_rate_limits`, and `competitive_audit_log` with zero client write grants/policies, `player_progress` `REVOKE INSERT, UPDATE, DELETE` + SELECT-only RLS, `claim_activity_reward` server-issued attempt/nonce validation + `RATE_LIMITED` + timing-field stripping, `save_player_progress` stripping client XP/League/creditedIds fields & enforcing `VERSION_CONFLICT`, `SECURITY DEFINER set search_path = ''`, 8 Guest+Auth & 16 Auth-only RPC permissions with zero `anon` grants on auth-only RPCs, 9 new BugBot predicates, and `.private/` gitignore hygiene).

3. **Randomization, Seeded Sync, Transfer-Based Mastery & Guest-Merge Anti-Duplication Tests (Part CT)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/randomization-and-mastery.test.mjs
   ```
   Loads base `PQC` from `pyquest-core.js` and verifies expanded catalog scale (3.69× vs 162 baseline), Fisher-Yates `PQDeck.draw` session diversity, bounded recent-item history (`MAX_RECENT = 40`), pool exhaustion fallbacks, `PQDeck.shuffleOptions` bijection & Teacher text reveal, deterministic seeded synchronization across independent browsers, spaced review, `PQMastery` transfer guarantee (repeating 1 item 10× never yields `Strong`/`Mastered`; bonus items never distort core Final Readiness), idempotent non-punitive Learning XP (`firstSolve === false` awards `+0 XP` practice mode; `correctionBonus === 0`), Teacher Demo zero-mutation, `PQCloud.mergeGuestIntoCloud` anti-duplication (never adds guest XP in client JS; repeated merges are 100% idempotent), and `PQDeck.mergeRecentStores`.

4. **Reward Idempotency, Anti-Farming, Automated Attack Simulations & Explorer League Fairness Suite (Sections 30, 36, 37, 51, 52 & 53)** — Node built-ins only:
   ```bash
   node tools/pyquest-tests/reward-league-hardening.test.mjs
   ```
   Boots the real `pyquest-core.js`, `deck-mastery.js`, and `cloud-sync.js` inside a Node VM sandbox with a contract-faithful Supabase RPC simulator to enforce:
   - **Core XP Idempotency Invariant (Section 52)**: repeating any completion condition N=10 and N=100 times produces identical total XP to completing it once (Guest & Signed-in + direct RPC bypass).
   - **All Adversarial Scenarios (Section 51)**: CodeBots 10× RUN (+0 after 1st) & star-stepping 1★→2★→3★ delta-only, campaign quiz alias deduplication, repeat Submit (`+0 XP`, `noHintRun` gated on first solve), all 8 UTC daily/weekly caps (incl. defeated-boss raid = `+0 XP`), Escape double-click & 10× concurrent `Promise.all` burst, zero-XP non-reward actions & Teacher Demo zero-mutation, `PQ.State.addXp(5000)` console tamper block, `PQB.` backup forgery block (Guest & Signed-in), Guest→Google repeated merge & `syncGuestRewardClaims` cycles = 0 duplicate XP, offline queue + lost-response retry idempotency, and randomized variant / single-week & single-family caps.
   - **All 10 Automated Agent Attack Simulations (Section 36 Attacks A–J)** + `PQ.State.beginAttempt` lifecycle: RUN spam (1,000×), direct RPC replay (1,000×), 50× simultaneous parallel claims, fake XP / client timing-field tamper, 500-variant family farming, 5,000× Week 1 bot, Guest/unenrolled Class League block (`AUTH_REQUIRED` / `CLASS_REQUIRED`), API-speed 60/sec burst (`RATE_LIMITED` + audit logs + not queued), finalized attempt replay (`ATTEMPT_ALREADY_FINALIZED`) & forged nonce (`INVALID_ATTEMPT`), and expired attempt (`ATTEMPT_EXPIRED`).
   - **Explorer League Fairness Invariants (Sections 30, 37 & 53)**: synthetic histories proving `Pathfinder (W1–13) > Explorer (W1–9) > NarrowExpert (W1–2) > FarmerBot (5,000 W1 reps)` and `Broad Learner (W1–12) > Explorer (W1–8) > Specialist (W1–2) > Farmer (500× W1 + high raw XP)`, single-boss (≤15) & total boss (≤30) caps, and all 7 Explorer Rank gates (50,000 raw XP alone cannot promote past Rookie).

5. **100% Coding Bank, Starter Audit, Harness & Grader Parity Verifier (Tier 1)** — Node + local Python 3.12 / NumPy + Matplotlib:
   ```bash
   node tools/pyquest-tests/coding-bank-verifier.mjs
   ```
   Reads `.private/supabase-complete-migration.sql` locally at test time without printing or committing any secrets. Audits starter code syntax/indentation/signatures/virtual files for all 146 code + 16 CodeBots + 8 Code Golf + 8 Professor items, executes **100% of reference solutions & `alt_solution`s** against the real `PQ_HARNESS` extracted from `pyquest-core.js` + faithful SQL grader logic (146 code, 64 Bug Hunt buggy-must-fail & fixed-must-pass, 26 Parsons + pool check, 16 CodeBots across all 24 maps + collision/energy/reset, 8 Golf, 8 Professor, 18 BugBot parity + float lists/trailing commas/triple quotes, 42 Decompose bridges, 10 Escape Room steps, 232 runnable quizzes, 6 Sandbox templates), and tests alternative legitimate solutions (`max()` vs `if/else`, list comprehension vs loop, reversed `dict_non_str` insertion order, `np.ndarray` return, trailing whitespace, unit-suffixed floats & `-0.00` vs `0.00`, `input("prompt: ")` + CRLF `\r\n`, and `SyntaxWarning` capture in `ErrStream`).

6. **Full Section 28 Access Matrix, Section 26 Onboarding/Help/Accessibility, 13-Width × 6-Zoom Overflow & Phases 3–4 Real-Pyodide Coding Execution Matrix / Explorer League / Competitive Integrity Browser E2E**:
   ```bash
   node tools/pyquest-tests/e2e-pyquest.mjs
   ```
   Optional visual regression screenshots (always point outside the git repository):
   ```bash
   node tools/pyquest-tests/e2e-pyquest.mjs --screenshots-dir /tmp/pyquest-shots
   ```
   Serves strictly under `/courses/fall/cp1/pyquest/` with real Chromium + real Pyodide v0.27.7 Web Worker + contract-faithful Supabase mock (enforcing `start_challenge_attempt`, `save_player_progress`, `claim_activity_reward`, `sync_guest_reward_claims`, `teacher_recompute_class_league`, `teacher_get_league_analytics`, upgraded `get_class_leaderboard`, and SELECT-only `player_progress`/`reward_claims`). Preserves all 55 Access Matrix (S01–S14), 13-width × 6-zoom overflow, and Onboarding/Help (S26 A–I + Teacher) checks, and verifies the real-Pyodide coding matrix, `#league` positive **League Fair Play** callout & Guest local-vs-Google Class League card, `#teacher` League Analytics **`RECOMPUTE LEAGUE`** button + neutral **`Review recommended`** pill + Technical Audit Summary (zero `"CHEATER"` / AI-detector strings, 0 horizontal clipping at 1280px), mobile 360px 200-line output, and 0 unexplained console errors.
