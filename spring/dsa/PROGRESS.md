# DSA Course Build Progress

_Re-read `COURSE_BRIEF.md` and this file at the start of every session. Never store answers, keys, or exam content here._

## Current Phase
- **Phase 1 — Foundation and Week 1 Complete** (awaiting instructor review on Draft PR before Phase 2).

## Done
- **Phase 0 Approved** with instructor answers & corrections.
- **Step 1 (Legacy Move)**: Tagged `main` (`6f97ab1`) as `dsa-14w`, pushed tag to `origin`, moved legacy 14-week site unchanged via `git mv` to `spring/dsa-14w/`, and audited affected links.
- **Step 2 (Private Repo & Offline Python Runtime Proof)**:
  - Initialized separate local-only git repository for instructor material (no remote; path resolved via `DSA_PRIVATE_DIR` env var or git-ignored `.private-config.json`).
  - Copied `python-runtime.js` and `python-runtime-LICENSE.txt` byte-for-byte from `aa/assets/` into `spring/dsa/assets/`.
  - Proved `file://` offline execution of `from collections import deque` and `import heapq` in real Google Chrome 157 (`DEQUE_OK:10:[20, 30, 40]`, `HEAPQ_OK:1:[2, 3, 8, 5]`, 0 console/page errors). Note: Microsoft Edge is not installed on this macOS host.
- **Step 3 (Offline Fonts)**: Bundled OFL `.woff2` fonts (`Manrope`, `Newsreader`, `JetBrains Mono`, `latin` + `latin-ext`, 530.8 KB total, verified Turkish glyph coverage `ğ Ğ ş Ş İ ı ö Ö ü Ü ç Ç`) and `OFL.txt` licenses in `spring/dsa/assets/fonts/`.
- **Step 4 (Shared Library & Course Pages)**:
  - Built `course-config.js` (single source of truth for weeks, exams, CLOs, glossary, Big-O table, and Python refreshers — zero hard-coded "11"), `dsa-theme.css` (Okabe-Ito >= 4.5:1 semantic contrast on light/dark, swap != error, dual encoding, 360px mobile, projector fullscreen, reduced-motion, A4 print), `dsa-core.js`, `dsa-viz.js`, `dsa-python.js`, `dsa-quiz.js`, `dsa-game.js`.
  - Built `index.html`, `syllabus.html`, `glossary.html`, `big-o.html`, `python-refresher.html`.
- **Step 5 (Week 1 Public, Tools & Private)**:
  - Public (`spring/dsa/w1/`): `index.html` (3 animations, Program the Gripper game, 3 auto-checked Python exercises, 10-from-24 practice quiz), `anim-w1.js`, `game-w1.js`, `data/quiz.js`, `worksheet.html`, `cheatsheet.html`, `assignment.html`, `starter/{w1_starter.py,test_w1.py,data/bioreactor_log_w1.txt}`.
  - Tools (`spring/dsa/tools/`): `python_staging.json`, `w1_anim_ref.py`, `verify_animations.cjs`, `verify_python_snippets.py`, `verify_site.py`, `publish_solution.py`, `start_offline_server.py`, `chrome_cdp.mjs`, `verify_browser_w1.mjs`.
  - Private (local-only repo): Week 1 session plan + no-computer fallback, graded 15-min checkpoint quiz + key, complete worked solutions, `reference_solution.py`, `test_w1_hidden.py` (75/75 PASS), `part_a_checker.py`, `rubric_and_oral.md`, and `tools/batch_grade.py` (tested on mock valid/failing submissions).
- **Step 6 (Verification)**:
  - `verify_site.py`: PASS (zero private markers, zero external URLs, zero hardcoded private paths, all links valid, contrast >= 4.5:1, Week 1 Python AST staging & wording checks).
  - `verify_python_snippets.py`: PASS (3 in-page examples, 3 exercise suites, 11 code quiz items across 24 questions).
  - `verify_animations.cjs`: PASS (7 input cases across all 3 Week 1 animations matched Python 3 reference step-by-step identically).
  - `publish_solution.py --week 1` smoke-tested and cleaned up.
  - `verify_browser_w1.mjs` (offline `file://` Chrome 157, 1280px & 360px, light & dark): PASS across all 9 pages, all 3 animations, all 3 game levels, live Pyodide examples & exercises, and Practice Quiz with 0 console/page errors; screenshots inspected.

## In Progress
- Phase 1 instructor review of Draft PR on `spring-dsa`.

## Next
- After Phase 1 approval: **Phase 2** — build Weeks 2–6 one week at a time (verifying each in Chrome offline/desktop/mobile + Python/animation tests before starting the next), followed by the Midterm pack (review pack, practice exam, Midterm A & B in private repo).

## Approved Decisions & Corrections
1. **Legacy 14-week site**: Preserved untouched at `spring/dsa-14w/` and tagged `dsa-14w` on `main`. New 11-week site built in clean `spring/dsa/`, with no links from the new home page to `spring/dsa-14w/`.
2. **Private instructor material**: Stored outside the public repo in a separate local-only git repository (no remote). Path is read from `DSA_PRIVATE_DIR` env var or git-ignored `spring/dsa/.private-config.json`—never hard-coded in committed public files. Every private text file carries the private-file marker line, enforced absent in public files by `verify_site.py`.
3. **Python runtime**: `python-runtime.js` and `python-runtime-LICENSE.txt` copied byte-for-byte from `aa/assets/` into `spring/dsa/assets/` so `spring/dsa/` runs standalone from a USB drive.
4. **Offline fonts**: Bundled `.woff2` (`latin` + `latin-ext` for Turkish `ğ, ş, İ, ı, ö, ü, ç`) + `OFL.txt` licenses + system-font fallback.
5. **Proposals A, B, C**:
   - **W5 Ring Buffer**: Uses `[0] * n` (added to W5 Python box), draws unused slots visually empty despite `0` values, overwrites oldest sample for moving-average buffer, refuses new items (`IndexError`) for command queue.
   - **W4 & W7**: Explicit 3-line `temp` swap in W4; list slicing `arr[:mid]` added to W7 Python box.
   - **W10 Heapsort**: Animated as `extract_min` called $n$ times into a new ascending list using `MinHeap`; one-sentence note that in-place heapsort uses a max-heap.
6. **Assignments**: Part B & C always ask for variations/applications distinct from lesson examples and animation references. Batch grader in private tools; students enter Part A answers into marked variables in `wN_starter.py`.
7. **Animation corrections**: Split linear search vs. binary search (W3) and BFS vs. DFS (W11) into separate algorithm-synced animations; W7 quicksort shows whole quicksort with partition zoomed in; W8 linear probing covers insert & search only (deletion shown in chaining only); full step-by-step sequence tests against Python reference.
8. **Colors & wording**: Swap (`#8A2B6F` / `#F094D4`, `⇄`, dashed border) and Error (`#B52B00` / `#FF8566`, `✕`, diagonal hatch) are visually distinct; all semantic colors verified >= 4.5:1 on light & dark backgrounds. Never call memory "the heap" in Week 1.
9. **Syllabus**: No class size, no accessibility audit claim, offline instructions under "How to use this site", oral check phrased "You may be asked to explain your own submission", `[TBD]` for weights/textbook/dates.
10. **CLO Alignment**: Both weekly outcomes and assessment map agree 100% (`W8` tagged CLO1 for linear probing trace; `W10` tagged CLO2 for $O(\log n)$ costs; `CLO7` tagged consistently in W1, W2, W3, W5, W8, W10, W11).
11. **14-week stretch plan (config-driven)**: Driven by `spring/dsa/assets/course-config.js`. Stretching to 14 weeks splits W7 (Recursion + Fast Sorting), W9 (Trees + BSTs), and W11 (Graph Traversals + Dijkstra/Grids).

## Link Audit for Moved `spring/dsa-14w/` (Untouched)
- **Internal links inside `spring/dsa-14w/`**: Colab links pointing to `https://colab.research.google.com/github/ArifSolmaz/courses/blob/main/spring/dsa/notebooks/Week_01..14.ipynb` and `.../spring/dsa/web/Week_05_P1..P4_*.ipynb` will point to the new `spring/dsa/` path unless updated to `spring/dsa-14w/` or tag `dsa-14w`. Relative links (`../assets/spring.css`, `w1/`..`w14/`) stay intact at the same depth; `/courses/pyquest/dsa/...` still resolves on GitHub Pages.
- **External links outside `spring/dsa/`**:
  - `index.html` (L264–270) and `spring/index.html` (L33, L80–89): link to `spring/dsa/` and `spring/dsa/syllabus.html` (routes still work, but badges/text say "14 weeks" / "Classes Start Gently in Week 2").
  - `pyquest/packs/dsa/projects-catalog.js`: 12 `websiteUrl` links to `../../spring/dsa/projects/*.html` (now in `spring/dsa-14w/projects/`).
  - `tools/platform-tests/platform-smoke.mjs` and `e2e-platform.mjs`: reference `spring/dsa/web/DSA_Course_Dashboard.html` and `DSA_Syllabus.html` (now in `spring/dsa-14w/web/`).
  - `aa/tools/{build_legacy.py,course_reference.html,engineering.html,weeks/w14.html}`: link to `.../spring/dsa/web/DSA_Course_Dashboard.html`.
