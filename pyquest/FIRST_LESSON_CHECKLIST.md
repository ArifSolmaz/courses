# PyQuest Arena — First Lesson Instructor Checklists

Printable 5–10 minute checklists for launching **CP2**, **DSA**, and **CP1**, plus a 30-second weekly in-class routine sheet. For full backend setup details, see [SETUP.md](SETUP.md).

---

## Before Any Spring Class (One-Time Platform Setup — 5 min)

- [ ] **Check `pyquest/config.js`**: confirm `supabaseUrl` and `supabasePublishableKey` point to the **new** multi-course Supabase project (never the live Fall CP1 project).
- [ ] **Rebuild and apply private migration**: run the variant generator locally, then paste and run `pyquest/.private/platform-migration.sql` in the new Supabase project's **SQL Editor** (includes `pyquest/supabase-schema.sql`, CP1/CP2/DSA answer vaults, and all 5,940 Step 7 project variants):
  ```bash
  node tools/platform-tests/generate-project-variants.mjs --rebuild-migration
  ```
- [ ] **Check Google OAuth redirect URLs** in Supabase **Authentication → URL Configuration**: confirm all 4 trailing-slash URLs are listed:
  - `https://arifsolmaz.github.io/courses/pyquest/`
  - `https://arifsolmaz.github.io/courses/pyquest/cp1/`
  - `https://arifsolmaz.github.io/courses/pyquest/cp2/`
  - `https://arifsolmaz.github.io/courses/pyquest/dsa/`
- [ ] **Test Teacher Mode**: open `https://arifsolmaz.github.io/courses/pyquest/`, sign in with Google, and confirm **Teacher Mode** opens with the **CP1 | CP2 | DSA** course switcher.

---

## CP2 — First Lesson Checklist (`/courses/pyquest/cp2/`)

Open **Teacher Mode (`#teacher`)** and switch the course switcher to **CP2**.

### Before Class (5–10 min)

- [ ] **1. Create class** (**Class Access → Create Class**):
  - Enter display name and academic year / term.
  - Set **Sign-in method** to **Student number + PIN**.
  - Set or **Generate** a class code, then click **Create class**.
- [ ] **2. Set calendar & checkpoint policy** (**Calendar & Policy**):
  - Set **Term start date**, **Class days**, **Holidays**, and **Exam weeks** → click **Save Calendar**.
  - Set **Checkpoint weight (%)**, **Late penalty (% off)**, **Drop lowest scores**, and **Attempts allowed** → click **Save Policy**.
- [ ] **3. Enable Review Access** (**Review Access**):
  - Turn **CP1** ON (or click **Enable recommended**).
- [ ] **4. Upload class list & print PINs** (**Class Access → Class list · student number + PIN**):
  - Paste or upload the class CSV/TSV → click **Upload class list**.
  - Immediately click **Print PIN slips** (and optionally **Download PINs (CSV)** before leaving the page — PINs are shown once).
- [ ] **5. Set up Term Projects** (**Projects**):
  - Confirm **Project Grading Policy** defaults: `30%` weekly steps / `30%` random demos / `40%` final live presentation, late step score `0%`, and **Require passing the final live presentation to pass the project** checked (**Save Policy** if edited).
  - Click **Assign Projects by Random Draw** (distributes all 12 projects evenly and assigns each student a fixed dataset variant).

### In Class — Week 1 (5 h: ~2 h lecture · 1.5 h PyQuest · 1.5 h project)

- [ ] Hand out printed PIN slips.
- [ ] Write the link and class code on the board: `https://arifsolmaz.github.io/courses/pyquest/cp2/`
- [ ] Have students sign in (class code → student number + 6-digit PIN) and complete:
  1. **CP1 Placement Check** (`#diagnostic`) — ungraded, 8 questions; points weak CP1 skills to CP1 Review.
  2. **Week 1 `CORE`** items (Refactoring Mindset & `CONFIG` pattern).
  3. **Project Lab** (`#projects`) — inspect assigned project, public sample, starter skeleton, and weekly steps.

---

## DSA — First Lesson Checklist (`/courses/pyquest/dsa/`)

Open **Teacher Mode (`#teacher`)** and switch the course switcher to **DSA**.

### Before Class (5–10 min)

- [ ] **1. Create class** (**Class Access → Create Class**):
  - Enter display name and academic year / term.
  - Set **Sign-in method** to **Student number + PIN**.
  - Set or **Generate** a class code, then click **Create class**.
- [ ] **2. Set calendar & checkpoint policy** (**Calendar & Policy**):
  - Set **Term start date**, **Class days**, **Holidays**, and **Exam weeks** → click **Save Calendar**.
  - Confirm **Checkpoint Grading Policy** → click **Save Policy**.
- [ ] **3. Enable Review Access** (**Review Access**):
  - Click **Enable recommended** (**CP1** and **CP2** ON).
- [ ] **4. Upload class list & print new PINs** (**Class Access → Class list · student number + PIN**):
  - Paste or upload the class CSV/TSV → click **Upload class list**.
  - Students already imported into CP2 automatically keep their existing 6-digit PIN. Click **Print PIN slips** for brand-new students (and optionally **Download PINs (CSV)**).
- [ ] **5. Set up Term Projects** (**Projects**):
  - Confirm **Project Grading Policy** (`30%` steps / `30%` demos / `40%` final, late step score `0%`, **Require passing the final live presentation to pass the project** checked).
  - Click **Assign Projects by Random Draw**.

### In Class — Week 1 (3 h: 1 h lecture · 1 h PyQuest · 1 h project with random demos)

- [ ] Hand out PIN slips to brand-new students (returning CP2 students use their existing PIN).
- [ ] Write the link and class code on the board: `https://arifsolmaz.github.io/courses/pyquest/dsa/`
- [ ] Have students sign in and complete:
  1. **Week 1 Onboarding** (*Welcome to PyQuest DSA: Count Scan Steps*).
  2. **CP1 + CP2 Warm-Up Check** (`#diagnostic`) — ungraded, 8 questions; points weak skills to CP1 or CP2 Review.
  3. **Python Classes Primer Part 1** (*Python Classes Primer 1: SensorReading*) and remaining Week 1 `CORE` items.
  4. **Project Lab** (`#projects`) — inspect assigned project, public sample, starter skeleton, and weekly steps.

---

## CP1 — First Lesson Checklist (Next Fall, After Step 8 Switchover — `/courses/pyquest/cp1/`)

> **Live Fall CP1 notice:** Keep the current live Fall CP1 class on `/courses/fall/cp1/pyquest/` untouched until you confirm the fall term is completely over. Use `/courses/pyquest/cp1/` only for the next Fall cohort after switchover.

Open **Teacher Mode (`#teacher`)** and switch the course switcher to **CP1**.

### Before Class (5 min)

- [ ] **1. Create class** (**Class Access → Create Class**):
  - Enter display name and academic year / term.
  - Set **Sign-in method** to **Google + class code**.
  - Set or **Generate** a class code, then click **Create class**.
- [ ] **2. Calendar & checkpoint policy** (**Calendar & Policy**):
  - Optional: set **Term start date**, **Class days**, and **Checkpoint Grading Policy** — or check **Open all weeks** to keep all 14 weeks open as in fall.

### In Class — Week 1

- [ ] Write the link and class code on the board: `https://arifsolmaz.github.io/courses/pyquest/cp1/`
- [ ] Students sign in with Google and enter the class code once to join the class.

---

## Quick In-Class Routines (Weeks 2–14)

### 1. Weekly Random Project Demos (`Projects → Random In-Class Demos`)
1. Enter **Draw N students**, **Week**, and a short **Session label**, then click **Draw Students** (the server prioritizes students with the fewest demos so far).
2. For each presenting student, select a rubric score and optional one-line note, then click **Save Demo Score**:
   - **0** — Not ready / cannot explain
   - **1** — Works, weak explanation
   - **2** — Works & explains clearly
3. If a drawn student is absent, click **Mark Absent & Redraw** (their draw count stays unchanged and a replacement is drawn immediately).

### 2. Weekly Pacing & Misconception Check (`Pacing & Grades`)
1. Check **Who Is Behind** to spot students missing earlier weeks' `CORE`.
2. Scan **Most Common Mistakes This Week** for the top 2–3 misconceptions to clarify at the start of lecture.
3. Review **Diagnostic Results per Skill** (Weeks 1–3) and **Review Activity in Other Courses** to see who is using CP1/CP2 review.
4. Click any student/week cell in the grid to **Excuse** or **Unexcuse** a missed checkpoint (server recalculates grades). Click **Download Pacing & Grades CSV** anytime.

### 3. Midterm & Week 14 Live Data Drops (`Projects → Live Data Drop Control`)
1. Select the presenting student and phase (**Midterm Presentation** or **Final Presentation**).
2. Click **Release Unseen Dataset** — the student receives an unseen variant (`40..44`) in **Project Lab** with a live elapsed timer.
3. Wait for the status pill to switch to **Submitted: Passed** (or **Submitted: Failed**), give a quick live code-change request, then fill in:
   - **Live change task** (one line) and **Live change completed**: **Yes** / **Partly** / **No**
   - **Presentation score (0–100)** and **Pass** / **Fail** gate
   - Optional **Teacher note**
4. Click **Save Presentation Result** (server updates the final project grade immediately). Export final grades via **Download Project Grades CSV**.

### 4. Forgotten PIN or 15-Minute Lockout (`Class Access`)
- Click **Show class list** on the class card → click **New PIN** next to the student's row. This generates a fresh 6-digit PIN, clears any lockout, and signs out old sessions for that student.
