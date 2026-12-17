# DSA Course Build Progress

_Re-read `COURSE_BRIEF.md` and this file at the start of every session. Never store answers, keys, or exam content here._

## Current Phase
- **Week 2 Complete** — Awaiting short instructor review before starting Weeks 3–6 and the Midterm pack.

## Standing Rules (Week 2 Onward)
4. **Pedagogical order everywhere**: No concept is taught by text and a run box alone. Every unit follows: concrete mechatronics situation → interactive animation → prediction → runnable Python → hand trace → practice.
5. **Negative test cases mandatory**: Every test suite includes cases that must fail (wrong programs lose in games, wrong answers rejected in quizzes, untouched starters pass 0 checks).
6. **Full per-week contact-sheet walkthrough**: One contact-sheet page per week in the private folder (`walkthrough.html` + `walkthrough_shots/`), showing screenshots of every student page, every animation (start, middle, end, and each mode), and every game level (both a win and a loss).
7. **Tracer & seeded randomness**: `trace_python.py` tracks canonical object-identity aliasing (`objK`) and class instances so tests verify arrows as well as values, plus expected exceptions; `verify_animations.cjs` seeds its random generator (`--seed`, default `20260201`) so failures reproduce identically.
8. **Firefox status**: Playwright Firefox fails headless launch inside this macOS sandbox (`Could not find profile folder.`). Keep listing only tested engines (`Chromium/Chrome` and `WebKit/Safari`) in public pages and supply exact manual Firefox verification steps until solved.
9. **Baseline platform tests**: Do NOT change `tools/platform-tests/` or `pyquest/config.js` to silence pre-existing / Item G expected failures.
10. **Runtime behavioral assertions**: Every statement about what the student will see ("about 4× as long", "crosses the deadline") is asserted by a test that runs the page. A format check is not enough.
11. **Define before first use**: Every term or notation is defined in the lesson before its first use. Glossary entries do not count.
12. **Clean notation**: Math in text uses `n²` and `2ⁿ`; Python code uses Python operators (`**`). Never `^` for power.
13. **Genuine exercise variation**: Core, Stretch, and Challenge exercises differ in what they ask, not only in name, and none is a copy of a lesson example.
14. **Truthful charts**: Charts never clip silently; every series is distinguishable at some setting; captions are checked against plotted values.

## 14-Week Stretch Plan (Reference Only — Not Built Now)
- Regular 14-week terms can stretch this config-driven course by splitting:
  1. Week 7 → Recursion (call stack & recursion trees) + Fast Sorting (merge sort & quicksort)
  2. Week 9 → General Trees & Traversals + Binary Search Trees
  3. Week 11 → Graph Representations, BFS & DFS + Shortest Paths (Dijkstra) & Warehouse Grids

## Done
- **Phase 0 & Phase 1 Approved** (Draft PR #76 on branch `spring-dsa`).
- **Legacy Move & Item G Link Retargeting**: Tagged `main` (`6f97ab1`) as `dsa-14w`, moved legacy site unchanged to `spring/dsa-14w/`, and updated downstream links cleanly in commit `0c53534`.
- **Shared Component Library (`spring/dsa/assets/`) & Tooling (`spring/dsa/tools/`)**:
  - `dsa-theme.css`, `dsa-core.js`, `dsa-python.js`, `dsa-quiz.js` (with custom recap title/saveScore options), `dsa-game.js`, `course-config.js`.
  - `dsa-viz.js`: Persistent SVG components (`createMemoryDiagram`, `createArrayStrip` with `showNegIdx` & `errorSlot`, `createVarStrip`, `createBranchDiagram`, `createDotGrid`, `createGrowthChart`).
  - `trace_python.py` & `verify_animations.cjs`: `sys.settrace` step parity including object-identity aliases, class instances, expected exceptions, and seeded PRNG (`--seed 20260201`).
  - `verify_python_snippets.py` & `verify_site.py`: Strict positive allow-list AST checks (`python_staging.json`), `data-expected-regex` timing checks, untouched assignment starter 0-pass + private reference solution 100%-pass checks.
  - `capture_walkthrough.mjs`: Generic `--week N` contact-sheet generator into private folder.
- **Week 1 Finished (`spring/dsa/w1/` & private `w1/`)**:
  - Added 3 missing interactive animations built on `DSAViz` components: `w1-branch-tracer`, `w1-index-strip` (positive/negative indices, `.append()`, `IndexError`), and `w1-range-while` (4 modes: `range(n)`, `range(a,b)`, `range(a,b,step)`, `while`), bringing Week 1 to 6 animations total (210 traced inputs matching CPython `sys.settrace`).
  - Fixed Unit 1 (`temp_c = 32`), Unit 3 (`"while stops at step ="`), and Unit 5 (`None` one-sentence intro + `TypeError` on `total + 10`) wording; added `allow_none: true` for Week 1.
  - Updated `w1_starter.py` & `test_w1.py` so untouched starter passes 0 of 9 checks, and captured Week 1 walkthrough contact sheet (33 screenshots in private repo).
- **Week 2 Complete (`spring/dsa/w2/` & private `w2/`)**:
  - `w2/index.html`: Week 1 visual recap + 5 recall questions (`data/recap.js`); Python box + CP1 refresher links; Unit 1 Best vs. Worst Case Scanner (`w2-best-worst`); Unit 2 Loop Operation Dot Grid (`w2-dot-grid`: single, square, triangular, halving); Unit 3 Big-O rules + Growth-Rate Race (`w2-growth-race` with interactive `n` slider) + live `time.perf_counter()` experiment; Unit 4 `"Will It Finish?"` 3-level game (`game-w2.js`); Unit 5 3 coding exercises (0-pass untouched starters); Unit 6 24-question bank (`data/quiz.js`).
  - `w2/worksheet.html`, `w2/cheatsheet.html`, `w2/assignment.html`, `w2/starter/{w2_starter.py, test_w2.py, data/sensor_batch_w2.txt}`.
  - Private `w2/`: `session_plan.html`, `checkpoint_quiz.html`, `checkpoint_key.html`, `solutions_all.html`, `assignment_solution_publishable.html`, `exercise_solutions.py`, `reference_solution.py`, `test_w2_hidden.py` (75/75), `part_a_checker.py`, `rubric_and_oral.md`, `walkthrough.html` (24 screenshots).

## In Progress
- Short instructor review of Week 2 (`spring-dsa` Draft PR #76).

## Next
- Upon approval of Week 2: build Weeks 3–6 one week at a time and the Midterm pack.
