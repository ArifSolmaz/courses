// PyQuest Platform — Data Structures and Algorithms (DSA) Weeks 1–4 Public Bank, Warm-Up Diagnostic & Coach Lessons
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
  "diagnostic": {
    "id": "dsa-diag-warmup",
    "course_id": "dsa",
    "title": "CP1 + CP2 Warm-Up Check",
    "bannerTitle": "CP1 + CP2 Warm-Up Check (Not graded)",
    "bannerBody": "Take a quick 8-question check covering CP1 Python basics and CP2 modular functions & dictionaries. It never counts toward your DSA grade and points any weak prerequisite skills straight to CP1 or CP2 review.",
    "weeksShown": [
      1,
      2,
      3
    ],
    "is_diagnostic": true,
    "counts_toward_grade": false,
    "skills": [
      {
        "id": "cp1:variables",
        "label": "CP1 · Variables"
      },
      {
        "id": "cp1:conditionals",
        "label": "CP1 · Conditionals"
      },
      {
        "id": "cp1:loops",
        "label": "CP1 · Loops"
      },
      {
        "id": "cp1:lists",
        "label": "CP1 · Lists"
      },
      {
        "id": "cp1:dicts",
        "label": "CP1 · Dictionaries"
      },
      {
        "id": "cp2:adv_funcs",
        "label": "CP2 · Advanced Functions"
      },
      {
        "id": "cp2:decomposition",
        "label": "CP2 · Decomposition"
      },
      {
        "id": "cp2:dict_pipeline",
        "label": "CP2 · Dict Pipelines"
      }
    ],
    "items": [
      {
        "id": "dsa-diag-01",
        "course_id": "dsa",
        "activity_type": "predict",
        "title": "Encoder Step Snapshot",
        "q": "What does this wheel-encoder snippet print?",
        "prompt": "What does this wheel-encoder snippet print?",
        "code": "ticks = 40\ndistance_mm = ticks * 2\nticks = 55\nprint(distance_mm, ticks)\n",
        "options": [
          "80 55",
          "110 55",
          "80 40",
          "110 40"
        ],
        "skills": [
          "cp1:variables"
        ],
        "prerequisites": [
          "cp1:variables"
        ],
        "review_prerequisites": [
          "cp1:variables"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      },
      {
        "id": "dsa-diag-02",
        "course_id": "dsa",
        "activity_type": "predict",
        "title": "Servo Current Interlock",
        "q": "What state is printed when current is exactly 12.0 A?",
        "prompt": "What state is printed when current is exactly 12.0 A?",
        "code": "amps = 12.0\nif amps > 12.0:\n    state = 'CUTOFF'\nelif amps >= 10.0:\n    state = 'LIMIT'\nelse:\n    state = 'NORMAL'\nprint(state)\n",
        "options": [
          "LIMIT",
          "CUTOFF",
          "NORMAL",
          "CUTOFF LIMIT"
        ],
        "skills": [
          "cp1:conditionals"
        ],
        "prerequisites": [
          "cp1:conditionals"
        ],
        "review_prerequisites": [
          "cp1:conditionals"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      },
      {
        "id": "dsa-diag-03",
        "course_id": "dsa",
        "activity_type": "predict",
        "title": "Telemetry Noise Filter Loop",
        "q": "A sensor loop skips negative glitches and stops on 999. What does it print?",
        "prompt": "A sensor loop skips negative glitches and stops on 999. What does it print?",
        "code": "samples = [5, -1, 8, 999, 10]\ntotal = 0\nfor val in samples:\n    if val < 0:\n        continue\n    if val == 999:\n        break\n    total += val\nprint(total)\n",
        "options": [
          "13",
          "23",
          "12",
          "5"
        ],
        "skills": [
          "cp1:loops"
        ],
        "prerequisites": [
          "cp1:loops"
        ],
        "review_prerequisites": [
          "cp1:loops"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      },
      {
        "id": "dsa-diag-04",
        "course_id": "dsa",
        "activity_type": "predict",
        "title": "List Alias vs Slice Copy",
        "q": "What does this waypoint list snippet print?",
        "prompt": "What does this waypoint list snippet print?",
        "code": "raw = [10, 20]\nalias = raw\nsnap = raw[:]\nalias.append(30)\nprint(len(raw), len(snap))\n",
        "options": [
          "3 2",
          "2 2",
          "3 3",
          "2 3"
        ],
        "skills": [
          "cp1:lists"
        ],
        "prerequisites": [
          "cp1:lists"
        ],
        "review_prerequisites": [
          "cp1:lists"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      },
      {
        "id": "dsa-diag-05",
        "course_id": "dsa",
        "activity_type": "predict",
        "title": "Safe Fault Dictionary Read",
        "q": "What does this fault-code lookup print?",
        "prompt": "What does this fault-code lookup print?",
        "code": "faults = {'E1': 2, 'E4': 1}\nfaults['E1'] = faults.get('E1', 0) + 1\nprint(faults.get('E1', 0), faults.get('E9', 0))\n",
        "options": [
          "3 0",
          "3 None",
          "2 0",
          "KeyError"
        ],
        "skills": [
          "cp1:dicts"
        ],
        "prerequisites": [
          "cp1:dicts"
        ],
        "review_prerequisites": [
          "cp1:dicts"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      },
      {
        "id": "dsa-diag-06",
        "course_id": "dsa",
        "activity_type": "predict",
        "title": "Safe None Sentinel Default",
        "q": "What does this telemetry logger print?",
        "prompt": "What does this telemetry logger print?",
        "code": "def record(val, buf=None):\n    if buf is None:\n        buf = []\n    buf.append(val)\n    return buf\n\na = record('X1')\nb = record('X2')\nprint(len(a), b)\n",
        "options": [
          "1 ['X2']",
          "2 ['X1', 'X2']",
          "1 ['X1', 'X2']",
          "2 ['X2']"
        ],
        "skills": [
          "cp2:adv_funcs"
        ],
        "prerequisites": [
          "cp2:adv_funcs"
        ],
        "review_prerequisites": [
          "cp2:adv_funcs"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      },
      {
        "id": "dsa-diag-07",
        "course_id": "dsa",
        "activity_type": "concept",
        "title": "Modular Helper Decomposition",
        "q": "Why should a sensor log pipeline keep pure single-responsibility helpers separate from a thin main() orchestrator?",
        "prompt": "Why should a sensor log pipeline keep pure single-responsibility helpers separate from a thin main() orchestrator?",
        "code": "",
        "options": [
          "Each stage can be tested and benchmarked independently without hidden global state",
          "Python refuses to run loops inside functions named main()",
          "Splitting code into helper functions automatically changes O(n^2) loops to O(1)",
          "Helper functions are the only place where lists can be modified"
        ],
        "skills": [
          "cp2:decomposition"
        ],
        "prerequisites": [
          "cp2:decomposition"
        ],
        "review_prerequisites": [
          "cp2:decomposition"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      },
      {
        "id": "dsa-diag-08",
        "course_id": "dsa",
        "activity_type": "predict",
        "title": "Dictionary Pipeline Counter",
        "q": "What does this mode-tally pipeline stage print?",
        "prompt": "What does this mode-tally pipeline stage print?",
        "code": "LABELS = {'A': 'AUTO', 'M': 'MANUAL'}\ncounts = {}\nfor code in ['A', 'M', 'A', 'X']:\n    name = LABELS.get(code, 'OTHER')\n    counts[name] = counts.get(name, 0) + 1\nprint(counts['AUTO'], counts['OTHER'])\n",
        "options": [
          "2 1",
          "2 0",
          "KeyError",
          "1 1"
        ],
        "skills": [
          "cp2:dict_pipeline"
        ],
        "prerequisites": [
          "cp2:dict_pipeline"
        ],
        "review_prerequisites": [
          "cp2:dict_pipeline"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      }
    ]
  },
  "items": [
    {
      "id": "dsa-w01-onboard",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "CORE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Welcome to PyQuest DSA: Linear Scan Step Counter",
      "prompt": "Welcome to PyQuest DSA! Before building custom Python classes in Week 2, start with measuring work on plain Python lists.\n\nWrite a pure function `linear_scan_count(ids, target)` that inspects elements from index `0` onward and returns a tuple `(found, steps_checked)`:\n- If `target` is found, stop immediately and return `(True, steps_checked)` (finding the item at index `0` counts as `1` step).\n- If `target` is not in `ids`, return `(False, len(ids))` (an empty list returns `(False, 0)`).",
      "task": "Welcome to PyQuest DSA! Before building custom Python classes in Week 2, start with measuring work on plain Python lists.\n\nWrite a pure function `linear_scan_count(ids, target)` that inspects elements from index `0` onward and returns a tuple `(found, steps_checked)`:\n- If `target` is found, stop immediately and return `(True, steps_checked)` (finding the item at index `0` counts as `1` step).\n- If `target` is not in `ids`, return `(False, len(ids))` (an empty list returns `(False, 0)`).",
      "skills": [
        "big_o",
        "benchmark"
      ],
      "prerequisites": [],
      "review_prerequisites": [
        "cp1:loops",
        "cp1:lists"
      ],
      "starter": "def linear_scan_count(ids, target):\n    # Return (found, steps_checked) scanning ids from index 0.\n    steps = 0\n    # TODO: loop over ids, increment steps, and return (True, steps) on match\n    return False, steps\n",
      "starter_code": "def linear_scan_count(ids, target):\n    # Return (found, steps_checked) scanning ids from index 0.\n    steps = 0\n    # TODO: loop over ids, increment steps, and return (True, steps) on match\n    return False, steps\n",
      "tests": [
        {
          "name": "Early match at index 0 (1 step)",
          "expr": "linear_scan_count(['S10', 'S24', 'S37', 'S42'], 'S10')"
        },
        {
          "name": "Middle match at index 2 (3 steps)",
          "expr": "linear_scan_count(['S10', 'S24', 'S37', 'S42'], 'S37')"
        },
        {
          "name": "Last item inspects all n items",
          "expr": "linear_scan_count(['S10', 'S24', 'S37', 'S42'], 'S42')"
        },
        {
          "name": "Missing target inspects all n items",
          "expr": "linear_scan_count(['S10', 'S24', 'S37', 'S42'], 'S99')"
        },
        {
          "name": "Empty list checks 0 items",
          "expr": "linear_scan_count([], 'S10')"
        }
      ],
      "hints": [
        "Increment `steps += 1` inside the loop BEFORE checking `if item == target:` so index 0 counts as 1 step.",
        "If the loop ends without finding `target`, `steps` already equals `len(ids)` — return `(False, steps)`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Early match at index 0 (1 step)",
            "expr": "linear_scan_count(['S10', 'S24', 'S37', 'S42'], 'S10')"
          },
          {
            "name": "Middle match at index 2 (3 steps)",
            "expr": "linear_scan_count(['S10', 'S24', 'S37', 'S42'], 'S37')"
          },
          {
            "name": "Last item inspects all n items",
            "expr": "linear_scan_count(['S10', 'S24', 'S37', 'S42'], 'S42')"
          },
          {
            "name": "Missing target inspects all n items",
            "expr": "linear_scan_count(['S10', 'S24', 'S37', 'S42'], 'S99')"
          },
          {
            "name": "Empty list checks 0 items",
            "expr": "linear_scan_count([], 'S10')"
          }
        ]
      },
      "story": "New to PyQuest? Write a short pure function, click Run & Check, and see how early, middle, last, and missing lookups scale.",
      "fn": "linear_scan_count",
      "tags": [
        "onboarding"
      ]
    },
    {
      "id": "dsa-w01-trace-scan",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "CORE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 15,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: Tracing a Linear Scan on a List",
      "q": "Step through Trace It to watch `linear_scan(sensor_ids, 'Z9')` inspect each element of the plain Python list `sensor_ids` one slot at a time when `'Z9'` is absent. If the list grows from `n` items to `2n` items, how does the worst-case number of inspected items change?",
      "prompt": "Step through Trace It to watch `linear_scan(sensor_ids, 'Z9')` inspect each element of the plain Python list `sensor_ids` one slot at a time when `'Z9'` is absent. If the list grows from `n` items to `2n` items, how does the worst-case number of inspected items change?",
      "code": "def linear_scan(sensor_ids, target):\n    checked = []\n    for sid in sensor_ids:\n        checked.append(sid)\n        if sid == target:\n            return True, len(checked)\n    return False, len(checked)\n",
      "starter_code": "",
      "options": [
        "Doubles (~2x checks) — O(n) linear growth",
        "Stays constant (1 check) — O(1) growth",
        "Quadruples (~4x checks) — O(n^2) growth",
        "Increases by only 1 check — O(log n) growth"
      ],
      "skills": [
        "big_o"
      ],
      "prerequisites": [
        "dsa-w01-onboard"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Watch `checked` grow slot by slot: when `'Z9'` is missing, the loop must visit all `n` items from index 0 to `n - 1`.",
        "Doubling the list length from `n` to `2n` doubles the number of loop iterations."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "array",
      "driver": "sensor_ids = ['T1', 'T2', 'T3', 'T4']\nchecked = []\nfor sid in sensor_ids:\n    checked.append(sid)\n    if sid == 'Z9':\n        break\nfound, steps = linear_scan(sensor_ids, 'Z9')\n",
      "watchDriver": "sensor_ids = ['T1', 'T2', 'T3', 'T4']\nchecked = []\nfor sid in sensor_ids:\n    checked.append(sid)\n    if sid == 'Z9':\n        break\nfound, steps = linear_scan(sensor_ids, 'Z9')\n",
      "watchVar": "checked",
      "maxSteps": 30
    },
    {
      "id": "dsa-w01-measure-list-vs-set",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 20,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: list vs set Repeated Lookup",
      "prompt": "The starter function `count_active_faults(incoming_ids, known_faults)` checks `if sid in known_faults:` where `known_faults` is a `list` of size `n` and `incoming_ids` has size `m`. Scanning a list inside a loop takes **O(m * n)** worst-case — which becomes **O(n^2)** when `m = n` (the driver case below)!\n\n1. Click **Run & Measure** first to see the quadratic curve on `m = n` inputs.\n2. Convert `known_faults` to a Python `set` **once before the loop** (`O(n)` expected upfront build + `m` checks at `O(1)` expected each -> **O(n + m) expected**, or **O(n) expected** when `m = n`) so your code stays under the op budget.\n3. Select the Big-O growth class of your fast implementation for `m = n`.",
      "task": "The starter function `count_active_faults(incoming_ids, known_faults)` checks `if sid in known_faults:` where `known_faults` is a `list` of size `n` and `incoming_ids` has size `m`. Scanning a list inside a loop takes **O(m * n)** worst-case — which becomes **O(n^2)** when `m = n` (the driver case below)!\n\n1. Click **Run & Measure** first to see the quadratic curve on `m = n` inputs.\n2. Convert `known_faults` to a Python `set` **once before the loop** (`O(n)` expected upfront build + `m` checks at `O(1)` expected each -> **O(n + m) expected**, or **O(n) expected** when `m = n`) so your code stays under the op budget.\n3. Select the Big-O growth class of your fast implementation for `m = n`.",
      "skills": [
        "big_o",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w01-onboard"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "starter": "def count_active_faults(incoming_ids, known_faults):\n    # Currently O(m * n) worst-case (O(n^2) when m = n): scans list inside loop!\n    total = 0\n    for sid in incoming_ids:\n        if sid in known_faults:\n            total += 1\n    return total\n",
      "starter_code": "def count_active_faults(incoming_ids, known_faults):\n    # Currently O(m * n) worst-case (O(n^2) when m = n): scans list inside loop!\n    total = 0\n    for sid in incoming_ids:\n        if sid in known_faults:\n            total += 1\n    return total\n",
      "readOnlyCode": false,
      "sizes": [
        20,
        40,
        80,
        160,
        320
      ],
      "driverTemplate": "known = list(range(n))\nincoming = list(range(n // 2, n + n // 2))\nmatched = count_active_faults(incoming, known)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Partial overlap",
          "expr": "count_active_faults([1, 2, 3, 4], [3, 4, 5])"
        },
        {
          "name": "Counts duplicate incoming hits",
          "expr": "count_active_faults(['E1', 'E1', 'E2'], ['E1'])"
        }
      ],
      "hints": [
        "Build `fault_set = set(known_faults)` once BEFORE the `for` loop (rebuilding `set(known_faults)` inside the loop stays O(m * n)!).",
        "Upfront build is O(n) expected and each `sid in fault_set` check is O(1) expected, giving O(n + m) expected total — which is O(n) when m = n."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Partial overlap",
            "expr": "count_active_faults([1, 2, 3, 4], [3, 4, 5])"
          },
          {
            "name": "Counts duplicate incoming hits",
            "expr": "count_active_faults(['E1', 'E1', 'E2'], ['E1'])"
          }
        ]
      },
      "opBudget": {
        "n": 320,
        "maxOps": 12000,
        "label": "O(n) expected set lookup budget at n=320"
      },
      "compareSeries": {
        "label": "Naive list scan O(n^2)",
        "code": "def count_active_faults(incoming_ids, known_faults):\n    total = 0\n    for sid in incoming_ids:\n        if sid in known_faults:\n            total += 1\n    return total\n",
        "driverTemplate": "known = list(range(n))\nincoming = list(range(n // 2, n + n // 2))\nmatched = count_active_faults(incoming, known)\n"
      }
    },
    {
      "id": "dsa-w01-prac-set-basics",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "PRACTICE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 10,
      "activity_type": "code",
      "activity_family": "code",
      "title": "Python Set Basics: Apply Fault Events",
      "prompt": "Practice Python `set` operations using a plain function (no classes needed!).\n\nWrite `apply_fault_events(initial_codes, events)`:\n- Initialize `active = set(initial_codes)` (an empty `set()` if `initial_codes` is empty).\n- Each entry in `events` is a tuple `(action, code)` where `action` is `'ADD'` or `'CLEAR'`.\n- On `'ADD'`, add `code` to `active` with `.add(code)`.\n- On `'CLEAR'`, remove `code` safely with `.discard(code)` so clearing a missing code never raises `KeyError`.\n- Return `sorted(active)` (make sure falsy ID `0` is handled properly!).",
      "task": "Practice Python `set` operations using a plain function (no classes needed!).\n\nWrite `apply_fault_events(initial_codes, events)`:\n- Initialize `active = set(initial_codes)` (an empty `set()` if `initial_codes` is empty).\n- Each entry in `events` is a tuple `(action, code)` where `action` is `'ADD'` or `'CLEAR'`.\n- On `'ADD'`, add `code` to `active` with `.add(code)`.\n- On `'CLEAR'`, remove `code` safely with `.discard(code)` so clearing a missing code never raises `KeyError`.\n- Return `sorted(active)` (make sure falsy ID `0` is handled properly!).",
      "skills": [
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w01-measure-list-vs-set"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "starter": "def apply_fault_events(initial_codes, events):\n    # Use set(), .add(), and .discard() — return sorted list of active codes.\n    active = set(initial_codes)\n    # TODO: process ('ADD', code) and ('CLEAR', code) tuples in events\n    return sorted(active)\n",
      "starter_code": "def apply_fault_events(initial_codes, events):\n    # Use set(), .add(), and .discard() — return sorted list of active codes.\n    active = set(initial_codes)\n    # TODO: process ('ADD', code) and ('CLEAR', code) tuples in events\n    return sorted(active)\n",
      "tests": [
        {
          "name": "Add, deduplicate, and safely discard missing code",
          "expr": "apply_fault_events(['E1', 'E3'], [('ADD', 'E2'), ('ADD', 'E1'), ('CLEAR', 'E9'), ('CLEAR', 'E3')])"
        },
        {
          "name": "Handles empty initial list and falsy ID 0",
          "expr": "apply_fault_events([], [('ADD', 0), ('ADD', 2), ('CLEAR', 99)])"
        }
      ],
      "hints": [
        "Use `active.discard(code)` rather than `active.remove(code)` so clearing an absent code never raises `KeyError`.",
        "Remember `0` is a valid code — check `if action == 'ADD':` / `elif action == 'CLEAR':`, never `if code:`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Add, deduplicate, and safely discard missing code",
            "expr": "apply_fault_events(['E1', 'E3'], [('ADD', 'E2'), ('ADD', 'E1'), ('CLEAR', 'E9'), ('CLEAR', 'E3')])"
          },
          {
            "name": "Handles empty initial list and falsy ID 0",
            "expr": "apply_fault_events([], [('ADD', 0), ('ADD', 2), ('CLEAR', 99)])"
          }
        ]
      },
      "fn": "apply_fault_events"
    },
    {
      "id": "dsa-w01-prac-growth-classes",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "PRACTICE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Match Doubling Ratio to Big-O Class",
      "q": "You measure an algorithm in PyQuest Complexity Lab and get these estimated operation counts:\n- At `n = 100`: ~10,200 ops\n- At `n = 200`: ~40,400 ops\n- At `n = 400`: ~160,800 ops\n\nWhich Big-O growth class best describes this curve?",
      "prompt": "You measure an algorithm in PyQuest Complexity Lab and get these estimated operation counts:\n- At `n = 100`: ~10,200 ops\n- At `n = 200`: ~40,400 ops\n- At `n = 400`: ~160,800 ops\n\nWhich Big-O growth class best describes this curve?",
      "code": "",
      "starter_code": "",
      "options": [
        "O(n^2)",
        "O(n)",
        "O(1)",
        "O(n log n)",
        "O(log n)"
      ],
      "skills": [
        "big_o"
      ],
      "prerequisites": [
        "dsa-w01-measure-list-vs-set"
      ],
      "review_prerequisites": [],
      "hints": [
        "Divide the ops at `n = 200` by the ops at `n = 100`: `40400 / 10200 ≈ 4`.",
        "When doubling `n` multiplies work by roughly `4x`, the growth is quadratic: O(n^2)."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w01-prac-measurement-tools",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Four Performance Tools: What Each One Shows",
      "q": "A teammate runs PyQuest Complexity Lab on sizes `n = 20..320` and says: \"These numbers mathematically prove our function is O(n) and guarantee it will meet a 1 ms STM32 motor-control deadline.\" Which engineering response is accurate?",
      "prompt": "A teammate runs PyQuest Complexity Lab on sizes `n = 20..320` and says: \"These numbers mathematically prove our function is O(n) and guarantee it will meet a 1 ms STM32 motor-control deadline.\" Which engineering response is accurate?",
      "code": "",
      "starter_code": "",
      "options": [
        "PyQuest's cost model gives repeatable empirical evidence on tested sizes, not a formal Big-O proof or real MCU worst-case timing",
        "PyQuest counts exact STM32 clock cycles, so 320 items certifies a 1 ms real-time loop",
        "Timing a single lookup once with time.time() proves worst-case Big-O complexity",
        "Big-O analysis gives exact milliseconds on every CPU without measuring"
      ],
      "skills": [
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w01-measure-list-vs-set"
      ],
      "review_prerequisites": [],
      "hints": [
        "Keep the 4 tools separate: Big-O math, PyQuest's estimated operation-cost model, batched time.perf_counter(), and MCU hardware timing.",
        "Testing finite sizes like n = 20..320 provides clean empirical evidence, never a formal proof or hardware WCET certification."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w01-chal-beat-duplicates",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: O(n) Duplicate Sensor ID Detector",
      "prompt": "The starter `find_duplicate_ids(ids)` scans earlier items in a nested loop — **O(n^2)**!\n\n1. Click **Run & Measure** first to see the quadratic baseline.\n2. Rewrite `find_duplicate_ids(ids)` to return a list of **unique IDs that appear at least twice, in the order they first repeat**, using a single pass with two sets (`seen` and `recorded`) and **NO `sorted()` call**, so it achieves genuine **O(n) expected** complexity under the op budget at `n = 320`.\n3. Select the Big-O growth class of your fast implementation.\n\n*Why no `sorted()`?* Sorting `k` unique duplicates would add `O(k log k)` work — making worst-case complexity `O(n log n)` when half the items repeat!",
      "task": "The starter `find_duplicate_ids(ids)` scans earlier items in a nested loop — **O(n^2)**!\n\n1. Click **Run & Measure** first to see the quadratic baseline.\n2. Rewrite `find_duplicate_ids(ids)` to return a list of **unique IDs that appear at least twice, in the order they first repeat**, using a single pass with two sets (`seen` and `recorded`) and **NO `sorted()` call**, so it achieves genuine **O(n) expected** complexity under the op budget at `n = 320`.\n3. Select the Big-O growth class of your fast implementation.\n\n*Why no `sorted()`?* Sorting `k` unique duplicates would add `O(k log k)` work — making worst-case complexity `O(n log n)` when half the items repeat!",
      "skills": [
        "big_o",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w01-measure-list-vs-set"
      ],
      "review_prerequisites": [],
      "starter": "def find_duplicate_ids(ids):\n    # Slow O(n^2) baseline: scans earlier positions for every item\n    result = []\n    for i in range(len(ids)):\n        item = ids[i]\n        seen_before = False\n        for j in range(i):\n            if ids[j] == item:\n                seen_before = True\n                break\n        if seen_before and item not in result:\n            result.append(item)\n    return result\n",
      "starter_code": "def find_duplicate_ids(ids):\n    # Slow O(n^2) baseline: scans earlier positions for every item\n    result = []\n    for i in range(len(ids)):\n        item = ids[i]\n        seen_before = False\n        for j in range(i):\n            if ids[j] == item:\n                seen_before = True\n                break\n        if seen_before and item not in result:\n            result.append(item)\n    return result\n",
      "readOnlyCode": false,
      "sizes": [
        20,
        40,
        80,
        160,
        320
      ],
      "driverTemplate": "ids = list(range(n)) + [n - 1, 0]\ndups = find_duplicate_ids(ids)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Returns unique duplicates in order of first repeat",
          "expr": "find_duplicate_ids(['S3', 'S1', 'S3', 'S2', 'S1', 'S1'])"
        },
        {
          "name": "No duplicates returns empty list",
          "expr": "find_duplicate_ids([10, 20, 30])"
        },
        {
          "name": "Handles falsy ID 0 safely",
          "expr": "find_duplicate_ids([0, 5, 0, 5, 0])"
        }
      ],
      "hints": [
        "Keep two sets (`seen = set()`, `recorded = set()`) and an output list `result = []`.",
        "When `item in seen` and `item not in recorded`, add `item` to `recorded` and append it to `result` — no `sorted()` call needed!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Returns unique duplicates in order of first repeat",
            "expr": "find_duplicate_ids(['S3', 'S1', 'S3', 'S2', 'S1', 'S1'])"
          },
          {
            "name": "No duplicates returns empty list",
            "expr": "find_duplicate_ids([10, 20, 30])"
          },
          {
            "name": "Handles falsy ID 0 safely",
            "expr": "find_duplicate_ids([0, 5, 0, 5, 0])"
          }
        ]
      },
      "opBudget": {
        "n": 320,
        "maxOps": 15000,
        "label": "O(n) expected duplicate detector budget at n=320"
      },
      "compareSeries": {
        "label": "Nested loop O(n^2)",
        "code": "def find_duplicate_ids(ids):\n    result = []\n    for i in range(len(ids)):\n        item = ids[i]\n        seen_before = False\n        for j in range(i):\n            if ids[j] == item:\n                seen_before = True\n                break\n        if seen_before and item not in result:\n            result.append(item)\n    return result\n",
        "driverTemplate": "ids = list(range(n)) + [n - 1, 0]\ndups = find_duplicate_ids(ids)\n"
      }
    },
    {
      "id": "dsa-w01-chal-measure-nested",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Complexity Lab: Triangular Pair Loop Analysis",
      "prompt": "Notice that `count_close_pairs(readings, tol)` runs its inner loop from `j = i + 1` to `n - 1` (roughly `n * (n - 1) / 2` pairs — half of a full `n x n` square).\n\nClick **Run & Measure** across `n = [20, 40, 80, 160]` and determine its Big-O growth class. Does the constant factor `1/2` change the Big-O class?",
      "task": "Notice that `count_close_pairs(readings, tol)` runs its inner loop from `j = i + 1` to `n - 1` (roughly `n * (n - 1) / 2` pairs — half of a full `n x n` square).\n\nClick **Run & Measure** across `n = [20, 40, 80, 160]` and determine its Big-O growth class. Does the constant factor `1/2` change the Big-O class?",
      "skills": [
        "big_o",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w01-measure-list-vs-set"
      ],
      "review_prerequisites": [],
      "starter": "def count_close_pairs(readings, tol):\n    count = 0\n    for i in range(len(readings)):\n        for j in range(i + 1, len(readings)):\n            if abs(readings[i] - readings[j]) <= tol:\n                count += 1\n    return count\n",
      "starter_code": "def count_close_pairs(readings, tol):\n    count = 0\n    for i in range(len(readings)):\n        for j in range(i + 1, len(readings)):\n            if abs(readings[i] - readings[j]) <= tol:\n                count += 1\n    return count\n",
      "readOnlyCode": true,
      "sizes": [
        20,
        40,
        80,
        160
      ],
      "driverTemplate": "vals = [i * 3 for i in range(n)]\npairs = count_close_pairs(vals, 4)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Counts close pairs",
          "expr": "count_close_pairs([1, 3, 10, 12], 2)"
        }
      ],
      "hints": [
        "Compare the estimated ops at `n = 80` vs `n = 160`: doubling `n` still multiplies ops by ~4x.",
        "Big-O drops constant factors like `1/2`: `(n^2 - n) / 2` is still O(n^2)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Counts close pairs",
            "expr": "count_close_pairs([1, 3, 10, 12], 2)"
          }
        ]
      }
    },
    {
      "id": "dsa-w01-chk",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 1 Checkpoint · Measuring Cost, Growth & Python Sets",
      "prompt": "Complete Week 1 Checkpoint. Each variant pairs conceptual growth and measurement checks with a pure-function coding task graded on the server (no Python classes yet).",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "big_o",
        "benchmark"
      ],
      "prerequisites": [],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w01-chk-v0-q1",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Growth Class from Operation Table",
              "q": "An algorithm runs ~120 estimated ops at n = 10, ~480 ops at n = 20, and ~1,920 ops at n = 40. What is its growth class?",
              "prompt": "An algorithm runs ~120 estimated ops at n = 10, ~480 ops at n = 20, and ~1,920 ops at n = 40. What is its growth class?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n^2)",
                "O(n)",
                "O(1)",
                "O(n log n)"
              ],
              "skills": [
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
              "id": "dsa-w01-chk-v0-q2",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Safe Empty Set & Discard",
              "q": "Which snippet creates an empty Python `set` for O(1) expected membership checks and safely removes code `'E9'` even if it is absent?",
              "prompt": "Which snippet creates an empty Python `set` for O(1) expected membership checks and safely removes code `'E9'` even if it is absent?",
              "code": "",
              "starter_code": "",
              "options": [
                "codes = set(); codes.discard('E9')",
                "codes = {}; codes.discard('E9')",
                "codes = set(); codes.remove('E9')",
                "codes = []; codes.discard('E9')"
              ],
              "skills": [
                "benchmark",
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
              "id": "dsa-w01-chk-v0-c1",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Filter Allowed Sensor IDs with a Set",
              "prompt": "Write a pure function `filter_allowed_ids(incoming, allowed)` that converts `allowed` to a `set` once before the loop and returns a new list containing every ID from `incoming` that appears in `allowed` (preserving incoming order and duplicates).",
              "task": "Write a pure function `filter_allowed_ids(incoming, allowed)` that converts `allowed` to a `set` once before the loop and returns a new list containing every ID from `incoming` that appears in `allowed` (preserving incoming order and duplicates).",
              "skills": [
                "big_o",
                "benchmark"
              ],
              "starter": "def filter_allowed_ids(incoming, allowed):\n    # Convert allowed to a set once, then filter incoming in O(n + m) expected.\n    pass\n",
              "starter_code": "def filter_allowed_ids(incoming, allowed):\n    # Convert allowed to a set once, then filter incoming in O(n + m) expected.\n    pass\n",
              "tests": [
                {
                  "name": "Preserves order and duplicates",
                  "expr": "filter_allowed_ids(['S1', 'S9', 'S2', 'S1'], ['S1', 'S2', 'S3'])"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Preserves order and duplicates",
                    "expr": "filter_allowed_ids(['S1', 'S9', 'S2', 'S1'], ['S1', 'S2', 'S3'])"
                  }
                ]
              },
              "fn": "filter_allowed_ids"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w01-chk-v1-q1",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Two-Input Lookup Cost: List vs Set",
              "q": "A controller checks `m` incoming sensor IDs against a list of `n` fault codes. What is the complexity of (a) scanning the list on every query vs (b) building a `set` once and querying it `m` times?",
              "prompt": "A controller checks `m` incoming sensor IDs against a list of `n` fault codes. What is the complexity of (a) scanning the list on every query vs (b) building a `set` once and querying it `m` times?",
              "code": "",
              "starter_code": "",
              "options": [
                "List: O(m * n) worst-case; Set: O(n + m) expected",
                "List: O(n) worst-case; Set: O(1) total including build",
                "List: O(n + m) worst-case; Set: O(m * n) expected",
                "Both are O(m * n) because both use the `in` operator"
              ],
              "skills": [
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
              "id": "dsa-w01-chk-v1-q2",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Linear Scan Best vs Worst Case",
              "q": "When scanning an unsorted Python `list` of `n` sensor IDs from index `0` to `n - 1`, how many elements are inspected in the best case vs the worst case?",
              "prompt": "When scanning an unsorted Python `list` of `n` sensor IDs from index `0` to `n - 1`, how many elements are inspected in the best case vs the worst case?",
              "code": "",
              "starter_code": "",
              "options": [
                "Best case: 1 element (index 0); worst case: n elements (last item or missing)",
                "Best case: 0 elements; worst case: n / 2 elements",
                "Best case: n / 2 elements; worst case: n^2 elements",
                "Always 1 element because lists have integer indices"
              ],
              "skills": [
                "big_o",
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
              "id": "dsa-w01-chk-v1-c1",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Count Active Unique Alerts with a Set",
              "prompt": "Write a pure function `count_unique_alerts(events)` where each event is a tuple `('ADD', tag)` or `('CLEAR', tag)`. Maintain a Python `set` using `.add()` and `.discard()` (safe if absent) and return the integer count of currently active unique alert tags.",
              "task": "Write a pure function `count_unique_alerts(events)` where each event is a tuple `('ADD', tag)` or `('CLEAR', tag)`. Maintain a Python `set` using `.add()` and `.discard()` (safe if absent) and return the integer count of currently active unique alert tags.",
              "skills": [
                "benchmark",
                "big_o"
              ],
              "starter": "def count_unique_alerts(events):\n    # Track active alerts in a set using .add() and .discard(), return len(active).\n    pass\n",
              "starter_code": "def count_unique_alerts(events):\n    # Track active alerts in a set using .add() and .discard(), return len(active).\n    pass\n",
              "tests": [
                {
                  "name": "Add duplicates and discard absent/present tags",
                  "expr": "count_unique_alerts([('ADD', 'TEMP'), ('ADD', 'TEMP'), ('ADD', 'VOLT'), ('CLEAR', 'NONE'), ('CLEAR', 'TEMP')])"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Add duplicates and discard absent/present tags",
                    "expr": "count_unique_alerts([('ADD', 'TEMP'), ('ADD', 'TEMP'), ('ADD', 'VOLT'), ('CLEAR', 'NONE'), ('CLEAR', 'TEMP')])"
                  }
                ]
              },
              "fn": "count_unique_alerts"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w01-chk-v2-q1",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Single-Pass Set Lookup Growth",
              "q": "A function visits each of `n` elements once and performs one O(1) expected `set` lookup per element. What is its overall growth class?",
              "prompt": "A function visits each of `n` elements once and performs one O(1) expected `set` lookup per element. What is its overall growth class?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n) expected",
                "O(1)",
                "O(n^2)",
                "O(n log n)"
              ],
              "skills": [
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
              "id": "dsa-w01-chk-v2-q2",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Accurate Measurement Tools",
              "q": "Why should you pair PyQuest's estimated operation counts with batched `time.perf_counter()` timings instead of timing one tiny lookup with `time.time()`?",
              "prompt": "Why should you pair PyQuest's estimated operation counts with batched `time.perf_counter()` timings instead of timing one tiny lookup with `time.time()`?",
              "code": "",
              "starter_code": "",
              "options": [
                "PyQuest's cost model is repeatable within one runtime without CPU-load noise, and batched perf_counter() is monotonic and avoids timer-rounding error",
                "time.time() cannot measure durations shorter than one minute",
                "PyQuest counts exact microcontroller cycles and proves Big-O mathematically",
                "perf_counter() automatically speeds up list lookups to O(1)"
              ],
              "skills": [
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
              "id": "dsa-w01-chk-v2-c1",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "First Reading Over Threshold",
              "prompt": "Write a pure function `first_over_threshold(readings, limit)` that scans `readings` from index `0` and returns `(index, steps_checked)` for the first reading strictly `> limit`. If no reading exceeds `limit`, return `(-1, len(readings))`.",
              "task": "Write a pure function `first_over_threshold(readings, limit)` that scans `readings` from index `0` and returns `(index, steps_checked)` for the first reading strictly `> limit`. If no reading exceeds `limit`, return `(-1, len(readings))`.",
              "skills": [
                "big_o",
                "benchmark"
              ],
              "starter": "def first_over_threshold(readings, limit):\n    # Scan from index 0; return (idx, steps) for first val > limit, or (-1, len(readings)).\n    pass\n",
              "starter_code": "def first_over_threshold(readings, limit):\n    # Scan from index 0; return (idx, steps) for first val > limit, or (-1, len(readings)).\n    pass\n",
              "tests": [
                {
                  "name": "Finds first reading strictly above limit",
                  "expr": "first_over_threshold([40.0, 80.0, 82.5, 90.0], 80.0)"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Finds first reading strictly above limit",
                    "expr": "first_over_threshold([40.0, 80.0, 82.5, 90.0], 80.0)"
                  }
                ]
              },
              "fn": "first_over_threshold"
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
      "id": "dsa-w02-classes-1",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "CORE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 10,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Python Classes Primer 1: SensorReading",
      "prompt": "Every custom data structure in DSA starts with a Python `class`. Build `SensorReading(sensor_id, value, unit='deg')` so each joint reading carries its own fields and behavior:\n- `__init__(self, sensor_id, value, unit='deg')`: store `self.sensor_id`, `self.value`, and `self.unit`\n- `is_above(self, limit)`: return `True` if `self.value > limit`, else `False`\n- `__repr__(self)`: return `f\"SensorReading({self.sensor_id}, {self.value}, {self.unit})\"`\n\nClick **Watch My Object** to inspect live `SensorReading` instances in a list.",
      "task": "Every custom data structure in DSA starts with a Python `class`. Build `SensorReading(sensor_id, value, unit='deg')` so each joint reading carries its own fields and behavior:\n- `__init__(self, sensor_id, value, unit='deg')`: store `self.sensor_id`, `self.value`, and `self.unit`\n- `is_above(self, limit)`: return `True` if `self.value > limit`, else `False`\n- `__repr__(self)`: return `f\"SensorReading({self.sensor_id}, {self.value}, {self.unit})\"`\n\nClick **Watch My Object** to inspect live `SensorReading` instances in a list.",
      "skills": [
        "classes_primer"
      ],
      "prerequisites": [
        "dsa_w01_measure"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:strings"
      ],
      "starter": "class SensorReading:\n    def __init__(self, sensor_id, value, unit=\"deg\"):\n        # Store attributes on self\n        pass\n\n    def is_above(self, limit):\n        pass\n\n    def __repr__(self):\n        pass\n",
      "starter_code": "class SensorReading:\n    def __init__(self, sensor_id, value, unit=\"deg\"):\n        # Store attributes on self\n        pass\n\n    def is_above(self, limit):\n        pass\n\n    def __repr__(self):\n        pass\n",
      "tests": [
        {
          "name": "Stores attributes with default and explicit unit",
          "expr": "(lambda r1, r2: [r1.sensor_id, r1.value, r1.unit, repr(r1), r2.unit, repr(r2)])(SensorReading('J1', 45.0), SensorReading('T2', 82.5, 'C'))"
        },
        {
          "name": "Threshold comparison is strict (>)",
          "expr": "(lambda r: [r.is_above(40.0), r.is_above(45.0), r.is_above(50.0)])(SensorReading('J1', 45.0, 'deg'))"
        }
      ],
      "hints": [
        "Every method inside a class takes `self` as its first parameter and reads or writes instance attributes via `self.name`.",
        "Use `return f\"SensorReading({self.sensor_id}, {self.value}, {self.unit})\"` inside `__repr__(self)`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Stores attributes with default and explicit unit",
            "expr": "(lambda r1, r2: [r1.sensor_id, r1.value, r1.unit, repr(r1), r2.unit, repr(r2)])(SensorReading('J1', 45.0), SensorReading('T2', 82.5, 'C'))"
          },
          {
            "name": "Threshold comparison is strict (>)",
            "expr": "(lambda r: [r.is_above(40.0), r.is_above(45.0), r.is_above(50.0)])(SensorReading('J1', 45.0, 'deg'))"
          }
        ]
      },
      "tags": [
        "classes_primer"
      ],
      "structureType": "array",
      "classContract": {
        "className": "SensorReading",
        "methods": [
          {
            "sig": "__init__(self, sensor_id, value, unit='deg')",
            "summary": "Store sensor_id, value, and unit on self."
          },
          {
            "sig": "is_above(self, limit)",
            "summary": "Return True strictly when self.value > limit."
          },
          {
            "sig": "__repr__(self)",
            "summary": "Return 'SensorReading(<sensor_id>, <value>, <unit>)'."
          }
        ],
        "invariants": [
          "Each SensorReading object stores its own attributes independently on self.",
          "Default unit is 'deg' when omitted."
        ]
      },
      "watchDriver": "r1 = SensorReading('J1', 42.5, 'deg')\nr2 = SensorReading('J2', 88.0, 'deg')\nreadings = [r1, r2]\nreadings.append(SensorReading('J3', 15.0))\n",
      "watchVar": "readings"
    },
    {
      "id": "dsa-w02-build-dynarray",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: DynamicArray with Capacity Doubling",
      "prompt": "Build Python's growable array mechanics from scratch using `__len__`, `__getitem__`, and a plain `capacity()` method!\n\nImplement `DynamicArray(initial_capacity=2)` with `self._capacity = max(1, initial_capacity)`, `self._data = [None] * self._capacity`, `self._size = 0`, and `self.resizes = 0`:\n- `__len__(self)`: return `self._size` so `len(arr)` works\n- `capacity(self)`: return `self._capacity` (plain method)\n- `__getitem__(self, index)`: if `index < 0 or index >= self._size`, raise `IndexError('index out of range')`; otherwise return `self._data[index]` so `arr[i]` works\n- `_resize(self, new_cap)`: allocate `[None] * new_cap`, copy `self._size` elements, update `self._data` and `self._capacity`, and increment `self.resizes`\n- `append(self, value)`: if `self._size == self._capacity`, call `self._resize(self._capacity * 2)`; write `value` at `self._data[self._size]` and increment `self._size` (`O(1) amortized`)\n- `to_list(self)`: return `[self._data[i] for i in range(self._size)]`\n\nClick **Watch My Object** to see your backing slots double live!",
      "task": "Build Python's growable array mechanics from scratch using `__len__`, `__getitem__`, and a plain `capacity()` method!\n\nImplement `DynamicArray(initial_capacity=2)` with `self._capacity = max(1, initial_capacity)`, `self._data = [None] * self._capacity`, `self._size = 0`, and `self.resizes = 0`:\n- `__len__(self)`: return `self._size` so `len(arr)` works\n- `capacity(self)`: return `self._capacity` (plain method)\n- `__getitem__(self, index)`: if `index < 0 or index >= self._size`, raise `IndexError('index out of range')`; otherwise return `self._data[index]` so `arr[i]` works\n- `_resize(self, new_cap)`: allocate `[None] * new_cap`, copy `self._size` elements, update `self._data` and `self._capacity`, and increment `self.resizes`\n- `append(self, value)`: if `self._size == self._capacity`, call `self._resize(self._capacity * 2)`; write `value` at `self._data[self._size]` and increment `self._size` (`O(1) amortized`)\n- `to_list(self)`: return `[self._data[i] for i in range(self._size)]`\n\nClick **Watch My Object** to see your backing slots double live!",
      "skills": [
        "classes_primer",
        "dynamic_array"
      ],
      "prerequisites": [
        "dsa-w02-classes-1"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "starter": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.resizes = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def __getitem__(self, index):\n        pass\n\n    def _resize(self, new_cap):\n        # Allocate new backing array, copy elements, update _data, _capacity, resizes\n        pass\n\n    def append(self, value):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.resizes = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def __getitem__(self, index):\n        pass\n\n    def _resize(self, new_cap):\n        # Allocate new backing array, copy elements, update _data, _capacity, resizes\n        pass\n\n    def append(self, value):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "tests": [
        {
          "name": "Capacity doubles from 2 -> 4 -> 8 and indexing works",
          "expr": "(lambda a: ([a.append(x) for x in [10, 20, 30, 40, 50]], [len(a), a.capacity(), a.resizes, a[0], a[4], a.to_list()])[-1])(DynamicArray(2))"
        },
        {
          "name": "Single append stays within initial capacity",
          "expr": "(lambda a: (a.append('J1'), [len(a), a.capacity(), a.resizes, a[0]])[-1])(DynamicArray(2))"
        }
      ],
      "hints": [
        "Do NOT call `self._data.append(value)` — write into `self._data[self._size] = value` and double only when `self._size == self._capacity`.",
        "In `__getitem__`, reject `index < 0 or index >= self._size` (logical size), NOT `self._capacity` (unused spare slots are off-limits!)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Capacity doubles from 2 -> 4 -> 8 and indexing works",
            "expr": "(lambda a: ([a.append(x) for x in [10, 20, 30, 40, 50]], [len(a), a.capacity(), a.resizes, a[0], a[4], a.to_list()])[-1])(DynamicArray(2))"
          },
          {
            "name": "Single append stays within initial capacity",
            "expr": "(lambda a: (a.append('J1'), [len(a), a.capacity(), a.resizes, a[0]])[-1])(DynamicArray(2))"
          }
        ]
      },
      "structureType": "dynamic_array",
      "classContract": {
        "className": "DynamicArray",
        "methods": [
          {
            "sig": "__init__(self, initial_capacity=2)",
            "summary": "Allocate fixed backing list [None] * initial_capacity."
          },
          {
            "sig": "append(self, value)",
            "summary": "Double capacity when full, then write at self._size (O(1) amortized)."
          },
          {
            "sig": "__getitem__(self, index)",
            "summary": "O(1) indexed read with 0 <= index < self._size check (raises IndexError)."
          },
          {
            "sig": "__len__(self) / capacity(self)",
            "summary": "Return logical size and allocated backing capacity."
          },
          {
            "sig": "to_list(self)",
            "summary": "Return logical elements [self._data[0..size-1]]."
          }
        ],
        "invariants": [
          "0 <= len(arr) <= arr.capacity() == len(arr._data)",
          "Capacity doubles (2 -> 4 -> 8 -> ...) only when full."
        ]
      },
      "watchDriver": "arr = DynamicArray(2)\narr.append(10)\narr.append(20)\narr.append(30)\narr.append(40)\narr.append(50)\n",
      "watchVar": "arr"
    },
    {
      "id": "dsa-w02-trace-dynarray",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: DynamicArray Cells & Capacity Doubling",
      "q": "Step through Trace It (click **Re-run trace** to replay) to watch real `DynamicArray(2)` cells fill up and double (`2 -> 4 -> 8`) as 5 encoder values are appended. After all 5 `append` calls finish, what are the final `(size, capacity, total_copies)`?",
      "prompt": "Step through Trace It (click **Re-run trace** to replay) to watch real `DynamicArray(2)` cells fill up and double (`2 -> 4 -> 8`) as 5 encoder values are appended. After all 5 `append` calls finish, what are the final `(size, capacity, total_copies)`?",
      "code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._data = [None] * initial_capacity\n        self._size = 0\n        self._capacity = initial_capacity\n        self.copies = 0\n\n    def capacity(self):\n        return self._capacity\n\n    def append(self, val):\n        if self._size == self._capacity:\n            new_cap = self._capacity * 2\n            nxt = [None] * new_cap\n            for i in range(self._size):\n                nxt[i] = self._data[i]\n                self.copies += 1\n            self._data = nxt\n            self._capacity = new_cap\n        self._data[self._size] = val\n        self._size += 1\n",
      "starter_code": "",
      "options": [
        "size=5, capacity=8, copies=6",
        "size=5, capacity=8, copies=5",
        "size=5, capacity=6, copies=6",
        "size=5, capacity=8, copies=10"
      ],
      "skills": [
        "dynamic_array"
      ],
      "prerequisites": [
        "dsa-w02-build-dynarray"
      ],
      "review_prerequisites": [],
      "hints": [
        "Appending `30` triggers resize `2 -> 4` (copies 2 items: 10, 20).",
        "Appending `50` triggers resize `4 -> 8` (copies 4 items: 10, 20, 30, 40). Total copies = 2 + 4 = 6."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "dynamic_array",
      "driver": "arr = DynamicArray(2)\narr.append(10)\narr.append(20)\narr.append(30)\narr.append(40)\narr.append(50)\n",
      "watchDriver": "arr = DynamicArray(2)\narr.append(10)\narr.append(20)\narr.append(30)\narr.append(40)\narr.append(50)\n",
      "watchVar": "arr",
      "maxSteps": 30
    },
    {
      "id": "dsa-w02-measure-append-vs-insert0",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Measure It: Amortized append() vs Expensive insert(0)",
      "prompt": "The starter `reverse_log(readings)` builds a reversed telemetry list by calling `out.insert(0, val)` for every reading — shifting all existing elements on every step (`O(n)` per call -> **O(n^2)** total)!\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve of `insert(0)`.\n2. Rewrite `reverse_log(readings)` using **O(1) amortized** `append()` (looping backwards, or copying and reversing once) so it stays under the estimated operation budget at `n = 320`.\n3. Classify your fast solution's Big-O growth class.",
      "task": "The starter `reverse_log(readings)` builds a reversed telemetry list by calling `out.insert(0, val)` for every reading — shifting all existing elements on every step (`O(n)` per call -> **O(n^2)** total)!\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve of `insert(0)`.\n2. Rewrite `reverse_log(readings)` using **O(1) amortized** `append()` (looping backwards, or copying and reversing once) so it stays under the estimated operation budget at `n = 320`.\n3. Classify your fast solution's Big-O growth class.",
      "skills": [
        "dynamic_array",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w02-trace-dynarray"
      ],
      "review_prerequisites": [],
      "starter": "def reverse_log(readings):\n    # Expensive O(n^2) total: each insert(0) is O(n), repeated n times!\n    out = []\n    for val in readings:\n        out.insert(0, val)\n    return out\n",
      "starter_code": "def reverse_log(readings):\n    # Expensive O(n^2) total: each insert(0) is O(n), repeated n times!\n    out = []\n    for val in readings:\n        out.insert(0, val)\n    return out\n",
      "readOnlyCode": false,
      "sizes": [
        20,
        40,
        80,
        160,
        320
      ],
      "driverTemplate": "readings = list(range(n))\nrev = reverse_log(readings)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Reverses readings without mutating input",
          "expr": "(lambda xs: [reverse_log(xs), xs])([10, 20, 30, 40])"
        },
        {
          "name": "Single item",
          "expr": "reverse_log([99])"
        }
      ],
      "hints": [
        "Loop backwards from `len(readings) - 1` down to `0` and call `out.append(readings[i])`, or copy and call `out.reverse()`.",
        "Remember not to mutate the caller's `readings` list!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Reverses readings without mutating input",
            "expr": "(lambda xs: [reverse_log(xs), xs])([10, 20, 30, 40])"
          },
          {
            "name": "Single item",
            "expr": "reverse_log([99])"
          }
        ]
      },
      "opBudget": {
        "n": 320,
        "maxOps": 12000,
        "label": "O(n) append-based reverse budget at n=320"
      },
      "compareSeries": {
        "label": "n × list.insert(0) — O(n^2) total",
        "code": "def reverse_log(readings):\n    out = []\n    for val in readings:\n        out.insert(0, val)\n    return out\n",
        "driverTemplate": "readings = list(range(n))\nrev = reverse_log(readings)\n"
      }
    },
    {
      "id": "dsa-w02-classes-2",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "PRACTICE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 10,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Python Classes Primer 2: FaultRegistry (set + __len__)",
      "prompt": "Wrap your Week 1 Python `set` skills inside a clean class! Implement `FaultRegistry(initial_codes=None)`:\n- `__init__(self, initial_codes=None)`: use a `None` sentinel default (never `initial_codes=[]`!) and store `self._active = set(initial_codes) if initial_codes is not None else set()`\n- `add(self, code)`: add `code` to `self._active`\n- `clear(self, code)`: safely remove `code` with `.discard(code)` so clearing a missing code never raises `KeyError`\n- `has(self, code)`: return `True` if `code in self._active` (`O(1) expected`), else `False`\n- `__len__(self)`: return the number of active fault codes\n- `all_sorted(self)`: return `sorted(self._active)`",
      "task": "Wrap your Week 1 Python `set` skills inside a clean class! Implement `FaultRegistry(initial_codes=None)`:\n- `__init__(self, initial_codes=None)`: use a `None` sentinel default (never `initial_codes=[]`!) and store `self._active = set(initial_codes) if initial_codes is not None else set()`\n- `add(self, code)`: add `code` to `self._active`\n- `clear(self, code)`: safely remove `code` with `.discard(code)` so clearing a missing code never raises `KeyError`\n- `has(self, code)`: return `True` if `code in self._active` (`O(1) expected`), else `False`\n- `__len__(self)`: return the number of active fault codes\n- `all_sorted(self)`: return `sorted(self._active)`",
      "skills": [
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w02-classes-1"
      ],
      "review_prerequisites": [
        "cp2:adv_funcs"
      ],
      "starter": "class FaultRegistry:\n    def __init__(self, initial_codes=None):\n        # Guard None sentinel; never use a mutable default argument\n        pass\n\n    def add(self, code):\n        pass\n\n    def clear(self, code):\n        pass\n\n    def has(self, code):\n        pass\n\n    def __len__(self):\n        pass\n\n    def all_sorted(self):\n        pass\n",
      "starter_code": "class FaultRegistry:\n    def __init__(self, initial_codes=None):\n        # Guard None sentinel; never use a mutable default argument\n        pass\n\n    def add(self, code):\n        pass\n\n    def clear(self, code):\n        pass\n\n    def has(self, code):\n        pass\n\n    def __len__(self):\n        pass\n\n    def all_sorted(self):\n        pass\n",
      "tests": [
        {
          "name": "Add, check membership, clear safely, and sort",
          "expr": "(lambda r: (r.add('E1'), r.add('E3'), r.clear('E9'), r.clear('E2'), [len(r), r.has('E1'), r.has('E2'), r.all_sorted()])[-1])(FaultRegistry(['E2']))"
        },
        {
          "name": "Separate instances do not share default state",
          "expr": "(lambda a, b: (a.add('X1'), [len(a), len(b), b.all_sorted()])[-1])(FaultRegistry(), FaultRegistry())"
        }
      ],
      "hints": [
        "In `__init__`, check `if initial_codes is None: self._active = set()` else `self._active = set(initial_codes)`.",
        "Use `self._active.discard(code)` inside `clear()` so missing codes are ignored safely."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Add, check membership, clear safely, and sort",
            "expr": "(lambda r: (r.add('E1'), r.add('E3'), r.clear('E9'), r.clear('E2'), [len(r), r.has('E1'), r.has('E2'), r.all_sorted()])[-1])(FaultRegistry(['E2']))"
          },
          {
            "name": "Separate instances do not share default state",
            "expr": "(lambda a, b: (a.add('X1'), [len(a), len(b), b.all_sorted()])[-1])(FaultRegistry(), FaultRegistry())"
          }
        ]
      },
      "tags": [
        "classes_primer"
      ],
      "structureType": "array",
      "classContract": {
        "className": "FaultRegistry",
        "methods": [
          {
            "sig": "__init__(self, initial_codes=None)",
            "summary": "Initialize self._active set safely using None sentinel."
          },
          {
            "sig": "add(self, code) / clear(self, code)",
            "summary": "Add code or discard code safely without KeyError."
          },
          {
            "sig": "has(self, code)",
            "summary": "O(1) expected membership check in self._active."
          },
          {
            "sig": "__len__(self) / all_sorted(self)",
            "summary": "Return active fault count and sorted code list."
          }
        ],
        "invariants": [
          "Each FaultRegistry owns its own independent set on self._active.",
          "clear(code) never raises KeyError for absent fault codes."
        ]
      },
      "watchDriver": "reg = FaultRegistry(['E2'])\nreg.add('E1')\nreg.add('E4')\nreg.clear('E2')\ncodes = reg.all_sorted()\n",
      "watchVar": "codes"
    },
    {
      "id": "dsa-w02-prac-dynarray-pop",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "DynamicArray Edge Cases: pop() & Empty Bounds",
      "prompt": "Extend `DynamicArray` with `pop(self)`:\n- If the array is empty (`self._size == 0`), raise `IndexError('pop from empty DynamicArray')`\n- Decrement `self._size`, save `val = self._data[self._size]`, clear the vacated slot `self._data[self._size] = None` (so no stale reference lingers!), and return `val`.",
      "task": "Extend `DynamicArray` with `pop(self)`:\n- If the array is empty (`self._size == 0`), raise `IndexError('pop from empty DynamicArray')`\n- Decrement `self._size`, save `val = self._data[self._size]`, clear the vacated slot `self._data[self._size] = None` (so no stale reference lingers!), and return `val`.",
      "skills": [
        "dynamic_array"
      ],
      "prerequisites": [
        "dsa-w02-build-dynarray"
      ],
      "review_prerequisites": [],
      "starter": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def append(self, value):\n        if self._size == self._capacity:\n            new_cap = self._capacity * 2\n            nxt = [None] * new_cap\n            for i in range(self._size):\n                nxt[i] = self._data[i]\n            self._data = nxt\n            self._capacity = new_cap\n        self._data[self._size] = value\n        self._size += 1\n\n    def pop(self):\n        # TODO: handle empty IndexError, decrement size, clear slot to None, return value\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def append(self, value):\n        if self._size == self._capacity:\n            new_cap = self._capacity * 2\n            nxt = [None] * new_cap\n            for i in range(self._size):\n                nxt[i] = self._data[i]\n            self._data = nxt\n            self._capacity = new_cap\n        self._data[self._size] = value\n        self._size += 1\n\n    def pop(self):\n        # TODO: handle empty IndexError, decrement size, clear slot to None, return value\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "tests": [
        {
          "name": "Pop returns last and clears slot",
          "expr": "(lambda a: (a.append(10), a.append(20), [a.pop(), len(a), a._data[1], a.to_list()])[-1])(DynamicArray(2))"
        },
        {
          "name": "Pop single element to empty",
          "expr": "(lambda a: (a.append('X'), [a.pop(), len(a), a.to_list()])[-1])(DynamicArray(2))"
        }
      ],
      "hints": [
        "Decrement `self._size -= 1` first, grab `val = self._data[self._size]`, then assign `self._data[self._size] = None`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Pop returns last and clears slot",
            "expr": "(lambda a: (a.append(10), a.append(20), [a.pop(), len(a), a._data[1], a.to_list()])[-1])(DynamicArray(2))"
          },
          {
            "name": "Pop single element to empty",
            "expr": "(lambda a: (a.append('X'), [a.pop(), len(a), a.to_list()])[-1])(DynamicArray(2))"
          }
        ]
      },
      "structureType": "dynamic_array",
      "classContract": {
        "className": "DynamicArray",
        "methods": [
          {
            "sig": "append(self, value)",
            "summary": "Append with capacity doubling (O(1) amortized)."
          },
          {
            "sig": "pop(self)",
            "summary": "Remove & return last item in O(1), clearing vacated slot to None; raise IndexError if empty."
          },
          {
            "sig": "__len__(self) / capacity(self) / to_list(self)",
            "summary": "Logical size, allocated capacity, and active elements."
          }
        ],
        "invariants": [
          "All slots at index >= self._size hold None.",
          "Popping an empty DynamicArray raises IndexError."
        ]
      },
      "watchDriver": "arr = DynamicArray(2)\narr.append('S1')\narr.append('S2')\narr.append('S3')\nlast = arr.pop()\n",
      "watchVar": "arr"
    },
    {
      "id": "dsa-w02-concept-amortized",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Why Capacity Doubling Gives O(1) Amortized Append",
      "q": "Why does doubling capacity on resize give **O(1) amortized** per `append`, whereas increasing capacity by `+1` each time gives **O(n^2)** total for `n` appends?",
      "prompt": "Why does doubling capacity on resize give **O(1) amortized** per `append`, whereas increasing capacity by `+1` each time gives **O(n^2)** total for `n` appends?",
      "code": "",
      "starter_code": "",
      "options": [
        "Doubling spreads O(k) copies over k future free appends (total copies < 2n), whereas +1 copies on every single append (1+2+...+n-1)",
        "Doubling never copies existing elements when allocating a bigger array",
        "Growing by +1 uses more memory than doubling, which makes CPU caches slower",
        "Python lists cannot resize by +1 because their length must always be a power of 2"
      ],
      "skills": [
        "dynamic_array",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w02-trace-dynarray"
      ],
      "review_prerequisites": [],
      "hints": [
        "Sum the geometric series of copies across `n` appends when doubling: `1 + 2 + 4 + ... <= 2n - 2 < 2n` (fewer than 2 copies per append on average).",
        "Sum the arithmetic series of copies when growing by `+1`: `1 + 2 + 3 + ... + (n - 1) = n(n - 1)/2` -> O(n^2)."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w02-prac-trace-bounds",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Broken DynamicArray Resize",
      "prompt": "Click **Trace My Code** to watch this buggy `DynamicArray` resize when the 3rd element arrives — notice that slots 0 and 1 turn into `None` after doubling!\n\nFix `_resize()` so all existing elements are copied into the new backing array cleanly.",
      "task": "Click **Trace My Code** to watch this buggy `DynamicArray` resize when the 3rd element arrives — notice that slots 0 and 1 turn into `None` after doubling!\n\nFix `_resize()` so all existing elements are copied into the new backing array cleanly.",
      "structureType": "dynamic_array",
      "starter": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def capacity(self):\n        return self._capacity\n\n    def _resize(self, new_cap):\n        # BUG: allocates fresh array without copying existing elements!\n        self._data = [None] * new_cap\n        self._capacity = new_cap\n\n    def append(self, value):\n        if self._size == self._capacity:\n            self._resize(self._capacity * 2)\n        self._data[self._size] = value\n        self._size += 1\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def capacity(self):\n        return self._capacity\n\n    def _resize(self, new_cap):\n        # BUG: allocates fresh array without copying existing elements!\n        self._data = [None] * new_cap\n        self._capacity = new_cap\n\n    def append(self, value):\n        if self._size == self._capacity:\n            self._resize(self._capacity * 2)\n        self._data[self._size] = value\n        self._size += 1\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "driver": "arr = DynamicArray(2)\narr.append(10)\narr.append(20)\narr.append(30)\n",
      "watchDriver": "arr = DynamicArray(2)\narr.append(10)\narr.append(20)\narr.append(30)\n",
      "watchVar": "arr",
      "maxSteps": 40,
      "skills": [
        "dynamic_array",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w02-build-dynarray"
      ],
      "review_prerequisites": [],
      "tests": [
        {
          "name": "Preserves elements across first resize",
          "expr": "(lambda a: (a.append(10), a.append(20), a.append(30), [a.to_list(), a.capacity()])[-1])(DynamicArray(2))"
        }
      ],
      "hints": [
        "Create `new_data = [None] * new_cap`, copy `self._data[0..self._size-1]` into `new_data`, then assign `self._data = new_data`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Preserves elements across first resize",
            "expr": "(lambda a: (a.append(10), a.append(20), a.append(30), [a.to_list(), a.capacity()])[-1])(DynamicArray(2))"
          }
        ]
      }
    },
    {
      "id": "dsa-w02-chal-beat-plus1",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: Capacity Doubling vs +1 Growth",
      "prompt": "The starter `DynamicArray` resizes by `self._capacity + 1` whenever it fills up, forcing a full copy on every append — **O(n^2)** total!\n\n1. Click **Run & Measure** to watch the `+1` estimated operation cost (PyQuest cost model) curve climb quadratically.\n2. Upgrade `append` to **double** capacity (`self._capacity * 2`) so appending `n = 200` items stays under the estimated operation budget.\n3. Classify the total growth class of `n` appends with doubling.",
      "task": "The starter `DynamicArray` resizes by `self._capacity + 1` whenever it fills up, forcing a full copy on every append — **O(n^2)** total!\n\n1. Click **Run & Measure** to watch the `+1` estimated operation cost (PyQuest cost model) curve climb quadratically.\n2. Upgrade `append` to **double** capacity (`self._capacity * 2`) so appending `n = 200` items stays under the estimated operation budget.\n3. Classify the total growth class of `n` appends with doubling.",
      "skills": [
        "dynamic_array",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w02-build-dynarray"
      ],
      "review_prerequisites": [],
      "starter": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n\n    def append(self, value):\n        if self._size == self._capacity:\n            # Slow O(n^2) strategy: grows by only +1!\n            self._resize(self._capacity + 1)\n        self._data[self._size] = value\n        self._size += 1\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n\n    def append(self, value):\n        if self._size == self._capacity:\n            # Slow O(n^2) strategy: grows by only +1!\n            self._resize(self._capacity + 1)\n        self._data[self._size] = value\n        self._size += 1\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "readOnlyCode": false,
      "sizes": [
        25,
        50,
        100,
        200
      ],
      "driverTemplate": "arr = DynamicArray(2)\nfor i in range(n):\n    arr.append(i)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Preserves appended values",
          "expr": "(lambda a: ([a.append(x) for x in [5, 10, 15, 20, 25]], a.to_list())[-1])(DynamicArray(2))"
        }
      ],
      "hints": [
        "Change `self._resize(self._capacity + 1)` to `self._resize(self._capacity * 2)`.",
        "With doubling, `n` appends perform O(n) total operations (`O(1) amortized` per append)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Preserves appended values",
            "expr": "(lambda a: ([a.append(x) for x in [5, 10, 15, 20, 25]], a.to_list())[-1])(DynamicArray(2))"
          }
        ]
      },
      "opBudget": {
        "n": 200,
        "maxOps": 25000,
        "label": "O(n) doubling-growth budget at n=200"
      },
      "compareSeries": {
        "label": "+1 Resize O(n^2)",
        "code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n    def append(self, value):\n        if self._size == self._capacity:\n            self._resize(self._capacity + 1)\n        self._data[self._size] = value\n        self._size += 1\n",
        "driverTemplate": "arr = DynamicArray(2)\nfor i in range(n):\n    arr.append(i)\n"
      }
    },
    {
      "id": "dsa-w02-chal-insert-at",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "DynamicArray.insert_at & Shift Counter",
      "prompt": "Implement `insert_at(self, index, value)` and `remove_at(self, index)` on `DynamicArray`, counting every shifted element in `self.shifts`:\n- `insert_at(index, value)`: valid `0 <= index <= self._size` else raise `IndexError`; double capacity if full; shift elements `self._size - 1` down to `index` right by 1 (counting `moved` shifts and adding to `self.shifts`); place `value` at `index`; increment `self._size`; return `moved` (number of elements shifted).\n- `remove_at(index)`: valid `0 <= index < self._size` else raise `IndexError`; save removed item; shift elements `index + 1` up to `self._size - 1` left by 1 (incrementing `self.shifts` once per moved element); decrement `self._size`; set vacated tail slot to `None`; return removed item.",
      "task": "Implement `insert_at(self, index, value)` and `remove_at(self, index)` on `DynamicArray`, counting every shifted element in `self.shifts`:\n- `insert_at(index, value)`: valid `0 <= index <= self._size` else raise `IndexError`; double capacity if full; shift elements `self._size - 1` down to `index` right by 1 (counting `moved` shifts and adding to `self.shifts`); place `value` at `index`; increment `self._size`; return `moved` (number of elements shifted).\n- `remove_at(index)`: valid `0 <= index < self._size` else raise `IndexError`; save removed item; shift elements `index + 1` up to `self._size - 1` left by 1 (incrementing `self.shifts` once per moved element); decrement `self._size`; set vacated tail slot to `None`; return removed item.",
      "skills": [
        "dynamic_array"
      ],
      "prerequisites": [
        "dsa-w02-build-dynarray"
      ],
      "review_prerequisites": [],
      "starter": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.shifts = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n\n    def insert_at(self, index, value):\n        pass\n\n    def remove_at(self, index):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.shifts = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n\n    def insert_at(self, index, value):\n        pass\n\n    def remove_at(self, index):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "tests": [
        {
          "name": "Insert at end shifts 0, insert at front shifts all",
          "expr": "(lambda a: (a.insert_at(0, 10), a.insert_at(1, 20), a.insert_at(2, 30), [a.insert_at(0, 5), a.to_list(), a.shifts])[-1])(DynamicArray(2))"
        },
        {
          "name": "Remove at front shifts left & clears tail",
          "expr": "(lambda a: (a.insert_at(0, 'A'), a.insert_at(1, 'B'), a.insert_at(2, 'C'), [a.remove_at(0), a.to_list(), a.shifts, a._data[2]])[-1])(DynamicArray(4))"
        }
      ],
      "hints": [
        "In `insert_at`, loop backwards (`range(self._size, index, -1)`) so you do not overwrite elements before moving them!",
        "In `remove_at`, loop forwards (`range(index, self._size - 1)`), then decrement `self._size` and clear `self._data[self._size] = None`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Insert at end shifts 0, insert at front shifts all",
            "expr": "(lambda a: (a.insert_at(0, 10), a.insert_at(1, 20), a.insert_at(2, 30), [a.insert_at(0, 5), a.to_list(), a.shifts])[-1])(DynamicArray(2))"
          },
          {
            "name": "Remove at front shifts left & clears tail",
            "expr": "(lambda a: (a.insert_at(0, 'A'), a.insert_at(1, 'B'), a.insert_at(2, 'C'), [a.remove_at(0), a.to_list(), a.shifts, a._data[2]])[-1])(DynamicArray(4))"
          }
        ]
      },
      "structureType": "dynamic_array",
      "classContract": {
        "className": "DynamicArray",
        "methods": [
          {
            "sig": "insert_at(self, index, value)",
            "summary": "Insert at 0..size, shifting right, updating self.shifts, returning shift count."
          },
          {
            "sig": "remove_at(self, index)",
            "summary": "Remove at 0..size-1, shifting left, clearing tail slot, updating self.shifts."
          },
          {
            "sig": "to_list(self) / __len__(self) / capacity(self)",
            "summary": "Logical items, size, and capacity."
          }
        ],
        "invariants": [
          "insert_at(size, val) performs 0 shifts; insert_at(0, val) performs size shifts.",
          "remove_at(size - 1) performs 0 shifts; remove_at(0) performs size - 1 shifts."
        ]
      },
      "watchDriver": "arr = DynamicArray(4)\narr.insert_at(0, 'B')\narr.insert_at(1, 'C')\narr.insert_at(0, 'A')\narr.remove_at(1)\n",
      "watchVar": "arr"
    },
    {
      "id": "dsa-w02-chk",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 2 Checkpoint · Python Classes & DynamicArray",
      "prompt": "Complete Week 2 Checkpoint. Each variant pairs conceptual checks on classes, doubling copy math, and `insert(0)` with a hidden-test class implementation from Week 2 CORE.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "classes_primer",
        "dynamic_array",
        "benchmark"
      ],
      "prerequisites": [
        "dsa_w01_measure"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w02-chk-v0-q1",
              "course_id": "dsa",
              "week": 2,
              "w": 2,
              "topic": "dsa_w02_arrays",
              "topicId": "dsa_w02_arrays",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Cost of list.insert(0, x)",
              "q": "What is the worst-case time complexity of a single `list.insert(0, x)` call on a Python list of length `n`?",
              "prompt": "What is the worst-case time complexity of a single `list.insert(0, x)` call on a Python list of length `n`?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n)",
                "O(1)",
                "O(log n)",
                "O(n log n)",
                "O(n^2)"
              ],
              "skills": [
                "dynamic_array",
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
              "id": "dsa-w02-chk-v0-q2",
              "course_id": "dsa",
              "week": 2,
              "w": 2,
              "topic": "dsa_w02_arrays",
              "topicId": "dsa_w02_arrays",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Doubling Capacity Prediction",
              "q": "A `DynamicArray` starts with `initial_capacity = 2` and doubles whenever full. What does `arr.capacity()` return after 9 `append` calls?",
              "prompt": "A `DynamicArray` starts with `initial_capacity = 2` and doubles whenever full. What does `arr.capacity()` return after 9 `append` calls?",
              "code": "# Start: capacity() == 2\n# After 2 items: capacity() == 2\n# After 3 items: capacity() == 4\n# After 9 items: capacity() == ?\n",
              "starter_code": "",
              "options": [
                "16",
                "10",
                "9",
                "8"
              ],
              "skills": [
                "dynamic_array"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w02-chk-v0-c1",
              "course_id": "dsa",
              "week": 2,
              "w": 2,
              "topic": "dsa_w02_arrays",
              "topicId": "dsa_w02_arrays",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build DynamicArray Core",
              "prompt": "Implement `DynamicArray(initial_capacity=2)` with doubling `append(self, value)`, bounds-checked `__getitem__(self, index)` (raising `IndexError`), `__len__(self)`, and plain `capacity(self)` method.",
              "task": "Implement `DynamicArray(initial_capacity=2)` with doubling `append(self, value)`, bounds-checked `__getitem__(self, index)` (raising `IndexError`), `__len__(self)`, and plain `capacity(self)` method.",
              "skills": [
                "dynamic_array",
                "classes_primer"
              ],
              "starter": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def append(self, value):\n        pass\n\n    def __getitem__(self, index):\n        pass\n",
              "starter_code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def append(self, value):\n        pass\n\n    def __getitem__(self, index):\n        pass\n",
              "tests": [
                {
                  "name": "Doubles capacity on growth and supports indexing",
                  "expr": "(lambda a: ([a.append(x) for x in [1, 2, 3, 4, 5]], [len(a), a.capacity(), a[0], a[4]])[-1])(DynamicArray(2))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Doubles capacity on growth and supports indexing",
                    "expr": "(lambda a: ([a.append(x) for x in [1, 2, 3, 4, 5]], [len(a), a.capacity(), a[0], a[4]])[-1])(DynamicArray(2))"
                  }
                ]
              },
              "structureType": "dynamic_array"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w02-chk-v1-q1",
              "course_id": "dsa",
              "week": 2,
              "w": 2,
              "topic": "dsa_w02_arrays",
              "topicId": "dsa_w02_arrays",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Doubling Copy Total Across n Appends",
              "q": "When a `DynamicArray` doubles its capacity whenever full, how many element copies happen in total across `n` appends (and what is the amortized cost per append)?",
              "prompt": "When a `DynamicArray` doubles its capacity whenever full, how many element copies happen in total across `n` appends (and what is the amortized cost per append)?",
              "code": "",
              "starter_code": "",
              "options": [
                "Fewer than 2n total copies -> O(1) amortized per append",
                "Roughly n^2 / 2 total copies -> O(n) amortized per append",
                "Zero copies because Python lists never move memory",
                "Exactly n log n total copies -> O(log n) amortized per append"
              ],
              "skills": [
                "dynamic_array",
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
              "id": "dsa-w02-chk-v1-q2",
              "course_id": "dsa",
              "week": 2,
              "w": 2,
              "topic": "dsa_w02_arrays",
              "topicId": "dsa_w02_arrays",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Purpose of self in Instance Methods",
              "q": "Why must every instance method on a Python class accept `self` as its first parameter?",
              "prompt": "Why must every instance method on a Python class accept `self` as its first parameter?",
              "code": "",
              "starter_code": "",
              "options": [
                "Python passes the specific object instance as `self` so the method can read and update that object's attributes",
                "Without `self`, Python converts the class into a dictionary",
                "`self` is only required inside `__init__` and forbidden in other methods",
                "`self` automatically locks all instance attributes as read-only"
              ],
              "skills": [
                "classes_primer"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w02-chk-v1-c1",
              "course_id": "dsa",
              "week": 2,
              "w": 2,
              "topic": "dsa_w02_arrays",
              "topicId": "dsa_w02_arrays",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build SensorReading Class",
              "prompt": "Implement `SensorReading(sensor_id, value, unit='deg')` with `__init__`, `is_above(self, limit)` (`True` strictly when `self.value > limit`), and `__repr__(self)` returning `f\"SensorReading({self.sensor_id}, {self.value}, {self.unit})\"`.",
              "task": "Implement `SensorReading(sensor_id, value, unit='deg')` with `__init__`, `is_above(self, limit)` (`True` strictly when `self.value > limit`), and `__repr__(self)` returning `f\"SensorReading({self.sensor_id}, {self.value}, {self.unit})\"`.",
              "skills": [
                "classes_primer"
              ],
              "starter": "class SensorReading:\n    def __init__(self, sensor_id, value, unit=\"deg\"):\n        pass\n\n    def is_above(self, limit):\n        pass\n\n    def __repr__(self):\n        pass\n",
              "starter_code": "class SensorReading:\n    def __init__(self, sensor_id, value, unit=\"deg\"):\n        pass\n\n    def is_above(self, limit):\n        pass\n\n    def __repr__(self):\n        pass\n",
              "tests": [
                {
                  "name": "Attributes, threshold check, and repr",
                  "expr": "(lambda r: [r.sensor_id, r.value, r.unit, r.is_above(50.0), r.is_above(80.0), repr(r)])(SensorReading('T4', 75.5, 'C'))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Attributes, threshold check, and repr",
                    "expr": "(lambda r: [r.sensor_id, r.value, r.unit, r.is_above(50.0), r.is_above(80.0), repr(r)])(SensorReading('T4', 75.5, 'C'))"
                  }
                ]
              },
              "structureType": "array"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w02-chk-v2-q1",
              "course_id": "dsa",
              "week": 2,
              "w": 2,
              "topic": "dsa_w02_arrays",
              "topicId": "dsa_w02_arrays",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Indexed Array Read Complexity",
              "q": "What is the time complexity of reading `arr[i]` on a Python `list` or `DynamicArray` of `n` elements?",
              "prompt": "What is the time complexity of reading `arr[i]` on a Python `list` or `DynamicArray` of `n` elements?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(1)",
                "O(log n)",
                "O(n)",
                "O(n^2)"
              ],
              "skills": [
                "dynamic_array",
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
              "id": "dsa-w02-chk-v2-q2",
              "course_id": "dsa",
              "week": 2,
              "w": 2,
              "topic": "dsa_w02_arrays",
              "topicId": "dsa_w02_arrays",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Dunder __len__ & __getitem__ Trace",
              "q": "What does this buffer class print?",
              "prompt": "What does this buffer class print?",
              "code": "class MiniBuf:\n    def __init__(self, xs):\n        self._xs = list(xs)\n    def __len__(self):\n        return len(self._xs)\n    def __getitem__(self, i):\n        return self._xs[i]\n\nb = MiniBuf([4, 8, 12])\nprint(len(b), b[1])\n",
              "starter_code": "",
              "options": [
                "3 8",
                "3 4",
                "2 8",
                "TypeError"
              ],
              "skills": [
                "classes_primer"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w02-chk-v2-c1",
              "course_id": "dsa",
              "week": 2,
              "w": 2,
              "topic": "dsa_w02_arrays",
              "topicId": "dsa_w02_arrays",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build DynamicArray with Resizes & to_list",
              "prompt": "Implement `DynamicArray(initial_capacity=2)` with doubling `append(self, value)` incrementing `self.resizes`, bounds-checked `__getitem__(self, index)` (raising `IndexError`), `__len__(self)`, `capacity(self)`, and `to_list(self)`.",
              "task": "Implement `DynamicArray(initial_capacity=2)` with doubling `append(self, value)` incrementing `self.resizes`, bounds-checked `__getitem__(self, index)` (raising `IndexError`), `__len__(self)`, `capacity(self)`, and `to_list(self)`.",
              "skills": [
                "dynamic_array",
                "classes_primer"
              ],
              "starter": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.resizes = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def append(self, value):\n        pass\n\n    def __getitem__(self, index):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
              "starter_code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.resizes = 0\n\n    def __len__(self):\n        return self._size\n\n    def capacity(self):\n        return self._capacity\n\n    def append(self, value):\n        pass\n\n    def __getitem__(self, index):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
              "tests": [
                {
                  "name": "Append, resize count, indexing, and to_list",
                  "expr": "(lambda a: (a.append(1), a.append(2), a.append(3), [len(a), a.capacity(), a.resizes, a[2], a.to_list()])[-1])(DynamicArray(2))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Append, resize count, indexing, and to_list",
                    "expr": "(lambda a: (a.append(1), a.append(2), a.append(3), [len(a), a.capacity(), a.resizes, a[2], a.to_list()])[-1])(DynamicArray(2))"
                  }
                ]
              },
              "structureType": "dynamic_array"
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
      "id": "dsa-w03-build-linked-list",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: Node & Singly LinkedList Core",
      "prompt": "Implement a singly linked list from scratch using `Node` objects:\n- `Node(value, next_node=None)`: stores `self.value = value` and `self.next = next_node`\n- `LinkedList`: starts with `self.head = None` and `self._size = 0`\n  - `prepend(self, value)`: insert a new `Node` at `self.head` in **O(1)**\n  - `append(self, value)`: walk to the tail (or set `self.head` if empty) and link a new `Node` in **O(n)**\n  - `contains(self, value)`: walk pointers and return `True` if `value` is in the chain, else `False`\n  - `pop_head(self)`: remove and return `self.head.value` in **O(1)**, or return `None` when empty\n  - `to_list(self)` and `__len__(self)`\n\nClick **Watch My Object** to see your real `head` and `.next` pointer chain!",
      "task": "Implement a singly linked list from scratch using `Node` objects:\n- `Node(value, next_node=None)`: stores `self.value = value` and `self.next = next_node`\n- `LinkedList`: starts with `self.head = None` and `self._size = 0`\n  - `prepend(self, value)`: insert a new `Node` at `self.head` in **O(1)**\n  - `append(self, value)`: walk to the tail (or set `self.head` if empty) and link a new `Node` in **O(n)**\n  - `contains(self, value)`: walk pointers and return `True` if `value` is in the chain, else `False`\n  - `pop_head(self)`: remove and return `self.head.value` in **O(1)**, or return `None` when empty\n  - `to_list(self)` and `__len__(self)`\n\nClick **Watch My Object** to see your real `head` and `.next` pointer chain!",
      "skills": [
        "linked_list",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa_w02_arrays"
      ],
      "review_prerequisites": [
        "cp1:loops",
        "cp2:contracts"
      ],
      "starter": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        pass\n\n    def append(self, value):\n        pass\n\n    def contains(self, value):\n        pass\n\n    def pop_head(self):\n        pass\n\n    def to_list(self):\n        pass\n",
      "starter_code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        pass\n\n    def append(self, value):\n        pass\n\n    def contains(self, value):\n        pass\n\n    def pop_head(self):\n        pass\n\n    def to_list(self):\n        pass\n",
      "tests": [
        {
          "name": "Prepend, append, contains, and pop_head",
          "expr": "(lambda l: (l.prepend('B'), l.prepend('A'), l.append('C'), [len(l), l.contains('C'), l.pop_head(), l.to_list(), len(l)])[-1])(LinkedList())"
        },
        {
          "name": "Append on empty and pop_head on empty returns None",
          "expr": "(lambda l: [l.pop_head(), l.append(10), l.to_list(), l.pop_head(), l.pop_head()])(LinkedList())"
        }
      ],
      "hints": [
        "In `prepend`, point the new node's `.next` to the old `self.head` BEFORE updating `self.head`: `self.head = Node(value, self.head)`.",
        "In `pop_head`, check `if self.head is None: return None`, save `val = self.head.value`, advance `self.head = self.head.next`, and decrement `self._size`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Prepend, append, contains, and pop_head",
            "expr": "(lambda l: (l.prepend('B'), l.prepend('A'), l.append('C'), [len(l), l.contains('C'), l.pop_head(), l.to_list(), len(l)])[-1])(LinkedList())"
          },
          {
            "name": "Append on empty and pop_head on empty returns None",
            "expr": "(lambda l: [l.pop_head(), l.append(10), l.to_list(), l.pop_head(), l.pop_head()])(LinkedList())"
          }
        ]
      },
      "structureType": "linked_list",
      "classContract": {
        "className": "LinkedList",
        "methods": [
          {
            "sig": "Node(value, next_node=None)",
            "summary": "Stores value and next pointer."
          },
          {
            "sig": "prepend(self, value) / append(self, value)",
            "summary": "Insert at head in O(1) or walk to tail in O(n)."
          },
          {
            "sig": "contains(self, value) / pop_head(self)",
            "summary": "Search chain in O(n); pop head in O(1) returning None when empty."
          },
          {
            "sig": "to_list(self) / __len__(self)",
            "summary": "Traverse head -> next pointers and report size."
          }
        ],
        "invariants": [
          "Last node's .next is always None.",
          "len(ll) equals the number of reachable nodes from self.head."
        ]
      },
      "watchDriver": "ll = LinkedList()\nll.prepend('GRIP')\nll.prepend('SCAN')\nll.append('LIFT')\n",
      "watchVar": "ll"
    },
    {
      "id": "dsa-w03-trace-pointers",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Broken Head Pointer Rewire",
      "prompt": "Click **Trace My Code** to watch this buggy `LinkedList.prepend()` execute live in Trace It! Because it overwrites `self.head` WITHOUT linking `new_node.next = self.head` first, the previous nodes vanish into thin air.\n\nFix `prepend()` so the new node links to the existing chain before updating `self.head`, then click **Trace My Code** again to see all three nodes linked.",
      "task": "Click **Trace My Code** to watch this buggy `LinkedList.prepend()` execute live in Trace It! Because it overwrites `self.head` WITHOUT linking `new_node.next = self.head` first, the previous nodes vanish into thin air.\n\nFix `prepend()` so the new node links to the existing chain before updating `self.head`, then click **Trace My Code** again to see all three nodes linked.",
      "structureType": "linked_list",
      "starter": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def prepend(self, value):\n        # BUG: drops the existing chain!\n        self.head = Node(value)\n        self._size += 1\n\n    def to_list(self):\n        out = []\n        cur = self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def prepend(self, value):\n        # BUG: drops the existing chain!\n        self.head = Node(value)\n        self._size += 1\n\n    def to_list(self):\n        out = []\n        cur = self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "driver": "ll = LinkedList()\nll.prepend('WP3')\nll.prepend('WP2')\nll.prepend('WP1')\n",
      "watchDriver": "ll = LinkedList()\nll.prepend('WP3')\nll.prepend('WP2')\nll.prepend('WP1')\n",
      "watchVar": "ll",
      "maxSteps": 40,
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-build-linked-list"
      ],
      "review_prerequisites": [],
      "tests": [
        {
          "name": "Prepending 3 items keeps all 3 linked",
          "expr": "(lambda l: (l.prepend('WP3'), l.prepend('WP2'), l.prepend('WP1'), l.to_list())[-1])(LinkedList())"
        }
      ],
      "hints": [
        "Connect `new_node.next = self.head` (or pass `self.head` to `Node(value, self.head)`) before reassigning `self.head`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Prepending 3 items keeps all 3 linked",
            "expr": "(lambda l: (l.prepend('WP3'), l.prepend('WP2'), l.prepend('WP1'), l.to_list())[-1])(LinkedList())"
          }
        ]
      }
    },
    {
      "id": "dsa-w03-build-robot-trail",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: RobotTrail (Record, Undo & Delete Waypoints)",
      "prompt": "A mobile robot stores recent poses in a linked undo trail (`RobotTrail`). Implement:\n- `Node(value, next_node=None)`\n- `RobotTrail`: `self.head = None`, `self._size = 0`\n  - `record(self, pose)`: prepend newest pose at `self.head` in **O(1)**\n  - `undo(self)`: remove and return the newest pose at `self.head` in **O(1)**, or return `None` when empty\n  - `delete_waypoint(self, pose)`: remove the **first** node matching `pose` (handling empty list, head, middle, tail, and missing pose), decrement `self._size`, and return `True` if removed else `False`\n  - `to_list(self)` and `__len__(self)`",
      "task": "A mobile robot stores recent poses in a linked undo trail (`RobotTrail`). Implement:\n- `Node(value, next_node=None)`\n- `RobotTrail`: `self.head = None`, `self._size = 0`\n  - `record(self, pose)`: prepend newest pose at `self.head` in **O(1)**\n  - `undo(self)`: remove and return the newest pose at `self.head` in **O(1)**, or return `None` when empty\n  - `delete_waypoint(self, pose)`: remove the **first** node matching `pose` (handling empty list, head, middle, tail, and missing pose), decrement `self._size`, and return `True` if removed else `False`\n  - `to_list(self)` and `__len__(self)`",
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-trace-pointers"
      ],
      "review_prerequisites": [],
      "starter": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass RobotTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def record(self, pose):\n        self.head = Node(pose, self.head)\n        self._size += 1\n\n    def undo(self):\n        pass\n\n    def delete_waypoint(self, pose):\n        pass\n\n    def to_list(self):\n        out = []\n        cur = self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass RobotTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def record(self, pose):\n        self.head = Node(pose, self.head)\n        self._size += 1\n\n    def undo(self):\n        pass\n\n    def delete_waypoint(self, pose):\n        pass\n\n    def to_list(self):\n        out = []\n        cur = self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "tests": [
        {
          "name": "Record, delete middle waypoint, and undo",
          "expr": "(lambda t: (t.record('DOCK'), t.record('BAY2'), t.record('TURN'), [t.delete_waypoint('BAY2'), t.undo(), t.to_list(), len(t)])[-1])(RobotTrail())"
        },
        {
          "name": "Delete head, tail, and missing cleanly",
          "expr": "(lambda t: (t.record('C'), t.record('B'), t.record('A'), [t.delete_waypoint('A'), t.delete_waypoint('C'), t.delete_waypoint('Z'), t.to_list(), len(t)])[-1])(RobotTrail())"
        }
      ],
      "hints": [
        "Track two pointers while walking in `delete_waypoint`: `prev = None` and `cur = self.head`.",
        "When `cur.value == pose`, check `if prev is None:` (deleting head) vs `prev.next = cur.next` (middle/tail)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Record, delete middle waypoint, and undo",
            "expr": "(lambda t: (t.record('DOCK'), t.record('BAY2'), t.record('TURN'), [t.delete_waypoint('BAY2'), t.undo(), t.to_list(), len(t)])[-1])(RobotTrail())"
          },
          {
            "name": "Delete head, tail, and missing cleanly",
            "expr": "(lambda t: (t.record('C'), t.record('B'), t.record('A'), [t.delete_waypoint('A'), t.delete_waypoint('C'), t.delete_waypoint('Z'), t.to_list(), len(t)])[-1])(RobotTrail())"
          }
        ]
      },
      "structureType": "linked_list",
      "classContract": {
        "className": "RobotTrail",
        "methods": [
          {
            "sig": "record(self, pose)",
            "summary": "Insert newest pose at head in O(1)."
          },
          {
            "sig": "undo(self)",
            "summary": "Remove & return newest pose in O(1), or None when empty."
          },
          {
            "sig": "delete_waypoint(self, pose)",
            "summary": "Unlink first matching node; return True if removed, False otherwise."
          },
          {
            "sig": "to_list(self) / __len__(self)",
            "summary": "Return poses in chain order and current length."
          }
        ],
        "invariants": [
          "Deleting head updates self.head = self.head.next.",
          "Deleting a non-head node updates prev.next = cur.next without breaking the tail."
        ]
      },
      "watchDriver": "trail = RobotTrail()\ntrail.record('DOCK')\ntrail.record('BAY2')\ntrail.record('TURN')\ntrail.delete_waypoint('BAY2')\n",
      "watchVar": "trail"
    },
    {
      "id": "dsa-w03-predict-lost-pointer",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "predict",
      "activity_family": "quiz",
      "kind": "predict",
      "title": "Pointer Order Trap: Self-Cycle vs Clean Splice",
      "q": "Suppose `a -> b -> c -> None` is a linked list and `x = Node('X')`. A student writes the splice in the WRONG order:\n```python\na.next = x\nx.next = a.next\n```\nWhat happens to the linked list?",
      "prompt": "Suppose `a -> b -> c -> None` is a linked list and `x = Node('X')`. A student writes the splice in the WRONG order:\n```python\na.next = x\nx.next = a.next\n```\nWhat happens to the linked list?",
      "code": "# Initial: a -> b -> c -> None\na.next = x\nx.next = a.next\n",
      "starter_code": "",
      "options": [
        "x.next points back to x (an infinite self-cycle) and b -> c is lost",
        "x is inserted cleanly between a and b: a -> x -> b -> c",
        "x replaces c at the tail: a -> b -> x",
        "Python raises a PointerOrderError immediately"
      ],
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-build-linked-list"
      ],
      "review_prerequisites": [],
      "hints": [
        "After line 1 (`a.next = x`), what object does `a.next` refer to on line 2?",
        "Line 2 evaluates `x.next = x`!"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w03-prac-edge-delete",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Edge Cases: LinkedList delete() & delete_all()",
      "prompt": "Implement two linked-list deletion methods on `LinkedList`:\n- `delete(self, value)`: remove the first node where `cur.value == value`, decrement `self._size`, and return `True` (or `False` if absent)\n- `delete_all(self, value)`: remove **every** node whose `.value == value` (including consecutive matches at head or tail), update `self._size`, and return how many nodes were removed.",
      "task": "Implement two linked-list deletion methods on `LinkedList`:\n- `delete(self, value)`: remove the first node where `cur.value == value`, decrement `self._size`, and return `True` (or `False` if absent)\n- `delete_all(self, value)`: remove **every** node whose `.value == value` (including consecutive matches at head or tail), update `self._size`, and return how many nodes were removed.",
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-build-robot-trail"
      ],
      "review_prerequisites": [],
      "starter": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n        self._size += 1\n\n    def delete(self, value):\n        pass\n\n    def delete_all(self, value):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n        self._size += 1\n\n    def delete(self, value):\n        pass\n\n    def delete_all(self, value):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "tests": [
        {
          "name": "Consecutive matches at head & tail",
          "expr": "(lambda l: ([l.prepend(x) for x in [2, 1, 2, 2, 3, 2]], [l.delete_all(2), l.to_list(), len(l)])[-1])(LinkedList())"
        },
        {
          "name": "Single delete removes first match only",
          "expr": "(lambda l: ([l.prepend(x) for x in ['A', 'B', 'A']], [l.delete('A'), l.to_list(), len(l)])[-1])(LinkedList())"
        }
      ],
      "hints": [
        "In `delete_all`, advance `while self.head is not None and self.head.value == value:` first for consecutive head matches.",
        "When deleting `cur.next`, do NOT advance `cur = cur.next` in that iteration — the new `cur.next` might also match!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Consecutive matches at head & tail",
            "expr": "(lambda l: ([l.prepend(x) for x in [2, 1, 2, 2, 3, 2]], [l.delete_all(2), l.to_list(), len(l)])[-1])(LinkedList())"
          },
          {
            "name": "Single delete removes first match only",
            "expr": "(lambda l: ([l.prepend(x) for x in ['A', 'B', 'A']], [l.delete('A'), l.to_list(), len(l)])[-1])(LinkedList())"
          }
        ]
      },
      "structureType": "linked_list",
      "classContract": {
        "className": "LinkedList",
        "methods": [
          {
            "sig": "prepend(self, value)",
            "summary": "Insert value at head."
          },
          {
            "sig": "delete(self, value)",
            "summary": "Delete first occurrence of value; return True/False."
          },
          {
            "sig": "delete_all(self, value)",
            "summary": "Delete all occurrences of value; return removed count."
          },
          {
            "sig": "to_list(self) / __len__(self)",
            "summary": "Return values and size."
          }
        ],
        "invariants": [
          "len(ll) stays accurate after every delete and delete_all."
        ]
      },
      "watchDriver": "ll = LinkedList()\nfor x in [2, 1, 2, 2]:\n    ll.prepend(x)\nll.delete_all(2)\n",
      "watchVar": "ll"
    },
    {
      "id": "dsa-w03-prac-insert-after",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Edge Cases: LinkedList.insert_after(target, value)",
      "prompt": "Implement `insert_after(self, target, value)` on `LinkedList`:\n- Find the first node where `cur.value == target`.\n- Splice `Node(value, cur.next)` right after `cur`, increment `self._size`, and return `True`.\n- If the list is empty or `target` is absent, leave the list unchanged and return `False`.",
      "task": "Implement `insert_after(self, target, value)` on `LinkedList`:\n- Find the first node where `cur.value == target`.\n- Splice `Node(value, cur.next)` right after `cur`, increment `self._size`, and return `True`.\n- If the list is empty or `target` is absent, leave the list unchanged and return `False`.",
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-build-robot-trail"
      ],
      "review_prerequisites": [],
      "starter": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n        self._size += 1\n\n    def insert_after(self, target, value):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n        self._size += 1\n\n    def insert_after(self, target, value):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "tests": [
        {
          "name": "Insert after middle and tail",
          "expr": "(lambda c: (c.prepend('C'), c.prepend('A'), [c.insert_after('A', 'B'), c.insert_after('C', 'D'), c.to_list(), len(c)])[-1])(LinkedList())"
        }
      ],
      "hints": [
        "`Node(value, cur.next)` evaluates `cur.next` BEFORE Python assigns the new node back to `cur.next`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Insert after middle and tail",
            "expr": "(lambda c: (c.prepend('C'), c.prepend('A'), [c.insert_after('A', 'B'), c.insert_after('C', 'D'), c.to_list(), len(c)])[-1])(LinkedList())"
          }
        ]
      },
      "structureType": "linked_list",
      "classContract": {
        "className": "LinkedList",
        "methods": [
          {
            "sig": "insert_after(self, target, value)",
            "summary": "Splice value after first target node; return True/False."
          },
          {
            "sig": "to_list(self) / __len__(self)",
            "summary": "Return values and length."
          }
        ],
        "invariants": [
          "Inserting after the tail updates tail.next cleanly."
        ]
      },
      "watchDriver": "ch = LinkedList()\nch.prepend('C')\nch.prepend('A')\nch.insert_after('A', 'B')\n",
      "watchVar": "ch"
    },
    {
      "id": "dsa-w03-prac-trace-delete-head",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: Head vs Middle Deletion Trace",
      "q": "Step through Trace It as `LinkedList` deletes head `'A'`, deletes tail `'D'`, and ignores missing `'Z'`. What is the final linked chain and length?",
      "prompt": "Step through Trace It as `LinkedList` deletes head `'A'`, deletes tail `'D'`, and ignores missing `'Z'`. What is the final linked chain and length?",
      "code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def prepend(self, v):\n        self.head = Node(v, self.head)\n        self._size += 1\n\n    def delete(self, v):\n        prev, cur = None, self.head\n        while cur is not None:\n            if cur.value == v:\n                if prev is None:\n                    self.head = cur.next\n                else:\n                    prev.next = cur.next\n                self._size -= 1\n                return True\n            prev, cur = cur, cur.next\n        return False\n",
      "starter_code": "",
      "options": [
        "B -> C -> None (len=2)",
        "C -> B -> None (len=2)",
        "A -> B -> C -> None (len=3)",
        "B -> None (len=1)"
      ],
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-build-robot-trail"
      ],
      "review_prerequisites": [],
      "hints": [
        "Prepending `['D', 'C', 'B', 'A']` in order builds `A -> B -> C -> D -> None`.",
        "Removing `'A'` and `'D'` leaves `B -> C -> None`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "linked_list",
      "driver": "ll = LinkedList()\nfor x in ['D', 'C', 'B', 'A']:\n    ll.prepend(x)\nll.delete('A')\nll.delete('D')\nll.delete('Z')\n",
      "watchDriver": "ll = LinkedList()\nfor x in ['D', 'C', 'B', 'A']:\n    ll.prepend(x)\nll.delete('A')\nll.delete('D')\nll.delete('Z')\n",
      "watchVar": "ll",
      "maxSteps": 35
    },
    {
      "id": "dsa-w03-chal-beat-prepend",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: O(1) LinkedList.prepend vs list.insert(0)",
      "prompt": "The starter `CommandTrail` stores newest robot commands at index 0 using `self._items.insert(0, cmd)`, taking **O(n^2)** total work for `n` front inserts!\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve.\n2. Rewrite `CommandTrail` using `Node(value, next_node=None)` with O(1) `prepend(cmd)` and `to_list()` so `n = 250` prepends stay under the estimated operation budget.\n3. Classify the total growth class of `n` linked-list prepends.",
      "task": "The starter `CommandTrail` stores newest robot commands at index 0 using `self._items.insert(0, cmd)`, taking **O(n^2)** total work for `n` front inserts!\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve.\n2. Rewrite `CommandTrail` using `Node(value, next_node=None)` with O(1) `prepend(cmd)` and `to_list()` so `n = 250` prepends stay under the estimated operation budget.\n3. Classify the total growth class of `n` linked-list prepends.",
      "skills": [
        "linked_list",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w03-build-linked-list"
      ],
      "review_prerequisites": [],
      "starter": "class CommandTrail:\n    def __init__(self):\n        # Slow O(n^2) total for n calls: each list.insert(0) is O(n)\n        self._items = []\n\n    def prepend(self, cmd):\n        self._items.insert(0, cmd)\n\n    def to_list(self):\n        return list(self._items)\n",
      "starter_code": "class CommandTrail:\n    def __init__(self):\n        # Slow O(n^2) total for n calls: each list.insert(0) is O(n)\n        self._items = []\n\n    def prepend(self, cmd):\n        self._items.insert(0, cmd)\n\n    def to_list(self):\n        return list(self._items)\n",
      "readOnlyCode": false,
      "sizes": [
        25,
        50,
        100,
        200,
        250
      ],
      "driverTemplate": "trail = CommandTrail()\nfor i in range(n):\n    trail.prepend(i)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Newest commands appear first",
          "expr": "(lambda t: (t.prepend('C1'), t.prepend('C2'), t.prepend('C3'), t.to_list())[-1])(CommandTrail())"
        }
      ],
      "hints": [
        "Define `class Node` with `def __init__(self, value, next_node=None):`, then in `prepend(cmd)` set `self.head = Node(cmd, self.head)`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Newest commands appear first",
            "expr": "(lambda t: (t.prepend('C1'), t.prepend('C2'), t.prepend('C3'), t.to_list())[-1])(CommandTrail())"
          }
        ]
      },
      "opBudget": {
        "n": 250,
        "maxOps": 12000,
        "label": "O(n) linked-list prepend budget at n=250"
      },
      "compareSeries": {
        "label": "n × list.insert(0) — O(n^2) total",
        "code": "class CommandTrail:\n    def __init__(self):\n        self._items = []\n    def prepend(self, cmd):\n        self._items.insert(0, cmd)\n    def to_list(self):\n        return list(self._items)\n",
        "driverTemplate": "trail = CommandTrail()\nfor i in range(n):\n    trail.prepend(i)\n"
      }
    },
    {
      "id": "dsa-w03-chal-reverse-inplace",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Reverse LinkedList In-Place (3 Pointers)",
      "prompt": "Implement `reverse(self)` on `LinkedList` **in-place** using three pointers (`prev`, `cur`, `nxt`) in O(n) time and O(1) extra space.\n\nDo NOT create new `Node` objects — hidden tests verify that the original `Node` instances are reused with reversed `.next` pointers! Click **Watch My Object** to see the arrows flip direction.",
      "task": "Implement `reverse(self)` on `LinkedList` **in-place** using three pointers (`prev`, `cur`, `nxt`) in O(n) time and O(1) extra space.\n\nDo NOT create new `Node` objects — hidden tests verify that the original `Node` instances are reused with reversed `.next` pointers! Click **Watch My Object** to see the arrows flip direction.",
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-build-robot-trail"
      ],
      "review_prerequisites": [],
      "starter": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n\n    def reverse(self):\n        # TODO: use prev, cur, nxt to flip pointers in place\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n\n    def reverse(self):\n        # TODO: use prev, cur, nxt to flip pointers in place\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "tests": [
        {
          "name": "Reverses 4-node list",
          "expr": "(lambda l: ([l.prepend(x) for x in [4, 3, 2, 1]], l.reverse(), l.to_list())[-1])(LinkedList())"
        },
        {
          "name": "Reuses same original Node objects (in-place)",
          "expr": "(lambda ns: (exec('l=LinkedList()\\nfor x in [3,2,1]: l.prepend(x)\\nold_head=l.head\\nold_tail=l.head.next.next\\nl.reverse()\\nr=[l.to_list(), l.head is old_tail, l.head.next.next is old_head, old_head.next is None]', ns), ns['r'])[-1])({'LinkedList': LinkedList})"
        }
      ],
      "hints": [
        "Save `nxt = cur.next` BEFORE flipping `cur.next = prev`, otherwise the rest of the list is lost!",
        "After the loop ends (`cur is None`), `prev` points to the new head."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Reverses 4-node list",
            "expr": "(lambda l: ([l.prepend(x) for x in [4, 3, 2, 1]], l.reverse(), l.to_list())[-1])(LinkedList())"
          },
          {
            "name": "Reuses same original Node objects (in-place)",
            "expr": "(lambda ns: (exec('l=LinkedList()\\nfor x in [3,2,1]: l.prepend(x)\\nold_head=l.head\\nold_tail=l.head.next.next\\nl.reverse()\\nr=[l.to_list(), l.head is old_tail, l.head.next.next is old_head, old_head.next is None]', ns), ns['r'])[-1])({'LinkedList': LinkedList})"
          }
        ]
      },
      "structureType": "linked_list",
      "classContract": {
        "className": "LinkedList",
        "methods": [
          {
            "sig": "reverse(self)",
            "summary": "Reverse all .next pointers in place without allocating new Node objects."
          },
          {
            "sig": "to_list(self)",
            "summary": "Return values in reversed order."
          }
        ],
        "invariants": [
          "No new Node objects are allocated during reverse().",
          "Empty and 1-node lists remain valid with zero cycles."
        ]
      },
      "watchDriver": "ll = LinkedList()\nfor v in [3, 2, 1]:\n    ll.prepend(v)\nll.reverse()\n",
      "watchVar": "ll"
    },
    {
      "id": "dsa-w03-chk",
      "course_id": "dsa",
      "week": 3,
      "w": 3,
      "topic": "dsa_w03_linked",
      "topicId": "dsa_w03_linked",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 3 Checkpoint · Linked Lists & Pointer Tracing",
      "prompt": "Complete Week 3 Checkpoint. Each variant pairs a hidden-test class implementation from Week 3 CORE with complexity and pointer checks graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "linked_list",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa_w02_arrays"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w03-chk-v0-q1",
              "course_id": "dsa",
              "week": 3,
              "w": 3,
              "topic": "dsa_w03_linked",
              "topicId": "dsa_w03_linked",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "LinkedList Prepend Complexity",
              "q": "What is the time complexity of `LinkedList.prepend(value)` when `self.head` is maintained?",
              "prompt": "What is the time complexity of `LinkedList.prepend(value)` when `self.head` is maintained?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(1)",
                "O(log n)",
                "O(n)",
                "O(n^2)"
              ],
              "skills": [
                "linked_list",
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
              "id": "dsa-w03-chk-v0-q2",
              "course_id": "dsa",
              "week": 3,
              "w": 3,
              "topic": "dsa_w03_linked",
              "topicId": "dsa_w03_linked",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Safe Pointer Splice Order",
              "q": "To insert `new_node` immediately after `prev` without dropping the rest of the linked list, which order is correct?",
              "prompt": "To insert `new_node` immediately after `prev` without dropping the rest of the linked list, which order is correct?",
              "code": "",
              "starter_code": "",
              "options": [
                "new_node.next = prev.next; prev.next = new_node",
                "prev.next = new_node; new_node.next = prev.next",
                "prev = new_node; new_node.next = prev",
                "new_node.next = None; prev.next = new_node"
              ],
              "skills": [
                "linked_list"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w03-chk-v0-c1",
              "course_id": "dsa",
              "week": 3,
              "w": 3,
              "topic": "dsa_w03_linked",
              "topicId": "dsa_w03_linked",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build LinkedList (Prepend & Contains)",
              "prompt": "Implement `Node(value, next_node=None)` and `LinkedList` with `prepend(self, value)`, `contains(self, value)`, `to_list(self)`, and `__len__(self)`.",
              "task": "Implement `Node(value, next_node=None)` and `LinkedList` with `prepend(self, value)`, `contains(self, value)`, `to_list(self)`, and `__len__(self)`.",
              "skills": [
                "linked_list"
              ],
              "starter": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        pass\n\n    def contains(self, value):\n        pass\n\n    def to_list(self):\n        pass\n",
              "starter_code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        pass\n\n    def contains(self, value):\n        pass\n\n    def to_list(self):\n        pass\n",
              "tests": [
                {
                  "name": "Prepend & contains",
                  "expr": "(lambda l: (l.prepend('B'), l.prepend('A'), [len(l), l.contains('B'), l.contains('Z'), l.to_list()])[-1])(LinkedList())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Prepend & contains",
                    "expr": "(lambda l: (l.prepend('B'), l.prepend('A'), [len(l), l.contains('B'), l.contains('Z'), l.to_list()])[-1])(LinkedList())"
                  }
                ]
              },
              "structureType": "linked_list"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w03-chk-v1-q1",
              "course_id": "dsa",
              "week": 3,
              "w": 3,
              "topic": "dsa_w03_linked",
              "topicId": "dsa_w03_linked",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Indexed Access in a Linked List",
              "q": "What is the worst-case time complexity of reading the `k`-th element in a singly linked list of length `n`?",
              "prompt": "What is the worst-case time complexity of reading the `k`-th element in a singly linked list of length `n`?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n)",
                "O(1)",
                "O(log n)",
                "O(n^2)"
              ],
              "skills": [
                "linked_list",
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
              "id": "dsa-w03-chk-v1-q2",
              "course_id": "dsa",
              "week": 3,
              "w": 3,
              "topic": "dsa_w03_linked",
              "topicId": "dsa_w03_linked",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Head Pointer Advance Trace",
              "q": "What does this 3-node snippet print?",
              "prompt": "What does this 3-node snippet print?",
              "code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nhead = Node('A', Node('B', Node('C')))\nhead = head.next\nprint(head.value, head.next.value)\n",
              "starter_code": "",
              "options": [
                "B C",
                "A B",
                "C None",
                "A C"
              ],
              "skills": [
                "linked_list"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w03-chk-v1-c1",
              "course_id": "dsa",
              "week": 3,
              "w": 3,
              "topic": "dsa_w03_linked",
              "topicId": "dsa_w03_linked",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build RobotTrail Record & Undo",
              "prompt": "Implement `Node(value, next_node=None)` and `RobotTrail` with O(1) `record(self, pose)`, O(1) `undo(self)` (returns `None` when empty), `to_list(self)`, and `__len__(self)`.",
              "task": "Implement `Node(value, next_node=None)` and `RobotTrail` with O(1) `record(self, pose)`, O(1) `undo(self)` (returns `None` when empty), `to_list(self)`, and `__len__(self)`.",
              "skills": [
                "linked_list"
              ],
              "starter": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass RobotTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def record(self, pose):\n        pass\n\n    def undo(self):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
              "starter_code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass RobotTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def record(self, pose):\n        pass\n\n    def undo(self):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
              "tests": [
                {
                  "name": "Record and undo poses",
                  "expr": "(lambda u: (u.record('S1'), u.record('S2'), [u.undo(), u.to_list(), len(u)])[-1])(RobotTrail())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Record and undo poses",
                    "expr": "(lambda u: (u.record('S1'), u.record('S2'), [u.undo(), u.to_list(), len(u)])[-1])(RobotTrail())"
                  }
                ]
              },
              "structureType": "linked_list"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w03-chk-v2-q1",
              "course_id": "dsa",
              "week": 3,
              "w": 3,
              "topic": "dsa_w03_linked",
              "topicId": "dsa_w03_linked",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Search Cost in a Singly Linked List",
              "q": "What is the worst-case time complexity of searching for a target value in an unsorted singly linked list of `n` nodes?",
              "prompt": "What is the worst-case time complexity of searching for a target value in an unsorted singly linked list of `n` nodes?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n)",
                "O(1)",
                "O(log n)",
                "O(n log n)"
              ],
              "skills": [
                "linked_list",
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
              "id": "dsa-w03-chk-v2-q2",
              "course_id": "dsa",
              "week": 3,
              "w": 3,
              "topic": "dsa_w03_linked",
              "topicId": "dsa_w03_linked",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Array vs Linked List Trade-Off",
              "q": "Which statement accurately compares `DynamicArray` and singly `LinkedList`?",
              "prompt": "Which statement accurately compares `DynamicArray` and singly `LinkedList`?",
              "code": "",
              "starter_code": "",
              "options": [
                "DynamicArray gives O(1) indexed access while LinkedList gives O(1) front insertion",
                "LinkedList gives O(1) indexed access while DynamicArray gives O(1) front insertion",
                "Both give O(1) indexed access and O(1) front insertion",
                "Both require O(n) time for front insertion"
              ],
              "skills": [
                "linked_list",
                "dynamic_array"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w03-chk-v2-c1",
              "course_id": "dsa",
              "week": 3,
              "w": 3,
              "topic": "dsa_w03_linked",
              "topicId": "dsa_w03_linked",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build RobotTrail with Delete Waypoint",
              "prompt": "Implement `Node(value, next_node=None)` and `RobotTrail` with `record(self, pose)`, `delete_waypoint(self, pose)` (unlinks first match and returns `True`/`False`), `to_list(self)`, and `__len__(self)`.",
              "task": "Implement `Node(value, next_node=None)` and `RobotTrail` with `record(self, pose)`, `delete_waypoint(self, pose)` (unlinks first match and returns `True`/`False`), `to_list(self)`, and `__len__(self)`.",
              "skills": [
                "linked_list"
              ],
              "starter": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass RobotTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def record(self, pose):\n        self.head = Node(pose, self.head)\n        self._size += 1\n\n    def delete_waypoint(self, pose):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
              "starter_code": "class Node:\n    def __init__(self, value, next_node=None):\n        self.value = value\n        self.next = next_node\n\nclass RobotTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def record(self, pose):\n        self.head = Node(pose, self.head)\n        self._size += 1\n\n    def delete_waypoint(self, pose):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
              "tests": [
                {
                  "name": "Delete head and tail waypoint",
                  "expr": "(lambda c: (c.record('C'), c.record('B'), c.record('A'), [c.delete_waypoint('A'), c.delete_waypoint('C'), c.to_list(), len(c)])[-1])(RobotTrail())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Delete head and tail waypoint",
                    "expr": "(lambda c: (c.record('C'), c.record('B'), c.record('A'), [c.delete_waypoint('A'), c.delete_waypoint('C'), c.to_list(), len(c)])[-1])(RobotTrail())"
                  }
                ]
              },
              "structureType": "linked_list"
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
      "id": "dsa-w04-build-stack-gcode",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: Stack & CNC G-Code Bracket Validator",
      "prompt": "CNC G-code lines mix nested comments `(...)`, sub-program calls `[...]`, and macro blocks `{...}`. Simple open/close counters fail on interleaved brackets like `([)]`, so use a LIFO `Stack`!\n\nImplement:\n- `Stack`: backed by `self._items = []` with `push(self, x)` (`O(1) amortized`), `pop(self)` (raises `IndexError` if empty), `peek(self)` (raises `IndexError` if empty), `is_empty(self)`, and `__len__(self)`\n- `validate_gcode_brackets(line)`: ignore non-bracket characters; return `True` if every `(`, `[`, `{` matches its closing partner in valid LIFO order, else `False`.",
      "task": "CNC G-code lines mix nested comments `(...)`, sub-program calls `[...]`, and macro blocks `{...}`. Simple open/close counters fail on interleaved brackets like `([)]`, so use a LIFO `Stack`!\n\nImplement:\n- `Stack`: backed by `self._items = []` with `push(self, x)` (`O(1) amortized`), `pop(self)` (raises `IndexError` if empty), `peek(self)` (raises `IndexError` if empty), `is_empty(self)`, and `__len__(self)`\n- `validate_gcode_brackets(line)`: ignore non-bracket characters; return `True` if every `(`, `[`, `{` matches its closing partner in valid LIFO order, else `False`.",
      "skills": [
        "stack_queue"
      ],
      "prerequisites": [
        "dsa_w03_linked"
      ],
      "review_prerequisites": [
        "cp1:strings",
        "cp1:lists"
      ],
      "starter": "class Stack:\n    def __init__(self):\n        self._items = []\n\n    def push(self, x):\n        pass\n\n    def pop(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def is_empty(self):\n        pass\n\n    def __len__(self):\n        return len(self._items)\n\ndef validate_gcode_brackets(line):\n    pass\n",
      "starter_code": "class Stack:\n    def __init__(self):\n        self._items = []\n\n    def push(self, x):\n        pass\n\n    def pop(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def is_empty(self):\n        pass\n\n    def __len__(self):\n        return len(self._items)\n\ndef validate_gcode_brackets(line):\n    pass\n",
      "tests": [
        {
          "name": "Valid nested G-code returns True",
          "expr": "validate_gcode_brackets('N10 G01 X10 (pass [L100]) {M03}')"
        },
        {
          "name": "Interleaved brackets ([)] return False",
          "expr": "validate_gcode_brackets('G01 (bad [nest)]')"
        },
        {
          "name": "Stack LIFO operations",
          "expr": "(lambda s: (s.push(10), s.push(20), [s.peek(), s.pop(), len(s), s.is_empty()])[-1])(Stack())"
        }
      ],
      "hints": [
        "Map each closing bracket to its matching opener: `pairs = {')': '(', ']': '[', '}': '{'}`.",
        "Do not forget the final `return st.is_empty()` check to catch unclosed opening brackets!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Valid nested G-code returns True",
            "expr": "validate_gcode_brackets('N10 G01 X10 (pass [L100]) {M03}')"
          },
          {
            "name": "Interleaved brackets ([)] return False",
            "expr": "validate_gcode_brackets('G01 (bad [nest)]')"
          },
          {
            "name": "Stack LIFO operations",
            "expr": "(lambda s: (s.push(10), s.push(20), [s.peek(), s.pop(), len(s), s.is_empty()])[-1])(Stack())"
          }
        ]
      },
      "structureType": "stack",
      "classContract": {
        "className": "Stack",
        "methods": [
          {
            "sig": "push(self, x) / pop(self) / peek(self)",
            "summary": "LIFO operations (push O(1) amortized; pop/peek O(1), raising IndexError when empty)."
          },
          {
            "sig": "is_empty(self) / __len__(self)",
            "summary": "Empty check and current depth."
          },
          {
            "sig": "validate_gcode_brackets(line)",
            "summary": "Validate balanced (), [], {} in CNC G-code text using Stack."
          }
        ],
        "invariants": [
          "Last pushed bracket must be the first one closed (LIFO).",
          "Stack must be empty at the end of a valid G-code line."
        ]
      },
      "watchDriver": "st = Stack()\nst.push('(')\nst.push('[')\ntop = st.peek()\nst.pop()\n",
      "watchVar": "st"
    },
    {
      "id": "dsa-w04-build-ringbuffer",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: Fixed-Capacity RingBuffer (Sensor Stream)",
      "prompt": "Embedded controllers buffer sensor streams in a fixed-memory **RingBuffer** using non-throwing `True`/`False`/`None` returns and O(1) wrap-around pointers.\n\nImplement `RingBuffer(capacity)` using `self._buf = [None] * capacity`, `self._head = 0`, `self._tail = 0`, `self._size = 0`, and `self._capacity = capacity`:\n- `is_empty(self)` / `is_full(self)` / `__len__(self)`\n- `enqueue(self, x)`: if full, return `False`; otherwise write at `self._buf[self._tail]`, advance `self._tail = (self._tail + 1) % self._capacity`, increment `self._size`, and return `True`\n- `dequeue(self)`: if empty, return `None`; otherwise read `self._buf[self._head]`, clear `self._buf[self._head] = None`, advance `self._head = (self._head + 1) % self._capacity`, decrement `self._size`, and return value\n- `peek(self)`: return oldest item (`self._buf[self._head]`), or `None` if empty\n- `items_in_order(self)`: return a list of the `self._size` stored items from oldest (`_head`) to newest without modifying the buffer\n\nClick **Watch My Object** to see `head` and `tail` wrap around the circular buffer live!",
      "task": "Embedded controllers buffer sensor streams in a fixed-memory **RingBuffer** using non-throwing `True`/`False`/`None` returns and O(1) wrap-around pointers.\n\nImplement `RingBuffer(capacity)` using `self._buf = [None] * capacity`, `self._head = 0`, `self._tail = 0`, `self._size = 0`, and `self._capacity = capacity`:\n- `is_empty(self)` / `is_full(self)` / `__len__(self)`\n- `enqueue(self, x)`: if full, return `False`; otherwise write at `self._buf[self._tail]`, advance `self._tail = (self._tail + 1) % self._capacity`, increment `self._size`, and return `True`\n- `dequeue(self)`: if empty, return `None`; otherwise read `self._buf[self._head]`, clear `self._buf[self._head] = None`, advance `self._head = (self._head + 1) % self._capacity`, decrement `self._size`, and return value\n- `peek(self)`: return oldest item (`self._buf[self._head]`), or `None` if empty\n- `items_in_order(self)`: return a list of the `self._size` stored items from oldest (`_head`) to newest without modifying the buffer\n\nClick **Watch My Object** to see `head` and `tail` wrap around the circular buffer live!",
      "skills": [
        "ring_buffer",
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w04-build-stack-gcode"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp2:contracts"
      ],
      "starter": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def is_empty(self):\n        pass\n\n    def is_full(self):\n        pass\n\n    def enqueue(self, x):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def items_in_order(self):\n        pass\n",
      "starter_code": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def is_empty(self):\n        pass\n\n    def is_full(self):\n        pass\n\n    def enqueue(self, x):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def items_in_order(self):\n        pass\n",
      "tests": [
        {
          "name": "FIFO wrap-around preserves items_in_order",
          "expr": "(lambda r: [r.enqueue(10), r.enqueue(20), r.enqueue(30), r.enqueue(40), r.dequeue(), r.enqueue(50), r.peek(), r.items_in_order(), len(r), r.is_full()])(RingBuffer(3))"
        },
        {
          "name": "Drain after wrap-around preserves FIFO order",
          "expr": "(lambda r: (r.enqueue('A'), r.enqueue('B'), r.dequeue(), r.enqueue('C'), r.enqueue('D'), [r.dequeue(), r.dequeue(), r.dequeue(), r.dequeue(), r.is_empty()])[-1])(RingBuffer(3))"
        }
      ],
      "hints": [
        "Use `(idx + 1) % self._capacity` for both `_head` and `_tail` so index `capacity - 1` wraps back to `0`.",
        "In `items_in_order()`, collect `[self._buf[(self._head + offset) % self._capacity] for offset in range(self._size)]`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "FIFO wrap-around preserves items_in_order",
            "expr": "(lambda r: [r.enqueue(10), r.enqueue(20), r.enqueue(30), r.enqueue(40), r.dequeue(), r.enqueue(50), r.peek(), r.items_in_order(), len(r), r.is_full()])(RingBuffer(3))"
          },
          {
            "name": "Drain after wrap-around preserves FIFO order",
            "expr": "(lambda r: (r.enqueue('A'), r.enqueue('B'), r.dequeue(), r.enqueue('C'), r.enqueue('D'), [r.dequeue(), r.dequeue(), r.dequeue(), r.dequeue(), r.is_empty()])[-1])(RingBuffer(3))"
          }
        ]
      },
      "structureType": "ring_buffer",
      "classContract": {
        "className": "RingBuffer",
        "methods": [
          {
            "sig": "enqueue(self, x)",
            "summary": "Write at tail and wrap with % capacity; return True, or False if full."
          },
          {
            "sig": "dequeue(self)",
            "summary": "Read at head, clear slot, wrap with % capacity; return None if empty."
          },
          {
            "sig": "peek(self) / items_in_order(self)",
            "summary": "Return oldest item (or None) and non-destructive FIFO snapshot list."
          },
          {
            "sig": "is_full(self) / is_empty(self) / __len__(self)",
            "summary": "Buffer state predicates and count."
          }
        ],
        "invariants": [
          "0 <= self._size <= self._capacity",
          "0 <= self._head < self._capacity and 0 <= self._tail < self._capacity",
          "enqueue, dequeue, and peek run in strict O(1) time with zero shifting."
        ]
      },
      "watchDriver": "rb = RingBuffer(4)\nrb.enqueue(10)\nrb.enqueue(20)\nrb.enqueue(30)\nrb.dequeue()\nrb.enqueue(40)\nrb.enqueue(50)\n",
      "watchVar": "rb"
    },
    {
      "id": "dsa-w04-trace-ringbuffer",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: RingBuffer Circular Wrap-Around",
      "q": "Step through Trace It on this capacity-4 `RingBuffer`: enqueue `10, 20, 30`, dequeue twice, then enqueue `40, 50` so `tail` wraps from slot `3` back around to slot `0` and `1`!\n\nAt the end of the trace, what are `(head, tail, size)` and the next item that `dequeue()` will return?",
      "prompt": "Step through Trace It on this capacity-4 `RingBuffer`: enqueue `10, 20, 30`, dequeue twice, then enqueue `40, 50` so `tail` wraps from slot `3` back around to slot `0` and `1`!\n\nAt the end of the trace, what are `(head, tail, size)` and the next item that `dequeue()` will return?",
      "code": "class RingBuffer:\n    def __init__(self, cap):\n        self._capacity = cap\n        self._buf = [None] * cap\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def enqueue(self, v):\n        if self._size == self._capacity:\n            return False\n        self._buf[self._tail] = v\n        self._tail = (self._tail + 1) % self._capacity\n        self._size += 1\n        return True\n\n    def dequeue(self):\n        if self._size == 0:\n            return None\n        v = self._buf[self._head]\n        self._buf[self._head] = None\n        self._head = (self._head + 1) % self._capacity\n        self._size -= 1\n        return v\n",
      "starter_code": "",
      "options": [
        "head=2, tail=1, size=3, next=30",
        "head=2, tail=5, size=3, next=30",
        "head=1, tail=2, size=3, next=40",
        "head=0, tail=3, size=3, next=50"
      ],
      "skills": [
        "ring_buffer"
      ],
      "prerequisites": [
        "dsa-w04-build-ringbuffer"
      ],
      "review_prerequisites": [],
      "hints": [
        "Two dequeues advance `head` from 0 -> 1 -> 2, leaving `30` at index 2.",
        "Five total enqueues advance `tail` by `5 % 4 = 1`, placing `40` at index 3 and `50` at index 0."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "structureType": "ring_buffer",
      "driver": "rb = RingBuffer(4)\nrb.enqueue(10)\nrb.enqueue(20)\nrb.enqueue(30)\nrb.dequeue()\nrb.dequeue()\nrb.enqueue(40)\nrb.enqueue(50)\n",
      "watchDriver": "rb = RingBuffer(4)\nrb.enqueue(10)\nrb.enqueue(20)\nrb.enqueue(30)\nrb.dequeue()\nrb.dequeue()\nrb.enqueue(40)\nrb.enqueue(50)\n",
      "watchVar": "rb",
      "maxSteps": 35
    },
    {
      "id": "dsa-w04-concept-pop0-trap",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "The list.pop(0) Queue Performance Trap",
      "q": "Why should a high-rate telemetry FIFO queue use `collections.deque.popleft()` or `RingBuffer.dequeue()` instead of `list.pop(0)`?",
      "prompt": "Why should a high-rate telemetry FIFO queue use `collections.deque.popleft()` or `RingBuffer.dequeue()` instead of `list.pop(0)`?",
      "code": "",
      "starter_code": "",
      "options": [
        "list.pop(0) shifts every remaining item left in O(n) (making n pops O(n^2)), while deque.popleft() and RingBuffer.dequeue() are O(1)",
        "list.pop(0) removes the newest item instead of the oldest item",
        "Python lists cannot hold more than 1,000 sensor readings",
        "deque.popleft() automatically sorts readings before returning them"
      ],
      "skills": [
        "stack_queue",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w04-build-ringbuffer"
      ],
      "review_prerequisites": [],
      "hints": [
        "Removing index 0 from a contiguous array leaves a gap at index 0 that Python closes by shifting every element left."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w04-prac-gcode-edges",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "predict",
      "activity_family": "quiz",
      "kind": "predict",
      "title": "G-Code Interleaved Bracket Counter Trap",
      "q": "A student tries to validate G-code brackets WITHOUT a stack by simply counting `(` vs `)` and `[` vs `]`. On which input does their counter approach wrongly return `True` while a LIFO `Stack` properly returns `False`?",
      "prompt": "A student tries to validate G-code brackets WITHOUT a stack by simply counting `(` vs `)` and `[` vs `]`. On which input does their counter approach wrongly return `True` while a LIFO `Stack` properly returns `False`?",
      "code": "# Counter check: s.count('(') == s.count(')') and s.count('[') == s.count(']')\n",
      "starter_code": "",
      "options": [
        "'G01 (comment [L10)]'",
        "'G01 (comment [L10])'",
        "'G01 (comment [L10)'",
        "'G01 comment'"
      ],
      "skills": [
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w04-build-stack-gcode"
      ],
      "review_prerequisites": [],
      "hints": [
        "Look for an input where the counts of `(` and `)` match AND `[` and `]` match, yet the brackets cross each other out of LIFO order."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w04-prac-ring-edges",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 10,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: RingBuffer Wrap-Around & Empty Guard",
      "prompt": "Click **Trace My Code** to watch this buggy `RingBuffer` fail when `tail` reaches the end of the array! It increments `self._tail += 1` without modulo wrap-around (`% self._capacity`) and forgets to guard empty `dequeue()`.\n\nFix `enqueue()` and `dequeue()` so wrap-around (including capacity 1!) and empty/full edge cases work cleanly.",
      "task": "Click **Trace My Code** to watch this buggy `RingBuffer` fail when `tail` reaches the end of the array! It increments `self._tail += 1` without modulo wrap-around (`% self._capacity`) and forgets to guard empty `dequeue()`.\n\nFix `enqueue()` and `dequeue()` so wrap-around (including capacity 1!) and empty/full edge cases work cleanly.",
      "structureType": "ring_buffer",
      "starter": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def enqueue(self, x):\n        if self._size == self._capacity:\n            return False\n        self._buf[self._tail] = x\n        self._tail += 1  # BUG: misses wrap-around!\n        self._size += 1\n        return True\n\n    def dequeue(self):\n        # BUG: misses empty check and wrap-around!\n        val = self._buf[self._head]\n        self._buf[self._head] = None\n        self._head += 1\n        self._size -= 1\n        return val\n\n    def __len__(self):\n        return self._size\n",
      "starter_code": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def enqueue(self, x):\n        if self._size == self._capacity:\n            return False\n        self._buf[self._tail] = x\n        self._tail += 1  # BUG: misses wrap-around!\n        self._size += 1\n        return True\n\n    def dequeue(self):\n        # BUG: misses empty check and wrap-around!\n        val = self._buf[self._head]\n        self._buf[self._head] = None\n        self._head += 1\n        self._size -= 1\n        return val\n\n    def __len__(self):\n        return self._size\n",
      "driver": "rb = RingBuffer(3)\nrb.enqueue('A')\nrb.enqueue('B')\nrb.dequeue()\nrb.enqueue('C')\nrb.enqueue('D')\n",
      "watchDriver": "rb = RingBuffer(3)\nrb.enqueue('A')\nrb.enqueue('B')\nrb.dequeue()\nrb.enqueue('C')\nrb.enqueue('D')\n",
      "watchVar": "rb",
      "maxSteps": 40,
      "skills": [
        "ring_buffer"
      ],
      "prerequisites": [
        "dsa-w04-build-ringbuffer"
      ],
      "review_prerequisites": [],
      "tests": [
        {
          "name": "Wraps around cleanly on capacity 3",
          "expr": "(lambda r: (r.enqueue('A'), r.enqueue('B'), r.dequeue(), r.enqueue('C'), r.enqueue('D'), [r.dequeue(), r.dequeue(), r.dequeue(), r.dequeue(), len(r)])[-1])(RingBuffer(3))"
        }
      ],
      "hints": [
        "Wrap both pointers with `% self._capacity` and return `None` when `self._size == 0` in `dequeue()`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Wraps around cleanly on capacity 3",
            "expr": "(lambda r: (r.enqueue('A'), r.enqueue('B'), r.dequeue(), r.enqueue('C'), r.enqueue('D'), [r.dequeue(), r.dequeue(), r.dequeue(), r.dequeue(), len(r)])[-1])(RingBuffer(3))"
          }
        ]
      }
    },
    {
      "id": "dsa-w04-prac-deque-queue",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: O(1) JobQueue with collections.deque",
      "prompt": "Implement a FIFO `JobQueue` backed by `collections.deque` (`self._q = deque()`):\n- `enqueue(self, job)`: add `job` to back in O(1)\n- `dequeue(self)`: remove & return front job via `popleft()` in O(1), or return `None` if empty\n- `peek(self)`: return front job without removing, or `None` if empty\n- `is_empty(self)` and `__len__(self)`",
      "task": "Implement a FIFO `JobQueue` backed by `collections.deque` (`self._q = deque()`):\n- `enqueue(self, job)`: add `job` to back in O(1)\n- `dequeue(self)`: remove & return front job via `popleft()` in O(1), or return `None` if empty\n- `peek(self)`: return front job without removing, or `None` if empty\n- `is_empty(self)` and `__len__(self)`",
      "skills": [
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w04-concept-pop0-trap"
      ],
      "review_prerequisites": [],
      "starter": "from collections import deque\n\nclass JobQueue:\n    def __init__(self):\n        self._q = deque()\n\n    def enqueue(self, job):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def is_empty(self):\n        pass\n\n    def __len__(self):\n        return len(self._q)\n",
      "starter_code": "from collections import deque\n\nclass JobQueue:\n    def __init__(self):\n        self._q = deque()\n\n    def enqueue(self, job):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def is_empty(self):\n        pass\n\n    def __len__(self):\n        return len(self._q)\n",
      "tests": [
        {
          "name": "FIFO enqueue, peek, dequeue",
          "expr": "(lambda q: (q.enqueue('J1'), q.enqueue('J2'), [q.peek(), q.dequeue(), q.dequeue(), q.dequeue(), q.is_empty()])[-1])(JobQueue())"
        }
      ],
      "hints": [
        "Use `self._q.append(job)` to enqueue and `self._q.popleft()` to dequeue in O(1)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "FIFO enqueue, peek, dequeue",
            "expr": "(lambda q: (q.enqueue('J1'), q.enqueue('J2'), [q.peek(), q.dequeue(), q.dequeue(), q.dequeue(), q.is_empty()])[-1])(JobQueue())"
          }
        ]
      },
      "structureType": "queue",
      "classContract": {
        "className": "JobQueue",
        "methods": [
          {
            "sig": "enqueue(self, job)",
            "summary": "Append job to back of deque in O(1)."
          },
          {
            "sig": "dequeue(self)",
            "summary": "Remove & return front via popleft(), or None if empty."
          },
          {
            "sig": "peek(self)",
            "summary": "Return front item or None if empty."
          },
          {
            "sig": "is_empty(self) / __len__(self)",
            "summary": "Check emptiness and queue length."
          }
        ],
        "invariants": [
          "Strict FIFO order: oldest enqueued job dequeues first."
        ]
      },
      "watchDriver": "jq = JobQueue()\njq.enqueue('WELD-1')\njq.enqueue('WELD-2')\njq.dequeue()\njq.enqueue('WELD-3')\n",
      "watchVar": "jq"
    },
    {
      "id": "dsa-w04-chal-beat-pop0",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 15,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: O(1) Queue Stream vs list.pop(0)",
      "prompt": "The starter `drain_sensor_queue(readings)` enqueues every reading into a `list` and drains them with `q.pop(0)` — taking **O(n^2)** total work!\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve of `list.pop(0)`.\n2. Rewrite `drain_sensor_queue(readings)` using `collections.deque` (`append` + `popleft()`) or a `RingBuffer` so processing `n = 300` readings stays under the estimated operation budget and returns the drained readings in FIFO order as a `list`.\n3. Classify your fast queue stream's growth class.",
      "task": "The starter `drain_sensor_queue(readings)` enqueues every reading into a `list` and drains them with `q.pop(0)` — taking **O(n^2)** total work!\n\n1. Click **Run & Measure** to inspect the quadratic estimated operation cost (PyQuest cost model) curve of `list.pop(0)`.\n2. Rewrite `drain_sensor_queue(readings)` using `collections.deque` (`append` + `popleft()`) or a `RingBuffer` so processing `n = 300` readings stays under the estimated operation budget and returns the drained readings in FIFO order as a `list`.\n3. Classify your fast queue stream's growth class.",
      "skills": [
        "stack_queue",
        "ring_buffer",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w04-concept-pop0-trap"
      ],
      "review_prerequisites": [],
      "starter": "def drain_sensor_queue(readings):\n    # Slow O(n^2) baseline: list.pop(0) shifts the whole list every time!\n    q = []\n    for r in readings:\n        q.append(r)\n    out = []\n    while q:\n        out.append(q.pop(0))\n    return out\n",
      "starter_code": "def drain_sensor_queue(readings):\n    # Slow O(n^2) baseline: list.pop(0) shifts the whole list every time!\n    q = []\n    for r in readings:\n        q.append(r)\n    out = []\n    while q:\n        out.append(q.pop(0))\n    return out\n",
      "readOnlyCode": false,
      "sizes": [
        30,
        60,
        120,
        240,
        300
      ],
      "driverTemplate": "readings = list(range(n))\ndrained = drain_sensor_queue(readings)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Preserves FIFO order as a list",
          "expr": "drain_sensor_queue(['S1', 'S2', 'S3'])"
        },
        {
          "name": "Handles empty stream",
          "expr": "drain_sensor_queue([])"
        }
      ],
      "hints": [
        "Import `from collections import deque` and replace `q = []` / `q.pop(0)` with `q = deque()` / `q.popleft()`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Preserves FIFO order as a list",
            "expr": "drain_sensor_queue(['S1', 'S2', 'S3'])"
          },
          {
            "name": "Handles empty stream",
            "expr": "drain_sensor_queue([])"
          }
        ]
      },
      "opBudget": {
        "n": 300,
        "maxOps": 15000,
        "label": "O(n) deque/ring-buffer stream budget at n=300"
      },
      "compareSeries": {
        "label": "list.pop(0) O(n^2)",
        "code": "def drain_sensor_queue(readings):\n    q = []\n    for r in readings:\n        q.append(r)\n    out = []\n    while q:\n        out.append(q.pop(0))\n    return out\n",
        "driverTemplate": "readings = list(range(n))\ndrained = drain_sensor_queue(readings)\n"
      }
    },
    {
      "id": "dsa-w04-chal-arm-undo-redo",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "CHALLENGE",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Dual-Stack Robotic Arm Undo / Redo (DualStackUndo)",
      "prompt": "A robotic arm teach pendant needs instant **Undo** and **Redo** using two LIFO stacks (`self._undo` and `self._redo`).\n\nImplement `DualStackUndo()`:\n- `do(self, action)`: push `action` onto `self._undo` and **clear `self._redo`** (a new action branches history!)\n- `undo(self)`: if `self._undo` is empty return `None`; otherwise pop the top action from `self._undo`, push it onto `self._redo`, and return that undone action\n- `redo(self)`: if `self._redo` is empty return `None`; otherwise pop the top action from `self._redo`, push it back onto `self._undo`, and return that redone action\n- `can_undo(self)` / `can_redo(self)`: return booleans",
      "task": "A robotic arm teach pendant needs instant **Undo** and **Redo** using two LIFO stacks (`self._undo` and `self._redo`).\n\nImplement `DualStackUndo()`:\n- `do(self, action)`: push `action` onto `self._undo` and **clear `self._redo`** (a new action branches history!)\n- `undo(self)`: if `self._undo` is empty return `None`; otherwise pop the top action from `self._undo`, push it onto `self._redo`, and return that undone action\n- `redo(self)`: if `self._redo` is empty return `None`; otherwise pop the top action from `self._redo`, push it back onto `self._undo`, and return that redone action\n- `can_undo(self)` / `can_redo(self)`: return booleans",
      "skills": [
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w04-build-stack-gcode"
      ],
      "review_prerequisites": [],
      "starter": "class DualStackUndo:\n    def __init__(self):\n        self._undo = []\n        self._redo = []\n\n    def do(self, action):\n        pass\n\n    def undo(self):\n        pass\n\n    def redo(self):\n        pass\n\n    def can_undo(self):\n        pass\n\n    def can_redo(self):\n        pass\n",
      "starter_code": "class DualStackUndo:\n    def __init__(self):\n        self._undo = []\n        self._redo = []\n\n    def do(self, action):\n        pass\n\n    def undo(self):\n        pass\n\n    def redo(self):\n        pass\n\n    def can_undo(self):\n        pass\n\n    def can_redo(self):\n        pass\n",
      "tests": [
        {
          "name": "Do, undo, redo round-trip",
          "expr": "(lambda u: (u.do('MOVE_X'), u.do('GRIP'), [u.undo(), u.can_redo(), u.redo(), u.can_undo()])[-1])(DualStackUndo())"
        },
        {
          "name": "New action after undo clears redo stack",
          "expr": "(lambda u: (u.do('MOVE_X'), u.undo(), u.do('HOME'), [u.can_redo(), u.redo(), u.undo(), u.undo()])[-1])(DualStackUndo())"
        }
      ],
      "hints": [
        "Call `self._redo.clear()` inside `do(action)` so stale redo commands cannot reappear after branching history.",
        "Return `None` safely when `undo()` or `redo()` is called on an empty stack."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Do, undo, redo round-trip",
            "expr": "(lambda u: (u.do('MOVE_X'), u.do('GRIP'), [u.undo(), u.can_redo(), u.redo(), u.can_undo()])[-1])(DualStackUndo())"
          },
          {
            "name": "New action after undo clears redo stack",
            "expr": "(lambda u: (u.do('MOVE_X'), u.undo(), u.do('HOME'), [u.can_redo(), u.redo(), u.undo(), u.undo()])[-1])(DualStackUndo())"
          }
        ]
      },
      "structureType": "stack",
      "classContract": {
        "className": "DualStackUndo",
        "methods": [
          {
            "sig": "do(self, action)",
            "summary": "Push action onto undo stack (O(1) amortized) and clear redo stack."
          },
          {
            "sig": "undo(self) / redo(self)",
            "summary": "Move top action between stacks in O(1); return None when empty."
          },
          {
            "sig": "can_undo(self) / can_redo(self)",
            "summary": "Return whether undo or redo has an action available."
          }
        ],
        "invariants": [
          "Calling do() always empties self._redo.",
          "Calling undo() or redo() on empty stacks returns None cleanly."
        ]
      },
      "watchDriver": "u = DualStackUndo()\nu.do('MOVE_X')\nu.do('GRIP')\nu.undo()\nu.redo()\n",
      "watchVar": "u"
    },
    {
      "id": "dsa-w04-chk",
      "course_id": "dsa",
      "week": 4,
      "w": 4,
      "topic": "dsa_w04_stacks_queues",
      "topicId": "dsa_w04_stacks_queues",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 4 Checkpoint · Stacks, Queues & Ring Buffers",
      "prompt": "Complete Week 4 Checkpoint. Each variant pairs a hidden-test class implementation from Week 4 with growth-class and LIFO/FIFO checks graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "stack_queue",
        "ring_buffer"
      ],
      "prerequisites": [
        "dsa_w03_linked"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "dsa-w04-chk-v0-q1",
              "course_id": "dsa",
              "week": 4,
              "w": 4,
              "topic": "dsa_w04_stacks_queues",
              "topicId": "dsa_w04_stacks_queues",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "deque.popleft() Complexity",
              "q": "What is the time complexity of `collections.deque.popleft()` on a queue holding `n` elements?",
              "prompt": "What is the time complexity of `collections.deque.popleft()` on a queue holding `n` elements?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(1)",
                "O(log n)",
                "O(n)",
                "O(n^2)"
              ],
              "skills": [
                "stack_queue",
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
              "id": "dsa-w04-chk-v0-q2",
              "course_id": "dsa",
              "week": 4,
              "w": 4,
              "topic": "dsa_w04_stacks_queues",
              "topicId": "dsa_w04_stacks_queues",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "LIFO Stack vs FIFO Queue Order",
              "q": "Items `10, 20, 30` are inserted in order into both a LIFO Stack and a FIFO Queue. If you remove one item from each, what `(stack_item, queue_item)` pair do you get?",
              "prompt": "Items `10, 20, 30` are inserted in order into both a LIFO Stack and a FIFO Queue. If you remove one item from each, what `(stack_item, queue_item)` pair do you get?",
              "code": "# Insert 10, then 20, then 30\n# stack.pop(), queue.dequeue()\n",
              "starter_code": "",
              "options": [
                "(30, 10)",
                "(10, 30)",
                "(30, 30)",
                "(10, 10)"
              ],
              "skills": [
                "stack_queue"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w04-chk-v0-c1",
              "course_id": "dsa",
              "week": 4,
              "w": 4,
              "topic": "dsa_w04_stacks_queues",
              "topicId": "dsa_w04_stacks_queues",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build Stack & G-Code Validator",
              "prompt": "Implement `Stack` (`push`, `pop`, `is_empty`, `__len__`) and `validate_gcode_brackets(line)` checking `()`, `[]`, `{}` in CNC G-code.",
              "task": "Implement `Stack` (`push`, `pop`, `is_empty`, `__len__`) and `validate_gcode_brackets(line)` checking `()`, `[]`, `{}` in CNC G-code.",
              "skills": [
                "stack_queue"
              ],
              "starter": "class Stack:\n    def __init__(self):\n        self._items = []\n\n    def push(self, x):\n        pass\n\n    def pop(self):\n        pass\n\n    def is_empty(self):\n        pass\n\n    def __len__(self):\n        return len(self._items)\n\ndef validate_gcode_brackets(line):\n    pass\n",
              "starter_code": "class Stack:\n    def __init__(self):\n        self._items = []\n\n    def push(self, x):\n        pass\n\n    def pop(self):\n        pass\n\n    def is_empty(self):\n        pass\n\n    def __len__(self):\n        return len(self._items)\n\ndef validate_gcode_brackets(line):\n    pass\n",
              "tests": [
                {
                  "name": "Valid & invalid G-code",
                  "expr": "[validate_gcode_brackets('G01 (ok [L1])'), validate_gcode_brackets('([)]'), validate_gcode_brackets('((')]"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Valid & invalid G-code",
                    "expr": "[validate_gcode_brackets('G01 (ok [L1])'), validate_gcode_brackets('([)]'), validate_gcode_brackets('((')]"
                  }
                ]
              },
              "structureType": "stack"
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "dsa-w04-chk-v1-q1",
              "course_id": "dsa",
              "week": 4,
              "w": 4,
              "topic": "dsa_w04_stacks_queues",
              "topicId": "dsa_w04_stacks_queues",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Draining a List with pop(0)",
              "q": "What is the total time complexity of removing all `n` items from a Python `list` by calling `q.pop(0)` in a loop?",
              "prompt": "What is the total time complexity of removing all `n` items from a Python `list` by calling `q.pop(0)` in a loop?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n^2)",
                "O(n)",
                "O(n log n)",
                "O(1)"
              ],
              "skills": [
                "stack_queue",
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
              "id": "dsa-w04-chk-v1-q2",
              "course_id": "dsa",
              "week": 4,
              "w": 4,
              "topic": "dsa_w04_stacks_queues",
              "topicId": "dsa_w04_stacks_queues",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "RingBuffer Modulo Wrap Index",
              "q": "In a `RingBuffer` of capacity `5`, `tail` is currently `4`. After one successful `enqueue`, what is the new value of `tail`?",
              "prompt": "In a `RingBuffer` of capacity `5`, `tail` is currently `4`. After one successful `enqueue`, what is the new value of `tail`?",
              "code": "capacity = 5\ntail = 4\ntail = (tail + 1) % capacity\nprint(tail)\n",
              "starter_code": "",
              "options": [
                "0",
                "5",
                "4",
                "1"
              ],
              "skills": [
                "ring_buffer"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w04-chk-v1-c1",
              "course_id": "dsa",
              "week": 4,
              "w": 4,
              "topic": "dsa_w04_stacks_queues",
              "topicId": "dsa_w04_stacks_queues",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build Fixed-Capacity RingBuffer",
              "prompt": "Implement `RingBuffer(capacity)` with O(1) `enqueue(self, x)` (`True`/`False` if full), `dequeue(self)` (value or `None` if empty), `peek(self)`, `items_in_order(self)`, `is_full(self)`, `is_empty(self)`, and `__len__(self)`.",
              "task": "Implement `RingBuffer(capacity)` with O(1) `enqueue(self, x)` (`True`/`False` if full), `dequeue(self)` (value or `None` if empty), `peek(self)`, `items_in_order(self)`, `is_full(self)`, `is_empty(self)`, and `__len__(self)`.",
              "skills": [
                "ring_buffer"
              ],
              "starter": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def is_empty(self):\n        return self._size == 0\n\n    def is_full(self):\n        return self._size == self._capacity\n\n    def enqueue(self, x):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def items_in_order(self):\n        pass\n",
              "starter_code": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def is_empty(self):\n        return self._size == 0\n\n    def is_full(self):\n        return self._size == self._capacity\n\n    def enqueue(self, x):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def items_in_order(self):\n        pass\n",
              "tests": [
                {
                  "name": "Wrap-around FIFO behavior",
                  "expr": "(lambda r: [r.enqueue(1), r.enqueue(2), r.enqueue(3), r.dequeue(), r.enqueue(4), r.peek(), r.items_in_order(), r.dequeue(), r.dequeue()])(RingBuffer(2))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Wrap-around FIFO behavior",
                    "expr": "(lambda r: [r.enqueue(1), r.enqueue(2), r.enqueue(3), r.dequeue(), r.enqueue(4), r.peek(), r.items_in_order(), r.dequeue(), r.dequeue()])(RingBuffer(2))"
                  }
                ]
              },
              "structureType": "ring_buffer"
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "dsa-w04-chk-v2-q1",
              "course_id": "dsa",
              "week": 4,
              "w": 4,
              "topic": "dsa_w04_stacks_queues",
              "topicId": "dsa_w04_stacks_queues",
              "difficulty": 1,
              "diff": 1,
              "difficultyLabel": "basic",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "RingBuffer Operation Complexity",
              "q": "What is the time complexity of `RingBuffer.enqueue()` and `RingBuffer.dequeue()` on a buffer of capacity `C`?",
              "prompt": "What is the time complexity of `RingBuffer.enqueue()` and `RingBuffer.dequeue()` on a buffer of capacity `C`?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(1)",
                "O(log C)",
                "O(C)",
                "O(C^2)"
              ],
              "skills": [
                "ring_buffer",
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
              "id": "dsa-w04-chk-v2-q2",
              "course_id": "dsa",
              "week": 4,
              "w": 4,
              "topic": "dsa_w04_stacks_queues",
              "topicId": "dsa_w04_stacks_queues",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Why Bracket Counters Fail",
              "q": "Why does `'([)]'` fail bracket validation even though the count of `(` equals `)` and `[` equals `]`?",
              "prompt": "Why does `'([)]'` fail bracket validation even though the count of `(` equals `)` and `[` equals `]`?",
              "code": "",
              "starter_code": "",
              "options": [
                "Because `)` closes while `[` is still the most recently opened bracket (violating LIFO nesting)",
                "Because square brackets cannot appear inside parentheses in Python",
                "Because `(` must appear at least twice before `)`",
                "Because counters only work on queues, not stacks"
              ],
              "skills": [
                "stack_queue"
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "dsa-w04-chk-v2-c1",
              "course_id": "dsa",
              "week": 4,
              "w": 4,
              "topic": "dsa_w04_stacks_queues",
              "topicId": "dsa_w04_stacks_queues",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build FIFO JobQueue with deque",
              "prompt": "Implement `JobQueue()` backed by `collections.deque` with O(1) `enqueue(self, job)`, O(1) `dequeue(self)` (returning `None` when empty), `peek(self)` (returning `None` when empty), and `__len__(self)`.",
              "task": "Implement `JobQueue()` backed by `collections.deque` with O(1) `enqueue(self, job)`, O(1) `dequeue(self)` (returning `None` when empty), `peek(self)` (returning `None` when empty), and `__len__(self)`.",
              "skills": [
                "stack_queue"
              ],
              "starter": "from collections import deque\n\nclass JobQueue:\n    def __init__(self):\n        self._q = deque()\n\n    def enqueue(self, job):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def __len__(self):\n        return len(self._q)\n",
              "starter_code": "from collections import deque\n\nclass JobQueue:\n    def __init__(self):\n        self._q = deque()\n\n    def enqueue(self, job):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def __len__(self):\n        return len(self._q)\n",
              "tests": [
                {
                  "name": "FIFO enqueue, peek, dequeue, and empty None",
                  "expr": "(lambda q: (q.enqueue('J1'), q.enqueue('J2'), [q.peek(), q.dequeue(), len(q), q.dequeue(), q.dequeue()])[-1])(JobQueue())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "FIFO enqueue, peek, dequeue, and empty None",
                    "expr": "(lambda q: (q.enqueue('J1'), q.enqueue('J2'), [q.peek(), q.dequeue(), len(q), q.dequeue(), q.dequeue()])[-1])(JobQueue())"
                  }
                ]
              },
              "structureType": "queue"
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
      "big_o": {
        "title": "Big-O Growth & Scaling",
        "week": "Week 1",
        "concept": "Big-O describes how work scales as input size n doubles: O(1) stays flat (~1x), O(n) doubles (~2x), and O(n^2) quadruples (~4x). Always state whether a bound is worst-case, expected/average-case (like Python set/dict lookup), or amortized (Week 2).",
        "example": "# O(n + m) expected lookup using a set (O(n) when m = n):\nfault_set = set(known_faults)\nhits = 0\nfor sid in incoming:\n    if sid in fault_set:\n        hits += 1",
        "mistake": "Writing `x in a_list` (or rebuilding `set(known_faults)`) inside a loop over m items, creating O(m * n) worst-case work (O(n^2) when m = n).",
        "strategy": "Measure estimated operation counts in PyQuest Complexity Lab at n, 2n, and 4n: check whether doubling n keeps ops flat (O(1)), doubles (O(n)), or quadruples (O(n^2))."
      },
      "benchmark": {
        "title": "Measuring Cost: Cost Model & Batched time.perf_counter()",
        "week": "Week 1",
        "concept": "PyQuest's Complexity Lab computes repeatable estimated operation counts within one fixed Python runtime (filtering out CPU-load noise), while `time.perf_counter()` (never `time.time()`) measures monotonic wall-clock time across batches of queries.",
        "example": "import time\nfault_set = set(known_faults)\nt0 = time.perf_counter()\nhits = 0\nfor q in queries[:1000]:\n    if q in fault_set:\n        hits += 1\nelapsed_ms = (time.perf_counter() - t0) * 1000",
        "mistake": "Timing a single tiny lookup once with `time.time()`, hiding upfront `set(...)` build cost unfairly, or claiming finite benchmarks mathematically prove Big-O.",
        "strategy": "Time a batch of 100–1,000 queries with `time.perf_counter()`, test doubling sizes n (e.g., 20, 40, 80, 160, 320), and combine Big-O analysis with measured evidence."
      },
      "classes_primer": {
        "title": "Python Classes Primer: self, __init__, __len__, __getitem__ & __repr__",
        "week": "Week 2",
        "concept": "A class bundles data (attributes stored on `self`) with behavior (methods whose first parameter is always `self`). `__init__` initializes each instance, `__repr__` formats readable output, and `__len__`/`__getitem__` enable `len(obj)` and `obj[i]`.",
        "example": "class SensorReading:\n    def __init__(self, sensor_id, value, unit=\"deg\"):\n        self.sensor_id = sensor_id\n        self.value = value\n        self.unit = unit\n\n    def is_above(self, limit):\n        return self.value > limit\n\n    def __repr__(self):\n        return f\"SensorReading({self.sensor_id}, {self.value}, {self.unit})\"",
        "mistake": "Forgetting `self` in a method header (`def add(code):`), omitting `self.` when saving attributes, or using mutable defaults like `initial_codes=[]`.",
        "strategy": "Check three things on every class method: `self` is parameter #1, all state reads/writes use `self.<attr>`, and optional containers default to `None`."
      },
      "dynamic_array": {
        "title": "Growable Arrays & O(1) Amortized Doubling",
        "week": "Week 2",
        "concept": "A `DynamicArray` stores items in a contiguous backing array of size `_capacity` with `_size` active elements. Indexed read `arr[i]` is O(1). Doubling `_capacity` when full keeps `append()` O(1) amortized (total resize copies <= 2n - 2 < 2n), whereas `insert(0)` shifts all elements in O(n).",
        "example": "if self._size == self._capacity:\n    new_data = [None] * (self._capacity * 2)\n    for i in range(self._size):\n        new_data[i] = self._data[i]\n    self._data = new_data\n    self._capacity *= 2",
        "mistake": "Growing capacity by +1 (O(n^2) total copies), checking `index < self._capacity` instead of `index < self._size`, or forgetting to clear popped slots to `None`.",
        "strategy": "Enforce `0 <= index < self._size` in `__getitem__`, expose plain `capacity(self)`, double capacity on resize, and copy into a new array before replacing `self._data`."
      },
      "linked_list": {
        "title": "Linked Lists & Safe Pointer Rewiring",
        "week": "Week 3",
        "concept": "A singly linked list chains `Node(value, next_node=None)` objects from `self.head` to `None`. Front insertion (`prepend`) and `pop_head()` (returning `None` on empty) are strict O(1) with zero shifts, while indexing and search traverse pointers in O(n).",
        "example": "# Safe prepend (O(1)):\nself.head = Node(value, self.head)\n\n# Safe in-place splice after prev:\nnew_node.next = prev.next\nprev.next = new_node",
        "mistake": "Overwriting `self.head` or `prev.next` before saving or linking the existing `.next` pointer, dropping the rest of the chain or creating a self-cycle.",
        "strategy": "Draw boxes and arrows first, link the new node's `.next` before mutating `head`/`prev.next`, and always test empty, 1-node, head, and tail cases."
      },
      "stack_queue": {
        "title": "Stacks (LIFO), Queues (FIFO) & Deques",
        "week": "Week 4",
        "concept": "A `Stack` removes the most recently added item (LIFO — ideal for `validate_gcode_brackets` and `DualStackUndo`, with `push` O(1) amortized). A Queue removes the oldest item (FIFO — use `collections.deque.popleft()` or a `RingBuffer` for O(1) removal).",
        "example": "from collections import deque\nq = deque()\nq.append('JOB-1')\nfirst = q.popleft()  # O(1) FIFO removal",
        "mistake": "Using `list.pop(0)` for a queue (O(n) per removal -> O(n^2) to drain n items), or counting brackets without a stack (misses interleaved `([)]`).",
        "strategy": "Match access pattern to structure: LIFO -> `Stack` (`list.append`/`pop`), FIFO -> `JobQueue` (`deque.append`/`popleft`) or `RingBuffer`."
      },
      "ring_buffer": {
        "title": "Fixed-Capacity Ring Buffers (Circular Wrap-Around)",
        "week": "Week 4",
        "concept": "A `RingBuffer` uses a fixed array `[None] * capacity` with `_head` (read index), `_tail` (write index), and `_size`. Pointers wrap cleanly via `(idx + 1) % self._capacity`, giving strict O(1) non-throwing `enqueue` (`True`/`False`) and `dequeue` (item or `None`).",
        "example": "self._buf[self._tail] = x\nself._tail = (self._tail + 1) % self._capacity\nself._size += 1",
        "mistake": "Forgetting `% self._capacity` (IndexError on wrap-around) or testing `_head == _tail` without tracking `_size` (confusing empty with full).",
        "strategy": "Track `_size` explicitly (`is_empty`: `_size == 0`, `is_full`: `_size == _capacity`), return `False`/`None` on full/empty, and wrap both `_head` and `_tail` with `% self._capacity`."
      }
    },
    "weekToTopics": {
      "dsa_w01_measure": [
        "big_o",
        "benchmark"
      ],
      "dsa_w02_arrays": [
        "dynamic_array",
        "classes_primer",
        "benchmark"
      ],
      "dsa_w03_linked": [
        "linked_list",
        "classes_primer"
      ],
      "dsa_w04_stacks_queues": [
        "stack_queue",
        "ring_buffer",
        "big_o"
      ],
      "dsa_w05_recursion": [
        "big_o",
        "stack_queue"
      ],
      "dsa_w06_search": [
        "big_o",
        "benchmark",
        "dynamic_array"
      ],
      "dsa_w07_sort": [
        "big_o",
        "benchmark",
        "dynamic_array"
      ],
      "dsa_w08_hashing": [
        "big_o",
        "benchmark",
        "linked_list"
      ],
      "dsa_w09_heaps": [
        "big_o",
        "dynamic_array",
        "benchmark"
      ],
      "dsa_w10_trees": [
        "linked_list",
        "stack_queue"
      ],
      "dsa_w11_bst": [
        "linked_list",
        "big_o"
      ],
      "dsa_w12_graphs": [
        "stack_queue",
        "big_o"
      ],
      "dsa_w13_grid_bfs": [
        "stack_queue",
        "big_o"
      ],
      "dsa_w14_capstone": [
        "big_o",
        "benchmark",
        "ring_buffer",
        "stack_queue"
      ]
    }
  }
};

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.dsa = packData.dsa || {};
  packData.dsa.bankW01W04 = deepFreeze(DATA);
})();
