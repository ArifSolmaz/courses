// PyQuest Platform — Computer Programming II (CP2) Weeks 1–4 Public Bank, Diagnostic & Coach Lessons
// PUBLIC REPOSITORY FILE: ZERO answers, reference solutions, hidden tests, or mutant code.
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
    "id": "cp2-diag-cp1",
    "course_id": "cp2",
    "title": "CP1 Placement Check",
    "bannerTitle": "CP1 Placement Check (Not graded)",
    "bannerBody": "Take a quick 8-question check on CP1 Python basics. It never counts toward your CP2 grade and helps recommend targeted CP1 review during Weeks 1–3.",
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
        "label": "Variables & Types"
      },
      {
        "id": "cp1:conditionals",
        "label": "Conditionals"
      },
      {
        "id": "cp1:loops",
        "label": "Loops"
      },
      {
        "id": "cp1:functions",
        "label": "Functions"
      },
      {
        "id": "cp1:strings",
        "label": "Strings"
      },
      {
        "id": "cp1:lists",
        "label": "Lists"
      },
      {
        "id": "cp1:dicts",
        "label": "Dictionaries"
      },
      {
        "id": "cp1:files",
        "label": "Files & Exceptions"
      }
    ],
    "items": [
      {
        "id": "cp2-diag-01",
        "course_id": "cp2",
        "activity_type": "predict",
        "title": "Wheel Travel Reassignment",
        "q": "What does this rover calibration snippet print?",
        "prompt": "What does this rover calibration snippet print?",
        "code": "circumference = 20\ntravel = circumference * 3\ncircumference = 25\nprint(travel, circumference)\n",
        "options": [
          "60 25",
          "75 25",
          "60 20",
          "75 20"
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
        "id": "cp2-diag-02",
        "course_id": "cp2",
        "activity_type": "predict",
        "title": "Motor Thermal Boundary",
        "q": "What status is printed when the motor sensor reads exactly 75 degrees?",
        "prompt": "What status is printed when the motor sensor reads exactly 75 degrees?",
        "code": "temp_c = 75\nif temp_c > 75:\n    status = \"TRIP\"\nelif temp_c >= 65:\n    status = \"WARN\"\nelse:\n    status = \"OK\"\nprint(status)\n",
        "options": [
          "WARN",
          "TRIP",
          "OK",
          "TRIP WARN"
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
        "id": "cp2-diag-03",
        "course_id": "cp2",
        "activity_type": "predict",
        "title": "Conveyor Pulse Counter",
        "q": "A conveyor loop skips negative noise pulses. What does it print?",
        "prompt": "A conveyor loop skips negative noise pulses. What does it print?",
        "code": "pulses = [4, -2, 6, -1, 5]\ntotal = 0\nfor reading in pulses:\n    if reading < 0:\n        continue\n    total += reading\nprint(total)\n",
        "options": [
          "15",
          "12",
          "4",
          "18"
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
        "id": "cp2-diag-04",
        "course_id": "cp2",
        "activity_type": "predict",
        "title": "Sensor Helper Return vs Print",
        "q": "What does this voltage scaling snippet print?",
        "prompt": "What does this voltage scaling snippet print?",
        "code": "def scale_mv(volts):\n    print(volts * 1000)\n\nresult = scale_mv(3)\nprint(result)\n",
        "options": [
          "3000\nNone",
          "3000\n3000",
          "None",
          "3000"
        ],
        "skills": [
          "cp1:functions"
        ],
        "prerequisites": [
          "cp1:functions"
        ],
        "review_prerequisites": [
          "cp1:functions"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      },
      {
        "id": "cp2-diag-05",
        "course_id": "cp2",
        "activity_type": "predict",
        "title": "Telemetry Packet Parsing",
        "q": "What does this packet parser print?",
        "prompt": "What does this packet parser print?",
        "code": "packet = \"  imu_04:ok\\n\"\nparts = packet.strip().upper().split(\":\")\nprint(parts[0], parts[1])\n",
        "options": [
          "IMU_04 OK",
          "imu_04 ok",
          "IMU_04:OK",
          "  IMU_04 OK"
        ],
        "skills": [
          "cp1:strings"
        ],
        "prerequisites": [
          "cp1:strings"
        ],
        "review_prerequisites": [
          "cp1:strings"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      },
      {
        "id": "cp2-diag-06",
        "course_id": "cp2",
        "activity_type": "predict",
        "title": "Sensor Buffer Aliasing",
        "q": "What does this list buffer snippet print?",
        "prompt": "What does this list buffer snippet print?",
        "code": "raw = [12, 15]\nbuf = raw\nbuf.append(18)\nprint(len(raw), raw[-1])\n",
        "options": [
          "3 18",
          "2 15",
          "2 18",
          "3 15"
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
        "id": "cp2-diag-07",
        "course_id": "cp2",
        "activity_type": "predict",
        "title": "Fault Code Counter Lookup",
        "q": "What does this fault counter print?",
        "prompt": "What does this fault counter print?",
        "code": "counts = {}\nfor code in [\"E1\", \"E2\", \"E1\"]:\n    counts[code] = counts.get(code, 0) + 1\nprint(counts.get(\"E1\", 0), counts.get(\"E9\", 0))\n",
        "options": [
          "2 0",
          "2 None",
          "1 0",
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
        "id": "cp2-diag-08",
        "course_id": "cp2",
        "activity_type": "predict",
        "title": "Safe Log Line Conversion",
        "q": "A sensor log contains text lines. What does this conversion loop print?",
        "prompt": "A sensor log contains text lines. What does this conversion loop print?",
        "code": "lines = [\"24.5\\n\", \"ERR\\n\", \"25.5\\n\"]\nvalid = []\nfor line in lines:\n    try:\n        valid.append(float(line.strip()))\n    except ValueError:\n        continue\nprint(len(valid), sum(valid))\n",
        "options": [
          "2 50.0",
          "3 50.0",
          "ValueError",
          "2 49.0"
        ],
        "skills": [
          "cp1:files"
        ],
        "prerequisites": [
          "cp1:files"
        ],
        "review_prerequisites": [
          "cp1:files"
        ],
        "is_diagnostic": true,
        "counts_toward_grade": false
      }
    ]
  },
  "items": [
    {
      "id": "cp2-w01-smell-quiz",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Spot the Code Smell",
      "skills": [
        "refactor",
        "config"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [],
      "review_prerequisites": [
        "cp1:variables",
        "cp1:conditionals"
      ],
      "hints": [
        "Read the function header: can another engineer guess what `f`, `t`, and `c` mean without extra context?",
        "Look at `78.5` and `14.2`: what units are they, and where would you change them for a different motor?"
      ],
      "kind": "concept",
      "q": "This motor check works, but an engineer flags it during code review. Which two code smells stand out most?",
      "prompt": "This motor check works, but an engineer flags it during code review. Which two code smells stand out most?",
      "code": "def f(t, c):\n    if t > 78.5 or c > 14.2:\n        return 1\n    return 0\n",
      "starter_code": "",
      "options": [
        "Cryptic names (`f`, `t`, `c`) and hardcoded magic numbers (`78.5`, `14.2`)",
        "Infinite loop risk and missing import statement",
        "Syntax error in the `if` statement and unused `else`",
        "Mutable default argument and circular recursion"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w01-config-code",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "code",
      "activity_family": "code",
      "title": "CONFIG Motor Thermal Classifier",
      "skills": [
        "config",
        "refactor"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [],
      "review_prerequisites": [
        "cp1:conditionals",
        "cp1:functions",
        "cp1:dicts"
      ],
      "hints": [
        "Check the stricter trip limit (`config[\"trip_c\"]`) before the warning limit (`config[\"warn_c\"]`).",
        "Use `>=` so readings exactly at a threshold trigger that level."
      ],
      "story": "Replace hardcoded motor thresholds with a clean CONFIG-driven classifier.",
      "mode": "function",
      "fn": "classify_temp",
      "prompt": "Write `classify_temp(temp_c, config)` using `config[\"warn_c\"]` and `config[\"trip_c\"]`.\n\n- Return `\"TRIP\"` when `temp_c >= config[\"trip_c\"]`.\n- Otherwise return `\"WARN\"` when `temp_c >= config[\"warn_c\"]`.\n- Otherwise return `\"OK\"`.",
      "task": "Write `classify_temp(temp_c, config)` using `config[\"warn_c\"]` and `config[\"trip_c\"]`.\n\n- Return `\"TRIP\"` when `temp_c >= config[\"trip_c\"]`.\n- Otherwise return `\"WARN\"` when `temp_c >= config[\"warn_c\"]`.\n- Otherwise return `\"OK\"`.",
      "starter": "CONFIG = {\"warn_c\": 65.0, \"trip_c\": 80.0}\n\ndef classify_temp(temp_c, config):\n    # Use config[\"warn_c\"] and config[\"trip_c\"] (no magic numbers)\n    pass\n",
      "starter_code": "CONFIG = {\"warn_c\": 65.0, \"trip_c\": 80.0}\n\ndef classify_temp(temp_c, config):\n    # Use config[\"warn_c\"] and config[\"trip_c\"] (no magic numbers)\n    pass\n",
      "examples": [
        {
          "call": "classify_temp(82.0, {\"warn_c\": 65.0, \"trip_c\": 80.0})",
          "out": "'TRIP'"
        },
        {
          "call": "classify_temp(65.0, {\"warn_c\": 65.0, \"trip_c\": 80.0})",
          "out": "'WARN'"
        },
        {
          "call": "classify_temp(50.0, {\"warn_c\": 65.0, \"trip_c\": 80.0})",
          "out": "'OK'"
        }
      ],
      "tests": [
        {
          "name": "Above trip limit",
          "expr": "classify_temp(82.0, {'warn_c': 65.0, 'trip_c': 80.0})"
        },
        {
          "name": "Exact warn boundary",
          "expr": "classify_temp(65.0, {'warn_c': 65.0, 'trip_c': 80.0})"
        },
        {
          "name": "Normal temperature",
          "expr": "classify_temp(50.0, {'warn_c': 65.0, 'trip_c': 80.0})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Above trip limit",
            "expr": "classify_temp(82.0, {'warn_c': 65.0, 'trip_c': 80.0})"
          },
          {
            "name": "Exact warn boundary",
            "expr": "classify_temp(65.0, {'warn_c': 65.0, 'trip_c': 80.0})"
          },
          {
            "name": "Normal temperature",
            "expr": "classify_temp(50.0, {'warn_c': 65.0, 'trip_c': 80.0})"
          }
        ]
      }
    },
    {
      "id": "cp2-w01-refactor-alarm",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "refactor",
      "activity_family": "refactor",
      "title": "Refactor Multi-Sensor Alarm Script",
      "skills": [
        "refactor",
        "config"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w01-config-code"
      ],
      "review_prerequisites": [
        "cp1:loops",
        "cp1:conditionals",
        "cp1:lists"
      ],
      "hints": [
        "Extract a helper such as `is_alarm(entry, max_temp, max_amps)` that unpacks `(sensor_id, enabled, temp, amps)` cleanly.",
        "Combine the two alarm thresholds with `or` and return `enabled and (temp >= max_temp or amps >= max_amps)` to flatten nesting."
      ],
      "story": "A technician's multi-sensor alarm function works, but it has cryptic single-letter names, deep nesting, and one giant block.",
      "mode": "function",
      "fn": "check_alarms",
      "prompt": "Refactor `check_alarms(readings, max_temp=75.0, max_amps=12.0)` while keeping its exact return value: a list of sensor IDs that are active (`enabled` is True) AND have `temp >= max_temp` or `amps >= max_amps`.\n\nEach entry in `readings` is a tuple `(sensor_id, enabled, temp, amps)`.\n\nMeet all Code Quality Goals: flatten nesting to `<= 2`, remove all 1-letter variable names, and extract at least one helper function (so `func_count >= 2`).",
      "task": "Refactor `check_alarms(readings, max_temp=75.0, max_amps=12.0)` while keeping its exact return value: a list of sensor IDs that are active (`enabled` is True) AND have `temp >= max_temp` or `amps >= max_amps`.\n\nEach entry in `readings` is a tuple `(sensor_id, enabled, temp, amps)`.\n\nMeet all Code Quality Goals: flatten nesting to `<= 2`, remove all 1-letter variable names, and extract at least one helper function (so `func_count >= 2`).",
      "starter": "def check_alarms(d, max_temp=75.0, max_amps=12.0):\n    r = []\n    for a in d:\n        if a[1]:\n            if a[2] >= max_temp:\n                r.append(a[0])\n            else:\n                if a[3] >= max_amps:\n                    r.append(a[0])\n    return r\n",
      "starter_code": "def check_alarms(d, max_temp=75.0, max_amps=12.0):\n    r = []\n    for a in d:\n        if a[1]:\n            if a[2] >= max_temp:\n                r.append(a[0])\n            else:\n                if a[3] >= max_amps:\n                    r.append(a[0])\n    return r\n",
      "examples": [
        {
          "call": "check_alarms([('M1', True, 80.0, 5.0), ('M2', False, 90.0, 20.0), ('M3', True, 60.0, 12.0)])",
          "out": "['M1', 'M3']"
        }
      ],
      "qualityGoals": [
        {
          "id": "q_nesting",
          "label": "Max nesting <= 2",
          "metric": "max_nesting",
          "op": "<=",
          "limit": 2
        },
        {
          "id": "q_names",
          "label": "No 1-letter names",
          "metric": "short_names",
          "op": "==",
          "limit": 0
        },
        {
          "id": "q_funcs",
          "label": "At least 2 functions (extract a helper)",
          "metric": "func_count",
          "op": ">=",
          "limit": 2
        }
      ],
      "tests": [
        {
          "name": "Mixed active & disabled sensors",
          "expr": "check_alarms([('M1', True, 80.0, 5.0), ('M2', False, 90.0, 20.0), ('M3', True, 60.0, 12.0)])"
        },
        {
          "name": "All nominal",
          "expr": "check_alarms([('M1', True, 50.0, 4.0), ('M2', True, 74.9, 11.9)])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Mixed active & disabled sensors",
            "expr": "check_alarms([('M1', True, 80.0, 5.0), ('M2', False, 90.0, 20.0), ('M3', True, 60.0, 12.0)])"
          },
          {
            "name": "All nominal",
            "expr": "check_alarms([('M1', True, 50.0, 4.0), ('M2', True, 74.9, 11.9)])"
          }
        ],
        "metric_count": 3
      }
    },
    {
      "id": "cp2-w01-bug-config-shadow",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "The Ignored CONFIG Limit",
      "skills": [
        "config",
        "refactor"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w01-config-code"
      ],
      "review_prerequisites": [
        "cp1:conditionals",
        "cp1:loops",
        "cp1:dicts"
      ],
      "hints": [
        "Inspect line 6: why does changing `config[\"max_amps\"]` fail to change which motors get flagged?",
        "Replace the hardcoded `15.0` with `config[\"max_amps\"]`."
      ],
      "story": "An engineer updated `CONFIG[\"max_amps\"]` for a smaller actuator, but `overcurrent_ids` still uses an old hardcoded threshold.",
      "mode": "function",
      "fn": "overcurrent_ids",
      "prompt": "An engineer updated `CONFIG[\"max_amps\"]` for a smaller actuator, but `overcurrent_ids` still uses an old hardcoded threshold.",
      "symptom": "wrong output",
      "buggy": "CONFIG = {\"max_amps\": 10.0}\n\ndef overcurrent_ids(samples, config):\n    flagged = []\n    for motor_id, amps in samples:\n        if amps >= 15.0:\n            flagged.append(motor_id)\n    return flagged\n",
      "code": "CONFIG = {\"max_amps\": 10.0}\n\ndef overcurrent_ids(samples, config):\n    flagged = []\n    for motor_id, amps in samples:\n        if amps >= 15.0:\n            flagged.append(motor_id)\n    return flagged\n",
      "starter_code": "CONFIG = {\"max_amps\": 10.0}\n\ndef overcurrent_ids(samples, config):\n    flagged = []\n    for motor_id, amps in samples:\n        if amps >= 15.0:\n            flagged.append(motor_id)\n    return flagged\n",
      "tests": [
        {
          "name": "Custom 8A limit",
          "expr": "overcurrent_ids([('M1', 9.0), ('M2', 7.5), ('M3', 8.0)], {'max_amps': 8.0})"
        },
        {
          "name": "Higher 20A limit",
          "expr": "overcurrent_ids([('M1', 16.0), ('M2', 22.0)], {'max_amps': 20.0})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Custom 8A limit",
            "expr": "overcurrent_ids([('M1', 9.0), ('M2', 7.5), ('M3', 8.0)], {'max_amps': 8.0})"
          },
          {
            "name": "Higher 20A limit",
            "expr": "overcurrent_ids([('M1', 16.0), ('M2', 22.0)], {'max_amps': 20.0})"
          }
        ]
      }
    },
    {
      "id": "cp2-w01-assert-intro",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Guard Your Refactor with Asserts",
      "skills": [
        "refactor",
        "config",
        "assert_test"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w01-config-code"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:conditionals"
      ],
      "hints": [
        "Test the top of the 10-bit ADC range (`raw_adc=1023`) to catch an off-by-one `/ 1024` bug.",
        "Test a negative or >1023 reading to catch missing clamping, and test a non-default `max_volts=3.3` rail."
      ],
      "story": "Before refactoring a 10-bit ADC voltage converter, write `assert` checks that prove behavior stays exact and catch buggy rewrites.",
      "fn": "scale_voltage",
      "signature": "scale_voltage(raw_adc, max_volts=5.0)",
      "prompt": "Write at least 3 `assert` statements for `scale_voltage(raw_adc, max_volts=5.0)`.\n\nContract:\n- `raw_adc` is clamped to `[0, 1023]` before scaling.\n- Returns `(clamped / 1023) * max_volts` as a float.\n- Use `abs(actual - expected) < 1e-6` for float comparisons.\n\nYour tests must pass the correct implementation and catch all 3 hidden buggy versions.",
      "task": "Write at least 3 `assert` statements for `scale_voltage(raw_adc, max_volts=5.0)`.\n\nContract:\n- `raw_adc` is clamped to `[0, 1023]` before scaling.\n- Returns `(clamped / 1023) * max_volts` as a float.\n- Use `abs(actual - expected) < 1e-6` for float comparisons.\n\nYour tests must pass the correct implementation and catch all 3 hidden buggy versions.",
      "contract": [
        "Clamps raw_adc below 0 to 0 and above 1023 to 1023.",
        "Maps 0 -> 0.0 and 1023 -> max_volts linearly: (clamped / 1023) * max_volts.",
        "Respects custom max_volts (e.g., 3.3V microcontroller rail)."
      ],
      "starter": "# Write assert statements testing scale_voltage(raw_adc, max_volts=5.0)\n# Tip: use abs(a - b) < 1e-6 for float comparisons.\nassert abs(scale_voltage(0) - 0.0) < 1e-6\n",
      "starter_code": "# Write assert statements testing scale_voltage(raw_adc, max_volts=5.0)\n# Tip: use abs(a - b) < 1e-6 for float comparisons.\nassert abs(scale_voltage(0) - 0.0) < 1e-6\n",
      "minAsserts": 3,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 3,
        "target_count": 4
      }
    },
    {
      "id": "cp2-w01-predict-guard",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Trace Guard Clauses",
      "skills": [
        "refactor"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [],
      "review_prerequisites": [
        "cp1:conditionals",
        "cp1:functions"
      ],
      "hints": [
        "The first guard returns immediately when `enabled` is False, before checking the angle.",
        "Check `90 < -90 or 90 > 90`: both comparisons are strict (`<` and `>`)."
      ],
      "kind": "predict",
      "q": "This robotic arm check was simplified with early-return guard clauses. What does it print?",
      "prompt": "This robotic arm check was simplified with early-return guard clauses. What does it print?",
      "code": "def check_joint(angle, enabled):\n    if not enabled:\n        return \"LOCKED\"\n    if angle < -90 or angle > 90:\n        return \"OUT_OF_RANGE\"\n    return \"READY\"\n\nprint(check_joint(120, False), check_joint(90, True))\n",
      "starter_code": "",
      "options": [
        "LOCKED READY",
        "OUT_OF_RANGE READY",
        "LOCKED OUT_OF_RANGE",
        "READY READY"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w01-code-extract-avg",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Extract Ultrasonic Filter & Mean",
      "skills": [
        "refactor",
        "config"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w01-config-code"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Keep `filter_in_range` pure: build and return a new list without modifying `readings`.",
        "In `mean_valid`, guard against division by zero by returning `0.0` when the filtered list is empty."
      ],
      "story": "Split ultrasonic distance filtering and averaging into two clean functions controlled by CONFIG.",
      "mode": "function",
      "fn": "mean_valid",
      "prompt": "Write two functions:\n1. `filter_in_range(readings, lo, hi)` — returns a new list of values where `lo <= v <= hi`.\n2. `mean_valid(readings, config)` — calls `filter_in_range(readings, config[\"min_cm\"], config[\"max_cm\"])` and returns the average as a float (or `0.0` if no readings are valid).",
      "task": "Write two functions:\n1. `filter_in_range(readings, lo, hi)` — returns a new list of values where `lo <= v <= hi`.\n2. `mean_valid(readings, config)` — calls `filter_in_range(readings, config[\"min_cm\"], config[\"max_cm\"])` and returns the average as a float (or `0.0` if no readings are valid).",
      "starter": "def filter_in_range(readings, lo, hi):\n    pass\n\ndef mean_valid(readings, config):\n    pass\n",
      "starter_code": "def filter_in_range(readings, lo, hi):\n    pass\n\ndef mean_valid(readings, config):\n    pass\n",
      "examples": [
        {
          "call": "filter_in_range([2.0, 15.0, 400.0, 25.0], 5.0, 300.0)",
          "out": "[15.0, 25.0]"
        },
        {
          "call": "mean_valid([2.0, 15.0, 400.0, 25.0], {'min_cm': 5.0, 'max_cm': 300.0})",
          "out": "20.0"
        }
      ],
      "tests": [
        {
          "name": "Filter helper directly",
          "expr": "filter_in_range([2.0, 15.0, 400.0, 25.0], 5.0, 300.0)"
        },
        {
          "name": "Mean of valid readings",
          "expr": "mean_valid([2.0, 15.0, 400.0, 25.0], {'min_cm': 5.0, 'max_cm': 300.0})"
        },
        {
          "name": "No valid readings returns 0.0",
          "expr": "mean_valid([-1.0, 500.0], {'min_cm': 5.0, 'max_cm': 300.0})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Filter helper directly",
            "expr": "filter_in_range([2.0, 15.0, 400.0, 25.0], 5.0, 300.0)"
          },
          {
            "name": "Mean of valid readings",
            "expr": "mean_valid([2.0, 15.0, 400.0, 25.0], {'min_cm': 5.0, 'max_cm': 300.0})"
          },
          {
            "name": "No valid readings returns 0.0",
            "expr": "mean_valid([-1.0, 500.0], {'min_cm': 5.0, 'max_cm': 300.0})"
          }
        ]
      }
    },
    {
      "id": "cp2-w01-dec-refactor-moves",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Plan a Safe Refactor Sprint",
      "skills": [
        "refactor",
        "config"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Always establish a baseline test before editing, and verify at the end that behavior did not change.",
        "Move constants and clarify names before restructuring blocks into helpers and guard clauses."
      ],
      "story": "You inherited a working 45-line conveyor sensor script with hardcoded limits and cryptic names.",
      "kind": "decompose",
      "prompt": "Order the 6 steps of a safe refactoring workflow from start to finish (exclude decoy steps).",
      "pool": [
        "Run baseline assert tests to lock down the script's current behavior",
        "Rename cryptic single-letter variables to clear engineering names",
        "Simplify deeply nested if-else blocks into flat guard clauses",
        "Combine all helper functions back into one long loop for speed",
        "Re-run the assert tests to confirm outputs are unchanged",
        "Delete all existing tests so you can change the output format freely",
        "Extract distinct filter and summary blocks into focused helper functions",
        "Move hardcoded limits and file paths into a top-level CONFIG dictionary"
      ],
      "expectedCount": 6,
      "starter_code": "",
      "grader": {
        "rpc": "grade_decomposition",
        "mode": "decompose",
        "harness": false,
        "expected_count": 6
      }
    },
    {
      "id": "cp2-w01-refactor-servo",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "refactor",
      "activity_family": "refactor",
      "title": "Untangle the Servo Safety Controller",
      "skills": [
        "refactor",
        "config"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w01-refactor-alarm"
      ],
      "review_prerequisites": [
        "cp1:conditionals",
        "cp1:functions"
      ],
      "hints": [
        "Replace each `if ... else:` wrapper with a flat guard clause that returns immediately.",
        "Extract a documented helper like `is_valid_angle(target_deg, lo=0, hi=180)` and give both functions clear docstrings."
      ],
      "story": "A robot-arm servo controller uses four levels of nested `if/else` statements, cryptic names, and zero docstrings.",
      "mode": "function",
      "fn": "servo_command",
      "prompt": "Refactor `servo_command(enabled, estop, temp_c, target_deg)` keeping identical behavior:\n- If `estop` is True -> `\"HALT\"`\n- Else if not `enabled` -> `\"IDLE\"`\n- Else if `temp_c >= 85.0` -> `\"COOL\"`\n- Else if `0 <= target_deg <= 180` -> `f\"MOVE:{target_deg}\"`\n- Else -> `\"CLAMP_ERR\"`\n\nMeet ALL Code Quality Goals: `max_nesting <= 2`, `short_names == 0`, `func_count >= 2`, and `docstrings >= 2`.",
      "task": "Refactor `servo_command(enabled, estop, temp_c, target_deg)` keeping identical behavior:\n- If `estop` is True -> `\"HALT\"`\n- Else if not `enabled` -> `\"IDLE\"`\n- Else if `temp_c >= 85.0` -> `\"COOL\"`\n- Else if `0 <= target_deg <= 180` -> `f\"MOVE:{target_deg}\"`\n- Else -> `\"CLAMP_ERR\"`\n\nMeet ALL Code Quality Goals: `max_nesting <= 2`, `short_names == 0`, `func_count >= 2`, and `docstrings >= 2`.",
      "starter": "def servo_command(e, s, t, a):\n    if s:\n        return \"HALT\"\n    else:\n        if e:\n            if t < 85.0:\n                if a >= 0:\n                    if a <= 180:\n                        return f\"MOVE:{a}\"\n                    else:\n                        return \"CLAMP_ERR\"\n                else:\n                    return \"CLAMP_ERR\"\n            else:\n                return \"COOL\"\n        else:\n            return \"IDLE\"\n",
      "starter_code": "def servo_command(e, s, t, a):\n    if s:\n        return \"HALT\"\n    else:\n        if e:\n            if t < 85.0:\n                if a >= 0:\n                    if a <= 180:\n                        return f\"MOVE:{a}\"\n                    else:\n                        return \"CLAMP_ERR\"\n                else:\n                    return \"CLAMP_ERR\"\n            else:\n                return \"COOL\"\n        else:\n            return \"IDLE\"\n",
      "examples": [
        {
          "call": "servo_command(True, False, 40.0, 90)",
          "out": "'MOVE:90'"
        },
        {
          "call": "servo_command(True, True, 40.0, 90)",
          "out": "'HALT'"
        },
        {
          "call": "servo_command(True, False, 40.0, 210)",
          "out": "'CLAMP_ERR'"
        }
      ],
      "qualityGoals": [
        {
          "id": "q_nesting",
          "label": "Max nesting <= 2",
          "metric": "max_nesting",
          "op": "<=",
          "limit": 2
        },
        {
          "id": "q_names",
          "label": "No 1-letter names",
          "metric": "short_names",
          "op": "==",
          "limit": 0
        },
        {
          "id": "q_funcs",
          "label": "At least 2 functions",
          "metric": "func_count",
          "op": ">=",
          "limit": 2
        },
        {
          "id": "q_docs",
          "label": "Docstrings on >= 2 functions",
          "metric": "docstrings",
          "op": ">=",
          "limit": 2
        }
      ],
      "tests": [
        {
          "name": "Valid move command",
          "expr": "servo_command(True, False, 40.0, 90)"
        },
        {
          "name": "E-stop overrides everything",
          "expr": "servo_command(True, True, 99.0, 90)"
        },
        {
          "name": "Angle above 180",
          "expr": "servo_command(True, False, 40.0, 210)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Valid move command",
            "expr": "servo_command(True, False, 40.0, 90)"
          },
          {
            "name": "E-stop overrides everything",
            "expr": "servo_command(True, True, 99.0, 90)"
          },
          {
            "name": "Angle above 180",
            "expr": "servo_command(True, False, 40.0, 210)"
          }
        ],
        "metric_count": 4
      }
    },
    {
      "id": "cp2-w01-code-sensor-report",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "CONFIG Battery Pack Summary",
      "skills": [
        "refactor",
        "config"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w01-code-extract-avg"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:dicts",
        "cp1:functions"
      ],
      "hints": [
        "Handle the empty `voltages` guard first before calling `min(voltages)`.",
        "Check `min_v < config[\"critical_v\"]` before checking `low_cells > 0`."
      ],
      "story": "A mobile robot's battery pack has multiple Li-ion cells. Summarize pack health cleanly without mutating the input list.",
      "mode": "function",
      "fn": "summarize_battery_pack",
      "prompt": "Write `summarize_battery_pack(voltages, config)` where `config` has `\"low_v\"` and `\"critical_v\"`.\n\nReturn a dict `{\"status\": ..., \"low_cells\": ..., \"min_v\": ...}`:\n- If `voltages` is empty -> `{\"status\": \"EMPTY\", \"low_cells\": 0, \"min_v\": None}`.\n- `low_cells`: count of cells `< config[\"low_v\"]`.\n- `min_v`: minimum cell voltage.\n- `status`: `\"CRITICAL\"` if `min_v < config[\"critical_v\"]`, else `\"LOW\"` if `low_cells > 0`, else `\"NOMINAL\"`.\n- Do not mutate `voltages`.",
      "task": "Write `summarize_battery_pack(voltages, config)` where `config` has `\"low_v\"` and `\"critical_v\"`.\n\nReturn a dict `{\"status\": ..., \"low_cells\": ..., \"min_v\": ...}`:\n- If `voltages` is empty -> `{\"status\": \"EMPTY\", \"low_cells\": 0, \"min_v\": None}`.\n- `low_cells`: count of cells `< config[\"low_v\"]`.\n- `min_v`: minimum cell voltage.\n- `status`: `\"CRITICAL\"` if `min_v < config[\"critical_v\"]`, else `\"LOW\"` if `low_cells > 0`, else `\"NOMINAL\"`.\n- Do not mutate `voltages`.",
      "starter": "def count_low_cells(voltages, low_v):\n    pass\n\ndef summarize_battery_pack(voltages, config):\n    pass\n",
      "starter_code": "def count_low_cells(voltages, low_v):\n    pass\n\ndef summarize_battery_pack(voltages, config):\n    pass\n",
      "examples": [
        {
          "call": "summarize_battery_pack([3.9, 3.5, 3.8], {'low_v': 3.6, 'critical_v': 3.2})",
          "out": "{'status': 'LOW', 'low_cells': 1, 'min_v': 3.5}"
        }
      ],
      "tests": [
        {
          "name": "One low cell",
          "expr": "summarize_battery_pack([3.9, 3.5, 3.8], {'low_v': 3.6, 'critical_v': 3.2})"
        },
        {
          "name": "Critical cell triggers CRITICAL",
          "expr": "summarize_battery_pack([3.9, 3.1, 3.5], {'low_v': 3.6, 'critical_v': 3.2})"
        },
        {
          "name": "All nominal",
          "expr": "summarize_battery_pack([3.8, 3.7, 3.6], {'low_v': 3.6, 'critical_v': 3.2})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "One low cell",
            "expr": "summarize_battery_pack([3.9, 3.5, 3.8], {'low_v': 3.6, 'critical_v': 3.2})"
          },
          {
            "name": "Critical cell triggers CRITICAL",
            "expr": "summarize_battery_pack([3.9, 3.1, 3.5], {'low_v': 3.6, 'critical_v': 3.2})"
          },
          {
            "name": "All nominal",
            "expr": "summarize_battery_pack([3.8, 3.7, 3.6], {'low_v': 3.6, 'critical_v': 3.2})"
          }
        ]
      }
    },
    {
      "id": "cp2-w01-chk",
      "course_id": "cp2",
      "week": 1,
      "w": 1,
      "topic": "cp2_w01_refactor",
      "topicId": "cp2_w01_refactor",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 1 Checkpoint · Refactoring & CONFIG",
      "prompt": "Complete Week 1 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "refactor",
        "config"
      ],
      "prerequisites": [],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w01-chk-v0-q1",
              "course_id": "cp2",
              "week": 1,
              "w": 1,
              "topic": "cp2_w01_refactor",
              "topicId": "cp2_w01_refactor",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Refactoring Definition",
              "skills": [
                "refactor"
              ],
              "kind": "concept",
              "q": "What is the key rule when refactoring a working sensor script?",
              "prompt": "What is the key rule when refactoring a working sensor script?",
              "options": [
                "Improve readability and structure without changing external behavior",
                "Add extra features while deleting old helper functions",
                "Make every function run on a single line of code",
                "Replace all dictionaries with global variables"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w01-chk-v0-q2",
              "course_id": "cp2",
              "week": 1,
              "w": 1,
              "topic": "cp2_w01_refactor",
              "topicId": "cp2_w01_refactor",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Early Return Guard Trace",
              "skills": [
                "refactor"
              ],
              "kind": "predict",
              "q": "What does this refactored actuator guard print?",
              "prompt": "What does this refactored actuator guard print?",
              "code": "def check_bus(volts):\n    if volts <= 0:\n        return \"OFF\"\n    if volts > 24:\n        return \"OVER\"\n    return \"OK\"\nprint(check_bus(24), check_bus(0))\n",
              "starter_code": "",
              "options": [
                "OK OFF",
                "OVER OFF",
                "OK OK",
                "OVER OK"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w01-chk-v0-c1",
              "course_id": "cp2",
              "week": 1,
              "w": 1,
              "topic": "cp2_w01_refactor",
              "topicId": "cp2_w01_refactor",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "CONFIG Band Check",
              "skills": [
                "config"
              ],
              "mode": "function",
              "fn": "is_within_band",
              "prompt": "Write `is_within_band(value, config)` returning `True` when `config[\"lo\"] <= value <= config[\"hi\"]`, else `False`.",
              "task": "Write `is_within_band(value, config)` returning `True` when `config[\"lo\"] <= value <= config[\"hi\"]`, else `False`.",
              "starter": "def is_within_band(value, config):\n    pass\n",
              "starter_code": "def is_within_band(value, config):\n    pass\n",
              "tests": [
                {
                  "name": "Inside band",
                  "expr": "is_within_band(5.0, {'lo': 4.5, 'hi': 5.5})"
                },
                {
                  "name": "At upper edge",
                  "expr": "is_within_band(5.5, {'lo': 4.5, 'hi': 5.5})"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Inside band",
                    "expr": "is_within_band(5.0, {'lo': 4.5, 'hi': 5.5})"
                  },
                  {
                    "name": "At upper edge",
                    "expr": "is_within_band(5.5, {'lo': 4.5, 'hi': 5.5})"
                  }
                ]
              }
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "cp2-w01-chk-v1-q1",
              "course_id": "cp2",
              "week": 1,
              "w": 1,
              "topic": "cp2_w01_refactor",
              "topicId": "cp2_w01_refactor",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Why Use a CONFIG Block?",
              "skills": [
                "config"
              ],
              "kind": "concept",
              "q": "Why do CP2 engineering notebooks put thresholds like `WINDOW_SIZE` and `MAX_TEMP` in a top-level CONFIG cell?",
              "prompt": "Why do CP2 engineering notebooks put thresholds like `WINDOW_SIZE` and `MAX_TEMP` in a top-level CONFIG cell?",
              "options": [
                "To tune parameters in one place without hunting through logic for magic numbers",
                "Because Python raises a SyntaxError when numbers appear inside functions",
                "To force every variable to become a global string",
                "To avoid writing any functions at all"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w01-chk-v1-q2",
              "course_id": "cp2",
              "week": 1,
              "w": 1,
              "topic": "cp2_w01_refactor",
              "topicId": "cp2_w01_refactor",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Config Threshold Trace",
              "skills": [
                "config"
              ],
              "kind": "predict",
              "q": "What does this CONFIG-driven sensor filter print?",
              "prompt": "What does this CONFIG-driven sensor filter print?",
              "code": "CFG = {\"min_v\": 3.0, \"max_v\": 5.0}\nvals = [2.5, 3.0, 4.2, 5.5]\nkeep = [v for v in vals if CFG[\"min_v\"] <= v <= CFG[\"max_v\"]]\nprint(len(keep), keep[0])\n",
              "starter_code": "",
              "options": [
                "2 3.0",
                "1 4.2",
                "3 3.0",
                "2 4.2"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w01-chk-v1-c1",
              "course_id": "cp2",
              "week": 1,
              "w": 1,
              "topic": "cp2_w01_refactor",
              "topicId": "cp2_w01_refactor",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "CONFIG Limit Counter",
              "skills": [
                "config",
                "refactor"
              ],
              "mode": "function",
              "fn": "count_above_limit",
              "prompt": "Write `count_above_limit(readings, config)` returning how many numbers in `readings` are strictly greater than `config[\"limit\"]`.",
              "task": "Write `count_above_limit(readings, config)` returning how many numbers in `readings` are strictly greater than `config[\"limit\"]`.",
              "starter": "def count_above_limit(readings, config):\n    pass\n",
              "starter_code": "def count_above_limit(readings, config):\n    pass\n",
              "tests": [
                {
                  "name": "Mixed readings",
                  "expr": "count_above_limit([10, 25, 30, 20], {'limit': 20})"
                },
                {
                  "name": "None above",
                  "expr": "count_above_limit([5, 10], {'limit': 10})"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Mixed readings",
                    "expr": "count_above_limit([10, 25, 30, 20], {'limit': 20})"
                  },
                  {
                    "name": "None above",
                    "expr": "count_above_limit([5, 10], {'limit': 10})"
                  }
                ]
              }
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "cp2-w01-chk-v2-q1",
              "course_id": "cp2",
              "week": 1,
              "w": 1,
              "topic": "cp2_w01_refactor",
              "topicId": "cp2_w01_refactor",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Identifying the Right Move",
              "skills": [
                "refactor"
              ],
              "kind": "concept",
              "q": "A 60-line function reads telemetry, filters spikes, computes averages, and formats text. Which refactoring move addresses this smell first?",
              "prompt": "A 60-line function reads telemetry, filters spikes, computes averages, and formats text. Which refactoring move addresses this smell first?",
              "options": [
                "Extract separate focused helper functions for each responsibility",
                "Rename the file extension from .py to .txt",
                "Replace every list with a nested while loop",
                "Remove all comments and docstrings"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w01-chk-v2-q2",
              "course_id": "cp2",
              "week": 1,
              "w": 1,
              "topic": "cp2_w01_refactor",
              "topicId": "cp2_w01_refactor",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Spot the Magic-Number Bug",
              "skills": [
                "config"
              ],
              "mode": "function",
              "fn": "is_hot_motor",
              "story": "Click the line that ignores `config[\"trip_c\"]` in this motor check.",
              "prompt": "Click the line that ignores `config[\"trip_c\"]` in this motor check.",
              "symptom": "wrong output",
              "buggy": "def is_hot_motor(temp_c, config):\n    limit = config[\"trip_c\"]\n    if temp_c >= 90:\n        return True\n    return False\n",
              "code": "def is_hot_motor(temp_c, config):\n    limit = config[\"trip_c\"]\n    if temp_c >= 90:\n        return True\n    return False\n",
              "starter_code": "def is_hot_motor(temp_c, config):\n    limit = config[\"trip_c\"]\n    if temp_c >= 90:\n        return True\n    return False\n",
              "tests": [
                {
                  "name": "75C with 70C limit",
                  "expr": "is_hot_motor(75, {'trip_c': 70})"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "75C with 70C limit",
                    "expr": "is_hot_motor(75, {'trip_c': 70})"
                  }
                ]
              }
            },
            {
              "id": "cp2-w01-chk-v2-c1",
              "course_id": "cp2",
              "week": 1,
              "w": 1,
              "topic": "cp2_w01_refactor",
              "topicId": "cp2_w01_refactor",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "CONFIG Signal Clipper",
              "skills": [
                "config",
                "refactor"
              ],
              "mode": "function",
              "fn": "clip_reading",
              "prompt": "Write `clip_reading(val, config)` clamping `val` into `[config[\"min\"], config[\"max\"]]`.",
              "task": "Write `clip_reading(val, config)` clamping `val` into `[config[\"min\"], config[\"max\"]]`.",
              "starter": "def clip_reading(val, config):\n    pass\n",
              "starter_code": "def clip_reading(val, config):\n    pass\n",
              "tests": [
                {
                  "name": "Above max",
                  "expr": "clip_reading(12.5, {'min': 0.0, 'max': 10.0})"
                },
                {
                  "name": "Below min",
                  "expr": "clip_reading(-3.0, {'min': 0.0, 'max': 10.0})"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Above max",
                    "expr": "clip_reading(12.5, {'min': 0.0, 'max': 10.0})"
                  },
                  {
                    "name": "Below min",
                    "expr": "clip_reading(-3.0, {'min': 0.0, 'max': 10.0})"
                  }
                ]
              }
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
      "id": "cp2-w02-predict-mutdef",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "The Mutable Default Trap",
      "skills": [
        "adv_funcs"
      ],
      "part": "CORE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w01_refactor"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:lists"
      ],
      "hints": [
        "Python evaluates default argument expressions only ONCE, when `def` executes — not on each call.",
        "Both `first` and `second` point to the exact same default list object."
      ],
      "kind": "predict",
      "q": "A student wrote `history=[]` as a default argument for a fault logger. What does this print?",
      "prompt": "A student wrote `history=[]` as a default argument for a fault logger. What does this print?",
      "code": "def log_fault(code, history=[]):\n    history.append(code)\n    return history\n\nfirst = log_fault(\"E1\")\nsecond = log_fault(\"E2\")\nprint(len(first), second)\n",
      "starter_code": "",
      "options": [
        "2 ['E1', 'E2']",
        "1 ['E2']",
        "1 ['E1', 'E2']",
        "2 ['E2']"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w02-bug-mutdef-logger",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Fix the Leaking IMU Logger",
      "skills": [
        "adv_funcs"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2_w01_refactor"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:lists"
      ],
      "hints": [
        "Never put `log=[]` in a `def` header; use `log=None` instead.",
        "Inside the function, check `if log is None: log = []` before appending."
      ],
      "story": "Two separate robot test runs call `record_imu_sample` without passing a log list, and readings from Run 1 leak into Run 2.",
      "mode": "function",
      "fn": "record_imu_sample",
      "prompt": "Two separate robot test runs call `record_imu_sample` without passing a log list, and readings from Run 1 leak into Run 2.",
      "symptom": "wrong output",
      "buggy": "def record_imu_sample(accel_g, log=[]):\n    log.append(round(accel_g, 2))\n    return log\n",
      "code": "def record_imu_sample(accel_g, log=[]):\n    log.append(round(accel_g, 2))\n    return log\n",
      "starter_code": "def record_imu_sample(accel_g, log=[]):\n    log.append(round(accel_g, 2))\n    return log\n",
      "tests": [
        {
          "name": "Two independent default calls",
          "expr": "(record_imu_sample(1.023), record_imu_sample(0.987))"
        },
        {
          "name": "Appends to caller-supplied log",
          "expr": "record_imu_sample(2.5, [1.0])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Two independent default calls",
            "expr": "(record_imu_sample(1.023), record_imu_sample(0.987))"
          },
          {
            "name": "Appends to caller-supplied log",
            "expr": "record_imu_sample(2.5, [1.0])"
          }
        ]
      }
    },
    {
      "id": "cp2-w02-code-pwm-ctrl",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Keyword-Driven PWM Motor Controller",
      "skills": [
        "adv_funcs",
        "docstrings"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2_w01_refactor"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:conditionals"
      ],
      "hints": [
        "Guard `max_rpm <= 0` first so you never divide by zero.",
        "Clamp with `max(min_duty, min(max_duty, raw))` and finish with `round(..., 1)`."
      ],
      "story": "Build a reusable motor PWM helper with clear defaults, keyword arguments, and a clear docstring describing inputs, behavior, and return value.",
      "mode": "function",
      "fn": "compute_pwm",
      "prompt": "Write `compute_pwm(target_rpm, max_rpm=3000, min_duty=0.0, max_duty=100.0)` with a docstring.\n\n- Compute raw duty = `(target_rpm / max_rpm) * 100.0` (if `max_rpm <= 0`, return `float(min_duty)`).\n- Clamp the result into `[min_duty, max_duty]` and return it rounded to 1 decimal place.",
      "task": "Write `compute_pwm(target_rpm, max_rpm=3000, min_duty=0.0, max_duty=100.0)` with a docstring.\n\n- Compute raw duty = `(target_rpm / max_rpm) * 100.0` (if `max_rpm <= 0`, return `float(min_duty)`).\n- Clamp the result into `[min_duty, max_duty]` and return it rounded to 1 decimal place.",
      "starter": "def compute_pwm(target_rpm, max_rpm=3000, min_duty=0.0, max_duty=100.0):\n    \"\"\"Compute clamped PWM duty cycle percent for a target motor RPM.\"\"\"\n    pass\n",
      "starter_code": "def compute_pwm(target_rpm, max_rpm=3000, min_duty=0.0, max_duty=100.0):\n    \"\"\"Compute clamped PWM duty cycle percent for a target motor RPM.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "compute_pwm(1500)",
          "out": "50.0"
        },
        {
          "call": "compute_pwm(1500, max_rpm=2000, max_duty=70.0)",
          "out": "70.0"
        },
        {
          "call": "compute_pwm(-200, min_duty=10.0)",
          "out": "10.0"
        }
      ],
      "tests": [
        {
          "name": "Default arguments at half speed",
          "expr": "compute_pwm(1500)"
        },
        {
          "name": "Keyword max_rpm and max_duty",
          "expr": "compute_pwm(1500, max_rpm=2000, max_duty=70.0)"
        },
        {
          "name": "Clamps negative rpm to min_duty",
          "expr": "compute_pwm(-200, min_duty=10.0)"
        },
        {
          "name": "Docstring is present",
          "expr": "bool(compute_pwm.__doc__ and len(compute_pwm.__doc__.strip()) >= 10)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Default arguments at half speed",
            "expr": "compute_pwm(1500)"
          },
          {
            "name": "Keyword max_rpm and max_duty",
            "expr": "compute_pwm(1500, max_rpm=2000, max_duty=70.0)"
          },
          {
            "name": "Clamps negative rpm to min_duty",
            "expr": "compute_pwm(-200, min_duty=10.0)"
          },
          {
            "name": "Docstring is present",
            "expr": "bool(compute_pwm.__doc__ and len(compute_pwm.__doc__.strip()) >= 10)"
          }
        ]
      }
    },
    {
      "id": "cp2-w02-tests-clamp-pwm",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Test Suite for clamp_pwm",
      "skills": [
        "adv_funcs",
        "assert_test"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w02-code-pwm-ctrl"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:conditionals"
      ],
      "hints": [
        "Include checks below `lo` (e.g., `-10`), above `hi` (e.g., `120`), and right on `hi` (e.g., `100` or custom `hi=80`).",
        "Pass custom keyword arguments like `clamp_pwm(95, lo=10, hi=80)` to catch implementations that hardcode 0 or 100."
      ],
      "story": "Four buggy versions of `clamp_pwm` are sneaking into the motor driver library. Write `assert` tests that catch every single one.",
      "fn": "clamp_pwm",
      "signature": "clamp_pwm(duty, lo=0, hi=100)",
      "prompt": "Write at least 4 `assert` statements for `clamp_pwm(duty, lo=0, hi=100)`.\n\nContract:\n- Returns `lo` if `duty < lo`, `hi` if `duty > hi`, otherwise `duty`.\n- Must honor custom `lo` and `hi` keyword/positional arguments.\n- Boundary values `duty == lo` and `duty == hi` return `lo` and `hi` unchanged.",
      "task": "Write at least 4 `assert` statements for `clamp_pwm(duty, lo=0, hi=100)`.\n\nContract:\n- Returns `lo` if `duty < lo`, `hi` if `duty > hi`, otherwise `duty`.\n- Must honor custom `lo` and `hi` keyword/positional arguments.\n- Boundary values `duty == lo` and `duty == hi` return `lo` and `hi` unchanged.",
      "contract": [
        "Returns duty unchanged when lo <= duty <= hi.",
        "Returns lo when duty < lo, and hi when duty > hi.",
        "Works with custom lo and hi arguments (including exact boundary values)."
      ],
      "starter": "# Write assert tests for clamp_pwm(duty, lo=0, hi=100)\nassert clamp_pwm(50) == 50\n",
      "starter_code": "# Write assert tests for clamp_pwm(duty, lo=0, hi=100)\nassert clamp_pwm(50) == 50\n",
      "minAsserts": 4,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 4,
        "target_count": 5
      }
    },
    {
      "id": "cp2-w02-concept-docstring",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Clear Function Docstring Contract",
      "skills": [
        "docstrings",
        "adv_funcs"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2_w01_refactor"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Python ignores `#` comments at runtime; only a string literal as the first statement in a function body becomes `__doc__`."
      ],
      "kind": "concept",
      "q": "Which snippet attaches a valid docstring so `help(pid_step)` and `pid_step.__doc__` display the function's contract?",
      "prompt": "Which snippet attaches a valid docstring so `help(pid_step)` and `pid_step.__doc__` display the function's contract?",
      "code": "# Option A:\n# Compute one proportional-integral step.\ndef pid_step(error, kp=1.0):\n    return error * kp\n\n# Option B:\ndef pid_step(error, kp=1.0):\n    \"\"\"Return proportional control effort for error.\"\"\"\n    return error * kp\n",
      "starter_code": "",
      "options": [
        "Option B — a triple-quoted string as the first statement inside `def`",
        "Option A — a `#` comment placed directly above `def`",
        "Both Option A and Option B set `pid_step.__doc__`",
        "Neither — Python only stores docstrings on classes"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w02-predict-kwargs",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Positional & Keyword Call Trace",
      "skills": [
        "adv_funcs"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 10,
      "prerequisites": [
        "cp2_w01_refactor"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "In `drive_wheel(30, boost=1.5)`, `direction` keeps its default `\"FWD\"` because `boost` is passed by name.",
        "Keyword arguments can appear in any order as long as all required parameters are supplied."
      ],
      "kind": "predict",
      "q": "What does this wheel-drive helper print?",
      "prompt": "What does this wheel-drive helper print?",
      "code": "def drive_wheel(speed, direction=\"FWD\", boost=1.0):\n    return f\"{direction}:{int(speed * boost)}\"\n\na = drive_wheel(40)\nb = drive_wheel(30, boost=1.5)\nc = drive_wheel(direction=\"REV\", speed=20)\nprint(a, b, c)\n",
      "starter_code": "",
      "options": [
        "FWD:40 FWD:45 REV:20",
        "FWD:40 REV:45 REV:20",
        "FWD:40 1.5:30 REV:20",
        "TypeError"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w02-tests-moving-avg",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Test Suite for moving_avg",
      "skills": [
        "adv_funcs",
        "assert_test"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w02-tests-clamp-pwm"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:lists",
        "cp1:loops"
      ],
      "hints": [
        "Use numbers whose average is not a whole number (like `[1, 2, 4]` or `window=2` on `[1, 2, 3]`) to catch `//` integer division.",
        "Check the full returned length (to catch a dropped final window), test a custom `window=2`, and test `samples` shorter than `window` (or `[]`)."
      ],
      "story": "Write an `assert` suite for a sensor smoothing helper `moving_avg(samples, window=3)` that catches 4 subtle mutants.",
      "fn": "moving_avg",
      "signature": "moving_avg(samples, window=3)",
      "prompt": "Write at least 4 `assert` statements for `moving_avg(samples, window=3)`.\n\nContract:\n- Returns a list of floating-point sliding window averages of length `len(samples) - window + 1`.\n- If `window <= 0` or `len(samples) < window`, returns `[]`.\n- Must respect custom `window` values and use float division `/` (not integer `//`).",
      "task": "Write at least 4 `assert` statements for `moving_avg(samples, window=3)`.\n\nContract:\n- Returns a list of floating-point sliding window averages of length `len(samples) - window + 1`.\n- If `window <= 0` or `len(samples) < window`, returns `[]`.\n- Must respect custom `window` values and use float division `/` (not integer `//`).",
      "contract": [
        "Computes sliding averages of consecutive `window` samples using float division.",
        "Returns `[]` when `samples` has fewer than `window` items or `window <= 0`.",
        "Respects non-default `window` argument (e.g., `window=2`)."
      ],
      "starter": "# Write assert tests for moving_avg(samples, window=3)\nassert moving_avg([1, 2, 3, 4], window=2) == [1.5, 2.5, 3.5]\n",
      "starter_code": "# Write assert tests for moving_avg(samples, window=3)\nassert moving_avg([1, 2, 3, 4], window=2) == [1.5, 2.5, 3.5]\n",
      "minAsserts": 4,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 4,
        "target_count": 5
      }
    },
    {
      "id": "cp2-w02-code-sensor-batch",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Safe Batch Accumulator with None Sentinel",
      "skills": [
        "adv_funcs",
        "docstrings"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w02-bug-mutdef-logger"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:lists"
      ],
      "hints": [
        "Start with `if batch is None: batch = []`.",
        "Loop over `new_samples` and append values satisfying `lo <= val <= hi`."
      ],
      "story": "Collect valid voltage readings across sensor packets without triggering the mutable default trap.",
      "mode": "function",
      "fn": "append_valid_samples",
      "prompt": "Write `append_valid_samples(new_samples, batch=None, lo=0.0, hi=5.0)` with a docstring.\n\n- If `batch is None`, start with a fresh empty list.\n- Append every reading `v` from `new_samples` where `lo <= v <= hi`.\n- Return `batch`.",
      "task": "Write `append_valid_samples(new_samples, batch=None, lo=0.0, hi=5.0)` with a docstring.\n\n- If `batch is None`, start with a fresh empty list.\n- Append every reading `v` from `new_samples` where `lo <= v <= hi`.\n- Return `batch`.",
      "starter": "def append_valid_samples(new_samples, batch=None, lo=0.0, hi=5.0):\n    \"\"\"Append readings inside [lo, hi] to batch and return it.\"\"\"\n    pass\n",
      "starter_code": "def append_valid_samples(new_samples, batch=None, lo=0.0, hi=5.0):\n    \"\"\"Append readings inside [lo, hi] to batch and return it.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "append_valid_samples([-1.0, 2.5, 6.0, 4.0])",
          "out": "[2.5, 4.0]"
        },
        {
          "call": "append_valid_samples([1.5, 3.5], batch=[0.5], hi=3.0)",
          "out": "[0.5, 1.5]"
        }
      ],
      "tests": [
        {
          "name": "Default batch filters range",
          "expr": "append_valid_samples([-1.0, 2.5, 6.0, 4.0])"
        },
        {
          "name": "Existing batch with keyword hi",
          "expr": "append_valid_samples([1.5, 3.5], batch=[0.5], hi=3.0)"
        },
        {
          "name": "Two default calls stay independent",
          "expr": "(append_valid_samples([1.0]), append_valid_samples([2.0]))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Default batch filters range",
            "expr": "append_valid_samples([-1.0, 2.5, 6.0, 4.0])"
          },
          {
            "name": "Existing batch with keyword hi",
            "expr": "append_valid_samples([1.5, 3.5], batch=[0.5], hi=3.0)"
          },
          {
            "name": "Two default calls stay independent",
            "expr": "(append_valid_samples([1.0]), append_valid_samples([2.0]))"
          }
        ]
      }
    },
    {
      "id": "cp2-w02-refactor-motor-helper",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "refactor",
      "activity_family": "refactor",
      "title": "Refactor Unsafe Motor Event Logger",
      "skills": [
        "adv_funcs",
        "docstrings",
        "refactor"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w02-bug-mutdef-logger",
        "cp2-w02-code-pwm-ctrl"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:lists"
      ],
      "hints": [
        "Replace `a=[]` with `log=None` and initialize `if log is None: log = []` inside the function.",
        "Extract a documented helper `is_out_of_range(value, lo, hi)` so the loop has nesting depth 2."
      ],
      "story": "An old motor logger hides a mutable default list `a=[]`, cryptic 1-letter parameters, deep nesting, and zero docstrings.",
      "mode": "function",
      "fn": "log_motor_events",
      "prompt": "Refactor `log_motor_events` by renaming its parameters to `(readings, lo=0.0, hi=100.0, log=None)`:\n- For each value in `readings`, if it is outside `[lo, hi]`, append `f\"FAULT:{val}\"` to `log`.\n- If `log` is omitted (`None`), create a fresh list so separate calls never leak events!\n- Keyword calls like `lo=10, hi=20, log=...` must work cleanly.\n\nMeet ALL Code Quality Goals: `mutable_defaults == 0`, `short_names == 0`, `max_nesting <= 2`, `func_count >= 2`, and `docstrings >= 2`.",
      "task": "Refactor `log_motor_events` by renaming its parameters to `(readings, lo=0.0, hi=100.0, log=None)`:\n- For each value in `readings`, if it is outside `[lo, hi]`, append `f\"FAULT:{val}\"` to `log`.\n- If `log` is omitted (`None`), create a fresh list so separate calls never leak events!\n- Keyword calls like `lo=10, hi=20, log=...` must work cleanly.\n\nMeet ALL Code Quality Goals: `mutable_defaults == 0`, `short_names == 0`, `max_nesting <= 2`, `func_count >= 2`, and `docstrings >= 2`.",
      "starter": "def log_motor_events(v, l=0.0, h=100.0, a=[]):\n    for p in v:\n        if p < l:\n            a.append(f\"FAULT:{p}\")\n        else:\n            if p > h:\n                a.append(f\"FAULT:{p}\")\n    return a\n",
      "starter_code": "def log_motor_events(v, l=0.0, h=100.0, a=[]):\n    for p in v:\n        if p < l:\n            a.append(f\"FAULT:{p}\")\n        else:\n            if p > h:\n                a.append(f\"FAULT:{p}\")\n    return a\n",
      "examples": [
        {
          "call": "log_motor_events([50, -5, 110])",
          "out": "['FAULT:-5', 'FAULT:110']"
        },
        {
          "call": "(log_motor_events([-1]), log_motor_events([200]))",
          "out": "(['FAULT:-1'], ['FAULT:200'])"
        }
      ],
      "qualityGoals": [
        {
          "id": "q_mutdef",
          "label": "Zero mutable default arguments",
          "metric": "mutable_defaults",
          "op": "==",
          "limit": 0
        },
        {
          "id": "q_names",
          "label": "No 1-letter names",
          "metric": "short_names",
          "op": "==",
          "limit": 0
        },
        {
          "id": "q_nesting",
          "label": "Max nesting <= 2",
          "metric": "max_nesting",
          "op": "<=",
          "limit": 2
        },
        {
          "id": "q_funcs",
          "label": "At least 2 functions",
          "metric": "func_count",
          "op": ">=",
          "limit": 2
        },
        {
          "id": "q_docs",
          "label": "Docstrings on >= 2 functions",
          "metric": "docstrings",
          "op": ">=",
          "limit": 2
        }
      ],
      "tests": [
        {
          "name": "Flags low and high values",
          "expr": "log_motor_events([50, -5, 110])"
        },
        {
          "name": "Separate default calls stay isolated",
          "expr": "(log_motor_events([-1]), log_motor_events([200]))"
        },
        {
          "name": "Custom bounds via keywords",
          "expr": "log_motor_events([5, 10, 25], lo=10, hi=20)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Flags low and high values",
            "expr": "log_motor_events([50, -5, 110])"
          },
          {
            "name": "Separate default calls stay isolated",
            "expr": "(log_motor_events([-1]), log_motor_events([200]))"
          },
          {
            "name": "Custom bounds via keywords",
            "expr": "log_motor_events([5, 10, 25], lo=10, hi=20)"
          }
        ],
        "metric_count": 5
      }
    },
    {
      "id": "cp2-w02-code-calibration-lib",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Documented Sensor Calibration Library",
      "skills": [
        "adv_funcs",
        "docstrings"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w02-code-pwm-ctrl"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:lists"
      ],
      "hints": [
        "Have `scale_reading` call `apply_offset(val, offset=offset)` first, then multiply by `gain`.",
        "Have `calibrate_series` return a new list comprehension so `readings` is never mutated."
      ],
      "story": "Build a small 3-function calibration library with clean defaults, keyword forwarding, and docstrings on every function.",
      "mode": "function",
      "fn": "calibrate_series",
      "prompt": "Implement three documented functions:\n1. `apply_offset(val, offset=0.0)` -> returns `val + offset`.\n2. `scale_reading(val, gain=1.0, offset=0.0)` -> returns `apply_offset(val, offset) * gain`.\n3. `calibrate_series(readings, gain=1.0, offset=0.0, decimals=2)` -> returns a new list with `round(scale_reading(v, gain=gain, offset=offset), decimals)` for each `v` in `readings`.",
      "task": "Implement three documented functions:\n1. `apply_offset(val, offset=0.0)` -> returns `val + offset`.\n2. `scale_reading(val, gain=1.0, offset=0.0)` -> returns `apply_offset(val, offset) * gain`.\n3. `calibrate_series(readings, gain=1.0, offset=0.0, decimals=2)` -> returns a new list with `round(scale_reading(v, gain=gain, offset=offset), decimals)` for each `v` in `readings`.",
      "starter": "def apply_offset(val, offset=0.0):\n    \"\"\"Add calibration offset to a single reading.\"\"\"\n    pass\n\ndef scale_reading(val, gain=1.0, offset=0.0):\n    \"\"\"Apply offset and gain to a single reading.\"\"\"\n    pass\n\ndef calibrate_series(readings, gain=1.0, offset=0.0, decimals=2):\n    \"\"\"Calibrate and round a list of readings.\"\"\"\n    pass\n",
      "starter_code": "def apply_offset(val, offset=0.0):\n    \"\"\"Add calibration offset to a single reading.\"\"\"\n    pass\n\ndef scale_reading(val, gain=1.0, offset=0.0):\n    \"\"\"Apply offset and gain to a single reading.\"\"\"\n    pass\n\ndef calibrate_series(readings, gain=1.0, offset=0.0, decimals=2):\n    \"\"\"Calibrate and round a list of readings.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "scale_reading(10.0, gain=1.2, offset=-0.5)",
          "out": "11.4"
        },
        {
          "call": "calibrate_series([1.0, 2.0], gain=1.5, offset=0.2, decimals=2)",
          "out": "[1.8, 3.3]"
        }
      ],
      "tests": [
        {
          "name": "apply_offset default & custom",
          "expr": "(apply_offset(5.0), apply_offset(5.0, offset=-0.5))"
        },
        {
          "name": "scale_reading with keywords",
          "expr": "round(scale_reading(10.0, gain=1.2, offset=-0.5), 4)"
        },
        {
          "name": "calibrate_series full pipeline",
          "expr": "calibrate_series([1.0, 2.0], gain=1.5, offset=0.2, decimals=2)"
        },
        {
          "name": "All three functions documented",
          "expr": "all(bool(fn.__doc__ and fn.__doc__.strip()) for fn in (apply_offset, scale_reading, calibrate_series))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "apply_offset default & custom",
            "expr": "(apply_offset(5.0), apply_offset(5.0, offset=-0.5))"
          },
          {
            "name": "scale_reading with keywords",
            "expr": "round(scale_reading(10.0, gain=1.2, offset=-0.5), 4)"
          },
          {
            "name": "calibrate_series full pipeline",
            "expr": "calibrate_series([1.0, 2.0], gain=1.5, offset=0.2, decimals=2)"
          },
          {
            "name": "All three functions documented",
            "expr": "all(bool(fn.__doc__ and fn.__doc__.strip()) for fn in (apply_offset, scale_reading, calibrate_series))"
          }
        ]
      }
    },
    {
      "id": "cp2-w02-chk",
      "course_id": "cp2",
      "week": 2,
      "w": 2,
      "topic": "cp2_w02_funcs",
      "topicId": "cp2_w02_funcs",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 2 Checkpoint · Advanced Functions & Docstrings",
      "prompt": "Complete Week 2 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "adv_funcs",
        "docstrings"
      ],
      "prerequisites": [
        "cp2_w01_refactor"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w02-chk-v0-q1",
              "course_id": "cp2",
              "week": 2,
              "w": 2,
              "topic": "cp2_w02_funcs",
              "topicId": "cp2_w02_funcs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Mutable Default Leakage",
              "skills": [
                "adv_funcs"
              ],
              "kind": "predict",
              "q": "What does this snippet print?",
              "prompt": "What does this snippet print?",
              "code": "def push(v, items=[]):\n    items.append(v)\n    return items\nprint(push(10))\nprint(push(20))\n",
              "starter_code": "",
              "options": [
                "[10]\n[10, 20]",
                "[10]\n[20]",
                "[10, 20]\n[10, 20]",
                "TypeError"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w02-chk-v0-q2",
              "course_id": "cp2",
              "week": 2,
              "w": 2,
              "topic": "cp2_w02_funcs",
              "topicId": "cp2_w02_funcs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Keyword Argument Ordering",
              "skills": [
                "adv_funcs"
              ],
              "kind": "concept",
              "q": "Given `def ramp(rpm, step=50, limit=2000):`, which call is INVALID in Python?",
              "prompt": "Given `def ramp(rpm, step=50, limit=2000):`, which call is INVALID in Python?",
              "options": [
                "ramp(step=100, 500)",
                "ramp(500, limit=1500)",
                "ramp(limit=1500, rpm=500)",
                "ramp(500, 100, 1500)"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w02-chk-v0-c1",
              "course_id": "cp2",
              "week": 2,
              "w": 2,
              "topic": "cp2_w02_funcs",
              "topicId": "cp2_w02_funcs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Safe Tag Appender",
              "skills": [
                "adv_funcs"
              ],
              "mode": "function",
              "fn": "add_tag",
              "prompt": "Write `add_tag(tag, tags=None)` using a safe `None` sentinel. Append `tag` to `tags` (or a new list if `None`) and return the list.",
              "task": "Write `add_tag(tag, tags=None)` using a safe `None` sentinel. Append `tag` to `tags` (or a new list if `None`) and return the list.",
              "starter": "def add_tag(tag, tags=None):\n    pass\n",
              "starter_code": "def add_tag(tag, tags=None):\n    pass\n",
              "tests": [
                {
                  "name": "Independent default calls",
                  "expr": "(add_tag('IMU'), add_tag('PWM'))"
                },
                {
                  "name": "Appends to given list",
                  "expr": "add_tag('GPS', ['IMU'])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Independent default calls",
                    "expr": "(add_tag('IMU'), add_tag('PWM'))"
                  },
                  {
                    "name": "Appends to given list",
                    "expr": "add_tag('GPS', ['IMU'])"
                  }
                ]
              }
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "cp2-w02-chk-v1-q1",
              "course_id": "cp2",
              "week": 2,
              "w": 2,
              "topic": "cp2_w02_funcs",
              "topicId": "cp2_w02_funcs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Keyword Override Trace",
              "skills": [
                "adv_funcs"
              ],
              "kind": "predict",
              "q": "What does this snippet print?",
              "prompt": "What does this snippet print?",
              "code": "def scale(val, gain=2, offset=1):\n    return val * gain + offset\nprint(scale(5), scale(5, offset=0))\n",
              "starter_code": "",
              "options": [
                "11 10",
                "11 1",
                "10 10",
                "11 5"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w02-chk-v1-q2",
              "course_id": "cp2",
              "week": 2,
              "w": 2,
              "topic": "cp2_w02_funcs",
              "topicId": "cp2_w02_funcs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Clear Docstring Details",
              "skills": [
                "docstrings"
              ],
              "kind": "concept",
              "q": "Which details belong in a thorough function docstring (such as the optional Google-style template) for a sensor helper?",
              "prompt": "Which details belong in a thorough function docstring (such as the optional Google-style template) for a sensor helper?",
              "options": [
                "One-line summary, Args (parameters & types), and Returns (output & type)",
                "Only the author's email and line count",
                "A copy of the entire Python implementation inside quotes",
                "Global variable declarations"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w02-chk-v1-c1",
              "course_id": "cp2",
              "week": 2,
              "w": 2,
              "topic": "cp2_w02_funcs",
              "topicId": "cp2_w02_funcs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Capped Speed Scaler",
              "skills": [
                "adv_funcs",
                "docstrings"
              ],
              "mode": "function",
              "fn": "scale_speed",
              "prompt": "Write `scale_speed(rpm, factor=1.0, limit=2500)` returning `min(limit, rpm * factor)` with a docstring.",
              "task": "Write `scale_speed(rpm, factor=1.0, limit=2500)` returning `min(limit, rpm * factor)` with a docstring.",
              "starter": "def scale_speed(rpm, factor=1.0, limit=2500):\n    pass\n",
              "starter_code": "def scale_speed(rpm, factor=1.0, limit=2500):\n    pass\n",
              "tests": [
                {
                  "name": "Default args",
                  "expr": "scale_speed(1200)"
                },
                {
                  "name": "Capped at limit",
                  "expr": "scale_speed(2000, factor=1.5, limit=2500)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Default args",
                    "expr": "scale_speed(1200)"
                  },
                  {
                    "name": "Capped at limit",
                    "expr": "scale_speed(2000, factor=1.5, limit=2500)"
                  }
                ]
              }
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "cp2-w02-chk-v2-q1",
              "course_id": "cp2",
              "week": 2,
              "w": 2,
              "topic": "cp2_w02_funcs",
              "topicId": "cp2_w02_funcs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Spot the Mutable Default Line",
              "skills": [
                "adv_funcs"
              ],
              "mode": "function",
              "fn": "buffer_pulse",
              "story": "Click the faulty line that causes readings to leak between separate sensor sessions.",
              "prompt": "Click the faulty line that causes readings to leak between separate sensor sessions.",
              "symptom": "wrong output",
              "buggy": "def buffer_pulse(count, buf=[]):\n    if count >= 0:\n        buf.append(count)\n    return buf\n",
              "code": "def buffer_pulse(count, buf=[]):\n    if count >= 0:\n        buf.append(count)\n    return buf\n",
              "starter_code": "def buffer_pulse(count, buf=[]):\n    if count >= 0:\n        buf.append(count)\n    return buf\n",
              "tests": [
                {
                  "name": "Isolated default calls",
                  "expr": "(buffer_pulse(5), buffer_pulse(9))"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Isolated default calls",
                    "expr": "(buffer_pulse(5), buffer_pulse(9))"
                  }
                ]
              }
            },
            {
              "id": "cp2-w02-chk-v2-q2",
              "course_id": "cp2",
              "week": 2,
              "w": 2,
              "topic": "cp2_w02_funcs",
              "topicId": "cp2_w02_funcs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "None Sentinel Trace",
              "skills": [
                "adv_funcs"
              ],
              "kind": "predict",
              "q": "What does this safe sentinel function print?",
              "prompt": "What does this safe sentinel function print?",
              "code": "def add_err(msg, out=None):\n    if out is None:\n        out = []\n    out.append(msg)\n    return out\nprint(add_err('A'), add_err('B'))\n",
              "starter_code": "",
              "options": [
                "['A'] ['B']",
                "['A'] ['A', 'B']",
                "['A', 'B'] ['A', 'B']",
                "None None"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w02-chk-v2-c1",
              "course_id": "cp2",
              "week": 2,
              "w": 2,
              "topic": "cp2_w02_funcs",
              "topicId": "cp2_w02_funcs",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Unit-Tagged Temp Logger",
              "skills": [
                "adv_funcs"
              ],
              "mode": "function",
              "fn": "record_temp",
              "prompt": "Write `record_temp(value, history=None, unit=\"C\")` using a `None` sentinel, appending `f\"{value}{unit}\"` to `history`, and returning `history`.",
              "task": "Write `record_temp(value, history=None, unit=\"C\")` using a `None` sentinel, appending `f\"{value}{unit}\"` to `history`, and returning `history`.",
              "starter": "def record_temp(value, history=None, unit=\"C\"):\n    pass\n",
              "starter_code": "def record_temp(value, history=None, unit=\"C\"):\n    pass\n",
              "tests": [
                {
                  "name": "Isolated default calls",
                  "expr": "(record_temp(25), record_temp(30, unit='K'))"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Isolated default calls",
                    "expr": "(record_temp(25), record_temp(30, unit='K'))"
                  }
                ]
              }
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
      "id": "cp2-w03-dec-recipe",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "The 6-Step Decomposition Recipe",
      "skills": [
        "decomposition",
        "contracts"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2_w02_funcs"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "Follow READ -> DECOMPOSE -> NAME -> CONTRACT -> DRAW -> CODE.",
        "Remember the CP2 rule: design contracts and dependency graphs before writing any code, and code leaf functions first."
      ],
      "story": "Before writing a single line of Python for a robot thermal analyzer, apply the CP2 design-before-code recipe.",
      "kind": "decompose",
      "prompt": "Order the 6 steps of the CP2 Decomposition Recipe from first to last (exclude decoy steps).",
      "pool": [
        "DRAW: Sketch the dependency graph from leaf helpers up to a zero-logic main() orchestrator",
        "CONTRACT: Define exact input parameters, return types, and edge-case behavior for each function",
        "NAME: Give every stage a clear verb-noun function name such as parse_row or filter_spikes",
        "MONOLITH: Write all parsing, math, and printing inside main() first and split later if time permits",
        "DECOMPOSE: Split the task into 6 to 8 single-responsibility stages (read, clean, process, output)",
        "CODE: Implement and test leaf functions first, then wire them together inside main()",
        "READ: Identify the raw sensor inputs, physical constraints, and required report outputs",
        "GLOBALIZE: Store intermediate sensor lists in global variables so functions need no parameters"
      ],
      "expectedCount": 6,
      "starter_code": "",
      "grader": {
        "rpc": "grade_decomposition",
        "mode": "decompose",
        "harness": false,
        "expected_count": 6
      }
    },
    {
      "id": "cp2-w03-dec-sensor-validator",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Wire the Sensor Log Validator Pipeline",
      "skills": [
        "decomposition",
        "contracts"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w03-dec-recipe"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:strings",
        "cp1:lists"
      ],
      "hints": [
        "Follow read -> parse -> validate -> filter -> process -> output.",
        "You must define/apply row parsing and single-row validation before filtering valid rows and computing channel stats."
      ],
      "story": "A factory test rig logs raw sensor lines like `'S1,42.5'`. Design the 6-stage pipeline from raw input to final status report.",
      "kind": "decompose",
      "prompt": "Order the 6 pipeline stages in exact data-flow order from read to output (exclude decoy steps).",
      "pool": [
        "compute_channel_stats(raw_lines): average raw text lines before parsing or filtering errors",
        "mutate_global_log(): overwrite the original log file in place while reading lines",
        "load_raw_lines(path): read text lines from the sensor log file",
        "parse_sensor_row(line): split one line into (sensor_id, float_value) or None if malformed",
        "filter_valid_rows(rows, lo, hi): collect only parsed rows that pass is_valid_reading",
        "is_valid_reading(row, lo, hi): verify the numeric reading falls within physical bounds",
        "compute_channel_stats(valid_rows): calculate min, max, and average for each sensor channel",
        "format_status_report(stats): build the final summary text for the technician"
      ],
      "expectedCount": 6,
      "starter_code": "",
      "grader": {
        "rpc": "grade_decomposition",
        "mode": "decompose",
        "harness": false,
        "expected_count": 6
      }
    },
    {
      "id": "cp2-w03-code-leaf-stages",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Leaf-First Temperature Pipeline",
      "skills": [
        "decomposition",
        "contracts"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w03-dec-sensor-validator"
      ],
      "review_prerequisites": [
        "cp1:strings",
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "In `parse_reading`, wrap `float(line.strip())` in `try / except (ValueError, AttributeError): return None`.",
        "In `filter_valid`, check `val is not None and lo <= val <= hi` before keeping a value.",
        "Keep `run_temp_pipeline` clean: call `parse_reading`, pass the result to `filter_valid`, and return `summarize_readings(clean)`."
      ],
      "story": "Build three pure leaf/stage helpers and wire them through a thin orchestration function `run_temp_pipeline`.",
      "mode": "function",
      "fn": "run_temp_pipeline",
      "prompt": "Implement four pure functions:\n1. `parse_reading(line)` — strips `line` and converts to `float`, returning `None` if conversion fails (`ValueError`).\n2. `filter_valid(values, lo=0.0, hi=100.0)` — returns a new list keeping non-`None` floats with `lo <= v <= hi`.\n3. `summarize_readings(values)` — returns `{\"count\": len, \"avg\": round(mean, 2), \"max\": max_val}` (or `{\"count\": 0, \"avg\": 0.0, \"max\": None}` when empty).\n4. `run_temp_pipeline(raw_lines, lo=0.0, hi=100.0)` — wires the 3 stages together and returns the summary dict.",
      "task": "Implement four pure functions:\n1. `parse_reading(line)` — strips `line` and converts to `float`, returning `None` if conversion fails (`ValueError`).\n2. `filter_valid(values, lo=0.0, hi=100.0)` — returns a new list keeping non-`None` floats with `lo <= v <= hi`.\n3. `summarize_readings(values)` — returns `{\"count\": len, \"avg\": round(mean, 2), \"max\": max_val}` (or `{\"count\": 0, \"avg\": 0.0, \"max\": None}` when empty).\n4. `run_temp_pipeline(raw_lines, lo=0.0, hi=100.0)` — wires the 3 stages together and returns the summary dict.",
      "starter": "def parse_reading(line):\n    pass\n\ndef filter_valid(values, lo=0.0, hi=100.0):\n    pass\n\ndef summarize_readings(values):\n    pass\n\ndef run_temp_pipeline(raw_lines, lo=0.0, hi=100.0):\n    pass\n",
      "starter_code": "def parse_reading(line):\n    pass\n\ndef filter_valid(values, lo=0.0, hi=100.0):\n    pass\n\ndef summarize_readings(values):\n    pass\n\ndef run_temp_pipeline(raw_lines, lo=0.0, hi=100.0):\n    pass\n",
      "examples": [
        {
          "call": "parse_reading(' 42.5 ')",
          "out": "42.5"
        },
        {
          "call": "parse_reading('ERR')",
          "out": "None"
        },
        {
          "call": "run_temp_pipeline([' 20.0 ', 'BAD', '150.0', '40.0'])",
          "out": "{'count': 2, 'avg': 30.0, 'max': 40.0}"
        }
      ],
      "tests": [
        {
          "name": "parse_reading leaf test",
          "expr": "(parse_reading(' 42.5 '), parse_reading('ERR'))"
        },
        {
          "name": "filter_valid leaf test",
          "expr": "filter_valid([None, -5.0, 20.0, 100.0, 105.0], 0.0, 100.0)"
        },
        {
          "name": "Full pipeline mixed log",
          "expr": "run_temp_pipeline([' 20.0 ', 'BAD', '150.0', '40.0'])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "parse_reading leaf test",
            "expr": "(parse_reading(' 42.5 '), parse_reading('ERR'))"
          },
          {
            "name": "filter_valid leaf test",
            "expr": "filter_valid([None, -5.0, 20.0, 100.0, 105.0], 0.0, 100.0)"
          },
          {
            "name": "Full pipeline mixed log",
            "expr": "run_temp_pipeline([' 20.0 ', 'BAD', '150.0', '40.0'])"
          }
        ]
      }
    },
    {
      "id": "cp2-w03-bug-global-state",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Eliminate Hidden Global State",
      "skills": [
        "decomposition",
        "contracts"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w03-code-leaf-stages"
      ],
      "review_prerequisites": [
        "cp1:functions",
        "cp1:lists"
      ],
      "hints": [
        "Remove the `global passed_count` state that persists between separate calls.",
        "Initialize a local `passed_count = 0` inside `count_good_parts` so every call is pure and repeatable."
      ],
      "story": "A conveyor inspection counter passes on the first batch, then reports wrong inflated counts on the second batch because it mutates a global counter.",
      "mode": "function",
      "fn": "count_good_parts",
      "prompt": "A conveyor inspection counter passes on the first batch, then reports wrong inflated counts on the second batch because it mutates a global counter.",
      "symptom": "wrong output",
      "buggy": "passed_count = 0\n\ndef count_good_parts(weights, min_g=48.0, max_g=52.0):\n    global passed_count\n    for weight in weights:\n        if min_g <= weight <= max_g:\n            passed_count += 1\n    return passed_count\n",
      "code": "passed_count = 0\n\ndef count_good_parts(weights, min_g=48.0, max_g=52.0):\n    global passed_count\n    for weight in weights:\n        if min_g <= weight <= max_g:\n            passed_count += 1\n    return passed_count\n",
      "starter_code": "passed_count = 0\n\ndef count_good_parts(weights, min_g=48.0, max_g=52.0):\n    global passed_count\n    for weight in weights:\n        if min_g <= weight <= max_g:\n            passed_count += 1\n    return passed_count\n",
      "tests": [
        {
          "name": "Two independent batches",
          "expr": "(count_good_parts([49.0, 50.5, 60.0]), count_good_parts([51.0]))"
        },
        {
          "name": "Custom weight band",
          "expr": "count_good_parts([9.5, 10.0, 10.5], min_g=9.8, max_g=10.2)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Two independent batches",
            "expr": "(count_good_parts([49.0, 50.5, 60.0]), count_good_parts([51.0]))"
          },
          {
            "name": "Custom weight band",
            "expr": "count_good_parts([9.5, 10.0, 10.5], min_g=9.8, max_g=10.2)"
          }
        ]
      }
    },
    {
      "id": "cp2-w03-concept-contracts",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Audit a Pure Stage Contract",
      "skills": [
        "contracts",
        "decomposition"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w03-dec-recipe"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "A pure compute/clean stage should NOT call `print()`, should NOT mutate caller arguments in place, and should NOT rely on `global`."
      ],
      "kind": "concept",
      "q": "Which function follows the CP2 pure-stage I/O contract so it can be unit-tested with `assert` in any order?",
      "prompt": "Which function follows the CP2 pure-stage I/O contract so it can be unit-tested with `assert` in any order?",
      "code": "# A\ndef clean_volts(vals):\n    vals.sort()\n    print(vals[-1])\n\n# B\ndef clean_volts(vals, lo=0.0, hi=5.0):\n    return [v for v in vals if lo <= v <= hi]\n\n# C\ndef clean_volts():\n    global RAW_VOLTS\n    RAW_VOLTS = [v for v in RAW_VOLTS if v > 0]\n",
      "starter_code": "",
      "options": [
        "Option B — takes parameters, returns a new list, mutates nothing, prints nothing",
        "Option A — sorts the caller's list in place and prints the max",
        "Option C — updates global RAW_VOLTS directly with no parameters",
        "All three follow the pure-stage contract"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w03-dec-thermal-alert",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Design the Motor Thermal Alert Pipeline",
      "skills": [
        "decomposition",
        "contracts"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w03-dec-sensor-validator"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:conditionals",
        "cp1:functions"
      ],
      "hints": [
        "Convert raw millivolts to Celsius before applying Celsius physical range filters.",
        "Compute the peak temperature from cleaned data before classifying OK/WARN/TRIP and formatting the alert."
      ],
      "story": "An industrial drive reports raw thermistor millivolts. Break the thermal alert system into 6 clear stages.",
      "kind": "decompose",
      "prompt": "Arrange the 6 stages of the motor thermal alert pipeline in execution order (exclude decoy steps).",
      "pool": [
        "drop_sensor_spikes(temps_c, lo, hi): remove impossible sensor spikes outside physical bounds",
        "classify_thermal_level(peak_c, cfg): map peak temperature to OK, WARN, or TRIP",
        "convert_mv_to_celsius(mv_list): scale millivolts into temperature values in Celsius",
        "compute_peak_temp(clean_temps): find the maximum safe-validated temperature",
        "classify_thermal_level(raw_mv): decide TRIP before converting millivolts or removing spikes",
        "read_motor_samples(source): fetch raw thermistor millivolt readings",
        "build_alert_summary(peak_c, level): format the final operator alert message",
        "reset_global_temp(): clear a shared global temperature variable between every reading"
      ],
      "expectedCount": 6,
      "starter_code": "",
      "grader": {
        "rpc": "grade_decomposition",
        "mode": "decompose",
        "harness": false,
        "expected_count": 6
      }
    },
    {
      "id": "cp2-w03-code-pure-pipeline",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Pure 4-Stage Voltage Bus Pipeline",
      "skills": [
        "decomposition",
        "contracts"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w03-code-leaf-stages"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Each stage returns a brand-new list via list comprehension so caller data stays untouched.",
        "In `process_bus`, call the 3 helpers in order and round the final numbers to 2 decimal places."
      ],
      "story": "Build three pure transformation stages and wire them cleanly in `process_bus` without ever mutating the caller's list.",
      "mode": "function",
      "fn": "process_bus",
      "prompt": "Implement four pure functions:\n1. `drop_negatives(volts)` — returns a new list with all values `>= 0`.\n2. `apply_gain(volts, gain)` — returns a new list with each value multiplied by `gain`.\n3. `clip_volts(volts, cap)` — returns a new list with each value capped at `cap` (`min(v, cap)`).\n4. `process_bus(volts, gain=1.0, cap=12.0)` — chains `drop_negatives` -> `apply_gain` -> `clip_volts` and returns the final list (rounded to 2 decimals per element) without modifying `volts`.",
      "task": "Implement four pure functions:\n1. `drop_negatives(volts)` — returns a new list with all values `>= 0`.\n2. `apply_gain(volts, gain)` — returns a new list with each value multiplied by `gain`.\n3. `clip_volts(volts, cap)` — returns a new list with each value capped at `cap` (`min(v, cap)`).\n4. `process_bus(volts, gain=1.0, cap=12.0)` — chains `drop_negatives` -> `apply_gain` -> `clip_volts` and returns the final list (rounded to 2 decimals per element) without modifying `volts`.",
      "starter": "def drop_negatives(volts):\n    pass\n\ndef apply_gain(volts, gain):\n    pass\n\ndef clip_volts(volts, cap):\n    pass\n\ndef process_bus(volts, gain=1.0, cap=12.0):\n    pass\n",
      "starter_code": "def drop_negatives(volts):\n    pass\n\ndef apply_gain(volts, gain):\n    pass\n\ndef clip_volts(volts, cap):\n    pass\n\ndef process_bus(volts, gain=1.0, cap=12.0):\n    pass\n",
      "examples": [
        {
          "call": "process_bus([-1.0, 2.0, 9.0], gain=1.5, cap=12.0)",
          "out": "[3.0, 12.0]"
        }
      ],
      "tests": [
        {
          "name": "Full pipeline run",
          "expr": "process_bus([-1.0, 2.0, 9.0], gain=1.5, cap=12.0)"
        },
        {
          "name": "Leaf helpers individually",
          "expr": "(drop_negatives([-2, 0, 3]), apply_gain([2.0, 4.0], 0.5), clip_volts([5.0, 15.0], 12.0))"
        },
        {
          "name": "Caller input untouched",
          "expr": "(lambda raw: (process_bus(raw, gain=2.0, cap=10.0), raw))([-1.0, 4.0, 8.0])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Full pipeline run",
            "expr": "process_bus([-1.0, 2.0, 9.0], gain=1.5, cap=12.0)"
          },
          {
            "name": "Leaf helpers individually",
            "expr": "(drop_negatives([-2, 0, 3]), apply_gain([2.0, 4.0], 0.5), clip_volts([5.0, 15.0], 12.0))"
          },
          {
            "name": "Caller input untouched",
            "expr": "(lambda raw: (process_bus(raw, gain=2.0, cap=10.0), raw))([-1.0, 4.0, 8.0])"
          }
        ]
      }
    },
    {
      "id": "cp2-w03-predict-dep-order",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "concept",
      "activity_family": "quiz",
      "title": "Identify Leaf Functions & Coding Order",
      "skills": [
        "decomposition",
        "contracts"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w03-dec-recipe"
      ],
      "review_prerequisites": [
        "cp1:functions"
      ],
      "hints": [
        "A leaf function has NO outgoing arrows to other project helpers.",
        "Look at which functions appear only on the right side of `->` (never calling another helper)."
      ],
      "kind": "concept",
      "q": "In this LIDAR scan dependency graph, which functions are leaf nodes (depend on zero other project functions) and should be coded and tested FIRST?",
      "prompt": "In this LIDAR scan dependency graph, which functions are leaf nodes (depend on zero other project functions) and should be coded and tested FIRST?",
      "code": "# Dependency graph:\n# main() -> load_scan(), clean_scan(), find_obstacles(), format_map()\n# clean_scan() -> is_valid_beam()\n# find_obstacles() -> polar_to_xy()\n",
      "starter_code": "",
      "options": [
        "load_scan, is_valid_beam, polar_to_xy, format_map",
        "main, clean_scan, find_obstacles",
        "Only main() because it starts the program",
        "clean_scan and find_obstacles only"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w03-dec-rover-mission",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Architect the Rover Mission Analyzer",
      "skills": [
        "decomposition",
        "contracts"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w03-dec-thermal-alert"
      ],
      "review_prerequisites": [
        "cp1:files",
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Group the 7 stages mentally into Read/Parse (1-2), Clean/Validate (3), Compute metrics (4-6), and Export (7).",
        "You need leg distances before energy per meter, and energy per meter before detecting efficiency drops."
      ],
      "story": "An autonomous rover returns with a waypoint & battery log. Design a full 7-stage modular analysis pipeline.",
      "kind": "decompose",
      "prompt": "Order the 7 pipeline stages from raw log ingestion to final mission brief (exclude decoy steps).",
      "pool": [
        "export_mission_brief(leg_metrics, alerts): write the concise summary report for the flight log",
        "detect_efficiency_drops(leg_metrics, threshold): flag legs exceeding the energy-per-meter limit",
        "validate_battery_bounds(rows, cfg): filter out corrupted rows with impossible battery percentages",
        "merge_all_into_main(): inline all seven loops inside main() to reduce function count",
        "calculate_energy_per_meter(valid_rows, leg_dists): compute watt-hours spent per meter on each leg",
        "compute_leg_distances(valid_rows): calculate distance traveled between consecutive waypoints",
        "read_mission_log(path): load raw CSV lines from the rover's SD card",
        "detect_efficiency_drops(raw_lines): scan raw strings for drops before computing distances",
        "parse_waypoint_rows(lines): convert each row into timestamp, position, and battery fields"
      ],
      "expectedCount": 7,
      "starter_code": "",
      "grader": {
        "rpc": "grade_decomposition",
        "mode": "decompose",
        "harness": false,
        "expected_count": 7
      }
    },
    {
      "id": "cp2-w03-refactor-monolith",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "refactor",
      "activity_family": "refactor",
      "title": "Decompose a Monolithic Telemetry Script",
      "skills": [
        "decomposition",
        "contracts",
        "refactor"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w03-bug-global-state",
        "cp2-w03-code-pure-pipeline"
      ],
      "review_prerequisites": [
        "cp1:loops",
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Delete `TOTAL_SEEN` and `global TOTAL_SEEN` completely.",
        "Split into 4 documented functions: `parse_sample(raw)`, `filter_bounds(values, lo, hi)`, `build_summary(values)`, and `analyze_telemetry(rows, lo=0.0, hi=100.0)`."
      ],
      "story": "A legacy telemetry script packs parsing, filtering, math, and global state into a single messy function `analyze_telemetry(rows)`.",
      "mode": "function",
      "fn": "analyze_telemetry",
      "prompt": "Decompose `analyze_telemetry(rows, lo=0.0, hi=100.0)` into **at least 4 pure, documented functions** (e.g., `parse_row`, `filter_clean`, `compute_summary`, and `analyze_telemetry`).\n\nExact behavior to preserve:\n- Each item in `rows` is a string like `\"45.0\"` (or malformed like `\"ERR\"`).\n- Ignore malformed strings and values outside `[lo, hi]`.\n- Return `{\"valid\": count, \"avg\": round(mean, 2), \"peak\": max_val}` (or `{\"valid\": 0, \"avg\": 0.0, \"peak\": None}` if no valid rows).\n- Eliminate all `global` writes and keep behavior identical across repeated calls!\n\nMeet ALL Code Quality Goals: `func_count >= 4`, `global_writes == 0`, `max_nesting <= 2`, `short_names == 0`, `docstrings >= 4`.",
      "task": "Decompose `analyze_telemetry(rows, lo=0.0, hi=100.0)` into **at least 4 pure, documented functions** (e.g., `parse_row`, `filter_clean`, `compute_summary`, and `analyze_telemetry`).\n\nExact behavior to preserve:\n- Each item in `rows` is a string like `\"45.0\"` (or malformed like `\"ERR\"`).\n- Ignore malformed strings and values outside `[lo, hi]`.\n- Return `{\"valid\": count, \"avg\": round(mean, 2), \"peak\": max_val}` (or `{\"valid\": 0, \"avg\": 0.0, \"peak\": None}` if no valid rows).\n- Eliminate all `global` writes and keep behavior identical across repeated calls!\n\nMeet ALL Code Quality Goals: `func_count >= 4`, `global_writes == 0`, `max_nesting <= 2`, `short_names == 0`, `docstrings >= 4`.",
      "starter": "TOTAL_SEEN = 0\n\ndef analyze_telemetry(d, lo=0.0, hi=100.0):\n    global TOTAL_SEEN\n    r = []\n    for s in d:\n        try:\n            v = float(str(s).strip())\n            if v >= lo:\n                if v <= hi:\n                    r.append(v)\n                    TOTAL_SEEN += 1\n        except ValueError:\n            pass\n    if len(r) == 0:\n        return {\"valid\": 0, \"avg\": 0.0, \"peak\": None}\n    return {\"valid\": len(r), \"avg\": round(sum(r) / len(r), 2), \"peak\": max(r)}\n",
      "starter_code": "TOTAL_SEEN = 0\n\ndef analyze_telemetry(d, lo=0.0, hi=100.0):\n    global TOTAL_SEEN\n    r = []\n    for s in d:\n        try:\n            v = float(str(s).strip())\n            if v >= lo:\n                if v <= hi:\n                    r.append(v)\n                    TOTAL_SEEN += 1\n        except ValueError:\n            pass\n    if len(r) == 0:\n        return {\"valid\": 0, \"avg\": 0.0, \"peak\": None}\n    return {\"valid\": len(r), \"avg\": round(sum(r) / len(r), 2), \"peak\": max(r)}\n",
      "examples": [
        {
          "call": "analyze_telemetry([' 20.0 ', 'BAD', '120.0', '40.0'])",
          "out": "{'valid': 2, 'avg': 30.0, 'peak': 40.0}"
        },
        {
          "call": "analyze_telemetry(['ERR'])",
          "out": "{'valid': 0, 'avg': 0.0, 'peak': None}"
        }
      ],
      "qualityGoals": [
        {
          "id": "q_funcs",
          "label": "At least 4 pure functions",
          "metric": "func_count",
          "op": ">=",
          "limit": 4
        },
        {
          "id": "q_global",
          "label": "Zero global writes",
          "metric": "global_writes",
          "op": "==",
          "limit": 0
        },
        {
          "id": "q_nesting",
          "label": "Max nesting <= 2",
          "metric": "max_nesting",
          "op": "<=",
          "limit": 2
        },
        {
          "id": "q_names",
          "label": "No 1-letter names",
          "metric": "short_names",
          "op": "==",
          "limit": 0
        },
        {
          "id": "q_docs",
          "label": "Docstrings on >= 4 functions",
          "metric": "docstrings",
          "op": ">=",
          "limit": 4
        }
      ],
      "tests": [
        {
          "name": "Mixed valid and bad rows",
          "expr": "analyze_telemetry([' 20.0 ', 'BAD', '120.0', '40.0'])"
        },
        {
          "name": "All bad rows",
          "expr": "analyze_telemetry(['ERR', 'N/A'])"
        },
        {
          "name": "Custom bounds",
          "expr": "analyze_telemetry(['5', '10', '20'], lo=8.0, hi=15.0)"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Mixed valid and bad rows",
            "expr": "analyze_telemetry([' 20.0 ', 'BAD', '120.0', '40.0'])"
          },
          {
            "name": "All bad rows",
            "expr": "analyze_telemetry(['ERR', 'N/A'])"
          },
          {
            "name": "Custom bounds",
            "expr": "analyze_telemetry(['5', '10', '20'], lo=8.0, hi=15.0)"
          }
        ],
        "metric_count": 5
      }
    },
    {
      "id": "cp2-w03-code-zero-logic-main",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Thin Orchestrator Encoder Speed Pipeline",
      "skills": [
        "decomposition",
        "contracts"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w03-code-pure-pipeline"
      ],
      "review_prerequisites": [
        "cp1:lists",
        "cp1:dicts",
        "cp1:functions"
      ],
      "hints": [
        "Test each of the 4 leaf functions in order: `parse_pulses`, `filter_valid_pulses`, `pulses_to_rpm`, `find_peak_rpm`.",
        "Keep `run_encoder_pipeline` focused on wiring: 4 stage calls and one dict return."
      ],
      "story": "An optical wheel encoder reports pulses per second. Build 4 pure leaf/transform functions and wire them through a thin orchestration function.",
      "mode": "function",
      "fn": "run_encoder_pipeline",
      "prompt": "Implement 5 pure functions:\n1. `parse_pulses(raw_items)` — returns list of ints parsed from valid integer strings (skipping non-integer strings).\n2. `filter_valid_pulses(pulses, max_pps=10000)` — returns new list keeping `0 <= p <= max_pps`.\n3. `pulses_to_rpm(pulses, ppr=20)` — converts each pulse/sec count to RPM: `round((p / ppr) * 60.0, 1)`.\n4. `find_peak_rpm(rpms)` — returns `max(rpms)` or `0.0` if empty.\n5. `run_encoder_pipeline(raw_items, ppr=20, max_pps=10000)` — wires stages 1–4 and returns `{\"samples\": len(rpms), \"peak_rpm\": peak, \"rpms\": rpms}`.",
      "task": "Implement 5 pure functions:\n1. `parse_pulses(raw_items)` — returns list of ints parsed from valid integer strings (skipping non-integer strings).\n2. `filter_valid_pulses(pulses, max_pps=10000)` — returns new list keeping `0 <= p <= max_pps`.\n3. `pulses_to_rpm(pulses, ppr=20)` — converts each pulse/sec count to RPM: `round((p / ppr) * 60.0, 1)`.\n4. `find_peak_rpm(rpms)` — returns `max(rpms)` or `0.0` if empty.\n5. `run_encoder_pipeline(raw_items, ppr=20, max_pps=10000)` — wires stages 1–4 and returns `{\"samples\": len(rpms), \"peak_rpm\": peak, \"rpms\": rpms}`.",
      "starter": "def parse_pulses(raw_items):\n    pass\n\ndef filter_valid_pulses(pulses, max_pps=10000):\n    pass\n\ndef pulses_to_rpm(pulses, ppr=20):\n    pass\n\ndef find_peak_rpm(rpms):\n    pass\n\ndef run_encoder_pipeline(raw_items, ppr=20, max_pps=10000):\n    pass\n",
      "starter_code": "def parse_pulses(raw_items):\n    pass\n\ndef filter_valid_pulses(pulses, max_pps=10000):\n    pass\n\ndef pulses_to_rpm(pulses, ppr=20):\n    pass\n\ndef find_peak_rpm(rpms):\n    pass\n\ndef run_encoder_pipeline(raw_items, ppr=20, max_pps=10000):\n    pass\n",
      "examples": [
        {
          "call": "run_encoder_pipeline(['100', 'ERR', '-5', '200'], ppr=20)",
          "out": "{'samples': 2, 'peak_rpm': 600.0, 'rpms': [300.0, 600.0]}"
        }
      ],
      "tests": [
        {
          "name": "Full encoder pipeline",
          "expr": "run_encoder_pipeline(['100', 'ERR', '-5', '200'], ppr=20)"
        },
        {
          "name": "Leaf helpers individually",
          "expr": "(parse_pulses(['10', 'x']), filter_valid_pulses([-1, 50, 500], max_pps=200), pulses_to_rpm([10], ppr=10), find_peak_rpm([]))"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Full encoder pipeline",
            "expr": "run_encoder_pipeline(['100', 'ERR', '-5', '200'], ppr=20)"
          },
          {
            "name": "Leaf helpers individually",
            "expr": "(parse_pulses(['10', 'x']), filter_valid_pulses([-1, 50, 500], max_pps=200), pulses_to_rpm([10], ppr=10), find_peak_rpm([]))"
          }
        ]
      }
    },
    {
      "id": "cp2-w03-chk",
      "course_id": "cp2",
      "week": 3,
      "w": 3,
      "topic": "cp2_w03_modular",
      "topicId": "cp2_w03_modular",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 3 Checkpoint · Decomposition & Pure Pipelines",
      "prompt": "Complete Week 3 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "decomposition",
        "contracts"
      ],
      "prerequisites": [
        "cp2_w02_funcs"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w03-chk-v0-q1",
              "course_id": "cp2",
              "week": 3,
              "w": 3,
              "topic": "cp2_w03_modular",
              "topicId": "cp2_w03_modular",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Bottom-Up Coding Order",
              "skills": [
                "decomposition"
              ],
              "kind": "concept",
              "q": "After drawing a dependency graph for a 6-function sensor pipeline, which functions should you implement and test FIRST?",
              "prompt": "After drawing a dependency graph for a 6-function sensor pipeline, which functions should you implement and test FIRST?",
              "options": [
                "Leaf functions that do not call any other project functions",
                "main() first, leaving all helpers empty until the end",
                "Whichever function has the most lines of code",
                "Functions that mutate global variables"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w03-chk-v0-d1",
              "course_id": "cp2",
              "week": 3,
              "w": 3,
              "topic": "cp2_w03_modular",
              "topicId": "cp2_w03_modular",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "decompose",
              "activity_family": "decompose",
              "title": "IMU Filter Pipeline Order",
              "skills": [
                "decomposition"
              ],
              "kind": "decompose",
              "prompt": "Order the 5 stages of an IMU gyro pipeline from read to output (exclude the decoy).",
              "pool": [
                "compute_drift: calculate mean bias from valid readings",
                "read_imu_rows: load raw gyro text lines",
                "compute_drift: average unparsed text lines directly",
                "parse_gyro_values: convert text strings to floats",
                "format_calibration: produce calibration summary string",
                "drop_outliers: keep readings within physical rad/s limits"
              ],
              "expectedCount": 5,
              "starter_code": "",
              "grader": {
                "rpc": "grade_decomposition",
                "mode": "decompose",
                "harness": false,
                "expected_count": 5
              }
            },
            {
              "id": "cp2-w03-chk-v0-c1",
              "course_id": "cp2",
              "week": 3,
              "w": 3,
              "topic": "cp2_w03_modular",
              "topicId": "cp2_w03_modular",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Pure Clean & Scale Stage",
              "skills": [
                "contracts",
                "decomposition"
              ],
              "mode": "function",
              "fn": "clean_and_scale",
              "prompt": "Write `clean_and_scale(readings, scale=1.0)` returning a NEW list of positive readings (`> 0`) multiplied by `scale`, without mutating `readings`.",
              "task": "Write `clean_and_scale(readings, scale=1.0)` returning a NEW list of positive readings (`> 0`) multiplied by `scale`, without mutating `readings`.",
              "starter": "def clean_and_scale(readings, scale=1.0):\n    pass\n",
              "starter_code": "def clean_and_scale(readings, scale=1.0):\n    pass\n",
              "tests": [
                {
                  "name": "Filters and scales",
                  "expr": "clean_and_scale([-2, 0, 3, 5], scale=2.0)"
                },
                {
                  "name": "Input not mutated",
                  "expr": "(lambda arr: (clean_and_scale(arr, 10.0), arr))([-1, 2])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Filters and scales",
                    "expr": "clean_and_scale([-2, 0, 3, 5], scale=2.0)"
                  },
                  {
                    "name": "Input not mutated",
                    "expr": "(lambda arr: (clean_and_scale(arr, 10.0), arr))([-1, 2])"
                  }
                ]
              }
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "cp2-w03-chk-v1-q1",
              "course_id": "cp2",
              "week": 3,
              "w": 3,
              "topic": "cp2_w03_modular",
              "topicId": "cp2_w03_modular",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Thin Orchestration main()",
              "skills": [
                "decomposition",
                "contracts"
              ],
              "kind": "concept",
              "q": "What primarily belongs inside a well-designed thin orchestration `main()` function in CP2?",
              "prompt": "What primarily belongs inside a well-designed thin orchestration `main()` function in CP2?",
              "options": [
                "Only wiring calls to pipeline stage functions in order (passing outputs to the next stage)",
                "All nested loops, float conversions, and outlier filters inline",
                "Direct modification of five global counters",
                "Duplicated helper math so no extra functions are needed"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w03-chk-v1-d1",
              "course_id": "cp2",
              "week": 3,
              "w": 3,
              "topic": "cp2_w03_modular",
              "topicId": "cp2_w03_modular",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "decompose",
              "activity_family": "decompose",
              "title": "Battery Health Pipeline Order",
              "skills": [
                "decomposition"
              ],
              "kind": "decompose",
              "prompt": "Order the 5 stages of a battery health pipeline from input to report (exclude the decoy).",
              "pool": [
                "compute_pack_health: calculate min cell and pack status",
                "render_battery_report: format status text for dashboard",
                "load_cell_log: read raw cell voltage strings",
                "render_battery_report: print final status before reading cell voltages",
                "filter_valid_cells: discard negative or corrupted readings",
                "parse_voltages: convert valid numeric rows to floats"
              ],
              "expectedCount": 5,
              "starter_code": "",
              "grader": {
                "rpc": "grade_decomposition",
                "mode": "decompose",
                "harness": false,
                "expected_count": 5
              }
            },
            {
              "id": "cp2-w03-chk-v1-c1",
              "course_id": "cp2",
              "week": 3,
              "w": 3,
              "topic": "cp2_w03_modular",
              "topicId": "cp2_w03_modular",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Two-Stage Peak Counter",
              "skills": [
                "decomposition",
                "contracts"
              ],
              "mode": "function",
              "fn": "count_valid_peaks",
              "prompt": "Write `filter_band(vals, lo, hi)` (returns new list in `[lo, hi]`) and `count_valid_peaks(vals, lo, hi, peak)` (counts filtered values `>= peak`).",
              "task": "Write `filter_band(vals, lo, hi)` (returns new list in `[lo, hi]`) and `count_valid_peaks(vals, lo, hi, peak)` (counts filtered values `>= peak`).",
              "starter": "def filter_band(vals, lo, hi):\n    pass\n\ndef count_valid_peaks(vals, lo, hi, peak):\n    pass\n",
              "starter_code": "def filter_band(vals, lo, hi):\n    pass\n\ndef count_valid_peaks(vals, lo, hi, peak):\n    pass\n",
              "tests": [
                {
                  "name": "Normal batch",
                  "expr": "count_valid_peaks([-5, 20, 75, 90, 250], 0, 100, 70)"
                },
                {
                  "name": "filter_band helper directly",
                  "expr": "filter_band([-1, 10, 120], 0, 100)"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Normal batch",
                    "expr": "count_valid_peaks([-5, 20, 75, 90, 250], 0, 100, 70)"
                  },
                  {
                    "name": "filter_band helper directly",
                    "expr": "filter_band([-1, 10, 120], 0, 100)"
                  }
                ]
              }
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "cp2-w03-chk-v2-q1",
              "course_id": "cp2",
              "week": 3,
              "w": 3,
              "topic": "cp2_w03_modular",
              "topicId": "cp2_w03_modular",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Global State Side-Effect Trace",
              "skills": [
                "contracts"
              ],
              "kind": "predict",
              "q": "Why does this non-pure function give surprising output on the second call? What does it print?",
              "prompt": "Why does this non-pure function give surprising output on the second call? What does it print?",
              "code": "total = 0\ndef sum_batch(nums):\n    global total\n    for n in nums:\n        total += n\n    return total\nprint(sum_batch([2, 3]), sum_batch([4]))\n",
              "starter_code": "",
              "options": [
                "5 9",
                "5 4",
                "9 9",
                "UnboundLocalError"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w03-chk-v2-d1",
              "course_id": "cp2",
              "week": 3,
              "w": 3,
              "topic": "cp2_w03_modular",
              "topicId": "cp2_w03_modular",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "decompose",
              "activity_family": "decompose",
              "title": "Conveyor Defect Pipeline Order",
              "skills": [
                "decomposition"
              ],
              "kind": "decompose",
              "prompt": "Order the 5 stages of a conveyor vision pipeline from capture to summary (exclude the decoy).",
              "pool": [
                "format_shift_summary: build the end-of-shift defect report",
                "parse_dimensions: extract numeric width and height values",
                "count_defects: count parts outside tolerance limits",
                "remove_bad_scans: drop empty or negative camera frames",
                "count_defects: mutate global frame array before parsing dimensions",
                "load_frame_metrics: read raw part dimension records"
              ],
              "expectedCount": 5,
              "starter_code": "",
              "grader": {
                "rpc": "grade_decomposition",
                "mode": "decompose",
                "harness": false,
                "expected_count": 5
              }
            },
            {
              "id": "cp2-w03-chk-v2-c1",
              "course_id": "cp2",
              "week": 3,
              "w": 3,
              "topic": "cp2_w03_modular",
              "topicId": "cp2_w03_modular",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Pure Parse & Average Pipeline",
              "skills": [
                "decomposition",
                "contracts"
              ],
              "mode": "function",
              "fn": "extract_and_average",
              "prompt": "Write `parse_floats(raw_strings)` (ignores invalid strings) and `extract_and_average(raw_strings)` returning the average float (or `0.0` if none valid).",
              "task": "Write `parse_floats(raw_strings)` (ignores invalid strings) and `extract_and_average(raw_strings)` returning the average float (or `0.0` if none valid).",
              "starter": "def parse_floats(raw_strings):\n    pass\n\ndef extract_and_average(raw_strings):\n    pass\n",
              "starter_code": "def parse_floats(raw_strings):\n    pass\n\ndef extract_and_average(raw_strings):\n    pass\n",
              "tests": [
                {
                  "name": "Mixed valid and invalid",
                  "expr": "extract_and_average(['10', 'ERR', '20'])"
                },
                {
                  "name": "parse_floats directly",
                  "expr": "parse_floats([' 1.5 ', 'bad', '2.5'])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Mixed valid and invalid",
                    "expr": "extract_and_average(['10', 'ERR', '20'])"
                  },
                  {
                    "name": "parse_floats directly",
                    "expr": "parse_floats([' 1.5 ', 'bad', '2.5'])"
                  }
                ]
              }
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
      "id": "cp2-w04-code-fault-counter",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 1,
      "diff": 1,
      "difficultyLabel": "basic",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Fault-Code Frequency Counter Stage",
      "skills": [
        "dict_pipeline"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2_w03_modular"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:loops",
        "cp1:strings"
      ],
      "hints": [
        "Normalize each entry with `code = item.strip().upper()`, and skip when `not code`.",
        "Update counts with `counts[code] = counts.get(code, 0) + 1`."
      ],
      "story": "A robot controller logs fault codes with inconsistent spaces and letter case. Build a clean counter pipeline stage.",
      "mode": "function",
      "fn": "count_fault_codes",
      "prompt": "Write `count_fault_codes(events)` returning a dictionary `{code: count}`.\n\n- Strip whitespace and convert each code to UPPERCASE.\n- Ignore empty or whitespace-only entries.\n- Use safe `.get(code, 0) + 1` counting.",
      "task": "Write `count_fault_codes(events)` returning a dictionary `{code: count}`.\n\n- Strip whitespace and convert each code to UPPERCASE.\n- Ignore empty or whitespace-only entries.\n- Use safe `.get(code, 0) + 1` counting.",
      "starter": "def count_fault_codes(events):\n    \"\"\"Count normalized fault codes in events.\"\"\"\n    pass\n",
      "starter_code": "def count_fault_codes(events):\n    \"\"\"Count normalized fault codes in events.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "count_fault_codes([' e1 ', 'E2', 'e1', '  '])",
          "out": "{'E1': 2, 'E2': 1}"
        }
      ],
      "tests": [
        {
          "name": "Mixed case and blanks",
          "expr": "count_fault_codes([' e1 ', 'E2', 'e1', '  '])"
        },
        {
          "name": "Empty list",
          "expr": "count_fault_codes([])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Mixed case and blanks",
            "expr": "count_fault_codes([' e1 ', 'E2', 'e1', '  '])"
          },
          {
            "name": "Empty list",
            "expr": "count_fault_codes([])"
          }
        ]
      }
    },
    {
      "id": "cp2-w04-code-voltage-hist",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Voltage-Bin Histogram Stage",
      "skills": [
        "dict_pipeline"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w04-code-fault-counter"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:conditionals",
        "cp1:loops"
      ],
      "hints": [
        "Initialize `hist = {\"low\": 0, \"nominal\": 0, \"high\": 0}` before looping so every key always exists.",
        "Check boundary values `3.3` and `5.0`: both belong in `\"nominal\"`."
      ],
      "story": "Bucket power-rail voltage readings into a fixed-schema histogram dictionary for downstream reporting.",
      "mode": "function",
      "fn": "bin_voltages",
      "prompt": "Write `bin_voltages(readings)` returning `{\"low\": ..., \"nominal\": ..., \"high\": ...}`:\n- `\"low\"`: `v < 3.3`\n- `\"nominal\"`: `3.3 <= v <= 5.0`\n- `\"high\"`: `v > 5.0`\n\nAlways include all 3 keys in the returned dictionary, even when a bucket count is `0`.",
      "task": "Write `bin_voltages(readings)` returning `{\"low\": ..., \"nominal\": ..., \"high\": ...}`:\n- `\"low\"`: `v < 3.3`\n- `\"nominal\"`: `3.3 <= v <= 5.0`\n- `\"high\"`: `v > 5.0`\n\nAlways include all 3 keys in the returned dictionary, even when a bucket count is `0`.",
      "starter": "def bin_voltages(readings):\n    \"\"\"Bucket voltage readings into low, nominal, and high bins.\"\"\"\n    pass\n",
      "starter_code": "def bin_voltages(readings):\n    \"\"\"Bucket voltage readings into low, nominal, and high bins.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "bin_voltages([3.0, 3.3, 4.8, 5.0, 5.4])",
          "out": "{'low': 1, 'nominal': 3, 'high': 1}"
        },
        {
          "call": "bin_voltages([])",
          "out": "{'low': 0, 'nominal': 0, 'high': 0}"
        }
      ],
      "tests": [
        {
          "name": "All three bins + boundaries",
          "expr": "bin_voltages([3.0, 3.3, 4.8, 5.0, 5.4])"
        },
        {
          "name": "Empty readings keeps all 3 keys",
          "expr": "bin_voltages([])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "All three bins + boundaries",
            "expr": "bin_voltages([3.0, 3.3, 4.8, 5.0, 5.4])"
          },
          {
            "name": "Empty readings keeps all 3 keys",
            "expr": "bin_voltages([])"
          }
        ]
      }
    },
    {
      "id": "cp2-w04-code-sensor-lookup",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Sensor Calibration Lookup Stage",
      "skills": [
        "dict_pipeline"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w04-code-fault-counter"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:functions"
      ],
      "hints": [
        "Look up each offset with `cal_table.get(sensor_id, 0.0)`.",
        "Build and return a new list of tuples without mutating `records` or `cal_table`."
      ],
      "story": "Each sensor ID has an individual zero-offset stored in a calibration lookup dictionary. Apply offsets safely in one pass.",
      "mode": "function",
      "fn": "apply_calibration",
      "prompt": "Write `apply_calibration(records, cal_table)` where:\n- `records` is a list of `(sensor_id, raw_val)` tuples.\n- `cal_table` maps `sensor_id -> offset`.\n\nReturn a new list of `(sensor_id, round(raw_val + offset, 2))` tuples. If a `sensor_id` is missing from `cal_table`, default its offset to `0.0` (never raise `KeyError`).",
      "task": "Write `apply_calibration(records, cal_table)` where:\n- `records` is a list of `(sensor_id, raw_val)` tuples.\n- `cal_table` maps `sensor_id -> offset`.\n\nReturn a new list of `(sensor_id, round(raw_val + offset, 2))` tuples. If a `sensor_id` is missing from `cal_table`, default its offset to `0.0` (never raise `KeyError`).",
      "starter": "def apply_calibration(records, cal_table):\n    \"\"\"Apply per-sensor calibration offsets via efficient key-based dict lookup.\"\"\"\n    pass\n",
      "starter_code": "def apply_calibration(records, cal_table):\n    \"\"\"Apply per-sensor calibration offsets via efficient key-based dict lookup.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "apply_calibration([('T1', 20.0), ('T9', 15.0)], {'T1': -0.5})",
          "out": "[('T1', 19.5), ('T9', 15.0)]"
        }
      ],
      "tests": [
        {
          "name": "Known and unknown sensor IDs",
          "expr": "apply_calibration([('T1', 20.0), ('T9', 15.0)], {'T1': -0.5})"
        },
        {
          "name": "Multiple sensors",
          "expr": "apply_calibration([('A1', 1.25), ('B2', 3.4)], {'A1': 0.15, 'B2': -0.4})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Known and unknown sensor IDs",
            "expr": "apply_calibration([('T1', 20.0), ('T9', 15.0)], {'T1': -0.5})"
          },
          {
            "name": "Multiple sensors",
            "expr": "apply_calibration([('A1', 1.25), ('B2', 3.4)], {'A1': 0.15, 'B2': -0.4})"
          }
        ]
      }
    },
    {
      "id": "cp2-w04-bug-keyerror-mutate",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "bug",
      "activity_family": "bug",
      "title": "Fix KeyError & Input Dict Mutation",
      "skills": [
        "dict_pipeline"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w04-code-fault-counter"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:functions"
      ],
      "hints": [
        "Line 2 aliases `baseline` instead of copying it — use `dict(baseline)` or `baseline.copy()`.",
        "Line 4 crashes on any new `sensor_id` — use `counts[sensor_id] = counts.get(sensor_id, 0) + 1`."
      ],
      "story": "A telemetry aggregator should start from a caller's `baseline` dict, add new event counts, and leave `baseline` unchanged — but it both crashes with `KeyError` and mutates `baseline`!",
      "mode": "function",
      "fn": "merge_sensor_counts",
      "prompt": "A telemetry aggregator should start from a caller's `baseline` dict, add new event counts, and leave `baseline` unchanged — but it both crashes with `KeyError` and mutates `baseline`!",
      "symptom": "KeyError",
      "buggy": "def merge_sensor_counts(events, baseline):\n    counts = baseline\n    for sensor_id in events:\n        counts[sensor_id] += 1\n    return counts\n",
      "code": "def merge_sensor_counts(events, baseline):\n    counts = baseline\n    for sensor_id in events:\n        counts[sensor_id] += 1\n    return counts\n",
      "starter_code": "def merge_sensor_counts(events, baseline):\n    counts = baseline\n    for sensor_id in events:\n        counts[sensor_id] += 1\n    return counts\n",
      "tests": [
        {
          "name": "Counts seen and unseen IDs",
          "expr": "merge_sensor_counts(['S1', 'S2', 'S1'], {'S1': 1})"
        },
        {
          "name": "Does not mutate caller baseline",
          "expr": "(lambda base: (merge_sensor_counts(['S1', 'S3'], base), base))({'S1': 2})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Counts seen and unseen IDs",
            "expr": "merge_sensor_counts(['S1', 'S2', 'S1'], {'S1': 1})"
          },
          {
            "name": "Does not mutate caller baseline",
            "expr": "(lambda base: (merge_sensor_counts(['S1', 'S3'], base), base))({'S1': 2})"
          }
        ]
      }
    },
    {
      "id": "cp2-w04-dec-fault-pipeline",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "decompose",
      "activity_family": "decompose",
      "title": "Wire a 6-Stage Fault-Log Dict Pipeline",
      "skills": [
        "dict_pipeline",
        "decomposition"
      ],
      "part": "CORE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w04-code-sensor-lookup"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:functions"
      ],
      "hints": [
        "Clean and normalize codes before counting them.",
        "Once you have `{fault_code: count}`, use the severity lookup helper to aggregate totals by severity before formatting."
      ],
      "story": "Combine frequency counting and efficient key-based severity lookup into one clean 6-stage fault log analyzer.",
      "kind": "decompose",
      "prompt": "Order the 6 stages of the fault-log dictionary pipeline from read to final report (exclude decoy steps).",
      "pool": [
        "format_fault_report(severity_totals): render the concise summary for maintenance",
        "normalize_fault_codes(rows): strip spaces, uppercase codes, and skip blank lines",
        "map_severity_lookup(code, sev_table): resolve each code to INFO, WARN, or CRIT in O(1)",
        "count_code_frequencies(codes): build {fault_code: count} using dict.get()",
        "group_counts_by_severity(raw_rows): sum severities before normalizing or counting codes",
        "group_counts_by_severity(code_counts, sev_table): sum counts into {'INFO': n, 'WARN': n, 'CRIT': n}",
        "load_event_rows(path): read raw fault event lines from the robot log",
        "delete_unknown_keys(): mutate the shared severity lookup table while scanning rows"
      ],
      "expectedCount": 6,
      "starter_code": "",
      "grader": {
        "rpc": "grade_decomposition",
        "mode": "decompose",
        "harness": false,
        "expected_count": 6
      }
    },
    {
      "id": "cp2-w04-predict-dict-comp",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "predict",
      "activity_family": "quiz",
      "title": "Trace a Dict Comprehension Filter Stage",
      "skills": [
        "dict_pipeline"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w04-code-fault-counter"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:loops"
      ],
      "hints": [
        "Check the `>=` operator on `M3` (75.0 >= 75.0 is True).",
        "`hot.keys()` returns the motor ID strings, not the float temperatures."
      ],
      "kind": "predict",
      "q": "A pipeline stage uses a dictionary comprehension to isolate overheating motors. What does this print?",
      "prompt": "A pipeline stage uses a dictionary comprehension to isolate overheating motors. What does this print?",
      "code": "temps = {\"M1\": 62.0, \"M2\": 81.5, \"M3\": 75.0, \"M4\": 90.0}\nhot = {k: v for k, v in temps.items() if v >= 75.0}\nprint(len(hot), sorted(hot.keys()))\n",
      "starter_code": "",
      "options": [
        "3 ['M2', 'M3', 'M4']",
        "2 ['M2', 'M4']",
        "4 ['M1', 'M2', 'M3', 'M4']",
        "3 [75.0, 81.5, 90.0]"
      ],
      "grader": {
        "rpc": "grade_quiz_answer",
        "mode": "quiz",
        "harness": false
      }
    },
    {
      "id": "cp2-w04-tests-histogram",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "write_tests",
      "activity_family": "write_tests",
      "title": "Test Suite for bin_temps Histogram",
      "skills": [
        "dict_pipeline",
        "assert_test"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w04-code-voltage-hist"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:conditionals"
      ],
      "hints": [
        "Test the exact lower boundary (`t == lo`) and exact upper boundary (`t == hi`) to catch `<` vs `<=` off-by-one bugs.",
        "Test an empty list `[]` (or single-bin list) to verify zero-count keys are still present, and test custom `lo`/`hi`."
      ],
      "story": "Catch four sneaky histogram bugs (off-by-one boundaries, dropped zero buckets, and hardcoded limits) with an `assert` suite.",
      "fn": "bin_temps",
      "signature": "bin_temps(readings, lo=20.0, hi=60.0)",
      "prompt": "Write at least 4 `assert` statements for `bin_temps(readings, lo=20.0, hi=60.0)`.\n\nContract:\n- Returns `{\"cold\": int, \"ok\": int, \"hot\": int}` with ALL 3 keys always present.\n- `cold`: `t < lo`\n- `ok`: `lo <= t <= hi` (inclusive boundaries!)\n- `hot`: `t > hi`\n- Must respect custom `lo` and `hi` arguments.",
      "task": "Write at least 4 `assert` statements for `bin_temps(readings, lo=20.0, hi=60.0)`.\n\nContract:\n- Returns `{\"cold\": int, \"ok\": int, \"hot\": int}` with ALL 3 keys always present.\n- `cold`: `t < lo`\n- `ok`: `lo <= t <= hi` (inclusive boundaries!)\n- `hot`: `t > hi`\n- Must respect custom `lo` and `hi` arguments.",
      "contract": [
        "Always returns all 3 keys ('cold', 'ok', 'hot'), even when counts are 0 or input is empty.",
        "Boundary values t == lo and t == hi both count as 'ok'.",
        "Honors custom lo and hi arguments."
      ],
      "starter": "# Write assert tests for bin_temps(readings, lo=20.0, hi=60.0)\nassert bin_temps([10.0, 35.0, 75.0]) == {\"cold\": 1, \"ok\": 1, \"hot\": 1}\n",
      "starter_code": "# Write assert tests for bin_temps(readings, lo=20.0, hi=60.0)\nassert bin_temps([10.0, 35.0, 75.0]) == {\"cold\": 1, \"ok\": 1, \"hot\": 1}\n",
      "minAsserts": 4,
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "write_tests",
        "harness": true,
        "min_asserts": 4,
        "target_count": 5
      }
    },
    {
      "id": "cp2-w04-code-top-fault",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Most Frequent Fault Selector",
      "skills": [
        "dict_pipeline"
      ],
      "part": "PRACTICE",
      "estimated_minutes": 15,
      "prerequisites": [
        "cp2-w04-code-fault-counter"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists"
      ],
      "hints": [
        "Build a `counts` dictionary first, then guard `if not counts: return None`.",
        "Loop through `counts.items()` tracking `best_code` and `best_count` (update when `count > best_count`, or `count == best_count and code < best_code`)."
      ],
      "story": "Maintenance needs to know the single most frequent fault code from a shift log, with deterministic tie-breaking.",
      "mode": "function",
      "fn": "most_common_fault",
      "prompt": "Write `most_common_fault(events)`:\n- Count each non-empty fault code (stripped, uppercase).\n- Return `None` if no valid codes exist.\n- Return the code with the highest frequency. Break ties alphabetically (smallest code name first, e.g., `'E1'` before `'E2'`).",
      "task": "Write `most_common_fault(events)`:\n- Count each non-empty fault code (stripped, uppercase).\n- Return `None` if no valid codes exist.\n- Return the code with the highest frequency. Break ties alphabetically (smallest code name first, e.g., `'E1'` before `'E2'`).",
      "starter": "def most_common_fault(events):\n    \"\"\"Return most frequent fault code, breaking ties alphabetically.\"\"\"\n    pass\n",
      "starter_code": "def most_common_fault(events):\n    \"\"\"Return most frequent fault code, breaking ties alphabetically.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "most_common_fault(['E2', 'E1', 'E2', 'E3'])",
          "out": "'E2'"
        },
        {
          "call": "most_common_fault(['E2', 'E1'])",
          "out": "'E1'"
        },
        {
          "call": "most_common_fault([])",
          "out": "None"
        }
      ],
      "tests": [
        {
          "name": "Clear winner",
          "expr": "most_common_fault(['E2', 'E1', 'E2', 'E3'])"
        },
        {
          "name": "Tie breaks alphabetically",
          "expr": "most_common_fault(['E2', 'E1', 'e1', 'e2'])"
        },
        {
          "name": "Empty or blank list",
          "expr": "most_common_fault(['  ', ''])"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Clear winner",
            "expr": "most_common_fault(['E2', 'E1', 'E2', 'E3'])"
          },
          {
            "name": "Tie breaks alphabetically",
            "expr": "most_common_fault(['E2', 'E1', 'e1', 'e2'])"
          },
          {
            "name": "Empty or blank list",
            "expr": "most_common_fault(['  ', ''])"
          }
        ]
      }
    },
    {
      "id": "cp2-w04-refactor-unit-lookup",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "refactor",
      "activity_family": "refactor",
      "title": "Replace Unit if/elif Chain with Lookup Dict",
      "skills": [
        "dict_pipeline",
        "refactor"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w04-code-sensor-lookup"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:conditionals"
      ],
      "hints": [
        "Define `UNIT_FACTORS = {\"mm\": 0.001, \"cm\": 0.01, \"km\": 1000.0, \"ms\": 0.001, \"mV\": 0.001, \"mA\": 0.001}` at module level.",
        "Look up `factor = UNIT_FACTORS.get(unit)` and use one guard `if factor is None: return None`."
      ],
      "story": "A sensor unit converter relies on deeply nested `if/else` branches and single-letter names. Replace it with an efficient key-based dictionary lookup table.",
      "mode": "function",
      "fn": "convert_to_si",
      "prompt": "Refactor `convert_to_si(value, unit)` using a top-level `UNIT_FACTORS` dictionary:\n- `\"mm\"`: `0.001`, `\"cm\"`: `0.01`, `\"km\"`: `1000.0`, `\"ms\"`: `0.001`, `\"mV\"`: `0.001`, `\"mA\"`: `0.001`.\n- Return `round(value * factor, 6)` for known units, or `None` for unknown units.\n\nMeet ALL Code Quality Goals: `max_nesting <= 1`, `short_names == 0`, `func_count >= 1`, `docstrings >= 1`.",
      "task": "Refactor `convert_to_si(value, unit)` using a top-level `UNIT_FACTORS` dictionary:\n- `\"mm\"`: `0.001`, `\"cm\"`: `0.01`, `\"km\"`: `1000.0`, `\"ms\"`: `0.001`, `\"mV\"`: `0.001`, `\"mA\"`: `0.001`.\n- Return `round(value * factor, 6)` for known units, or `None` for unknown units.\n\nMeet ALL Code Quality Goals: `max_nesting <= 1`, `short_names == 0`, `func_count >= 1`, `docstrings >= 1`.",
      "starter": "def convert_to_si(v, u):\n    if u == \"mm\":\n        return round(v * 0.001, 6)\n    else:\n        if u == \"cm\":\n            return round(v * 0.01, 6)\n        else:\n            if u == \"km\":\n                return round(v * 1000.0, 6)\n            else:\n                if u == \"ms\" or u == \"mV\" or u == \"mA\":\n                    return round(v * 0.001, 6)\n                else:\n                    return None\n",
      "starter_code": "def convert_to_si(v, u):\n    if u == \"mm\":\n        return round(v * 0.001, 6)\n    else:\n        if u == \"cm\":\n            return round(v * 0.01, 6)\n        else:\n            if u == \"km\":\n                return round(v * 1000.0, 6)\n            else:\n                if u == \"ms\" or u == \"mV\" or u == \"mA\":\n                    return round(v * 0.001, 6)\n                else:\n                    return None\n",
      "examples": [
        {
          "call": "convert_to_si(250, 'mm')",
          "out": "0.25"
        },
        {
          "call": "convert_to_si(12, 'cm')",
          "out": "0.12"
        },
        {
          "call": "convert_to_si(5, 'psi')",
          "out": "None"
        }
      ],
      "qualityGoals": [
        {
          "id": "q_nesting",
          "label": "Max nesting <= 1",
          "metric": "max_nesting",
          "op": "<=",
          "limit": 1
        },
        {
          "id": "q_names",
          "label": "No 1-letter names",
          "metric": "short_names",
          "op": "==",
          "limit": 0
        },
        {
          "id": "q_funcs",
          "label": "At least 1 function",
          "metric": "func_count",
          "op": ">=",
          "limit": 1
        },
        {
          "id": "q_docs",
          "label": "Docstring on function",
          "metric": "docstrings",
          "op": ">=",
          "limit": 1
        }
      ],
      "tests": [
        {
          "name": "Millimeters to meters",
          "expr": "convert_to_si(250, 'mm')"
        },
        {
          "name": "Centimeters and kilometers",
          "expr": "(convert_to_si(12, 'cm'), convert_to_si(1.5, 'km'))"
        },
        {
          "name": "Unknown unit returns None",
          "expr": "convert_to_si(5, 'psi')"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Millimeters to meters",
            "expr": "convert_to_si(250, 'mm')"
          },
          {
            "name": "Centimeters and kilometers",
            "expr": "(convert_to_si(12, 'cm'), convert_to_si(1.5, 'km'))"
          },
          {
            "name": "Unknown unit returns None",
            "expr": "convert_to_si(5, 'psi')"
          }
        ],
        "metric_count": 4
      }
    },
    {
      "id": "cp2-w04-code-anomaly-agg",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "difficulty": 3,
      "diff": 3,
      "difficultyLabel": "challenging",
      "activity_type": "code",
      "activity_family": "code",
      "title": "Multi-Sensor Anomaly Aggregator",
      "skills": [
        "dict_pipeline",
        "decomposition"
      ],
      "part": "CHALLENGE",
      "estimated_minutes": 20,
      "prerequisites": [
        "cp2-w04-code-sensor-lookup",
        "cp2-w04-bug-keyerror-mutate"
      ],
      "review_prerequisites": [
        "cp1:dicts",
        "cp1:lists",
        "cp1:functions"
      ],
      "hints": [
        "Check `limit = limits.get(sensor_id)` and skip if `limit is None` or `value <= limit`.",
        "When a sensor triggers its first anomaly, create `summary[sensor_id] = {\"count\": 1, \"peak\": value}`; otherwise increment `count` and update `peak = max(peak, value)`."
      ],
      "story": "Combine efficient key-based threshold lookup and nested-dict aggregation to summarize over-limit events per sensor.",
      "mode": "function",
      "fn": "aggregate_anomalies",
      "prompt": "Write `aggregate_anomalies(readings, limits)`:\n- `readings`: list of `(sensor_id, value)` tuples.\n- `limits`: dict `{sensor_id: max_allowed}`.\n\nReturn a nested dict `{sensor_id: {\"count\": n, \"peak\": max_val}}` containing ONLY sensors that appear in `limits` AND have at least one reading strictly greater than `limits[sensor_id]`.\n- Skip sensor IDs absent from `limits` safely (no `KeyError`).\n- Never mutate `limits`.",
      "task": "Write `aggregate_anomalies(readings, limits)`:\n- `readings`: list of `(sensor_id, value)` tuples.\n- `limits`: dict `{sensor_id: max_allowed}`.\n\nReturn a nested dict `{sensor_id: {\"count\": n, \"peak\": max_val}}` containing ONLY sensors that appear in `limits` AND have at least one reading strictly greater than `limits[sensor_id]`.\n- Skip sensor IDs absent from `limits` safely (no `KeyError`).\n- Never mutate `limits`.",
      "starter": "def aggregate_anomalies(readings, limits):\n    \"\"\"Aggregate count and peak for readings exceeding per-sensor limits.\"\"\"\n    pass\n",
      "starter_code": "def aggregate_anomalies(readings, limits):\n    \"\"\"Aggregate count and peak for readings exceeding per-sensor limits.\"\"\"\n    pass\n",
      "examples": [
        {
          "call": "aggregate_anomalies([('T1', 70), ('T1', 85), ('T1', 90), ('X9', 999)], {'T1': 80})",
          "out": "{'T1': {'count': 2, 'peak': 90}}"
        }
      ],
      "tests": [
        {
          "name": "Known & unknown sensors",
          "expr": "aggregate_anomalies([('T1', 70), ('T1', 85), ('T1', 90), ('X9', 999)], {'T1': 80})"
        },
        {
          "name": "Multiple sensors with boundary equality",
          "expr": "aggregate_anomalies([('M1', 10), ('M1', 12), ('M2', 5), ('M2', 8), ('M2', 6)], {'M1': 10, 'M2': 5})"
        }
      ],
      "grader": {
        "rpc": "grade_code_submission",
        "mode": "function",
        "harness": true,
        "visible_tests": [
          {
            "name": "Known & unknown sensors",
            "expr": "aggregate_anomalies([('T1', 70), ('T1', 85), ('T1', 90), ('X9', 999)], {'T1': 80})"
          },
          {
            "name": "Multiple sensors with boundary equality",
            "expr": "aggregate_anomalies([('M1', 10), ('M1', 12), ('M2', 5), ('M2', 8), ('M2', 6)], {'M1': 10, 'M2': 5})"
          }
        ]
      }
    },
    {
      "id": "cp2-w04-chk",
      "course_id": "cp2",
      "week": 4,
      "w": 4,
      "topic": "cp2_w04_dicts",
      "topicId": "cp2_w04_dicts",
      "part": "CHECKPOINT",
      "difficulty": 2,
      "diff": 2,
      "difficultyLabel": "intermediate",
      "estimated_minutes": 15,
      "activity_type": "checkpoint",
      "activity_family": "checkpoint",
      "title": "Week 4 Checkpoint · Dict Counters, Histograms & Lookups",
      "prompt": "Complete Week 4 Checkpoint. All items are graded on the server.",
      "starter_code": "",
      "randomized": true,
      "variant_count": 3,
      "skills": [
        "dict_pipeline",
        "decomposition"
      ],
      "prerequisites": [
        "cp2_w03_modular"
      ],
      "review_prerequisites": [],
      "variants": [
        {
          "variant_index": 0,
          "label": "Variant A",
          "items": [
            {
              "id": "cp2-w04-chk-v0-q1",
              "course_id": "cp2",
              "week": 4,
              "w": 4,
              "topic": "cp2_w04_dicts",
              "topicId": "cp2_w04_dicts",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Safe Counter Trace",
              "skills": [
                "dict_pipeline"
              ],
              "kind": "predict",
              "q": "What does this fault-counter snippet print?",
              "prompt": "What does this fault-counter snippet print?",
              "code": "counts = {}\nfor tag in ['OK', 'WARN', 'OK', 'ERR']:\n    counts[tag] = counts.get(tag, 0) + 1\nprint(counts['OK'], counts.get('CRIT', 0))\n",
              "starter_code": "",
              "options": [
                "2 0",
                "2 None",
                "KeyError",
                "1 0"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w04-chk-v0-q2",
              "course_id": "cp2",
              "week": 4,
              "w": 4,
              "topic": "cp2_w04_dicts",
              "topicId": "cp2_w04_dicts",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Why Use a Lookup Dictionary?",
              "skills": [
                "dict_pipeline"
              ],
              "kind": "concept",
              "q": "When mapping 20 sensor error codes to human-readable status messages, why is a dictionary lookup table preferred over a 20-branch `if/elif` chain?",
              "prompt": "When mapping 20 sensor error codes to human-readable status messages, why is a dictionary lookup table preferred over a 20-branch `if/elif` chain?",
              "options": [
                "O(1) direct lookup, cleaner data separation, and easy updates without changing control flow",
                "Because Python only permits up to 5 `elif` branches",
                "Because dictionaries sort all keys numerically automatically",
                "Because `if/elif` chains cannot compare strings"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w04-chk-v0-c1",
              "course_id": "cp2",
              "week": 4,
              "w": 4,
              "topic": "cp2_w04_dicts",
              "topicId": "cp2_w04_dicts",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Robot Mode Frequency Counter",
              "skills": [
                "dict_pipeline"
              ],
              "mode": "function",
              "fn": "count_modes",
              "prompt": "Write `count_modes(logs)` returning a dict `{mode: count}` counting each string in `logs`.",
              "task": "Write `count_modes(logs)` returning a dict `{mode: count}` counting each string in `logs`.",
              "starter": "def count_modes(logs):\n    pass\n",
              "starter_code": "def count_modes(logs):\n    pass\n",
              "tests": [
                {
                  "name": "Mixed modes",
                  "expr": "count_modes(['AUTO', 'MANUAL', 'AUTO'])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Mixed modes",
                    "expr": "count_modes(['AUTO', 'MANUAL', 'AUTO'])"
                  }
                ]
              }
            }
          ]
        },
        {
          "variant_index": 1,
          "label": "Variant B",
          "items": [
            {
              "id": "cp2-w04-chk-v1-q1",
              "course_id": "cp2",
              "week": 4,
              "w": 4,
              "topic": "cp2_w04_dicts",
              "topicId": "cp2_w04_dicts",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Histogram Bucket Boundary Trace",
              "skills": [
                "dict_pipeline"
              ],
              "kind": "predict",
              "q": "What does this voltage histogram snippet print?",
              "prompt": "What does this voltage histogram snippet print?",
              "code": "hist = {'low': 0, 'ok': 0, 'high': 0}\nfor v in [3.3, 5.0, 5.1]:\n    if v < 3.3:\n        hist['low'] += 1\n    elif v <= 5.0:\n        hist['ok'] += 1\n    else:\n        hist['high'] += 1\nprint(hist['low'], hist['ok'], hist['high'])\n",
              "starter_code": "",
              "options": [
                "0 2 1",
                "1 1 1",
                "0 1 2",
                "1 2 0"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w04-chk-v1-q2",
              "course_id": "cp2",
              "week": 4,
              "w": 4,
              "topic": "cp2_w04_dicts",
              "topicId": "cp2_w04_dicts",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "bug",
              "activity_family": "bug",
              "title": "Spot the KeyError Line",
              "skills": [
                "dict_pipeline"
              ],
              "mode": "function",
              "fn": "tally_sensors",
              "story": "Click the line that crashes with `KeyError` when a sensor ID is seen for the first time.",
              "prompt": "Click the line that crashes with `KeyError` when a sensor ID is seen for the first time.",
              "symptom": "KeyError",
              "buggy": "def tally_sensors(ids):\n    counts = {}\n    for sid in ids:\n        counts[sid] += 1\n    return counts\n",
              "code": "def tally_sensors(ids):\n    counts = {}\n    for sid in ids:\n        counts[sid] += 1\n    return counts\n",
              "starter_code": "def tally_sensors(ids):\n    counts = {}\n    for sid in ids:\n        counts[sid] += 1\n    return counts\n",
              "tests": [
                {
                  "name": "Counts IDs",
                  "expr": "tally_sensors(['S1', 'S2', 'S1'])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Counts IDs",
                    "expr": "tally_sensors(['S1', 'S2', 'S1'])"
                  }
                ]
              }
            },
            {
              "id": "cp2-w04-chk-v1-c1",
              "course_id": "cp2",
              "week": 4,
              "w": 4,
              "topic": "cp2_w04_dicts",
              "topicId": "cp2_w04_dicts",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "Safe Status Lookup Stage",
              "skills": [
                "dict_pipeline"
              ],
              "mode": "function",
              "fn": "lookup_labels",
              "prompt": "Write `lookup_labels(codes, label_map)` returning a list of mapped labels using `'UNKNOWN'` whenever a code is not in `label_map`.",
              "task": "Write `lookup_labels(codes, label_map)` returning a list of mapped labels using `'UNKNOWN'` whenever a code is not in `label_map`.",
              "starter": "def lookup_labels(codes, label_map):\n    pass\n",
              "starter_code": "def lookup_labels(codes, label_map):\n    pass\n",
              "tests": [
                {
                  "name": "Known and unknown codes",
                  "expr": "lookup_labels(['E1', 'E9'], {'E1': 'OVERHEAT'})"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "Known and unknown codes",
                    "expr": "lookup_labels(['E1', 'E9'], {'E1': 'OVERHEAT'})"
                  }
                ]
              }
            }
          ]
        },
        {
          "variant_index": 2,
          "label": "Variant C",
          "items": [
            {
              "id": "cp2-w04-chk-v2-q1",
              "course_id": "cp2",
              "week": 4,
              "w": 4,
              "topic": "cp2_w04_dicts",
              "topicId": "cp2_w04_dicts",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "predict",
              "activity_family": "quiz",
              "title": "Dict Comprehension Filter Trace",
              "skills": [
                "dict_pipeline"
              ],
              "kind": "predict",
              "q": "What does this active-sensor filter print?",
              "prompt": "What does this active-sensor filter print?",
              "code": "amps = {'M1': 2.0, 'M2': 8.5, 'M3': 5.0}\nover = {k: v for k, v in amps.items() if v > 5.0}\nprint(over)\n",
              "starter_code": "",
              "options": [
                "{'M2': 8.5}",
                "{'M2': 8.5, 'M3': 5.0}",
                "['M2']",
                "{'M1': 2.0}"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w04-chk-v2-q2",
              "course_id": "cp2",
              "week": 4,
              "w": 4,
              "topic": "cp2_w04_dicts",
              "topicId": "cp2_w04_dicts",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "concept",
              "activity_family": "quiz",
              "title": "Avoiding Input Dict Mutation",
              "skills": [
                "dict_pipeline",
                "contracts"
              ],
              "kind": "concept",
              "q": "A pipeline stage receives `base_counts` from its caller and needs to add new counts without changing `base_counts`. What should it do first?",
              "prompt": "A pipeline stage receives `base_counts` from its caller and needs to add new counts without changing `base_counts`. What should it do first?",
              "options": [
                "Create a shallow copy via `dict(base_counts)` or `base_counts.copy()`",
                "Write `counts = base_counts` so Python automatically copies it",
                "Declare `global base_counts`",
                "Clear `base_counts` with `.clear()` before returning"
              ],
              "grader": {
                "rpc": "grade_quiz_answer",
                "mode": "quiz",
                "harness": false
              }
            },
            {
              "id": "cp2-w04-chk-v2-c1",
              "course_id": "cp2",
              "week": 4,
              "w": 4,
              "topic": "cp2_w04_dicts",
              "topicId": "cp2_w04_dicts",
              "difficulty": 2,
              "diff": 2,
              "difficultyLabel": "intermediate",
              "activity_type": "code",
              "activity_family": "code",
              "title": "PWM Duty-Cycle Histogram",
              "skills": [
                "dict_pipeline"
              ],
              "mode": "function",
              "fn": "bin_pwm_levels",
              "prompt": "Write `bin_pwm_levels(duties)` returning `{'idle': n, 'mid': n, 'full': n}` where `idle` is `d == 0`, `mid` is `0 < d < 100`, and `full` is `d >= 100`.",
              "task": "Write `bin_pwm_levels(duties)` returning `{'idle': n, 'mid': n, 'full': n}` where `idle` is `d == 0`, `mid` is `0 < d < 100`, and `full` is `d >= 100`.",
              "starter": "def bin_pwm_levels(duties):\n    pass\n",
              "starter_code": "def bin_pwm_levels(duties):\n    pass\n",
              "tests": [
                {
                  "name": "All three levels",
                  "expr": "bin_pwm_levels([0, 45, 80, 100])"
                }
              ],
              "grader": {
                "rpc": "grade_code_submission",
                "mode": "function",
                "harness": true,
                "visible_tests": [
                  {
                    "name": "All three levels",
                    "expr": "bin_pwm_levels([0, 45, 80, 100])"
                  }
                ]
              }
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
      "refactor": {
        "title": "The Four Refactoring Moves",
        "week": "Week 1",
        "concept": "Refactoring improves code clarity and structure without changing what the program outputs. Use the four moves: Rename unclear variables, Extract helper functions, Simplify nested branches with guard clauses, and Document intent.",
        "example": "# Guard clause reduces nesting\ndef check_motor(enabled, temp_c, limit_c):\n    if not enabled:\n        return \"OFF\"\n    if temp_c >= limit_c:\n        return \"TRIP\"\n    return \"OK\"",
        "mistake": "Changing program behavior while refactoring, or skipping verification tests before and after editing.",
        "strategy": "Run your existing checks first, apply one small move at a time (rename, then extract, then simplify), and re-verify after each move."
      },
      "config": {
        "title": "The CONFIG Block & Magic Numbers",
        "week": "Week 1",
        "concept": "Hardcoded numbers like 75.0 or 1023 scattered across functions are called magic numbers. Grouping tunable thresholds and limits into a top-level CONFIG dictionary or named parameters makes scripts easy to tune and test.",
        "example": "CONFIG = {\"warn_c\": 65.0, \"trip_c\": 80.0}\n\ndef motor_status(temp_c, cfg):\n    if temp_c >= cfg[\"trip_c\"]:\n        return \"TRIP\"\n    return \"OK\"",
        "mistake": "Defining CONFIG at the top but leaving a hardcoded number inside an if-statement, so changing CONFIG has no effect.",
        "strategy": "Scan every comparison and formula for raw literals, give each constant a clear name with units (like max_amps or trip_c), and pass config in as an argument."
      },
      "adv_funcs": {
        "title": "Default, Keyword & Safe None Arguments",
        "week": "Week 2",
        "concept": "Default arguments give parameters sensible fallbacks, and keyword arguments let callers pass options by name in any order. For mutable defaults like lists or dicts, always use None in the header and create a fresh container inside the function.",
        "example": "def record_sample(value, log=None):\n    if log is None:\n        log = []\n    log.append(value)\n    return log",
        "mistake": "Writing def record_sample(value, log=[]): — Python creates that list once at definition time, so every call shares and corrupts the same list.",
        "strategy": "Check every def header for [], {}, or set(). Replace any mutable default with None and initialize a fresh object inside an `if param is None:` guard."
      },
      "docstrings": {
        "title": "Clear Function Docstrings & Contracts",
        "week": "Week 2",
        "concept": "A docstring is the first string literal inside a function. Write a clear summary describing inputs, behavior, and return value (including physical units when relevant); multi-section Google-style templates (Args/Returns) are an optional style reference.",
        "example": "def clamp_pwm(duty, lo=0.0, hi=100.0):\n    \"\"\"Clamp a PWM duty cycle (%) into [lo, hi] and return the bounded float.\n\n    Inputs: duty (float %), lo/hi bounds (%).\n    Returns: clamped duty cycle (%) as float.\n    \"\"\"\n    return max(lo, min(hi, duty))",
        "mistake": "Putting comments above def instead of a triple-quoted string as the first statement inside the function body, which leaves fn.__doc__ as None.",
        "strategy": "Write a brief docstring describing inputs, behavior, and return value before implementing the body so it serves as your function contract."
      },
      "decomposition": {
        "title": "The 6-Step Decomposition Recipe",
        "week": "Week 3",
        "concept": "Large tasks become reliable when broken into a small set of focused, testable functions wired as read -> clean -> process -> output. Follow the recipe: READ, DECOMPOSE, NAME, CONTRACT, DRAW the dependency graph, then CODE leaf functions first.",
        "example": "# Leaf helpers have no internal calls:\n# parse_row -> filter_valid -> compute_stats\n# Thin main() wires stages together:\ndef run_pipeline(raw_lines):\n    rows = [parse_row(line) for line in raw_lines]\n    clean = filter_valid(rows)\n    return compute_stats(clean)",
        "mistake": "Writing one giant function that reads, filters, computes, and prints all at once, or coding top-down before leaf helpers are verified.",
        "strategy": "List each stage as a verb-noun name, draw arrows showing who calls whom (with zero cycles), and test leaf functions independently first."
      },
      "contracts": {
        "title": "Pure Functions, I/O Contracts & Thin main()",
        "week": "Week 3",
        "concept": "A pure pipeline stage takes all inputs as parameters, returns a new value, never mutates caller data, and never relies on global variables. Keep main() as a thin orchestration function that wires stages in order without burying heavy loops or math inline.",
        "example": "def scale_volts(readings, gain=1.0):\n    # Return a new list; never mutate readings in place\n    return [val * gain for val in readings]",
        "mistake": "Using the global keyword to share counters across runs, or modifying a caller's input list in place inside a helper function.",
        "strategy": "Check every function against three rules: no global writes, no unexpected mutation of arguments, and clear input/output types including empty inputs."
      },
      "dict_pipeline": {
        "title": "Dictionaries as Counters, Histograms & Lookups",
        "week": "Week 4",
        "concept": "Dictionaries power three core pipeline stages: frequency counters (counts[k] = counts.get(k, 0) + 1), binned histograms (mapping numbers into named buckets), and efficient key-based lookup tables replacing long if/elif chains.",
        "example": "UNIT_SCALE = {\"mm\": 0.001, \"cm\": 0.01, \"m\": 1.0}\n\ndef to_meters(value, unit):\n    factor = UNIT_SCALE.get(unit)\n    if factor is None:\n        return None\n    return value * factor",
        "mistake": "Using d[key] += 1 without initializing missing keys (causing KeyError), or mutating a shared defaults dictionary passed by the caller.",
        "strategy": "Pre-initialize fixed histogram buckets to 0, use .get() for dynamic counters and lookups, and copy caller dicts before merging."
      },
      "assert_test": {
        "title": "Writing Assert Tests to Catch Bugs",
        "week": "Weeks 1–4",
        "concept": "An assert statement checks that a function's return value matches the expected contract. A good mini test suite checks normal inputs, boundary values, non-default keyword arguments, and empty or edge cases.",
        "example": "assert clamp_pwm(50) == 50\nassert clamp_pwm(-5) == 0\nassert clamp_pwm(120, hi=80) == 80\nassert clamp_pwm(80, lo=20, hi=80) == 80",
        "mistake": "Testing only one happy-path input with default arguments, which misses off-by-one boundaries and ignored parameters.",
        "strategy": "Write at least four checks per function: typical value, lower/upper boundary equality, custom keyword argument, and an edge case such as empty or out-of-range input."
      }
    },
    "weekToTopics": {
      "cp2_w01_refactor": [
        "refactor",
        "config",
        "assert_test"
      ],
      "cp2_w02_funcs": [
        "adv_funcs",
        "docstrings",
        "assert_test"
      ],
      "cp2_w03_modular": [
        "decomposition",
        "contracts",
        "refactor"
      ],
      "cp2_w04_dicts": [
        "dict_pipeline",
        "decomposition",
        "assert_test"
      ],
      "cp2_w05_csv_json": [
        "contracts",
        "dict_pipeline"
      ],
      "cp2_w06_clean": [
        "decomposition",
        "contracts"
      ],
      "cp2_w07_numpy": [
        "decomposition",
        "contracts"
      ],
      "cp2_w08_matplotlib": [
        "config",
        "decomposition"
      ],
      "cp2_w09_testing": [
        "assert_test",
        "contracts"
      ],
      "cp2_w10_perf": [
        "decomposition",
        "dict_pipeline"
      ],
      "cp2_w11_modules": [
        "decomposition",
        "docstrings"
      ],
      "cp2_w12_proj_start": [
        "decomposition",
        "contracts",
        "dict_pipeline"
      ],
      "cp2_w13_proj_extend": [
        "config",
        "assert_test",
        "refactor"
      ],
      "cp2_w14_demo": [
        "decomposition",
        "assert_test"
      ]
    }
  }
};

  const packData = globalThis.__PQ_PACK_DATA__ || (globalThis.__PQ_PACK_DATA__ = {});
  packData.cp2 = packData.cp2 || {};
  packData.cp2.bankW01W04 = deepFreeze(DATA);
})();
