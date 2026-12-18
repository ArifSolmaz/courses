# Build the complete Data Structures and Algorithms course

I teach this course; you design and produce all of it: lessons, animations, games, quizzes, assignments, exams and every solution. The aim is a course that is easy to learn from and easy to teach from, without losing the fundamentals. Start by planning. Do not create course files until I approve the plan (section 11).

## 1. Course facts
- Course: Data Structures and Algorithms (DSA), second-year Mechatronics Engineering, 20–25 students.
- Length: 11 teaching weeks, one 3-hour session per week (three 50-minute hours).
- Exams: midterm after Week 6 (covers Weeks 1–6); final after Week 11 (whole course, about 70% from Weeks 7–11). Both are held outside the 11 teaching weeks, on paper, closed book, 90 minutes.
- Language: English. Code, identifiers and file names are always in English.
- Programming language: Python 3, standard library only.

## 2. The students
They are future mechatronics engineers, not software engineers. They have taken introductory programming but remember little of it: loops and lists are shaky, functions are uncertain, classes are almost unknown. They understand things they can see and touch. If a week only works for a student who is already fluent in Python, that week has failed.

Therefore:
- Week 1 restarts Python with exactly what this course needs.
- Each week has a short "Python you need this week" box that teaches a language feature before its first use (classes in Week 5, references and `None` in Week 6, dictionaries and sets in Week 8, tuples and `heapq` in Week 10). Never use a feature that has not been introduced.
- Where a matching lesson exists in my Computer Programming I pages (`fall/cp1/`), link to it as a refresher. Link only; never copy or edit those pages.
- Student-facing code is short (about 25 lines at most per example), uses descriptive names, and avoids type hints, comprehensions, lambda, decorators and generators. Comments say why, not what.

## 3. Teaching approach: see it first
"Extremely visual" is the core requirement, not decoration.
- Teach every concept in this order: (1) a concrete mechatronics situation, (2) an animation the student controls, (3) the student predicts the next step, (4) only then the Python code, highlighted line by line in step with the animation, (5) a trace by hand, (6) practice.
- Every data-structure operation and every algorithm in the syllabus gets its own interactive animation. Every week has at least one game. Every definition has a diagram. No screen is a wall of text.
- Each week is anchored in a realistic scenario from robots, sensors, actuators, controllers or production lines. Do not invent facts about real products.
- The fundamentals are not watered down. By the end, students must be able to trace each algorithm by hand, implement the core structures in Python, state and justify the Big-O cost of each operation, and choose the right structure for a problem.
- Use the standard textbook name for every concept. A playful name in a game never replaces the real term.
- Draw all visuals in code (SVG or canvas). No stock images and no figures copied from books or websites.

## 4. Where it lives and technical rules
- Build inside this courses repository under `spring/dsa/`, one folder per week (`w1/` … `w11/`). Explore the repository first and follow the naming, layout and look of my existing course sites (for example `fall/phy101/`); if a different convention already exists for spring courses, follow that one.
- Do not modify, move or reformat anything outside `spring/dsa/`. The fall courses are still in use; leave them, the Algorithm Analysis site and PyQuest untouched.
- Static site only (HTML, CSS, JavaScript), served by GitHub Pages with no backend.
- Offline: the classroom sometimes has no internet. Every page, animation and game must work with no network, opened straight from disk by double-click. Keep all libraries and fonts in the repository; no CDN links. This rules out anything that needs a web server (in most browsers, `fetch` of local files and ES module imports fail from disk).
- Python shown on a page must be runnable and editable in the page. Pick a runtime that meets the offline rule and runs all course code, including `collections.deque` and `heapq`. Check how the Algorithm Analysis Week 8 page does this and reuse it if it qualifies. If the runtime cannot load, the page still shows the code and its expected output, so a lecture never stalls. If no runtime can meet both rules, say so in the plan and propose the best compromise (for example a one-click local start script).
- Must work on lab PCs (Chrome, Edge), on a projector (large type; animations can go full screen) and on a phone (360 px wide, touch).
- Accessibility: color-blind-safe palette, never color alone to carry meaning, keyboard-operable controls, reduced-motion respected.
- Students work at their own pace: save progress (sections done, quiz scores, game levels) in the browser with localStorage, and keep the site usable when storage is unavailable. A student who missed the class must be able to complete the week alone from the page.
- Keep all questions in separate data files, not inside page logic, in a form that still loads from disk, so they can be reused on other platforms and translated later.
- Course-level pages: home (week cards with progress), syllabus, a visual glossary, a cumulative Big-O comparison table of all structures, and a Python refresher index.
- Git: work on a branch named `spring-dsa`, commit per finished unit, open a pull request at each review point. Never push to the main branch.

## 5. Syllabus
Use this plan. If you see a good reason to change it, propose the change in the plan; do not change it silently. The animations and games listed are the minimum; add more wherever a concept still lacks one.

**Week 1 — Python restart and thinking in steps**
- Content: names and objects (references, aliasing), lists and indexing, loops, functions; what "data structure" and "algorithm" mean; tracing code by hand.
- Animations: memory diagram that updates line by line (`b = a` versus `b = a.copy()`); loop tracer.
- Game: "Program the gripper" — write the step list for a pick-and-place robot that can only compare and swap two boxes.
- Scenario: a temperature-sensor log held in a list (minimum, maximum, mean, readings above a limit).

**Week 2 — Measuring algorithms: counting steps and Big-O**
- Content: counting operations; best and worst case; growth rates 1, log n, n, n log n, n², 2ⁿ; Big-O and its two simplification rules; timing experiments.
- Animations: growth-rate race with an n slider; nested loops drawn as a grid of dots filling in beside a live operation counter.
- Game: "Will it finish?" — bet on which routine meets the deadline as n grows, then watch the race.
- Scenario: a controller must finish its loop in 1 ms; which algorithm still fits as the number of sensors grows?

**Week 3 — Arrays and searching**
- Content: how a list sits in memory; O(1) indexing; why insert and delete shift elements; append and capacity doubling (intuition only); linear search; binary search. Implement both searches.
- Animations: insert and delete with shifting cells; capacity doubling; binary search with `low`, `mid`, `high` markers.
- Game: number-guessing duel against the computer; fewest guesses wins.
- Scenario: thermistor calibration table — find the temperature for a measured resistance.

**Week 4 — Elementary sorting**
- Content: bubble, selection and insertion sort; comparisons versus swaps; in-place and stable sorting; why they are O(n²); when insertion sort is the right choice. Implement insertion sort; trace all three.
- Animations: bar visualizer with counters; side-by-side race on random, nearly sorted and reversed input.
- Game: "Sort by hand" — sort a row of crates using only the moves the chosen algorithm allows; fewest operations wins.
- Scenario: median filter that removes spikes from a noisy distance sensor.

**Week 5 — Stacks and queues**
- Content: LIFO and FIFO; push, pop, peek, enqueue, dequeue and their costs; building them with a list, with `collections.deque`, and as a fixed-size ring buffer; first classes (`class Stack`); bracket matching as the worked application. Implement stack, queue and ring buffer.
- Animations: stack of plates; conveyor-belt queue; ring buffer with head and tail wrapping around.
- Game: train shunting — reorder wagons using a siding that behaves as a stack.
- Scenario: the command queue of a 3D printer or CNC machine; a ring buffer feeding a moving-average filter.

**Week 6 — Linked lists**
- Content: nodes and references; traverse, insert, delete at head, middle and tail; singly versus doubly linked; list versus linked-list trade-offs. Implement a singly linked list; trace the doubly linked one.
- Animations: node-and-arrow diagrams with pointer rewiring shown one assignment at a time, including the classic mistake of losing the rest of the list.
- Game: "Rewire it" — drag arrows to insert and delete without losing a node.
- Scenario: an editable waypoint list for a robot path.

**Midterm (Weeks 1–6)**

**Week 7 — Recursion and fast sorting**
- Content: base case and recursive case; the call stack (link back to Week 5); recursion trees; merge sort; quicksort and partition; why O(n log n); quicksort's worst case. Implement simple recursive functions and merge sort; trace quicksort by hand.
- Animations: call-stack frames pushing and popping; recursion tree growing; merge sort splitting and merging; quicksort partition.
- Game: Tower of Hanoi with a minimum-move counter; "Be the partition".
- Scenario: merging time-stamped logs from several sensors into one ordered record; sorting 10³ to 10⁶ measurements and comparing with the Week 4 sorts.

**Week 8 — Hash tables**
- Content: key → value; hash function and buckets; collisions (chaining and linear probing); load factor and resizing; Python `dict` and `set`; average O(1) versus worst-case O(n). Implement chaining; trace linear probing.
- Animations: keys dropping into buckets; chains growing; a probe sequence; resize and rehash.
- Game: "Hash it" — compute each key's bucket yourself, resolve collisions, keep the load factor under control.
- Scenario: finding the handler for a CAN-bus message ID; counting error codes in a machine log.

**Week 9 — Trees and binary search trees**
- Content: tree vocabulary; binary trees; pre-order, in-order, post-order and level-order traversal; the BST property; search, insert, delete (three cases); balanced versus degenerate shape (mention that self-balancing trees exist; do not implement them). Implement search, insert and traversals; trace delete by hand.
- Animations: BST search, insert and delete; traversal order lighting up; sorted input producing a "stick".
- Game: "Plant the tree" — drag each key to its place; "Traversal runner" — click the nodes in the right order.
- Scenario: a robot as a tree of links (base → arm → wrist → two gripper fingers).

**Week 10 — Heaps and priority queues**
- Content: the priority-queue idea; a binary heap as a complete tree stored in a list; parent and child index arithmetic; sift up and sift down; insert and extract-min in O(log n); heapsort; `heapq`. Implement a min-heap; trace heapsort.
- Animations: tree view and list view side by side, moving together.
- Game: "Task scheduler" — keep the heap valid while jobs with priorities arrive and leave.
- Scenario: alarm and task prioritization in a machine controller.

**Week 11 — Graphs and path finding**
- Content: vertices and edges; directed, undirected, weighted; adjacency list versus matrix; BFS with a queue and shortest paths in unweighted graphs; DFS with a stack or recursion; Dijkstra with a priority queue; grids as graphs. Implement BFS and DFS; trace Dijkstra by hand and run it from provided code.
- Animations: BFS frontier spreading over a grid; DFS diving and backtracking; Dijkstra with edge weights; path reconstruction.
- Game: "Warehouse robot" — draw obstacles, pick the algorithm, then race your own path against it.
- Scenario: AGV navigation in a warehouse; a maze-solving robot.

**Final exam (whole course)**

## 6. What every week contains
For students (in `spring/dsa/wN/`):
1. Lesson page for the 3-hour session, built in the order given in section 3, opening (from Week 2) with a recap of the previous week: a one-screen visual summary and five quick recall questions.
2. The week's animations and game (section 7).
3. In-page coding exercises at three levels (core, stretch, challenge) with automatic checks.
4. Hand-trace worksheet (printable): students fill in the state of the structure step by step.
5. Practice quiz: 10 questions drawn from a bank of at least 20, so a retake differs.
6. Weekly assignment (section 8).
7. Visual cheat sheet: one printable page with the diagrams, the operations with their Big-O costs, and the common mistakes.

Student pages contain student content only: no lesson plans, timings or teacher notes.

For me (instructor material, section 10):
8. Session plan, one page: Hour 1 recap and concepts with animations; Hour 2 game, hand tracing in pairs, code-along; Hour 3 independent practice, checkpoint quiz, assignment briefing. Include one no-computer classroom activity (cards, or students acting as list cells) as a fallback.
9. Graded checkpoint quiz: 10 questions, 15 minutes, printable, with different questions from the practice bank. It counts toward the grade.
10. Full solutions to everything in the week.

## 7. Standards for animations, games and quizzes
Animations
- Controls: play/pause, step forward, step back, speed, reset, random input, type-your-own input.
- Always visible: the structure, labeled indices and pointers (`i`, `low`, `mid`, `head`), the Python code with the current line highlighted, a one-sentence caption saying what is happening and why, and live counters (comparisons, swaps, steps).
- Predict mode: the animation pauses at decision points and asks the student what happens next.
- Truthful: the steps come from running the real algorithm on the current input, never from hand-made frames, and every movement corresponds to a real operation. Add automated tests comparing each animation's final result and operation counts with the Python reference implementation.
- One visual language for the whole course: the same colors and shapes mean the same thing every week. Build it once as a shared component library with a legend, and reuse it.

Games
- The mechanic is the algorithm: a student can win only by applying the concept correctly. No trivia quiz dressed up as a game.
- Three levels of 3–7 minutes each, instant feedback that explains a wrong move, no time pressure on level 1, score saved locally.

Quizzes
- Mixed question types: multiple choice, numeric answer, put in order, "what is the state after step k", "what does this print", find the bug.
- Each question has its own Check button and the page has a Check all button. Feedback on a wrong answer addresses the specific misconception behind it.
- Tag every question with week, learning outcome and difficulty.

## 8. Weekly assignments
About 2–3 hours of student work, due before the next session.
- Part A, trace by hand: on an input derived from the student's own number, so answers differ between students.
- Part B, code: a starter `.py` file with function stubs and tests the student runs with plain `python`; nothing to install.
- Part C, apply: use the week's structure on the mechatronics scenario with data you provide (for example a sensor log).

For me: reference solution, the full test suite including tests students do not see, a script that prints the correct Part A answer for any student number, a marking rubric out of 100, the common mistakes, and three short oral questions I can ask to confirm a student understands their own submission.

## 9. Exams
- Midterm and final, each in two parallel versions (A and B) of equal difficulty, 100 points, print-ready A4.
- Mix: multiple choice, tracing (fill in the structure after each operation), code reading (output and Big-O), and short code completion (at most 10 lines). At least half the points come from tracing and code reading. No question tests memorized library trivia.
- For each version: a worked answer key, a marking scheme with partial-credit rules, and a table mapping each question to its week and learning outcome.
- For students, before each exam: a review pack (visual summary of the weeks covered plus a mixed practice set) and one practice exam in the same format with full solutions. Practice exams share no questions with the real ones.

## 10. Solutions and private material
Every recap question, exercise, worksheet, quiz question, assignment, practice exam and real exam has a full worked solution.
- Show the work: every intermediate state as a diagram (the list after each pass, the tree after each insertion), not only the final answer. For any calculation, write the general formula in symbols first, say what each symbol means, then put in the numbers.
- Every piece of solution code has been run. Every "what does this print" answer comes from running the code.
- Graded checkpoint quizzes, exams, answer keys, assignment solutions and hidden tests must never be reachable by students. Before writing any of them, check whether this repository is public. If it is, propose in the plan where instructor-only material will live so it is never pushed there, and wait for my approval.
- Provide a script that publishes the assignment solution for week N to the student site, so I can release each one after its deadline.

## 11. How to work
This is many sessions of work. Go in phases and stop where marked.
- Before anything else, save this brief unchanged as `spring/dsa/COURSE_BRIEF.md` and start `spring/dsa/PROGRESS.md` (done, in progress, next, decisions and why). Re-read both at the start of every session. Never put answers or exam content in them. These two files are the only ones you may create before the plan is approved.
- Phase 0, plan (stop for approval). Explore the repository, then give me a course blueprint: 6–8 measurable course learning outcomes; outcomes per week; the syllabus with any proposed changes; an assessment map showing where each outcome is taught and assessed; every animation and game with one line on its mechanic; the technical design (shared components, in-page Python runtime, offline approach, location of private material); a draft syllabus page with grading weights, textbook and dates left blank for me; and your open questions.
- Phase 1, foundation and Week 1 (stop for review). Build the shared component library and complete Week 1 to the full standard as the reference for all other weeks. Show it to me running in the browser. Apply my feedback to the shared templates so later weeks inherit it.
- Phase 2, Weeks 2–6 one at a time, then the midterm pack (review pack, practice exam, midterm A and B). Stop for review.
- Phase 3, Weeks 7–11 one at a time, then the final pack. Stop for review.
- Phase 4, whole-course check: consistent terms and visuals, working links, every learning outcome taught and assessed, later weeks building correctly on earlier ones (recursion on the stack, heap on tree and list, BFS on the queue, Dijkstra on the heap), and a fresh run of all tests.

While working:
- Finish and verify one week before starting the next. One excellent week is worth more than three thin ones.
- Verify in the browser, not by reading code: open each page, operate every control of every animation and game through to the end, test the offline case, check the console is clean, and attach screenshots or recordings to your walkthrough.
- If something ambiguous affects many files, ask me. For small choices, decide, note it in `PROGRESS.md`, and continue.
- Do not invent anything: no made-up program output, no unverified complexity claims, no made-up textbook references.

## 12. A week is done when
- [ ] Everything in section 6 exists and meets sections 7, 8 and 10.
- [ ] Every animation and game has been operated in the browser, online and offline, at desktop and phone width, with a clean console.
- [ ] All Python in the week runs, all tests pass, and the animation tests match the Python reference.
- [ ] Every answer key has been checked by running code or by a second, independent derivation.
- [ ] No Python feature is used before it is introduced.
- [ ] A student who missed the class could finish the week alone.
- [ ] Nothing outside `spring/dsa/` has changed and nothing private is in the public repository.
- [ ] `PROGRESS.md` is up to date.
