# DSA Course Build Progress

_Re-read `COURSE_BRIEF.md` and this file at the start of every session. Never store answers, keys, or exam content here._

## Current Phase
- **Phase 1 Revision Complete** (awaiting instructor re-review on Draft PR #76 before starting Week 2).

## Done
- **Phase 0 Approved** with instructor answers & corrections.
- **Legacy Move & Item G Link Retargeting**:
  - Tagged `main` (`6f97ab1`) as `dsa-14w`, pushed tag to `origin`, moved legacy 14-week site unchanged via `git mv` to `spring/dsa-14w/`.
  - Dedicated commit `0c53534` retargeted: 75 Colab links inside `spring/dsa-14w/`, 12 `websiteUrl` paths + comment in `pyquest/packs/dsa/projects-catalog.js`, 2 files in `tools/platform-tests/`, and 4 files in `aa/tools/`. Left `index.html` and `spring/index.html` untouched.
  - Platform tests run after `0c53534`: `curriculum-validator.mjs` (82/84; failures: pre-existing CP2/DSA vault parity + `git diff main -- aa/` from approved Item G edits), `security-scan.mjs` (192/194), `platform-smoke.mjs` (47/50; all functional & link checks pass including `spring/dsa-14w/web/` links).
- **Shared Component Library Overhaul (`spring/dsa/assets/`)**:
  - `dsa-theme.css`: Strict single-meaning visual role table (neutral names, active `▸`, compare `?`, move/copy/swap `⇄` dashed, done `✓`, pivot `◆`, error `✕` + hatch); speed-scaled CSS `--viz-dur` motion transitions (`0.5×`, `1×`, `2×`, `0ms` under `prefers-reduced-motion`); line-numbered editor gutter; compact 360 px mobile stack keeping controls, diagram, highlighted line, and caption visible together.
  - `dsa-viz.js`: Reusable persistent SVG components (`createMemoryDiagram`, `createArrayStrip`, `createVarStrip`) keeping DOM nodes alive for real motion, role-filtered legend, mode switcher, and shuffled multi-decision Predict Mode.
  - `dsa-python.js`: `Tab` (+4 spaces), `Shift+Tab` (-4 spaces), `Enter` (auto-indent), synchronized line-number gutter, clean student-only error tracebacks (no Pyodide internal wrapper frames).
  - `dsa-quiz.js`: Shuffled options preserving per-option misconceptions, two-stage feedback (hint on first miss, explanation on second miss or reveal), whitespace-insensitive typed output matching (`[10,99,30]` == `[10, 99, 30]`).
  - `course-config.js`, `index.html`, `syllabus.html`, `big-o.html`: `"Coming soon"`, removed 14-week stretch note from student syllabus, split Big-O into Data Structures vs. Core Algorithms tables, updated verified browser support note (`Chromium/Chrome` and `WebKit/Safari`).
- **Week 1 Public Overhaul (`spring/dsa/w1/`) & Private Updates**:
  - `anim-w1.js`: Rebuilt all 3 animations on shared `DSAViz` primitives with zero hand-placed coordinates; traces every executed CPython line; Animation 3 includes both `apply_gain_copy` and `shift_in_place` modes.
  - `game-w1.js`: Cycle-decomposition true minimum par (`2`, `3`, `3`), clickable gantry slot UI, animated claw/crate playback stopping at first wrong move, Level 3 tests all 6 permutations of `[10, 20, 30]`.
  - `w1/index.html`: Full ground-up Python restart in order (values/decisions → lists/indexing → loops → names/objects/aliasing → functions → data structure & algorithm diagrams → game → exercises → quiz); exact `26.0` mean; untouched starters pass 0 checks.
  - `w1/cheatsheet.html`: Plain-word operation costs (no Big-O), individually centered index labels.
  - `w1/data/quiz.js`: Replaced `w1-q14`, added targeted misconceptions for every wrong option and hints on all questions, added declarative `verify` metadata.
  - `w1/assignment.html` & `w1/starter/test_w1.py`: Added Windows `python test_w1.py` command and readable `[PASS]`/`[FAIL]` output with expected vs. actual values.
  - Private repo: Added `w1/exercise_solutions.py` and updated `w1/solutions_all.html`.
- **Verification Tooling Overhaul (`spring/dsa/tools/`)**:
  - `python_staging.json` & `verify_site.py`: Strict positive Python allow-list (`ast_nodes`, `builtins`, `methods`, `modules`, `allow_str_loop`) enforced across weeks; generic `--week N`.
  - `trace_python.py` & `verify_animations.cjs`: Non-circular `sys.settrace` verifier testing default + 20 random inputs per animation/mode (84 runs matching executed lines & variables identically). Removed `w1_anim_ref.py`.
  - `verify_python_snippets.py`: Generic `--week N`, verifies 0 starter passes, checks private `exercise_solutions.py`, uses declarative `verify` metadata (zero question-ID branches).
  - `verify_browsers.mjs`: Multi-browser Playwright suite testing `Chromium` and `WebKit` across both `file://` and `http://` (attempting `Firefox`, which could not launch inside this macOS sandbox due to profile restriction), testing DOM persistence, speed scaling, 360px single-viewport animation stack, Game losing & winning programs, Tab/Enter + clean `IndentationError` + 0-pass starters + solved exercises, and quiz hint/normalization.

## In Progress
- Phase 1 re-review on Draft PR #76 (`spring-dsa`).

## Next
- Upon instructor approval of Phase 1 revision: **Phase 2** — build Weeks 2–6 one week at a time, then the Midterm pack.
