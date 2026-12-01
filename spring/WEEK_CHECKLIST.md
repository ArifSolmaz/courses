# Spring Courses — Week Page Quality Checklist

Every weekly lesson page (`spring/{phy102,cp2,dsa}/w1/index.html` through `w14/index.html`), exam-prep page, project page, and full-course `print.html` built in PRs 2–4 MUST satisfy every applicable item below before merge.

## 1. Hard Boundaries & Static Site Rules
- [ ] Only creates or updates allowed files under `spring/{phy102,cp2,dsa}/`.
- [ ] Zero modifications to `fall/`, `aa/`, `pyquest/`, `spring/*/content.md`, `spring/*/web/`, `tools/`, or `.private/`.
- [ ] Plain static HTML, CSS, and JS only — no build step, no server, no login, no database.
- [ ] Zero PyQuest JavaScript or HTML loaded inside `spring/`. Links to `/courses/pyquest/cp2/` (CP2 only) and `/courses/pyquest/dsa/` (DSA only) are plain `<a href>` links. PHY102 has zero PyQuest links.
- [ ] 100% English prose: plain, short sentences; standard physics/CS terms; zero buzzwords or Turkish text.
- [ ] 100% original self-check questions written for the Spring course (never copied from `fall/cp1/pyquest/`, `pyquest/`, or `.private/`).

## 2. Document Structure & Shared Assets
- [ ] Valid `<!DOCTYPE html>`, `<html lang="en" data-theme="light">`, responsive viewport meta, clear `<title>` and `<meta name="description">`.
- [ ] Pre-paint theme bootstrap script in `<head>` reading `localStorage.getItem("spring_theme")`.
- [ ] Loads shared stylesheet `../../assets/spring.css` and shared UI script `../../assets/spring-ui.js`.
- [ ] Correct `data-course` attribute on `<body>`: `phy102`, `cp2`, or `dsa`.
- [ ] Single skip link (`<a class="skip" href="#main">`), clean sticky `.topbar` linking back to course home (`../`), `../syllabus.html`, `../print.html`, Print button (`data-print-page`), and Theme toggle (`data-theme-toggle`).
- [ ] Continuous single-column lesson reading layout (`<main class="lesson-wrap" id="main">`) — no hidden stage tabs blocking linear reading.
- [ ] Bottom `.week-nav` with Previous week (if `w2`–`w14`), Course home (`../`), and Next week (if `w1`–`w13`).

## 3. Pedagogical Completeness (Every Week Page)
- [ ] **Header & Context:** Week number, title, short summary, estimated study time, link to that week's Colab notebook (`https://colab.research.google.com/github/ArifSolmaz/courses/blob/main/spring/<course>/notebooks/Week_XX.ipynb` — file must exist in repo!).
- [ ] **Learning Objectives:** Clear, measurable bulleted list inside `.objectives`.
- [ ] **Core Skill Link:** Explicit `.core-skill-box` connecting the week's topic to the course's core skill:
  - PHY102: *Configuration → Law → Equation → Prediction → Verify*
  - CP2: *Decomposing a problem into small, testable pipeline functions (read → clean → process → output)*
  - DSA: *Build the data structure as a Python class and measure its cost*
- [ ] **Concept Explanations:** Clear subsections with standard notation, tables where useful, and at least one `.callout-mech` connecting the topic to a real mechatronics engineering example.
- [ ] **Worked Examples:** At least 2 complete `.worked-example` blocks showing every step clearly (PHY102: symbolic answer, limiting case, units, interpretation; CP2: clean pure functions + tests; DSA: class implementation + operation count).
- [ ] **Interactive Component (Course-Specific):**
  - **PHY102:** At least 1 interactive plot or calculator built with `../../assets/spring-phy-viz.js` (sliders/inputs updating Canvas/SVG and SI-formatted readouts smoothly). KaTeX 0.16.11 CDN loaded and verified with zero raw/broken math.
  - **CP2:** Editable runnable Python cells (`[data-py-cell]` with `../../assets/spring-pyodide.js`), tested end-to-end in browser with zero tracebacks; uses `time.perf_counter()`, pure functions, explicit exceptions, browser-safe input sizes, and inline `matplotlib` plots where relevant. Link to `/courses/pyquest/cp2/` for extra practice.
  - **DSA:** Editable runnable Python cells (`[data-py-cell]`) AND at least 1 interactive Operation-Counting Widget (`[data-opcount]` with `../../assets/spring-opcount.js`) plotting measured operation counts against `1`, `log n`, `n`, `n log n`, `n²` in linear and log-log scales. Link to `/courses/pyquest/dsa/` for extra practice.
- [ ] **Leveled Exercises (`.exercise-bank`):** Working `.level-filter` (`All`, `Basic`, `Standard`, `Challenge`) with exercises tagged `data-level="basic"`, `"standard"`, and `"challenge"`, each with a collapsible solution `<details class="solution-toggle">`.
- [ ] **Self-Check Quiz (`[data-self-check]`):** At least 4–6 original self-check items mixing numeric/MCQ/short-text with individual `Check` buttons, a `Check all` button, score summary, and worked `.sc-solution` revealed upon checking.
- [ ] **Project Step Box (CP2 & DSA weeks 1–14 ONLY):** Every CP2 and DSA week page ends (before `.week-nav`) with a `.project-step-box` linking that week's topic to the project milestone due next class, linking to `../projects/` and `/courses/pyquest/{cp2,dsa}/`, with **ZERO solutions** (project steps are graded in PyQuest on each student's own dataset).
- [ ] **Project Hub & 12 Project Pages (`spring/{cp2,dsa}/projects/`):** `index.html` lists all 12 projects, random draw assignment, weekly class time split, rules (3–4 min random demos, midterm + W14 live presentation on a new dataset + live code change, 30%/30%/40% grading with mandatory final pass, AI policy), and milestone table; each of the 12 individual project pages includes goal, weekly steps linked to `../wN/`, data format, small public sample dataset (explicitly marked NOT the graded PyQuest dataset), starter code stubs (`# TODO` / `raise NotImplementedError` with **ZERO solutions**), and demo/presentation focus.

## 4. Browser, Mobile, Link & Print Verification
- [ ] **Desktop (1280×800) & Phone (390×844):** Zero console errors, zero uncaught page errors, zero HTTP 404s, zero horizontal overflow (`scrollWidth <= innerWidth + 1`).
- [ ] **Link Integrity:** Every relative link, fragment anchor, Colab notebook link, and "Older pages" link resolves cleanly.
- [ ] **Interactive Execution:** Every Pyodide cell executes without Python errors; every DSA op-count widget plots curves and table cleanly; every PHY102 slider/control updates readouts and canvas cleanly; every self-check quiz grades accurately and reveals solutions.
- [ ] **Print Quality (`@media print` + `print.html`):**
  - Navigation chrome, buttons, and filter bars are hidden in print.
  - All exercise levels are visible in print regardless of filter state.
  - All Python code cells display full unwrapped code (`.py-print-code`) with zero clipping.
  - Worked example steps expand cleanly; no clipped tables, equations, or canvases.
  - Full-course `spring/<course>/print.html` compiles all 14 weeks cleanly with page breaks and an optional "Include solutions when printing" toggle.
