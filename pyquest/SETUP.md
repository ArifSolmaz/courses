# PyQuest Arena — Instructor Setup Handbook

This guide walks through setting up the multi-course **PyQuest Arena** backend (CP1, CP2, and DSA) on a new Supabase project and managing classes each term.

> **Day-one quick start:** Once your Supabase project is ready, follow the printable course-by-course sheets in [FIRST_LESSON_CHECKLIST.md](FIRST_LESSON_CHECKLIST.md) for 5–10 minute first-lesson setup and weekly in-class routines.

> **Keep the existing Fall CP1 backend untouched.**
> Create a brand-new Supabase project for the multi-course platform (`pyquest/`). Do not modify or point `pyquest/config.js` at the legacy Fall CP1 Supabase project while `/courses/fall/cp1/pyquest/` is live.

---

## 1. Create a New Supabase Project

1. Sign in to the [Supabase Dashboard](https://supabase.com/dashboard) and select **New project**.
2. Choose a clear project name (for example, `pyquest-platform`), set a strong database password, and select a region close to your campus.
3. Wait for the database to finish provisioning.
4. Keep the legacy Fall CP1 Supabase project separate and untouched while running `fall/cp1/pyquest/`.

---

## 2. Run the Database Schema and Private Migration

Before applying SQL to a new or updated Supabase project, regenerate the combined local private migration so it includes the latest schema, all course answer vaults (CP1, CP2, DSA), and all deterministic Step 7 term project variants:

```bash
node tools/platform-tests/generate-project-variants.mjs --rebuild-migration
```

This writes two **gitignored** files under `pyquest/.private/`:
- `pyquest/.private/project-variants-seed.sql` — 24 term project definitions (`12` CP2 × `6` steps + `12` DSA × `5` steps = `132` steps) and `5,940` deterministic variants (`40` regular `0..39` + `5` unseen data-drop `40..44` per step).
- `pyquest/.private/platform-migration.sql` — the complete idempotent script combining `pyquest/supabase-schema.sql` with the private CP1, CP2, and DSA `teacher_answer_keys` / `grader_cases` vaults plus all term project definitions and variants.

Open **SQL Editor** in your new Supabase project and apply the SQL:

1. **Public platform schema (committed):**
   - `pyquest/supabase-schema.sql` is idempotent (safe to re-run). It creates all 34 course-aware tables (courses, classes, students, PIN/Google memberships, review grants & activity, pacing/checkpoints/diagnostics, answer vaults, grades, and term projects), enables Row Level Security (RLS), seeds `cp1`, `cp2`, and `dsa`, and installs all server RPCs.
   - Run `pyquest/supabase-schema.sql` first if applying schema and private seeds separately.
2. **Complete private migration (never committed):**
   - Open your local `pyquest/.private/platform-migration.sql`, paste its contents into the SQL Editor, and click **Run**.
   - Confirm the verification counts at the bottom show `cp1`, `cp2`, and `dsa` answer keys, grader cases, 24 `project_definitions`, and 5,940 `project_step_variants` (`5,280` regular + `660` data-drop).
   - `pyquest/.private/` is listed in `.gitignore`. Never commit private migration files, answer keys, hidden test expectations, variant expected outputs, or class codes to the repository.

---

## 3. Configure `pyquest/config.js`

1. In Supabase, open **Project Settings → API** (or **API Keys**).
2. Copy:
   - **Project URL** (for example, `https://<your-project-ref>.supabase.co`)
   - **Publishable (anon) key** — use only the public client key; never place an admin or secret key in `pyquest/config.js`.
3. Update `pyquest/config.js`:

```js
const defaults = {
  supabaseUrl: "https://<your-project-ref>.supabase.co",
  supabasePublishableKey: "<your-publishable-key>",
  platformName: "PyQuest Arena"
};
```

4. Push `pyquest/config.js` to GitHub Pages once your backend is ready.

---

## 4. Configure Google OAuth and All 4 Redirect Addresses

Google sign-in is required for **Teacher Mode** and for any class using `google` or `both` sign-in.

1. In Supabase, go to **Authentication → Providers → Google** and enable Google OAuth with your Google Cloud OAuth Client ID and Client Secret.
2. Go to **Authentication → URL Configuration**:
   - Set **Site URL** to:
     ```text
     https://arifsolmaz.github.io/courses/pyquest/
     ```
   - Under **Redirect URLs**, add **all 4 addresses** (including trailing slashes):
     ```text
     https://arifsolmaz.github.io/courses/pyquest/
     https://arifsolmaz.github.io/courses/pyquest/cp1/
     https://arifsolmaz.github.io/courses/pyquest/cp2/
     https://arifsolmaz.github.io/courses/pyquest/dsa/
     ```
   - *(Optional for local testing)* Also add `http://127.0.0.1:8000/courses/pyquest/` and its `/cp1/`, `/cp2/`, `/dsa/` paths if you test locally over HTTP.

> PyQuest sets OAuth `redirectTo` to the exact current page URL (`location.origin + location.pathname`), so students and teachers always return to the exact course folder they opened.

---

## 5. Grant Your Teacher Role

1. Open `https://arifsolmaz.github.io/courses/pyquest/` and click **Sign in with Google** at the bottom of the entrance gate.
   - Before your teacher role is granted, you will see a notice asking for a class code. That creates your user record in `auth.users`.
2. In Supabase **SQL Editor**, find your user ID and insert your teacher role into `public.user_roles`:

```sql
-- Check your user ID by email
select id, email from auth.users where email = 'your.email@istun.edu.tr';

-- Grant verified teacher role
insert into public.user_roles (user_id, role)
values ('<paste-your-user-uuid-here>', 'teacher')
on conflict (user_id) do update set role = 'teacher';
```

3. Reload `https://arifsolmaz.github.io/courses/pyquest/`. You will now enter **Teacher Mode** automatically (demo-safe: your test runs never record student XP or progress).

---

## 6. Managing Courses, Classes, Pacing, Review Access, and Term Projects

All day-to-day administration happens inside **Teacher Mode (`#teacher`)**. Use the **Teacher Course Switcher** (`CP1 | CP2 | DSA`) in the sidebar or at the top of Teacher Mode to scope every tab (**Class Access**, **Calendar & Policy**, **Review Access**, **Projects**, and **Pacing & Grades**) to the active course.

### 6.1 Creating Courses and Classes

- The three core courses (`cp1`, `cp2`, `dsa`) are seeded automatically by `pyquest/supabase-schema.sql`. To add a future course, insert a row into `public.courses` and register its pack in `pyquest/packs/registry.js`.
- To create a class for the active course:
  1. Open **Teacher Mode → Class Access**.
  2. Fill in **Create Class**:
     - **Display name** (for example, `CP2 — Section A` or `DSA — Spring 2026`)
     - **Academic year / term** (for example, `2025-26 Spring`)
     - **Sign-in method** (see below)
     - **Initial class code** (optional — click **Generate** for a readable code, or set one later)
  3. Click **Create class**.

### 6.2 Choosing a Sign-In Method (`pin` / `google` / `both`)

Each class card includes a **Sign-in method** selector that you can update anytime:

| Method | Student Experience | Best For |
| --- | --- | --- |
| **Student number + PIN** (`pin`, spring default) | Enter class code → enter Student Number + 6-digit PIN. Google button is hidden. | Shared campus labs and spring cohorts (no Google account needed). |
| **Google + class code** (`google`) | Enter class code → sign in with Google to join the class. | Personal-device classes using campus/personal Google accounts. |
| **Both** (`both`) | Enter class code → choose Student Number + PIN **or** Continue with Google. | Mixed classes or transition periods where students may link accounts. |

- **One student, one PIN across courses:** If the same student number is imported into both CP2 and DSA, they keep **one shared 6-digit PIN** and see both courses on Course Home, while their XP, mastery, and Class League stay strictly separate per course.
- **Account linking:** Students who have both a PIN and a Google account can link them from **Profile (`#profile`) → Account Linking** so both sign-in methods reach the exact same student record.
- **Lockout protection:** Five wrong PIN attempts lock that student number for 15 minutes without affecting other students sharing the same lab Wi-Fi or NAT IP.

### 6.3 Uploading Class Lists and Printing PIN Slips

1. On a class card under **Class list · student number + PIN**, paste lines from Excel/CSV (`student_no, full_name` or `student_no; first; last`) or upload a `.csv`/`.tsv` file.
2. Leave **Remove students who are not in this list** unchecked for incremental adds, or check it when replacing the full roster.
3. Click **Upload class list**.
   - Brand-new students receive a freshly generated 6-digit PIN **shown once** (the server stores only a bcrypt hash).
   - Existing students already in this or another course keep their current PIN.
4. Click **Print PIN slips** to open a clean 2-column printable cut-out sheet containing the direct course link (`/courses/pyquest/<course>/`), active class code, student number, and PIN — or click **Download PINs (CSV)** to save a UTF-8 spreadsheet-safe CSV before leaving the page.
5. If a student forgets their PIN or gets locked out, click **Show class list** and click **New PIN** next to their row. This generates a new PIN, clears any lockout, and signs out any open sessions for that student.

### 6.4 Exporting Student Results (CSV)

- Click **Download results (CSV)** inside the class list panel to export `student_no`, `full_name`, `active`, `last_sign_in`, `graded_solved`, `graded_attempts`, `items_done`, and `xp` for that class.
- All CSV exports across Teacher Mode (**PINs**, **Results**, **Pacing & Grades**, and **Project Grades**) include a UTF-8 BOM (for clean Turkish/Unicode display in Excel) and escape leading formula characters (`=`, `+`, `-`, `@`) to prevent spreadsheet formula injection.

### 6.5 Course Calendar, Checkpoint Policy, and Pacing & Grades

1. Open **Teacher Mode → Calendar & Policy**:
   - **Course Calendar**: set **Term start date**, **Class days**, **Holidays**, and **Exam weeks**. Weeks unlock automatically on each week's class day and checkpoints are due on the next class day. Use **Open all weeks** (for example, before an exam or for open-paced Fall CP1) or per-week **Override** (`Default` / `Open early` / `Keep locked`), then click **Save Calendar**.
   - **Checkpoint Grading Policy**: configure **Checkpoint weight in course grade (%)**, **Late penalty (% off)**, **Drop lowest scores** (0–5), **Attempts allowed** (default `2`), and **Give a new randomised variant on retry** (default ON), then click **Save Policy**. All checkpoint grades are computed on the server and recalculate automatically when saved.
2. Open **Teacher Mode → Pacing & Grades**:
   - View the **Student × Week** checkpoint grid and click any cell to **Excuse** or **Unexcuse** a missed checkpoint.
   - Check **Who Is Behind** (missed earlier weeks' `CORE`), **Most Common Mistakes This Week** (top misconceptions), **Diagnostic Results per Skill** (ungraded), and **Review Activity in Other Courses**.
   - Click **Download Pacing & Grades CSV** to export checkpoint scores and server-weighted grades.

### 6.6 Review Access Grants

Review access lets students enrolled in a later course (for example, CP2 or DSA) practice built weeks of an earlier course (for example, CP1 or CP2) without appearing on that course's Class Explorer League or earning grades there.

1. Open **Teacher Mode → Review Access**.
2. Click **Enable recommended** (**CP1** ON for CP2; **CP1** and **CP2** ON for DSA), or toggle individual courses ON/OFF.
3. Students see granted courses under **Review** on Course Home (`Practice only · All built weeks unlocked`). When a diagnostic or repeated error flags a weak prerequisite skill, PyQuest links straight to that review skill with a one-click bar to return to their main course.
4. Review activity counts and top revisited prerequisite skills appear in both **Review Access** and **Pacing & Grades** (stored in `public.review_grants` and `public.review_activity`).

### 6.7 Course Packs and Ungraded Placement Diagnostics

- **CP2 (`/courses/pyquest/cp2/`)**: Weeks 1–4 4-part weekly tracks (`CORE` / `PRACTICE` / `CHALLENGE` / `CHECKPOINT`, including `refactor`, `write_tests`, and Pipeline Builder `#decompose`), plus the ungraded **CP1 Placement Check** (`#diagnostic`, 8 questions; never counts toward the course grade and routes weak CP1 skills to CP1 Review).
- **DSA (`/courses/pyquest/dsa/`)**: Weeks 1–4 4-part weekly tracks (`BUILD` Structure Lab, `WATCH` Trace It, `MEASURE` Complexity Lab using `count_ops` and `time.perf_counter()`, Algorithm Arena, and Python Classes Primer Parts 1–2), plus the ungraded **CP1 + CP2 Warm-Up Check** (`#diagnostic`, 8 questions; never counts toward the course grade and routes weak skills to CP1 or CP2 Review).
- **CP1 (`/courses/pyquest/cp1/`)**: Full 14-week pack ready for next Fall after switchover; live current Fall CP1 remains on `fall/cp1/pyquest/`.

### 6.8 Term Projects (CP2 & DSA)

CP2 (12 projects × 6 weekly steps) and DSA (12 projects × 5 weekly steps) run server-graded term projects inside **Project Lab (`#projects`)** for students and **Teacher Mode → Projects** for instructors. (CP1 uses its built-in Sensor Project instead.)

1. **Generate variants before term start** (covered in Section 2):
   ```bash
   node tools/platform-tests/generate-project-variants.mjs --rebuild-migration
   ```
   Expected outputs and intentional hidden faults stay strictly inside the gitignored SQL migration and server-only Supabase tables.
2. **Policy & Random Draw** (**Teacher Mode → Projects**):
   - Confirm **Project Grading Policy** defaults: `30%` weekly steps / `30%` random demos / `40%` final live presentation, **Late step score (%)** `0` (late steps earn 0 points but are still recorded as done), and **Require passing the final live presentation to pass the project** ON → **Save Policy** if changed.
   - Click **Assign Projects by Random Draw** to distribute all 12 projects evenly and lock each student to one regular variant (`0..39`). Re-running assigns only newly added students unless **Reassign existing** is checked.
3. **Random In-Class Demos**:
   - Enter **Draw N students**, **Week**, and **Session label** → click **Draw Students** (the server picks students with the fewest demos first).
   - Score each presenter `0` (not ready / cannot explain), `1` (works, weak explanation), or `2` (works & explains clearly) + optional one-line note → **Save Demo Score**.
   - Click **Mark Absent & Redraw** if a student is away — their draw count is unchanged and a replacement is drawn immediately.
4. **Midterm & Week 14 Live Data Drops**:
   - Select the presenting student and phase (**Midterm Presentation** or **Final Presentation**) → click **Release Unseen Dataset** (delivers an unseen variant `40..44` to their **Project Lab** with an elapsed timer).
   - After their live run and short live code change, record **Live change task**, **Live change completed** (`Yes` / `Partly` / `No`), **Presentation score (0–100)**, **Pass** / **Fail**, and optional note → **Save Presentation Result**.
5. **Export**: click **Download Project Grades CSV** for server-computed project grades and pass/fail gate status.

### 6.9 End-of-Term Class Cleanup

At the end of a term, you can delete a class's roster data cleanly:

1. Download the final **Download results (CSV)**, **Download Pacing & Grades CSV**, and **Download Project Grades CSV** for your records first.
2. On **Class Access**, click **Delete class list…** on the class card and type `DELETE` when prompted.
3. **Multi-class safety:** Deleting a class list removes memberships, active passes, progress, attempts, and project records for **that class**.
   - Students who were only in that class (and have no linked Google account) are completely removed from `public.students`.
   - Students who are still enrolled in another active class (for example, still active in DSA when CP2 ends) **keep their student record, PIN, and all data in their other classes**.

---

## 7. Local Verification (Optional for Maintainers)

Before deploying schema or content changes, run the offline verification suite under `tools/platform-tests/`:

```bash
# 1. Local throwaway PostgreSQL 16 schema, idempotency, RLS & RPC suite
bash tools/platform-tests/db-sql/run.sh

# 2. Private reference-solution & negative-case verifier (CP2 + DSA; skips cleanly if .private/ is absent)
node tools/platform-tests/verify-pack-solutions.mjs

# 3. Security, zero-leakage, minimal-shell, git-hygiene & SQL integrity scan
node tools/platform-tests/security-scan.mjs

# 4. Multi-course pack, 4-part week & term project catalog validator
node tools/platform-tests/curriculum-validator.mjs

# 5. Browser smoke & end-to-end platform suites (Playwright Chromium)
node tools/platform-tests/platform-smoke.mjs
node tools/platform-tests/e2e-platform.mjs
```
