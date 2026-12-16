# DSA Course Build Progress

_Re-read `COURSE_BRIEF.md` and this file at the start of every session. Never store answers, keys, or exam content here._

## Current Phase
- **Phase 0 — Planning** (awaiting instructor approval of the Course Blueprint before creating any course files).

## Done
- Explored `/Users/arf/Documents/GitHub/courses` (`spring/`, `spring/assets/`, `fall/phy101/`, `fall/cp1/`, `aa/w8/`, `assets/`, `.github/workflows/`).
- Verified repository visibility via `gh repo view`: `ArifSolmaz/courses` is **PUBLIC** (`isPrivate: false`, published on GitHub Pages).
- Audited `aa/assets/python-runtime.js`: verified it is a 15 MB self-contained `<script>` bundle (`window.AA_PYTHON_RUNTIME`) using Pyodide WASM + `python_stdlib.zip` (579 modules, including `collections` with `deque` and `heapq`), running inside a Blob Web Worker with zero network calls and zero `fetch()` from disk.
- Audited `fall/cp1/web/Week_01.html`–`Week_14.html` and `fall/cp1/course_manifest.json` to map exact read-only Python refresher link targets.
- Created git branch `spring-dsa` from `main` (`6f97ab1`).
- Saved `spring/dsa/COURSE_BRIEF.md` verbatim.
- Initialized `spring/dsa/PROGRESS.md` and prepared the Phase 0 Course Blueprint.

## In Progress
- Phase 0 blueprint review and instructor approval (waiting on open questions in the Phase 0 response).

## Next
- Upon instructor approval: **Phase 1 — Foundation and Week 1**:
  1. Build the shared component library in `spring/dsa/assets/` (`dsa-theme.css`, `dsa-core.js`, `dsa-viz.js`, `dsa-python.js`, `dsa-quiz.js`, `dsa-game.js`, offline fonts if approved).
  2. Build course-level pages (`index.html`, `syllabus.html`, `glossary.html`, `big-o.html`, `python-refresher.html`).
  3. Build Week 1 (`spring/dsa/w1/`): lesson page, animations (memory aliasing diagram, loop tracer), game ("Program the gripper"), coding exercises (core/stretch/challenge), printable hand-trace worksheet, 20+ question practice bank (`data/quiz.js`), weekly assignment + starter/tests, printable visual cheat sheet, plus instructor-only material in the approved private directory.
  4. Verify Week 1 and all shared components in browser (online & `file://` offline, desktop & 360 px mobile, clean console) and run Python/animation verification tests.
  5. Commit on `spring-dsa`, open PR for Phase 1 review, and stop.

## Decisions and Why
- **Canonical repository path**: `/Users/arf/Documents/GitHub/courses` (up-to-date `main` at `6f97ab1`; `/Users/arf/code/courses` is an older clone and is ignored).
- **Private instructor material location**: Since `ArifSolmaz/courses` is **PUBLIC**, all graded checkpoint quizzes, Midterm/Final exams (A & B), answer keys, assignment solutions, hidden tests, Part A student-number answer scripts, rubrics, oral questions, and session plans will be stored outside the public repository in `/Users/arf/Documents/GitHub/courses-private/spring-dsa/` (pending instructor approval), with a release script publishing only the approved week's assignment solution after its deadline.
- **In-page Python runtime**: Reuse `aa/assets/python-runtime.js` (Pyodide WASM + `collections.deque` + `heapq`, zero CDN, zero `fetch()` from disk) wrapped by `spring/dsa/assets/dsa-python.js`, alongside pre-verified `data-expected-output` fallback blocks so lectures never stall if a lab machine blocks Blob Workers from `file://` (plus an optional one-click local server fallback script in `spring/dsa/tools/`).
- **Question bank format**: Store quizzes and recaps in plain JS data files (`spring/dsa/wN/data/quiz.js` setting `window.DSA_QUIZ_WN`, `data/recap.js` setting `window.DSA_RECAP_WN`) instead of JSON fetched via `fetch()`, so every file loads cleanly via `<script>` on `file://` while remaining decoupled from page logic for future translation/reuse.
- **URL preservation**: Keep `spring/dsa/index.html` and `spring/dsa/syllabus.html` as the canonical course entry points so existing links in root `index.html` and `spring/index.html` continue working without touching any file outside `spring/dsa/`.
