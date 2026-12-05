# CP2 + DSA Live Production Verification & QA Report

**Release PR:** [#73](https://github.com/ArifSolmaz/courses/pull/73) (merge commit `0b8c044` on `main`)  
**GitHub Pages Deployment:** Run `47544868396` — `success`  
**Live Production URLs Verified:**
- `https://arifsolmaz.github.io/courses/spring/cp2/` (Hub, Syllabus, W1–W14, Projects, Exam Prep)
- `https://arifsolmaz.github.io/courses/spring/dsa/` (Hub, Syllabus, Targeted Weeks, Projects)
- `https://arifsolmaz.github.io/courses/pyquest/cp2/` (Live PyQuest CP2 — Weeks 1–14)
- `https://arifsolmaz.github.io/courses/pyquest/dsa/` (Live PyQuest DSA — Weeks 1–14)
- `https://arifsolmaz.github.io/courses/pyquest/cp1/` (Live PyQuest CP1 — Cross-Course Smoke)
- **Live Supabase Backend:** `pyquest-platform` (multi-course Spring platform; legacy Fall CP1 Supabase untouched)

**Overall Status:** **PASS — 100% GREEN** across all local pre-merge gates, live GitHub Pages smoke/responsive checks, live CP2 8-mission + W14 checkpoint flow, live DSA regression, cross-course Review Mode & isolation, XP duplication protection, and Teacher/RLS security checks.

---

## 1. Local Pre-Merge Gate Summary (7/7 Gates PASS)

| Gate | Scope & Results | Status |
|---|---|---|
| 1. Protected-Path Scope Check | `0` files modified in `fall/`, `spring/phy102/`, `aa/`, `spring/cp2/web/`, `spring/dsa/web/`, `pyquest/cp2/index.html`, `pyquest/dsa/index.html` | **PASS** |
| 2. Python & Notebook AST | CP2 `Week_01..14.ipynb`: **14/14** valid JSON, **608/608** code cells AST PASS; CP2 `[data-py-cell]`: **52/52** PASS; DSA `[data-py-cell]`: **34/34** PASS | **PASS** |
| 3. Links & Cross-Course | `0` broken local files or static anchors; **276/276** CP1→CP2 review & CP2→DSA prerequisite links resolved | **PASS** |
| 4. Platform Suites | `e2e-platform.mjs` **63/63 PASS** (Suites 1–13); `curriculum-validator.mjs` **100% CP2 & DSA PASS**; `security-scan.mjs` **100% pack/freeze/zero-leak PASS**; `platform-smoke.mjs` **35/35 Playwright PASS**; `reward-league-hardening.test.mjs` **49/49 PASS**; `randomization-and-mastery.test.mjs` **27/27 PASS** | **PASS** |
| 5. Multi-Viewport Visual QA | **123/123 PASS** across 41 pages at `1280×800`, `760×760`, `390×700` (`0` console/page/network errors, `0px` horizontal overflow) | **PASS** |
| 6. Non-CS Readability Spot-Check | Verified `.min-route-box` & `.stuck-box`, simplified CP2/DSA weekly framing, `REQUIRED CORE` vs `OPTIONAL EXTENSION/BONUS`, formula cards | **PASS** |
| 7. Repo Hygiene & Secrets | **0** local paths, **0** secrets, **0** leaked answers across all 98 changed/new files | **PASS** |

---

## 2. Live GitHub Pages Multi-Viewport Smoke & Security Verification

Executed in headless Playwright Chromium directly against `https://arifsolmaz.github.io/courses/` across three viewports (`1280×800`, `760×760`, `390×700`):

- **CP2 Pages (`21` pages × `3` viewports):** **63/63 PASS** (`0` console/page/HTTP errors, `0px` horizontal overflow) — `/spring/cp2/`, `syllabus.html`, `w1/`–`w14/`, `projects/`, `imu-vibration.html`, `pid-tuning.html`, `exam-prep/`, `/pyquest/cp2/`.
- **DSA Pages (`11` pages × `3` viewports):** **33/33 PASS** (`0` errors, `0px` horizontal overflow) — `/spring/dsa/`, `syllabus.html`, `w2/`, `w5/`, `w8/`, `w11/`, `w12/`, `w14/`, `projects/`, `welding-queue.html`, `/pyquest/dsa/`.
- **CP1 Smoke (`1` page × `3` viewports):** **3/3 PASS** (`/pyquest/cp1/`).
- **Pedagogical Recovery & Route Boxes:** **20/20** checked live week pages (`CP2 W1–W14` + `DSA W2, W5, W8, W11, W12, W14`) rendered visible `.min-route-box` and `.stuck-box` blocks.
- **CP2 Week 7 Inline SVG Diagrams:** Both inline SVG diagrams rendered cleanly (`722×214`, `722×238`).
- **Live Browser Pyodide `[data-py-cell]` Execution:**
  - `/spring/cp2/w7/` (NumPy cell): **PASS** (`Shape: (6,) | dtype: float64 ... Vectorised conversion passed.`, `0` page errors).
  - `/spring/dsa/w2/` (OOP SensorReading cell): **PASS** (`Lab 2.1: SensorReading, FaultRegistry & TelemetryBuffer tests passed!`, `0` page errors).
- **Pre-Auth Curriculum Isolation:** `0` `/packs/` network requests prior to authentication on `/pyquest/cp2/`, `/pyquest/dsa/`, and `/pyquest/cp1/` (Entrance Gate visible on all 3).
- **Live Public-Source Security Scan:** **18/18** live JS files (`config.js`, `registry.js`, all CP2 & DSA packs, all engine modules) scanned with **0** secret patterns, **0** local paths, and **0** answer/solution/mutant leaks; `/.private/` returns **HTTP 404**.

---

## 3. Live CP2 End-to-End Student Flow (8 Required Missions + XP & Persistence)

Verified in real Playwright Chromium + live Pyodide + live Supabase RPCs on `https://arifsolmaz.github.io/courses/pyquest/cp2/` using an isolated temporary synthetic student account (`QACP2REL01`, immediately locked down after testing):

- **Entrance Gate & 14-Week Readiness:** Signed in cleanly via `enter_class_with_roster`; all **14 CP2 weeks** rendered with **`hasComingSoon: false`** and **`0px` overflow** at `1280×800`, `760×760`, and `390×700`; Project Lab rendered cleanly.

| # | Week / Role | Live Mission ID | Type / Runtime | Live Server Grading Result | First-Solve XP | Rerun XP |
|---|---|---|---|---|---:|---:|
| 1 | W1 Existing | `cp2-w01-config-code` | `code` (Pyodide) | `ok: true` (`5/5` tests passed) | +40 (+15 streak) | — |
| 2 | W5 New CSV | `cp2-w05-code-csv-reader` | `code` (`csv`/`io`) | `ok: true` (`5/5` tests passed) | +40 (+15 streak) | **+0** (immediate & post-reload) |
| 3 | W7 New NumPy | `cp2-w07-code-vec-scale` | `code` (`numpy`) | `ok: true` (`4/4` tests passed) | +40 (+15 streak) | — |
| 4 | W9 New Testing | `cp2-w09-tests-clamp-edges` | `write_tests` (mutants) | `ok: true` (`4/4` targets matched) | +45 (+15 streak) | — |
| 5 | W10 New Timing | `cp2-w10-code-benchmark-fn` | `code` (`perf_counter`) | `ok: true` (`5/5` tests passed) | +70 (+15 streak) | — |
| 6 | W11 New Modules | `cp2-w11-code-stdlib-audit` | `code` | `ok: true` (`5/5` tests passed) | +40 (+15 streak) | — |
| 7 | W13 New Integration | `cp2-w13-code-moving-avg` | `code` | `ok: true` (`5/5` tests passed) | +70 (+15 streak) | — |
| 8 | W14 Final Checkpoint | `checkpoint-14` (`v0`: `q1`, `q2`, `c1`) | `start/submit_checkpoint_attempt` | `ok: true`, **`raw_score: 100`**, **`3/3` items passed**, **`4/4` code tests passed**, `weighted_grade: 20` | Graded (20% weight) | — |

### XP Duplication Protection, Reload Persistence & League Parity
- **Authoritative Total XP:** Exact sum `55 + 55 + 55 + 60 + 85 + 55 + 85 = 450 XP` across all 7 solved missions (`0` duplicate claims).
- **Immediate & Post-Reload Rerun:** Resubmitting `cp2-w05-code-csv-reader` immediately and again after a full page reload both produced **`0` additional reward claims (`+0` XP)**.
- **Fresh-Session Persistence:** Signing into a brand-new browser context restored exact server state (`xp: 450`, `doneCount: 7`, `0` console/page/network errors).
- **Live League Leaderboard (`get_class_leaderboard`):** Returned `ok: true`, `1` entry (`450 XP`, league score `176`), matching UI state and `teacher_get_class_overview('cp2')` (`avg_xp: 450`, `total_solved: 7`, `avg_league_score: 176`).
- **CP1 Review Mode Inside CP2:** Entered via Course Home → `courseId: "cp1"`, **14/14 CP1 weeks unlocked**, practice-only banner active.

---

## 4. Live DSA Regression & Cross-Course Isolation

Verified in a separate browser context on `https://arifsolmaz.github.io/courses/pyquest/dsa/` with an isolated temporary DSA student (`QADSAREL01`):

- **Weeks 1, 2, 5, 8, 11, 13 Render Check:** All **6/6** weeks rendered cleanly with **`0px` overflow** and **`0` console/page/network errors**.
- **Live Mission & Rerun Check (`dsa-w02-classes-1`):** `ok: true` (`5/5` tests passed), awarded `50 + 15 = 65 XP` once; immediate rerun graded `5/5` with **`+0` XP**.
- **Fresh-Session Persistence:** New browser context restored `xp: 65` and `doneKeys: ["dsa-w02-classes-1"]`.
- **Concurrent Legacy Alias Protection (`dsa-w01-classes-1 -> dsa-w02-classes-1`):** Two concurrent `Promise.all` calls to `claimActivityReward("dsa-w01-classes-1")` both returned `ok: true, awarded: false, already_claimed: true, awarded_xp: 0, activity_id: "dsa-w02-classes-1", authoritative_xp: 65`.
- **CP2 Review Mode Inside DSA:** Entered via Course Home → `courseId: "cp2"`, **14/14 CP2 weeks unlocked** (`[data-pq-week="14"]` present), **`hasBuiltWeeksNote: false`**, practice-only banner active.
- **Zero Cross-Course Contamination:**
  - CP2 `get_class_leaderboard` & `teacher_get_class_overview('cp2')`: only `QACP2REL01` (`450 XP`), `hasDsaLeak: false`.
  - DSA `get_class_leaderboard` & `teacher_get_class_overview('dsa')`: only `QADSAREL01` (`65 XP`), `hasCp2Leak: false`.

---

## 5. Live Security, Teacher Auth & RLS Verification

| Actor / Check | Result | Status |
|---|---|---|
| **Anon REST Tables** (`teacher_answer_keys`, `grader_cases`, `students`, `class_access_codes`, `teacher_class_code_vault`, `user_roles`) | **6/6** return **HTTP 401** | **PASS** |
| **Anon Teacher RPCs** (`get_vault_status` CP2/DSA, `teacher_get_class_overview` CP2/DSA, `teacher_get_roster`) | **5/5** return **HTTP 401** | **PASS** |
| **Post-Auth Student Isolation** (with active guest session) | `teacher_answer_keys` → **HTTP 401**; `get_vault_status('cp2')` → **HTTP 401** | **PASS** |
| **Non-Teacher Authenticated User** (`ROLLBACK` RLS audit) | `teacher_answer_keys`: **0 rows**; `grader_cases`: **0 rows**; `teacher_get_class_overview` & `get_vault_status`: **`Teacher access required`** | **PASS** |
| **Authorized Teacher** (`ROLLBACK` audit) | `get_vault_status('cp2')` → `ok: true` (`275` AK / `153` GC); `get_vault_status('dsa')` → `ok: true` (`261` AK / `134` GC); live overviews match exact CP2 (`450 XP`) and DSA (`65 XP`) totals | **PASS** |
| **Supabase Security Advisor** | **0 `ERROR`-level lints** | **PASS** |

---

## 6. Post-Verification QA Lockdown & Optional Hard-Delete SQL

Immediately after completing live verification, all temporary QA artifacts on `pyquest-platform` were locked down via `UPDATE` while preserving both permanent class access codes untouched:

- Temporary QA access codes (`d74e6f67-c73a-4ed8-b627-0de050bbe262` on CP2, `f8674c4a-f288-4d82-a3c1-d867dd68fe6c` on DSA): **`active = false`**, expired immediately.
- Temporary QA memberships (`QACP2REL01`, `QADSAREL01`): **`active = false`**.
- Temporary QA guest grants: **`revoked = true`**, expired immediately.
- Synthetic QA student accounts: **`pin_hash = NULL`**, permanently locked.
- **Verified post-lockdown teacher overview state:**
  - CP2: `active_codes = 1` (permanent teacher code only), `roster_count = 0`, `active_guest_grants = 0`.
  - DSA: `active_codes = 1` (permanent teacher code only), `roster_count = 0`, `active_guest_grants = 0`.

### Optional Hard-Delete SQL (Run in Supabase SQL Editor Whenever Convenient)

The deactivated QA rows have zero visibility on active rosters, leaderboards, or login gates. If you also want to physically remove those historical QA rows from the database, run this surgical block in the Supabase SQL Editor:

```sql
begin;
delete from public.class_guest_grants
where student_id in (
  '1d19829f-9ea2-4faa-9cd1-b67a1e9d7dcf'::uuid,
  'ae75e2f2-4731-4024-9fe4-9ea7c94683ec'::uuid
);

delete from public.class_access_codes
where id in (
  'd74e6f67-c73a-4ed8-b627-0de050bbe262'::uuid,
  'f8674c4a-f288-4d82-a3c1-d867dd68fe6c'::uuid
);

delete from public.students
where student_no in ('QACP2REL01', 'QADSAREL01');
commit;
```
