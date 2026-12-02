# PyQuest Arena — Instructor Setup Handbook

This guide walks through setting up the multi-course **PyQuest Arena** backend (CP1, CP2, and DSA) on a new Supabase project and managing classes each term.

> **Keep the existing Fall CP1 backend untouched.**
> Create a brand-new Supabase project for the multi-course platform (`pyquest/`). Do not modify or point `pyquest/config.js` at the legacy Fall CP1 Supabase project until cutover (Step 8).

---

## 1. Create a New Supabase Project

1. Sign in to the [Supabase Dashboard](https://supabase.com/dashboard) and select **New project**.
2. Choose a clear project name (for example, `pyquest-platform`), set a strong database password, and select a region close to your campus.
3. Wait for the database to finish provisioning.
4. Keep the legacy Fall CP1 Supabase project separate and untouched while running `fall/cp1/pyquest/`.

---

## 2. Run the Database Schema and Private Migration

Open **SQL Editor** in your new Supabase project and run the SQL files in order:

1. **Public platform schema (committed):**
   - Open `pyquest/supabase-schema.sql`, paste its contents into the SQL Editor, and click **Run**.
   - This script is idempotent (safe to re-run). It creates all course-aware tables (`courses`, `classes`, `students`, `class_memberships`, `class_guest_grants`, `review_grants`, `activities`, `attempts`, `reward_claims`, `mastery`, `league_evidence`, `player_progress`, `checkpoints`, `grades`, `teacher_answer_keys`, `grader_cases`), enables Row Level Security (RLS), seeds `cp1`, `cp2`, and `dsa`, and installs all server RPCs.

2. **Private answer keys and grader cases (never committed):**
   - Open your local `pyquest/.private/platform-migration.sql`, paste it into the SQL Editor, and click **Run**.
   - This loads the private `teacher_answer_keys` and `grader_cases` rows tagged with `course_id = 'cp1'` (and later CP2/DSA packs).
   - `pyquest/.private/` is listed in `.gitignore`. Never commit private migration files, answer keys, hidden test expectations, or class codes to the repository.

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

## 6. Managing Courses, Classes, Sign-In Methods, and Rosters

All day-to-day administration happens inside **Teacher Mode (`#teacher`) → Class Access**. Use the **Teacher Course Switcher** (`CP1 | CP2 | DSA`) in the sidebar or at the top of Teacher Mode to scope management to the active course.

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
- All CSV exports include a UTF-8 BOM (for clean Turkish/Unicode display in Excel) and escape leading formula characters (`=`, `+`, `-`, `@`) to prevent spreadsheet formula injection.

### 6.5 Weekly Calendars (Step 3)

- Each class stores a `calendar` JSON object (`public.classes.calendar`) and `checkpoint_policy` (`public.classes.checkpoint_policy`) for week unlock dates and checkpoint due dates.
- In Step 3, weekly pacing and checkpoint dates can be edited directly from Teacher Mode (or updated per class via SQL `update public.classes set calendar = ... where id = ...`).

### 6.6 Configuring Review Access (Step 4)

- Review access lets students enrolled in a later course (for example, CP2 or DSA) open an earlier course (for example, CP1) under **Review** (`Open for review`) without appearing on that course's Class Explorer League.
- Review grants are stored in `public.review_grants (class_id, target_course_id, enabled)`:

```sql
-- Example: allow a CP2 class to review CP1 material
insert into public.review_grants (class_id, target_course_id, enabled)
values ('<cp2-class-uuid>', 'cp1', true)
on conflict (class_id, target_course_id)
do update set enabled = true, updated_at = now();
```

- Step 4 adds a direct UI toggle for review grants inside Teacher Mode.

### 6.7 End-of-Term Class Cleanup

At the end of a term, you can delete a class's roster data cleanly:

1. Download the final **Download results (CSV)** for your records first.
2. Click **Delete class list…** on the class card and type `DELETE` when prompted.
3. **Multi-class safety:** Deleting a class list removes memberships, active passes, progress, and attempts for **that class**.
   - Students who were only in that class (and have no linked Google account) are completely removed from `public.students`.
   - Students who are still enrolled in another active class (for example, still active in DSA when CP2 ends) **keep their student record, PIN, and all data in their other classes**.

---

## 7. Local Verification (Optional for Maintainers)

Before deploying schema changes, verify the SQL schema on a local throwaway PostgreSQL 16 instance:

```bash
bash tools/platform-tests/db-sql/run.sh
```

Verify the static platform safety checks and browser smoke suite:

```bash
node tools/platform-tests/platform-smoke.mjs
```
