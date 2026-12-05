// PyQuest Platform — Data Structures and Algorithms (DSA) Weeks 5–9 Public Bank & Coach Lessons
// PUBLIC REPOSITORY FILE: ZERO answers, reference solutions, hidden tests, or op-budget secrets.
(() => {
  "use strict";

  const deepFreeze = (obj) => {
    if (obj && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const k of Object.keys(obj)) deepFreeze(obj[k]);
    }
    return obj;
  };

  const DATA = {
  "items": [
    {
      "id": "dsa-w05-trace-callstack",
      "course_id": "dsa",
      "week": 5,
      "w": 5,
      "topic": "dsa_w05_recursion",
      "topicId": "dsa_w05_recursion",
      "part": "CORE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 15,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: Tracing Recursive Call Frames on the Stack",
      "q": "Every recursive call pushes a new stack frame (just like Week 4's LIFO `Stack`) until the base case returns and unwinds the frames in reverse order.\n\nStep through Trace It (click **Re-run trace** to replay) on `factorial(4)`. How many call frames are active on the stack at peak depth (when `factorial(0)` is running), and in what order do the return values unwind?",
      "prompt": "Every recursive call pushes a new stack frame (just like Week 4's LIFO `Stack`) until the base case returns and unwinds the frames in reverse order.\n\nStep through Trace It (click **Re-run trace** to replay) on `factorial(4)`. How many call frames are active on the stack at peak depth (when `factorial(0)` is running), and in what order do the return values unwind?",
      "code": "def factorial(n):\n    if n <= 0:\n        return 1\n    return n * factorial(n - 1)\n",
      "starter_code": "",
      "options": [
        "5 frames deep (n=4, 3, 2, 1, 0); returns unwind 1 -> 1 -> 2 -> 6 -> 24",
        "4 frames deep (n=4, 3, 2, 1); returns unwind 24 -> 6 -> 2 -> 1",
        "1 frame deep because Python reuses the same frame for every call",
        "5 frames deep; returns unwind 24 -> 6 -> 2 -> 1 -> 1"
      ],
      "skills": [
        "recursion"
      ],
      "prerequisites": [
        "dsa_w04_stacks_queues"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Count every active call frame from `factorial(4)` down to the base case `factorial(0)`.",
        "Because the call stack is LIFO, the innermost call `factorial(0)` returns first (`1`), then `factorial(1)` returns `1`, up to `factorial(4)` returning `24`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "call_stack",
      "driver": "res = factorial(4)\n",
      "watchDriver": "res = factorial(4)\n",
      "watchVar": "",
      "maxSteps": 30
    },
    {
      "id": "dsa-w05-code-bom-mass",
      "course_id": "dsa",
      "week": 5,
      "w": 5,
      "topic": "dsa_w05_recursion",
      "topicId": "dsa_w05_recursion",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Recursive Bill-of-Materials Mass Calculator",
      "prompt": "A mechatronics robot arm is described by a nested Bill of Materials (BOM) dictionary:\n```python\npart = {\"name\": \"gripper\", \"mass_g\": 120.0, \"parts\": [...]}\n```\nEach sub-assembly inside `part[\"parts\"]` has the exact same dictionary shape (an empty list `[]` means a single base component with no sub-parts).\n\nWrite a recursive function `total_mass(part)` that returns the combined mass in grams of `part` plus all nested sub-parts inside `part[\"parts\"]`.",
      "task": "A mechatronics robot arm is described by a nested Bill of Materials (BOM) dictionary:\n```python\npart = {\"name\": \"gripper\", \"mass_g\": 120.0, \"parts\": [...]}\n```\nEach sub-assembly inside `part[\"parts\"]` has the exact same dictionary shape (an empty list `[]` means a single base component with no sub-parts).\n\nWrite a recursive function `total_mass(part)` that returns the combined mass in grams of `part` plus all nested sub-parts inside `part[\"parts\"]`.",
      "skills": [
        "recursion"
      ],
      "prerequisites": [
        "dsa-w05-trace-callstack"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "starter": "def total_mass(part):\n    # Base case: part['parts'] is empty -> returns part['mass_g'].\n    # Recursive case: add total_mass(sub) for every sub in part['parts'].\n    pass\n",
      "starter_code": "def total_mass(part):\n    # Base case: part['parts'] is empty -> returns part['mass_g'].\n    # Recursive case: add total_mass(sub) for every sub in part['parts'].\n    pass\n",
      "tests": [
        {
          "name": "Single component with no sub-parts",
          "expr": "total_mass({'name': 'bolt', 'mass_g': 12.5, 'parts': []})"
        },
        {
          "name": "Nested arm assembly BOM",
          "expr": "total_mass({'name': 'arm', 'mass_g': 300.0, 'parts': [{'name': 'servo', 'mass_g': 85.0, 'parts': []}, {'name': 'wrist', 'mass_g': 60.0, 'parts': [{'name': 'jaw_L', 'mass_g': 20.0, 'parts': []}, {'name': 'jaw_R', 'mass_g': 20.0, 'parts': []}]}]})"
        }
      ],
      "hints": [
        "Start with `total = part['mass_g']`, then loop `for sub in part['parts']: total += total_mass(sub)`.",
        "When `part['parts']` is empty `[]`, the loop executes 0 times and returns `part['mass_g']` cleanly as the base case!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Single component with no sub-parts",
            "expr": "total_mass({'name': 'bolt', 'mass_g': 12.5, 'parts': []})"
          },
          {
            "name": "Nested arm assembly BOM",
            "expr": "total_mass({'name': 'arm', 'mass_g': 300.0, 'parts': [{'name': 'servo', 'mass_g': 85.0, 'parts': []}, {'name': 'wrist', 'mass_g': 60.0, 'parts': [{'name': 'jaw_L', 'mass_g': 20.0, 'parts': []}, {'name': 'jaw_R', 'mass_g': 20.0, 'parts': []}]}]})"
          }
        ]
      },
      "fn": "total_mass"
    },
    {
      "id": "dsa-w05-measure-fib-memo",
      "course_id": "dsa",
      "week": 5,
      "w": 5,
      "topic": "dsa_w05_recursion",
      "topicId": "dsa_w05_recursion",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: Naive Recursion vs First-Look Memoization",
      "prompt": "The starter `fib_memo(n, memo=None)` currently recomputes overlapping subproblems from scratch (exponential ~`2^n` work!).\n\n1. Click **Run & Measure** first to watch the estimated operation cost (PyQuest cost model) explode as `n` grows from `5` to `22`.\n2. Take a **first look at memoization** (full dynamic programming is covered later in Year 3 Algorithm Analysis): initialize `if memo is None: memo = {}`, check `if n in memo: return memo[n]` (`O(1) expected`), and store `memo[n]` before returning so `fib_memo(22)` stays under the estimated operation budget.\n3. Classify the Big-O growth class of your memoized implementation.",
      "task": "The starter `fib_memo(n, memo=None)` currently recomputes overlapping subproblems from scratch (exponential ~`2^n` work!).\n\n1. Click **Run & Measure** first to watch the estimated operation cost (PyQuest cost model) explode as `n` grows from `5` to `22`.\n2. Take a **first look at memoization** (full dynamic programming is covered later in Year 3 Algorithm Analysis): initialize `if memo is None: memo = {}`, check `if n in memo: return memo[n]` (`O(1) expected`), and store `memo[n]` before returning so `fib_memo(22)` stays under the estimated operation budget.\n3. Classify the Big-O growth class of your memoized implementation.",
      "skills": [
        "recursion",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w05-trace-callstack"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp2:adv_funcs"
      ],
      "starter": "def fib_memo(n, memo=None):\n    # Currently slow naive recursion (~2^n): add a dict cache using memo=None!\n    if n <= 1:\n        return n\n    return fib_memo(n - 1, memo) + fib_memo(n - 2, memo)\n",
      "starter_code": "def fib_memo(n, memo=None):\n    # Currently slow naive recursion (~2^n): add a dict cache using memo=None!\n    if n <= 1:\n        return n\n    return fib_memo(n - 1, memo) + fib_memo(n - 2, memo)\n",
      "readOnlyCode": false,
      "sizes": [
        5,
        10,
        14,
        18,
        22
      ],
      "driverTemplate": "val = fib_memo(n)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Base and small values",
          "expr": "[fib_memo(0), fib_memo(1), fib_memo(6), fib_memo(10)]"
        },
        {
          "name": "Larger n computes quickly without shared mutable default",
          "expr": "fib_memo(25)"
        }
      ],
      "hints": [
        "Always guard `if memo is None: memo = {}` (never write `memo={}` in the function header!).",
        "Once `memo[n]` is saved, each value `0..n` is computed only once -> O(n) expected total work."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Base and small values",
            "expr": "[fib_memo(0), fib_memo(1), fib_memo(6), fib_memo(10)]"
          },
          {
            "name": "Larger n computes quickly without shared mutable default",
            "expr": "fib_memo(25)"
          }
        ]
      },
      "opBudget": {
        "n": 22,
        "maxOps": 4000,
        "label": "O(n) expected memoized recursion budget at n=22"
      },
      "compareSeries": {
        "label": "Naive fib_naive ~O(2^n)",
        "code": "def fib_naive(n):\n    if n <= 1:\n        return n\n    return fib_naive(n - 1) + fib_naive(n - 2)\n",
        "driverTemplate": "val = fib_naive(n)\n"
      }
    },
    {
      "id": "dsa-w05-prac-factorial",
      "course_id": "dsa",
      "week": 5,
      "w": 5,
      "topic": "dsa_w05_recursion",
      "topicId": "dsa_w05_recursion",
      "part": "CORE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Safe Recursive factorial(n) with Input Guard",
      "prompt": "Write a recursive function `factorial(n)`:\n- If `n < 0`, raise `ValueError('n must be non-negative')` so negative inputs never trigger infinite recursion\n- Base case: if `n <= 1`, return `1`\n- Recursive step: return `n * factorial(n - 1)`",
      "task": "Write a recursive function `factorial(n)`:\n- If `n < 0`, raise `ValueError('n must be non-negative')` so negative inputs never trigger infinite recursion\n- Base case: if `n <= 1`, return `1`\n- Recursive step: return `n * factorial(n - 1)`",
      "skills": [
        "recursion"
      ],
      "prerequisites": [
        "dsa-w05-trace-callstack"
      ],
      "review_prerequisites": [
        "cp2:contracts"
      ],
      "starter": "def factorial(n):\n    # Guard n < 0 with ValueError, handle base case n <= 1, recurse on n - 1.\n    pass\n",
      "starter_code": "def factorial(n):\n    # Guard n < 0 with ValueError, handle base case n <= 1, recurse on n - 1.\n    pass\n",
      "tests": [
        {
          "name": "Base cases 0 and 1, plus 5!",
          "expr": "[factorial(0), factorial(1), factorial(5)]"
        }
      ],
      "hints": [
        "Check `if n < 0: raise ValueError('n must be non-negative')` before the base case check."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Base cases 0 and 1, plus 5!",
            "expr": "[factorial(0), factorial(1), factorial(5)]"
          }
        ]
      },
      "fn": "factorial"
    },
    {
      "id": "dsa-w05-prac-trace-basecase",
      "course_id": "dsa",
      "week": 5,
      "w": 5,
      "topic": "dsa_w05_recursion",
      "topicId": "dsa_w05_recursion",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Missing Base Case & Stack Overflow",
      "prompt": "Click **Trace My Code** to watch `countdown_sum(3)` keep recursing into negative numbers (`3 -> 2 -> 1 -> 0 -> -1 -> ...`) because it lacks a stopping base case!\n\nAdd the base case so `countdown_sum(n)` returns `0` whenever `n <= 0`, and returns `n + countdown_sum(n - 1)` otherwise. Then click **Trace My Code** to see the call stack unwind cleanly.",
      "task": "Click **Trace My Code** to watch `countdown_sum(3)` keep recursing into negative numbers (`3 -> 2 -> 1 -> 0 -> -1 -> ...`) because it lacks a stopping base case!\n\nAdd the base case so `countdown_sum(n)` returns `0` whenever `n <= 0`, and returns `n + countdown_sum(n - 1)` otherwise. Then click **Trace My Code** to see the call stack unwind cleanly.",
      "structureType": "call_stack",
      "starter": "def countdown_sum(n):\n    # BUG: missing base case when n <= 0!\n    return n + countdown_sum(n - 1)\n",
      "starter_code": "def countdown_sum(n):\n    # BUG: missing base case when n <= 0!\n    return n + countdown_sum(n - 1)\n",
      "driver": "ans_sum = countdown_sum(3)\n",
      "watchDriver": "ans_sum = countdown_sum(3)\n",
      "watchVar": "",
      "maxSteps": 30,
      "skills": [
        "recursion"
      ],
      "prerequisites": [
        "dsa-w05-trace-callstack"
      ],
      "review_prerequisites": [],
      "tests": [
        {
          "name": "Stops cleanly at base case for positive, zero, and negative",
          "expr": "[countdown_sum(4), countdown_sum(0), countdown_sum(-2)]"
        }
      ],
      "hints": [
        "Return `0` immediately when `n <= 0` so both `0` and negative arguments terminate safely."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Stops cleanly at base case for positive, zero, and negative",
            "expr": "[countdown_sum(4), countdown_sum(0), countdown_sum(-2)]"
          }
        ]
      }
    },
    {
      "id": "dsa-w05-prac-concept-memo-trap",
      "course_id": "dsa",
      "week": 5,
      "w": 5,
      "topic": "dsa_w05_recursion",
      "topicId": "dsa_w05_recursion",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Base Cases & Safe None Sentinel for Memo Caches",
      "q": "Why should a memoized recursive helper write `def fib_memo(n, memo=None):` instead of `def fib_memo(n, memo={}):`, and what two rules prevent infinite recursion?",
      "prompt": "Why should a memoized recursive helper write `def fib_memo(n, memo=None):` instead of `def fib_memo(n, memo={}):`, and what two rules prevent infinite recursion?",
      "code": "",
      "starter_code": "",
      "options": [
        "memo=None avoids sharing one mutable dict across unrelated calls; termination requires a reachable base case and strictly smaller subproblems",
        "Python forbids dicts as default arguments with a SyntaxError; recursion stops automatically after 10 calls",
        "memo={} resets on every recursive call; termination only needs an if-statement anywhere",
        "Memoization eliminates the base case so only memo={} matters"
      ],
      "skills": [
        "recursion",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w05-measure-fib-memo"
      ],
      "review_prerequisites": [
        "cp2:adv_funcs"
      ],
      "hints": [
        "Remember CP2's mutable-default rule: default argument objects are created once at function definition time.",
        "Every recursive branch must make strict progress toward a stopping base case."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w05-chal-beat-steps",
      "course_id": "dsa",
      "week": 5,
      "w": 5,
      "topic": "dsa_w05_recursion",
      "topicId": "dsa_w05_recursion",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: Memoized Actuator Step Sequences",
      "prompt": "A stepper actuator can advance by either `1` or `2` notches on each command. The starter `count_step_sequences(n, memo=None)` counts how many distinct sequences reach notch `n`, but repeats subproblems in ~`2^n` work!\n\n1. Click **Run & Measure** to inspect the exponential estimated operation cost (PyQuest cost model) baseline.\n2. Cache each `n` in `memo` (creating `memo = {}` when `memo is None`) so `n = 24` stays well under the estimated operation budget.\n3. Classify your fast solution's Big-O growth class.",
      "task": "A stepper actuator can advance by either `1` or `2` notches on each command. The starter `count_step_sequences(n, memo=None)` counts how many distinct sequences reach notch `n`, but repeats subproblems in ~`2^n` work!\n\n1. Click **Run & Measure** to inspect the exponential estimated operation cost (PyQuest cost model) baseline.\n2. Cache each `n` in `memo` (creating `memo = {}` when `memo is None`) so `n = 24` stays well under the estimated operation budget.\n3. Classify your fast solution's Big-O growth class.",
      "skills": [
        "recursion",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w05-measure-fib-memo"
      ],
      "review_prerequisites": [],
      "starter": "def count_step_sequences(n, memo=None):\n    # Slow naive recursion (~2^n): add memoization with memo=None!\n    if n <= 1:\n        return 1\n    return count_step_sequences(n - 1, memo) + count_step_sequences(n - 2, memo)\n",
      "starter_code": "def count_step_sequences(n, memo=None):\n    # Slow naive recursion (~2^n): add memoization with memo=None!\n    if n <= 1:\n        return 1\n    return count_step_sequences(n - 1, memo) + count_step_sequences(n - 2, memo)\n",
      "readOnlyCode": false,
      "sizes": [
        6,
        12,
        16,
        20,
        24
      ],
      "driverTemplate": "ways = count_step_sequences(n)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Small notch counts",
          "expr": "[count_step_sequences(0), count_step_sequences(1), count_step_sequences(4), count_step_sequences(6)]"
        }
      ],
      "hints": [
        "Store `memo[n] = count_step_sequences(n - 1, memo) + count_step_sequences(n - 2, memo)` after checking `if n in memo:`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Small notch counts",
            "expr": "[count_step_sequences(0), count_step_sequences(1), count_step_sequences(4), count_step_sequences(6)]"
          }
        ]
      },
      "opBudget": {
        "n": 24,
        "maxOps": 4500,
        "label": "O(n) expected memoized step count budget at n=24"
      },
      "compareSeries": {
        "label": "Naive recursion ~O(2^n)",
        "code": "def count_step_sequences(n):\n    if n <= 1:\n        return 1\n    return count_step_sequences(n - 1) + count_step_sequences(n - 2)\n",
        "driverTemplate": "ways = count_step_sequences(n)\n"
      }
    },
    {
      "id": "dsa-w05-chal-bom-deepest",
      "course_id": "dsa",
      "week": 5,
      "w": 5,
      "topic": "dsa_w05_recursion",
      "topicId": "dsa_w05_recursion",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Maximum BOM Nesting Depth",
      "prompt": "Given a nested Bill of Materials dictionary `part = {\"name\": ..., \"mass_g\": ..., \"parts\": [...]}`:\n\nWrite `max_assembly_depth(part)` returning the maximum number of assembly levels:\n- A single base component with `part[\"parts\"] == []` has depth `1`.\n- An assembly with sub-parts has depth `1 + max(max_assembly_depth(sub) for sub in part[\"parts\"])`.",
      "task": "Given a nested Bill of Materials dictionary `part = {\"name\": ..., \"mass_g\": ..., \"parts\": [...]}`:\n\nWrite `max_assembly_depth(part)` returning the maximum number of assembly levels:\n- A single base component with `part[\"parts\"] == []` has depth `1`.\n- An assembly with sub-parts has depth `1 + max(max_assembly_depth(sub) for sub in part[\"parts\"])`.",
      "skills": [
        "recursion"
      ],
      "prerequisites": [
        "dsa-w05-code-bom-mass"
      ],
      "review_prerequisites": [],
      "starter": "def max_assembly_depth(part):\n    # Return 1 when part['parts'] is empty, else 1 + deepest sub-part depth.\n    pass\n",
      "starter_code": "def max_assembly_depth(part):\n    # Return 1 when part['parts'] is empty, else 1 + deepest sub-part depth.\n    pass\n",
      "tests": [
        {
          "name": "Single component has depth 1",
          "expr": "max_assembly_depth({'name': 'bolt', 'mass_g': 5.0, 'parts': []})"
        },
        {
          "name": "Asymmetric nested BOM returns deepest branch",
          "expr": "max_assembly_depth({'name': 'arm', 'mass_g': 200, 'parts': [{'name': 'motor', 'mass_g': 80, 'parts': []}, {'name': 'wrist', 'mass_g': 50, 'parts': [{'name': 'jaw', 'mass_g': 15, 'parts': [{'name': 'pad', 'mass_g': 3, 'parts': []}]}]}]})"
        }
      ],
      "hints": [
        "Check `if not part['parts']: return 1` first so `max(...)` is never called on an empty sequence."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Single component has depth 1",
            "expr": "max_assembly_depth({'name': 'bolt', 'mass_g': 5.0, 'parts': []})"
          },
          {
            "name": "Asymmetric nested BOM returns deepest branch",
            "expr": "max_assembly_depth({'name': 'arm', 'mass_g': 200, 'parts': [{'name': 'motor', 'mass_g': 80, 'parts': []}, {'name': 'wrist', 'mass_g': 50, 'parts': [{'name': 'jaw', 'mass_g': 15, 'parts': [{'name': 'pad', 'mass_g': 3, 'parts': []}]}]}]})"
          }
        ]
      },
      "fn": "max_assembly_depth"
    },
    {
      "id": "dsa-w05-chk",
      "course_id": "dsa",
      "week": 5,
      "w": 5,
      "topic": "dsa_w05_recursion",
      "topicId": "dsa_w05_recursion",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 5 Checkpoint · Recursion, Call Stack & Memoization",
      "prompt": "Complete Week 5 Checkpoint. Each variant pairs call-stack and growth checks with a hidden-test recursive coding task from Week 5 CORE.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "recursion",
        "big_o"
      ],
      "prerequisites": [
        "dsa_w04_stacks_queues"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w05-chk-v0-q1",
              "course_id": "dsa",
              "week": 5,
              "w": 5,
              "topic": "dsa_w05_recursion",
              "topicId": "dsa_w05_recursion",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Peak Call-Stack Depth for factorial(5)",
              "q": "When `factorial(5)` runs down to base case `if n <= 0: return 1`, how many call frames sit on the call stack at the deepest moment?",
              "prompt": "When `factorial(5)` runs down to base case `if n <= 0: return 1`, how many call frames sit on the call stack at the deepest moment?",
              "code": "def factorial(n):\n    if n <= 0:\n        return 1\n    return n * factorial(n - 1)\n",
              "starter_code": "",
              "options": [
                "6 frames (n = 5, 4, 3, 2, 1, 0)",
                "5 frames",
                "1 frame",
                "120 frames"
              ],
              "skills": [
                "recursion"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w05-chk-v0-q2",
              "course_id": "dsa",
              "week": 5,
              "w": 5,
              "topic": "dsa_w05_recursion",
              "topicId": "dsa_w05_recursion",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Naive vs Memoized Fibonacci Growth",
              "q": "How does caching results in a dictionary (`fib_memo(n, memo=None)`) change the time complexity compared to `fib_naive(n)`?",
              "prompt": "How does caching results in a dictionary (`fib_memo(n, memo=None)`) change the time complexity compared to `fib_naive(n)`?",
              "code": "",
              "starter_code": "",
              "options": [
                "Reduces exponential (~2^n) repeated work to O(n) expected time",
                "Reduces O(n^2) work to O(1) total time",
                "Leaves complexity exponential (~2^n) because it is still recursive",
                "Reduces O(n log n) work to O(log n) time"
              ],
              "skills": [
                "recursion",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w05-chk-v0-c1",
              "course_id": "dsa",
              "week": 5,
              "w": 5,
              "topic": "dsa_w05_recursion",
              "topicId": "dsa_w05_recursion",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Recursive BOM Total Mass",
              "prompt": "Write `total_mass(part)` returning the sum of `part['mass_g']` plus all nested sub-parts inside `part['parts']`.",
              "task": "Write `total_mass(part)` returning the sum of `part['mass_g']` plus all nested sub-parts inside `part['parts']`.",
              "skills": [
                "recursion"
              ],
              "starter": "def total_mass(part):\n    pass\n",
              "starter_code": "def total_mass(part):\n    pass\n",
              "tests": [
                {
                  "name": "Nested BOM sum",
                  "expr": "total_mass({'name': 'base', 'mass_g': 100.0, 'parts': [{'name': 'link', 'mass_g': 40.0, 'parts': [{'name': 'pin', 'mass_g': 5.0, 'parts': []}]}]})"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Nested BOM sum",
                    "expr": "total_mass({'name': 'base', 'mass_g': 100.0, 'parts': [{'name': 'link', 'mass_g': 40.0, 'parts': [{'name': 'pin', 'mass_g': 5.0, 'parts': []}]}]})"
                  }
                ]
              },
              "fn": "total_mass"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w05-chk-v1-q1",
              "course_id": "dsa",
              "week": 5,
              "w": 5,
              "topic": "dsa_w05_recursion",
              "topicId": "dsa_w05_recursion",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Two Rules for Terminating Recursion",
              "q": "What guarantees that a recursive function terminates instead of hitting `RecursionError`?",
              "prompt": "What guarantees that a recursive function terminates instead of hitting `RecursionError`?",
              "code": "",
              "starter_code": "",
              "options": [
                "A reachable base case that returns without recursing, plus every recursive call moving strictly closer to it",
                "Using a `for` loop inside every recursive function",
                "Passing `memo={}` as a default argument",
                "Naming the parameter `n`"
              ],
              "skills": [
                "recursion"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w05-chk-v1-q2",
              "course_id": "dsa",
              "week": 5,
              "w": 5,
              "topic": "dsa_w05_recursion",
              "topicId": "dsa_w05_recursion",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Call Stack Discipline",
              "q": "Which Week 4 data structure models how Python tracks active recursive function calls?",
              "prompt": "Which Week 4 data structure models how Python tracks active recursive function calls?",
              "code": "",
              "starter_code": "",
              "options": [
                "LIFO Stack — the most recently called frame finishes and pops first",
                "FIFO Queue — the oldest frame finishes first",
                "Fixed RingBuffer — oldest frames are silently dropped",
                "Python set — frames unwind in arbitrary order"
              ],
              "skills": [
                "recursion"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w05-chk-v1-c1",
              "course_id": "dsa",
              "week": 5,
              "w": 5,
              "topic": "dsa_w05_recursion",
              "topicId": "dsa_w05_recursion",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Memoized fib_memo(n, memo=None)",
              "prompt": "Implement `fib_memo(n, memo=None)` using a dictionary cache (`if memo is None: memo = {}`) so `fib_memo(30)` runs in O(n) expected time.",
              "task": "Implement `fib_memo(n, memo=None)` using a dictionary cache (`if memo is None: memo = {}`) so `fib_memo(30)` runs in O(n) expected time.",
              "skills": [
                "recursion",
                "big_o"
              ],
              "starter": "def fib_memo(n, memo=None):\n    pass\n",
              "starter_code": "def fib_memo(n, memo=None):\n    pass\n",
              "tests": [
                {
                  "name": "Base values and fib_memo(10)",
                  "expr": "[fib_memo(0), fib_memo(1), fib_memo(7), fib_memo(10)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Base values and fib_memo(10)",
                    "expr": "[fib_memo(0), fib_memo(1), fib_memo(7), fib_memo(10)]"
                  }
                ]
              },
              "fn": "fib_memo"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w05-chk-v2-q1",
              "course_id": "dsa",
              "week": 5,
              "w": 5,
              "topic": "dsa_w05_recursion",
              "topicId": "dsa_w05_recursion",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Trace Recursive Return Value",
              "q": "What does `power_two(4)` return?",
              "prompt": "What does `power_two(4)` return?",
              "code": "def power_two(k):\n    if k == 0:\n        return 1\n    return 2 * power_two(k - 1)\n\nprint(power_two(4))\n",
              "starter_code": "",
              "options": [
                "16",
                "8",
                "32",
                "4"
              ],
              "skills": [
                "recursion"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w05-chk-v2-q2",
              "course_id": "dsa",
              "week": 5,
              "w": 5,
              "topic": "dsa_w05_recursion",
              "topicId": "dsa_w05_recursion",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Space Complexity of Linear Recursion",
              "q": "What is the extra call-stack space used by `factorial(n)`?",
              "prompt": "What is the extra call-stack space used by `factorial(n)`?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n) stack frames",
                "O(1) stack frames",
                "O(log n) stack frames",
                "O(n^2) stack frames"
              ],
              "skills": [
                "recursion",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w05-chk-v2-c1",
              "course_id": "dsa",
              "week": 5,
              "w": 5,
              "topic": "dsa_w05_recursion",
              "topicId": "dsa_w05_recursion",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Count Total Parts in Nested BOM",
              "prompt": "Write a recursive function `count_bom_parts(part)` that counts `part` itself (`1`) plus all nested sub-parts inside `part['parts']`.",
              "task": "Write a recursive function `count_bom_parts(part)` that counts `part` itself (`1`) plus all nested sub-parts inside `part['parts']`.",
              "skills": [
                "recursion"
              ],
              "starter": "def count_bom_parts(part):\n    pass\n",
              "starter_code": "def count_bom_parts(part):\n    pass\n",
              "tests": [
                {
                  "name": "Counts root and all nested sub-parts",
                  "expr": "count_bom_parts({'name': 'arm', 'mass_g': 100, 'parts': [{'name': 'm1', 'mass_g': 20, 'parts': []}, {'name': 'wrist', 'mass_g': 30, 'parts': [{'name': 'jaw', 'mass_g': 10, 'parts': []}]}]})"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Counts root and all nested sub-parts",
                    "expr": "count_bom_parts({'name': 'arm', 'mass_g': 100, 'parts': [{'name': 'm1', 'mass_g': 20, 'parts': []}, {'name': 'wrist', 'mass_g': 30, 'parts': [{'name': 'jaw', 'mass_g': 10, 'parts': []}]}]})"
                  }
                ]
              },
              "fn": "count_bom_parts"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    },
    {
      "id": "dsa-w06-code-binary-search",
      "course_id": "dsa",
      "week": 6,
      "w": 6,
      "topic": "dsa_w06_search",
      "topicId": "dsa_w06_search",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Build It: Iterative binary_search & lower_bound",
      "prompt": "When sensor timestamps are sorted, **binary search** cuts the remaining search window in half on every step — giving **O(log n)** worst-case lookups!\n\nImplement two pure functions on sorted ascending lists:\n- `binary_search(sorted_items, target)`: maintain inclusive bounds `lo = 0`, `hi = len(sorted_items) - 1`; return an index `mid` where `sorted_items[mid] == target`, or `-1` if absent.\n- `lower_bound(sorted_items, target)` (the intuition behind Python's `bisect.bisect_left`): return the smallest index `i` in `0..len(sorted_items)` such that `sorted_items[i] >= target` (or `len(sorted_items)` if every element is `< target`).",
      "task": "When sensor timestamps are sorted, **binary search** cuts the remaining search window in half on every step — giving **O(log n)** worst-case lookups!\n\nImplement two pure functions on sorted ascending lists:\n- `binary_search(sorted_items, target)`: maintain inclusive bounds `lo = 0`, `hi = len(sorted_items) - 1`; return an index `mid` where `sorted_items[mid] == target`, or `-1` if absent.\n- `lower_bound(sorted_items, target)` (the intuition behind Python's `bisect.bisect_left`): return the smallest index `i` in `0..len(sorted_items)` such that `sorted_items[i] >= target` (or `len(sorted_items)` if every element is `< target`).",
      "skills": [
        "binary_search"
      ],
      "prerequisites": [
        "dsa_w01_measure",
        "dsa_w02_arrays"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "starter": "def binary_search(sorted_items, target):\n    # Return index of target, or -1 if missing, in O(log n).\n    pass\n\ndef lower_bound(sorted_items, target):\n    # Return first index where sorted_items[i] >= target (same as bisect_left).\n    pass\n",
      "starter_code": "def binary_search(sorted_items, target):\n    # Return index of target, or -1 if missing, in O(log n).\n    pass\n\ndef lower_bound(sorted_items, target):\n    # Return first index where sorted_items[i] >= target (same as bisect_left).\n    pass\n",
      "tests": [
        {
          "name": "binary_search finds start, middle, end, and missing",
          "expr": "[binary_search([10, 20, 30, 40, 50], 10), binary_search([10, 20, 30, 40, 50], 40), binary_search([10, 20, 30, 40, 50], 35), binary_search([], 10)]"
        },
        {
          "name": "lower_bound handles duplicates and boundaries",
          "expr": "[lower_bound([10, 20, 20, 20, 35], 20), lower_bound([10, 20, 20, 20, 35], 25), lower_bound([10, 20], 5), lower_bound([10, 20], 99)]"
        }
      ],
      "hints": [
        "In `binary_search`, loop `while lo <= hi:` and shrink strictly with `lo = mid + 1` or `hi = mid - 1`.",
        "In `lower_bound`, use half-open bounds `lo = 0`, `hi = len(sorted_items)`, loop `while lo < hi:`, and move `lo = mid + 1` when `sorted_items[mid] < target` else `hi = mid`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "binary_search finds start, middle, end, and missing",
            "expr": "[binary_search([10, 20, 30, 40, 50], 10), binary_search([10, 20, 30, 40, 50], 40), binary_search([10, 20, 30, 40, 50], 35), binary_search([], 10)]"
          },
          {
            "name": "lower_bound handles duplicates and boundaries",
            "expr": "[lower_bound([10, 20, 20, 20, 35], 20), lower_bound([10, 20, 20, 20, 35], 25), lower_bound([10, 20], 5), lower_bound([10, 20], 99)]"
          }
        ]
      },
      "fn": "binary_search"
    },
    {
      "id": "dsa-w06-trace-bsearch",
      "course_id": "dsa",
      "week": 6,
      "w": 6,
      "topic": "dsa_w06_search",
      "topicId": "dsa_w06_search",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: Halving the Search Window (O(log n))",
      "q": "Step through Trace It as `binary_search` searches an 8-item sorted timestamp list `[10, 20, 30, 40, 50, 60, 70, 80]` for `70` and records every inspected midpoint in `visited_mids`. Now suppose the sorted telemetry log doubles from `512` to `1,024` timestamps — how does the worst-case number of binary search comparisons change?",
      "prompt": "Step through Trace It as `binary_search` searches an 8-item sorted timestamp list `[10, 20, 30, 40, 50, 60, 70, 80]` for `70` and records every inspected midpoint in `visited_mids`. Now suppose the sorted telemetry log doubles from `512` to `1,024` timestamps — how does the worst-case number of binary search comparisons change?",
      "code": "def trace_bsearch(items, target):\n    lo, hi = 0, len(items) - 1\n    visited = []\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        visited.append(items[mid])\n        if items[mid] == target:\n            return mid, visited\n        if items[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1, visited\n",
      "starter_code": "",
      "options": [
        "Increases by only 1 comparison — O(log n) logarithmic growth",
        "Doubles (~2x comparisons) — O(n) linear growth",
        "Stays identical regardless of size — O(1) constant growth",
        "Quadruples (~4x comparisons) — O(n^2) quadratic growth"
      ],
      "skills": [
        "binary_search"
      ],
      "prerequisites": [
        "dsa-w06-code-binary-search"
      ],
      "review_prerequisites": [],
      "hints": [
        "One midpoint comparison cuts `1,024` items right down to `512` items!",
        "Adding just `+1` step whenever `n` doubles is the signature of `O(log n)`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "array",
      "driver": "ts = [10, 20, 30, 40, 50, 60, 70, 80]\nlo, hi = 0, len(ts) - 1\nvisited_mids = []\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    visited_mids.append(ts[mid])\n    if ts[mid] == 70:\n        break\n    elif ts[mid] < 70:\n        lo = mid + 1\n    else:\n        hi = mid - 1\n",
      "watchDriver": "ts = [10, 20, 30, 40, 50, 60, 70, 80]\nlo, hi = 0, len(ts) - 1\nvisited_mids = []\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    visited_mids.append(ts[mid])\n    if ts[mid] == 70:\n        break\n    elif ts[mid] < 70:\n        lo = mid + 1\n    else:\n        hi = mid - 1\n",
      "watchVar": "visited_mids",
      "maxSteps": 30
    },
    {
      "id": "dsa-w06-measure-linear-vs-binary",
      "course_id": "dsa",
      "week": 6,
      "w": 6,
      "topic": "dsa_w06_search",
      "topicId": "dsa_w06_search",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: Linear Scan vs Binary Search",
      "prompt": "The starter `find_timestamp(sorted_ts, target)` performs a linear scan (`O(n)` worst-case) even though `sorted_ts` is already sorted!\n\n1. Click **Run & Measure** to see the linear estimated operation cost (PyQuest cost model) climb across `n = 32..1024`.\n2. Replace the scan with iterative `binary_search` (`O(log n)`) so searching at `n = 1024` stays far below the estimated operation budget.\n3. Classify your fast implementation's Big-O growth class.",
      "task": "The starter `find_timestamp(sorted_ts, target)` performs a linear scan (`O(n)` worst-case) even though `sorted_ts` is already sorted!\n\n1. Click **Run & Measure** to see the linear estimated operation cost (PyQuest cost model) climb across `n = 32..1024`.\n2. Replace the scan with iterative `binary_search` (`O(log n)`) so searching at `n = 1024` stays far below the estimated operation budget.\n3. Classify your fast implementation's Big-O growth class.",
      "skills": [
        "binary_search",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w06-code-binary-search"
      ],
      "review_prerequisites": [],
      "starter": "def find_timestamp(sorted_ts, target):\n    # Slow O(n) linear scan: replace with O(log n) binary search!\n    for i, val in enumerate(sorted_ts):\n        if val == target:\n            return i\n    return -1\n",
      "starter_code": "def find_timestamp(sorted_ts, target):\n    # Slow O(n) linear scan: replace with O(log n) binary search!\n    for i, val in enumerate(sorted_ts):\n        if val == target:\n            return i\n    return -1\n",
      "readOnlyCode": false,
      "sizes": [
        32,
        64,
        128,
        256,
        512,
        1024
      ],
      "driverTemplate": "ts = list(range(0, n * 2, 2))\nidx = find_timestamp(ts, n * 2 - 2)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Finds existing and missing timestamps",
          "expr": "[find_timestamp([10, 20, 30, 40], 30), find_timestamp([10, 20, 30, 40], 25)]"
        }
      ],
      "hints": [
        "Use `lo, hi = 0, len(sorted_ts) - 1`, compute `mid = (lo + hi) // 2`, and halve the interval each step."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Finds existing and missing timestamps",
            "expr": "[find_timestamp([10, 20, 30, 40], 30), find_timestamp([10, 20, 30, 40], 25)]"
          }
        ]
      },
      "opBudget": {
        "n": 1024,
        "maxOps": 1500,
        "label": "O(log n) binary search budget at n=1024"
      },
      "compareSeries": {
        "label": "Linear scan O(n)",
        "code": "def find_timestamp(sorted_ts, target):\n    for i, val in enumerate(sorted_ts):\n        if val == target:\n            return i\n    return -1\n",
        "driverTemplate": "ts = list(range(0, n * 2, 2))\nidx = find_timestamp(ts, n * 2 - 2)\n"
      }
    },
    {
      "id": "dsa-w06-prac-telemetry-index",
      "course_id": "dsa",
      "week": 6,
      "w": 6,
      "topic": "dsa_w06_search",
      "topicId": "dsa_w06_search",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: SortedTelemetryIndex (Range Queries in O(log n + k))",
      "prompt": "Implement `SortedTelemetryIndex(records)` where `records` is a list of `(ts_ms, value)` tuples (sorted once in `__init__` using the named helper `_get_ts`, storing parallel timestamp list `self._ts` for fast `bisect` lookups):\n- `find_exact(self, ts_ms)`: use `bisect_left` (`O(log n)`) and return the matching `value`, or `None` if `ts_ms` is absent\n- `query_window(self, t_lo, t_hi)`: return a list of all `(ts_ms, value)` records with `t_lo <= ts_ms <= t_hi` in **O(log n + k)** time (`k` = matching records)\n- `count_in_window(self, t_lo, t_hi)`: return how many records satisfy `t_lo <= ts_ms <= t_hi` in **O(log n)** time (without copying the slice!)",
      "task": "Implement `SortedTelemetryIndex(records)` where `records` is a list of `(ts_ms, value)` tuples (sorted once in `__init__` using the named helper `_get_ts`, storing parallel timestamp list `self._ts` for fast `bisect` lookups):\n- `find_exact(self, ts_ms)`: use `bisect_left` (`O(log n)`) and return the matching `value`, or `None` if `ts_ms` is absent\n- `query_window(self, t_lo, t_hi)`: return a list of all `(ts_ms, value)` records with `t_lo <= ts_ms <= t_hi` in **O(log n + k)** time (`k` = matching records)\n- `count_in_window(self, t_lo, t_hi)`: return how many records satisfy `t_lo <= ts_ms <= t_hi` in **O(log n)** time (without copying the slice!)",
      "skills": [
        "binary_search",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w06-code-binary-search"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "starter": "from bisect import bisect_left, bisect_right\n\ndef _get_ts(record):\n    return record[0]\n\nclass SortedTelemetryIndex:\n    def __init__(self, records):\n        self._records = sorted(records, key=_get_ts)\n        self._ts = [r[0] for r in self._records]\n\n    def find_exact(self, ts_ms):\n        pass\n\n    def query_window(self, t_lo, t_hi):\n        pass\n\n    def count_in_window(self, t_lo, t_hi):\n        pass\n",
      "starter_code": "from bisect import bisect_left, bisect_right\n\ndef _get_ts(record):\n    return record[0]\n\nclass SortedTelemetryIndex:\n    def __init__(self, records):\n        self._records = sorted(records, key=_get_ts)\n        self._ts = [r[0] for r in self._records]\n\n    def find_exact(self, ts_ms):\n        pass\n\n    def query_window(self, t_lo, t_hi):\n        pass\n\n    def count_in_window(self, t_lo, t_hi):\n        pass\n",
      "tests": [
        {
          "name": "Exact lookup and inclusive time window",
          "expr": "(lambda idx: [idx.find_exact(200), idx.find_exact(250), idx.query_window(150, 300), idx.count_in_window(150, 300)])(SortedTelemetryIndex([(300, 71.2), (100, 68.0), (200, 70.5), (450, 75.0)]))"
        }
      ],
      "hints": [
        "Use `lo = bisect_left(self._ts, t_lo)` and `hi = bisect_right(self._ts, t_hi)` so both endpoints are included (`t_lo <= ts <= t_hi`).",
        "If `t_lo > t_hi`, guard so `count_in_window` returns `0` and `query_window` returns `[]`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Exact lookup and inclusive time window",
            "expr": "(lambda idx: [idx.find_exact(200), idx.find_exact(250), idx.query_window(150, 300), idx.count_in_window(150, 300)])(SortedTelemetryIndex([(300, 71.2), (100, 68.0), (200, 70.5), (450, 75.0)]))"
          }
        ]
      },
      "structureType": "array",
      "classContract": {
        "className": "SortedTelemetryIndex",
        "methods": [
          {
            "sig": "__init__(self, records)",
            "summary": "Sort (ts_ms, value) tuples once by timestamp using _get_ts."
          },
          {
            "sig": "find_exact(self, ts_ms)",
            "summary": "O(log n) exact timestamp lookup returning value or None."
          },
          {
            "sig": "query_window(self, t_lo, t_hi)",
            "summary": "O(log n + k) slice of all records in [t_lo, t_hi]."
          },
          {
            "sig": "count_in_window(self, t_lo, t_hi)",
            "summary": "O(log n) count of records in [t_lo, t_hi]."
          }
        ],
        "invariants": [
          "self._ts stays sorted ascending and aligned 1-to-1 with self._records."
        ]
      },
      "watchDriver": "idx = SortedTelemetryIndex([(300, 71.2), (100, 68.0), (200, 70.5)])\nwin = idx.query_window(150, 300)\n",
      "watchVar": "win"
    },
    {
      "id": "dsa-w06-prac-trace-inf-loop",
      "course_id": "dsa",
      "week": 6,
      "w": 6,
      "topic": "dsa_w06_search",
      "topicId": "dsa_w06_search",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Binary Search Infinite Loop Bug",
      "prompt": "Click **Trace My Code** to watch this buggy `binary_search` repeat the same `mid` index forever when searching for a target larger than the midpoint (`lo = mid` fails to advance past `mid` when `hi == lo + 1`)!\n\nFix both bound updates (`lo = mid + 1` and `hi = mid - 1`) so every iteration strictly shrinks `[lo, hi]`.",
      "task": "Click **Trace My Code** to watch this buggy `binary_search` repeat the same `mid` index forever when searching for a target larger than the midpoint (`lo = mid` fails to advance past `mid` when `hi == lo + 1`)!\n\nFix both bound updates (`lo = mid + 1` and `hi = mid - 1`) so every iteration strictly shrinks `[lo, hi]`.",
      "structureType": "array",
      "starter": "def binary_search(sorted_items, target):\n    lo = 0\n    hi = len(sorted_items) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if sorted_items[mid] == target:\n            return mid\n        elif sorted_items[mid] < target:\n            lo = mid  # BUG: never moves past mid when hi == lo + 1!\n        else:\n            hi = mid  # BUG: never moves below mid!\n    return -1\n",
      "starter_code": "def binary_search(sorted_items, target):\n    lo = 0\n    hi = len(sorted_items) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if sorted_items[mid] == target:\n            return mid\n        elif sorted_items[mid] < target:\n            lo = mid  # BUG: never moves past mid when hi == lo + 1!\n        else:\n            hi = mid  # BUG: never moves below mid!\n    return -1\n",
      "driver": "data = [10, 20, 30, 40]\nprobes = []\nprobes.append(binary_search(data, 40))\nprobes.append(binary_search(data, 25))\n",
      "watchDriver": "data = [10, 20, 30, 40]\nprobes = []\nprobes.append(binary_search(data, 40))\nprobes.append(binary_search(data, 25))\n",
      "watchVar": "probes",
      "maxSteps": 30,
      "skills": [
        "binary_search"
      ],
      "prerequisites": [
        "dsa-w06-code-binary-search"
      ],
      "review_prerequisites": [],
      "tests": [
        {
          "name": "Finds boundary items and terminates on missing values",
          "expr": "[binary_search([10, 20, 30, 40], 40), binary_search([10, 20, 30, 40], 10), binary_search([10, 20, 30, 40], 25), binary_search([10, 20, 30, 40], 99)]"
        }
      ],
      "hints": [
        "Since `sorted_items[mid]` was already checked and did not equal `target`, exclude `mid`: set `lo = mid + 1` or `hi = mid - 1`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Finds boundary items and terminates on missing values",
            "expr": "[binary_search([10, 20, 30, 40], 40), binary_search([10, 20, 30, 40], 10), binary_search([10, 20, 30, 40], 25), binary_search([10, 20, 30, 40], 99)]"
          }
        ]
      }
    },
    {
      "id": "dsa-w06-prac-sort-once-tradeoff",
      "course_id": "dsa",
      "week": 6,
      "w": 6,
      "topic": "dsa_w06_search",
      "topicId": "dsa_w06_search",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Sort Once, Search Many — Break-Even Trade-Off",
      "q": "You receive an **unsorted** log of `n = 100,000` sensor records. When does sorting once (`O(n log n)`) and running `q` binary searches (`O(q log n)`) beat running `q` linear scans (`O(q * n)`)?",
      "prompt": "You receive an **unsorted** log of `n = 100,000` sensor records. When does sorting once (`O(n log n)`) and running `q` binary searches (`O(q log n)`) beat running `q` linear scans (`O(q * n)`)?",
      "code": "",
      "starter_code": "",
      "options": [
        "When q is large (many queries, especially range queries); for a single query (q = 1), one O(n) linear scan beats O(n log n) sorting",
        "Even for q = 1 query, sorting plus binary search is always faster than one linear scan",
        "Binary search works directly on unsorted data so sorting is never needed",
        "Linear scan is always faster than sort-once-search-many for any q"
      ],
      "skills": [
        "binary_search",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w06-measure-linear-vs-binary"
      ],
      "review_prerequisites": [],
      "hints": [
        "Compare `O(n)` (1 linear scan) vs `O(n log n)` (sorting first) when `q = 1`, then compare `q * n` vs `n log n + q log n` when `q = 5,000`.",
        "Note: for exact-only queries (no range windows), building a hash table (`O(n + q)` expected) can be even faster!"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w06-chal-beat-window",
      "course_id": "dsa",
      "week": 6,
      "w": 6,
      "topic": "dsa_w06_search",
      "topicId": "dsa_w06_search",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: Multi-Query Binary Lookup",
      "prompt": "A diagnostics panel checks `20` fixed timestamps against a sorted log `sorted_ts` of growing size `n`. The starter `count_found_timestamps(sorted_ts, queries)` scans `sorted_ts` linearly (`q in sorted_ts`) for every query — scaling as **O(n)** per fixed query batch!\n\n1. Click **Run & Measure** to inspect the linear estimated operation cost (PyQuest cost model) curve.\n2. Replace linear membership with binary search (`lower_bound` / `bisect_left`) so `20` lookups at `n = 1024` stay under the estimated operation budget (scaling as **O(log n)** as `n` grows for fixed query count).\n3. Classify the growth class in `n` of your fast implementation.",
      "task": "A diagnostics panel checks `20` fixed timestamps against a sorted log `sorted_ts` of growing size `n`. The starter `count_found_timestamps(sorted_ts, queries)` scans `sorted_ts` linearly (`q in sorted_ts`) for every query — scaling as **O(n)** per fixed query batch!\n\n1. Click **Run & Measure** to inspect the linear estimated operation cost (PyQuest cost model) curve.\n2. Replace linear membership with binary search (`lower_bound` / `bisect_left`) so `20` lookups at `n = 1024` stay under the estimated operation budget (scaling as **O(log n)** as `n` grows for fixed query count).\n3. Classify the growth class in `n` of your fast implementation.",
      "skills": [
        "binary_search",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w06-measure-linear-vs-binary"
      ],
      "review_prerequisites": [],
      "starter": "def count_found_timestamps(sorted_ts, queries):\n    # Slow O(q * n) baseline: scans sorted_ts linearly for each query!\n    hits = 0\n    for q in queries:\n        if q in sorted_ts:\n            hits += 1\n    return hits\n",
      "starter_code": "def count_found_timestamps(sorted_ts, queries):\n    # Slow O(q * n) baseline: scans sorted_ts linearly for each query!\n    hits = 0\n    for q in queries:\n        if q in sorted_ts:\n            hits += 1\n    return hits\n",
      "readOnlyCode": false,
      "sizes": [
        32,
        64,
        128,
        256,
        512,
        1024
      ],
      "driverTemplate": "ts = list(range(0, n * 2, 2))\nqueries = [n * 2 - 2 - (k * 2) for k in range(20)]\nhits = count_found_timestamps(ts, queries)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Counts hits accurately",
          "expr": "count_found_timestamps([10, 20, 30, 40, 50], [10, 25, 40, 60, 50])"
        }
      ],
      "hints": [
        "Do NOT convert `sorted_ts` to a `set` here (building a set costs O(n) upfront!). Binary search runs in O(log n) directly on the already-sorted list."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Counts hits accurately",
            "expr": "count_found_timestamps([10, 20, 30, 40, 50], [10, 25, 40, 60, 50])"
          }
        ]
      },
      "opBudget": {
        "n": 1024,
        "maxOps": 8000,
        "label": "O(log n) 20-query binary search budget at n=1024"
      },
      "compareSeries": {
        "label": "Linear scan O(n)",
        "code": "def count_found_timestamps(sorted_ts, queries):\n    hits = 0\n    for q in queries:\n        if q in sorted_ts:\n            hits += 1\n    return hits\n",
        "driverTemplate": "ts = list(range(0, n * 2, 2))\nqueries = [n * 2 - 2 - (k * 2) for k in range(20)]\nhits = count_found_timestamps(ts, queries)\n"
      }
    },
    {
      "id": "dsa-w06-chal-threshold-bound",
      "course_id": "dsa",
      "week": 6,
      "w": 6,
      "topic": "dsa_w06_search",
      "topicId": "dsa_w06_search",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "First Overheat Threshold on Monotonic Calibration Curve",
      "prompt": "A thermal calibration sweep produces a sorted ascending list `sorted_temps` that may contain duplicate temperatures.\n\nWrite `first_overheat_index(sorted_temps, threshold)` in **O(log n)** time returning the **smallest index** where `sorted_temps[i] >= threshold`, or `-1` if no reading reaches `threshold`.",
      "task": "A thermal calibration sweep produces a sorted ascending list `sorted_temps` that may contain duplicate temperatures.\n\nWrite `first_overheat_index(sorted_temps, threshold)` in **O(log n)** time returning the **smallest index** where `sorted_temps[i] >= threshold`, or `-1` if no reading reaches `threshold`.",
      "skills": [
        "binary_search"
      ],
      "prerequisites": [
        "dsa-w06-code-binary-search"
      ],
      "review_prerequisites": [],
      "starter": "def first_overheat_index(sorted_temps, threshold):\n    # Return smallest index with sorted_temps[i] >= threshold, or -1 if none.\n    pass\n",
      "starter_code": "def first_overheat_index(sorted_temps, threshold):\n    # Return smallest index with sorted_temps[i] >= threshold, or -1 if none.\n    pass\n",
      "tests": [
        {
          "name": "Finds first duplicate reaching threshold",
          "expr": "[first_overheat_index([60, 75, 80, 80, 80, 95], 80), first_overheat_index([60, 75, 80], 81), first_overheat_index([], 50)]"
        }
      ],
      "hints": [
        "Compute `idx = lower_bound(sorted_temps, threshold)`; if `idx == len(sorted_temps)`, return `-1`, else return `idx`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Finds first duplicate reaching threshold",
            "expr": "[first_overheat_index([60, 75, 80, 80, 80, 95], 80), first_overheat_index([60, 75, 80], 81), first_overheat_index([], 50)]"
          }
        ]
      },
      "fn": "first_overheat_index"
    },
    {
      "id": "dsa-w06-chk",
      "course_id": "dsa",
      "week": 6,
      "w": 6,
      "topic": "dsa_w06_search",
      "topicId": "dsa_w06_search",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 6 Checkpoint · Linear vs Binary Search",
      "prompt": "Complete Week 6 Checkpoint. Each variant pairs O(log n) search concepts with a hidden-test search function from Week 6 CORE.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "binary_search",
        "benchmark"
      ],
      "prerequisites": [
        "dsa_w01_measure",
        "dsa_w02_arrays"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w06-chk-v0-q1",
              "course_id": "dsa",
              "week": 6,
              "w": 6,
              "topic": "dsa_w06_search",
              "topicId": "dsa_w06_search",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Binary Search Growth Class",
              "q": "When the size `n` of a sorted list doubles, the worst-case comparison count of `binary_search` increases by just `+1`. What Big-O class is this?",
              "prompt": "When the size `n` of a sorted list doubles, the worst-case comparison count of `binary_search` increases by just `+1`. What Big-O class is this?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(log n)",
                "O(1)",
                "O(n)",
                "O(n log n)",
                "O(n^2)"
              ],
              "skills": [
                "binary_search",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w06-chk-v0-q2",
              "course_id": "dsa",
              "week": 6,
              "w": 6,
              "topic": "dsa_w06_search",
              "topicId": "dsa_w06_search",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Binary Search Precondition",
              "q": "What precondition MUST hold before calling `binary_search(items, target)`?",
              "prompt": "What precondition MUST hold before calling `binary_search(items, target)`?",
              "code": "",
              "starter_code": "",
              "options": [
                "items must be sorted in non-decreasing order",
                "items must have a power-of-2 length",
                "items must contain no negative numbers",
                "items must be stored in a singly linked list"
              ],
              "skills": [
                "binary_search"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w06-chk-v0-c1",
              "course_id": "dsa",
              "week": 6,
              "w": 6,
              "topic": "dsa_w06_search",
              "topicId": "dsa_w06_search",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Iterative binary_search",
              "prompt": "Implement iterative `binary_search(sorted_items, target)` returning the index of `target`, or `-1` if not found.",
              "task": "Implement iterative `binary_search(sorted_items, target)` returning the index of `target`, or `-1` if not found.",
              "skills": [
                "binary_search"
              ],
              "starter": "def binary_search(sorted_items, target):\n    pass\n",
              "starter_code": "def binary_search(sorted_items, target):\n    pass\n",
              "tests": [
                {
                  "name": "Found and missing targets",
                  "expr": "[binary_search([2, 5, 8, 12, 16], 12), binary_search([2, 5, 8, 12, 16], 7)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Found and missing targets",
                    "expr": "[binary_search([2, 5, 8, 12, 16], 12), binary_search([2, 5, 8, 12, 16], 7)]"
                  }
                ]
              },
              "fn": "binary_search"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w06-chk-v1-q1",
              "course_id": "dsa",
              "week": 6,
              "w": 6,
              "topic": "dsa_w06_search",
              "topicId": "dsa_w06_search",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Binary Search Steps on n = 1,024",
              "q": "Roughly how many midpoint comparisons does `binary_search` need in the worst case on a sorted list of `1,024` timestamps?",
              "prompt": "Roughly how many midpoint comparisons does `binary_search` need in the worst case on a sorted list of `1,024` timestamps?",
              "code": "# 1024 -> 512 -> 256 -> ... -> 1\n",
              "starter_code": "",
              "options": [
                "About 10 to 11 comparisons",
                "About 512 comparisons",
                "About 1,024 comparisons",
                "Exactly 1 comparison"
              ],
              "skills": [
                "binary_search",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w06-chk-v1-q2",
              "course_id": "dsa",
              "week": 6,
              "w": 6,
              "topic": "dsa_w06_search",
              "topicId": "dsa_w06_search",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Linear vs Binary Search on One Unsorted Query",
              "q": "You have an unsorted list of `50,000` sensor IDs and need to check just **one** target ID a single time. Which choice does less work?",
              "prompt": "You have an unsorted list of `50,000` sensor IDs and need to check just **one** target ID a single time. Which choice does less work?",
              "code": "",
              "starter_code": "",
              "options": [
                "One linear scan in O(n) — sorting first costs O(n log n) which is more work for a single query",
                "Sorting first in O(n log n) then running binary search in O(log n)",
                "Running binary search directly without sorting",
                "Both take O(1) time"
              ],
              "skills": [
                "binary_search",
                "benchmark"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w06-chk-v1-c1",
              "course_id": "dsa",
              "week": 6,
              "w": 6,
              "topic": "dsa_w06_search",
              "topicId": "dsa_w06_search",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Iterative lower_bound",
              "prompt": "Implement `lower_bound(sorted_items, target)` returning the first index where `sorted_items[i] >= target` (or `len(sorted_items)` if all items are smaller).",
              "task": "Implement `lower_bound(sorted_items, target)` returning the first index where `sorted_items[i] >= target` (or `len(sorted_items)` if all items are smaller).",
              "skills": [
                "binary_search"
              ],
              "starter": "def lower_bound(sorted_items, target):\n    pass\n",
              "starter_code": "def lower_bound(sorted_items, target):\n    pass\n",
              "tests": [
                {
                  "name": "Duplicates and end boundary",
                  "expr": "[lower_bound([5, 10, 10, 20], 10), lower_bound([5, 10, 10, 20], 15), lower_bound([5, 10, 10, 20], 30)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Duplicates and end boundary",
                    "expr": "[lower_bound([5, 10, 10, 20], 10), lower_bound([5, 10, 10, 20], 15), lower_bound([5, 10, 10, 20], 30)]"
                  }
                ]
              },
              "fn": "lower_bound"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w06-chk-v2-q1",
              "course_id": "dsa",
              "week": 6,
              "w": 6,
              "topic": "dsa_w06_search",
              "topicId": "dsa_w06_search",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Why lo = mid + 1 and hi = mid - 1",
              "q": "In inclusive iterative `binary_search` (`while lo <= hi:`), why must the search update `lo = mid + 1` or `hi = mid - 1` instead of `lo = mid`?",
              "prompt": "In inclusive iterative `binary_search` (`while lo <= hi:`), why must the search update `lo = mid + 1` or `hi = mid - 1` instead of `lo = mid`?",
              "code": "",
              "starter_code": "",
              "options": [
                "Excluding mid guarantees the interval [lo, hi] strictly shrinks every step and prevents an infinite loop",
                "Because Python integer division rounds upward instead of downward",
                "Because `sorted_items[mid]` might still match on the next loop",
                "Using `lo = mid` makes binary search O(1)"
              ],
              "skills": [
                "binary_search"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w06-chk-v2-q2",
              "course_id": "dsa",
              "week": 6,
              "w": 6,
              "topic": "dsa_w06_search",
              "topicId": "dsa_w06_search",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Linear vs Binary Search Complexity",
              "q": "What are the worst-case time complexities of `linear_search` and `binary_search` on a sorted array of `n` elements?",
              "prompt": "What are the worst-case time complexities of `linear_search` and `binary_search` on a sorted array of `n` elements?",
              "code": "",
              "starter_code": "",
              "options": [
                "linear_search: O(n); binary_search: O(log n)",
                "linear_search: O(1); binary_search: O(n)",
                "linear_search: O(n^2); binary_search: O(n)",
                "Both are O(log n) when the list is sorted"
              ],
              "skills": [
                "binary_search",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w06-chk-v2-c1",
              "course_id": "dsa",
              "week": 6,
              "w": 6,
              "topic": "dsa_w06_search",
              "topicId": "dsa_w06_search",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement linear_search & binary_search",
              "prompt": "Implement both `linear_search(items, target)` and `binary_search(sorted_items, target)`, each returning the matching index or `-1` if missing.",
              "task": "Implement both `linear_search(items, target)` and `binary_search(sorted_items, target)`, each returning the matching index or `-1` if missing.",
              "skills": [
                "binary_search"
              ],
              "starter": "def linear_search(items, target):\n    pass\n\ndef binary_search(sorted_items, target):\n    pass\n",
              "starter_code": "def linear_search(items, target):\n    pass\n\ndef binary_search(sorted_items, target):\n    pass\n",
              "tests": [
                {
                  "name": "Both match on sorted data and return -1 if absent",
                  "expr": "[linear_search([9, 3, 7], 3), binary_search([3, 7, 9], 7), binary_search([3, 7, 9], 5)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Both match on sorted data and return -1 if absent",
                    "expr": "[linear_search([9, 3, 7], 3), binary_search([3, 7, 9], 7), binary_search([3, 7, 9], 5)]"
                  }
                ]
              },
              "fn": "binary_search"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    },
    {
      "id": "dsa-w07-code-insertion-sort",
      "course_id": "dsa",
      "week": 7,
      "w": 7,
      "topic": "dsa_w07_sort",
      "topicId": "dsa_w07_sort",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Build It: Insertion Sort (Pure Sorted Copy)",
      "prompt": "Insertion sort builds a sorted prefix from left to right by shifting larger items one slot right. It runs in **O(n)** best-case on already or nearly sorted calibration tables, and **O(n^2)** worst-case on reversed data!\n\nImplement `insertion_sort(items)` so that it:\n- Copies `arr = items[:]` first (never mutating the caller's list!)\n- Sorts `arr` in ascending order using the insertion-shift loop (do not call `sorted()` or `.sort()`)\n- Returns `arr`.",
      "task": "Insertion sort builds a sorted prefix from left to right by shifting larger items one slot right. It runs in **O(n)** best-case on already or nearly sorted calibration tables, and **O(n^2)** worst-case on reversed data!\n\nImplement `insertion_sort(items)` so that it:\n- Copies `arr = items[:]` first (never mutating the caller's list!)\n- Sorts `arr` in ascending order using the insertion-shift loop (do not call `sorted()` or `.sort()`)\n- Returns `arr`.",
      "skills": [
        "sorting"
      ],
      "prerequisites": [
        "dsa_w05_recursion",
        "dsa_w06_search"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "starter": "def insertion_sort(items):\n    # Sort a copy of items ascending via insertion shifts (do not mutate items!).\n    arr = items[:]\n    # TODO: for i in range(1, len(arr)), insert key = arr[i] into arr[0..i-1]\n    return arr\n",
      "starter_code": "def insertion_sort(items):\n    # Sort a copy of items ascending via insertion shifts (do not mutate items!).\n    arr = items[:]\n    # TODO: for i in range(1, len(arr)), insert key = arr[i] into arr[0..i-1]\n    return arr\n",
      "tests": [
        {
          "name": "Sorts unsorted list without mutating original",
          "expr": "(lambda xs: [insertion_sort(xs), xs])([40, 10, 30, 20, 10])"
        },
        {
          "name": "Handles empty and single-item lists",
          "expr": "[insertion_sort([]), insertion_sort([7])]"
        }
      ],
      "hints": [
        "Save `key = arr[i]` and `j = i - 1`; while `j >= 0 and arr[j] > key`, shift `arr[j + 1] = arr[j]` and decrement `j`.",
        "Using strict `arr[j] > key` (not `>=`) keeps insertion sort stable on equal keys."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Sorts unsorted list without mutating original",
            "expr": "(lambda xs: [insertion_sort(xs), xs])([40, 10, 30, 20, 10])"
          },
          {
            "name": "Handles empty and single-item lists",
            "expr": "[insertion_sort([]), insertion_sort([7])]"
          }
        ]
      },
      "fn": "insertion_sort"
    },
    {
      "id": "dsa-w07-code-merge-sort",
      "course_id": "dsa",
      "week": 7,
      "w": 7,
      "topic": "dsa_w07_sort",
      "topicId": "dsa_w07_sort",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 20,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Build It: Stable merge() & Divide-and-Conquer merge_sort()",
      "prompt": "Merge sort splits a list in half recursively (`log n` levels) and merges sorted halves in `O(n)` per level — delivering guaranteed **O(n log n)** worst-case time (with **O(n)** auxiliary buffer space)!\n\nImplement:\n- `merge(left, right)`: combine two already-sorted lists into one new sorted list, picking `left[i]` whenever `left[i] <= right[j]` so equal keys stay in their original relative order (**stability**!)\n- `merge_sort(items)`: return a new sorted list using recursion and `merge()` (never mutating `items`).",
      "task": "Merge sort splits a list in half recursively (`log n` levels) and merges sorted halves in `O(n)` per level — delivering guaranteed **O(n log n)** worst-case time (with **O(n)** auxiliary buffer space)!\n\nImplement:\n- `merge(left, right)`: combine two already-sorted lists into one new sorted list, picking `left[i]` whenever `left[i] <= right[j]` so equal keys stay in their original relative order (**stability**!)\n- `merge_sort(items)`: return a new sorted list using recursion and `merge()` (never mutating `items`).",
      "skills": [
        "sorting",
        "recursion"
      ],
      "prerequisites": [
        "dsa-w07-code-insertion-sort"
      ],
      "review_prerequisites": [
        "cp2:decomposition"
      ],
      "starter": "def merge(left, right):\n    # Merge two sorted lists using <= for stability.\n    pass\n\ndef merge_sort(items):\n    # Base case len(items) <= 1 -> return items[:]; else split and merge.\n    pass\n",
      "starter_code": "def merge(left, right):\n    # Merge two sorted lists using <= for stability.\n    pass\n\ndef merge_sort(items):\n    # Base case len(items) <= 1 -> return items[:]; else split and merge.\n    pass\n",
      "tests": [
        {
          "name": "Merges two sorted halves cleanly",
          "expr": "merge([10, 30, 50], [20, 30, 40])"
        },
        {
          "name": "merge_sort sorts without mutating caller input",
          "expr": "(lambda xs: [merge_sort(xs), xs])([55, 12, 88, 12, 3, 41])"
        }
      ],
      "hints": [
        "Keep two indices `i = 0`, `j = 0`, append the smaller element using `if left[i] <= right[j]:`, then extend with `left[i:]` and `right[j:]`.",
        "In `merge_sort`, return `items[:]` when `len(items) <= 1` so callers always receive a fresh copy."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Merges two sorted halves cleanly",
            "expr": "merge([10, 30, 50], [20, 30, 40])"
          },
          {
            "name": "merge_sort sorts without mutating caller input",
            "expr": "(lambda xs: [merge_sort(xs), xs])([55, 12, 88, 12, 3, 41])"
          }
        ]
      },
      "fn": "merge_sort"
    },
    {
      "id": "dsa-w07-measure-ins-vs-merge",
      "course_id": "dsa",
      "week": 7,
      "w": 7,
      "topic": "dsa_w07_sort",
      "topicId": "dsa_w07_sort",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: Insertion Sort (O(n^2)) vs Merge Sort (O(n log n))",
      "prompt": "The starter `sort_telemetry(items)` runs Insertion Sort on a worst-case **reversed** calibration list — taking **O(n^2)** work!\n\n1. Click **Run & Measure** first to watch the quadratic estimated operation cost (PyQuest cost model) curve climb steeply across `n = 20..160`.\n2. Replace Insertion Sort inside `sort_telemetry(items)` with your recursive `merge_sort` (`O(n log n)`) — do not call Python's built-in `sorted()` — so `n = 160` stays under the estimated operation budget.\n3. Classify your fast implementation's Big-O growth class.",
      "task": "The starter `sort_telemetry(items)` runs Insertion Sort on a worst-case **reversed** calibration list — taking **O(n^2)** work!\n\n1. Click **Run & Measure** first to watch the quadratic estimated operation cost (PyQuest cost model) curve climb steeply across `n = 20..160`.\n2. Replace Insertion Sort inside `sort_telemetry(items)` with your recursive `merge_sort` (`O(n log n)`) — do not call Python's built-in `sorted()` — so `n = 160` stays under the estimated operation budget.\n3. Classify your fast implementation's Big-O growth class.",
      "skills": [
        "sorting",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w07-code-merge-sort"
      ],
      "review_prerequisites": [],
      "starter": "def sort_telemetry(items):\n    # Slow O(n^2) baseline on reversed input: replace with O(n log n) merge sort!\n    arr = items[:]\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]\n            j -= 1\n        arr[j + 1] = key\n    return arr\n",
      "starter_code": "def sort_telemetry(items):\n    # Slow O(n^2) baseline on reversed input: replace with O(n log n) merge sort!\n    arr = items[:]\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]\n            j -= 1\n        arr[j + 1] = key\n    return arr\n",
      "readOnlyCode": false,
      "sizes": [
        20,
        40,
        80,
        160
      ],
      "driverTemplate": "vals = list(range(n, 0, -1))\nout = sort_telemetry(vals)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Sorts reversed and duplicate readings",
          "expr": "sort_telemetry([9, 3, 7, 3, 1])"
        }
      ],
      "hints": [
        "Split `items` at `mid = len(items) // 2`, recursively sort both halves, and merge them with two index pointers `i` and `j`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Sorts reversed and duplicate readings",
            "expr": "sort_telemetry([9, 3, 7, 3, 1])"
          }
        ]
      },
      "opBudget": {
        "n": 160,
        "maxOps": 90000,
        "label": "O(n log n) merge sort budget at n=160"
      },
      "compareSeries": {
        "label": "Insertion Sort O(n^2) reversed",
        "code": "def sort_telemetry(items):\n    arr = items[:]\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]\n            j -= 1\n        arr[j + 1] = key\n    return arr\n",
        "driverTemplate": "vals = list(range(n, 0, -1))\nout = sort_telemetry(vals)\n"
      }
    },
    {
      "id": "dsa-w07-prac-trace-insertion",
      "course_id": "dsa",
      "week": 7,
      "w": 7,
      "topic": "dsa_w07_sort",
      "topicId": "dsa_w07_sort",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: Tracing Insertion Sort Passes",
      "q": "Step through Trace It as Insertion Sort sorts `[40, 10, 30, 20]` one element at a time (you can also race Insertion vs Merge Sort in Algorithm Arena!). What is the array state right after inserting index `i = 2` (`key = 30`), and how many element shifts happen in total across the whole sort?",
      "prompt": "Step through Trace It as Insertion Sort sorts `[40, 10, 30, 20]` one element at a time (you can also race Insertion vs Merge Sort in Algorithm Arena!). What is the array state right after inserting index `i = 2` (`key = 30`), and how many element shifts happen in total across the whole sort?",
      "code": "def insertion_trace(arr):\n    shifts = 0\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]\n            shifts += 1\n            j -= 1\n        arr[j + 1] = key\n    return shifts\n",
      "starter_code": "",
      "options": [
        "[10, 30, 40, 20] after i=2; 4 shifts total (1 + 1 + 2)",
        "[10, 20, 30, 40] after i=2; 3 shifts total",
        "[10, 40, 30, 20] after i=2; 6 shifts total",
        "[30, 10, 40, 20] after i=2; 2 shifts total"
      ],
      "skills": [
        "sorting"
      ],
      "prerequisites": [
        "dsa-w07-code-insertion-sort"
      ],
      "review_prerequisites": [],
      "hints": [
        "Pass `i=1` (`key=10`) shifts `40` right (1 shift) -> `[10, 40, 30, 20]`.",
        "Pass `i=2` (`key=30`) shifts `40` right (1 shift) -> `[10, 30, 40, 20]`. Pass `i=3` (`key=20`) shifts `40` and `30` (2 shifts)."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "array",
      "driver": "arr = [40, 10, 30, 20]\nfor i in range(1, len(arr)):\n    key = arr[i]\n    j = i - 1\n    while j >= 0 and arr[j] > key:\n        arr[j + 1] = arr[j]\n        j -= 1\n    arr[j + 1] = key\n",
      "watchDriver": "arr = [40, 10, 30, 20]\nfor i in range(1, len(arr)):\n    key = arr[i]\n    j = i - 1\n    while j >= 0 and arr[j] > key:\n        arr[j + 1] = arr[j]\n        j -= 1\n    arr[j + 1] = key\n",
      "watchVar": "arr",
      "maxSteps": 40
    },
    {
      "id": "dsa-w07-prac-stability",
      "course_id": "dsa",
      "week": 7,
      "w": 7,
      "topic": "dsa_w07_sort",
      "topicId": "dsa_w07_sort",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Stable Merge on Priority Job Tuples",
      "prompt": "Each factory job is a tuple `(priority, job_id)` where smaller priority runs earlier. Using the named helper `get_priority(job)`, implement `merge_jobs_stable(left, right)` to merge two lists already sorted by priority.\n\n**Stability rule:** whenever `get_priority(left[i]) == get_priority(right[j])`, take from `left` FIRST so earlier-arriving jobs never jump behind later ones!",
      "task": "Each factory job is a tuple `(priority, job_id)` where smaller priority runs earlier. Using the named helper `get_priority(job)`, implement `merge_jobs_stable(left, right)` to merge two lists already sorted by priority.\n\n**Stability rule:** whenever `get_priority(left[i]) == get_priority(right[j])`, take from `left` FIRST so earlier-arriving jobs never jump behind later ones!",
      "skills": [
        "sorting"
      ],
      "prerequisites": [
        "dsa-w07-code-merge-sort"
      ],
      "review_prerequisites": [],
      "starter": "def get_priority(job):\n    return job[0]\n\ndef merge_jobs_stable(left, right):\n    # Merge by get_priority(job) using <= so ties keep left before right.\n    pass\n",
      "starter_code": "def get_priority(job):\n    return job[0]\n\ndef merge_jobs_stable(left, right):\n    # Merge by get_priority(job) using <= so ties keep left before right.\n    pass\n",
      "tests": [
        {
          "name": "Equal priorities preserve left-before-right order",
          "expr": "merge_jobs_stable([(1, 'W1'), (2, 'W2')], [(1, 'W3'), (2, 'W4')])"
        }
      ],
      "hints": [
        "Compare `if get_priority(left[i]) <= get_priority(right[j]):` — never use `<`, which would flip tied elements!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Equal priorities preserve left-before-right order",
            "expr": "merge_jobs_stable([(1, 'W1'), (2, 'W2')], [(1, 'W3'), (2, 'W4')])"
          }
        ]
      },
      "fn": "merge_jobs_stable"
    },
    {
      "id": "dsa-w07-prac-concept-sort-choice",
      "course_id": "dsa",
      "week": 7,
      "w": 7,
      "topic": "dsa_w07_sort",
      "topicId": "dsa_w07_sort",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Insertion Sort vs Merge Sort & Python Timsort",
      "q": "Why does Python's built-in Timsort (`list.sort()` / `sorted()`) combine **Insertion Sort** on tiny runs with **Merge Sort** to merge larger runs?",
      "prompt": "Why does Python's built-in Timsort (`list.sort()` / `sorted()`) combine **Insertion Sort** on tiny runs with **Merge Sort** to merge larger runs?",
      "code": "",
      "starter_code": "",
      "options": [
        "Insertion sort has very low overhead and O(n) speed on small/nearly-sorted runs, while merge sort guarantees O(n log n) worst-case scaling and stability overall",
        "Insertion sort is O(log n) on reversed data while merge sort is O(n^2)",
        "Merge sort cannot sort lists shorter than 64 elements",
        "Insertion sort uses O(n) extra memory while merge sort uses O(1)"
      ],
      "skills": [
        "sorting",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w07-measure-ins-vs-merge"
      ],
      "review_prerequisites": [],
      "hints": [
        "Check both algorithms' strengths: Insertion Sort shines on small or almost-sorted runs (`O(n)`), while Merge Sort protects worst-case scaling (`O(n log n)`)."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w07-chal-beat-reversed",
      "course_id": "dsa",
      "week": 7,
      "w": 7,
      "topic": "dsa_w07_sort",
      "topicId": "dsa_w07_sort",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 20,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: Merge Sort on Reversed Calibration Batch",
      "prompt": "A sensor batch arrives in reverse timestamp order. The starter `sort_sensor_batch(readings)` uses an `O(n^2)` insertion pass.\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve across `n = 25..200`.\n2. Implement `sort_sensor_batch(readings)` using divide-and-conquer `merge_sort` (without calling built-in `sorted()` / `.sort()`) so `n = 200` beats the estimated operation budget.\n3. Classify your fast implementation's Big-O growth class.",
      "task": "A sensor batch arrives in reverse timestamp order. The starter `sort_sensor_batch(readings)` uses an `O(n^2)` insertion pass.\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve across `n = 25..200`.\n2. Implement `sort_sensor_batch(readings)` using divide-and-conquer `merge_sort` (without calling built-in `sorted()` / `.sort()`) so `n = 200` beats the estimated operation budget.\n3. Classify your fast implementation's Big-O growth class.",
      "skills": [
        "sorting",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w07-measure-ins-vs-merge"
      ],
      "review_prerequisites": [],
      "starter": "def sort_sensor_batch(readings):\n    # Slow O(n^2) on reversed data: upgrade to O(n log n) merge sort!\n    arr = readings[:]\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]\n            j -= 1\n        arr[j + 1] = key\n    return arr\n",
      "starter_code": "def sort_sensor_batch(readings):\n    # Slow O(n^2) on reversed data: upgrade to O(n log n) merge sort!\n    arr = readings[:]\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]\n            j -= 1\n        arr[j + 1] = key\n    return arr\n",
      "readOnlyCode": false,
      "sizes": [
        25,
        50,
        100,
        200
      ],
      "driverTemplate": "batch = list(range(n, 0, -1))\nout = sort_sensor_batch(batch)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Sorts reversed list cleanly",
          "expr": "sort_sensor_batch([50, 40, 30, 20, 10])"
        }
      ],
      "hints": [
        "Split in half recursively and merge in O(n) per level -> O(n log n) even on strictly reversed data."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Sorts reversed list cleanly",
            "expr": "sort_sensor_batch([50, 40, 30, 20, 10])"
          }
        ]
      },
      "opBudget": {
        "n": 200,
        "maxOps": 120000,
        "label": "O(n log n) merge sort budget at n=200"
      },
      "compareSeries": {
        "label": "Insertion Sort O(n^2)",
        "code": "def sort_sensor_batch(readings):\n    arr = readings[:]\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]\n            j -= 1\n        arr[j + 1] = key\n    return arr\n",
        "driverTemplate": "batch = list(range(n, 0, -1))\nout = sort_sensor_batch(batch)\n"
      }
    },
    {
      "id": "dsa-w07-chal-hybrid-sort",
      "course_id": "dsa",
      "week": 7,
      "w": 7,
      "topic": "dsa_w07_sort",
      "topicId": "dsa_w07_sort",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Timsort Intuition: Hybrid Insertion + Merge Sort",
      "prompt": "Implement `hybrid_merge_sort(items, cutoff=8)` returning a new sorted list:\n- Whenever `len(items) <= cutoff`, sort and return a copy using `insertion_sort`.\n- Otherwise split at `mid = len(items) // 2`, recursively call `hybrid_merge_sort` on both halves, and combine them with stable `merge`.",
      "task": "Implement `hybrid_merge_sort(items, cutoff=8)` returning a new sorted list:\n- Whenever `len(items) <= cutoff`, sort and return a copy using `insertion_sort`.\n- Otherwise split at `mid = len(items) // 2`, recursively call `hybrid_merge_sort` on both halves, and combine them with stable `merge`.",
      "skills": [
        "sorting",
        "recursion"
      ],
      "prerequisites": [
        "dsa-w07-code-merge-sort"
      ],
      "review_prerequisites": [],
      "starter": "def hybrid_merge_sort(items, cutoff=8):\n    # Use insertion sort when len(items) <= cutoff, else merge sort.\n    pass\n",
      "starter_code": "def hybrid_merge_sort(items, cutoff=8):\n    # Use insertion sort when len(items) <= cutoff, else merge sort.\n    pass\n",
      "tests": [
        {
          "name": "Sorts small and large inputs without mutating caller list",
          "expr": "(lambda xs: [hybrid_merge_sort(xs, 4), xs])([14, 3, 9, 1, 12, 7, 3, 20, 5, 2])"
        }
      ],
      "hints": [
        "Keep `cutoff` as a parameter passed down to both recursive calls so small sublists switch to insertion sort automatically."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Sorts small and large inputs without mutating caller list",
            "expr": "(lambda xs: [hybrid_merge_sort(xs, 4), xs])([14, 3, 9, 1, 12, 7, 3, 20, 5, 2])"
          }
        ]
      },
      "fn": "hybrid_merge_sort"
    },
    {
      "id": "dsa-w07-chk",
      "course_id": "dsa",
      "week": 7,
      "w": 7,
      "topic": "dsa_w07_sort",
      "topicId": "dsa_w07_sort",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 7 Checkpoint · Insertion Sort & Merge Sort",
      "prompt": "Complete Week 7 Checkpoint. Each variant pairs sorting complexity and stability checks with a hidden-test sorting task from Week 7 CORE.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "sorting",
        "benchmark"
      ],
      "prerequisites": [
        "dsa_w05_recursion",
        "dsa_w06_search"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w07-chk-v0-q1",
              "course_id": "dsa",
              "week": 7,
              "w": 7,
              "topic": "dsa_w07_sort",
              "topicId": "dsa_w07_sort",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Merge Sort Worst-Case Complexity",
              "q": "What is the worst-case time complexity of `merge_sort` on an array of `n` items?",
              "prompt": "What is the worst-case time complexity of `merge_sort` on an array of `n` items?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n log n)",
                "O(n^2)",
                "O(n)",
                "O(log n)"
              ],
              "skills": [
                "sorting",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w07-chk-v0-q2",
              "course_id": "dsa",
              "week": 7,
              "w": 7,
              "topic": "dsa_w07_sort",
              "topicId": "dsa_w07_sort",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Preserving Stability in merge()",
              "q": "Why does `merge(left, right)` compare `left[i] <= right[j]` instead of `left[i] < right[j]`?",
              "prompt": "Why does `merge(left, right)` compare `left[i] <= right[j]` instead of `left[i] < right[j]`?",
              "code": "",
              "starter_code": "",
              "options": [
                "Picking from left on ties preserves the original relative order of equal keys (stability)",
                "Using < causes an IndexError on odd-length lists",
                "Using <= reduces time complexity from O(n log n) to O(n)",
                "Using <= removes duplicate keys automatically"
              ],
              "skills": [
                "sorting"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w07-chk-v0-c1",
              "course_id": "dsa",
              "week": 7,
              "w": 7,
              "topic": "dsa_w07_sort",
              "topicId": "dsa_w07_sort",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement Stable merge(left, right)",
              "prompt": "Implement `merge(left, right)` combining two ascending lists into a new sorted list using `<=` for stability.",
              "task": "Implement `merge(left, right)` combining two ascending lists into a new sorted list using `<=` for stability.",
              "skills": [
                "sorting"
              ],
              "starter": "def merge(left, right):\n    pass\n",
              "starter_code": "def merge(left, right):\n    pass\n",
              "tests": [
                {
                  "name": "Merges sorted halves cleanly",
                  "expr": "merge([2, 5, 9], [1, 5, 8])"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Merges sorted halves cleanly",
                    "expr": "merge([2, 5, 9], [1, 5, 8])"
                  }
                ]
              },
              "fn": "merge"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w07-chk-v1-q1",
              "course_id": "dsa",
              "week": 7,
              "w": 7,
              "topic": "dsa_w07_sort",
              "topicId": "dsa_w07_sort",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Insertion Sort Worst-Case Complexity",
              "q": "What is the worst-case time complexity of `insertion_sort` on a strictly reversed list of `n` items?",
              "prompt": "What is the worst-case time complexity of `insertion_sort` on a strictly reversed list of `n` items?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n^2)",
                "O(n log n)",
                "O(n)",
                "O(log n)"
              ],
              "skills": [
                "sorting",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w07-chk-v1-q2",
              "course_id": "dsa",
              "week": 7,
              "w": 7,
              "topic": "dsa_w07_sort",
              "topicId": "dsa_w07_sort",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Insertion Sort Best-Case Complexity",
              "q": "What is the time complexity of `insertion_sort` when the input calibration table is already sorted?",
              "prompt": "What is the time complexity of `insertion_sort` when the input calibration table is already sorted?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n)",
                "O(n^2)",
                "O(n log n)",
                "O(1)"
              ],
              "skills": [
                "sorting",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w07-chk-v1-c1",
              "course_id": "dsa",
              "week": 7,
              "w": 7,
              "topic": "dsa_w07_sort",
              "topicId": "dsa_w07_sort",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement insertion_sort(items)",
              "prompt": "Implement `insertion_sort(items)` returning a new ascending sorted copy without mutating `items`.",
              "task": "Implement `insertion_sort(items)` returning a new ascending sorted copy without mutating `items`.",
              "skills": [
                "sorting"
              ],
              "starter": "def insertion_sort(items):\n    arr = items[:]\n    pass\n",
              "starter_code": "def insertion_sort(items):\n    arr = items[:]\n    pass\n",
              "tests": [
                {
                  "name": "Sorts copy without mutating original",
                  "expr": "(lambda xs: [insertion_sort(xs), xs])([8, 2, 5, 1])"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Sorts copy without mutating original",
                    "expr": "(lambda xs: [insertion_sort(xs), xs])([8, 2, 5, 1])"
                  }
                ]
              },
              "fn": "insertion_sort"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w07-chk-v2-q1",
              "course_id": "dsa",
              "week": 7,
              "w": 7,
              "topic": "dsa_w07_sort",
              "topicId": "dsa_w07_sort",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Merge Sort Auxiliary Space",
              "q": "How much extra memory does standard `merge_sort` allocate while merging halves of an `n`-element list?",
              "prompt": "How much extra memory does standard `merge_sort` allocate while merging halves of an `n`-element list?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n) auxiliary space",
                "O(1) extra space",
                "O(n^2) extra space",
                "O(log n) total space without any buffer"
              ],
              "skills": [
                "sorting",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w07-chk-v2-q2",
              "course_id": "dsa",
              "week": 7,
              "w": 7,
              "topic": "dsa_w07_sort",
              "topicId": "dsa_w07_sort",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Recognizing O(n log n) Scaling",
              "q": "When doubling `n` causes estimated operation counts to slightly more than double (e.g., ~2.2x to 2.4x rather than ~2x or ~4x), which growth class fits best?",
              "prompt": "When doubling `n` causes estimated operation counts to slightly more than double (e.g., ~2.2x to 2.4x rather than ~2x or ~4x), which growth class fits best?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n log n)",
                "O(n^2)",
                "O(log n)",
                "O(1)"
              ],
              "skills": [
                "sorting",
                "benchmark"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w07-chk-v2-c1",
              "course_id": "dsa",
              "week": 7,
              "w": 7,
              "topic": "dsa_w07_sort",
              "topicId": "dsa_w07_sort",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement merge_sort(items)",
              "prompt": "Implement `merge_sort(items)` using divide-and-conquer merging and returning a new ascending list.",
              "task": "Implement `merge_sort(items)` using divide-and-conquer merging and returning a new ascending list.",
              "skills": [
                "sorting",
                "recursion"
              ],
              "starter": "def merge(left, right):\n    pass\n\ndef merge_sort(items):\n    pass\n",
              "starter_code": "def merge(left, right):\n    pass\n\ndef merge_sort(items):\n    pass\n",
              "tests": [
                {
                  "name": "Sorts list cleanly",
                  "expr": "merge_sort([11, 4, 9, 4, 2])"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Sorts list cleanly",
                    "expr": "merge_sort([11, 4, 9, 4, 2])"
                  }
                ]
              },
              "fn": "merge_sort"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    },
    {
      "id": "dsa-w08-code-stable-hash",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "CORE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Inside dict & set: Deterministic stable_hash(key, capacity)",
      "prompt": "Python's built-in `hash()` randomizes string hashes on every run. To inspect and test hash buckets repeatably, build a deterministic polynomial rolling hash using `ord(ch)` (which turns each character into its integer Unicode code point):\n\nImplement `stable_hash(key, capacity)`:\n- Convert `text = str(key)`\n- Start `h = 0`; for each character `ch` in `text`, update `h = (h * 31 + ord(ch)) % capacity`\n- Return `h` (always in `0 <= h < capacity`).",
      "task": "Python's built-in `hash()` randomizes string hashes on every run. To inspect and test hash buckets repeatably, build a deterministic polynomial rolling hash using `ord(ch)` (which turns each character into its integer Unicode code point):\n\nImplement `stable_hash(key, capacity)`:\n- Convert `text = str(key)`\n- Start `h = 0`; for each character `ch` in `text`, update `h = (h * 31 + ord(ch)) % capacity`\n- Return `h` (always in `0 <= h < capacity`).",
      "skills": [
        "hashing"
      ],
      "prerequisites": [
        "dsa_w02_arrays",
        "dsa_w03_linked"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:strings"
      ],
      "starter": "def stable_hash(key, capacity):\n    # Compute deterministic bucket index in 0..capacity-1 using ord(ch) and multiplier 31.\n    pass\n",
      "starter_code": "def stable_hash(key, capacity):\n    # Compute deterministic bucket index in 0..capacity-1 using ord(ch) and multiplier 31.\n    pass\n",
      "tests": [
        {
          "name": "Deterministic and strictly within bucket range",
          "expr": "[stable_hash('A', 11), stable_hash('S101', 11), stable_hash('S101', 11) == stable_hash('S101', 11), 0 <= stable_hash('MOTOR-9', 8) < 8]"
        }
      ],
      "hints": [
        "Multiplying by `31` before adding `ord(ch)` ensures `'AB'` and `'BA'` hash to different buckets instead of colliding like a plain character sum!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Deterministic and strictly within bucket range",
            "expr": "[stable_hash('A', 11), stable_hash('S101', 11), stable_hash('S101', 11) == stable_hash('S101', 11), 0 <= stable_hash('MOTOR-9', 8) < 8]"
          }
        ]
      },
      "fn": "stable_hash"
    },
    {
      "id": "dsa-w08-build-chaining",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: ChainingHashTable (put, get, delete, __contains__)",
      "prompt": "Open the black box behind Python's `dict`! Implement `ChainingHashTable(capacity=8)` storing a list of buckets `self._buckets = [[] for _ in range(self._capacity)]`, where each bucket holds `[key, value]` pairs:\n- `_index(self, key)`: use `stable_hash(key, self._capacity)`\n- `put(self, key, value)`: if `key` already exists in its bucket, update its value in place (do NOT increase `self._size`!); otherwise append `[key, value]` and increment `self._size`\n- `get(self, key, default=None)`: return the stored value (`O(1) expected`, `O(n)` worst-case), or `default` if absent\n- `delete(self, key)`: remove the matching pair, decrement `self._size`, and return `True` (or `False` if absent)\n- `__len__(self)`, `__contains__(self, key)` (enables `key in ht`!), and `load_factor(self)` (`self._size / self._capacity`)\n\nClick **Watch My Object** to see your buckets and chains live!",
      "task": "Open the black box behind Python's `dict`! Implement `ChainingHashTable(capacity=8)` storing a list of buckets `self._buckets = [[] for _ in range(self._capacity)]`, where each bucket holds `[key, value]` pairs:\n- `_index(self, key)`: use `stable_hash(key, self._capacity)`\n- `put(self, key, value)`: if `key` already exists in its bucket, update its value in place (do NOT increase `self._size`!); otherwise append `[key, value]` and increment `self._size`\n- `get(self, key, default=None)`: return the stored value (`O(1) expected`, `O(n)` worst-case), or `default` if absent\n- `delete(self, key)`: remove the matching pair, decrement `self._size`, and return `True` (or `False` if absent)\n- `__len__(self)`, `__contains__(self, key)` (enables `key in ht`!), and `load_factor(self)` (`self._size / self._capacity`)\n\nClick **Watch My Object** to see your buckets and chains live!",
      "skills": [
        "hashing",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w08-code-stable-hash"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp2:dict_pipeline"
      ],
      "starter": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass ChainingHashTable:\n    def __init__(self, capacity=8):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n\n    def _index(self, key):\n        return stable_hash(key, self._capacity)\n\n    def __len__(self):\n        return self._size\n\n    def load_factor(self):\n        return self._size / self._capacity\n\n    def put(self, key, value):\n        pass\n\n    def get(self, key, default=None):\n        pass\n\n    def delete(self, key):\n        pass\n\n    def __contains__(self, key):\n        pass\n",
      "starter_code": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass ChainingHashTable:\n    def __init__(self, capacity=8):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n\n    def _index(self, key):\n        return stable_hash(key, self._capacity)\n\n    def __len__(self):\n        return self._size\n\n    def load_factor(self):\n        return self._size / self._capacity\n\n    def put(self, key, value):\n        pass\n\n    def get(self, key, default=None):\n        pass\n\n    def delete(self, key):\n        pass\n\n    def __contains__(self, key):\n        pass\n",
      "tests": [
        {
          "name": "Put, update without duplicating, get, contains, delete",
          "expr": "(lambda ht: (ht.put('M1', 120), ht.put('M2', 95), ht.put('M1', 135), [len(ht), ht.get('M1'), 'M2' in ht, ht.delete('M2'), 'M2' in ht, ht.get('M2', -1), len(ht)])[-1])(ChainingHashTable(4))"
        }
      ],
      "hints": [
        "Remember to return `True` in `__contains__` even when the stored value is `0`, `False`, or `None` — search the bucket by key rather than checking `if self.get(key):`!",
        "When updating an existing key in `put()`, overwrite `pair[1] = value` and `return` immediately so `self._size` stays accurate."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Put, update without duplicating, get, contains, delete",
            "expr": "(lambda ht: (ht.put('M1', 120), ht.put('M2', 95), ht.put('M1', 135), [len(ht), ht.get('M1'), 'M2' in ht, ht.delete('M2'), 'M2' in ht, ht.get('M2', -1), len(ht)])[-1])(ChainingHashTable(4))"
          }
        ]
      },
      "structureType": "hash_table",
      "classContract": {
        "className": "ChainingHashTable",
        "methods": [
          {
            "sig": "put(self, key, value)",
            "summary": "Insert or update key in its hash bucket (O(1) expected, O(n) worst)."
          },
          {
            "sig": "get(self, key, default=None) / __contains__(self, key)",
            "summary": "Look up key in its bucket; support `key in ht`."
          },
          {
            "sig": "delete(self, key)",
            "summary": "Remove key from its bucket and return True/False."
          },
          {
            "sig": "__len__(self) / load_factor(self)",
            "summary": "Return stored key count and active load factor n / m."
          }
        ],
        "invariants": [
          "No duplicate keys ever exist in the same bucket.",
          "len(ht) equals the total number of pairs across all buckets."
        ]
      },
      "watchDriver": "ht = ChainingHashTable(4)\nht.put('S1', 22)\nht.put('S2', 31)\nht.put('S5', 44)\nht.delete('S1')\n",
      "watchVar": "ht"
    },
    {
      "id": "dsa-w08-trace-tombstone",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: Linear Probing Collisions & Tombstones",
      "q": "Step through Trace It on `LinearProbingHashTable(capacity=7)` where keys `'A'` (`ord('A')=65`, `65 % 7 = 2`) and `'H'` (`ord('H')=72`, `72 % 7 = 2`) both hash to slot `2`. After `'A'` is deleted with a `_DELETED` tombstone (`DEL`), `ht.get('H')` still finds `'H'` at slot `3`!\n\nWhat would go wrong if `delete('A')` cleared slot `2` to `None` instead of `_DELETED`?",
      "prompt": "Step through Trace It on `LinearProbingHashTable(capacity=7)` where keys `'A'` (`ord('A')=65`, `65 % 7 = 2`) and `'H'` (`ord('H')=72`, `72 % 7 = 2`) both hash to slot `2`. After `'A'` is deleted with a `_DELETED` tombstone (`DEL`), `ht.get('H')` still finds `'H'` at slot `3`!\n\nWhat would go wrong if `delete('A')` cleared slot `2` to `None` instead of `_DELETED`?",
      "code": "class LinearProbingHashTable:\n    _DELETED = object()\n\n    def __init__(self, capacity=7):\n        self._capacity = capacity\n        self._slots = [None] * capacity\n        self._size = 0\n\n    def _idx(self, key):\n        return ord(key[0]) % self._capacity\n\n    def put(self, key, val):\n        idx = self._idx(key)\n        for _ in range(self._capacity):\n            slot = self._slots[idx]\n            if slot is None or slot is self._DELETED:\n                self._slots[idx] = (key, val)\n                self._size += 1\n                return\n            idx = (idx + 1) % self._capacity\n\n    def delete(self, key):\n        idx = self._idx(key)\n        for _ in range(self._capacity):\n            slot = self._slots[idx]\n            if slot is None:\n                return False\n            if slot is not self._DELETED and slot[0] == key:\n                self._slots[idx] = self._DELETED\n                self._size -= 1\n                return True\n            idx = (idx + 1) % self._capacity\n        return False\n",
      "starter_code": "",
      "options": [
        "get('H') would hit None at slot 2 and stop early, falsely reporting 'H' as missing even though it sits in slot 3",
        "Slot 3 would automatically shift left to slot 2 in O(1)",
        "Python would raise KeyError inside put('H', ...)",
        "Nothing — None and _DELETED behave identically during linear probing"
      ],
      "skills": [
        "hashing"
      ],
      "prerequisites": [
        "dsa-w08-build-chaining"
      ],
      "review_prerequisites": [],
      "hints": [
        "In open addressing, `None` means 'this slot was NEVER used, so the probe chain ends here'.",
        "A tombstone (`DEL`) tells `get()` to keep probing past slot 2 to find `'H'` in slot 3."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "hash_table",
      "driver": "ht = LinearProbingHashTable(7)\nht.put('A', 10)\nht.put('H', 20)\nht.delete('A')\n",
      "watchDriver": "ht = LinearProbingHashTable(7)\nht.put('A', 10)\nht.put('H', 20)\nht.delete('A')\n",
      "watchVar": "ht",
      "maxSteps": 30
    },
    {
      "id": "dsa-w08-measure-list-vs-hash",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: Linear List Scan vs Hash-Table Lookup",
      "prompt": "A factory assembly station looks up `n` part serial numbers against an inventory table of `n` `(serial, status)` pairs. The starter `lookup_statuses(inventory, queries)` scans the list for every query (`O(n^2)` when `m = n`)!\n\n1. Click **Run & Measure** to see the quadratic estimated operation cost (PyQuest cost model) curve.\n2. Index `inventory` once into a hash map (`dict` — `O(n)` expected upfront build + `O(1)` expected per lookup, noting `O(n)` worst-case under hash collisions) so `n = 400` stays well below the estimated operation budget.\n3. Classify the expected growth class of your fast implementation for `n` queries.",
      "task": "A factory assembly station looks up `n` part serial numbers against an inventory table of `n` `(serial, status)` pairs. The starter `lookup_statuses(inventory, queries)` scans the list for every query (`O(n^2)` when `m = n`)!\n\n1. Click **Run & Measure** to see the quadratic estimated operation cost (PyQuest cost model) curve.\n2. Index `inventory` once into a hash map (`dict` — `O(n)` expected upfront build + `O(1)` expected per lookup, noting `O(n)` worst-case under hash collisions) so `n = 400` stays well below the estimated operation budget.\n3. Classify the expected growth class of your fast implementation for `n` queries.",
      "skills": [
        "hashing",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w08-build-chaining"
      ],
      "review_prerequisites": [
        "cp1:dicts"
      ],
      "starter": "def lookup_statuses(inventory, queries):\n    # Slow O(m * n) baseline (O(n^2) when m = n): scans inventory for every query!\n    out = []\n    for q in queries:\n        found = 'MISSING'\n        for serial, status in inventory:\n            if serial == q:\n                found = status\n                break\n        out.append(found)\n    return out\n",
      "starter_code": "def lookup_statuses(inventory, queries):\n    # Slow O(m * n) baseline (O(n^2) when m = n): scans inventory for every query!\n    out = []\n    for q in queries:\n        found = 'MISSING'\n        for serial, status in inventory:\n            if serial == q:\n                found = status\n                break\n        out.append(found)\n    return out\n",
      "readOnlyCode": false,
      "sizes": [
        25,
        50,
        100,
        200,
        400
      ],
      "driverTemplate": "inv = [('P' + str(i), 'OK') for i in range(n)]\nqs = ['P' + str(i) for i in range(n)]\nres = lookup_statuses(inv, qs)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Matches existing and missing serial numbers",
          "expr": "lookup_statuses([('P1', 'OK'), ('P2', 'HOLD')], ['P2', 'P9', 'P1'])"
        }
      ],
      "hints": [
        "Build `index = {}` once before the query loop (`for serial, status in inventory: index[serial] = status`), then read `index.get(q, 'MISSING')` in O(1) expected time."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Matches existing and missing serial numbers",
            "expr": "lookup_statuses([('P1', 'OK'), ('P2', 'HOLD')], ['P2', 'P9', 'P1'])"
          }
        ]
      },
      "opBudget": {
        "n": 400,
        "maxOps": 18000,
        "label": "O(n) expected hash-table batch lookup budget at n=400"
      },
      "compareSeries": {
        "label": "Linear scan O(n^2)",
        "code": "def lookup_statuses(inventory, queries):\n    out = []\n    for q in queries:\n        found = 'MISSING'\n        for serial, status in inventory:\n            if serial == q:\n                found = status\n                break\n        out.append(found)\n    return out\n",
        "driverTemplate": "inv = [('P' + str(i), 'OK') for i in range(n)]\nqs = ['P' + str(i) for i in range(n)]\nres = lookup_statuses(inv, qs)\n"
      }
    },
    {
      "id": "dsa-w08-prac-linear-probing",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: LinearProbingHashTable with Tombstones",
      "prompt": "Implement open-addressed `LinearProbingHashTable(capacity=11)` using `_DELETED = object()` as the tombstone marker:\n- `put(self, key, value)`: probe with `(idx + 1) % self._capacity`; update `key` in place if already present, otherwise store `(key, value)` in the first `_DELETED` slot seen (decrementing `self._tombstones`) or the first `None` slot; increment `self._size`\n- `get(self, key, default=None)`: keep probing past `_DELETED`, stop on `None`\n- `delete(self, key)`: replace matching slot with `self._DELETED`, decrement `self._size`, increment `self._tombstones`, return `True` (or `False` if absent)\n- `load_factor(self)` (`self._size / self._capacity`), `effective_load(self)` (`(self._size + self._tombstones) / self._capacity`), `__len__(self)`, and `__contains__(self, key)`.",
      "task": "Implement open-addressed `LinearProbingHashTable(capacity=11)` using `_DELETED = object()` as the tombstone marker:\n- `put(self, key, value)`: probe with `(idx + 1) % self._capacity`; update `key` in place if already present, otherwise store `(key, value)` in the first `_DELETED` slot seen (decrementing `self._tombstones`) or the first `None` slot; increment `self._size`\n- `get(self, key, default=None)`: keep probing past `_DELETED`, stop on `None`\n- `delete(self, key)`: replace matching slot with `self._DELETED`, decrement `self._size`, increment `self._tombstones`, return `True` (or `False` if absent)\n- `load_factor(self)` (`self._size / self._capacity`), `effective_load(self)` (`(self._size + self._tombstones) / self._capacity`), `__len__(self)`, and `__contains__(self, key)`.",
      "skills": [
        "hashing",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w08-trace-tombstone"
      ],
      "review_prerequisites": [],
      "starter": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass LinearProbingHashTable:\n    _DELETED = object()\n\n    def __init__(self, capacity=11):\n        self._capacity = max(1, capacity)\n        self._slots = [None] * self._capacity\n        self._size = 0\n        self._tombstones = 0\n\n    def _index(self, key):\n        return stable_hash(key, self._capacity)\n\n    def __len__(self):\n        return self._size\n\n    def load_factor(self):\n        return self._size / self._capacity\n\n    def effective_load(self):\n        return (self._size + self._tombstones) / self._capacity\n\n    def put(self, key, value):\n        pass\n\n    def get(self, key, default=None):\n        pass\n\n    def delete(self, key):\n        pass\n\n    def __contains__(self, key):\n        pass\n",
      "starter_code": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass LinearProbingHashTable:\n    _DELETED = object()\n\n    def __init__(self, capacity=11):\n        self._capacity = max(1, capacity)\n        self._slots = [None] * self._capacity\n        self._size = 0\n        self._tombstones = 0\n\n    def _index(self, key):\n        return stable_hash(key, self._capacity)\n\n    def __len__(self):\n        return self._size\n\n    def load_factor(self):\n        return self._size / self._capacity\n\n    def effective_load(self):\n        return (self._size + self._tombstones) / self._capacity\n\n    def put(self, key, value):\n        pass\n\n    def get(self, key, default=None):\n        pass\n\n    def delete(self, key):\n        pass\n\n    def __contains__(self, key):\n        pass\n",
      "tests": [
        {
          "name": "Colliding keys survive deletion and tombstone slot reuse",
          "expr": "(lambda ht: (ht.put('A', 1), ht.put('L', 2), ht.delete('A'), [ht.get('L'), 'A' in ht, len(ht), round(ht.effective_load(), 2)])[-1])(LinearProbingHashTable(11))"
        }
      ],
      "hints": [
        "In `put()`, remember `first_tomb = None` while scanning to make sure `key` does not already exist further along the probe chain before inserting into `first_tomb`!",
        "If you reuse a `_DELETED` slot, decrement `self._tombstones -= 1`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Colliding keys survive deletion and tombstone slot reuse",
            "expr": "(lambda ht: (ht.put('A', 1), ht.put('L', 2), ht.delete('A'), [ht.get('L'), 'A' in ht, len(ht), round(ht.effective_load(), 2)])[-1])(LinearProbingHashTable(11))"
          }
        ]
      },
      "structureType": "hash_table",
      "classContract": {
        "className": "LinearProbingHashTable",
        "methods": [
          {
            "sig": "put(self, key, value)",
            "summary": "Insert/update key with linear wrap-around probing and tombstone reuse."
          },
          {
            "sig": "get(self, key, default=None) / __contains__(self, key)",
            "summary": "Probe past _DELETED; stop at None."
          },
          {
            "sig": "delete(self, key)",
            "summary": "Mark slot as _DELETED tombstone and update counters."
          },
          {
            "sig": "load_factor(self) / effective_load(self) / __len__(self)",
            "summary": "Report active load and effective (active + tombstone) occupancy."
          }
        ],
        "invariants": [
          "Deleting a key never breaks probe chains for keys hashed to the same home slot."
        ]
      },
      "watchDriver": "ht = LinearProbingHashTable(7)\nht.put('A', 10)\nht.put('H', 20)\nht.delete('A')\nht.put('O', 30)\n",
      "watchVar": "ht"
    },
    {
      "id": "dsa-w08-prac-trace-fix-tombstone",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "CHALLENGE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Broken Linear Probing Delete",
      "prompt": "Click **Trace My Code** to see this buggy `LinearProbingHashTable` clear slot 2 to `None` when deleting `'A'`, causing `get('H')` to return `None` even though `'H'` is still sitting in slot 3!\n\nFix `delete()` to write `self._DELETED` instead of `None`, then click **Trace My Code** to see the `DEL (tombstone)` marker appear cleanly.",
      "task": "Click **Trace My Code** to see this buggy `LinearProbingHashTable` clear slot 2 to `None` when deleting `'A'`, causing `get('H')` to return `None` even though `'H'` is still sitting in slot 3!\n\nFix `delete()` to write `self._DELETED` instead of `None`, then click **Trace My Code** to see the `DEL (tombstone)` marker appear cleanly.",
      "structureType": "hash_table",
      "starter": "class LinearProbingHashTable:\n    _DELETED = object()\n\n    def __init__(self, capacity=7):\n        self._capacity = capacity\n        self._slots = [None] * capacity\n        self._size = 0\n\n    def _index(self, key):\n        return ord(key[0]) % self._capacity\n\n    def put(self, key, value):\n        idx = self._index(key)\n        for _ in range(self._capacity):\n            slot = self._slots[idx]\n            if slot is None or slot is self._DELETED:\n                self._slots[idx] = (key, value)\n                self._size += 1\n                return\n            if slot[0] == key:\n                self._slots[idx] = (key, value)\n                return\n            idx = (idx + 1) % self._capacity\n\n    def get(self, key, default=None):\n        idx = self._index(key)\n        for _ in range(self._capacity):\n            slot = self._slots[idx]\n            if slot is None:\n                return default\n            if slot is not self._DELETED and slot[0] == key:\n                return slot[1]\n            idx = (idx + 1) % self._capacity\n        return default\n\n    def delete(self, key):\n        idx = self._index(key)\n        for _ in range(self._capacity):\n            slot = self._slots[idx]\n            if slot is None:\n                return False\n            if slot is not self._DELETED and slot[0] == key:\n                # BUG: setting None breaks the probe chain for colliding keys!\n                self._slots[idx] = None\n                self._size -= 1\n                return True\n            idx = (idx + 1) % self._capacity\n        return False\n",
      "starter_code": "class LinearProbingHashTable:\n    _DELETED = object()\n\n    def __init__(self, capacity=7):\n        self._capacity = capacity\n        self._slots = [None] * capacity\n        self._size = 0\n\n    def _index(self, key):\n        return ord(key[0]) % self._capacity\n\n    def put(self, key, value):\n        idx = self._index(key)\n        for _ in range(self._capacity):\n            slot = self._slots[idx]\n            if slot is None or slot is self._DELETED:\n                self._slots[idx] = (key, value)\n                self._size += 1\n                return\n            if slot[0] == key:\n                self._slots[idx] = (key, value)\n                return\n            idx = (idx + 1) % self._capacity\n\n    def get(self, key, default=None):\n        idx = self._index(key)\n        for _ in range(self._capacity):\n            slot = self._slots[idx]\n            if slot is None:\n                return default\n            if slot is not self._DELETED and slot[0] == key:\n                return slot[1]\n            idx = (idx + 1) % self._capacity\n        return default\n\n    def delete(self, key):\n        idx = self._index(key)\n        for _ in range(self._capacity):\n            slot = self._slots[idx]\n            if slot is None:\n                return False\n            if slot is not self._DELETED and slot[0] == key:\n                # BUG: setting None breaks the probe chain for colliding keys!\n                self._slots[idx] = None\n                self._size -= 1\n                return True\n            idx = (idx + 1) % self._capacity\n        return False\n",
      "driver": "ht = LinearProbingHashTable(7)\nht.put('A', 10)\nht.put('H', 20)\nht.delete('A')\nfound = ht.get('H')\n",
      "watchDriver": "ht = LinearProbingHashTable(7)\nht.put('A', 10)\nht.put('H', 20)\nht.delete('A')\nfound = ht.get('H')\n",
      "watchVar": "ht",
      "maxSteps": 35,
      "skills": [
        "hashing"
      ],
      "prerequisites": [
        "dsa-w08-trace-tombstone"
      ],
      "review_prerequisites": [],
      "tests": [
        {
          "name": "Colliding key H remains reachable after deleting A",
          "expr": "(lambda ht: (ht.put('A', 10), ht.put('H', 20), ht.delete('A'), [ht.get('A'), ht.get('H')])[-1])(LinearProbingHashTable(7))"
        }
      ],
      "hints": [
        "Replace `self._slots[idx] = None` with `self._slots[idx] = self._DELETED`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Colliding key H remains reachable after deleting A",
            "expr": "(lambda ht: (ht.put('A', 10), ht.put('H', 20), ht.delete('A'), [ht.get('A'), ht.get('H')])[-1])(LinearProbingHashTable(7))"
          }
        ]
      }
    },
    {
      "id": "dsa-w08-prac-concept-loadfactor",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "CHALLENGE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Load Factor, Effective Occupancy & Worst-Case Collisions",
      "q": "Why do hash tables resize (rehash) when load factor `alpha = n / m` (or effective occupancy `(n + tombstones) / m` in linear probing) grows too high?",
      "prompt": "Why do hash tables resize (rehash) when load factor `alpha = n / m` (or effective occupancy `(n + tombstones) / m` in linear probing) grows too high?",
      "code": "",
      "starter_code": "",
      "options": [
        "Long chains or probe clusters slow lookups toward O(n) worst-case; doubling capacity and rehashing restores short probes and O(1) expected lookups",
        "Python forbids any hash table from holding more than 8 keys",
        "Rehashing makes worst-case lookup O(1) even if every key hashes to bucket 0",
        "Tombstones are only counted in chaining tables, never in linear probing"
      ],
      "skills": [
        "hashing",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w08-build-chaining"
      ],
      "review_prerequisites": [],
      "hints": [
        "In open addressing, tombstones still occupy slots during probing — so `(n + tombstones) / m` governs probe length until a rehash clears them."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w08-chal-beat-collision",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: Fixing a Collision Storm in PartCatalog",
      "prompt": "The starter `PartCatalog` hashes every part ID into bucket `0` (`return 0`), turning every `put()` and `get()` into an `O(n)` chain scan (**O(n^2)** total for `n` parts)!\n\n1. Click **Run & Measure** to see the quadratic worst-case collision curve.\n2. Replace `_index` with `stable_hash` and rehash (double capacity) whenever `self._size / self._capacity > 0.75` so inserting and querying `n = 250` parts stays under the estimated operation budget (**O(n) expected** total).\n3. Classify the expected growth class of `n` inserts + `n` lookups.",
      "task": "The starter `PartCatalog` hashes every part ID into bucket `0` (`return 0`), turning every `put()` and `get()` into an `O(n)` chain scan (**O(n^2)** total for `n` parts)!\n\n1. Click **Run & Measure** to see the quadratic worst-case collision curve.\n2. Replace `_index` with `stable_hash` and rehash (double capacity) whenever `self._size / self._capacity > 0.75` so inserting and querying `n = 250` parts stays under the estimated operation budget (**O(n) expected** total).\n3. Classify the expected growth class of `n` inserts + `n` lookups.",
      "skills": [
        "hashing",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w08-build-chaining"
      ],
      "review_prerequisites": [],
      "starter": "class PartCatalog:\n    def __init__(self, capacity=8):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n\n    def _index(self, key):\n        # Slow worst-case collision storm: every key lands in bucket 0!\n        return 0\n\n    def put(self, key, value):\n        bucket = self._buckets[self._index(key)]\n        for pair in bucket:\n            if pair[0] == key:\n                pair[1] = value\n                return\n        bucket.append([key, value])\n        self._size += 1\n\n    def get(self, key, default=None):\n        bucket = self._buckets[self._index(key)]\n        for pair in bucket:\n            if pair[0] == key:\n                return pair[1]\n        return default\n",
      "starter_code": "class PartCatalog:\n    def __init__(self, capacity=8):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n\n    def _index(self, key):\n        # Slow worst-case collision storm: every key lands in bucket 0!\n        return 0\n\n    def put(self, key, value):\n        bucket = self._buckets[self._index(key)]\n        for pair in bucket:\n            if pair[0] == key:\n                pair[1] = value\n                return\n        bucket.append([key, value])\n        self._size += 1\n\n    def get(self, key, default=None):\n        bucket = self._buckets[self._index(key)]\n        for pair in bucket:\n            if pair[0] == key:\n                return pair[1]\n        return default\n",
      "readOnlyCode": false,
      "sizes": [
        25,
        50,
        100,
        200,
        250
      ],
      "driverTemplate": "cat = PartCatalog(8)\nfor i in range(n):\n    cat.put('PART-' + str(i), i)\nhits = 0\nfor i in range(n):\n    if cat.get('PART-' + str(i)) == i:\n        hits += 1\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Stores and retrieves parts accurately",
          "expr": "(lambda c: (c.put('P1', 10), c.put('P2', 20), c.put('P1', 99), [c.get('P1'), c.get('P2'), c.get('P9')])[-1])(PartCatalog(4))"
        }
      ],
      "hints": [
        "Compute `h = (h * 31 + ord(ch)) % self._capacity` in `_index(key)` AND double `self._capacity` + re-insert pairs when `self._size > self._capacity * 0.75`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Stores and retrieves parts accurately",
            "expr": "(lambda c: (c.put('P1', 10), c.put('P2', 20), c.put('P1', 99), [c.get('P1'), c.get('P2'), c.get('P9')])[-1])(PartCatalog(4))"
          }
        ]
      },
      "opBudget": {
        "n": 250,
        "maxOps": 280000,
        "label": "O(n) expected rehashed table budget at n=250"
      },
      "compareSeries": {
        "label": "All-collide bucket 0 O(n^2)",
        "code": "class PartCatalog:\n    def __init__(self, capacity=8):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n    def _index(self, key):\n        return 0\n    def put(self, key, value):\n        bucket = self._buckets[0]\n        for pair in bucket:\n            if pair[0] == key:\n                pair[1] = value\n                return\n        bucket.append([key, value])\n        self._size += 1\n    def get(self, key, default=None):\n        for pair in self._buckets[0]:\n            if pair[0] == key:\n                return pair[1]\n        return default\n",
        "driverTemplate": "cat = PartCatalog(8)\nfor i in range(n):\n    cat.put('PART-' + str(i), i)\nhits = 0\nfor i in range(n):\n    if cat.get('PART-' + str(i)) == i:\n        hits += 1\n"
      }
    },
    {
      "id": "dsa-w08-chal-chaining-rehash",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Automatic Doubling Rehash on ChainingHashTable",
      "prompt": "Extend `ChainingHashTable(capacity=4)` with automatic resizing so `load_factor()` never stays above `0.75`:\n- Track `self.rehashes = 0`.\n- Whenever inserting a new key causes `self.load_factor() > 0.75`, call `self._rehash()` to double `self._capacity`, allocate fresh buckets, re-place every existing `(key, value)` pair using the new bucket count, and increment `self.rehashes`.\n- Keep `put`, `get`, `delete`, `__len__`, `__contains__`, and `load_factor` working across multiple resizes.",
      "task": "Extend `ChainingHashTable(capacity=4)` with automatic resizing so `load_factor()` never stays above `0.75`:\n- Track `self.rehashes = 0`.\n- Whenever inserting a new key causes `self.load_factor() > 0.75`, call `self._rehash()` to double `self._capacity`, allocate fresh buckets, re-place every existing `(key, value)` pair using the new bucket count, and increment `self.rehashes`.\n- Keep `put`, `get`, `delete`, `__len__`, `__contains__`, and `load_factor` working across multiple resizes.",
      "skills": [
        "hashing"
      ],
      "prerequisites": [
        "dsa-w08-build-chaining"
      ],
      "review_prerequisites": [],
      "starter": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass ChainingHashTable:\n    def __init__(self, capacity=4):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n        self.rehashes = 0\n\n    def __len__(self):\n        return self._size\n\n    def load_factor(self):\n        return self._size / self._capacity\n\n    def _rehash(self):\n        pass\n\n    def put(self, key, value):\n        pass\n\n    def get(self, key, default=None):\n        pass\n\n    def delete(self, key):\n        pass\n\n    def __contains__(self, key):\n        pass\n",
      "starter_code": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass ChainingHashTable:\n    def __init__(self, capacity=4):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n        self.rehashes = 0\n\n    def __len__(self):\n        return self._size\n\n    def load_factor(self):\n        return self._size / self._capacity\n\n    def _rehash(self):\n        pass\n\n    def put(self, key, value):\n        pass\n\n    def get(self, key, default=None):\n        pass\n\n    def delete(self, key):\n        pass\n\n    def __contains__(self, key):\n        pass\n",
      "tests": [
        {
          "name": "Doubles capacity when load factor exceeds 0.75 and preserves all keys",
          "expr": "(lambda ht: ([ht.put('K' + str(i), i * 10) for i in range(7)], [len(ht), ht._capacity, ht.rehashes, ht.get('K0'), ht.get('K6'), 'K3' in ht])[-1])(ChainingHashTable(4))"
        }
      ],
      "hints": [
        "Save `old_buckets = self._buckets`, double `self._capacity *= 2`, create `self._buckets = [[] for _ in range(self._capacity)]`, then re-insert every `[k, v]` without double-counting `self._size`!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Doubles capacity when load factor exceeds 0.75 and preserves all keys",
            "expr": "(lambda ht: ([ht.put('K' + str(i), i * 10) for i in range(7)], [len(ht), ht._capacity, ht.rehashes, ht.get('K0'), ht.get('K6'), 'K3' in ht])[-1])(ChainingHashTable(4))"
          }
        ]
      },
      "structureType": "hash_table",
      "classContract": {
        "className": "ChainingHashTable",
        "methods": [
          {
            "sig": "_rehash(self)",
            "summary": "Double capacity, re-hash all existing pairs, increment self.rehashes."
          },
          {
            "sig": "put(self, key, value)",
            "summary": "Insert/update key; trigger _rehash() if load_factor() > 0.75."
          },
          {
            "sig": "get(self, key, default=None) / delete(self, key) / __contains__(self, key)",
            "summary": "Standard O(1) expected table operations."
          }
        ],
        "invariants": [
          "After every put(), load_factor() <= 0.75.",
          "Every stored key remains reachable after rehashing."
        ]
      },
      "watchDriver": "ht = ChainingHashTable(4)\nfor k in ['A', 'B', 'C', 'D', 'E']:\n    ht.put(k, ord(k))\n",
      "watchVar": "ht"
    },
    {
      "id": "dsa-w08-chk",
      "course_id": "dsa",
      "week": 8,
      "w": 8,
      "topic": "dsa_w08_hashing",
      "topicId": "dsa_w08_hashing",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 8 Checkpoint · Hash Tables, Collisions & Tombstones",
      "prompt": "Complete Week 8 Checkpoint. Each variant pairs hash-table complexity and tombstone concepts with a hidden-test implementation from Week 8 CORE.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "hashing",
        "benchmark"
      ],
      "prerequisites": [
        "dsa_w02_arrays",
        "dsa_w03_linked"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w08-chk-v0-q1",
              "course_id": "dsa",
              "week": 8,
              "w": 8,
              "topic": "dsa_w08_hashing",
              "topicId": "dsa_w08_hashing",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Hash Table Expected vs Worst-Case Lookup",
              "q": "What are the **expected (average-case)** and **worst-case** time complexities of `get(key)` in a hash table?",
              "prompt": "What are the **expected (average-case)** and **worst-case** time complexities of `get(key)` in a hash table?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(1) expected, O(n) worst-case (if all keys collide)",
                "O(1) worst-case guaranteed on every input",
                "O(log n) expected, O(n log n) worst-case",
                "O(n) expected, O(n^2) worst-case"
              ],
              "skills": [
                "hashing",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w08-chk-v0-q2",
              "course_id": "dsa",
              "week": 8,
              "w": 8,
              "topic": "dsa_w08_hashing",
              "topicId": "dsa_w08_hashing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Tombstone Requirement in Linear Probing",
              "q": "Why does deleting a key from a `LinearProbingHashTable` leave a `_DELETED` tombstone instead of `None`?",
              "prompt": "Why does deleting a key from a `LinearProbingHashTable` leave a `_DELETED` tombstone instead of `None`?",
              "code": "",
              "starter_code": "",
              "options": [
                "So later searches keep probing past the deleted slot to reach keys that collided earlier",
                "Because Python lists cannot store None after a tuple",
                "To keep len(ht) equal to capacity",
                "So the deleted key can never be inserted again"
              ],
              "skills": [
                "hashing"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w08-chk-v0-c1",
              "course_id": "dsa",
              "week": 8,
              "w": 8,
              "topic": "dsa_w08_hashing",
              "topicId": "dsa_w08_hashing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build ChainingHashTable (put, get, __contains__)",
              "prompt": "Implement `ChainingHashTable(capacity=8)` with `put(self, key, value)` (updating existing keys without duplicating), `get(self, key, default=None)`, `__contains__(self, key)`, and `__len__(self)`.",
              "task": "Implement `ChainingHashTable(capacity=8)` with `put(self, key, value)` (updating existing keys without duplicating), `get(self, key, default=None)`, `__contains__(self, key)`, and `__len__(self)`.",
              "skills": [
                "hashing",
                "classes_primer"
              ],
              "starter": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass ChainingHashTable:\n    def __init__(self, capacity=8):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def put(self, key, value):\n        pass\n\n    def get(self, key, default=None):\n        pass\n\n    def __contains__(self, key):\n        pass\n",
              "starter_code": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass ChainingHashTable:\n    def __init__(self, capacity=8):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def put(self, key, value):\n        pass\n\n    def get(self, key, default=None):\n        pass\n\n    def __contains__(self, key):\n        pass\n",
              "tests": [
                {
                  "name": "Put, overwrite, get, and membership check",
                  "expr": "(lambda ht: (ht.put('A', 0), ht.put('B', 5), ht.put('A', 7), [len(ht), ht.get('A'), 'A' in ht, 'Z' in ht])[-1])(ChainingHashTable(4))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Put, overwrite, get, and membership check",
                    "expr": "(lambda ht: (ht.put('A', 0), ht.put('B', 5), ht.put('A', 7), [len(ht), ht.get('A'), 'A' in ht, 'Z' in ht])[-1])(ChainingHashTable(4))"
                  }
                ]
              },
              "structureType": "hash_table"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w08-chk-v1-q1",
              "course_id": "dsa",
              "week": 8,
              "w": 8,
              "topic": "dsa_w08_hashing",
              "topicId": "dsa_w08_hashing",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Computing Load Factor",
              "q": "A `ChainingHashTable` has `capacity = 8` buckets and currently stores `6` key-value pairs. What does `load_factor()` return?",
              "prompt": "A `ChainingHashTable` has `capacity = 8` buckets and currently stores `6` key-value pairs. What does `load_factor()` return?",
              "code": "# alpha = size / capacity\n",
              "starter_code": "",
              "options": [
                "0.75",
                "1.33",
                "6",
                "0.25"
              ],
              "skills": [
                "hashing"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w08-chk-v1-q2",
              "course_id": "dsa",
              "week": 8,
              "w": 8,
              "topic": "dsa_w08_hashing",
              "topicId": "dsa_w08_hashing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Degradation Under All Collisions",
              "q": "If a broken hash function sends all `n` distinct keys to bucket `0` of a `ChainingHashTable`, what is the time complexity of `get(key)`?",
              "prompt": "If a broken hash function sends all `n` distinct keys to bucket `0` of a `ChainingHashTable`, what is the time complexity of `get(key)`?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n)",
                "O(1)",
                "O(log n)",
                "O(n^2)"
              ],
              "skills": [
                "hashing",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w08-chk-v1-c1",
              "course_id": "dsa",
              "week": 8,
              "w": 8,
              "topic": "dsa_w08_hashing",
              "topicId": "dsa_w08_hashing",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Implement stable_hash(key, capacity)",
              "prompt": "Implement `stable_hash(key, capacity)` iterating over `str(key)` with `h = (h * 31 + ord(ch)) % capacity`.",
              "task": "Implement `stable_hash(key, capacity)` iterating over `str(key)` with `h = (h * 31 + ord(ch)) % capacity`.",
              "skills": [
                "hashing"
              ],
              "starter": "def stable_hash(key, capacity):\n    pass\n",
              "starter_code": "def stable_hash(key, capacity):\n    pass\n",
              "tests": [
                {
                  "name": "Deterministic bucket indices",
                  "expr": "[stable_hash('A', 11), stable_hash('AB', 11) != stable_hash('BA', 11)]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Deterministic bucket indices",
                    "expr": "[stable_hash('A', 11), stable_hash('AB', 11) != stable_hash('BA', 11)]"
                  }
                ]
              },
              "fn": "stable_hash"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w08-chk-v2-q1",
              "course_id": "dsa",
              "week": 8,
              "w": 8,
              "topic": "dsa_w08_hashing",
              "topicId": "dsa_w08_hashing",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Updating an Existing Key in a Hash Table",
              "q": "When `ht.put('M1', 150)` is called and `'M1'` is already stored with value `120`, what must happen?",
              "prompt": "When `ht.put('M1', 150)` is called and `'M1'` is already stored with value `120`, what must happen?",
              "code": "",
              "starter_code": "",
              "options": [
                "Replace 120 with 150 in place and keep len(ht) unchanged",
                "Append a second ['M1', 150] pair and increment len(ht)",
                "Raise KeyError because keys cannot change values",
                "Delete all other keys in that bucket"
              ],
              "skills": [
                "hashing"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w08-chk-v2-q2",
              "course_id": "dsa",
              "week": 8,
              "w": 8,
              "topic": "dsa_w08_hashing",
              "topicId": "dsa_w08_hashing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Batch Lookups: List vs Hash Table",
              "q": "Performing `m` serial-number lookups against `n` stored parts takes how much work with a plain list vs building and querying a hash table?",
              "prompt": "Performing `m` serial-number lookups against `n` stored parts takes how much work with a plain list vs building and querying a hash table?",
              "code": "",
              "starter_code": "",
              "options": [
                "List: O(m * n) worst-case; Hash table: O(n + m) expected",
                "List: O(n) worst-case; Hash table: O(1) total including build",
                "List: O(n log n); Hash table: O(m * n)",
                "Both take O(m * n)"
              ],
              "skills": [
                "hashing",
                "benchmark"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w08-chk-v2-c1",
              "course_id": "dsa",
              "week": 8,
              "w": 8,
              "topic": "dsa_w08_hashing",
              "topicId": "dsa_w08_hashing",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build ChainingHashTable (put, delete, load_factor)",
              "prompt": "Implement `ChainingHashTable(capacity=8)` with `put(self, key, value)`, `delete(self, key)` (`True`/`False`), `load_factor(self)`, and `__len__(self)`.",
              "task": "Implement `ChainingHashTable(capacity=8)` with `put(self, key, value)`, `delete(self, key)` (`True`/`False`), `load_factor(self)`, and `__len__(self)`.",
              "skills": [
                "hashing",
                "classes_primer"
              ],
              "starter": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass ChainingHashTable:\n    def __init__(self, capacity=8):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def load_factor(self):\n        return self._size / self._capacity\n\n    def put(self, key, value):\n        pass\n\n    def delete(self, key):\n        pass\n",
              "starter_code": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h\n\nclass ChainingHashTable:\n    def __init__(self, capacity=8):\n        self._capacity = max(1, capacity)\n        self._buckets = [[] for _ in range(self._capacity)]\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def load_factor(self):\n        return self._size / self._capacity\n\n    def put(self, key, value):\n        pass\n\n    def delete(self, key):\n        pass\n",
              "tests": [
                {
                  "name": "Put, delete present/missing, and load factor",
                  "expr": "(lambda ht: (ht.put('X', 1), ht.put('Y', 2), [ht.load_factor(), ht.delete('X'), ht.delete('X'), len(ht), ht.load_factor()])[-1])(ChainingHashTable(4))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Put, delete present/missing, and load factor",
                    "expr": "(lambda ht: (ht.put('X', 1), ht.put('Y', 2), [ht.load_factor(), ht.delete('X'), ht.delete('X'), len(ht), ht.load_factor()])[-1])(ChainingHashTable(4))"
                  }
                ]
              },
              "structureType": "hash_table"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    },
    {
      "id": "dsa-w09-predict-heap-indices",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "CORE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 10,
      "activity_type": "predict",
      "activity_family": "quiz",
      "kind": "predict",
      "title": "Warm-Up: Binary Heap Array-Index Formulas",
      "q": "A binary min-heap stores a complete binary tree compactly inside a plain 0-indexed Python list — no pointer objects needed! For any slot index `i`:\n- `parent(i) = (i - 1) // 2` (for `i > 0`)\n- `left(i) = 2 * i + 1`\n- `right(i) = 2 * i + 2`\n\nIn the min-heap array `heap = [10, 18, 25, 30, 22, 40]`, what are the `(parent_value, left_child_value, right_child_value)` of index `i = 1` (value `18`)?",
      "prompt": "A binary min-heap stores a complete binary tree compactly inside a plain 0-indexed Python list — no pointer objects needed! For any slot index `i`:\n- `parent(i) = (i - 1) // 2` (for `i > 0`)\n- `left(i) = 2 * i + 1`\n- `right(i) = 2 * i + 2`\n\nIn the min-heap array `heap = [10, 18, 25, 30, 22, 40]`, what are the `(parent_value, left_child_value, right_child_value)` of index `i = 1` (value `18`)?",
      "code": "heap = [10, 18, 25, 30, 22, 40]\ni = 1\np = (i - 1) // 2\nl = 2 * i + 1\nr = 2 * i + 2\nprint(heap[p], heap[l], heap[r])\n",
      "starter_code": "",
      "options": [
        "10 30 22",
        "10 25 30",
        "18 30 22",
        "10 22 40"
      ],
      "skills": [
        "heap_pq"
      ],
      "prerequisites": [
        "dsa_w02_arrays",
        "dsa_w07_sort"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "Plug `i = 1` into the three formulas: `p = (1 - 1) // 2 = 0`, `l = 2*1 + 1 = 3`, `r = 2*1 + 2 = 4`.",
        "Read `heap[0]`, `heap[3]`, and `heap[4]`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w09-build-minheap",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: Array-Backed MinHeap (push, pop, peek)",
      "prompt": "Implement a binary **MinHeap** backed by `self._data = []` where every parent satisfies `self._data[parent] <= self._data[child]`:\n- `push(self, item)`: append `item` at the end and restore the heap invariant via `_sift_up` in **O(log n)**\n- `peek(self)`: return `self._data[0]` in **O(1)**, or raise `IndexError('peek from empty MinHeap')` when empty\n- `pop(self)`: raise `IndexError('pop from empty MinHeap')` when empty; swap `self._data[0]` with the last item, pop the minimum, and restore the invariant via `_sift_down` in **O(log n)**\n- `__len__(self)`: return `len(self._data)`\n\nClick **Watch My Object** to see your heap tree and array stay valid after every push and pop!",
      "task": "Implement a binary **MinHeap** backed by `self._data = []` where every parent satisfies `self._data[parent] <= self._data[child]`:\n- `push(self, item)`: append `item` at the end and restore the heap invariant via `_sift_up` in **O(log n)**\n- `peek(self)`: return `self._data[0]` in **O(1)**, or raise `IndexError('peek from empty MinHeap')` when empty\n- `pop(self)`: raise `IndexError('pop from empty MinHeap')` when empty; swap `self._data[0]` with the last item, pop the minimum, and restore the invariant via `_sift_down` in **O(log n)**\n- `__len__(self)`: return `len(self._data)`\n\nClick **Watch My Object** to see your heap tree and array stay valid after every push and pop!",
      "skills": [
        "heap_pq",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w09-predict-heap-indices"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp2:contracts"
      ],
      "starter": "class MinHeap:\n    def __init__(self):\n        self._data = []\n\n    def __len__(self):\n        return len(self._data)\n\n    def peek(self):\n        pass\n\n    def push(self, item):\n        pass\n\n    def pop(self):\n        pass\n\n    def _sift_up(self, idx):\n        pass\n\n    def _sift_down(self, idx):\n        pass\n",
      "starter_code": "class MinHeap:\n    def __init__(self):\n        self._data = []\n\n    def __len__(self):\n        return len(self._data)\n\n    def peek(self):\n        pass\n\n    def push(self, item):\n        pass\n\n    def pop(self):\n        pass\n\n    def _sift_up(self, idx):\n        pass\n\n    def _sift_down(self, idx):\n        pass\n",
      "tests": [
        {
          "name": "Push & pop extracts elements in ascending order",
          "expr": "(lambda h: ([h.push(x) for x in [30, 10, 40, 5, 20]], [h.peek(), len(h), h.pop(), h.pop(), h.pop(), h.pop(), h.pop(), len(h)])[-1])(MinHeap())"
        }
      ],
      "hints": [
        "In `_sift_up(idx)`, while `idx > 0`: compute `parent = (idx - 1) // 2`; if `self._data[idx] < self._data[parent]`, swap and set `idx = parent`, else break.",
        "In `_sift_down(idx)`, compare `idx`, `left = 2 * idx + 1`, and `right = 2 * idx + 2` (checking `< len(self._data)`), swap with the smallest child if smaller than `self._data[idx]`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Push & pop extracts elements in ascending order",
            "expr": "(lambda h: ([h.push(x) for x in [30, 10, 40, 5, 20]], [h.peek(), len(h), h.pop(), h.pop(), h.pop(), h.pop(), h.pop(), len(h)])[-1])(MinHeap())"
          }
        ]
      },
      "structureType": "heap",
      "classContract": {
        "className": "MinHeap",
        "methods": [
          {
            "sig": "push(self, item)",
            "summary": "Append item and _sift_up in O(log n)."
          },
          {
            "sig": "pop(self)",
            "summary": "Remove & return minimum item via _sift_down in O(log n); raise IndexError if empty."
          },
          {
            "sig": "peek(self) / __len__(self)",
            "summary": "Return minimum in O(1) (IndexError if empty) and heap size."
          }
        ],
        "invariants": [
          "For every i > 0, self._data[(i - 1) // 2] <= self._data[i].",
          "self._data[0] is always the global minimum when non-empty."
        ]
      },
      "watchDriver": "h = MinHeap()\nfor v in [30, 20, 15, 5, 25]:\n    h.push(v)\ntop = h.pop()\n",
      "watchVar": "h"
    },
    {
      "id": "dsa-w09-trace-heap",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: Tracing Sift-Up & Sift-Down in MinHeap",
      "q": "Step through Trace It as `MinHeap` pushes `30, 20, 15, 5` and then calls `pop()` once (moving the last element to index `0` and sifting it down). What is the final backing array `h._data` after `pop()` finishes?",
      "prompt": "Step through Trace It as `MinHeap` pushes `30, 20, 15, 5` and then calls `pop()` once (moving the last element to index `0` and sifting it down). What is the final backing array `h._data` after `pop()` finishes?",
      "code": "class MinHeap:\n    def __init__(self):\n        self._data = []\n\n    def push(self, item):\n        self._data.append(item)\n        i = len(self._data) - 1\n        while i > 0:\n            p = (i - 1) // 2\n            if self._data[i] < self._data[p]:\n                self._data[i], self._data[p] = self._data[p], self._data[i]\n                i = p\n            else:\n                break\n\n    def pop(self):\n        top = self._data[0]\n        last = self._data.pop()\n        if self._data:\n            self._data[0] = last\n            i, n = 0, len(self._data)\n            while True:\n                l, r, s = 2 * i + 1, 2 * i + 2, i\n                if l < n and self._data[l] < self._data[s]:\n                    s = l\n                if r < n and self._data[r] < self._data[s]:\n                    s = r\n                if s == i:\n                    break\n                self._data[i], self._data[s] = self._data[s], self._data[i]\n                i = s\n        return top\n",
      "starter_code": "",
      "options": [
        "[15, 30, 20]",
        "[15, 20, 30]",
        "[20, 15, 30]",
        "[5, 15, 20]"
      ],
      "skills": [
        "heap_pq"
      ],
      "prerequisites": [
        "dsa-w09-build-minheap"
      ],
      "review_prerequisites": [],
      "hints": [
        "Trace the pushes: `30 -> [30]`, `20 -> [20, 30]`, `15 -> [15, 30, 20]`, `5 -> [5, 15, 20, 30]`.",
        "When `pop()` removes `5`, `30` moves to index `0` (`[30, 15, 20]`) and swaps with its smaller child `15` at index `1` -> `[15, 30, 20]`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "heap",
      "driver": "h = MinHeap()\nh.push(30)\nh.push(20)\nh.push(15)\nh.push(5)\ntop = h.pop()\n",
      "watchDriver": "h = MinHeap()\nh.push(30)\nh.push(20)\nh.push(15)\nh.push(5)\ntop = h.pop()\n",
      "watchVar": "h",
      "maxSteps": 30
    },
    {
      "id": "dsa-w09-measure-list-vs-heap",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: Unsorted List Scan vs Min-Heap Priority Extraction",
      "prompt": "The starter `extract_all_priorities(jobs)` pushes `n` priority numbers into an unsorted list and repeatedly calls `min()` + `remove()` — scanning the list on every extraction for **O(n^2)** total work!\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve across `n = 20..320`.\n2. Rewrite `extract_all_priorities(jobs)` using Python's `heapq` (`heappush` + `heappop` -> **O(n log n)** total) so `n = 320` stays under the estimated operation budget.\n3. Classify your fast implementation's Big-O growth class.",
      "task": "The starter `extract_all_priorities(jobs)` pushes `n` priority numbers into an unsorted list and repeatedly calls `min()` + `remove()` — scanning the list on every extraction for **O(n^2)** total work!\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve across `n = 20..320`.\n2. Rewrite `extract_all_priorities(jobs)` using Python's `heapq` (`heappush` + `heappop` -> **O(n log n)** total) so `n = 320` stays under the estimated operation budget.\n3. Classify your fast implementation's Big-O growth class.",
      "skills": [
        "heap_pq",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w09-build-minheap"
      ],
      "review_prerequisites": [],
      "starter": "def extract_all_priorities(jobs):\n    # Slow O(n^2) baseline: scans unsorted list with min() + remove() each time!\n    pending = list(jobs)\n    out = []\n    while pending:\n        best = min(pending)\n        pending.remove(best)\n        out.append(best)\n    return out\n",
      "starter_code": "def extract_all_priorities(jobs):\n    # Slow O(n^2) baseline: scans unsorted list with min() + remove() each time!\n    pending = list(jobs)\n    out = []\n    while pending:\n        best = min(pending)\n        pending.remove(best)\n        out.append(best)\n    return out\n",
      "readOnlyCode": false,
      "sizes": [
        20,
        40,
        80,
        160,
        320
      ],
      "driverTemplate": "jobs = list(range(n, 0, -1))\ndrained = extract_all_priorities(jobs)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Extracts priorities in ascending min-first order",
          "expr": "extract_all_priorities([5, 1, 4, 2, 1])"
        }
      ],
      "hints": [
        "Import `heapq`, push every item with `heapq.heappush(h, x)`, then drain with `while h: out.append(heapq.heappop(h))`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Extracts priorities in ascending min-first order",
            "expr": "extract_all_priorities([5, 1, 4, 2, 1])"
          }
        ]
      },
      "opBudget": {
        "n": 320,
        "maxOps": 25000,
        "label": "O(n log n) heapq extract-min budget at n=320"
      },
      "compareSeries": {
        "label": "Unsorted list min()+remove() O(n^2)",
        "code": "def extract_all_priorities(jobs):\n    pending = list(jobs)\n    out = []\n    while pending:\n        best = min(pending)\n        pending.remove(best)\n        out.append(best)\n    return out\n",
        "driverTemplate": "jobs = list(range(n, 0, -1))\ndrained = extract_all_priorities(jobs)\n"
      }
    },
    {
      "id": "dsa-w09-prac-welding-scheduler",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: WeldingTaskScheduler with FIFO Tie-Breaking",
      "prompt": "A robotic welding cell dispatches jobs by urgency (`priority = 1` is more urgent than `priority = 5`). When two jobs share the same priority, the one that arrived earlier MUST run first!\n\nImplement `WeldingTaskScheduler` backed by `heapq` storing `(priority, seq, job_id)` tuples (Python compares tuples element by element from left to right!):\n- `__init__(self)`: initialize `self._heap = []` and `self._seq = 0`\n- `add_job(self, priority, job_id)`: push `(priority, self._seq, job_id)` onto `self._heap` via `heapq.heappush` and increment `self._seq`\n- `next_job(self)`: pop and return the most urgent `job_id`, or return `None` if empty\n- `peek_job(self)`: return the next `job_id` without removing it, or `None` if empty\n- `__len__(self)`: return `len(self._heap)`",
      "task": "A robotic welding cell dispatches jobs by urgency (`priority = 1` is more urgent than `priority = 5`). When two jobs share the same priority, the one that arrived earlier MUST run first!\n\nImplement `WeldingTaskScheduler` backed by `heapq` storing `(priority, seq, job_id)` tuples (Python compares tuples element by element from left to right!):\n- `__init__(self)`: initialize `self._heap = []` and `self._seq = 0`\n- `add_job(self, priority, job_id)`: push `(priority, self._seq, job_id)` onto `self._heap` via `heapq.heappush` and increment `self._seq`\n- `next_job(self)`: pop and return the most urgent `job_id`, or return `None` if empty\n- `peek_job(self)`: return the next `job_id` without removing it, or `None` if empty\n- `__len__(self)`: return `len(self._heap)`",
      "skills": [
        "heap_pq",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w09-build-minheap"
      ],
      "review_prerequisites": [],
      "starter": "import heapq\n\nclass WeldingTaskScheduler:\n    def __init__(self):\n        self._heap = []\n        self._seq = 0\n\n    def __len__(self):\n        return len(self._heap)\n\n    def add_job(self, priority, job_id):\n        pass\n\n    def peek_job(self):\n        pass\n\n    def next_job(self):\n        pass\n",
      "starter_code": "import heapq\n\nclass WeldingTaskScheduler:\n    def __init__(self):\n        self._heap = []\n        self._seq = 0\n\n    def __len__(self):\n        return len(self._heap)\n\n    def add_job(self, priority, job_id):\n        pass\n\n    def peek_job(self):\n        pass\n\n    def next_job(self):\n        pass\n",
      "tests": [
        {
          "name": "Lower priority runs first; equal priorities follow FIFO arrival order",
          "expr": "(lambda s: (s.add_job(2, 'Z_LATE_ALPHA'), s.add_job(2, 'A_EARLY_ALPHA'), s.add_job(1, 'URGENT'), [s.peek_job(), s.next_job(), s.next_job(), s.next_job(), s.next_job(), len(s)])[-1])(WeldingTaskScheduler())"
        }
      ],
      "hints": [
        "Notice `'Z_LATE_ALPHA'` arrived before `'A_EARLY_ALPHA'` at priority `2` — putting `self._seq` as the middle tuple item ensures FIFO tie-breaking instead of alphabetical sorting!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Lower priority runs first; equal priorities follow FIFO arrival order",
            "expr": "(lambda s: (s.add_job(2, 'Z_LATE_ALPHA'), s.add_job(2, 'A_EARLY_ALPHA'), s.add_job(1, 'URGENT'), [s.peek_job(), s.next_job(), s.next_job(), s.next_job(), s.next_job(), len(s)])[-1])(WeldingTaskScheduler())"
          }
        ]
      },
      "structureType": "heap",
      "classContract": {
        "className": "WeldingTaskScheduler",
        "methods": [
          {
            "sig": "add_job(self, priority, job_id)",
            "summary": "Push (priority, seq, job_id) into heapq in O(log n)."
          },
          {
            "sig": "next_job(self)",
            "summary": "Pop & return next job_id in O(log n), or None if empty."
          },
          {
            "sig": "peek_job(self) / __len__(self)",
            "summary": "Inspect next job_id in O(1) (or None) and pending count."
          }
        ],
        "invariants": [
          "Strictly increasing self._seq breaks equal-priority ties in FIFO arrival order."
        ]
      },
      "watchDriver": "s = WeldingTaskScheduler()\ns.add_job(3, 'W1')\ns.add_job(1, 'W2')\ns.add_job(1, 'W3')\ns.next_job()\n",
      "watchVar": "s"
    },
    {
      "id": "dsa-w09-prac-trace-siftdown",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Broken MinHeap _sift_down()",
      "prompt": "Click **Trace My Code** to watch this buggy `MinHeap.pop()` trigger a red heap-invariant violation! Its `_sift_down()` only checks the left child and ignores a smaller right child.\n\nFix `_sift_down()` so it picks the smaller of BOTH valid children (`left` and `right`) before swapping.",
      "task": "Click **Trace My Code** to watch this buggy `MinHeap.pop()` trigger a red heap-invariant violation! Its `_sift_down()` only checks the left child and ignores a smaller right child.\n\nFix `_sift_down()` so it picks the smaller of BOTH valid children (`left` and `right`) before swapping.",
      "structureType": "heap",
      "starter": "class MinHeap:\n    def __init__(self):\n        self._data = []\n\n    def push(self, item):\n        self._data.append(item)\n        i = len(self._data) - 1\n        while i > 0:\n            p = (i - 1) // 2\n            if self._data[i] < self._data[p]:\n                self._data[i], self._data[p] = self._data[p], self._data[i]\n                i = p\n            else:\n                break\n\n    def _sift_down(self, i):\n        n = len(self._data)\n        while True:\n            left = 2 * i + 1\n            smallest = i\n            if left < n and self._data[left] < self._data[smallest]:\n                smallest = left\n            # BUG: forgets to compare right child (2 * i + 2)!\n            if smallest == i:\n                break\n            self._data[i], self._data[smallest] = self._data[smallest], self._data[i]\n            i = smallest\n\n    def pop(self):\n        if not self._data:\n            raise IndexError('empty')\n        top = self._data[0]\n        last = self._data.pop()\n        if self._data:\n            self._data[0] = last\n            self._sift_down(0)\n        return top\n",
      "starter_code": "class MinHeap:\n    def __init__(self):\n        self._data = []\n\n    def push(self, item):\n        self._data.append(item)\n        i = len(self._data) - 1\n        while i > 0:\n            p = (i - 1) // 2\n            if self._data[i] < self._data[p]:\n                self._data[i], self._data[p] = self._data[p], self._data[i]\n                i = p\n            else:\n                break\n\n    def _sift_down(self, i):\n        n = len(self._data)\n        while True:\n            left = 2 * i + 1\n            smallest = i\n            if left < n and self._data[left] < self._data[smallest]:\n                smallest = left\n            # BUG: forgets to compare right child (2 * i + 2)!\n            if smallest == i:\n                break\n            self._data[i], self._data[smallest] = self._data[smallest], self._data[i]\n            i = smallest\n\n    def pop(self):\n        if not self._data:\n            raise IndexError('empty')\n        top = self._data[0]\n        last = self._data.pop()\n        if self._data:\n            self._data[0] = last\n            self._sift_down(0)\n        return top\n",
      "driver": "h = MinHeap()\nfor v in [10, 40, 20, 50]:\n    h.push(v)\nfirst = h.pop()\n",
      "watchDriver": "h = MinHeap()\nfor v in [10, 40, 20, 50]:\n    h.push(v)\nfirst = h.pop()\n",
      "watchVar": "h",
      "maxSteps": 30,
      "skills": [
        "heap_pq"
      ],
      "prerequisites": [
        "dsa-w09-build-minheap"
      ],
      "review_prerequisites": [],
      "tests": [
        {
          "name": "Popping picks smaller right child cleanly",
          "expr": "(lambda h: ([h.push(v) for v in [10, 40, 20, 50]], [h.pop(), h.pop(), h.pop(), h.pop()])[-1])(MinHeap())"
        }
      ],
      "hints": [
        "Compute `right = 2 * i + 2` and add `if right < n and self._data[right] < self._data[smallest]: smallest = right`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Popping picks smaller right child cleanly",
            "expr": "(lambda h: ([h.push(v) for v in [10, 40, 20, 50]], [h.pop(), h.pop(), h.pop(), h.pop()])[-1])(MinHeap())"
          }
        ]
      }
    },
    {
      "id": "dsa-w09-prac-concept-heap-ops",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "What a Binary Heap Guarantees (and Does Not Guarantee)",
      "q": "Which statement accurately describes a binary `MinHeap` holding `n` items?",
      "prompt": "Which statement accurately describes a binary `MinHeap` holding `n` items?",
      "code": "",
      "starter_code": "",
      "options": [
        "peek() is O(1) and push()/pop() are O(log n), but the backing array is NOT fully sorted and searching for an arbitrary value is O(n)",
        "The backing array is always sorted in ascending order, so arbitrary search is O(log n)",
        "push() is O(1) worst-case and pop() is O(n) worst-case",
        "The maximum element is always guaranteed to sit at index n - 1"
      ],
      "skills": [
        "heap_pq",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w09-build-minheap"
      ],
      "review_prerequisites": [],
      "hints": [
        "A min-heap enforces only the parent <= child rule — siblings have no required left-vs-right ordering!"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w09-chal-beat-topk",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: Priority Dispatch Stream vs Repeated Sort",
      "prompt": "A welding controller receives `n` incoming jobs in bursts and re-sorts its pending list after EVERY arrival in the starter `dispatch_priority_stream(priorities)` — exploding faster than `O(n^2)`!\n\n1. Click **Run & Measure** to inspect the slow estimated operation cost (PyQuest cost model) baseline.\n2. Replace repeated sorting with a `heapq` min-heap (`heappush` on arrival, `heappop` when dispatching) so `n = 200` stays well under the estimated operation budget (**O(n log n)** total).\n3. Classify your fast implementation's Big-O growth class.",
      "task": "A welding controller receives `n` incoming jobs in bursts and re-sorts its pending list after EVERY arrival in the starter `dispatch_priority_stream(priorities)` — exploding faster than `O(n^2)`!\n\n1. Click **Run & Measure** to inspect the slow estimated operation cost (PyQuest cost model) baseline.\n2. Replace repeated sorting with a `heapq` min-heap (`heappush` on arrival, `heappop` when dispatching) so `n = 200` stays well under the estimated operation budget (**O(n log n)** total).\n3. Classify your fast implementation's Big-O growth class.",
      "skills": [
        "heap_pq",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w09-measure-list-vs-heap"
      ],
      "review_prerequisites": [],
      "starter": "def dispatch_priority_stream(priorities):\n    # Slow baseline: re-sorts the whole list after every single arrival!\n    pending = []\n    dispatched = []\n    for p in priorities:\n        pending.append(p)\n        pending.sort()\n    while pending:\n        dispatched.append(pending.pop(0))\n    return dispatched\n",
      "starter_code": "def dispatch_priority_stream(priorities):\n    # Slow baseline: re-sorts the whole list after every single arrival!\n    pending = []\n    dispatched = []\n    for p in priorities:\n        pending.append(p)\n        pending.sort()\n    while pending:\n        dispatched.append(pending.pop(0))\n    return dispatched\n",
      "readOnlyCode": false,
      "sizes": [
        25,
        50,
        100,
        150,
        200
      ],
      "driverTemplate": "jobs = [(i * 37) % n for i in range(n)]\nout = dispatch_priority_stream(jobs)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Dispatches stream in ascending priority order",
          "expr": "dispatch_priority_stream([4, 1, 3, 2, 1])"
        }
      ],
      "hints": [
        "Use `import heapq`, `heapq.heappush(pending, p)` on each arrival, and `heapq.heappop(pending)` to dispatch."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Dispatches stream in ascending priority order",
            "expr": "dispatch_priority_stream([4, 1, 3, 2, 1])"
          }
        ]
      },
      "opBudget": {
        "n": 200,
        "maxOps": 18000,
        "label": "O(n log n) heapq priority stream budget at n=200"
      },
      "compareSeries": {
        "label": "Re-sort every arrival O(n^2 log n)",
        "code": "def dispatch_priority_stream(priorities):\n    pending = []\n    dispatched = []\n    for p in priorities:\n        pending.append(p)\n        pending.sort()\n    while pending:\n        dispatched.append(pending.pop(0))\n    return dispatched\n",
        "driverTemplate": "jobs = [(i * 37) % n for i in range(n)]\nout = dispatch_priority_stream(jobs)\n"
      }
    },
    {
      "id": "dsa-w09-chal-build-heap",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 20,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Bottom-Up O(n) heapify_list(items)",
      "prompt": "Pushing `n` items one by one takes `O(n log n)`, but building a heap bottom-up from an existing list runs in **O(n)** because half the elements are already leaves!\n\nImplement `heapify_list(items)` (without calling `heapq.heapify`) so that it:\n- Copies `arr = items[:]` (never mutating caller input)\n- Calls a `_sift_down` helper from the last non-leaf index `(len(arr) // 2) - 1` down to `0`\n- Returns `arr` satisfying `arr[(i - 1) // 2] <= arr[i]` for every `i > 0`.",
      "task": "Pushing `n` items one by one takes `O(n log n)`, but building a heap bottom-up from an existing list runs in **O(n)** because half the elements are already leaves!\n\nImplement `heapify_list(items)` (without calling `heapq.heapify`) so that it:\n- Copies `arr = items[:]` (never mutating caller input)\n- Calls a `_sift_down` helper from the last non-leaf index `(len(arr) // 2) - 1` down to `0`\n- Returns `arr` satisfying `arr[(i - 1) // 2] <= arr[i]` for every `i > 0`.",
      "skills": [
        "heap_pq"
      ],
      "prerequisites": [
        "dsa-w09-build-minheap"
      ],
      "review_prerequisites": [],
      "starter": "def heapify_list(items):\n    # Build a valid min-heap copy bottom-up in O(n) without heapq.\n    arr = items[:]\n    # TODO: sift down from (len(arr) // 2) - 1 down to 0\n    return arr\n",
      "starter_code": "def heapify_list(items):\n    # Build a valid min-heap copy bottom-up in O(n) without heapq.\n    arr = items[:]\n    # TODO: sift down from (len(arr) // 2) - 1 down to 0\n    return arr\n",
      "tests": [
        {
          "name": "Produces valid min-heap property and keeps minimum at index 0",
          "expr": "(lambda h: [h[0], all(h[(i - 1) // 2] <= h[i] for i in range(1, len(h))), sorted(h)])(heapify_list([40, 15, 30, 10, 50, 20, 5]))"
        }
      ],
      "hints": [
        "Loop `for start in range((len(arr) // 2) - 1, -1, -1):` and sift `start` down until both children are >= parent."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Produces valid min-heap property and keeps minimum at index 0",
            "expr": "(lambda h: [h[0], all(h[(i - 1) // 2] <= h[i] for i in range(1, len(h))), sorted(h)])(heapify_list([40, 15, 30, 10, 50, 20, 5]))"
          }
        ]
      },
      "fn": "heapify_list"
    },
    {
      "id": "dsa-w09-chk",
      "course_id": "dsa",
      "week": 9,
      "w": 9,
      "topic": "dsa_w09_heaps",
      "topicId": "dsa_w09_heaps",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 9 Checkpoint · Binary Heaps & Priority Queues",
      "prompt": "Complete Week 9 Checkpoint. Each variant pairs array-index math and heap complexity checks with a hidden-test heap implementation from Week 9 CORE.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "heap_pq",
        "benchmark"
      ],
      "prerequisites": [
        "dsa_w02_arrays",
        "dsa_w07_sort"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w09-chk-v0-q1",
              "course_id": "dsa",
              "week": 9,
              "w": 9,
              "topic": "dsa_w09_heaps",
              "topicId": "dsa_w09_heaps",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "MinHeap push() & pop() Complexity",
              "q": "What is the worst-case time complexity of `MinHeap.push(item)` and `MinHeap.pop()` on a binary heap holding `n` elements?",
              "prompt": "What is the worst-case time complexity of `MinHeap.push(item)` and `MinHeap.pop()` on a binary heap holding `n` elements?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(log n)",
                "O(1)",
                "O(n)",
                "O(n log n)"
              ],
              "skills": [
                "heap_pq",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w09-chk-v0-q2",
              "course_id": "dsa",
              "week": 9,
              "w": 9,
              "topic": "dsa_w09_heaps",
              "topicId": "dsa_w09_heaps",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "0-Indexed Heap Children Indices",
              "q": "In a 0-indexed binary heap array, what are the `(left, right)` child indices of index `i = 2`?",
              "prompt": "In a 0-indexed binary heap array, what are the `(left, right)` child indices of index `i = 2`?",
              "code": "# left = 2*i + 1, right = 2*i + 2\n",
              "starter_code": "",
              "options": [
                "(5, 6)",
                "(4, 5)",
                "(3, 4)",
                "(6, 7)"
              ],
              "skills": [
                "heap_pq"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w09-chk-v0-c1",
              "course_id": "dsa",
              "week": 9,
              "w": 9,
              "topic": "dsa_w09_heaps",
              "topicId": "dsa_w09_heaps",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build MinHeap (push, peek, __len__)",
              "prompt": "Implement `MinHeap` with `push(self, item)` (maintaining the min-heap invariant via sift-up), `peek(self)` (raising `IndexError` when empty), and `__len__(self)`.",
              "task": "Implement `MinHeap` with `push(self, item)` (maintaining the min-heap invariant via sift-up), `peek(self)` (raising `IndexError` when empty), and `__len__(self)`.",
              "skills": [
                "heap_pq",
                "classes_primer"
              ],
              "starter": "class MinHeap:\n    def __init__(self):\n        self._data = []\n\n    def __len__(self):\n        return len(self._data)\n\n    def push(self, item):\n        pass\n\n    def peek(self):\n        pass\n",
              "starter_code": "class MinHeap:\n    def __init__(self):\n        self._data = []\n\n    def __len__(self):\n        return len(self._data)\n\n    def push(self, item):\n        pass\n\n    def peek(self):\n        pass\n",
              "tests": [
                {
                  "name": "Maintains minimum at root and heap invariant",
                  "expr": "(lambda h: ([h.push(x) for x in [25, 12, 40, 7, 19]], [h.peek(), len(h), all(h._data[(i - 1) // 2] <= h._data[i] for i in range(1, len(h._data)))])[-1])(MinHeap())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Maintains minimum at root and heap invariant",
                    "expr": "(lambda h: ([h.push(x) for x in [25, 12, 40, 7, 19]], [h.peek(), len(h), all(h._data[(i - 1) // 2] <= h._data[i] for i in range(1, len(h._data)))])[-1])(MinHeap())"
                  }
                ]
              },
              "structureType": "heap"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w09-chk-v1-q1",
              "course_id": "dsa",
              "week": 9,
              "w": 9,
              "topic": "dsa_w09_heaps",
              "topicId": "dsa_w09_heaps",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "MinHeap peek() Complexity",
              "q": "What is the time complexity of reading the smallest item with `MinHeap.peek()`?",
              "prompt": "What is the time complexity of reading the smallest item with `MinHeap.peek()`?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(1)",
                "O(log n)",
                "O(n)",
                "O(n log n)"
              ],
              "skills": [
                "heap_pq",
                "big_o"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w09-chk-v1-q2",
              "course_id": "dsa",
              "week": 9,
              "w": 9,
              "topic": "dsa_w09_heaps",
              "topicId": "dsa_w09_heaps",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "0-Indexed Heap Parent Formula",
              "q": "In a 0-indexed binary heap array, what is the parent index of index `i = 6`?",
              "prompt": "In a 0-indexed binary heap array, what is the parent index of index `i = 6`?",
              "code": "# parent = (i - 1) // 2\n",
              "starter_code": "",
              "options": [
                "2",
                "3",
                "1",
                "5"
              ],
              "skills": [
                "heap_pq"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w09-chk-v1-c1",
              "course_id": "dsa",
              "week": 9,
              "w": 9,
              "topic": "dsa_w09_heaps",
              "topicId": "dsa_w09_heaps",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build MinHeap (push & pop)",
              "prompt": "Implement `MinHeap` with `push(self, item)`, `pop(self)` (raising `IndexError` when empty), and `__len__(self)`.",
              "task": "Implement `MinHeap` with `push(self, item)`, `pop(self)` (raising `IndexError` when empty), and `__len__(self)`.",
              "skills": [
                "heap_pq",
                "classes_primer"
              ],
              "starter": "class MinHeap:\n    def __init__(self):\n        self._data = []\n\n    def __len__(self):\n        return len(self._data)\n\n    def push(self, item):\n        pass\n\n    def pop(self):\n        pass\n",
              "starter_code": "class MinHeap:\n    def __init__(self):\n        self._data = []\n\n    def __len__(self):\n        return len(self._data)\n\n    def push(self, item):\n        pass\n\n    def pop(self):\n        pass\n",
              "tests": [
                {
                  "name": "Pops elements in ascending order",
                  "expr": "(lambda h: ([h.push(x) for x in [9, 2, 7, 1, 5]], [h.pop(), h.pop(), h.pop(), len(h)])[-1])(MinHeap())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Pops elements in ascending order",
                    "expr": "(lambda h: ([h.push(x) for x in [9, 2, 7, 1, 5]], [h.pop(), h.pop(), h.pop(), len(h)])[-1])(MinHeap())"
                  }
                ]
              },
              "structureType": "heap"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w09-chk-v2-q1",
              "course_id": "dsa",
              "week": 9,
              "w": 9,
              "topic": "dsa_w09_heaps",
              "topicId": "dsa_w09_heaps",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Draining All n Jobs: Unsorted List vs Min-Heap",
              "q": "What is the total time complexity of pushing `n` priorities and popping all `n` in priority order using a binary `MinHeap` (`heapq`), compared to repeated `min()` + `remove()` on an unsorted list?",
              "prompt": "What is the total time complexity of pushing `n` priorities and popping all `n` in priority order using a binary `MinHeap` (`heapq`), compared to repeated `min()` + `remove()` on an unsorted list?",
              "code": "",
              "starter_code": "",
              "options": [
                "MinHeap: O(n log n); Unsorted list scan: O(n^2)",
                "MinHeap: O(n); Unsorted list scan: O(n log n)",
                "MinHeap: O(log n) total; Unsorted list scan: O(n) total",
                "Both take O(n^2)"
              ],
              "skills": [
                "heap_pq",
                "benchmark"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w09-chk-v2-q2",
              "course_id": "dsa",
              "week": 9,
              "w": 9,
              "topic": "dsa_w09_heaps",
              "topicId": "dsa_w09_heaps",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Min-Heap Invariant Rule",
              "q": "Which rule defines a valid binary min-heap?",
              "prompt": "Which rule defines a valid binary min-heap?",
              "code": "",
              "starter_code": "",
              "options": [
                "Every parent is <= both of its children (so the global minimum is at index 0)",
                "Every left child is strictly smaller than its right sibling",
                "All elements are stored in strictly ascending array index order",
                "Every leaf node must be smaller than the root"
              ],
              "skills": [
                "heap_pq"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w09-chk-v2-c1",
              "course_id": "dsa",
              "week": 9,
              "w": 9,
              "topic": "dsa_w09_heaps",
              "topicId": "dsa_w09_heaps",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Drain Priorities with heapq",
              "prompt": "Implement `drain_in_priority_order(values)` using `heapq.heappush` and `heapq.heappop` to return all elements in ascending priority order without mutating `values`.",
              "task": "Implement `drain_in_priority_order(values)` using `heapq.heappush` and `heapq.heappop` to return all elements in ascending priority order without mutating `values`.",
              "skills": [
                "heap_pq"
              ],
              "starter": "import heapq\n\ndef drain_in_priority_order(values):\n    pass\n",
              "starter_code": "import heapq\n\ndef drain_in_priority_order(values):\n    pass\n",
              "tests": [
                {
                  "name": "Drains ascending without mutating input",
                  "expr": "(lambda xs: [drain_in_priority_order(xs), xs])([8, 2, 6, 2, 1])"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Drains ascending without mutating input",
                    "expr": "(lambda xs: [drain_in_priority_order(xs), xs])([8, 2, 6, 2, 1])"
                  }
                ]
              },
              "fn": "drain_in_priority_order"
            }
          ]
        }
      ],
      "grader": {
        "rpc": "submit_checkpoint_attempt",
        "mode": "checkpoint",
        "harness": false,
        "variant_count": 3
      }
    }
  ],
  "coach": {
    "topics": {
      "recursion": {
        "title": "Recursion, Call Stack Frames & First-Look Memoization",
        "week": "Week 5",
        "concept": "Every recursive call pushes a frame onto Python's LIFO call stack until a base case returns without recursing. Caching repeated subproblem results in a `dict` (`memo=None`) gives a first look at turning exponential (~2^n) recursion into O(n) expected work.",
        "example": "def total_mass(part):\n    total = part['mass_g']\n    for sub in part['parts']:\n        total += total_mass(sub)\n    return total",
        "mistake": "Missing a reachable base case (causing `RecursionError`) or writing `def f(n, memo={}):` with a shared mutable default dict instead of `memo=None`.",
        "strategy": "Write the base case first, verify every recursive call shrinks the input toward it, and always initialize `if memo is None: memo = {}`."
      },
      "binary_search": {
        "title": "Binary Search & Range Windows (O(log n))",
        "week": "Week 6",
        "concept": "On sorted arrays, binary search halves the active window `[lo, hi]` every step (`O(log n)` worst-case). Combining `bisect_left` and `bisect_right` answers inclusive range queries in `O(log n + k)` time.",
        "example": "def binary_search(sorted_items, target):\n    lo, hi = 0, len(sorted_items) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if sorted_items[mid] == target:\n            return mid\n        elif sorted_items[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1",
        "mistake": "Running binary search on unsorted data, or setting `lo = mid` / `hi = mid` in an inclusive loop (infinite loop when `hi == lo + 1`).",
        "strategy": "Check sortedness first, strictly exclude `mid` (`lo = mid + 1`, `hi = mid - 1`), and compare sort-once (`O(n log n + q log n)`) against linear scans (`O(q * n)`)."
      },
      "sorting": {
        "title": "Insertion Sort (O(n^2)) vs Stable Merge Sort (O(n log n))",
        "week": "Week 7",
        "concept": "Insertion sort shifts items into a growing sorted prefix (`O(n)` best-case on nearly sorted data, `O(n^2)` worst-case reversed, `O(1)` extra space). Merge sort divides and merges halves in `O(n log n)` worst-case with `O(n)` auxiliary buffer space, staying stable when using `<=`.",
        "example": "def merge(left, right):\n    out, i, j = [], 0, 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            out.append(left[i]); i += 1\n        else:\n            out.append(right[j]); j += 1\n    return out + left[i:] + right[j:]",
        "mistake": "Mutating the caller's list unintentionally, or comparing `<` instead of `<=` in `merge()` (breaking stability on equal keys).",
        "strategy": "Copy `items[:]` in `insertion_sort`, use `<=` in `merge`, and check how input order (reversed vs nearly sorted) shifts operation counts."
      },
      "hashing": {
        "title": "Hash Tables: Chaining, Linear Probing & Tombstones",
        "week": "Week 8",
        "concept": "A hash table maps keys into `m` buckets via a deterministic hash function (`ord(ch)` rolling hash), achieving `O(1) expected` lookup/insert/delete (`O(n)` worst-case if keys collide). Separate chaining stores lists per bucket; linear probing probes forward and uses `_DELETED` tombstones so deletions never break probe chains.",
        "example": "def stable_hash(key, capacity):\n    h = 0\n    for ch in str(key):\n        h = (h * 31 + ord(ch)) % capacity\n    return h",
        "mistake": "Clearing a deleted slot to `None` in linear probing (hiding keys stored later in the probe chain), or duplicating an existing key on `put()`.",
        "strategy": "Update existing keys in place, leave `_DELETED` on linear-probing delete, track both `size / cap` and `(size + tombstones) / cap`, and rehash when load gets high."
      },
      "heap_pq": {
        "title": "Binary Min-Heaps & Priority Queues (heapq)",
        "week": "Week 9",
        "concept": "A binary min-heap stores a complete binary tree in a 0-indexed list (`parent=(i-1)//2`, `left=2i+1`, `right=2i+2`) with `parent <= children`. `peek()` is `O(1)`, `push()` and `pop()` are `O(log n)`, and `(priority, seq, job_id)` tuples give deterministic FIFO tie-breaking with `heapq`.",
        "example": "import heapq\nh = []\nheapq.heappush(h, (1, 0, 'WELD-A'))\nheapq.heappush(h, (1, 1, 'WELD-B'))\npriority, seq, job_id = heapq.heappop(h)",
        "mistake": "Checking only the left child in `_sift_down`, forgetting the FIFO `seq` counter on equal priorities, or assuming a heap array is fully sorted.",
        "strategy": "Compare both valid children in `_sift_down`, raise `IndexError` on empty `MinHeap.pop()`/`peek()`, and use `(priority, seq, job_id)` in `WeldingTaskScheduler`."
      }
    },
    "weekToTopics": {
      "dsa_w05_recursion": [
        "recursion",
        "big_o",
        "stack_queue"
      ],
      "dsa_w06_search": [
        "binary_search",
        "benchmark",
        "big_o"
      ],
      "dsa_w07_sort": [
        "sorting",
        "benchmark",
        "recursion"
      ],
      "dsa_w08_hashing": [
        "hashing",
        "benchmark",
        "classes_primer"
      ],
      "dsa_w09_heaps": [
        "heap_pq",
        "benchmark",
        "dynamic_array"
      ]
    }
  }
};

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.dsa = packData.dsa || {};
  packData.dsa.bankW05W09 = deepFreeze(DATA);
})();
