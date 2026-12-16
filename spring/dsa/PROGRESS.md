# DSA Course Build Progress

_Re-read `COURSE_BRIEF.md` and this file at the start of every session. Never store answers, keys, or exam content here._

## Current Phase
- **Phase 1 — Foundation and Week 1** (in progress).

## Done
- **Phase 0 Approved** with instructor answers & corrections:
  - Tagged `main` (`6f97ab1`) as `dsa-14w` and pushed tag to `origin`.
  - Moved existing 14-week DSA site unchanged via `git mv` to `spring/dsa-14w/` (same directory depth).
  - Audited broken/stale links from the move (see Link Audit below; left untouched per instructions).

## In Progress
- Step 2: Initialize local private git repository, copy `python-runtime.js` byte-for-byte into `spring/dsa/assets/`, and prove offline `file://` execution of `collections.deque` and `heapq` in Google Chrome.
- Step 3: Bundle OFL `.woff2` fonts (`Manrope`, `Newsreader`, `JetBrains Mono` with `latin` + `latin-ext` subsets covering Turkish `ğ, Ğ, ş, Ş, İ, ı, ö, Ö, ü, Ü, ç, Ç`).
- Step 4: Build shared component library (`spring/dsa/assets/`) and course-level pages driven by `course-config.js`.
- Step 5: Build complete Week 1 (`spring/dsa/w1/`), verification/release tools (`spring/dsa/tools/`), and Week 1 private material + batch grader.

## Next
- Complete Step 6: Full browser verification (desktop & 360 px mobile, light & dark, offline `file://`, clean console), inspect screenshots, push `spring-dsa`, open Draft PR, and stop for instructor review.

## Approved Decisions & Corrections
1. **Legacy 14-week site**: Preserved untouched at `spring/dsa-14w/` and tagged `dsa-14w` on `main`. New 11-week site built in clean `spring/dsa/`, with no links from the new home page to `spring/dsa-14w/`.
2. **Private instructor material**: Stored outside the public repo in a separate local-only git repository (no remote). Path is read from `DSA_PRIVATE_DIR` env var or git-ignored `spring/dsa/.private-config.json`—never hard-coded in committed public files. Every private text file carries the private-file marker line, enforced absent in public files by `verify_site.py`.
3. **Python runtime**: `python-runtime.js` and `python-runtime-LICENSE.txt` copied byte-for-byte from `aa/assets/` into `spring/dsa/assets/` so `spring/dsa/` runs standalone from a USB drive. Offline `file://` execution with `collections.deque` and `heapq` must be proven in Chrome before building on it.
4. **Offline fonts**: Bundle `.woff2` (`latin` + `latin-ext` for Turkish `ğ, ş, İ, ı, ö, ü, ç`) + `OFL.txt` licenses + system-font fallback.
5. **Proposals A, B, C**:
   - **W5 Ring Buffer**: Uses `[0] * n` (added to W5 Python box), draws unused slots visually empty despite `0` values, overwrites oldest sample for moving-average buffer, refuses new items (`IndexError`) for command queue.
   - **W4 & W7**: Explicit 3-line `temp` swap in W4; list slicing `arr[:mid]` added to W7 Python box.
   - **W10 Heapsort**: Animated as `extract_min` called $n$ times into a new ascending list using `MinHeap`; one-sentence note that in-place heapsort uses a max-heap.
6. **Assignments**: Part B & C always ask for variations/applications distinct from lesson examples and animation references. Batch grader added to private tools; students enter Part A answers into marked variables in `wN_starter.py`.
7. **Animation corrections**: Split linear search vs. binary search (W3) and BFS vs. DFS (W11) into separate algorithm-synced animations; W7 quicksort shows whole quicksort with partition zoomed in; W8 linear probing covers insert & search only (deletion shown in chaining only); full step-by-step sequence tests against Python reference (Correction 10).
8. **Colors & wording**: Swap (`#8A2B6F` / `#F094D4`, `⇄`, dashed border) and Error (`#B52B00` / `#FF8566`, `✕`, diagonal hatch) are visually distinct; all semantic colors verified ≥ 4.5:1 WCAG AA on light & dark backgrounds. Never call memory "the heap" in Week 1.
9. **Syllabus**: No class size, no "WCAG-aligned" claim, offline instructions under "How to use this site", oral check phrased "You may be asked to explain your own submission", `[TBD]` for weights/textbook/dates.
10. **CLO Alignment**: Both weekly outcomes and assessment map agree 100% (`W8` tagged CLO1 for linear probing trace; `W10` tagged CLO2 for $O(\log n)$ costs; `CLO7` tagged consistently in W1, W2, W3, W5, W8, W10, W11 where selection/testing is taught and assessed).
11. **14-week stretch plan (config-driven)**: Nothing hard-codes "11". Weeks, home cards, and exam coverage ranges come from `spring/dsa/assets/course-config.js`. Stretching to 14 weeks splits:
    - Week 7 → Recursion & Call Stack (1w) + Merge Sort & Quicksort (1w)
    - Week 9 → Trees & Traversals (1w) + Binary Search Trees & Balance (1w)
    - Week 11 → Graph Representations, BFS & DFS (1w) + Weighted Shortest Paths (Dijkstra) & Robot Grids (1w)

## Complete Python Staging Allow-List (Weeks 1–11)
- **W1**: Variables & object references, `int`, `float`, `str`, `bool`, `+ - * /`, comparisons (`== != < <= > >=`), booleans (`and or not`), `if`/`elif`/`else`, `print()`, `list` literals & indexing (`a[i]`, `a[-1]`), `len()`, `.append()`, `.copy()`, `for x in seq:` / `for i in range(...):`, `while`, `def` / `return`. *(CP1 refreshers: `Week_01`–`Week_06`, `Week_09`)*
- **W2**: `import` (`import time`, `import math`), `time.perf_counter()`, `math.log2()`, integer floor division `//`. *(CP1: `Week_04`, `Week_05`)*
- **W3**: `list.insert(i, x)`, `list.pop(i)`. *(CP1: `Week_06`)*
- **W4**: Explicit 3-line swap (`temp = a[i]; a[i] = a[j]; a[j] = temp`), `range(start, stop, step)`. *(CP1: `Week_04`, `Week_06`)*
- **W5**: `class`, `__init__`, `self`, methods, `[0] * n`, `%` modulo, `from collections import deque`, `raise IndexError(...)`. *(CP1: `Week_06`, `Week_09`, `Week_10`, `Week_11`)*
- **W6**: `None`, `is None` / `is not None`, default parameter `next_node=None`, `Node` pointer chaining. *(CP1: `Week_09`, `Week_10`)*
- **W7**: Recursive `def` calls, list slicing `arr[:mid]` / `arr[mid:]`. *(CP1: `Week_09`, `Week_10`)*
- **W8**: `dict` (`{}`, `.get()`, `in`), `set` (`set()`, `.add()`, `in`), `ord()`, looping over string characters `for ch in text:`. *(CP1: `Week_07`, `Week_08`)*
- **W9**: Binary tree node attributes (`left`, `right`), recursive tree traversals, `deque` for level-order. *(CP1: `Week_09`)*
- **W10**: Tuples `(priority, task_id)`, `import heapq` (`heappush`, `heappop`, `heapify`). *(CP1: `Week_07`)*
- **W11**: `float("inf")`, combining `dict`, `deque`, and `heapq`. *(CP1: `Week_06`, `Week_07`, `Week_09`)*

## Link Audit for Moved `spring/dsa-14w/` (Untouched)
- **Internal links inside `spring/dsa-14w/`**: Colab links pointing to `https://colab.research.google.com/github/ArifSolmaz/courses/blob/main/spring/dsa/notebooks/Week_01..14.ipynb` and `.../spring/dsa/web/Week_05_P1..P4_*.ipynb` will point to the new `spring/dsa/` path unless updated to `spring/dsa-14w/` or tag `dsa-14w`. Relative links (`../assets/spring.css`, `w1/`..`w14/`) stay intact at the same depth; `/courses/pyquest/dsa/...` still resolves on GitHub Pages.
- **External links outside `spring/dsa/`**:
  - `index.html` (L264–270) and `spring/index.html` (L33, L80–89): link to `spring/dsa/` and `spring/dsa/syllabus.html` (routes still work, but badges/text say "14 weeks" / "Classes Start Gently in Week 2").
  - `pyquest/packs/dsa/projects-catalog.js`: 12 `websiteUrl` links to `../../spring/dsa/projects/*.html` (now in `spring/dsa-14w/projects/`).
  - `tools/platform-tests/platform-smoke.mjs` and `e2e-platform.mjs`: reference `spring/dsa/web/DSA_Course_Dashboard.html` and `DSA_Syllabus.html` (now in `spring/dsa-14w/web/`).
  - `aa/tools/{build_legacy.py,course_reference.html,engineering.html,weeks/w14.html}`: link to `.../spring/dsa/web/DSA_Course_Dashboard.html`.
