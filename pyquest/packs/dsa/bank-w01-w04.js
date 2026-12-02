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
      "title": "Welcome to PyQuest DSA: Count Scan Steps",
      "prompt": "Welcome to PyQuest DSA! In this course you will BUILD data structures, WATCH them step by step, and MEASURE their operation counts.\n\nWrite `count_scan_steps(readings, target)` that checks items from index `0` onward and returns how many elements were inspected until `target` is found (inclusive). If `target` is not in `readings`, return `len(readings)`.",
      "task": "Welcome to PyQuest DSA! In this course you will BUILD data structures, WATCH them step by step, and MEASURE their operation counts.\n\nWrite `count_scan_steps(readings, target)` that checks items from index `0` onward and returns how many elements were inspected until `target` is found (inclusive). If `target` is not in `readings`, return `len(readings)`.",
      "skills": [
        "benchmark",
        "big_o"
      ],
      "prerequisites": [],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "starter": "def count_scan_steps(readings, target):\n    # Count how many elements are inspected until target is found.\n    steps = 0\n    # TODO: loop over readings, increment steps, and stop on match\n    return steps\n",
      "starter_code": "def count_scan_steps(readings, target):\n    # Count how many elements are inspected until target is found.\n    steps = 0\n    # TODO: loop over readings, increment steps, and stop on match\n    return steps\n",
      "tests": [
        {
          "name": "Found at index 2 (3 steps)",
          "expr": "count_scan_steps([10, 20, 30, 40], 30)"
        },
        {
          "name": "Found at index 0 (1 step)",
          "expr": "count_scan_steps([10, 20, 30], 10)"
        },
        {
          "name": "Missing target inspects all items",
          "expr": "count_scan_steps([10, 20, 30, 40], 99)"
        }
      ],
      "hints": [
        "Increment `steps` before checking `if item == target:` so finding the first element counts as 1 step.",
        "If the loop finishes without finding `target`, `steps` already equals `len(readings)`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Found at index 2 (3 steps)",
            "expr": "count_scan_steps([10, 20, 30, 40], 30)"
          },
          {
            "name": "Found at index 0 (1 step)",
            "expr": "count_scan_steps([10, 20, 30], 10)"
          },
          {
            "name": "Missing target inspects all items",
            "expr": "count_scan_steps([10, 20, 30, 40], 99)"
          }
        ]
      },
      "story": "New to PyQuest? Write a short Python function, click Run & Check, and watch your code run against visible and hidden tests.",
      "fn": "count_scan_steps",
      "tags": [
        "onboarding"
      ]
    },
    {
      "id": "dsa-w01-classes-1",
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
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Python Classes Primer 1: SensorReading",
      "prompt": "Every data structure you build in DSA is a Python `class`. Implement `SensorReading(sensor_id, value, limit=100.0)` with:\n- `__init__(self, sensor_id, value, limit=100.0)`: store `self.sensor_id`, `self.value`, and `self.limit`\n- `is_alarm(self)`: return `True` when `self.value > self.limit`, else `False`\n- `apply_offset(self, delta)`: add `delta` to `self.value` and return the updated `self.value`\n- `__repr__(self)`: return `f\"SensorReading({self.sensor_id!r}, {self.value})\"`",
      "task": "Every data structure you build in DSA is a Python `class`. Implement `SensorReading(sensor_id, value, limit=100.0)` with:\n- `__init__(self, sensor_id, value, limit=100.0)`: store `self.sensor_id`, `self.value`, and `self.limit`\n- `is_alarm(self)`: return `True` when `self.value > self.limit`, else `False`\n- `apply_offset(self, delta)`: add `delta` to `self.value` and return the updated `self.value`\n- `__repr__(self)`: return `f\"SensorReading({self.sensor_id!r}, {self.value})\"`",
      "skills": [
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w01-onboard"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp2:adv_funcs"
      ],
      "starter": "class SensorReading:\n    def __init__(self, sensor_id, value, limit=100.0):\n        # Store attributes on self\n        pass\n\n    def is_alarm(self):\n        pass\n\n    def apply_offset(self, delta):\n        pass\n\n    def __repr__(self):\n        pass\n",
      "starter_code": "class SensorReading:\n    def __init__(self, sensor_id, value, limit=100.0):\n        # Store attributes on self\n        pass\n\n    def is_alarm(self):\n        pass\n\n    def apply_offset(self, delta):\n        pass\n\n    def __repr__(self):\n        pass\n",
      "tests": [
        {
          "name": "Stores attributes & repr",
          "expr": "(lambda r: [r.sensor_id, r.value, r.limit, repr(r)])(SensorReading('T1', 72.5, 80.0))"
        },
        {
          "name": "Alarm boundary & offset",
          "expr": "(lambda r: [r.is_alarm(), r.apply_offset(10.0), r.is_alarm()])(SensorReading('T1', 75.0, 80.0))"
        }
      ],
      "hints": [
        "Every method inside a class takes `self` as its first parameter and reads/writes instance fields via `self.name`.",
        "In `__repr__`, `{self.sensor_id!r}` puts quotes around the string ID automatically."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Stores attributes & repr",
            "expr": "(lambda r: [r.sensor_id, r.value, r.limit, repr(r)])(SensorReading('T1', 72.5, 80.0))"
          },
          {
            "name": "Alarm boundary & offset",
            "expr": "(lambda r: [r.is_alarm(), r.apply_offset(10.0), r.is_alarm()])(SensorReading('T1', 75.0, 80.0))"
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
            "sig": "__init__(self, sensor_id, value, limit=100.0)",
            "summary": "Store sensor_id, value, and limit on self."
          },
          {
            "sig": "is_alarm(self)",
            "summary": "Return True strictly when self.value > self.limit."
          },
          {
            "sig": "apply_offset(self, delta)",
            "summary": "Add delta to self.value in place and return the new value."
          },
          {
            "sig": "__repr__(self)",
            "summary": "Return \"SensorReading('<id>', <value>)\"."
          }
        ],
        "invariants": [
          "Each SensorReading instance holds its own attributes on self.",
          "apply_offset mutates self.value and affects subsequent is_alarm() calls."
        ]
      },
      "watchDriver": "r1 = SensorReading('T1', 74.0, 80.0)\nr2 = SensorReading('T2', 91.5, 80.0)\nreadings = [r1, r2]\nr1.apply_offset(10.0)\nreadings.append(SensorReading('T3', 60.0))\n",
      "watchVar": "readings"
    },
    {
      "id": "dsa-w01-trace-lookup",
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
      "title": "Watch It: SensorReading Log & Linear Scan",
      "q": "Step through Trace It to watch `SensorLog` store `SensorReading` objects and scan for missing ID `'Z9'`. If the number of stored readings doubles from `n` to `2n`, how does the worst-case number of scan comparisons change?",
      "prompt": "Step through Trace It to watch `SensorLog` store `SensorReading` objects and scan for missing ID `'Z9'`. If the number of stored readings doubles from `n` to `2n`, how does the worst-case number of scan comparisons change?",
      "code": "class SensorReading:\n    def __init__(self, sid, temp):\n        self.sid = sid\n        self.temp = temp\n    def __repr__(self):\n        return f\"{self.sid}:{self.temp}C\"\n\nclass SensorLog:\n    def __init__(self):\n        self.items = []\n    def add(self, reading):\n        self.items.append(reading)\n    def find(self, target_sid):\n        for r in self.items:\n            if r.sid == target_sid:\n                return r\n        return None\n",
      "starter_code": "",
      "options": [
        "Doubles (~2x comparisons) — O(n) linear growth",
        "Stays constant (1 comparison) — O(1) growth",
        "Quadruples (~4x comparisons) — O(n^2) growth",
        "Increases by only 1 comparison — O(log n) growth"
      ],
      "skills": [
        "big_o",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w01-classes-1"
      ],
      "review_prerequisites": [
        "cp1:lists"
      ],
      "hints": [
        "When `'Z9'` is missing, `find()` must inspect every single item in `self.items` from start to end.",
        "Doubling the list length doubles the number of loop iterations."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "trace_structure",
        "harness": false
      },
      "tags": [
        "classes_primer"
      ],
      "structureType": "array",
      "driver": "log = SensorLog()\nlog.add(SensorReading('T1', 64))\nlog.add(SensorReading('T2', 71))\nlog.add(SensorReading('T3', 68))\nlog.add(SensorReading('T4', 79))\nhit = log.find('Z9')\n",
      "watchDriver": "log = SensorLog()\nlog.add(SensorReading('T1', 64))\nlog.add(SensorReading('T2', 71))\nlog.add(SensorReading('T3', 68))\nlog.add(SensorReading('T4', 79))\nhit = log.find('Z9')\n",
      "watchVar": "log",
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
      "title": "Measure It: list vs set Lookup",
      "prompt": "The starter function `count_active_faults(incoming_ids, known_faults)` checks `if sid in known_faults:` where `known_faults` is a `list`. Because `in` on a `list` scans linearly inside a loop over `incoming_ids`, total operations grow as O(n^2)!\n\n1. Click **Measure** first to see the quadratic curve.\n2. Convert `known_faults` to a `set` once before the loop so the whole check runs in **O(n)** under the op budget.\n3. Select the Big-O growth class of your fast implementation.",
      "task": "The starter function `count_active_faults(incoming_ids, known_faults)` checks `if sid in known_faults:` where `known_faults` is a `list`. Because `in` on a `list` scans linearly inside a loop over `incoming_ids`, total operations grow as O(n^2)!\n\n1. Click **Measure** first to see the quadratic curve.\n2. Convert `known_faults` to a `set` once before the loop so the whole check runs in **O(n)** under the op budget.\n3. Select the Big-O growth class of your fast implementation.",
      "skills": [
        "big_o",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w01-trace-lookup"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:dicts"
      ],
      "starter": "def count_active_faults(incoming_ids, known_faults):\n    # Currently O(n^2): checking membership in a list inside a loop!\n    total = 0\n    for sid in incoming_ids:\n        if sid in known_faults:\n            total += 1\n    return total\n",
      "starter_code": "def count_active_faults(incoming_ids, known_faults):\n    # Currently O(n^2): checking membership in a list inside a loop!\n    total = 0\n    for sid in incoming_ids:\n        if sid in known_faults:\n            total += 1\n    return total\n",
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
        "Build `fault_set = set(known_faults)` once before the `for` loop (not inside the loop!).",
        "Each `sid in fault_set` check is O(1) average time, so n checks take O(n) total."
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
        "label": "O(n) set lookup budget at n=320"
      },
      "compareSeries": {
        "label": "Naive list scan O(n^2)",
        "code": "def count_active_faults(incoming_ids, known_faults):\n    total = 0\n    for sid in incoming_ids:\n        if sid in known_faults:\n            total += 1\n    return total\n",
        "driverTemplate": "known = list(range(n))\nincoming = list(range(n // 2, n + n // 2))\nmatched = count_active_faults(incoming, known)\n"
      }
    },
    {
      "id": "dsa-w01-build-fault-registry",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "CORE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: FaultRegistry (O(1) Set Lookup)",
      "prompt": "Implement `FaultRegistry(initial_codes=None)` backed by a Python `set` (`self._codes`) for O(1) fault lookup:\n- `__init__(self, initial_codes=None)`: initialize `self._codes` from `initial_codes` if given, else empty `set()`\n- `add(self, code)`: register `code`\n- `remove(self, code)`: discard `code` safely (do NOT raise an error if missing)\n- `has(self, code)`: return `True` if active, else `False`\n- `__len__(self)`: return number of unique active codes\n- `all_sorted(self)`: return `sorted(self._codes)`",
      "task": "Implement `FaultRegistry(initial_codes=None)` backed by a Python `set` (`self._codes`) for O(1) fault lookup:\n- `__init__(self, initial_codes=None)`: initialize `self._codes` from `initial_codes` if given, else empty `set()`\n- `add(self, code)`: register `code`\n- `remove(self, code)`: discard `code` safely (do NOT raise an error if missing)\n- `has(self, code)`: return `True` if active, else `False`\n- `__len__(self)`: return number of unique active codes\n- `all_sorted(self)`: return `sorted(self._codes)`",
      "skills": [
        "classes_primer",
        "big_o",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w01-classes-1"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp2:adv_funcs"
      ],
      "starter": "class FaultRegistry:\n    def __init__(self, initial_codes=None):\n        self._codes = set()\n        # TODO: load initial_codes if provided\n\n    def add(self, code):\n        pass\n\n    def remove(self, code):\n        pass\n\n    def has(self, code):\n        pass\n\n    def __len__(self):\n        pass\n\n    def all_sorted(self):\n        pass\n",
      "starter_code": "class FaultRegistry:\n    def __init__(self, initial_codes=None):\n        self._codes = set()\n        # TODO: load initial_codes if provided\n\n    def add(self, code):\n        pass\n\n    def remove(self, code):\n        pass\n\n    def has(self, code):\n        pass\n\n    def __len__(self):\n        pass\n\n    def all_sorted(self):\n        pass\n",
      "tests": [
        {
          "name": "Add, deduplicate, and check membership",
          "expr": "(lambda r: (r.add('E2'), r.add('E1'), [len(r), r.has('E2'), r.has('E9'), r.all_sorted()])[-1])(FaultRegistry(['E1', 'E3']))"
        },
        {
          "name": "Safe remove on existing and missing code",
          "expr": "(lambda r: (r.remove('E2'), r.remove('NOPE'), [len(r), r.all_sorted()])[-1])(FaultRegistry(['E2', 'E5']))"
        }
      ],
      "hints": [
        "Use `self._codes.discard(code)` instead of `.remove(code)` so missing codes never raise `KeyError`.",
        "Return `code in self._codes` in `has()` for O(1) set lookup."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Add, deduplicate, and check membership",
            "expr": "(lambda r: (r.add('E2'), r.add('E1'), [len(r), r.has('E2'), r.has('E9'), r.all_sorted()])[-1])(FaultRegistry(['E1', 'E3']))"
          },
          {
            "name": "Safe remove on existing and missing code",
            "expr": "(lambda r: (r.remove('E2'), r.remove('NOPE'), [len(r), r.all_sorted()])[-1])(FaultRegistry(['E2', 'E5']))"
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
            "summary": "Create self._codes set safely using None sentinel."
          },
          {
            "sig": "add(self, code)",
            "summary": "Add a fault code in O(1)."
          },
          {
            "sig": "remove(self, code)",
            "summary": "Remove a fault code if present without raising KeyError."
          },
          {
            "sig": "has(self, code)",
            "summary": "Return True if code is active in O(1)."
          },
          {
            "sig": "__len__(self)",
            "summary": "Return count of unique active codes."
          },
          {
            "sig": "all_sorted(self)",
            "summary": "Return sorted list of active codes."
          }
        ],
        "invariants": [
          "No duplicate fault codes are stored.",
          "Removing an absent code is a safe no-op."
        ]
      },
      "watchDriver": "reg = FaultRegistry(['E4', 'E1'])\nreg.add('E2')\nreg.add('E1')\nreg.remove('E9')\nactive = reg.all_sorted()\n",
      "watchVar": "active"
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
      "q": "You measure an algorithm with `count_ops`:\n- At `n = 100`: ~10,200 ops\n- At `n = 200`: ~40,400 ops\n- At `n = 400`: ~160,800 ops\n\nWhich Big-O growth class best describes this curve?",
      "prompt": "You measure an algorithm with `count_ops`:\n- At `n = 100`: ~10,200 ops\n- At `n = 200`: ~40,400 ops\n- At `n = 400`: ~160,800 ops\n\nWhich Big-O growth class best describes this curve?",
      "code": "",
      "starter_code": "",
      "options": [
        "O(n^2)",
        "O(n)",
        "O(n log n)",
        "O(log n)",
        "O(1)"
      ],
      "skills": [
        "big_o",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w01-measure-list-vs-set"
      ],
      "review_prerequisites": [],
      "hints": [
        "Divide the ops at `n = 200` by the ops at `n = 100`: `40400 / 10200 ≈ 4`.",
        "When doubling `n` multiplies work by `2^2 = 4`, the growth is quadratic: O(n^2)."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "dsa-w01-prac-classes-self",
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
      "activity_type": "predict",
      "activity_family": "quiz",
      "kind": "predict",
      "title": "Classes Primer: Tracing self & __repr__",
      "q": "What does this `MotorNode` class snippet print?",
      "prompt": "What does this `MotorNode` class snippet print?",
      "code": "class MotorNode:\n    def __init__(self, name, rpm=0):\n        self.name = name\n        self.rpm = rpm\n\n    def boost(self, delta):\n        self.rpm += delta\n\n    def __repr__(self):\n        return f\"{self.name}@{self.rpm}\"\n\nm1 = MotorNode('M1', 100)\nm2 = MotorNode('M2')\nm1.boost(50)\nprint(m1, m2)\n",
      "starter_code": "",
      "options": [
        "M1@150 M2@0",
        "M1@150 M2@50",
        "M1@100 M2@0",
        "M1@50 M2@0"
      ],
      "skills": [
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w01-classes-1"
      ],
      "review_prerequisites": [],
      "hints": [
        "`m1.boost(50)` passes `m1` as `self`, so only `m1.rpm` increases from 100 to 150.",
        "`m2` used the default `rpm=0` and was never boosted."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      },
      "tags": [
        "classes_primer"
      ]
    },
    {
      "id": "dsa-w01-prac-edge-registry",
      "course_id": "dsa",
      "week": 1,
      "w": 1,
      "topic": "dsa_w01_measure",
      "topicId": "dsa_w01_measure",
      "part": "PRACTICE",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Edge Cases: UniqueBatchCounter",
      "prompt": "Build `UniqueBatchCounter` to track streamed sensor IDs with O(1) duplicate detection:\n- `__init__(self)`: initialize empty `self._seen = set()` and `self._total = 0`\n- `record(self, item_id)`: increment total count, add `item_id` to `self._seen`, and return `True` if this was a **new** ID or `False` if already seen\n- `seen(self, item_id)`: return `bool` in O(1)\n- `unique_count(self)`: return number of distinct IDs\n- `total_count(self)`: return total `record()` calls (including duplicates)",
      "task": "Build `UniqueBatchCounter` to track streamed sensor IDs with O(1) duplicate detection:\n- `__init__(self)`: initialize empty `self._seen = set()` and `self._total = 0`\n- `record(self, item_id)`: increment total count, add `item_id` to `self._seen`, and return `True` if this was a **new** ID or `False` if already seen\n- `seen(self, item_id)`: return `bool` in O(1)\n- `unique_count(self)`: return number of distinct IDs\n- `total_count(self)`: return total `record()` calls (including duplicates)",
      "skills": [
        "big_o",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w01-build-fault-registry"
      ],
      "review_prerequisites": [],
      "starter": "class UniqueBatchCounter:\n    def __init__(self):\n        self._seen = set()\n        self._total = 0\n\n    def record(self, item_id):\n        pass\n\n    def seen(self, item_id):\n        pass\n\n    def unique_count(self):\n        pass\n\n    def total_count(self):\n        pass\n",
      "starter_code": "class UniqueBatchCounter:\n    def __init__(self):\n        self._seen = set()\n        self._total = 0\n\n    def record(self, item_id):\n        pass\n\n    def seen(self, item_id):\n        pass\n\n    def unique_count(self):\n        pass\n\n    def total_count(self):\n        pass\n",
      "tests": [
        {
          "name": "Empty counter starts at zero",
          "expr": "(lambda c: [c.unique_count(), c.total_count(), c.seen('S1')])(UniqueBatchCounter())"
        },
        {
          "name": "Duplicates return False and bump total only",
          "expr": "(lambda c: [c.record('A'), c.record('B'), c.record('A'), c.unique_count(), c.total_count()])(UniqueBatchCounter())"
        }
      ],
      "hints": [
        "Check `is_new = item_id not in self._seen` BEFORE calling `self._seen.add(item_id)`.",
        "Remember `0` and `None` are valid IDs — never test truthiness with `if item_id:`!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Empty counter starts at zero",
            "expr": "(lambda c: [c.unique_count(), c.total_count(), c.seen('S1')])(UniqueBatchCounter())"
          },
          {
            "name": "Duplicates return False and bump total only",
            "expr": "(lambda c: [c.record('A'), c.record('B'), c.record('A'), c.unique_count(), c.total_count()])(UniqueBatchCounter())"
          }
        ]
      },
      "tags": [
        "classes_primer"
      ],
      "structureType": "array",
      "classContract": {
        "className": "UniqueBatchCounter",
        "methods": [
          {
            "sig": "record(self, item_id)",
            "summary": "Record item_id; return True if first time seen, False if duplicate."
          },
          {
            "sig": "seen(self, item_id)",
            "summary": "Return True if item_id was recorded."
          },
          {
            "sig": "unique_count(self)",
            "summary": "Return count of distinct item IDs."
          },
          {
            "sig": "total_count(self)",
            "summary": "Return total number of record() calls."
          }
        ],
        "invariants": [
          "0 <= unique_count() <= total_count()"
        ]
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
      "estimated_minutes": 20,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: O(n) Duplicate Sensor ID Detector",
      "prompt": "The starter `find_duplicate_ids(ids)` compares every pair `(i, j)` in a nested loop — **O(n^2)**!\n\nRewrite `find_duplicate_ids(ids)` to return a **sorted list of unique IDs that appear at least twice** using a single O(n) pass with `set`s so it stays under the strict server operation budget at `n = 320`, then classify its growth class.",
      "task": "The starter `find_duplicate_ids(ids)` compares every pair `(i, j)` in a nested loop — **O(n^2)**!\n\nRewrite `find_duplicate_ids(ids)` to return a **sorted list of unique IDs that appear at least twice** using a single O(n) pass with `set`s so it stays under the strict server operation budget at `n = 320`, then classify its growth class.",
      "skills": [
        "big_o",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w01-measure-list-vs-set"
      ],
      "review_prerequisites": [],
      "starter": "def find_duplicate_ids(ids):\n    # Slow O(n^2) baseline: compares every pair\n    dups = set()\n    for i in range(len(ids)):\n        for j in range(i + 1, len(ids)):\n            if ids[i] == ids[j]:\n                dups.add(ids[i])\n    return sorted(dups)\n",
      "starter_code": "def find_duplicate_ids(ids):\n    # Slow O(n^2) baseline: compares every pair\n    dups = set()\n    for i in range(len(ids)):\n        for j in range(i + 1, len(ids)):\n            if ids[i] == ids[j]:\n                dups.add(ids[i])\n    return sorted(dups)\n",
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
          "name": "Finds and sorts unique duplicates",
          "expr": "find_duplicate_ids(['S3', 'S1', 'S3', 'S2', 'S1', 'S1'])"
        },
        {
          "name": "No duplicates returns empty list",
          "expr": "find_duplicate_ids([10, 20, 30])"
        }
      ],
      "hints": [
        "Keep two sets: `seen` for IDs encountered at least once, and `dups` for IDs seen a second time.",
        "Sorting only the small `dups` set at the end keeps the scan O(n) on typical inputs with few duplicates."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Finds and sorts unique duplicates",
            "expr": "find_duplicate_ids(['S3', 'S1', 'S3', 'S2', 'S1', 'S1'])"
          },
          {
            "name": "No duplicates returns empty list",
            "expr": "find_duplicate_ids([10, 20, 30])"
          }
        ]
      },
      "opBudget": {
        "n": 320,
        "maxOps": 15000,
        "label": "O(n) duplicate detector budget at n=320"
      },
      "compareSeries": {
        "label": "Nested loop O(n^2)",
        "code": "def find_duplicate_ids(ids):\n    dups = set()\n    for i in range(len(ids)):\n        for j in range(i + 1, len(ids)):\n            if ids[i] == ids[j]:\n                dups.add(ids[i])\n    return sorted(dups)\n",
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
      "prompt": "Notice that `count_close_pairs(readings, tol)` runs its inner loop from `j = i + 1` to `n - 1` (roughly `n * (n - 1) / 2` pairs — half of a full `n x n` square).\n\nRun **Measure** across `n = [20, 40, 80, 160]` and determine its Big-O growth class. Does the constant factor `1/2` change the Big-O class?",
      "task": "Notice that `count_close_pairs(readings, tol)` runs its inner loop from `j = i + 1` to `n - 1` (roughly `n * (n - 1) / 2` pairs — half of a full `n x n` square).\n\nRun **Measure** across `n = [20, 40, 80, 160]` and determine its Big-O growth class. Does the constant factor `1/2` change the Big-O class?",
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
        "Compare the measured ops at `n = 80` vs `n = 160`: doubling `n` still multiplies ops by ~4x.",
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
      "title": "Week 1 Checkpoint · Measuring Cost & Classes Primer",
      "prompt": "Complete Week 1 Checkpoint. Each variant pairs a hidden-test class implementation with growth-class checks graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "big_o",
        "benchmark",
        "classes_primer"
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
              "q": "An algorithm runs ~120 ops at n = 10, ~480 ops at n = 20, and ~1,920 ops at n = 40. What is its growth class?",
              "prompt": "An algorithm runs ~120 ops at n = 10, ~480 ops at n = 20, and ~1,920 ops at n = 40. What is its growth class?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n^2)",
                "O(n)",
                "O(n log n)",
                "O(log n)",
                "O(1)"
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
              "activity_type": "predict",
              "activity_family": "quiz",
              "kind": "predict",
              "title": "Classes Primer Trace",
              "q": "What does this class snippet print?",
              "prompt": "What does this class snippet print?",
              "code": "class Gauge:\n    def __init__(self, v):\n        self.v = v\n    def add(self, d):\n        self.v += d\n    def __repr__(self):\n        return f'G({self.v})'\ng = Gauge(10)\ng.add(5)\nprint(g)\n",
              "starter_code": "",
              "options": [
                "G(15)",
                "G(10)",
                "G(5)",
                "Gauge(15)"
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
              "id": "dsa-w01-chk-v0-c1",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build AllowedIdSet Class",
              "prompt": "Implement `AllowedIdSet` backed by a `set` with `allow(self, code)`, `revoke(self, code)` (safe if absent), `is_allowed(self, code)`, and `__len__(self)`.",
              "task": "Implement `AllowedIdSet` backed by a `set` with `allow(self, code)`, `revoke(self, code)` (safe if absent), `is_allowed(self, code)`, and `__len__(self)`.",
              "skills": [
                "classes_primer",
                "big_o"
              ],
              "starter": "class AllowedIdSet:\n    def __init__(self):\n        self._ids = set()\n    def allow(self, code):\n        pass\n    def revoke(self, code):\n        pass\n    def is_allowed(self, code):\n        pass\n    def __len__(self):\n        pass\n",
              "starter_code": "class AllowedIdSet:\n    def __init__(self):\n        self._ids = set()\n    def allow(self, code):\n        pass\n    def revoke(self, code):\n        pass\n    def is_allowed(self, code):\n        pass\n    def __len__(self):\n        pass\n",
              "tests": [
                {
                  "name": "Allow & check",
                  "expr": "(lambda s: (s.allow('A1'), s.allow('A2'), [len(s), s.is_allowed('A1'), s.is_allowed('B9')])[-1])(AllowedIdSet())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Allow & check",
                    "expr": "(lambda s: (s.allow('A1'), s.allow('A2'), [len(s), s.is_allowed('A1'), s.is_allowed('B9')])[-1])(AllowedIdSet())"
                  }
                ]
              },
              "structureType": "array"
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
              "title": "Halving Search Growth Class",
              "q": "A loop cuts the remaining search range in half on every iteration (n -> n/2 -> n/4 -> ... -> 1). What is its growth class?",
              "prompt": "A loop cuts the remaining search range in half on every iteration (n -> n/2 -> n/4 -> ... -> 1). What is its growth class?",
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
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Avoid Quadratic Membership",
              "q": "You need to check whether each of `n` incoming sensor IDs exists in a collection of `n` valid IDs. Which collection gives O(n) total time?",
              "prompt": "You need to check whether each of `n` incoming sensor IDs exists in a collection of `n` valid IDs. Which collection gives O(n) total time?",
              "code": "",
              "starter_code": "",
              "options": [
                "Convert valid IDs to a set once so each `in` check is O(1)",
                "Keep valid IDs in an unsorted list and run `x in valid_list` inside the loop",
                "Sort the incoming IDs on every iteration of the loop",
                "Copy the list before every `in` check"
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
              "id": "dsa-w01-chk-v1-c1",
              "course_id": "dsa",
              "week": 1,
              "w": 1,
              "topic": "dsa_w01_measure",
              "topicId": "dsa_w01_measure",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build AlertTracker Class",
              "prompt": "Implement `AlertTracker` backed by a `set` with `trigger(self, tag)`, `clear(self, tag)` (safe if absent), `is_active(self, tag)`, and `active_count(self)`.",
              "task": "Implement `AlertTracker` backed by a `set` with `trigger(self, tag)`, `clear(self, tag)` (safe if absent), `is_active(self, tag)`, and `active_count(self)`.",
              "skills": [
                "classes_primer",
                "big_o"
              ],
              "starter": "class AlertTracker:\n    def __init__(self):\n        self._active = set()\n    def trigger(self, tag):\n        pass\n    def clear(self, tag):\n        pass\n    def is_active(self, tag):\n        pass\n    def active_count(self):\n        pass\n",
              "starter_code": "class AlertTracker:\n    def __init__(self):\n        self._active = set()\n    def trigger(self, tag):\n        pass\n    def clear(self, tag):\n        pass\n    def is_active(self, tag):\n        pass\n    def active_count(self):\n        pass\n",
              "tests": [
                {
                  "name": "Trigger & check",
                  "expr": "(lambda t: (t.trigger('TEMP'), t.trigger('TEMP'), [t.active_count(), t.is_active('TEMP'), t.is_active('VOLT')])[-1])(AlertTracker())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Trigger & check",
                    "expr": "(lambda t: (t.trigger('TEMP'), t.trigger('TEMP'), [t.active_count(), t.is_active('TEMP'), t.is_active('VOLT')])[-1])(AlertTracker())"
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
              "q": "A function visits each of `n` elements once and performs one O(1) `set` lookup per element. What is its overall growth class?",
              "prompt": "A function visits each of `n` elements once and performs one O(1) `set` lookup per element. What is its overall growth class?",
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
              "q": "Why do we use `count_ops` and `time.perf_counter()` instead of `time.time()` when benchmarking algorithms?",
              "prompt": "Why do we use `count_ops` and `time.perf_counter()` instead of `time.time()` when benchmarking algorithms?",
              "code": "",
              "starter_code": "",
              "options": [
                "count_ops is deterministic across hardware and perf_counter() is high-resolution and monotonic",
                "time.time() cannot measure durations shorter than one minute",
                "perf_counter() automatically reduces algorithm complexity to O(1)",
                "count_ops only works on sets and dictionaries"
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
              "activity_type": "build_structure",
              "activity_family": "build_structure",
              "title": "Build ThresholdMonitor Class",
              "prompt": "Implement `ThresholdMonitor(limit)` storing `self.limit`, with `record(self, value)` (counts values strictly `> self.limit` and returns whether it exceeded limit), `alarm_count(self)`, and `__repr__(self)` returning `f\"ThresholdMonitor({self.limit}, alarms={self._alarms})\"`.",
              "task": "Implement `ThresholdMonitor(limit)` storing `self.limit`, with `record(self, value)` (counts values strictly `> self.limit` and returns whether it exceeded limit), `alarm_count(self)`, and `__repr__(self)` returning `f\"ThresholdMonitor({self.limit}, alarms={self._alarms})\"`.",
              "skills": [
                "classes_primer",
                "big_o"
              ],
              "starter": "class ThresholdMonitor:\n    def __init__(self, limit):\n        self.limit = limit\n        self._alarms = 0\n    def record(self, value):\n        pass\n    def alarm_count(self):\n        pass\n    def __repr__(self):\n        pass\n",
              "starter_code": "class ThresholdMonitor:\n    def __init__(self, limit):\n        self.limit = limit\n        self._alarms = 0\n    def record(self, value):\n        pass\n    def alarm_count(self):\n        pass\n    def __repr__(self):\n        pass\n",
              "tests": [
                {
                  "name": "Record values and count alarms",
                  "expr": "(lambda m: [m.record(50), m.record(80), m.record(81), m.alarm_count(), repr(m)])(ThresholdMonitor(80))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Record values and count alarms",
                    "expr": "(lambda m: [m.record(50), m.record(80), m.record(81), m.alarm_count(), repr(m)])(ThresholdMonitor(80))"
                  }
                ]
              },
              "structureType": "array"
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
      "id": "dsa-w02-classes-2",
      "course_id": "dsa",
      "week": 2,
      "w": 2,
      "topic": "dsa_w02_arrays",
      "topicId": "dsa_w02_arrays",
      "part": "CORE",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Python Classes Primer 2: TelemetryBuffer (__len__ & __getitem__)",
      "prompt": "Complete Part 2 of the Python Classes Primer by implementing special dunder methods and state encapsulation.\n\nImplement `TelemetryBuffer` wrapping an internal list `self._items = []`:\n- `record(self, value)`: append `value` to `self._items`\n- `__len__(self)`: return the number of stored readings\n- `__getitem__(self, index)`: if `index < 0 or index >= len(self._items)`, raise `IndexError('out of range')`; otherwise return `self._items[index]`\n- `latest(self)`: return the most recently recorded value, or `None` if empty",
      "task": "Complete Part 2 of the Python Classes Primer by implementing special dunder methods and state encapsulation.\n\nImplement `TelemetryBuffer` wrapping an internal list `self._items = []`:\n- `record(self, value)`: append `value` to `self._items`\n- `__len__(self)`: return the number of stored readings\n- `__getitem__(self, index)`: if `index < 0 or index >= len(self._items)`, raise `IndexError('out of range')`; otherwise return `self._items[index]`\n- `latest(self)`: return the most recently recorded value, or `None` if empty",
      "skills": [
        "classes_primer",
        "dynamic_array"
      ],
      "prerequisites": [
        "dsa_w01_measure"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp2:contracts"
      ],
      "starter": "class TelemetryBuffer:\n    def __init__(self):\n        self._items = []\n\n    def record(self, value):\n        pass\n\n    def __len__(self):\n        pass\n\n    def __getitem__(self, index):\n        pass\n\n    def latest(self):\n        pass\n",
      "starter_code": "class TelemetryBuffer:\n    def __init__(self):\n        self._items = []\n\n    def record(self, value):\n        pass\n\n    def __len__(self):\n        pass\n\n    def __getitem__(self, index):\n        pass\n\n    def latest(self):\n        pass\n",
      "tests": [
        {
          "name": "Record, len, indexing, and latest",
          "expr": "(lambda b: (b.record(10), b.record(25), [len(b), b[0], b[1], b.latest()])[-1])(TelemetryBuffer())"
        },
        {
          "name": "Empty buffer latest returns None",
          "expr": "(lambda b: [len(b), b.latest()])(TelemetryBuffer())"
        }
      ],
      "hints": [
        "Python calls `buf.__len__()` for `len(buf)` and `buf.__getitem__(i)` for `buf[i]`.",
        "Explicitly reject negative indices (`index < 0`) so bounds checking matches low-level array semantics."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Record, len, indexing, and latest",
            "expr": "(lambda b: (b.record(10), b.record(25), [len(b), b[0], b[1], b.latest()])[-1])(TelemetryBuffer())"
          },
          {
            "name": "Empty buffer latest returns None",
            "expr": "(lambda b: [len(b), b.latest()])(TelemetryBuffer())"
          }
        ]
      },
      "tags": [
        "classes_primer"
      ],
      "structureType": "array",
      "classContract": {
        "className": "TelemetryBuffer",
        "methods": [
          {
            "sig": "record(self, value)",
            "summary": "Append value to internal self._items."
          },
          {
            "sig": "__len__(self)",
            "summary": "Allow len(buf) to return stored item count."
          },
          {
            "sig": "__getitem__(self, index)",
            "summary": "Allow buf[index] for 0 <= index < len(buf); raise IndexError otherwise."
          },
          {
            "sig": "latest(self)",
            "summary": "Return last recorded reading, or None when empty."
          }
        ],
        "invariants": [
          "Internal state is stored on self._items rather than global lists.",
          "Out-of-bounds indices raise IndexError."
        ]
      },
      "watchDriver": "buf = TelemetryBuffer()\nbuf.record(12.4)\nbuf.record(13.1)\nbuf.record(12.9)\n",
      "watchVar": "buf"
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
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: DynamicArray with Capacity Doubling",
      "prompt": "Build Python's growable array mechanics from scratch!\n\nImplement `DynamicArray(initial_capacity=2)` using a fixed backing array `self._data = [None] * initial_capacity`, `self._size = 0`, `self._capacity = initial_capacity`, and `self.resizes = 0`:\n- `@property def capacity(self)`: return `self._capacity`\n- `__len__(self)`: return `self._size`\n- `_resize(self, new_cap)`: allocate `[None] * new_cap`, copy `self._size` elements, update `self._data`, `self._capacity`, and increment `self.resizes`\n- `append(self, value)`: if `self._size == self._capacity`, call `self._resize(self._capacity * 2)`; store `value` at `self._data[self._size]` and increment `self._size`\n- `get(self, index)` / `set(self, index, value)`: validate `0 <= index < self._size` else raise `IndexError`\n- `to_list(self)`: return `[self._data[i] for i in range(self._size)]`\n\nClick **Watch My Object** to see your real backing slots and doubling resizes live!",
      "task": "Build Python's growable array mechanics from scratch!\n\nImplement `DynamicArray(initial_capacity=2)` using a fixed backing array `self._data = [None] * initial_capacity`, `self._size = 0`, `self._capacity = initial_capacity`, and `self.resizes = 0`:\n- `@property def capacity(self)`: return `self._capacity`\n- `__len__(self)`: return `self._size`\n- `_resize(self, new_cap)`: allocate `[None] * new_cap`, copy `self._size` elements, update `self._data`, `self._capacity`, and increment `self.resizes`\n- `append(self, value)`: if `self._size == self._capacity`, call `self._resize(self._capacity * 2)`; store `value` at `self._data[self._size]` and increment `self._size`\n- `get(self, index)` / `set(self, index, value)`: validate `0 <= index < self._size` else raise `IndexError`\n- `to_list(self)`: return `[self._data[i] for i in range(self._size)]`\n\nClick **Watch My Object** to see your real backing slots and doubling resizes live!",
      "skills": [
        "dynamic_array",
        "classes_primer"
      ],
      "prerequisites": [
        "dsa-w02-classes-2"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:loops"
      ],
      "starter": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.resizes = 0\n\n    @property\n    def capacity(self):\n        return self._capacity\n\n    def __len__(self):\n        return self._size\n\n    def _resize(self, new_cap):\n        # Allocate new backing array, copy elements, update _data, _capacity, resizes\n        pass\n\n    def append(self, value):\n        pass\n\n    def get(self, index):\n        pass\n\n    def set(self, index, value):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class DynamicArray:\n    def __init__(self, initial_capacity=2):\n        self._capacity = max(1, initial_capacity)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.resizes = 0\n\n    @property\n    def capacity(self):\n        return self._capacity\n\n    def __len__(self):\n        return self._size\n\n    def _resize(self, new_cap):\n        # Allocate new backing array, copy elements, update _data, _capacity, resizes\n        pass\n\n    def append(self, value):\n        pass\n\n    def get(self, index):\n        pass\n\n    def set(self, index, value):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "tests": [
        {
          "name": "Capacity doubles from 2 -> 4 -> 8",
          "expr": "(lambda a: ([a.append(x) for x in [10, 20, 30, 40, 50]], [len(a), a.capacity, a.resizes, a.to_list()])[-1])(DynamicArray(2))"
        },
        {
          "name": "get and set update logical slot",
          "expr": "(lambda a: (a.append('A'), a.append('B'), a.set(1, 'Z'), [a.get(0), a.get(1)])[-1])(DynamicArray(2))"
        }
      ],
      "hints": [
        "Do NOT call `self._data.append(value)` — write into `self._data[self._size] = value` and double only when `self._size == self._capacity`.",
        "In `get`/`set`, check `index >= self._size` (logical size), NOT `index >= self._capacity` (spare slots are off-limits!)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Capacity doubles from 2 -> 4 -> 8",
            "expr": "(lambda a: ([a.append(x) for x in [10, 20, 30, 40, 50]], [len(a), a.capacity, a.resizes, a.to_list()])[-1])(DynamicArray(2))"
          },
          {
            "name": "get and set update logical slot",
            "expr": "(lambda a: (a.append('A'), a.append('B'), a.set(1, 'Z'), [a.get(0), a.get(1)])[-1])(DynamicArray(2))"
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
            "summary": "Double capacity when full, then write at self._size."
          },
          {
            "sig": "get(self, index) / set(self, index, value)",
            "summary": "O(1) read/write with 0 <= index < self._size check."
          },
          {
            "sig": "__len__(self) / capacity",
            "summary": "Expose logical size and allocated capacity."
          },
          {
            "sig": "to_list(self)",
            "summary": "Return logical elements [self._data[0..size-1]]."
          }
        ],
        "invariants": [
          "0 <= len(arr) <= arr.capacity == len(arr._data)",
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
      "estimated_minutes": 15,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: DynamicArray Cells & Capacity Doubling",
      "q": "Step through Trace It to watch real `DynamicArray(2)` cells fill up and double (`2 -> 4 -> 8`) as 5 encoder values are appended. After all 5 `append` calls finish, what are the final `(size, capacity, total_copies)`?",
      "prompt": "Step through Trace It to watch real `DynamicArray(2)` cells fill up and double (`2 -> 4 -> 8`) as 5 encoder values are appended. After all 5 `append` calls finish, what are the final `(size, capacity, total_copies)`?",
      "code": "class DynamicArray:\n    def __init__(self, cap=2):\n        self._data = [None] * cap\n        self._size = 0\n        self._capacity = cap\n        self.copies = 0\n    def append(self, val):\n        if self._size == self._capacity:\n            new_cap = self._capacity * 2\n            nxt = [None] * new_cap\n            for i in range(self._size):\n                nxt[i] = self._data[i]\n                self.copies += 1\n            self._data = nxt\n            self._capacity = new_cap\n        self._data[self._size] = val\n        self._size += 1\n",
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
      "title": "Measure It: Cheap append() vs Expensive insert(0)",
      "prompt": "The starter `reverse_log(readings)` builds a reversed telemetry list by calling `out.insert(0, val)` for every reading — shifting all existing elements on every step for **O(n^2)** total work!\n\n1. Click **Measure** to see `insert(0)` curve upward quadratically.\n2. Rewrite `reverse_log(readings)` using cheap O(1) `append()` (and reverse once, or iterate backwards) so it beats the server op budget at `n = 320`.\n3. Classify your fast solution's Big-O growth class.",
      "task": "The starter `reverse_log(readings)` builds a reversed telemetry list by calling `out.insert(0, val)` for every reading — shifting all existing elements on every step for **O(n^2)** total work!\n\n1. Click **Measure** to see `insert(0)` curve upward quadratically.\n2. Rewrite `reverse_log(readings)` using cheap O(1) `append()` (and reverse once, or iterate backwards) so it beats the server op budget at `n = 320`.\n3. Classify your fast solution's Big-O growth class.",
      "skills": [
        "dynamic_array",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w02-trace-dynarray"
      ],
      "review_prerequisites": [],
      "starter": "def reverse_log(readings):\n    # Expensive O(n^2): every insert(0) shifts the whole list right!\n    out = []\n    for val in readings:\n        out.insert(0, val)\n    return out\n",
      "starter_code": "def reverse_log(readings):\n    # Expensive O(n^2): every insert(0) shifts the whole list right!\n    out = []\n    for val in readings:\n        out.insert(0, val)\n    return out\n",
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
        "label": "list.insert(0) O(n^2)",
        "code": "def reverse_log(readings):\n    out = []\n    for val in readings:\n        out.insert(0, val)\n    return out\n",
        "driverTemplate": "readings = list(range(n))\nrev = reverse_log(readings)\n"
      }
    },
    {
      "id": "dsa-w02-concept-amortized",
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
      "activity_type": "concept",
      "activity_family": "quiz",
      "kind": "concept",
      "title": "Why Capacity Doubling Gives Amortized O(1)",
      "q": "Why does doubling capacity on resize give amortized O(1) per `append`, whereas increasing capacity by `+1` each time gives O(n^2) total for `n` appends?",
      "prompt": "Why does doubling capacity on resize give amortized O(1) per `append`, whereas increasing capacity by `+1` each time gives O(n^2) total for `n` appends?",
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
        "Sum the geometric series of copies when doubling: `1 + 2 + 4 + 8 + ... + n/2 < n`.",
        "Sum the arithmetic series of copies when growing by +1: `1 + 2 + 3 + ... + (n - 1) = n(n - 1)/2`."
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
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
      "estimated_minutes": 15,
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
      "starter": "class DynamicArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def append(self, value):\n        if self._size == self._capacity:\n            new_cap = self._capacity * 2\n            nxt = [None] * new_cap\n            for i in range(self._size):\n                nxt[i] = self._data[i]\n            self._data = nxt\n            self._capacity = new_cap\n        self._data[self._size] = value\n        self._size += 1\n\n    def pop(self):\n        # TODO: handle empty IndexError, decrement size, clear slot to None, return value\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class DynamicArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def append(self, value):\n        if self._size == self._capacity:\n            new_cap = self._capacity * 2\n            nxt = [None] * new_cap\n            for i in range(self._size):\n                nxt[i] = self._data[i]\n            self._data = nxt\n            self._capacity = new_cap\n        self._data[self._size] = value\n        self._size += 1\n\n    def pop(self):\n        # TODO: handle empty IndexError, decrement size, clear slot to None, return value\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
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
            "summary": "Append with capacity doubling."
          },
          {
            "sig": "pop(self)",
            "summary": "Remove & return last item in O(1), clearing vacated slot to None; raise IndexError if empty."
          },
          {
            "sig": "__len__(self) / to_list(self)",
            "summary": "Logical size and elements."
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
      "id": "dsa-w02-prac-shift-count",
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
      "activity_type": "predict",
      "activity_family": "quiz",
      "kind": "predict",
      "title": "Counting Element Shifts on insert(0)",
      "q": "Starting from an empty array `[]`, you call `insert(0, x)` 5 times in a row. How many individual element shifts happen in total?",
      "prompt": "Starting from an empty array `[]`, you call `insert(0, x)` 5 times in a row. How many individual element shifts happen in total?",
      "code": "# Step 1: insert(0, 'A') -> 0 shifts\n# Step 2: insert(0, 'B') -> 1 shift\n# ...\n# Step 5: insert(0, 'E') -> ? shifts\n",
      "starter_code": "",
      "options": [
        "10",
        "5",
        "15",
        "4"
      ],
      "skills": [
        "dynamic_array",
        "big_o"
      ],
      "prerequisites": [
        "dsa-w02-measure-append-vs-insert0"
      ],
      "review_prerequisites": [],
      "hints": [
        "When `k` items are already in the array, `insert(0, x)` shifts all `k` of them right by 1 slot.",
        "Sum `0 + 1 + 2 + 3 + 4`."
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
      "estimated_minutes": 15,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Broken DynamicArray Resize",
      "prompt": "Click **Trace** to watch this buggy `DynamicArray` resize when the 3rd element arrives — notice that slots 0 and 1 turn into `None` after doubling!\n\nFix `_resize()` so all existing elements are copied into the new backing array cleanly.",
      "task": "Click **Trace** to watch this buggy `DynamicArray` resize when the 3rd element arrives — notice that slots 0 and 1 turn into `None` after doubling!\n\nFix `_resize()` so all existing elements are copied into the new backing array cleanly.",
      "structureType": "dynamic_array",
      "starter": "class DynamicArray:\n    def __init__(self, cap=2):\n        self._capacity = cap\n        self._data = [None] * cap\n        self._size = 0\n\n    def _resize(self, new_cap):\n        # BUG: allocates fresh array without copying existing elements!\n        self._data = [None] * new_cap\n        self._capacity = new_cap\n\n    def append(self, value):\n        if self._size == self._capacity:\n            self._resize(self._capacity * 2)\n        self._data[self._size] = value\n        self._size += 1\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class DynamicArray:\n    def __init__(self, cap=2):\n        self._capacity = cap\n        self._data = [None] * cap\n        self._size = 0\n\n    def _resize(self, new_cap):\n        # BUG: allocates fresh array without copying existing elements!\n        self._data = [None] * new_cap\n        self._capacity = new_cap\n\n    def append(self, value):\n        if self._size == self._capacity:\n            self._resize(self._capacity * 2)\n        self._data[self._size] = value\n        self._size += 1\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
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
          "expr": "(lambda a: (a.append(10), a.append(20), a.append(30), [a.to_list(), a._capacity])[-1])(DynamicArray(2))"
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
            "expr": "(lambda a: (a.append(10), a.append(20), a.append(30), [a.to_list(), a._capacity])[-1])(DynamicArray(2))"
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
      "estimated_minutes": 20,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: Capacity Doubling vs +1 Growth",
      "prompt": "The starter `GrowableArray` resizes by `self._capacity + 1` whenever it fills up, forcing a full copy on every append — **O(n^2)** total!\n\n1. Click **Measure** to watch the `+1` growth curve explode.\n2. Upgrade `_resize` / `append` to **double** capacity (`self._capacity * 2`) so appending `n = 200` items beats the server operation budget.\n3. Classify the total growth class of `n` appends with doubling.",
      "task": "The starter `GrowableArray` resizes by `self._capacity + 1` whenever it fills up, forcing a full copy on every append — **O(n^2)** total!\n\n1. Click **Measure** to watch the `+1` growth curve explode.\n2. Upgrade `_resize` / `append` to **double** capacity (`self._capacity * 2`) so appending `n = 200` items beats the server operation budget.\n3. Classify the total growth class of `n` appends with doubling.",
      "skills": [
        "dynamic_array",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w02-build-dynarray"
      ],
      "review_prerequisites": [],
      "starter": "class GrowableArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n\n    def append(self, value):\n        if self._size == self._capacity:\n            # Slow O(n^2) strategy: grows by only +1!\n            self._resize(self._capacity + 1)\n        self._data[self._size] = value\n        self._size += 1\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class GrowableArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n\n    def append(self, value):\n        if self._size == self._capacity:\n            # Slow O(n^2) strategy: grows by only +1!\n            self._resize(self._capacity + 1)\n        self._data[self._size] = value\n        self._size += 1\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "readOnlyCode": false,
      "sizes": [
        25,
        50,
        100,
        200
      ],
      "driverTemplate": "arr = GrowableArray(2)\nfor i in range(n):\n    arr.append(i)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Preserves appended values",
          "expr": "(lambda a: ([a.append(x) for x in [5, 10, 15, 20, 25]], a.to_list())[-1])(GrowableArray(2))"
        }
      ],
      "hints": [
        "Change `self._resize(self._capacity + 1)` to `self._resize(self._capacity * 2)`.",
        "With doubling, `n` appends perform O(n) total operations (amortized O(1) each)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "measure_ops",
        "harness": true,
        "visible_tests": [
          {
            "name": "Preserves appended values",
            "expr": "(lambda a: ([a.append(x) for x in [5, 10, 15, 20, 25]], a.to_list())[-1])(GrowableArray(2))"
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
        "code": "class GrowableArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n    def append(self, value):\n        if self._size == self._capacity:\n            self._resize(self._capacity + 1)\n        self._data[self._size] = value\n        self._size += 1\n",
        "driverTemplate": "arr = GrowableArray(2)\nfor i in range(n):\n    arr.append(i)\n"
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
      "title": "DynamicArray.insert_at & Exact Shift Counter",
      "prompt": "Implement `insert_at(self, index, value)` and `remove_at(self, index)` on `ShiftDynamicArray`, counting every shifted element in `self.shifts`:\n- `insert_at(index, value)`: valid `0 <= index <= self._size` else raise `IndexError`; double capacity if full; shift elements `self._size - 1` down to `index` right by 1 (incrementing `self.shifts` once per moved element); place `value` at `index`; increment `self._size`.\n- `remove_at(index)`: valid `0 <= index < self._size` else raise `IndexError`; save removed item; shift elements `index + 1` up to `self._size - 1` left by 1 (incrementing `self.shifts` once per moved element); decrement `self._size`; set vacated tail slot to `None`; return removed item.",
      "task": "Implement `insert_at(self, index, value)` and `remove_at(self, index)` on `ShiftDynamicArray`, counting every shifted element in `self.shifts`:\n- `insert_at(index, value)`: valid `0 <= index <= self._size` else raise `IndexError`; double capacity if full; shift elements `self._size - 1` down to `index` right by 1 (incrementing `self.shifts` once per moved element); place `value` at `index`; increment `self._size`.\n- `remove_at(index)`: valid `0 <= index < self._size` else raise `IndexError`; save removed item; shift elements `index + 1` up to `self._size - 1` left by 1 (incrementing `self.shifts` once per moved element); decrement `self._size`; set vacated tail slot to `None`; return removed item.",
      "skills": [
        "dynamic_array"
      ],
      "prerequisites": [
        "dsa-w02-build-dynarray"
      ],
      "review_prerequisites": [],
      "starter": "class ShiftDynamicArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.shifts = 0\n\n    def __len__(self):\n        return self._size\n\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n\n    def insert_at(self, index, value):\n        pass\n\n    def remove_at(self, index):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "starter_code": "class ShiftDynamicArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n        self.shifts = 0\n\n    def __len__(self):\n        return self._size\n\n    def _resize(self, new_cap):\n        nxt = [None] * new_cap\n        for i in range(self._size):\n            nxt[i] = self._data[i]\n        self._data = nxt\n        self._capacity = new_cap\n\n    def insert_at(self, index, value):\n        pass\n\n    def remove_at(self, index):\n        pass\n\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
      "tests": [
        {
          "name": "Insert at end has 0 shifts, insert at front shifts all",
          "expr": "(lambda a: (a.insert_at(0, 10), a.insert_at(1, 20), a.insert_at(2, 30), a.insert_at(0, 5), [a.to_list(), a.shifts])[-1])(ShiftDynamicArray(2))"
        },
        {
          "name": "Remove at middle shifts left & clears tail",
          "expr": "(lambda a: (a.insert_at(0, 'A'), a.insert_at(1, 'B'), a.insert_at(2, 'C'), [a.remove_at(0), a.to_list(), a.shifts, a._data[2]])[-1])(ShiftDynamicArray(4))"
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
            "name": "Insert at end has 0 shifts, insert at front shifts all",
            "expr": "(lambda a: (a.insert_at(0, 10), a.insert_at(1, 20), a.insert_at(2, 30), a.insert_at(0, 5), [a.to_list(), a.shifts])[-1])(ShiftDynamicArray(2))"
          },
          {
            "name": "Remove at middle shifts left & clears tail",
            "expr": "(lambda a: (a.insert_at(0, 'A'), a.insert_at(1, 'B'), a.insert_at(2, 'C'), [a.remove_at(0), a.to_list(), a.shifts, a._data[2]])[-1])(ShiftDynamicArray(4))"
          }
        ]
      },
      "structureType": "dynamic_array",
      "classContract": {
        "className": "ShiftDynamicArray",
        "methods": [
          {
            "sig": "insert_at(self, index, value)",
            "summary": "Insert at 0..size, shifting right and counting self.shifts."
          },
          {
            "sig": "remove_at(self, index)",
            "summary": "Remove at 0..size-1, shifting left, clearing tail slot, counting self.shifts."
          },
          {
            "sig": "to_list(self) / __len__(self)",
            "summary": "Logical items and size."
          }
        ],
        "invariants": [
          "insert_at(size, val) performs 0 shifts; insert_at(0, val) performs size shifts.",
          "remove_at(size - 1) performs 0 shifts; remove_at(0) performs size - 1 shifts."
        ]
      },
      "watchDriver": "arr = ShiftDynamicArray(4)\narr.insert_at(0, 'B')\narr.insert_at(1, 'C')\narr.insert_at(0, 'A')\narr.remove_at(1)\n",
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
      "title": "Week 2 Checkpoint · Growable Arrays & Built-In Costs",
      "prompt": "Complete Week 2 Checkpoint. Each variant pairs a hidden-test class implementation with growth-class checks graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "dynamic_array",
        "classes_primer",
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
              "q": "A `DynamicArray` starts with `capacity = 2` and doubles whenever full. What is its capacity after 9 `append` calls?",
              "prompt": "A `DynamicArray` starts with `capacity = 2` and doubles whenever full. What is its capacity after 9 `append` calls?",
              "code": "# Start: cap = 2\n# After 2 items: cap = 2\n# After 3 items: cap = 4\n# After 9 items: cap = ?\n",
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
              "prompt": "Implement `DynamicArray(cap=2)` with doubling `append(self, val)`, bounds-checked `get(self, i)` (raising `IndexError`), `__len__(self)`, and `capacity` property.",
              "task": "Implement `DynamicArray(cap=2)` with doubling `append(self, val)`, bounds-checked `get(self, i)` (raising `IndexError`), `__len__(self)`, and `capacity` property.",
              "skills": [
                "dynamic_array",
                "classes_primer"
              ],
              "starter": "class DynamicArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n    @property\n    def capacity(self):\n        return self._capacity\n    def __len__(self):\n        return self._size\n    def append(self, val):\n        pass\n    def get(self, i):\n        pass\n",
              "starter_code": "class DynamicArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n    @property\n    def capacity(self):\n        return self._capacity\n    def __len__(self):\n        return self._size\n    def append(self, val):\n        pass\n    def get(self, i):\n        pass\n",
              "tests": [
                {
                  "name": "Doubles capacity on growth",
                  "expr": "(lambda a: ([a.append(x) for x in [1, 2, 3, 4, 5]], [len(a), a.capacity, a.get(0), a.get(4)])[-1])(DynamicArray(2))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Doubles capacity on growth",
                    "expr": "(lambda a: ([a.append(x) for x in [1, 2, 3, 4, 5]], [len(a), a.capacity, a.get(0), a.get(4)])[-1])(DynamicArray(2))"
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
              "title": "Total Cost of +1 Resizing",
              "q": "What is the total time complexity of performing `n` appends on an array that grows capacity by `+1` whenever full?",
              "prompt": "What is the total time complexity of performing `n` appends on an array that grows capacity by `+1` whenever full?",
              "code": "",
              "starter_code": "",
              "options": [
                "O(n^2)",
                "O(n)",
                "O(n log n)",
                "O(log n)",
                "O(1)"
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
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "kind": "concept",
              "title": "Amortized Append with Doubling",
              "q": "What is the **amortized** time complexity of a single `append` into a dynamic array that doubles capacity when full?",
              "prompt": "What is the **amortized** time complexity of a single `append` into a dynamic array that doubles capacity when full?",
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
              "title": "Build ResizableLog with Pop",
              "prompt": "Implement `ResizableLog(cap=2)` with doubling `append(self, val)`, O(1) `pop(self)` (clearing vacated slot to `None`, raising `IndexError` when empty), `to_list(self)`, and `__len__(self)`.",
              "task": "Implement `ResizableLog(cap=2)` with doubling `append(self, val)`, O(1) `pop(self)` (clearing vacated slot to `None`, raising `IndexError` when empty), `to_list(self)`, and `__len__(self)`.",
              "skills": [
                "dynamic_array"
              ],
              "starter": "class ResizableLog:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def append(self, val):\n        pass\n    def pop(self):\n        pass\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
              "starter_code": "class ResizableLog:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def append(self, val):\n        pass\n    def pop(self):\n        pass\n    def to_list(self):\n        return [self._data[i] for i in range(self._size)]\n",
              "tests": [
                {
                  "name": "Append & pop round-trip",
                  "expr": "(lambda a: (a.append(3), a.append(6), a.append(9), [a.pop(), len(a), a._capacity, a._data[2], a.to_list()])[-1])(ResizableLog(2))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Append & pop round-trip",
                    "expr": "(lambda a: (a.append(3), a.append(6), a.append(9), [a.pop(), len(a), a._capacity, a._data[2], a.to_list()])[-1])(ResizableLog(2))"
                  }
                ]
              },
              "structureType": "dynamic_array"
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
              "code": "class MiniBuf:\n    def __init__(self, xs):\n        self._xs = list(xs)\n    def __len__(self):\n        return len(self._xs)\n    def __getitem__(self, i):\n        return self._xs[i]\nb = MiniBuf([4, 8, 12])\nprint(len(b), b[1])\n",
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
              "title": "Build GrowableArray with Set/Get",
              "prompt": "Implement `GrowableArray(cap=2)` with doubling `append(self, val)`, bounds-checked `get(self, i)` and `set(self, i, val)` (raising `IndexError` outside `0 <= i < len`), and `__len__(self)`.",
              "task": "Implement `GrowableArray(cap=2)` with doubling `append(self, val)`, bounds-checked `get(self, i)` and `set(self, i, val)` (raising `IndexError` outside `0 <= i < len`), and `__len__(self)`.",
              "skills": [
                "dynamic_array",
                "classes_primer"
              ],
              "starter": "class GrowableArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def append(self, val):\n        pass\n    def get(self, i):\n        pass\n    def set(self, i, val):\n        pass\n",
              "starter_code": "class GrowableArray:\n    def __init__(self, cap=2):\n        self._capacity = max(1, cap)\n        self._data = [None] * self._capacity\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def append(self, val):\n        pass\n    def get(self, i):\n        pass\n    def set(self, i, val):\n        pass\n",
              "tests": [
                {
                  "name": "Append, set, get across resize",
                  "expr": "(lambda a: (a.append(1), a.append(2), a.append(3), a.set(1, 99), [len(a), a._capacity, a.get(1), a.get(2)])[-1])(GrowableArray(2))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Append, set, get across resize",
                    "expr": "(lambda a: (a.append(1), a.append(2), a.append(3), a.set(1, 99), [len(a), a._capacity, a.get(1), a.get(2)])[-1])(GrowableArray(2))"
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
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: Node & Singly LinkedList Core",
      "prompt": "Implement a singly linked list from scratch using `Node` objects:\n- `Node(value, next=None)`: stores `self.value = value` and `self.next = next`\n- `LinkedList`: starts with `self.head = None` and `self._size = 0`\n  - `prepend(self, value)`: insert a new `Node` at `self.head` in **O(1)**\n  - `append(self, value)`: walk to the tail (or set `self.head` if empty) and link a new `Node`\n  - `to_list(self)`: walk `cur = self.head` via `.next` and return a Python list of values\n  - `__len__(self)`: return `self._size`\n\nClick **Watch My Object** to see your real `head` and `.next` pointer chain!",
      "task": "Implement a singly linked list from scratch using `Node` objects:\n- `Node(value, next=None)`: stores `self.value = value` and `self.next = next`\n- `LinkedList`: starts with `self.head = None` and `self._size = 0`\n  - `prepend(self, value)`: insert a new `Node` at `self.head` in **O(1)**\n  - `append(self, value)`: walk to the tail (or set `self.head` if empty) and link a new `Node`\n  - `to_list(self)`: walk `cur = self.head` via `.next` and return a Python list of values\n  - `__len__(self)`: return `self._size`\n\nClick **Watch My Object** to see your real `head` and `.next` pointer chain!",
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
      "starter": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        pass\n\n    def append(self, value):\n        pass\n\n    def to_list(self):\n        pass\n",
      "starter_code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        pass\n\n    def append(self, value):\n        pass\n\n    def to_list(self):\n        pass\n",
      "tests": [
        {
          "name": "Prepend & append order",
          "expr": "(lambda l: (l.prepend('B'), l.prepend('A'), l.append('C'), [len(l), l.to_list()])[-1])(LinkedList())"
        },
        {
          "name": "Append on empty list sets head",
          "expr": "(lambda l: (l.append(10), l.append(20), [len(l), l.to_list()])[-1])(LinkedList())"
        }
      ],
      "hints": [
        "In `prepend`, point the new node's `.next` to the old `self.head` BEFORE updating `self.head`.",
        "In `append`, stop your `while` loop at `cur.next is not None` so `cur` lands on the last node."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Prepend & append order",
            "expr": "(lambda l: (l.prepend('B'), l.prepend('A'), l.append('C'), [len(l), l.to_list()])[-1])(LinkedList())"
          },
          {
            "name": "Append on empty list sets head",
            "expr": "(lambda l: (l.append(10), l.append(20), [len(l), l.to_list()])[-1])(LinkedList())"
          }
        ]
      },
      "structureType": "linked_list",
      "classContract": {
        "className": "LinkedList",
        "methods": [
          {
            "sig": "Node(value, next=None)",
            "summary": "Stores value and next pointer."
          },
          {
            "sig": "prepend(self, value)",
            "summary": "Link new Node before self.head in O(1)."
          },
          {
            "sig": "append(self, value)",
            "summary": "Attach new Node at tail of chain."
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
      "estimated_minutes": 20,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: Broken Head Pointer Rewire",
      "prompt": "Click **Trace** to watch this buggy `LinkedList.prepend()` execute live in Trace It! Because it overwrites `self.head` WITHOUT linking `new_node.next = self.head` first, the previous nodes vanish into thin air.\n\nFix `prepend()` so the new node links to the existing chain before updating `self.head`, then watch the complete chain appear in Trace It and pass all checks.",
      "task": "Click **Trace** to watch this buggy `LinkedList.prepend()` execute live in Trace It! Because it overwrites `self.head` WITHOUT linking `new_node.next = self.head` first, the previous nodes vanish into thin air.\n\nFix `prepend()` so the new node links to the existing chain before updating `self.head`, then watch the complete chain appear in Trace It and pass all checks.",
      "structureType": "linked_list",
      "starter": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def prepend(self, value):\n        # BUG: drops the existing chain!\n        self.head = Node(value)\n        self._size += 1\n\n    def to_list(self):\n        out = []\n        cur = self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def prepend(self, value):\n        # BUG: drops the existing chain!\n        self.head = Node(value)\n        self._size += 1\n\n    def to_list(self):\n        out = []\n        cur = self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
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
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: RobotTrail (Find & Delete Waypoints)",
      "prompt": "A mobile robot stores recent waypoints in a linked undo trail (`RobotTrail`). Implement:\n- `Node(value, next=None)`\n- `RobotTrail`: `self.head = None`, `self._size = 0`\n  - `prepend(self, waypoint)`: add newest waypoint at `head` in O(1)\n  - `contains(self, waypoint)`: walk pointers and return `True` if present, else `False`\n  - `delete(self, waypoint)`: remove the **first** node matching `waypoint` (handling empty list, head node, middle node, tail node, and missing value), decrement `self._size`, and return `True` if deleted else `False`\n  - `to_list(self)` and `__len__(self)`",
      "task": "A mobile robot stores recent waypoints in a linked undo trail (`RobotTrail`). Implement:\n- `Node(value, next=None)`\n- `RobotTrail`: `self.head = None`, `self._size = 0`\n  - `prepend(self, waypoint)`: add newest waypoint at `head` in O(1)\n  - `contains(self, waypoint)`: walk pointers and return `True` if present, else `False`\n  - `delete(self, waypoint)`: remove the **first** node matching `waypoint` (handling empty list, head node, middle node, tail node, and missing value), decrement `self._size`, and return `True` if deleted else `False`\n  - `to_list(self)` and `__len__(self)`",
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-trace-pointers"
      ],
      "review_prerequisites": [],
      "starter": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass RobotTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, waypoint):\n        self.head = Node(waypoint, self.head)\n        self._size += 1\n\n    def contains(self, waypoint):\n        pass\n\n    def delete(self, waypoint):\n        pass\n\n    def to_list(self):\n        out = []\n        cur = self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass RobotTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, waypoint):\n        self.head = Node(waypoint, self.head)\n        self._size += 1\n\n    def contains(self, waypoint):\n        pass\n\n    def delete(self, waypoint):\n        pass\n\n    def to_list(self):\n        out = []\n        cur = self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "tests": [
        {
          "name": "Find & delete middle waypoint",
          "expr": "(lambda t: (t.prepend('C'), t.prepend('B'), t.prepend('A'), [t.contains('B'), t.delete('B'), t.contains('B'), t.to_list(), len(t)])[-1])(RobotTrail())"
        },
        {
          "name": "Delete head & tail cleanly",
          "expr": "(lambda t: (t.prepend('C'), t.prepend('B'), t.prepend('A'), [t.delete('A'), t.delete('C'), t.to_list(), len(t)])[-1])(RobotTrail())"
        }
      ],
      "hints": [
        "Track two pointers while walking: `prev = None` and `cur = self.head`.",
        "When `cur.value == waypoint`, check `if prev is None:` (deleting head) vs `prev.next = cur.next` (middle/tail)."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Find & delete middle waypoint",
            "expr": "(lambda t: (t.prepend('C'), t.prepend('B'), t.prepend('A'), [t.contains('B'), t.delete('B'), t.contains('B'), t.to_list(), len(t)])[-1])(RobotTrail())"
          },
          {
            "name": "Delete head & tail cleanly",
            "expr": "(lambda t: (t.prepend('C'), t.prepend('B'), t.prepend('A'), [t.delete('A'), t.delete('C'), t.to_list(), len(t)])[-1])(RobotTrail())"
          }
        ]
      },
      "structureType": "linked_list",
      "classContract": {
        "className": "RobotTrail",
        "methods": [
          {
            "sig": "prepend(self, waypoint)",
            "summary": "Insert newest waypoint at head in O(1)."
          },
          {
            "sig": "contains(self, waypoint)",
            "summary": "Return True if waypoint is in the chain."
          },
          {
            "sig": "delete(self, waypoint)",
            "summary": "Unlink first matching node; return True if removed, False if not found."
          },
          {
            "sig": "to_list(self) / __len__(self)",
            "summary": "Return values in chain order and current length."
          }
        ],
        "invariants": [
          "Deleting head updates self.head = self.head.next.",
          "Deleting a non-head node updates prev.next = cur.next without breaking the tail."
        ]
      },
      "watchDriver": "trail = RobotTrail()\ntrail.prepend('DOCK')\ntrail.prepend('BAY2')\ntrail.prepend('TURN')\ntrail.delete('BAY2')\n",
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
      "estimated_minutes": 15,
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
      "title": "Edge Cases: pop_head() & delete_all()",
      "prompt": "Implement two linked-list deletion methods on `UndoList`:\n- `pop_head(self)`: remove and return the head value in O(1), or return `None` if empty\n- `delete_all(self, value)`: remove **every** node whose `.value == value` (including consecutive matches at head or tail) and return how many nodes were removed.",
      "task": "Implement two linked-list deletion methods on `UndoList`:\n- `pop_head(self)`: remove and return the head value in O(1), or return `None` if empty\n- `delete_all(self, value)`: remove **every** node whose `.value == value` (including consecutive matches at head or tail) and return how many nodes were removed.",
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-build-robot-trail"
      ],
      "review_prerequisites": [],
      "starter": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass UndoList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n        self._size += 1\n\n    def pop_head(self):\n        pass\n\n    def delete_all(self, value):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass UndoList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n        self._size += 1\n\n    def pop_head(self):\n        pass\n\n    def delete_all(self, value):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "tests": [
        {
          "name": "Consecutive matches at head & tail",
          "expr": "(lambda l: ([l.prepend(x) for x in [2, 1, 2, 2, 3, 2]], [l.delete_all(2), l.to_list(), len(l)])[-1])(UndoList())"
        },
        {
          "name": "pop_head on non-empty and empty",
          "expr": "(lambda l: (l.prepend('A'), [l.pop_head(), l.pop_head(), len(l)])[-1])(UndoList())"
        }
      ],
      "hints": [
        "When deleting `cur.next`, do NOT advance `cur = cur.next` in that iteration — the new `cur.next` might also match!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Consecutive matches at head & tail",
            "expr": "(lambda l: ([l.prepend(x) for x in [2, 1, 2, 2, 3, 2]], [l.delete_all(2), l.to_list(), len(l)])[-1])(UndoList())"
          },
          {
            "name": "pop_head on non-empty and empty",
            "expr": "(lambda l: (l.prepend('A'), [l.pop_head(), l.pop_head(), len(l)])[-1])(UndoList())"
          }
        ]
      },
      "structureType": "linked_list",
      "classContract": {
        "className": "UndoList",
        "methods": [
          {
            "sig": "prepend(self, value)",
            "summary": "Insert value at head."
          },
          {
            "sig": "pop_head(self)",
            "summary": "Remove & return head value in O(1), or None if empty."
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
          "len(ul) stays accurate after every pop_head and delete_all."
        ]
      }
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
      "estimated_minutes": 15,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Edge Cases: insert_after(target, value)",
      "prompt": "Implement `insert_after(self, target, new_value)` on `Chain`:\n- Find the first node where `cur.value == target`.\n- Splice `Node(new_value, cur.next)` right after `cur`, increment `self._size`, and return `True`.\n- If the list is empty or `target` is absent, leave the list unchanged and return `False`.",
      "task": "Implement `insert_after(self, target, new_value)` on `Chain`:\n- Find the first node where `cur.value == target`.\n- Splice `Node(new_value, cur.next)` right after `cur`, increment `self._size`, and return `True`.\n- If the list is empty or `target` is absent, leave the list unchanged and return `False`.",
      "skills": [
        "linked_list"
      ],
      "prerequisites": [
        "dsa-w03-build-robot-trail"
      ],
      "review_prerequisites": [],
      "starter": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass Chain:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n        self._size += 1\n\n    def insert_after(self, target, new_value):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass Chain:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n        self._size += 1\n\n    def insert_after(self, target, new_value):\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "tests": [
        {
          "name": "Insert after middle and tail",
          "expr": "(lambda c: (c.prepend('C'), c.prepend('A'), [c.insert_after('A', 'B'), c.insert_after('C', 'D'), c.to_list(), len(c)])[-1])(Chain())"
        }
      ],
      "hints": [
        "`Node(new_value, cur.next)` evaluates `cur.next` BEFORE Python assigns the result back to `cur.next`."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Insert after middle and tail",
            "expr": "(lambda c: (c.prepend('C'), c.prepend('A'), [c.insert_after('A', 'B'), c.insert_after('C', 'D'), c.to_list(), len(c)])[-1])(Chain())"
          }
        ]
      },
      "structureType": "linked_list",
      "classContract": {
        "className": "Chain",
        "methods": [
          {
            "sig": "insert_after(self, target, new_value)",
            "summary": "Splice new_value after first target node; return True/False."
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
      "watchDriver": "ch = Chain()\nch.prepend('C')\nch.prepend('A')\nch.insert_after('A', 'B')\n",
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
      "q": "Step through Trace It as `Trail` deletes head `'A'`, deletes tail `'D'`, and ignores missing `'Z'`. What is the final linked chain and length?",
      "prompt": "Step through Trace It as `Trail` deletes head `'A'`, deletes tail `'D'`, and ignores missing `'Z'`. What is the final linked chain and length?",
      "code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass Trail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n    def prepend(self, v):\n        self.head = Node(v, self.head)\n        self._size += 1\n    def delete(self, v):\n        prev, cur = None, self.head\n        while cur is not None:\n            if cur.value == v:\n                if prev is None: self.head = cur.next\n                else: prev.next = cur.next\n                self._size -= 1\n                return True\n            prev, cur = cur, cur.next\n        return False\n",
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
      "driver": "tr = Trail()\nfor x in ['D', 'C', 'B', 'A']:\n    tr.prepend(x)\ntr.delete('A')\ntr.delete('D')\ntr.delete('Z')\n",
      "watchDriver": "tr = Trail()\nfor x in ['D', 'C', 'B', 'A']:\n    tr.prepend(x)\ntr.delete('A')\ntr.delete('D')\ntr.delete('Z')\n",
      "watchVar": "tr",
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
      "estimated_minutes": 20,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: O(1) LinkedList.prepend vs list.insert(0)",
      "prompt": "The starter `CommandTrail` stores newest robot commands at index 0 using `self._items.insert(0, cmd)`, taking **O(n^2)** total ops for `n` front inserts!\n\n1. Click **Measure** to inspect the quadratic curve.\n2. Rewrite `CommandTrail` using a `Node`-based linked list with O(1) `prepend(cmd)` and `to_list()` so `n = 250` prepends beat the strict server op budget.\n3. Classify the total growth class of `n` linked-list prepends.",
      "task": "The starter `CommandTrail` stores newest robot commands at index 0 using `self._items.insert(0, cmd)`, taking **O(n^2)** total ops for `n` front inserts!\n\n1. Click **Measure** to inspect the quadratic curve.\n2. Rewrite `CommandTrail` using a `Node`-based linked list with O(1) `prepend(cmd)` and `to_list()` so `n = 250` prepends beat the strict server op budget.\n3. Classify the total growth class of `n` linked-list prepends.",
      "skills": [
        "linked_list",
        "benchmark"
      ],
      "prerequisites": [
        "dsa-w03-build-linked-list"
      ],
      "review_prerequisites": [],
      "starter": "class CommandTrail:\n    def __init__(self):\n        # Slow O(n^2) baseline: front insert on a Python list\n        self._items = []\n\n    def prepend(self, cmd):\n        self._items.insert(0, cmd)\n\n    def to_list(self):\n        return list(self._items)\n",
      "starter_code": "class CommandTrail:\n    def __init__(self):\n        # Slow O(n^2) baseline: front insert on a Python list\n        self._items = []\n\n    def prepend(self, cmd):\n        self._items.insert(0, cmd)\n\n    def to_list(self):\n        return list(self._items)\n",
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
        "Define `class Node` with `self.value` and `self.next`, then in `prepend(cmd)` simply set `self.head = Node(cmd, self.head)`."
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
        "label": "list.insert(0) O(n^2)",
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
      "starter": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n\n    def reverse(self):\n        # TODO: use prev, cur, nxt to flip pointers in place\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "starter_code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n\n    def prepend(self, value):\n        self.head = Node(value, self.head)\n\n    def reverse(self):\n        # TODO: use prev, cur, nxt to flip pointers in place\n        pass\n\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
      "tests": [
        {
          "name": "Reverses 4-node list",
          "expr": "(lambda l: ([l.prepend(x) for x in [4, 3, 2, 1]], l.reverse(), l.to_list())[-1])(LinkedList())"
        },
        {
          "name": "Reuses exact original Node objects (in-place)",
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
            "name": "Reuses exact original Node objects (in-place)",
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
      "prompt": "Complete Week 3 Checkpoint. Each variant pairs a hidden-test class implementation with growth-class checks graded on the server.",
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
              "prompt": "Implement `Node(value, next=None)` and `LinkedList` with `prepend(self, value)`, `contains(self, value)`, `to_list(self)`, and `__len__(self)`.",
              "task": "Implement `Node(value, next=None)` and `LinkedList` with `prepend(self, value)`, `contains(self, value)`, `to_list(self)`, and `__len__(self)`.",
              "skills": [
                "linked_list"
              ],
              "starter": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def prepend(self, value):\n        pass\n    def contains(self, value):\n        pass\n    def to_list(self):\n        pass\n",
              "starter_code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def prepend(self, value):\n        pass\n    def contains(self, value):\n        pass\n    def to_list(self):\n        pass\n",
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
              "q": "What is the worst-case time complexity of reading the `k`-th element (`get_at(k)`) in a singly linked list of length `n`?",
              "prompt": "What is the worst-case time complexity of reading the `k`-th element (`get_at(k)`) in a singly linked list of length `n`?",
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
              "code": "class Node:\n    def __init__(self, v, nxt=None):\n        self.v = v\n        self.next = nxt\nhead = Node('A', Node('B', Node('C')))\nhead = head.next\nprint(head.v, head.next.v)\n",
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
              "title": "Build UndoTrail Linked List",
              "prompt": "Implement `Node(value, next=None)` and `UndoTrail` with O(1) `push_step(self, step)`, O(1) `undo_step(self)` (returns `None` when empty), `to_list(self)`, and `__len__(self)`.",
              "task": "Implement `Node(value, next=None)` and `UndoTrail` with O(1) `push_step(self, step)`, O(1) `undo_step(self)` (returns `None` when empty), `to_list(self)`, and `__len__(self)`.",
              "skills": [
                "linked_list"
              ],
              "starter": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\nclass UndoTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def push_step(self, step):\n        pass\n    def undo_step(self):\n        pass\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
              "starter_code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\nclass UndoTrail:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def push_step(self, step):\n        pass\n    def undo_step(self):\n        pass\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
              "tests": [
                {
                  "name": "Push and undo steps",
                  "expr": "(lambda u: (u.push_step('S1'), u.push_step('S2'), [u.undo_step(), u.to_list(), len(u)])[-1])(UndoTrail())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Push and undo steps",
                    "expr": "(lambda u: (u.push_step('S1'), u.push_step('S2'), [u.undo_step(), u.to_list(), len(u)])[-1])(UndoTrail())"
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
              "title": "Build WaypointChain with Delete",
              "prompt": "Implement `Node(value, next=None)` and `WaypointChain` with `prepend(self, wp)`, `delete(self, wp)` (unlinks first match and returns `True`/`False`), `to_list(self)`, and `__len__(self)`.",
              "task": "Implement `Node(value, next=None)` and `WaypointChain` with `prepend(self, wp)`, `delete(self, wp)` (unlinks first match and returns `True`/`False`), `to_list(self)`, and `__len__(self)`.",
              "skills": [
                "linked_list"
              ],
              "starter": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\nclass WaypointChain:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def prepend(self, wp):\n        self.head = Node(wp, self.head)\n        self._size += 1\n    def delete(self, wp):\n        pass\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
              "starter_code": "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\nclass WaypointChain:\n    def __init__(self):\n        self.head = None\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def prepend(self, wp):\n        self.head = Node(wp, self.head)\n        self._size += 1\n    def delete(self, wp):\n        pass\n    def to_list(self):\n        out, cur = [], self.head\n        while cur is not None:\n            out.append(cur.value)\n            cur = cur.next\n        return out\n",
              "tests": [
                {
                  "name": "Delete head and middle",
                  "expr": "(lambda c: (c.prepend('C'), c.prepend('B'), c.prepend('A'), [c.delete('A'), c.delete('C'), c.to_list(), len(c)])[-1])(WaypointChain())"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Delete head and middle",
                    "expr": "(lambda c: (c.prepend('C'), c.prepend('B'), c.prepend('A'), [c.delete('A'), c.delete('C'), c.to_list(), len(c)])[-1])(WaypointChain())"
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
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: Stack & CNC G-Code Bracket Checker",
      "prompt": "CNC G-code programs mix nested comments `(...)`, sub-program calls `[...]`, and macro blocks `{...}`. Build a LIFO `Stack` and use it to validate G-code brackets:\n- `Stack`: backed by `self._items = []` with `push(self, val)`, `pop(self)` (raises `IndexError` if empty), `peek(self)` (raises `IndexError` if empty), `is_empty(self)`, and `__len__(self)`\n- `check_gcode_brackets(program)`: ignore non-bracket characters; return `True` if every `(`, `[`, `{` matches its closing partner in valid LIFO order, else `False`.",
      "task": "CNC G-code programs mix nested comments `(...)`, sub-program calls `[...]`, and macro blocks `{...}`. Build a LIFO `Stack` and use it to validate G-code brackets:\n- `Stack`: backed by `self._items = []` with `push(self, val)`, `pop(self)` (raises `IndexError` if empty), `peek(self)` (raises `IndexError` if empty), `is_empty(self)`, and `__len__(self)`\n- `check_gcode_brackets(program)`: ignore non-bracket characters; return `True` if every `(`, `[`, `{` matches its closing partner in valid LIFO order, else `False`.",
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
      "starter": "class Stack:\n    def __init__(self):\n        self._items = []\n\n    def push(self, val):\n        pass\n\n    def pop(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def is_empty(self):\n        pass\n\n    def __len__(self):\n        return len(self._items)\n\ndef check_gcode_brackets(program):\n    pass\n",
      "starter_code": "class Stack:\n    def __init__(self):\n        self._items = []\n\n    def push(self, val):\n        pass\n\n    def pop(self):\n        pass\n\n    def peek(self):\n        pass\n\n    def is_empty(self):\n        pass\n\n    def __len__(self):\n        return len(self._items)\n\ndef check_gcode_brackets(program):\n    pass\n",
      "tests": [
        {
          "name": "Valid nested G-code returns True",
          "expr": "check_gcode_brackets('N10 G01 X10 (pass [L100]) {M03}')"
        },
        {
          "name": "Interleaved brackets return False",
          "expr": "check_gcode_brackets('G01 (bad [nest)]')"
        },
        {
          "name": "Stack LIFO operations",
          "expr": "(lambda s: (s.push(10), s.push(20), [s.peek(), s.pop(), len(s), s.is_empty()])[-1])(Stack())"
        }
      ],
      "hints": [
        "Map each closing bracket to its expected opener: `pairs = {')': '(', ']': '[', '}': '{'}`.",
        "Do not forget the final `return st.is_empty()` check to catch unclosed opening brackets!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Valid nested G-code returns True",
            "expr": "check_gcode_brackets('N10 G01 X10 (pass [L100]) {M03}')"
          },
          {
            "name": "Interleaved brackets return False",
            "expr": "check_gcode_brackets('G01 (bad [nest)]')"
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
            "sig": "push(self, val) / pop(self) / peek(self)",
            "summary": "O(1) LIFO operations; pop/peek raise IndexError when empty."
          },
          {
            "sig": "is_empty(self) / __len__(self)",
            "summary": "Empty check and current depth."
          },
          {
            "sig": "check_gcode_brackets(program)",
            "summary": "Validate balanced (), [], {} in CNC G-code text using Stack."
          }
        ],
        "invariants": [
          "Last pushed bracket must be the first one closed (LIFO).",
          "Stack must be empty at the end of a valid G-code program."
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
      "estimated_minutes": 20,
      "activity_type": "build_structure",
      "activity_family": "build_structure",
      "title": "Build It: Fixed-Capacity RingBuffer (Sensor Stream)",
      "prompt": "Embedded microcontrollers buffer sensor streams in a fixed-memory **RingBuffer** with O(1) wrap-around pointers.\n\nImplement `RingBuffer(capacity)` using `self._buf = [None] * capacity`, `self._head = 0`, `self._tail = 0`, `self._size = 0`, and `self._capacity = capacity`:\n- `is_empty(self)` / `is_full(self)` / `__len__(self)`\n- `enqueue(self, value)`: if full, return `False`; otherwise write at `self._buf[self._tail]`, advance `self._tail = (self._tail + 1) % self._capacity`, increment `self._size`, and return `True`\n- `dequeue(self)`: if empty, return `None`; otherwise read `self._buf[self._head]`, clear `self._buf[self._head] = None`, advance `self._head = (self._head + 1) % self._capacity`, decrement `self._size`, and return value\n- `peek(self)`: return oldest item (`self._buf[self._head]`), or `None` if empty\n\nClick **Watch My Object** to see `head` and `tail` wrap around the circular buffer live!",
      "task": "Embedded microcontrollers buffer sensor streams in a fixed-memory **RingBuffer** with O(1) wrap-around pointers.\n\nImplement `RingBuffer(capacity)` using `self._buf = [None] * capacity`, `self._head = 0`, `self._tail = 0`, `self._size = 0`, and `self._capacity = capacity`:\n- `is_empty(self)` / `is_full(self)` / `__len__(self)`\n- `enqueue(self, value)`: if full, return `False`; otherwise write at `self._buf[self._tail]`, advance `self._tail = (self._tail + 1) % self._capacity`, increment `self._size`, and return `True`\n- `dequeue(self)`: if empty, return `None`; otherwise read `self._buf[self._head]`, clear `self._buf[self._head] = None`, advance `self._head = (self._head + 1) % self._capacity`, decrement `self._size`, and return value\n- `peek(self)`: return oldest item (`self._buf[self._head]`), or `None` if empty\n\nClick **Watch My Object** to see `head` and `tail` wrap around the circular buffer live!",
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
      "starter": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def is_empty(self):\n        pass\n\n    def is_full(self):\n        pass\n\n    def enqueue(self, value):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n",
      "starter_code": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def __len__(self):\n        return self._size\n\n    def is_empty(self):\n        pass\n\n    def is_full(self):\n        pass\n\n    def enqueue(self, value):\n        pass\n\n    def dequeue(self):\n        pass\n\n    def peek(self):\n        pass\n",
      "tests": [
        {
          "name": "FIFO wrap-around preserves order",
          "expr": "(lambda r: [r.enqueue(10), r.enqueue(20), r.enqueue(30), r.enqueue(40), r.dequeue(), r.enqueue(50), r.peek(), len(r), r.is_full()])(RingBuffer(3))"
        },
        {
          "name": "Drain after wrap-around returns exact FIFO order",
          "expr": "(lambda r: (r.enqueue('A'), r.enqueue('B'), r.dequeue(), r.enqueue('C'), r.enqueue('D'), [r.dequeue(), r.dequeue(), r.dequeue(), r.dequeue(), r.is_empty()])[-1])(RingBuffer(3))"
        }
      ],
      "hints": [
        "Use `(idx + 1) % self._capacity` for both `_head` and `_tail` so index `capacity - 1` wraps back to `0`.",
        "Tracking `self._size` cleanly distinguishes empty (`_size == 0`) from full (`_size == _capacity`) even when `_head == _tail`!"
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "FIFO wrap-around preserves order",
            "expr": "(lambda r: [r.enqueue(10), r.enqueue(20), r.enqueue(30), r.enqueue(40), r.dequeue(), r.enqueue(50), r.peek(), len(r), r.is_full()])(RingBuffer(3))"
          },
          {
            "name": "Drain after wrap-around returns exact FIFO order",
            "expr": "(lambda r: (r.enqueue('A'), r.enqueue('B'), r.dequeue(), r.enqueue('C'), r.enqueue('D'), [r.dequeue(), r.dequeue(), r.dequeue(), r.dequeue(), r.is_empty()])[-1])(RingBuffer(3))"
          }
        ]
      },
      "structureType": "ring_buffer",
      "classContract": {
        "className": "RingBuffer",
        "methods": [
          {
            "sig": "enqueue(self, value)",
            "summary": "Write at tail and wrap with % capacity; return True, or False if full."
          },
          {
            "sig": "dequeue(self)",
            "summary": "Read at head, clear slot, wrap with % capacity; return None if empty."
          },
          {
            "sig": "peek(self)",
            "summary": "Return oldest item without removing, or None if empty."
          },
          {
            "sig": "is_full(self) / is_empty(self) / __len__(self)",
            "summary": "Buffer state predicates and count."
          }
        ],
        "invariants": [
          "0 <= self._size <= self._capacity",
          "0 <= self._head < self._capacity and 0 <= self._tail < self._capacity",
          "All operations run in strict O(1) time with zero shifting."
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
      "estimated_minutes": 20,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "kind": "trace_structure",
      "title": "Watch It: RingBuffer Circular Wrap-Around",
      "q": "Step through Trace It on this capacity-4 `RingBuffer`: enqueue `10, 20, 30`, dequeue twice, then enqueue `40, 50` so `tail` wraps from slot `3` back around to slot `0` and `1`!\n\nAt the end of the trace, what are `(head, tail, size)` and the next item that `dequeue()` will return?",
      "prompt": "Step through Trace It on this capacity-4 `RingBuffer`: enqueue `10, 20, 30`, dequeue twice, then enqueue `40, 50` so `tail` wraps from slot `3` back around to slot `0` and `1`!\n\nAt the end of the trace, what are `(head, tail, size)` and the next item that `dequeue()` will return?",
      "code": "class RingBuffer:\n    def __init__(self, cap):\n        self._capacity = cap\n        self._buf = [None] * cap\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n    def enqueue(self, v):\n        if self._size == self._capacity: return False\n        self._buf[self._tail] = v\n        self._tail = (self._tail + 1) % self._capacity\n        self._size += 1\n        return True\n    def dequeue(self):\n        if self._size == 0: return None\n        v = self._buf[self._head]\n        self._buf[self._head] = None\n        self._head = (self._head + 1) % self._capacity\n        self._size -= 1\n        return v\n",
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
      "estimated_minutes": 15,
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
      "title": "G-Code Interleaved Bracket Edge Case",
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
      "estimated_minutes": 15,
      "activity_type": "trace_structure",
      "activity_family": "trace_structure",
      "title": "Watch & Fix: RingBuffer Wrap-Around & Empty Guard",
      "prompt": "Click **Trace** to watch this buggy `RingBuffer` fail when `tail` reaches the end of the array! It increments `self._tail += 1` without modulo wrap-around (`% self._capacity`) and forgets to guard empty `dequeue()`.\n\nFix `enqueue()` and `dequeue()` so wrap-around (including single-slot capacity 1!) and empty/full edge cases work cleanly.",
      "task": "Click **Trace** to watch this buggy `RingBuffer` fail when `tail` reaches the end of the array! It increments `self._tail += 1` without modulo wrap-around (`% self._capacity`) and forgets to guard empty `dequeue()`.\n\nFix `enqueue()` and `dequeue()` so wrap-around (including single-slot capacity 1!) and empty/full edge cases work cleanly.",
      "structureType": "ring_buffer",
      "starter": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def enqueue(self, value):\n        if self._size == self._capacity:\n            return False\n        self._buf[self._tail] = value\n        self._tail += 1  # BUG: misses wrap-around!\n        self._size += 1\n        return True\n\n    def dequeue(self):\n        # BUG: misses empty check and wrap-around!\n        val = self._buf[self._head]\n        self._buf[self._head] = None\n        self._head += 1\n        self._size -= 1\n        return val\n\n    def __len__(self):\n        return self._size\n",
      "starter_code": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n\n    def enqueue(self, value):\n        if self._size == self._capacity:\n            return False\n        self._buf[self._tail] = value\n        self._tail += 1  # BUG: misses wrap-around!\n        self._size += 1\n        return True\n\n    def dequeue(self):\n        # BUG: misses empty check and wrap-around!\n        val = self._buf[self._head]\n        self._buf[self._head] = None\n        self._head += 1\n        self._size -= 1\n        return val\n\n    def __len__(self):\n        return self._size\n",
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
      "estimated_minutes": 20,
      "activity_type": "measure_ops",
      "activity_family": "measure_ops",
      "title": "Beat the Reference: O(1) Queue Stream vs list.pop(0)",
      "prompt": "The starter `drain_sensor_queue(readings)` enqueues every reading into a `list` and drains them with `q.pop(0)` — taking **O(n^2)** total operations!\n\n1. Click **Measure** to see `list.pop(0)` explode quadratically.\n2. Rewrite `drain_sensor_queue(readings)` using `collections.deque` (`append` + `popleft()`) or a `RingBuffer` so processing `n = 300` readings beats the strict server op budget and returns the exact FIFO sum.\n3. Classify your fast queue stream's growth class.",
      "task": "The starter `drain_sensor_queue(readings)` enqueues every reading into a `list` and drains them with `q.pop(0)` — taking **O(n^2)** total operations!\n\n1. Click **Measure** to see `list.pop(0)` explode quadratically.\n2. Rewrite `drain_sensor_queue(readings)` using `collections.deque` (`append` + `popleft()`) or a `RingBuffer` so processing `n = 300` readings beats the strict server op budget and returns the exact FIFO sum.\n3. Classify your fast queue stream's growth class.",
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
      "driverTemplate": "readings = list(range(n))\nchecksum = drain_sensor_queue(readings)\n",
      "askGrowthClass": true,
      "tests": [
        {
          "name": "Preserves exact FIFO order",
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
            "name": "Preserves exact FIFO order",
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
        "driverTemplate": "readings = list(range(n))\nchecksum = drain_sensor_queue(readings)\n"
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
      "title": "Dual-Stack Robotic Arm Undo / Redo",
      "prompt": "A 3-joint robotic arm teach pendant needs instant **Undo** and **Redo** using two stacks (`self._undo` and `self._redo`).\n\nImplement `ArmHistory(initial_pose=(0, 0, 0))`:\n- `current(self)`: return the current pose (top of `self._undo`)\n- `move(self, pose)`: push `pose` onto `self._undo` and **clear `self._redo`** (new move branches history!)\n- `undo(self)`: if `len(self._undo) > 1`, pop top pose onto `self._redo`; return `self.current()`\n- `redo(self)`: if `self._redo` is non-empty, pop top pose back onto `self._undo`; return `self.current()`\n- `can_undo(self)` / `can_redo(self)`: return booleans",
      "task": "A 3-joint robotic arm teach pendant needs instant **Undo** and **Redo** using two stacks (`self._undo` and `self._redo`).\n\nImplement `ArmHistory(initial_pose=(0, 0, 0))`:\n- `current(self)`: return the current pose (top of `self._undo`)\n- `move(self, pose)`: push `pose` onto `self._undo` and **clear `self._redo`** (new move branches history!)\n- `undo(self)`: if `len(self._undo) > 1`, pop top pose onto `self._redo`; return `self.current()`\n- `redo(self)`: if `self._redo` is non-empty, pop top pose back onto `self._undo`; return `self.current()`\n- `can_undo(self)` / `can_redo(self)`: return booleans",
      "skills": [
        "stack_queue"
      ],
      "prerequisites": [
        "dsa-w04-build-stack-gcode"
      ],
      "review_prerequisites": [],
      "starter": "class ArmHistory:\n    def __init__(self, initial_pose=(0, 0, 0)):\n        self._undo = [initial_pose]\n        self._redo = []\n\n    def current(self):\n        pass\n\n    def move(self, pose):\n        pass\n\n    def undo(self):\n        pass\n\n    def redo(self):\n        pass\n\n    def can_undo(self):\n        pass\n\n    def can_redo(self):\n        pass\n",
      "starter_code": "class ArmHistory:\n    def __init__(self, initial_pose=(0, 0, 0)):\n        self._undo = [initial_pose]\n        self._redo = []\n\n    def current(self):\n        pass\n\n    def move(self, pose):\n        pass\n\n    def undo(self):\n        pass\n\n    def redo(self):\n        pass\n\n    def can_undo(self):\n        pass\n\n    def can_redo(self):\n        pass\n",
      "tests": [
        {
          "name": "Move, undo, redo round-trip",
          "expr": "(lambda a: (a.move([10, 0, 0]), a.move([20, 5, 0]), [a.undo(), a.can_redo(), a.redo(), a.current()])[-1])(ArmHistory([0, 0, 0]))"
        },
        {
          "name": "New move after undo clears redo stack",
          "expr": "(lambda a: (a.move([1, 0, 0]), a.undo(), a.move([9, 9, 9]), [a.can_redo(), a.redo(), a.current()])[-1])(ArmHistory([0, 0, 0]))"
        }
      ],
      "hints": [
        "Keep the initial pose at `self._undo[0]`, so `can_undo()` is `len(self._undo) > 1`.",
        "Call `self._redo.clear()` inside `move()` so stale redo states cannot reappear after a new command."
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Move, undo, redo round-trip",
            "expr": "(lambda a: (a.move([10, 0, 0]), a.move([20, 5, 0]), [a.undo(), a.can_redo(), a.redo(), a.current()])[-1])(ArmHistory([0, 0, 0]))"
          },
          {
            "name": "New move after undo clears redo stack",
            "expr": "(lambda a: (a.move([1, 0, 0]), a.undo(), a.move([9, 9, 9]), [a.can_redo(), a.redo(), a.current()])[-1])(ArmHistory([0, 0, 0]))"
          }
        ]
      },
      "structureType": "stack",
      "classContract": {
        "className": "ArmHistory",
        "methods": [
          {
            "sig": "__init__(self, initial_pose=(0, 0, 0))",
            "summary": "Start undo stack with initial_pose and empty redo stack."
          },
          {
            "sig": "move(self, pose)",
            "summary": "Push new pose to undo stack and clear redo stack."
          },
          {
            "sig": "undo(self) / redo(self)",
            "summary": "Step backward/forward between stacks in O(1); safe no-ops at limits."
          },
          {
            "sig": "current(self) / can_undo(self) / can_redo(self)",
            "summary": "Inspect active pose and availability."
          }
        ],
        "invariants": [
          "self._undo always holds at least 1 pose (initial_pose).",
          "Calling move() always empties self._redo."
        ]
      },
      "watchDriver": "arm = ArmHistory([0, 0, 0])\narm.move([10, 0, 0])\narm.move([10, 45, 0])\narm.undo()\narm.redo()\n",
      "watchVar": "arm"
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
      "prompt": "Complete Week 4 Checkpoint. Each variant pairs a hidden-test class implementation with growth-class checks graded on the server.",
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
              "prompt": "Implement `Stack` (`push`, `pop`, `is_empty`, `__len__`) and `is_balanced_gcode(text)` checking `()`, `[]`, `{}` in CNC G-code.",
              "task": "Implement `Stack` (`push`, `pop`, `is_empty`, `__len__`) and `is_balanced_gcode(text)` checking `()`, `[]`, `{}` in CNC G-code.",
              "skills": [
                "stack_queue"
              ],
              "starter": "class Stack:\n    def __init__(self):\n        self._items = []\n    def push(self, x):\n        pass\n    def pop(self):\n        pass\n    def is_empty(self):\n        pass\n    def __len__(self):\n        return len(self._items)\n\ndef is_balanced_gcode(text):\n    pass\n",
              "starter_code": "class Stack:\n    def __init__(self):\n        self._items = []\n    def push(self, x):\n        pass\n    def pop(self):\n        pass\n    def is_empty(self):\n        pass\n    def __len__(self):\n        return len(self._items)\n\ndef is_balanced_gcode(text):\n    pass\n",
              "tests": [
                {
                  "name": "Valid & invalid G-code",
                  "expr": "[is_balanced_gcode('G01 (ok [L1])'), is_balanced_gcode('([)]'), is_balanced_gcode('((')]"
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
                    "expr": "[is_balanced_gcode('G01 (ok [L1])'), is_balanced_gcode('([)]'), is_balanced_gcode('((')]"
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
              "prompt": "Implement `RingBuffer(capacity)` with O(1) `enqueue(self, val)` (`True`/`False` if full), `dequeue(self)` (value or `None` if empty), `peek(self)`, `is_full(self)`, `is_empty(self)`, and `__len__(self)`.",
              "task": "Implement `RingBuffer(capacity)` with O(1) `enqueue(self, val)` (`True`/`False` if full), `dequeue(self)` (value or `None` if empty), `peek(self)`, `is_full(self)`, `is_empty(self)`, and `__len__(self)`.",
              "skills": [
                "ring_buffer"
              ],
              "starter": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def is_empty(self):\n        return self._size == 0\n    def is_full(self):\n        return self._size == self._capacity\n    def enqueue(self, val):\n        pass\n    def dequeue(self):\n        pass\n    def peek(self):\n        pass\n",
              "starter_code": "class RingBuffer:\n    def __init__(self, capacity):\n        self._capacity = max(1, capacity)\n        self._buf = [None] * self._capacity\n        self._head = 0\n        self._tail = 0\n        self._size = 0\n    def __len__(self):\n        return self._size\n    def is_empty(self):\n        return self._size == 0\n    def is_full(self):\n        return self._size == self._capacity\n    def enqueue(self, val):\n        pass\n    def dequeue(self):\n        pass\n    def peek(self):\n        pass\n",
              "tests": [
                {
                  "name": "Wrap-around FIFO behavior",
                  "expr": "(lambda r: [r.enqueue(1), r.enqueue(2), r.enqueue(3), r.dequeue(), r.enqueue(4), r.peek(), r.dequeue(), r.dequeue()])(RingBuffer(2))"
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
                    "expr": "(lambda r: [r.enqueue(1), r.enqueue(2), r.enqueue(3), r.dequeue(), r.enqueue(4), r.peek(), r.dequeue(), r.dequeue()])(RingBuffer(2))"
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
              "title": "Build DualStackUndo",
              "prompt": "Implement `DualStackUndo(initial)` with `apply(self, state)` (pushes state and clears redo), `undo(self)` (no-op at initial), `redo(self)` (no-op when empty), and `current(self)`.",
              "task": "Implement `DualStackUndo(initial)` with `apply(self, state)` (pushes state and clears redo), `undo(self)` (no-op at initial), `redo(self)` (no-op when empty), and `current(self)`.",
              "skills": [
                "stack_queue"
              ],
              "starter": "class DualStackUndo:\n    def __init__(self, initial):\n        self._undo = [initial]\n        self._redo = []\n    def current(self):\n        pass\n    def apply(self, state):\n        pass\n    def undo(self):\n        pass\n    def redo(self):\n        pass\n",
              "starter_code": "class DualStackUndo:\n    def __init__(self, initial):\n        self._undo = [initial]\n        self._redo = []\n    def current(self):\n        pass\n    def apply(self, state):\n        pass\n    def undo(self):\n        pass\n    def redo(self):\n        pass\n",
              "tests": [
                {
                  "name": "Apply, undo, redo & clear redo on new apply",
                  "expr": "(lambda u: (u.apply('B'), u.apply('C'), [u.undo(), u.redo(), u.undo(), u.apply('D') or u.current(), u.redo()])[-1])(DualStackUndo('A'))"
                }
              ],
              "hints": [],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Apply, undo, redo & clear redo on new apply",
                    "expr": "(lambda u: (u.apply('B'), u.apply('C'), [u.undo(), u.redo(), u.undo(), u.apply('D') or u.current(), u.redo()])[-1])(DualStackUndo('A'))"
                  }
                ]
              },
              "structureType": "stack"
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
        "concept": "Big-O describes how operation counts grow as input size n doubles: O(1) stays flat, O(log n) adds ~1 step, O(n) doubles (2x), O(n log n) slightly more than doubles, and O(n^2) quadruples (4x).",
        "example": "# O(n) single-pass lookup using a set:\nfault_set = set(known_faults)\nhits = sum(1 for x in incoming if x in fault_set)",
        "mistake": "Writing `x in a_list` inside a loop over n items, silently turning O(n) code into O(n^2).",
        "strategy": "Measure exact `count_ops` at n, 2n, and 4n: check whether doubling n keeps ops flat (O(1)), doubles (O(n)), or quadruples (O(n^2))."
      },
      "benchmark": {
        "title": "Measuring Cost: count_ops & time.perf_counter()",
        "week": "Week 1",
        "concept": "Use exact operation counting (`count_ops`) to compare algorithms independently of laptop speed, and `time.perf_counter()` (never `time.time()`) for monotonic high-resolution wall-clock timing.",
        "example": "import time\nt0 = time.perf_counter()\nfound = target in fault_set\nelapsed_ms = (time.perf_counter() - t0) * 1000",
        "mistake": "Timing tiny inputs once with `time.time()` or including data-generation setup inside the timed block.",
        "strategy": "Build test data outside the measured region, test multiple sizes n (e.g., 20, 40, 80, 160, 320), and verify the curve matches your Big-O prediction."
      },
      "classes_primer": {
        "title": "Python Classes Primer: self, __init__, __len__ & __repr__",
        "week": "Weeks 1–2",
        "concept": "A class bundles data (attributes stored on `self`) with behavior (methods whose first parameter is always `self`). `__init__` initializes each object, `__repr__` formats readable output, and `__len__`/`__getitem__` enable `len(obj)` and `obj[i]`.",
        "example": "class SensorReading:\n    def __init__(self, sid, value):\n        self.sid = sid\n        self.value = value\n\n    def __repr__(self):\n        return f\"SensorReading({self.sid!r}, {self.value})\"",
        "mistake": "Forgetting `self` in a method header (`def add(code):`), omitting `self.` when saving attributes, or using mutable defaults like `items=[]`.",
        "strategy": "Check three things on every class method: `self` is parameter #1, all state reads/writes use `self.<attr>`, and optional containers default to `None`."
      },
      "dynamic_array": {
        "title": "Growable Arrays & Amortized Doubling",
        "week": "Week 2",
        "concept": "A dynamic array stores items in a contiguous backing array of size `_capacity` with `_size` active elements. Indexed read/write is O(1). Doubling `_capacity` when full keeps `append()` O(1) amortized, whereas `insert(0)` shifts all elements in O(n).",
        "example": "if self._size == self._capacity:\n    new_data = [None] * (self._capacity * 2)\n    for i in range(self._size):\n        new_data[i] = self._data[i]\n    self._data = new_data\n    self._capacity *= 2",
        "mistake": "Growing capacity by +1 (O(n^2) total copies), checking `index < self._capacity` instead of `index < self._size`, or forgetting to clear popped slots to `None`.",
        "strategy": "Always enforce `0 <= index < self._size`, double capacity on resize, and copy into a new array before replacing `self._data`."
      },
      "linked_list": {
        "title": "Linked Lists & Safe Pointer Rewiring",
        "week": "Week 3",
        "concept": "A singly linked list chains `Node(value, next)` objects from `self.head` to `None`. Front insertion (`prepend`) is strict O(1) with zero shifts, while indexing and search traverse pointers in O(n).",
        "example": "# Safe prepend (O(1)):\nself.head = Node(value, self.head)\n\n# Safe in-place splice after prev:\nnew_node.next = prev.next\nprev.next = new_node",
        "mistake": "Overwriting `self.head` or `prev.next` before saving or linking the existing `.next` pointer, dropping the rest of the chain or creating a self-cycle.",
        "strategy": "Draw boxes and arrows first, link the new node's `.next` before mutating `head`/`prev.next`, and always test empty, 1-node, head, and tail cases."
      },
      "stack_queue": {
        "title": "Stacks (LIFO), Queues (FIFO) & Deques",
        "week": "Week 4",
        "concept": "A Stack removes the most recently added item (LIFO — ideal for G-code brackets and Undo/Redo). A Queue removes the oldest item (FIFO — use `collections.deque.popleft()` or a `RingBuffer` for O(1) removal).",
        "example": "from collections import deque\nq = deque()\nq.append('JOB-1')\nfirst = q.popleft()  # O(1) FIFO removal",
        "mistake": "Using `list.pop(0)` for a queue (O(n) per removal -> O(n^2) to drain n items), or counting brackets without a stack (misses interleaved `([)]`).",
        "strategy": "Match access pattern to structure: LIFO -> Stack (`list.append`/`pop`), FIFO -> `deque` (`append`/`popleft`) or `RingBuffer`."
      },
      "ring_buffer": {
        "title": "Fixed-Capacity Ring Buffers (Circular Wrap-Around)",
        "week": "Week 4",
        "concept": "A RingBuffer uses a fixed array `[None] * capacity` with `_head` (read index), `_tail` (write index), and `_size`. Pointers wrap cleanly via `(idx + 1) % self._capacity`, giving strict O(1) enqueue and dequeue with zero memory growth.",
        "example": "self._buf[self._tail] = value\nself._tail = (self._tail + 1) % self._capacity\nself._size += 1",
        "mistake": "Forgetting `% self._capacity` (IndexError on wrap-around) or testing `_head == _tail` without tracking `_size` (confusing empty with full).",
        "strategy": "Track `_size` explicitly (`is_empty`: `_size == 0`, `is_full`: `_size == _capacity`) and always wrap both `_head` and `_tail` with `% self._capacity`."
      }
    },
    "weekToTopics": {
      "dsa_w01_measure": [
        "big_o",
        "benchmark",
        "classes_primer"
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
